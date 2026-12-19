import { capaDoCuphead, guiaPublicadoDoCuphead } from './guia-do-cuphead';
import { useMemo, useRef, useState, type Ref } from 'react';
import { caminhoDasConquistasSteam } from './conquistas-steam';
import { usarCatalogoDeGuiasOnline } from './catalogo-dos-guias-online';
import { jogosLocaisReais, resumirGuiasPorJogo, type EstadoCatalogo } from './dados-do-inicio';
import { caminhoDaFicha } from './destinos-do-inicio';
import { capaDoSilentHill, guiaPublicadoDoSilentHill } from './guia-do-silent-hill';
import { guiaPublicado } from './guia-publicado';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { BarraDoInicio, classeDaCapa, Icone } from './inicio';
import { CapaDoJogo } from './jogos-do-catalogo';
import { mensagemDeErro } from './mensagem-de-erro';
import type { Guia, Pacote } from './pacotes';
import { atualizarProgresso, type AlteracaoProgresso } from './progresso';
import { SituacaoDaPlatinaSteam, usePlatinasSteam } from './rastreamento-steam';
import { PainelDeRetomada } from './retomada-da-platina';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import { jogoDaRetomada, useRetomadasDosGuias } from './usar-retomadas-dos-guias';
import './meu-progresso.css';

type Propriedades = {
  catalogo: EstadoCatalogo;
  titulo: Ref<HTMLHeadingElement>;
  aoRecarregarCatalogo: () => void;
};

type PacoteComGuia = Pacote & { guia: Guia };
type Filtro = 'em-andamento' | 'concluido';
const semPacotes: Pacote[] = [];
const ordem = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const filtros: { valor: Filtro; rotulo: string }[] = [
  { valor: 'em-andamento', rotulo: 'Em andamento' },
  { valor: 'concluido', rotulo: 'Concluídos' },
];

export function MeuProgresso({ catalogo, titulo, aoRecarregarCatalogo }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const fichas = useMemo(() => [guiaPublicado, guiaPublicadoDoSilentHill, guiaPublicadoDoCuphead, ...jogosLocaisReais(pacotes).sort((primeiro, segundo) =>
    ordem.compare(primeiro.jogo.titulo, segundo.jogo.titulo))], [pacotes]);
  const guias = useMemo(() => fichas.filter((pacote): pacote is PacoteComGuia => Boolean(pacote.guia)), [fichas]);
  const { estado, recarregar, registrarAlteracaoConfirmada } = useProgressoDosGuias(guias);
  const platinasSteam = usePlatinasSteam();
  const catalogoOficial = usarCatalogoDeGuiasOnline();
  const { porJogo: progressoDosGuias } = useRetomadasDosGuias(catalogo, catalogoOficial);
  const [filtro, definirFiltro] = useState<Filtro>('em-andamento');
  const [guiaEmEdicao, definirGuiaEmEdicao] = useState<string>();
  const [platinaSelecionada, definirPlatinaSelecionada] = useState<string>();
  const [gravando, definirGravando] = useState(false);
  const [erroAoSalvar, definirErroAoSalvar] = useState<string | null>(null);
  const gravacaoEmAndamento = useRef(false);
  const tituloRoteiros = useRef<HTMLHeadingElement>(null);
  const resumos = estado?.tipo === 'pronto' ? resumirGuiasPorJogo(guias, estado.progressos, platinasSteam) : [];
  const emAndamento = resumos.filter(({ situacao }) => situacao === 'em-andamento');
  const concluidos = resumos.filter(({ situacao }) => situacao === 'concluido');
  const retomada = emAndamento.find(({ pacote }) => pacote.jogo.identificador === platinaSelecionada) ?? emAndamento[0];
  const destaque = resumos.find(({ pacote }) => pacote.jogo.identificador === guiaEmEdicao) ?? retomada;
  const etapa = destaque?.etapa ?? destaque?.pacote.guia.etapas[0];
  const itensDaEtapa = destaque?.pacote.guia.listas
    .filter(({ identificador }) => etapa?.listas.includes(identificador)).flatMap(({ itens }) => itens) ?? [];
  const oficiais = catalogoOficial.flatMap(({ id, ficha }) => {
    const resumo = ficha?.formato === 1 ? progressoDosGuias.get(id) : undefined;
    return resumo && resumo.situacao !== 'nao-iniciado' ? [resumo] : [];
  });
  const conquistaDosGuias = resumos.reduce((total, resumo) => total + resumo.objetivos.marcados, 0)
    + oficiais.reduce((total, resumo) => total + (resumo.progresso?.marcados ?? 0), 0);
  const totalEmAndamento = emAndamento.length + oficiais.filter(({ situacao }) => situacao === 'em-andamento').length;
  const totalConcluidos = concluidos.length + oficiais.filter(({ situacao }) => situacao === 'concluido').length;
  const oficiaisVisiveis = oficiais.filter(({ situacao }) => situacao === filtro);
  const lista = filtro === 'concluido' ? concluidos : emAndamento.filter((resumo) => resumo !== retomada || resumo.steam?.ativa);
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
              <PainelDeRetomada jornadas={emAndamento.map(({ pacote, etapa, objetivos, atividadeEm, situacao }) => ({
                ...jogoDaRetomada(pacote), etapa, progresso: objetivos, atividadeEm, situacao, unidade: 'conquistas',
                destino: { secao: 'roteiro' },
              }))} origem="progresso" selecionada={platinaSelecionada}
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
                {lista.length || oficiaisVisiveis.length ? (
                  <ul className="lista-meus-roteiros">
                    {lista.map(({ pacote, etapa: etapaSalva, objetivos, situacao, steam }) => {
                      const capa = classeDaCapa(pacote.jogo.identificador);
                      const capaIncluida = pacote === guiaPublicado ? imagensIncluidasDoWitcher.capa
                        : pacote === guiaPublicadoDoSilentHill ? capaDoSilentHill : pacote === guiaPublicadoDoCuphead ? capaDoCuphead : undefined;
                      const destino = steam?.ativa && pacote === guiaPublicado ? caminhoDasConquistasSteam({ origem: 'progresso' })
                        : caminhoDaFicha(pacote.jogo, { secao: steam?.ativa ? 'conquistas' : 'roteiro' }, 'progresso');
                      return (
                        <li key={pacote.jogo.identificador} className={steam?.ativa ? 'platina-steam-no-progresso' : undefined}>
                          <a href={destino}>
                            {capaIncluida ? <CapaDoJogo classe="imagem-meus-roteiros" incluida={capaIncluida} />
                              : capa && <span className={`imagem-meus-roteiros ${capa}`} aria-hidden="true" />}
                            <div>
                              <h3>{pacote.jogo.titulo}</h3>
                              <p>{steam?.ativa ? steam.progresso ? `${steam.progresso.marcados} de ${steam.progresso.total} conquistas desbloqueadas`
                                : 'Aguardando progresso da Steam' : situacao === 'concluido' ? (pacote === guiaPublicado ? 'Roteiro Steam concluído' : 'Guia concluído')
                                : etapaSalva?.titulo ?? pacote.guia.etapas[0]?.titulo}</p>
                              <BarraDoInicio progresso={objetivos} rotulo={`Progresso de ${pacote.jogo.titulo}`} />
                            </div>
                            <Icone nome="avancar" />
                          </a>
                          {steam?.ativa && !steam.localAtiva && <SituacaoDaPlatinaSteam idAplicativo={pacote.jogo.id_aplicativo_steam} />}
                        </li>
                      );
                    })}
                    {oficiaisVisiveis.map(({ id, caminho, destino, capa, titulo, progresso, unidade }) => <li key={`oficial-${id}`}>
                      <a href={caminho(destino, 'progresso')}>
                        {capa && <CapaDoJogo classe="imagem-meus-roteiros" incluida={capa} />}
                        <div>
                          <h3>{titulo}</h3>
                          <p>{progresso ? `${progresso.marcados} de ${progresso.total} ${unidade}` : 'Aguardando progresso da Steam'}</p>
                          {progresso && <BarraDoInicio progresso={progresso} rotulo={`Progresso de ${titulo}`} />}
                        </div>
                        <Icone nome="avancar" />
                      </a>
                    </li>)}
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
              <div><dt><Icone nome="livro" /> Conquistas marcadas nos guias</dt><dd>{dadosDoResumo ? conquistaDosGuias : '—'}</dd></div>
              <div><dt><Icone nome="lista" /> Guias e seções concluídos</dt><dd>{dadosDoResumo ? totalConcluidos : '—'}</dd></div>
            </dl>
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
