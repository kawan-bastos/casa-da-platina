import { invoke, isTauri } from '@tauri-apps/api/core';
import { useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type RefObject } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { comparacoesComunitarias, type ComparacaoComunitaria } from './comparacoes-de-platina';
import { resumirJornadas, resumirProgressoDoGuia, type EstadoCatalogo } from './dados-do-inicio';
import { caminhoDaFicha, destinoParaAbrirGuia } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { classeDaCapa, Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { dadosDoPiloto, pacoteDaEdicao, temConquistasSteam, useImagemDoJogoOnline,
  type JogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import type { Guia, Pacote } from './pacotes';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './guias.css';

type Situacao = ReturnType<typeof resumirProgressoDoGuia>['situacao'];
type PacoteComGuia = Pacote & { guia: Guia };
type Jornada = ReturnType<typeof resumirJornadas>['emAndamento'][number];
type Faixa = { valor: string; rotulo: string; minimo: number; maximo: number };

type FichaDaComparacao = {
  identificador: string;
  titulo: string;
  plataformas: string[];
  comentario: string;
  perdiveis: boolean | null;
  arte?: string | null;
  pacote?: PacoteComGuia;
  comparacao?: ComparacaoComunitaria;
};

export type OpcoesDosGuias = {
  busca: string;
  plataforma: string;
  dificuldade: string;
  tempo: string;
  semPerdiveis: boolean;
  situacao: '' | Exclude<Situacao, 'nao-iniciado'>;
  ordem: 'destaques' | 'crescente' | 'decrescente';
  pagina: number;
  porPagina: number;
};

export const opcoesIniciaisDosGuias: OpcoesDosGuias = {
  busca: '', plataforma: '', dificuldade: '', tempo: '', semPerdiveis: false,
  situacao: '', ordem: 'destaques', pagina: 1, porPagina: 6,
};

const semPacotes: Pacote[] = [];
const classificador = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const tamanhosDePagina = [6, 12, 24];
const dificuldades: Faixa[] = [
  { valor: 'leve', rotulo: '1 a 4 de 10', minimo: 1, maximo: 4 },
  { valor: 'moderada', rotulo: '5 a 7 de 10', minimo: 5, maximo: 7 },
  { valor: 'alta', rotulo: '8 a 10 de 10', minimo: 8, maximo: 10 },
];
const tempos: Faixa[] = [
  { valor: 'curto', rotulo: 'Até 50 h', minimo: 0, maximo: 50 },
  { valor: 'medio', rotulo: '51 a 99 h', minimo: 51, maximo: 99 },
  { valor: 'longo', rotulo: '100 h ou mais', minimo: 100, maximo: Infinity },
];

function chaveDaPlataforma(nome: string) {
  const chave = normalizarTextoDeBusca(nome);
  return chave === 'ps4' ? 'playstation 4' : chave;
}

function tituloParaComparar(titulo: string) {
  return normalizarTextoDeBusca(titulo).replace(/[^a-z0-9]+/g, ' ').trim();
}

function prepararComparacoes(guias: PacoteComGuia[], jogos: readonly JogoOnline[]): FichaDaComparacao[] {
  const arteDoPiloto = jogos.find(temConquistasSteam)?.id_arte;
  const comunitarias = comparacoesComunitarias.map((comparacao) => ({
    identificador: `comunitaria:${comparacao.slug}`,
    titulo: comparacao.titulo,
    plataformas: ['PlayStation 4'],
    comentario: comparacao.comentario,
    perdiveis: comparacao.perdiveis,
    arte: jogos.find((jogo) => jogo.slug === comparacao.slug)?.id_arte,
    comparacao,
  }));
  const locais = guias.map((pacote) => {
    const { jogo, guia } = pacote;
    const publicado = pacote === guiaPublicado;
    const alertaDePerdivel = guia.etapas.some(({ alertas }) => alertas.some(({ tipo }) => tipo === 'perdivel'));
    return {
      identificador: jogo.identificador,
      titulo: jogo.titulo,
      plataformas: jogo.plataformas,
      comentario: publicado ? '100% das conquistas na Steam. O guia já cobre a carta de Gwent de Zoltan Chivay.' : jogo.descricao,
      perdiveis: publicado || alertaDePerdivel ? true : null,
      arte: publicado ? arteDoPiloto : jogos.find((entrada) => tituloParaComparar(entrada.titulo) === tituloParaComparar(jogo.titulo))?.id_arte,
      pacote,
    };
  });
  return [...comunitarias, ...locais];
}

function valorDaDificuldade(dificuldade: ComparacaoComunitaria['dificuldade']) {
  return dificuldade.maximo === undefined ? `${dificuldade.minimo}/10` : `${dificuldade.minimo}–${dificuldade.maximo}/10`;
}

function valorDoTempo(tempo: ComparacaoComunitaria['tempo']) {
  return tempo.maximo === undefined ? `${tempo.minimo} h ou mais` : `${tempo.minimo}–${tempo.maximo} h`;
}

function naFaixa(estimativa: ComparacaoComunitaria['dificuldade'] | undefined, faixa: Faixa | undefined, aberta = false) {
  if (!faixa) return true;
  if (!estimativa) return false;
  const limite = estimativa.maximo ?? (aberta ? Infinity : estimativa.minimo);
  return estimativa.minimo <= faixa.maximo && limite >= faixa.minimo;
}

function ArteDoGuia({ ficha }: { ficha: FichaDaComparacao }) {
  const { url, indicarFalha } = useImagemDoJogoOnline({ identificador: ficha.arte, panoramica: true });
  const classeLocal = classeDaCapa(ficha.identificador);
  return (
    <div className={`arte-do-guia ${classeLocal}`} data-jogo={ficha.comparacao?.slug} aria-hidden="true">
      {url ? <img src={url} alt="" decoding="async" onError={indicarFalha} /> : !classeLocal && <Icone nome="trofeu" />}
    </div>
  );
}

function CartaoDoGuia({ ficha, situacao }: { ficha: FichaDaComparacao; situacao?: Situacao }) {
  const { pacote, comparacao, titulo, plataformas, comentario, perdiveis } = ficha;
  const jogo = pacote?.jogo;
  const fonte = comparacao?.fonte;
  const retomar = situacao === 'em-andamento';
  const plataforma = pacote === guiaPublicado ? 'PC · Steam' : plataformas.map((nome) => nome.trim()).join(' · ');
  const [erroAoAbrirFonte, definirErroAoAbrirFonte] = useState(false);

  function abrirFonte(evento: MouseEvent<HTMLAnchorElement>) {
    if (!isTauri() || (evento.type === 'auxclick' && evento.button !== 1)) return;
    evento.preventDefault();
    definirErroAoAbrirFonte(false);
    void invoke('abrir_guia_no_navegador', { endereco: evento.currentTarget.href })
      .catch(() => definirErroAoAbrirFonte(true));
  }

  return (
    <li>
      <article className="cartao-guia" aria-labelledby={`guia-${ficha.identificador}`}>
        <ArteDoGuia ficha={ficha} />
        <div className="corpo-do-cartao-guia">
          <h3 id={`guia-${ficha.identificador}`}>{titulo}</h3>
          <p className="plataformas-do-guia">
            {comparacao?.edicao && <span>{comparacao.edicao}</span>}
            <span className="plataforma-do-cartao-guia">{comparacao ? 'PS4' : plataforma}</span>
            {situacao === 'concluido' && <span>{pacote === guiaPublicado ? 'Seção concluída' : 'Guia concluído'}</span>}
          </p>
          <dl className="dados-do-guia">
            <div><dt>Dificuldade</dt><dd>{comparacao ? valorDaDificuldade(comparacao.dificuldade) : 'Sem estimativa'}</dd></div>
            <div><dt>Tempo estimado</dt><dd>{comparacao ? valorDoTempo(comparacao.tempo) : 'Sem estimativa'}</dd></div>
            <div><dt>Perdíveis</dt><dd className={perdiveis ? 'guia-com-perdiveis' : undefined}>
              {perdiveis === null ? 'Sem dados' : perdiveis ? 'Sim' : 'Não'}
            </dd></div>
          </dl>
          <p className="descricao-do-guia">{comentario}</p>
          <footer className={`acoes-do-guia${fonte ? ' acoes-do-guia-com-fonte' : ''}`}>
            {fonte && <a className="botao botao-guia" href={fonte.url} target="_blank" rel="noopener noreferrer"
              onClick={abrirFonte} onAuxClick={abrirFonte}
              aria-label={`Abrir guia externo de ${titulo} no navegador`}>
              Abrir guia externo <Icone nome="avancar" />
            </a>}
            {fonte && <small>Fonte: <a className="fonte-do-guia" href={fonte.url} target="_blank" rel="noopener noreferrer"
              onClick={abrirFonte} onAuxClick={abrirFonte} aria-label={`Fonte de ${titulo}, ${fonte.nome} (abre no navegador)`}>{fonte.nome}</a></small>}
            {erroAoAbrirFonte && <p className="erro-fonte-do-guia" role="alert">Não foi possível abrir o navegador.</p>}
            {jogo && (retomar
              ? <LinkDeRetomada href={caminhoDaFicha(jogo, { secao: 'roteiro' }, 'guias')} aria-label={`Retomar guia de ${titulo}`} />
              : <a className="botao botao-guia" href={caminhoDaFicha(jogo, destinoParaAbrirGuia(jogo), 'guias')}
                aria-label={`Abrir guia de ${titulo}`}>Abrir guia <Icone nome="avancar" /></a>)}
            {jogo && <a className="ligacao-inicio ver-ficha-guia" href={caminhoDaFicha(jogo, undefined, 'guias')}
              aria-label={`Ver ficha de ${titulo}`}>Ver ficha do jogo</a>}
          </footer>
        </div>
      </article>
    </li>
  );
}

function FaixaDeRetomada({ jornada, ficha }: { jornada: Jornada; ficha: FichaDaComparacao }) {
  const { pacote, etapa, objetivos } = jornada;
  const checklist = pacote === guiaPublicado || pacote.guia?.conquistas.length === 0 ? 'itens' : 'objetivos';
  const contagem = `${objetivos.marcados} de ${objetivos.total} ${checklist}`;
  return (
    <section className="faixa-de-retomada-guia" aria-labelledby="titulo-retomada-guias">
      <ArteDoGuia ficha={ficha} />
      <div className="texto-da-faixa-guia">
        <h2 id="titulo-retomada-guias">Continue de onde parou</h2>
        <p className="jogo-da-faixa-guia">{pacote.jogo.titulo}</p>
        {etapa && <p className="etapa-da-faixa-guia">{etapa.titulo}</p>}
      </div>
      {objetivos.total > 0 && <div className="progresso-da-faixa-guia">
        <progress value={objetivos.marcados} max={objetivos.total} aria-label={`Progresso de ${pacote.jogo.titulo}`}
          aria-valuetext={contagem} />
        <span>{contagem}</span>
      </div>}
      <LinkDeRetomada href={caminhoDaFicha(pacote.jogo, { secao: 'roteiro' }, 'guias')} />
    </section>
  );
}

type Propriedades = {
  catalogo: EstadoCatalogo;
  opcoes: OpcoesDosGuias;
  aoMudar: (opcoes: OpcoesDosGuias) => void;
  aoRecarregarCatalogo: () => void;
  titulo: RefObject<HTMLHeadingElement | null>;
  selecao: ReturnType<typeof usePaginaDoCatalogo>;
};

export function GuiasDePlatina({ catalogo, opcoes, aoMudar, aoRecarregarCatalogo, titulo, selecao }: Propriedades) {
  const { jogos } = selecao;
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const guias = useMemo(() => [guiaPublicado, ...pacotes
    .filter((pacote): pacote is PacoteComGuia => pacote !== pacoteDoPiloto && Boolean(pacote.guia))
    .sort((a, b) => classificador.compare(a.jogo.titulo, b.jogo.titulo))], [pacotes, pacoteDoPiloto]);
  const fichas = useMemo(() => prepararComparacoes(guias, jogos), [guias, jogos]);
  const plataformas = useMemo(() => {
    const opcoes = new Map<string, string>();
    for (const ficha of fichas) {
      for (const nome of ficha.plataformas) {
        const chave = chaveDaPlataforma(nome);
        if (!opcoes.has(chave)) opcoes.set(chave, nome.trim());
      }
    }
    return [...opcoes].sort(([, a], [, b]) => classificador.compare(a, b));
  }, [fichas]);
  const { estado: progresso, recarregar: recarregarProgresso } = useProgressoDosGuias(guias);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const campoDaBusca = useRef<HTMLInputElement>(null);
  const tituloDaLista = useRef<HTMLHeadingElement>(null);
  const situacoes = useMemo(() => {
    const estados = new Map<string, Situacao>();
    if (progresso?.tipo === 'pronto') {
      guias.forEach(({ jogo, guia }, indice) => {
        const salvo = progresso.progressos[indice];
        if (salvo) estados.set(jogo.identificador, resumirProgressoDoGuia(guia, salvo).situacao);
      });
    }
    return estados;
  }, [guias, progresso]);
  const jornada = useMemo(() => progresso?.tipo === 'pronto' ? resumirJornadas(guias, progresso.progressos).emAndamento[0] : undefined,
    [guias, progresso]);
  const fichaDaRetomada = jornada && fichas.find(({ pacote }) => pacote === jornada.pacote);

  const situacaoSelecionada = progresso?.tipo === 'pronto' ? opcoes.situacao : '';
  const encontrados = useMemo(() => {
    const termos = normalizarTextoDeBusca(opcoes.busca).split(/\s+/).filter(Boolean);
    const dificuldade = dificuldades.find(({ valor }) => valor === opcoes.dificuldade);
    const tempo = tempos.find(({ valor }) => valor === opcoes.tempo);
    const filtrados = fichas.filter((ficha) => {
      const indice = normalizarTextoDeBusca([ficha.titulo, ficha.comparacao?.edicao, ...ficha.plataformas,
        ficha.comparacao && 'PS4'].filter(Boolean).join(' '));
      return (!opcoes.plataforma || ficha.plataformas.some((nome) => chaveDaPlataforma(nome) === opcoes.plataforma))
        && (!opcoes.semPerdiveis || ficha.perdiveis === false)
        && (!situacaoSelecionada || situacoes.get(ficha.identificador) === situacaoSelecionada)
        && naFaixa(ficha.comparacao?.dificuldade, dificuldade)
        && naFaixa(ficha.comparacao?.tempo, tempo, true)
        && termos.every((termo) => indice.includes(termo));
    });
    if (opcoes.ordem === 'destaques') return filtrados;
    const ordem = opcoes.ordem === 'crescente' ? 1 : -1;
    return filtrados.sort((a, b) => ordem * classificador.compare(a.titulo, b.titulo));
  }, [fichas, opcoes, situacoes, situacaoSelecionada]);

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
    filtrar({ busca: '', plataforma: '', dificuldade: '', tempo: '', semPerdiveis: false, situacao: '' });
    campoDaBusca.current?.focus();
  }

  return (
    <>
      <h1 className="titulo-dos-guias" ref={titulo} tabIndex={-1}><Icone nome="trofeu" />Guias de Platina</h1>
      {!conectado && <p className="aviso-offline-inicio" role="status">Você está offline. Os guias locais continuam disponíveis.</p>}
      {jornada && fichaDaRetomada && <FaixaDeRetomada jornada={jornada} ficha={fichaDaRetomada} />}
      {progresso?.tipo === 'erro' && (
        <p className="aviso aviso-erro" role="alert">{progresso.mensagem}{' '}
          <button type="button" className="ligacao-inicio" onClick={recarregarProgresso}>Tentar carregar progresso</button>
        </p>
      )}
      {catalogo.estado === 'erro' && (
        <p className="aviso aviso-erro" role="alert">{catalogo.mensagem}{' '}
          <button type="button" className="ligacao-inicio" onClick={aoRecarregarCatalogo}>Tentar carregar guias locais</button>
        </p>
      )}

      <section className="listagem-dos-guias" aria-labelledby="titulo-lista-guias">
        <h2 id="titulo-lista-guias" ref={tituloDaLista} tabIndex={-1}>Compare as platinas</h2>
        <div className="filtros-dos-guias" role="search" aria-label="Filtros das platinas">
          <label className="campo-de-busca-guia">
            <Icone nome="busca" />
            <input ref={campoDaBusca} type="search" aria-label="Buscar por jogo" placeholder="Buscar por jogo…"
              value={opcoes.busca} onChange={(evento) => filtrar({ busca: evento.currentTarget.value })} />
          </label>
          <select aria-label="Plataforma" value={opcoes.plataforma} onChange={(evento) => filtrar({ plataforma: evento.currentTarget.value })}>
            <option value="">Plataforma</option>
            {plataformas.map(([chave, nome]) => <option key={chave} value={chave}>{nome}</option>)}
          </select>
          <select aria-label="Dificuldade" value={opcoes.dificuldade} onChange={(evento) => filtrar({ dificuldade: evento.currentTarget.value })}>
            <option value="">Dificuldade</option>
            {dificuldades.map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
          <select aria-label="Tempo estimado" value={opcoes.tempo} onChange={(evento) => filtrar({ tempo: evento.currentTarget.value })}>
            <option value="">Tempo estimado</option>
            {tempos.map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
          <label className="filtro-perdiveis-guias">
            <input type="checkbox" checked={opcoes.semPerdiveis} onChange={(evento) => filtrar({ semPerdiveis: evento.currentTarget.checked })} />
            Sem perdíveis
          </label>
        </div>

        {encontrados.length === 0 ? (
          <div className="estado-vazio">
            <p>Nenhuma platina corresponde aos filtros.</p>
            <button className="botao botao-secundario" type="button" onClick={limparFiltros}>Limpar filtros</button>
          </div>
        ) : (
          <ul className="cartoes-de-guias">
            {encontrados.slice(inicioDaPagina, fimDaPagina).map((ficha) => (
              <CartaoDoGuia key={ficha.identificador} ficha={ficha} situacao={situacoes.get(ficha.identificador)} />
            ))}
          </ul>
        )}

        <div className="rodape-dos-guias">
          <p>Estimativas de guias comunitários para PS4.</p>
          <p role="status">{catalogo.estado === 'carregando' ? 'Carregando guias locais…'
            : encontrados.length ? `Exibindo ${inicioDaPagina + 1}–${fimDaPagina} de ${encontrados.length}` : '0 resultados'}</p>
        </div>
        {conectado && selecao.erro != null && (
          <p className="aviso-artes-dos-guias" role="status">
            Artes do catálogo indisponíveis.{' '}
            <button className="ligacao-inicio" type="button" onClick={() => void selecao.tentarNovamente()}>Recarregar artes</button>
          </p>
        )}

        <details className="opcoes-da-lista-de-guias">
          <summary>Opções da lista</summary>
          <div className="controles-da-lista-de-guias">
            <label>Ordenar por
              <select value={opcoes.ordem} onChange={(evento) => filtrar({ ordem: evento.currentTarget.value as OpcoesDosGuias['ordem'] })}>
                <option value="destaques">Destaques</option>
                <option value="crescente">Título A–Z</option>
                <option value="decrescente">Título Z–A</option>
              </select>
            </label>
            <label>Situação do guia
              <select disabled={progresso?.tipo !== 'pronto'} value={situacaoSelecionada}
                onChange={(evento) => filtrar({ situacao: evento.currentTarget.value as OpcoesDosGuias['situacao'] })}>
                <option value="">Todas</option>
                <option value="em-andamento">Em andamento</option>
                <option value="concluido">Concluído</option>
              </select>
            </label>
            <label>Por página
              <select value={opcoes.porPagina} onChange={(evento) => filtrar({ porPagina: Number(evento.currentTarget.value) })}>
                {tamanhosDePagina.map((tamanho) => <option key={tamanho} value={tamanho}>{tamanho}</option>)}
              </select>
            </label>
          </div>
        </details>
        {paginas > 1 && (
          <nav className="paginas-de-guias" aria-label="Páginas da comparação">
            <button className="botao botao-secundario" type="button" disabled={pagina === 1}
              onClick={() => mudarPagina(pagina - 1)}>Anterior</button>
            <span>Página {pagina} de {paginas}</span>
            <button className="botao botao-secundario" type="button" disabled={pagina === paginas}
              onClick={() => mudarPagina(pagina + 1)}>Próxima</button>
          </nav>
        )}
      </section>
    </>
  );
}
