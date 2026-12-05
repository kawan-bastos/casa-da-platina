import { invoke, isTauri } from '@tauri-apps/api/core';
import { useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type RefObject } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { dificuldadesDosGuias, situacoesDosGuias, temposDosGuias,
  type OpcoesDosGuias } from './filtros-de-navegacao';
import { valorDaDificuldade, valorDoTempo, type Estimativa } from './comparacoes-de-platina';
import { resumirJornadas, resumirProgressoDoGuia } from './dados-do-inicio';
import { caminhoDaFicha } from './destinos-do-inicio';
import { estimativasDoGuiaPublicado, guiaPublicado, plataformasDoGuiaPublicado } from './guia-publicado';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { temConquistasSteam, useImagemDoJogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './guias.css';

type Situacao = ReturnType<typeof resumirProgressoDoGuia>['situacao'];
type Jornada = ReturnType<typeof resumirJornadas>['emAndamento'][number];
type Faixa = (typeof dificuldadesDosGuias)[number];

const guiasPublicados = [guiaPublicado];
const classificador = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const plataformasParaBusca = [...plataformasDoGuiaPublicado, 'PC (Windows)', 'Xbox One', 'Xbox Series X|S', 'PlayStation 4', 'PlayStation 5'];
const plataformas = plataformasParaBusca.map((nome) => [normalizarTextoDeBusca(nome), nome] as const)
  .sort(([, a], [, b]) => classificador.compare(a, b));
const indiceDeBusca = normalizarTextoDeBusca([guiaPublicado.jogo.titulo, ...plataformasParaBusca, 'PS4 PS5'].join(' '));

function naFaixa(estimativa: Estimativa, faixa: Faixa | undefined, aberta = false) {
  if (!faixa) return true;
  const limite = estimativa.maximo ?? (aberta ? Infinity : estimativa.minimo);
  return estimativa.minimo <= faixa.maximo && limite >= faixa.minimo;
}

function ArteDoGuia({ arte }: { arte?: string | null }) {
  const { url, indicarFalha } = useImagemDoJogoOnline({ identificador: arte, panoramica: true,
    incluida: imagensIncluidasDoWitcher.destaque });
  return (
    <div className="arte-do-guia" aria-hidden="true">
      {url ? <img src={url} alt="" decoding="async" onError={indicarFalha} /> : <Icone nome="trofeu" />}
    </div>
  );
}

function CartaoDoGuia({ arte, situacao }: { arte?: string | null; situacao?: Situacao }) {
  const { titulo, identificador } = guiaPublicado.jogo;
  const { dificuldade, tempo, fonte } = estimativasDoGuiaPublicado;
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
        <ArteDoGuia arte={arte} />
        <div className="corpo-do-cartao-guia">
          <header className="identificacao-do-guia">
            <h3 id={`guia-${identificador}`}>{titulo}</h3>
            <p className="plataformas-do-guia">
              <span className="plataforma-do-cartao-guia">{plataformasDoGuiaPublicado.join(' · ')}</span>
              {situacao === 'concluido' && <span>Roteiro Steam concluído</span>}
            </p>
          </header>
          <dl className="dados-do-guia">
            <div><dt>Dificuldade</dt><dd>{valorDaDificuldade(dificuldade)}</dd></div>
            <div><dt>Tempo estimado</dt><dd>{valorDoTempo(tempo)}</dd></div>
            <div><dt>Perdíveis</dt><dd className="guia-com-perdiveis">Sim</dd></div>
          </dl>
          <p className="descricao-do-guia">Tempo para 100%, incluindo Hearts of Stone e Blood and Wine.</p>
          {erroAoAbrirFonte && <p className="erro-fonte-do-guia" role="alert">Não foi possível abrir o navegador.</p>}
          <footer className="acoes-do-guia">
            <a className="botao ver-jogo-destaque" href={caminhoDaFicha(guiaPublicado.jogo, undefined, 'guias')} aria-label={`Ver jogo ${titulo}`}>
              <span>Ver jogo</span>
            </a>
            <small>Fonte da dificuldade: <a className="fonte-do-guia" href={fonte.url} target="_blank" rel="noopener noreferrer"
              onClick={abrirFonte} onAuxClick={abrirFonte} aria-label={`Fonte de ${titulo}, ${fonte.nome} (abre no navegador)`}>{fonte.nome}</a></small>
          </footer>
        </div>
      </article>
    </li>
  );
}

function FaixaDeRetomada({ jornada, arte }: { jornada: Jornada; arte?: string | null }) {
  const { pacote, etapa, objetivos } = jornada;
  const checklist = pacote.guia?.conquistas.length === 0 ? 'itens' : 'objetivos';
  const contagem = `${objetivos.marcados} de ${objetivos.total} ${checklist}`;
  return (
    <section className="faixa-de-retomada-guia" aria-labelledby="titulo-retomada-guias">
      <ArteDoGuia arte={arte} />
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
  const arte = selecao.jogos.find(temConquistasSteam)?.id_arte;
  const { estado: progresso, recarregar: recarregarProgresso } = useProgressoDosGuias(guiasPublicados);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const campoDaBusca = useRef<HTMLInputElement>(null);
  const salvo = progresso?.tipo === 'pronto' ? progresso.progressos[0] : undefined;
  const situacao = salvo && resumirProgressoDoGuia(guiaPublicado.guia, salvo).situacao;
  const jornada = useMemo(() => salvo && resumirJornadas(guiasPublicados, [salvo]).emAndamento[0], [salvo]);
  const plataformaSelecionada = plataformas.some(([chave]) => chave === opcoes.plataforma) ? opcoes.plataforma : '';
  const situacaoSelecionada = situacao ? opcoes.situacao : '';
  const termos = normalizarTextoDeBusca(opcoes.busca).split(/\s+/).filter(Boolean);
  const dificuldade = dificuldadesDosGuias.find(({ valor }) => valor === opcoes.dificuldade);
  const tempo = temposDosGuias.find(({ valor }) => valor === opcoes.tempo);
  const mostrarGuia = !opcoes.semPerdiveis && (!situacaoSelecionada || situacao === situacaoSelecionada)
    && naFaixa(estimativasDoGuiaPublicado.dificuldade, dificuldade)
    && naFaixa(estimativasDoGuiaPublicado.tempo, tempo, true)
    && termos.every((termo) => indiceDeBusca.includes(termo));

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
      {!conectado && <p className="aviso-offline-inicio" role="status">Você está offline. O guia de The Witcher 3 continua disponível.</p>}
      {jornada && <FaixaDeRetomada jornada={jornada} arte={arte} />}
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

        {!mostrarGuia ? (
          <div className="estado-vazio">
            <p>Nenhuma platina corresponde aos filtros.</p>
            <button className="botao botao-secundario" type="button" onClick={limparFiltros}>Limpar filtros</button>
          </div>
        ) : (
          <ul className="cartoes-de-guias">
            <CartaoDoGuia arte={arte} situacao={situacao} />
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
