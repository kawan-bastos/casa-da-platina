import { useMemo, useRef, useSyncExternalStore, type RefObject } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { resumirProgressoDoGuia, type EstadoCatalogo } from './dados-do-inicio';
import { caminhoDaFicha, destinoParaAbrirGuia } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { BarraDeNavegacao, BuscaDoInicio, classeDaCapa, Icone } from './inicio';
import type { DefinicoesCarregadas } from './conquistas-steam';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, dadosDoPiloto, pacoteDaEdicao } from './jogos-do-catalogo';
import type { Guia, Pacote } from './pacotes';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './guias.css';

type Situacao = ReturnType<typeof resumirProgressoDoGuia>['situacao'];
type FiltroDeSituacao = '' | Exclude<Situacao, 'nao-iniciado'>;
type PacoteComGuia = Pacote & { guia: Guia };

export type OpcoesDosGuias = {
  busca: string;
  plataforma: string;
  perdiveis: boolean;
  situacao: FiltroDeSituacao;
  ordem: 'crescente' | 'decrescente';
  pagina: number;
  porPagina: number;
};

export const opcoesIniciaisDosGuias: OpcoesDosGuias = {
  busca: '', plataforma: '', perdiveis: false, situacao: '', ordem: 'crescente', pagina: 1, porPagina: 6,
};

const semPacotes: Pacote[] = [];
const classificador = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const tamanhosDePagina = [6, 12, 24];
const nomesDasSituacoes: Record<Situacao, string> = {
  'nao-iniciado': 'Não iniciado', 'em-andamento': 'Em andamento', concluido: 'Concluído',
};

const indicadores = [
  { situacao: '', rotulo: 'Disponíveis' },
  { situacao: 'em-andamento', rotulo: 'Em andamento' },
  { situacao: 'concluido', rotulo: 'Concluídos' },
] as const;

function prepararGuias(pacotes: PacoteComGuia[]) {
  const plataformas = new Map<string, string>();
  const fichas = pacotes.map((pacote) => {
    const chaves = new Set(pacote.jogo.plataformas.map((nome) => {
      const chave = normalizarTextoDeBusca(nome);
      if (!plataformas.has(chave)) plataformas.set(chave, nome.trim());
      return chave;
    }));
    return {
      pacote,
      chaves,
      indice: normalizarTextoDeBusca([pacote.jogo.titulo, ...pacote.jogo.plataformas].join(' ')),
      perdiveis: pacote.guia.etapas.some(({ alertas }) => alertas.some(({ tipo }) => tipo === 'perdivel')),
    };
  }).sort((primeira, segunda) => classificador.compare(primeira.pacote.jogo.titulo, segunda.pacote.jogo.titulo));
  return {
    fichas,
    plataformas: [...plataformas].sort(([, primeira], [, segunda]) => classificador.compare(primeira, segunda)),
  };
}

type FichaDoGuia = ReturnType<typeof prepararGuias>['fichas'][number];

function CartaoDoGuia({ ficha, situacao, capaPublicada }: { ficha: FichaDoGuia; situacao?: Situacao; capaPublicada?: string }) {
  const { pacote: { jogo, guia }, perdiveis } = ficha;
  const capa = classeDaCapa(jogo.identificador);
  const imagem = jogo === guiaPublicado.jogo ? capaPublicada : undefined;
  const acao = situacao === 'em-andamento' ? 'Continuar guia' : 'Abrir guia';
  return (
    <li>
      <article className={`cartao-guia ${capa || imagem ? 'cartao-guia-com-capa' : ''}`} aria-labelledby={`guia-${jogo.identificador}`}>
        {(capa || imagem) && <div className={`capa-do-guia ${capa}`} aria-hidden="true">
          {imagem && <CapaDoJogoOnline identificador={imagem} />}
        </div>}
        <div className="corpo-do-cartao-guia">
          <header className="cabecalho-do-cartao-guia">
            <h2 id={`guia-${jogo.identificador}`}>{jogo.titulo}</h2>
            {situacao && situacao !== 'nao-iniciado' && (
              <span className={`situacao-do-guia ${situacao}`}>{nomesDasSituacoes[situacao]}</span>
            )}
          </header>
          <p className="plataformas-do-guia">{jogo.plataformas.map((nome) => nome.trim()).join(' · ')}</p>
          <p className="dados-do-guia">
            {guia.etapas.length} {guia.etapas.length === 1 ? 'etapa' : 'etapas'}
            {guia.conquistas.length > 0 && <> · {guia.conquistas.length} {guia.conquistas.length === 1 ? 'conquista' : 'conquistas'}</>}
            {perdiveis && <strong>Com perdíveis</strong>}
          </p>
          <p className="descricao-do-guia">{jogo.descricao}</p>
          <footer className="acoes-do-guia">
            <a className="botao botao-secundario" href={caminhoDaFicha(jogo, undefined, 'guias')}
              aria-label={`Detalhes do jogo ${jogo.titulo}`}>Detalhes</a>
            <a className="botao botao-principal" href={caminhoDaFicha(jogo,
              situacao === 'em-andamento' ? { secao: 'roteiro' } : destinoParaAbrirGuia(jogo), 'guias')}
              aria-label={`${acao} de ${jogo.titulo}`}>{acao}<Icone nome="avancar" /></a>
          </footer>
        </div>
      </article>
    </li>
  );
}

type Propriedades = {
  catalogo: EstadoCatalogo;
  opcoes: OpcoesDosGuias;
  aoMudar: (opcoes: OpcoesDosGuias) => void;
  aoRecarregarCatalogo: () => void;
  titulo: RefObject<HTMLHeadingElement | null>;
  conquistasSteam?: DefinicoesCarregadas;
  capaPublicada?: string;
};

export function GuiasDePlatina({ catalogo, opcoes, aoMudar, aoRecarregarCatalogo, titulo, conquistasSteam, capaPublicada }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const fichasDaBusca = useMemo(() => [guiaPublicado, ...pacotes.filter((pacote) => pacote !== pacoteDoPiloto)], [pacotes, pacoteDoPiloto]);
  const guias = useMemo(() => fichasDaBusca.filter((pacote): pacote is PacoteComGuia => Boolean(pacote.guia)), [fichasDaBusca]);
  const { fichas, plataformas } = useMemo(() => prepararGuias(guias), [guias]);
  const { estado: progresso, recarregar: recarregarProgresso } = useProgressoDosGuias(guias);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const campoDaBusca = useRef<HTMLInputElement>(null);
  const tituloDaLista = useRef<HTMLHeadingElement>(null);
  const progressoDisponivel = progresso?.tipo === 'pronto';

  const resumo = useMemo(() => {
    const situacoes = new Map<string, Situacao>();
    let emAndamento = 0;
    let concluidos = 0;
    if (progresso?.tipo === 'pronto') {
      guias.forEach(({ jogo, guia }, indice) => {
        const { situacao } = resumirProgressoDoGuia(guia, progresso.progressos[indice]);
        situacoes.set(jogo.identificador, situacao);
        if (situacao === 'em-andamento') emAndamento += 1;
        if (situacao === 'concluido') concluidos += 1;
      });
    }
    return { situacoes, emAndamento, concluidos };
  }, [guias, progresso]);

  const situacaoSelecionada = progressoDisponivel ? opcoes.situacao : '';
  const encontrados = useMemo(() => {
    const termos = normalizarTextoDeBusca(opcoes.busca).split(/\s+/).filter(Boolean);
    const filtrados = fichas.filter((ficha) =>
      (!opcoes.plataforma || ficha.chaves.has(opcoes.plataforma))
      && (!opcoes.perdiveis || ficha.perdiveis)
      && (!situacaoSelecionada || resumo.situacoes.get(ficha.pacote.jogo.identificador) === situacaoSelecionada)
      && termos.every((termo) => ficha.indice.includes(termo)),
    );
    return opcoes.ordem === 'decrescente' ? filtrados.reverse() : filtrados;
  }, [fichas, opcoes.busca, opcoes.ordem, opcoes.perdiveis, opcoes.plataforma, resumo.situacoes, situacaoSelecionada]);

  const paginas = Math.max(1, Math.ceil(encontrados.length / opcoes.porPagina));
  const pagina = Math.min(opcoes.pagina, paginas);
  const inicioDaPagina = (pagina - 1) * opcoes.porPagina;
  const fimDaPagina = Math.min(inicioDaPagina + opcoes.porPagina, encontrados.length);

  function filtrar(alteracoes: Partial<OpcoesDosGuias>) {
    aoMudar({ ...opcoes, ...alteracoes, pagina: 1 });
  }

  function mudarPagina(novaPagina: number) {
    aoMudar({ ...opcoes, pagina: novaPagina });
    tituloDaLista.current?.focus();
  }

  function limparFiltros() {
    filtrar({ busca: '', plataforma: '', perdiveis: false, situacao: '' });
    campoDaBusca.current?.focus();
  }

  return (
    <>
      <BarraDeNavegacao>
        <BuscaDoInicio pacotes={fichasDaBusca} podeBuscar conquistasSteam={conquistasSteam} />
      </BarraDeNavegacao>
      {!conectado && <p className="aviso-offline-inicio" role="status">Sem conexão. Os guias deste dispositivo continuam disponíveis.</p>}

      <div className="cabecalho-guias">
        <div className="introducao-guias">
          <h1 ref={titulo} tabIndex={-1}>Guias de Platina</h1>
          <p>Roteiros, conquistas e checklists para completar seus jogos.</p>
          {guias.length > 0 && (
            <label className="busca-dos-guias">
              <span>Pesquisar guias</span>
              <span className="campo-de-busca-guia">
                <Icone nome="busca" />
                <input ref={campoDaBusca} type="search" placeholder="Digite um jogo ou uma plataforma"
                  value={opcoes.busca} onChange={(evento) => filtrar({ busca: evento.currentTarget.value })} />
              </span>
            </label>
          )}
        </div>
        <section className="resumo-dos-guias" aria-labelledby="titulo-resumo-guias">
          <h2 id="titulo-resumo-guias">Meus guias</h2>
          <div className="indicadores-dos-guias" role="group" aria-label="Filtrar pela situação do guia">
            {indicadores.map(({ situacao, rotulo }) => {
              const quantidade = situacao === '' ? guias.length
                : progressoDisponivel ? (situacao === 'concluido' ? resumo.concluidos : resumo.emAndamento) : '—';
              return (
                <button key={situacao} type="button" aria-pressed={situacaoSelecionada === situacao}
                  disabled={!guias.length || (situacao !== '' && !progressoDisponivel)}
                  onClick={() => filtrar({ situacao })}>
                  <span>{rotulo}</span><strong>{quantidade}</strong>
                </button>
              );
            })}
          </div>
          {catalogo.estado === 'carregando' && <p role="status">Carregando guias instalados…</p>}
          {!progresso && <p role="status">Carregando progresso local…</p>}
          {progresso?.tipo === 'erro' && (
            <div className="erro-dos-guias">
              <p role="alert">{progresso.mensagem}</p>
              <button type="button" className="ligacao-inicio" onClick={() => {
                titulo.current?.focus();
                recarregarProgresso();
              }}>Tentar novamente</button>
            </div>
          )}
        </section>
      </div>

      {catalogo.estado === 'erro' && (
        <section className="estado-vazio">
          <h2>Pacotes instalados indisponíveis</h2>
          <p role="alert">{catalogo.mensagem}</p>
          <button className="botao botao-secundario" type="button" onClick={aoRecarregarCatalogo}>Tentar novamente</button>
        </section>
      )}

      {guias.length > 0 && (
        <>
          <div className="filtros-dos-guias">
            <div className="plataformas-de-guias" role="group" aria-label="Plataforma">
              <span>Plataforma</span>
              <button type="button" aria-pressed={opcoes.plataforma === ''} onClick={() => filtrar({ plataforma: '' })}>Todas</button>
              {plataformas.map(([chave, nome]) => (
                <button key={chave} type="button" aria-pressed={opcoes.plataforma === chave}
                  onClick={() => filtrar({ plataforma: chave })}>{nome}</button>
              ))}
            </div>
            <label className="filtro-perdiveis-guias">
              <input type="checkbox" checked={opcoes.perdiveis} onChange={(evento) => filtrar({ perdiveis: evento.currentTarget.checked })} />
              Só com perdíveis
            </label>
            <label className="controle-de-guias">
              Ordenar por
              <select value={opcoes.ordem} onChange={(evento) => filtrar({ ordem: evento.currentTarget.value === 'decrescente' ? 'decrescente' : 'crescente' })}>
                <option value="crescente">Título A–Z</option>
                <option value="decrescente">Título Z–A</option>
              </select>
            </label>
          </div>
          <section className="listagem-dos-guias" aria-labelledby="titulo-lista-guias">
            <h2 id="titulo-lista-guias" ref={tituloDaLista} tabIndex={-1} className="titulo-da-lista-guias">Guias encontrados</h2>
            {encontrados.length === 0 ? (
              <div className="estado-vazio">
                <p>Nenhum guia corresponde aos filtros.</p>
                <button className="botao botao-secundario" type="button" onClick={limparFiltros}>Limpar filtros</button>
              </div>
            ) : (
              <ul className="cartoes-de-guias">
                {encontrados.slice(inicioDaPagina, fimDaPagina).map((ficha) => (
                  <CartaoDoGuia key={ficha.pacote.jogo.identificador} ficha={ficha}
                    situacao={resumo.situacoes.get(ficha.pacote.jogo.identificador)} capaPublicada={capaPublicada} />
                ))}
              </ul>
            )}
            <div className="rodape-dos-guias">
              <p role="status">{encontrados.length === 1 ? '1 guia encontrado' : encontrados.length === 0 ? '0 guias encontrados'
                : `Exibindo ${inicioDaPagina + 1}–${fimDaPagina} de ${encontrados.length} guias`}</p>
              {paginas > 1 && (
                <nav className="paginas-de-guias" aria-label="Páginas dos guias">
                  <button className="botao botao-secundario" type="button" disabled={pagina === 1}
                    onClick={() => mudarPagina(pagina - 1)}>Anterior</button>
                  <span>Página {pagina} de {paginas}</span>
                  <button className="botao botao-secundario" type="button" disabled={pagina === paginas}
                    onClick={() => mudarPagina(pagina + 1)}>Próxima</button>
                </nav>
              )}
              <label className="controle-de-guias">
                Guias por página
                <select value={opcoes.porPagina} onChange={(evento) => filtrar({ porPagina: Number(evento.currentTarget.value) })}>
                  {tamanhosDePagina.map((tamanho) => <option key={tamanho} value={tamanho}>{tamanho}</option>)}
                </select>
              </label>
            </div>
          </section>
        </>
      )}
    </>
  );
}
