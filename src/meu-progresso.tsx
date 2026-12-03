import { useMemo, useRef, useState, useSyncExternalStore, type Ref } from 'react';
import { resumirProgressoDoGuia, type EstadoCatalogo } from './dados-do-inicio';
import { caminhoDaFicha, caminhoDosGuias } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { BarraDeNavegacao, BarraDoInicio, BuscaDoInicio, classeDaCapa, Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, type JogoOnline } from './jogos-do-catalogo';
import { mensagemDeErro } from './mensagem-de-erro';
import type { Guia, Pacote } from './pacotes';
import { atualizarProgresso, identificadorDoProgressoSteam, type AlteracaoProgresso } from './progresso';
import type { DefinicoesCarregadas } from './conquistas-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './meu-progresso.css';

type Propriedades = {
  catalogo: EstadoCatalogo;
  titulo: Ref<HTMLHeadingElement>;
  aoRecarregarCatalogo: () => void;
  conquistasSteam?: DefinicoesCarregadas;
  jogoDoPiloto?: JogoOnline;
};

type PacoteComGuia = Pacote & { guia: Guia };
type Filtro = 'em-andamento' | 'concluido';
const semPacotes: Pacote[] = [];
const ordem = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const filtros: { valor: Filtro; rotulo: string }[] = [
  { valor: 'em-andamento', rotulo: 'Em andamento' },
  { valor: 'concluido', rotulo: 'Concluídos' },
];

export function MeuProgresso({ catalogo, titulo, aoRecarregarCatalogo, conquistasSteam, jogoDoPiloto }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const fichas = useMemo(() => [guiaPublicado, ...[...pacotes].sort((primeiro, segundo) =>
    ordem.compare(primeiro.jogo.titulo, segundo.jogo.titulo))], [pacotes]);
  const guias = useMemo(() => fichas.filter((pacote): pacote is PacoteComGuia => Boolean(pacote.guia)), [fichas]);
  const { estado, recarregar, registrarAlteracaoConfirmada } = useProgressoDosGuias(guias);
  const steam = useProgressoDoJogo(identificadorDoProgressoSteam(guiaPublicado.jogo.id_aplicativo_steam), true);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const [filtro, definirFiltro] = useState<Filtro>('em-andamento');
  const [guiaEmEdicao, definirGuiaEmEdicao] = useState<string>();
  const [gravando, definirGravando] = useState(false);
  const [erroAoSalvar, definirErroAoSalvar] = useState<string | null>(null);
  const gravacaoEmAndamento = useRef(false);
  const tituloRoteiros = useRef<HTMLHeadingElement>(null);
  const resumos = estado?.tipo === 'pronto' ? guias.map((pacote, indice) => ({
    pacote, ...resumirProgressoDoGuia(pacote.guia, estado.progressos[indice]),
  })) : [];
  const emAndamento = resumos.filter(({ situacao }) => situacao === 'em-andamento');
  const concluidos = resumos.filter(({ situacao }) => situacao === 'concluido');
  const destaque = resumos.find(({ pacote }) => pacote.jogo.identificador === guiaEmEdicao)
    ?? emAndamento.find(({ etapa }) => etapa) ?? emAndamento[0];
  const etapa = destaque?.etapa ?? destaque?.pacote.guia.etapas[0];
  const itensDaEtapa = destaque?.pacote.guia.listas
    .filter(({ identificador }) => etapa?.listas.includes(identificador)).flatMap(({ itens }) => itens) ?? [];
  const marcadosNaEtapa = itensDaEtapa.filter(({ identificador }) => destaque?.itensSalvos.has(identificador)).length;
  const conquistaDosGuias = resumos.reduce((total, resumo) => total + resumo.conquistasMarcadas, 0);
  const conquistaDaSteam = steam.estado.estado === 'pronto' ? steam.estado.progresso.conquistas_concluidas.length : undefined;
  const lista = filtro === 'concluido' ? concluidos : emAndamento.filter((resumo) => resumo !== destaque);
  const arteDoDestaque = destaque?.pacote === guiaPublicado ? jogoDoPiloto?.id_arte ?? jogoDoPiloto?.id_capa : undefined;
  const carregando = !estado || catalogo.estado === 'carregando';
  const dadosDoResumo = !carregando && estado?.tipo === 'pronto';

  async function marcarItem(identificadorDoJogo: string, identificador: string, concluido: boolean) {
    if (gravacaoEmAndamento.current) return;
    gravacaoEmAndamento.current = true;
    definirGuiaEmEdicao(identificadorDoJogo);
    definirErroAoSalvar(null);
    definirGravando(true);
    const alteracao: AlteracaoProgresso = { tipo: 'item_de_lista', identificador, concluido };
    try {
      await atualizarProgresso(identificadorDoJogo, alteracao);
      registrarAlteracaoConfirmada(identificadorDoJogo, alteracao);
    } catch (erro: unknown) {
      definirErroAoSalvar(mensagemDeErro(erro, 'Não foi possível salvar a marcação.'));
    } finally {
      gravacaoEmAndamento.current = false;
      definirGravando(false);
    }
  }

  return (
    <div className="pagina-meu-progresso">
      <BarraDeNavegacao>
        <BuscaDoInicio pacotes={fichas} podeBuscar buscarNoCatalogo={conectado} conquistasSteam={conquistasSteam} />
      </BarraDeNavegacao>
      <div className="grade-meu-progresso">
        <div>
          <h1 ref={titulo} tabIndex={-1}>Meu progresso</h1>
          {catalogo.estado === 'erro' && (
            <div className="aviso aviso-erro">
              <p role="alert">{catalogo.mensagem}</p>
              <button className="botao botao-secundario" type="button" onClick={aoRecarregarCatalogo}>Recarregar pacotes</button>
            </div>
          )}
          {carregando ? <p className="painel" role="status">Carregando progresso local…</p>
            : estado?.tipo === 'erro' ? (
              <div className="painel">
                <p role="alert">{estado.mensagem}</p>
                <button className="botao botao-secundario" type="button" onClick={() => { tituloRoteiros.current?.focus(); recarregar(); }}>
                  Tentar novamente
                </button>
              </div>
            ) : destaque ? (
              <section className={`painel retomada-do-progresso destaque-jogo-online ${classeDaCapa(destaque.pacote.jogo.identificador)}`}
                aria-labelledby="titulo-da-retomada">
                {arteDoDestaque && <CapaDoJogoOnline key={arteDoDestaque} identificador={arteDoDestaque} classe="arte-de-fundo-inicio"
                  panoramica={Boolean(jogoDoPiloto?.id_arte)} alternativa={jogoDoPiloto?.id_capa} />}
                <p>{destaque.situacao === 'concluido'
                  ? (destaque.pacote === guiaPublicado ? 'Seção concluída' : 'Roteiro concluído')
                  : 'Continue de onde parou'}</p>
                <h2 id="titulo-da-retomada">{destaque.pacote.jogo.titulo}</h2>
                {etapa && <p>{etapa.titulo}</p>}
                <div className="acoes-da-retomada">
                  {itensDaEtapa.length > 0 ? (
                    <div>
                      <span>{marcadosNaEtapa} de {itensDaEtapa.length} itens do checklist</span>
                      <BarraDoInicio progresso={{ marcados: marcadosNaEtapa, total: itensDaEtapa.length }} rotulo="Checklist da etapa" />
                    </div>
                  ) : destaque.objetivos.total > 0 ? (
                    <BarraDoInicio progresso={destaque.objetivos} rotulo="Progresso do roteiro" />
                  ) : null}
                  <a className="botao botao-principal" href={caminhoDaFicha(destaque.pacote.jogo, { secao: 'roteiro' }, 'progresso')}>
                    <Icone nome="retomar" /> {destaque.situacao === 'concluido' ? 'Rever guia' : 'Retomar guia'} <Icone nome="avancar" />
                  </a>
                </div>
              </section>
            ) : (
              <section className="painel retomada-vazia" aria-labelledby="titulo-da-retomada">
                <h2 id="titulo-da-retomada">Nenhum roteiro em andamento</h2>
                <p>Inicie um guia e salve seu avanço para continuar por aqui.</p>
                <a className="botao botao-secundario" href={caminhoDosGuias}>Explorar guias <Icone nome="avancar" /></a>
              </section>
            )}
          <section className="meus-roteiros" aria-labelledby="titulo-meus-roteiros">
            <h2 id="titulo-meus-roteiros" ref={tituloRoteiros} tabIndex={-1}><Icone nome="livro" /> Meus roteiros</h2>
            {dadosDoResumo && (
              <>
                <div className="filtros-meus-roteiros" role="group" aria-label="Situação dos roteiros">
                  {filtros.map(({ valor, rotulo }) => (
                    <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => definirFiltro(valor)}>{rotulo}</button>
                  ))}
                </div>
                {lista.length ? (
                  <ul className="lista-meus-roteiros">
                    {lista.map(({ pacote, etapa: etapaSalva, objetivos, situacao }) => {
                      const capa = classeDaCapa(pacote.jogo.identificador);
                      const capaPublicada = pacote === guiaPublicado ? jogoDoPiloto?.id_capa : undefined;
                      return (
                        <li key={pacote.jogo.identificador}>
                          <a href={caminhoDaFicha(pacote.jogo, { secao: 'roteiro' }, 'progresso')}>
                            {capaPublicada ? <CapaDoJogoOnline classe="imagem-meus-roteiros" identificador={capaPublicada} />
                              : capa && <span className={`imagem-meus-roteiros ${capa}`} aria-hidden="true" />}
                            <div>
                              <h3>{pacote.jogo.titulo}</h3>
                              <p>{situacao === 'concluido' ? (pacote === guiaPublicado ? 'Seção concluída' : 'Guia concluído')
                                : etapaSalva?.titulo ?? pacote.guia.etapas[0]?.titulo}</p>
                              <BarraDoInicio progresso={objetivos} rotulo={`Progresso de ${pacote.jogo.titulo}`} />
                            </div>
                            <Icone nome="avancar" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className="vazio-meus-roteiros" role="status">{filtro === 'concluido' ? 'Nenhum roteiro concluído.'
                  : destaque?.situacao === 'em-andamento' ? 'Nenhum outro roteiro em andamento.' : 'Nenhum roteiro em andamento.'}</p>}
              </>
            )}
          </section>
        </div>
        <aside className="lateral-meu-progresso" aria-label="Resumo e checklist">
          <section className="painel" aria-labelledby="titulo-resumo-progresso">
            <h2 id="titulo-resumo-progresso"><Icone nome="trofeu" /> Meu resumo</h2>
            <dl className="resumo-meu-progresso">
              <div><dt><Icone nome="trofeu" /> Roteiros em andamento</dt><dd>{dadosDoResumo ? emAndamento.length : '—'}</dd></div>
              <div><dt><Icone nome="livro" /> Conquistas marcadas
                {dadosDoResumo && conquistaDaSteam !== undefined && conquistaDaSteam > 0 && (
                  <small>{conquistaDosGuias} em guias · {conquistaDaSteam} da Steam</small>
                )}
              </dt><dd>{dadosDoResumo && conquistaDaSteam !== undefined ? conquistaDosGuias + conquistaDaSteam : '—'}</dd></div>
              <div><dt><Icone nome="lista" /> Guias e seções concluídos</dt><dd>{dadosDoResumo ? concluidos.length : '—'}</dd></div>
            </dl>
            {steam.estado.estado === 'erro' && (
              <div className="erro-progresso-inicio">
                <p role="alert">{steam.estado.mensagem}</p>
                <button className="botao botao-secundario" type="button" onClick={steam.recarregar}>Recarregar marcações Steam</button>
              </div>
            )}
          </section>
          {destaque && (
            <section className="painel" aria-labelledby="titulo-checklist-do-progresso" aria-busy={gravando || undefined}>
              <h2 id="titulo-checklist-do-progresso"><Icone nome="lista" /> Checklist do guia</h2>
              {itensDaEtapa.length ? (
                <ul className="checklist-meu-progresso">
                  {itensDaEtapa.map(({ identificador, texto }) => (
                    <li key={identificador}>
                      <label>
                        <input type="checkbox" checked={destaque.itensSalvos.has(identificador)} aria-disabled={gravando || undefined}
                          onChange={(evento) => void marcarItem(destaque.pacote.jogo.identificador, identificador, evento.currentTarget.checked)} />
                        {texto}
                      </label>
                    </li>
                  ))}
                </ul>
              ) : <p>Nenhum item de checklist nesta etapa.</p>}
              {erroAoSalvar && <p className="aviso aviso-erro" role="alert">{erroAoSalvar}</p>}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
