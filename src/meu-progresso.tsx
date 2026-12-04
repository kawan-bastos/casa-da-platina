import { useMemo, useRef, useState, type Ref } from 'react';
import { caminhoDasConquistasSteam } from './conquistas-steam';
import { resumirProgressoDoGuia, type EstadoCatalogo } from './dados-do-inicio';
import { caminhoDaFicha } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { BarraDoInicio, classeDaCapa, Icone } from './inicio';
import { CapaDoJogoOnline, type JogoOnline } from './jogos-do-catalogo';
import { mensagemDeErro } from './mensagem-de-erro';
import type { Guia, Pacote } from './pacotes';
import { atualizarProgresso, identificadorDoProgressoSteam, type AlteracaoProgresso } from './progresso';
import { SituacaoDaPlatinaSteam, useRastreamentoSteam } from './rastreamento-steam';
import { PainelDeRetomada } from './retomada-da-platina';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './meu-progresso.css';

type Propriedades = {
  catalogo: EstadoCatalogo;
  titulo: Ref<HTMLHeadingElement>;
  aoRecarregarCatalogo: () => void;
  jogoDoPiloto?: JogoOnline;
  jogos: readonly JogoOnline[];
};

type PacoteComGuia = Pacote & { guia: Guia };
type Filtro = 'em-andamento' | 'concluido';
const semPacotes: Pacote[] = [];
const ordem = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const filtros: { valor: Filtro; rotulo: string }[] = [
  { valor: 'em-andamento', rotulo: 'Em andamento' },
  { valor: 'concluido', rotulo: 'Concluídos' },
];

export function MeuProgresso({ catalogo, titulo, aoRecarregarCatalogo, jogoDoPiloto, jogos }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const fichas = useMemo(() => [guiaPublicado, ...[...pacotes].sort((primeiro, segundo) =>
    ordem.compare(primeiro.jogo.titulo, segundo.jogo.titulo))], [pacotes]);
  const guias = useMemo(() => fichas.filter((pacote): pacote is PacoteComGuia => Boolean(pacote.guia)), [fichas]);
  const { estado, recarregar, registrarAlteracaoConfirmada } = useProgressoDosGuias(guias);
  const steam = useProgressoDoJogo(identificadorDoProgressoSteam(guiaPublicado.jogo.id_aplicativo_steam), true);
  const rastreamento = useRastreamentoSteam();
  const [filtro, definirFiltro] = useState<Filtro>('em-andamento');
  const [guiaEmEdicao, definirGuiaEmEdicao] = useState<string>();
  const [platinaSelecionada, definirPlatinaSelecionada] = useState<string>();
  const [gravando, definirGravando] = useState(false);
  const [erroAoSalvar, definirErroAoSalvar] = useState<string | null>(null);
  const gravacaoEmAndamento = useRef(false);
  const tituloRoteiros = useRef<HTMLHeadingElement>(null);
  const resumos = estado?.tipo === 'pronto' ? guias.map((pacote, indice) => ({
    pacote, ...resumirProgressoDoGuia(pacote.guia, estado.progressos[indice]),
  })) : [];
  const emAndamento = resumos.filter(({ situacao }) => situacao === 'em-andamento');
  const concluidos = resumos.filter(({ situacao }) => situacao === 'concluido');
  const retomada = emAndamento.find(({ pacote }) => pacote.jogo.identificador === platinaSelecionada) ?? emAndamento[0];
  const destaque = resumos.find(({ pacote }) => pacote.jogo.identificador === guiaEmEdicao) ?? retomada;
  const etapa = destaque?.etapa ?? destaque?.pacote.guia.etapas[0];
  const itensDaEtapa = destaque?.pacote.guia.listas
    .filter(({ identificador }) => etapa?.listas.includes(identificador)).flatMap(({ itens }) => itens) ?? [];
  const conquistaDosGuias = resumos.reduce((total, resumo) => total + resumo.conquistasMarcadas, 0);
  const conquistaDaSteam = steam.estado.estado === 'pronto' ? steam.estado.progresso.conquistas_concluidas.length : undefined;
  const eGuiaDaPlatinaSteam = (pacote: Pacote) => rastreamento.ativo && pacote === guiaPublicado;
  const progressoSteam = rastreamento.progresso;
  const platinaSteamConcluida = Boolean(progressoSteam && progressoSteam.marcados === progressoSteam.total);
  const mostrarPlatinaSteam = rastreamento.ativo && platinaSteamConcluida === (filtro === 'concluido');
  const totalEmAndamento = emAndamento.filter(({ pacote }) => !eGuiaDaPlatinaSteam(pacote)).length
    + Number(rastreamento.ativo && !platinaSteamConcluida);
  const lista = (filtro === 'concluido' ? concluidos : emAndamento.filter((resumo) => resumo !== retomada))
    .filter(({ pacote }) => !eGuiaDaPlatinaSteam(pacote));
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
      <div className="grade-meu-progresso">
        <div className="topo-meu-progresso">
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
            ) : (
              <PainelDeRetomada jornadas={emAndamento} jogos={jogos} origem="progresso" selecionada={platinaSelecionada}
                aoSelecionar={(identificador) => { definirGuiaEmEdicao(undefined); definirPlatinaSelecionada(identificador); definirErroAoSalvar(null); }} />
            )}
        </div>
        <div>
          <section className="meus-roteiros" aria-labelledby="titulo-meus-roteiros">
            <h2 id="titulo-meus-roteiros" ref={tituloRoteiros} tabIndex={-1}><Icone nome="livro" /> Minhas Platinas</h2>
            {dadosDoResumo && (
              <>
                <div className="filtros-meus-roteiros" role="group" aria-label="Situação dos roteiros">
                  {filtros.map(({ valor, rotulo }) => (
                    <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => definirFiltro(valor)}>{rotulo}</button>
                  ))}
                </div>
                {lista.length || mostrarPlatinaSteam ? (
                  <ul className="lista-meus-roteiros">
                    {mostrarPlatinaSteam && (
                      <li className="platina-steam-no-progresso">
                        <a href={caminhoDasConquistasSteam({ origem: 'progresso' })}>
                          {jogoDoPiloto?.id_capa && <CapaDoJogoOnline classe="imagem-meus-roteiros" identificador={jogoDoPiloto.id_capa} />}
                          <div>
                            <h3>{guiaPublicado.jogo.titulo}</h3>
                            <p>{progressoSteam
                              ? `${progressoSteam.marcados} de ${progressoSteam.total} conquistas desbloqueadas`
                              : 'Aguardando progresso da Steam'}</p>
                            {progressoSteam && <BarraDoInicio progresso={progressoSteam} rotulo="Progresso das conquistas Steam" />}
                          </div>
                          <Icone nome="avancar" />
                        </a>
                        <SituacaoDaPlatinaSteam />
                      </li>
                    )}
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
                ) : <p className="vazio-meus-roteiros" role="status">{filtro === 'concluido' ? 'Nenhuma Platina concluída.'
                  : retomada ? 'Nenhuma outra Platina em andamento.' : 'Nenhuma Platina em andamento.'}</p>}
              </>
            )}
          </section>
        </div>
        <aside className="lateral-meu-progresso" aria-label="Resumo e checklist">
          <section className="painel" aria-labelledby="titulo-resumo-progresso">
            <h2 id="titulo-resumo-progresso"><Icone nome="trofeu" /> Meu resumo</h2>
            <dl className="resumo-meu-progresso">
              <div><dt><Icone nome="trofeu" /> Platinas em andamento</dt><dd>{dadosDoResumo ? totalEmAndamento : '—'}</dd></div>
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
