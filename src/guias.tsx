import { arteDoCuphead, estimativasDoCuphead, fontesDoCuphead, guiaPublicadoDoCuphead, resumoDoCuphead } from './guia-do-cuphead';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type RefObject } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { encontrarEntradaDeGuiaOnline, usarCatalogoDeGuiasOnline, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { dificuldadesDosGuias, situacoesDosGuias, temposDosGuias,
  type OpcoesDosGuias } from './filtros-de-navegacao';
import { valorDaDificuldade, valorDoTempo, type Estimativa } from './comparacoes-de-platina';
import { resumirJornadas, resumirProgressoDoGuia } from './dados-do-inicio';
import { caminhoDaFicha, caminhoDaFichaOficial } from './destinos-do-inicio';
import { estimativasDoGuiaPublicado, guiaPublicado, plataformasDoGuiaPublicado } from './guia-publicado';
import { arteDoSilentHill, estimativasDoSilentHill, fontesDoSilentHill, guiaPublicadoDoSilentHill,
  idSteamDoSilentHill, plataformasDoSilentHill, resumoDoSilentHill } from './guia-do-silent-hill';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { temConquistasSteam, useImagemDoJogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import type { Guia, Pacote } from './pacotes';
import { usePlatinasDosGuiasOficiais } from './rastreamento-steam';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './guias.css';

type Situacao = ReturnType<typeof resumirProgressoDoGuia>['situacao'];
type Jornada = ReturnType<typeof resumirJornadas>['emAndamento'][number];
type Faixa = (typeof dificuldadesDosGuias)[number];
type Cartao = {
  pacote: Pacote & { guia: Guia };
  resumo?: EntradaDeGuiaOnline;
  titulo?: string;
  plataformas: string[];
  estimativas: { dificuldade: Estimativa; tempo: Estimativa };
  filtros: string[];
  busca: string;
  imagem: string;
  semPerdiveis?: boolean;
  fonte: { nome: string; url: string };
  descricao: string;
};

const classificador = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const plataformasParaBusca = [...plataformasDoGuiaPublicado, 'PC (Windows)', 'Xbox One', 'Xbox Series X|S', 'PlayStation 4', 'PlayStation 5'];
const cartoes: Cartao[] = [
  { pacote: guiaPublicadoDoCuphead, plataformas: guiaPublicadoDoCuphead.jogo.plataformas,
    resumo: resumoDoCuphead,
    estimativas: estimativasDoCuphead, filtros: plataformasParaBusca, busca: 'PS4 PS5 DLC The Delicious Last Course',
    imagem: arteDoCuphead, semPerdiveis: resumoDoCuphead.semPerdiveis,
    fonte: { nome: 'PlayStationTrophies', url: fontesDoCuphead.dificuldade },
    descricao: '25–50 h para o jogo base; DLC: mais 8–15 h. Estimativa editorial para iniciantes.' },
  {
    pacote: guiaPublicado, plataformas: plataformasDoGuiaPublicado, filtros: plataformasParaBusca,
    busca: 'PS4 PS5', estimativas: estimativasDoGuiaPublicado, imagem: imagensIncluidasDoWitcher.destaque,
    fonte: estimativasDoGuiaPublicado.fonte, descricao: 'Tempo para 100%, incluindo Hearts of Stone e Blood and Wine.',
  },
  {
    pacote: guiaPublicadoDoSilentHill, plataformas: plataformasDoSilentHill, estimativas: estimativasDoSilentHill,
    resumo: resumoDoSilentHill,
    filtros: [...plataformasDoSilentHill, 'PC (Windows)', 'Xbox Series X|S', 'PlayStation 5'],
    busca: 'PS5 Xbox Play Anywhere', imagem: arteDoSilentHill,
    semPerdiveis: resumoDoSilentHill.semPerdiveis,
    fonte: { nome: 'PowerPyx', url: fontesDoSilentHill.dificuldade },
    descricao: 'Tempo para a platina no PS5 ou 100% do jogo base na Steam e no Xbox.',
  },
];
const guiasPublicados = cartoes.map(({ pacote }) => pacote);

function naFaixa(estimativa: Estimativa, faixa: Faixa | undefined) {
  if (!faixa) return true;
  const limite = estimativa.maximo ?? estimativa.minimo;
  return estimativa.minimo <= faixa.maximo && limite >= faixa.minimo;
}

function ArteDoGuia({ arte, imagem }: { arte?: string | null; imagem?: string }) {
  const { url, indicarFalha } = useImagemDoJogoOnline({ identificador: arte, panoramica: true,
    incluida: imagem });
  return (
    <div className="arte-do-guia" aria-hidden="true">
      {url ? <img src={url} alt="" decoding="async" onError={indicarFalha} /> : <Icone nome="trofeu" />}
    </div>
  );
}

type CartaoVisivel = Pick<Cartao, 'plataformas' | 'estimativas' | 'semPerdiveis' | 'descricao'> & {
  id: string; titulo: string; href: string; imagem?: string; fonte?: Cartao['fonte'];
};

function CartaoDoGuia({ cartao, arte, situacao }: { cartao: CartaoVisivel; arte?: string | null; situacao?: Situacao }) {
  const { id: identificador, titulo, imagem, plataformas, estimativas: { dificuldade, tempo }, fonte, descricao } = cartao;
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
      <article className="cartao-guia" aria-labelledby={`guia-${identificador}`}>
        <ArteDoGuia arte={arte} imagem={imagem} />
        <div className="corpo-do-cartao-guia">
          <header className="identificacao-do-guia">
            <h3 id={`guia-${identificador}`}>{titulo}</h3>
            <p className="plataformas-do-guia">
              <span className="plataforma-do-cartao-guia">{plataformas.join(' · ')}</span>
              {situacao === 'concluido' && <span>Roteiro Steam concluído</span>}
            </p>
          </header>
          <dl className="dados-do-guia">
            <div><dt>Dificuldade</dt><dd>{valorDaDificuldade(dificuldade)}</dd></div>
            <div><dt>Tempo estimado</dt><dd>{valorDoTempo(tempo)}</dd></div>
            <div><dt>Perdíveis</dt><dd className={cartao.semPerdiveis ? undefined : 'guia-com-perdiveis'}>{cartao.semPerdiveis ? 'Não' : 'Sim'}</dd></div>
          </dl>
          <p className="descricao-do-guia">{descricao}</p>
          {erroAoAbrirFonte && <p className="erro-fonte-do-guia" role="alert">Não foi possível abrir o navegador.</p>}
          <footer className="acoes-do-guia">
            <a className="botao ver-jogo-destaque" href={cartao.href} aria-label={`Ver jogo ${titulo}`}>
              <span>Ver jogo</span>
            </a>
            {fonte && <small>Fonte da dificuldade: <a className="fonte-do-guia" href={fonte.url} target="_blank" rel="noopener noreferrer"
              onClick={abrirFonte} onAuxClick={abrirFonte} aria-label={`Fonte de ${titulo}, ${fonte.nome} (abre no navegador)`}>{fonte.nome}</a></small>}
          </footer>
        </div>
      </article>
    </li>
  );
}

function FaixaDeRetomada({ jornada, arte, imagem }: { jornada: Jornada; arte?: string | null; imagem?: string }) {
  const { pacote, etapa, objetivos } = jornada;
  const checklist = pacote.guia?.conquistas.length === 0 ? 'itens' : 'objetivos';
  const contagem = `${objetivos.marcados} de ${objetivos.total} ${checklist}`;
  return (
    <section className="faixa-de-retomada-guia" aria-labelledby="titulo-retomada-guias">
      <ArteDoGuia arte={arte} imagem={imagem} />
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
  opcoes: OpcoesDosGuias;
  aoMudar: (opcoes: OpcoesDosGuias) => void;
  titulo: RefObject<HTMLHeadingElement | null>;
  selecao: ReturnType<typeof usePaginaDoCatalogo>;
};

export function GuiasDePlatina({ opcoes, aoMudar, titulo, selecao }: Propriedades) {
  const catalogoOnline = usarCatalogoDeGuiasOnline();
  const jornadasOficiais = usePlatinasDosGuiasOficiais();
  const fichasOficiais = catalogoOnline.filter(({ id, ficha }) => ficha?.formato === 1 && !cartoes.some(({ resumo }) => resumo?.id === id));
  const plataformas = [...new Set([...plataformasParaBusca, ...fichasOficiais.flatMap((entrada) => entrada.plataformas)])]
    .map((nome) => [normalizarTextoDeBusca(nome), nome] as const).sort(([, a], [, b]) => classificador.compare(a, b));
  const arte = selecao.jogos.find(temConquistasSteam)?.id_arte;
  const arteSilentHill = selecao.jogos.find((jogo) => jogo.id_aplicativo_steam === idSteamDoSilentHill)?.id_arte;
  const { estado: progresso, recarregar: recarregarProgresso } = useProgressoDosGuias(guiasPublicados);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const campoDaBusca = useRef<HTMLInputElement>(null);
  const salvos = progresso?.tipo === 'pronto' ? progresso.progressos : undefined;
  const jornada = useMemo(() => salvos && resumirJornadas(guiasPublicados, salvos).emAndamento[0], [salvos]);
  const cartaoDaJornada = cartoes.find(({ pacote }) => pacote === jornada?.pacote);
  const plataformaSelecionada = plataformas.some(([chave]) => chave === opcoes.plataforma) ? opcoes.plataforma : '';
  const situacaoSelecionada = salvos ? opcoes.situacao : '';
  const termos = normalizarTextoDeBusca(opcoes.busca).split(/\s+/).filter(Boolean);
  const dificuldade = dificuldadesDosGuias.find(({ valor }) => valor === opcoes.dificuldade);
  const tempo = temposDosGuias.find(({ valor }) => valor === opcoes.tempo);
  function corresponde({ estimativas, semPerdiveis }: Pick<Cartao, 'estimativas' | 'semPerdiveis'>, titulo: string, filtros: string[], busca = '') {
    const indiceDeBusca = normalizarTextoDeBusca([titulo, ...filtros, busca].join(' '));
    return (!opcoes.semPerdiveis || semPerdiveis)
      && (!plataformaSelecionada || filtros.some((nome) => normalizarTextoDeBusca(nome) === plataformaSelecionada))
      && naFaixa(estimativas.dificuldade, dificuldade) && naFaixa(estimativas.tempo, tempo)
      && termos.every((termo) => indiceDeBusca.includes(termo));
  }
  const visiveis = cartoes.flatMap((incluido, indice) => {
    const entrada = incluido.resumo && encontrarEntradaDeGuiaOnline(catalogoOnline, incluido.resumo);
    const cartao: Cartao = entrada
      ? { ...incluido, titulo: entrada.titulo, plataformas: entrada.plataformas, estimativas: entrada.estimativas,
        filtros: [...entrada.plataformas, ...incluido.filtros], semPerdiveis: entrada.semPerdiveis }
      : incluido;
    const { pacote, filtros, busca } = cartao;
    const salvo = salvos?.[indice];
    const situacao = salvo && resumirProgressoDoGuia(pacote.guia, salvo).situacao;
    const exibir = (!situacaoSelecionada || situacao === situacaoSelecionada)
      && corresponde(cartao, cartao.titulo ?? pacote.jogo.titulo, filtros, busca);
    return exibir ? [{ cartao, situacao }] : [];
  });
  const oficiaisVisiveis = fichasOficiais.filter((entrada) =>
    (!situacaoSelecionada || (situacaoSelecionada === 'em-andamento' && jornadasOficiais.has(entrada.id)))
    && corresponde(entrada, entrada.titulo, entrada.plataformas));

  function filtrar(alteracoes: Partial<OpcoesDosGuias>) {
    aoMudar({ ...opcoes, plataforma: plataformaSelecionada, ...alteracoes, pagina: 1 });
  }

  function limparFiltros() {
    filtrar({ busca: '', plataforma: '', dificuldade: '', tempo: '', semPerdiveis: false, situacao: '' });
    campoDaBusca.current?.focus();
  }

  return (
    <>
      <h1 className="titulo-dos-guias" ref={titulo} tabIndex={-1}><Icone nome="trofeu" />Guias de Platina</h1>
      {!conectado && <p className="aviso-offline-inicio" role="status">Você está offline. Os guias incluídos e os já baixados continuam disponíveis.</p>}
      {jornada && <FaixaDeRetomada jornada={jornada} imagem={cartaoDaJornada?.imagem}
        arte={jornada.pacote === guiaPublicado ? arte : jornada.pacote === guiaPublicadoDoSilentHill ? arteSilentHill : undefined} />}
      {progresso?.tipo === 'erro' && (
        <p className="aviso aviso-erro" role="alert">{progresso.mensagem}{' '}
          <button type="button" className="ligacao-inicio" onClick={recarregarProgresso}>Tentar carregar progresso</button>
        </p>
      )}
      <section className="listagem-dos-guias" aria-labelledby="titulo-lista-guias">
        <h2 id="titulo-lista-guias">Guias disponíveis</h2>
        <div className="filtros-dos-guias" role="group" aria-label="Filtros das platinas">
          <label className="campo-de-busca-guia">
            <span>Filtrar lista</span>
            <input ref={campoDaBusca} type="search" placeholder="Título ou plataforma"
              value={opcoes.busca} onChange={(evento) => filtrar({ busca: evento.currentTarget.value })} />
          </label>
          <select aria-label="Plataforma" value={plataformaSelecionada} onChange={(evento) => filtrar({ plataforma: evento.currentTarget.value })}>
            <option value="">Plataforma</option>
            {plataformas.map(([chave, nome]) => <option key={chave} value={chave}>{nome}</option>)}
          </select>
          <select aria-label="Dificuldade" value={opcoes.dificuldade} onChange={(evento) => filtrar({ dificuldade: evento.currentTarget.value })}>
            <option value="">Dificuldade</option>
            {dificuldadesDosGuias.map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
          <select aria-label="Tempo estimado" value={opcoes.tempo} onChange={(evento) => filtrar({ tempo: evento.currentTarget.value })}>
            <option value="">Tempo estimado</option>
            {temposDosGuias.map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
          <label className="filtro-perdiveis-guias">
            <input type="checkbox" checked={opcoes.semPerdiveis} onChange={(evento) => filtrar({ semPerdiveis: evento.currentTarget.checked })} />
            Sem perdíveis
          </label>
        </div>

        {visiveis.length === 0 && oficiaisVisiveis.length === 0 ? (
          <div className="estado-vazio">
            <p>Nenhuma platina corresponde aos filtros.</p>
            <button className="botao botao-secundario" type="button" onClick={limparFiltros}>Limpar filtros</button>
          </div>
        ) : (
          <ul className="cartoes-de-guias">
            {visiveis.map(({ cartao, situacao }) => <CartaoDoGuia key={cartao.pacote.jogo.identificador}
              cartao={{ ...cartao, id: cartao.pacote.jogo.identificador, titulo: cartao.titulo ?? cartao.pacote.jogo.titulo,
                href: caminhoDaFicha(cartao.pacote.jogo, undefined, 'guias') }}
              situacao={situacao} arte={cartao.pacote === guiaPublicado ? arte : cartao.pacote === guiaPublicadoDoSilentHill ? arteSilentHill : undefined} />)}
            {oficiaisVisiveis.map((entrada) => <CartaoDoGuia key={`oficial-${entrada.id}`} cartao={{
              ...entrada, href: caminhoDaFichaOficial(entrada.id), imagem: entrada.ficha?.arte ?? entrada.ficha?.imagem,
              descricao: entrada.ficha?.resumo ?? '',
            }} />)}
          </ul>
        )}

        {conectado && selecao.erro != null && (
          <p className="aviso-artes-dos-guias" role="status">
            Artes do catálogo indisponíveis.{' '}
            <button className="ligacao-inicio" type="button" onClick={() => void selecao.tentarNovamente()}>Recarregar artes</button>
          </p>
        )}
        <details className="opcoes-da-lista-de-guias">
          <summary>Opções da lista</summary>
          <div className="controles-da-lista-de-guias">
            <label>Situação do guia
              <select disabled={progresso?.tipo !== 'pronto'} value={situacaoSelecionada}
                onChange={(evento) => filtrar({ situacao: evento.currentTarget.value as OpcoesDosGuias['situacao'] })}>
                {situacoesDosGuias.map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
              </select>
            </label>
          </div>
        </details>
      </section>
    </>
  );
}
