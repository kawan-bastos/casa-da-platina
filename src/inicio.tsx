import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { BordaDoResumo } from './borda-do-resumo';
import { percentualDoProgresso, resumirJornadas, type EstadoCatalogo, type ProgressoMedido } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaComunidade, caminhoDaFicha, caminhoDasConfiguracoes, caminhoDoCatalogo, caminhoDoInicio,
  caminhoDoMeuProgresso, caminhoDosGuias, caminhoDosMapas, caminhoDoSobreMais,
  destinoParaAbrirGuia, textoDeVoltaDoJogo } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, caminhoDoJogoOnline, dadosDoPiloto, mensagemDaConsulta, pacoteDaEdicao, plataformasDoJogo, temConquistasSteam,
  type JogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import type { Pacote } from './pacotes';
import { PerfilDoJogador } from './perfil-do-jogador';
import marcaCasaDaPlatina from './recursos/marca-casa-da-platina.png';
import trofeuPlatina from './recursos/trofeu-platina.png';
import { PainelDeRetomada } from './retomada-da-platina';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './inicio.css';

const desenhos = {
  inicio: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9',
  catalogo: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  trofeu: 'M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 2h8m-6-2h4',
  mapa: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
  lista: 'M9 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-4M9 3h6v5H9V3Zm-1 11 2 2 5-5',
  cartas: 'm3 6 6-2m-6 2q-1 .3-.7 1.4l3.1 12q.3 1 1.3.7l2.4-.6M10 3l5-.3q1 0 1.2 1L16.4 6m-6.4-3q-1 0-1 1.1l.8 13.8q.1 1 1.2 1l1.2-.1m3.5-13 5.7 2q1 .3.7 1.3l-4 11.4q-.3 1-1.3.7l-5.7-2q-1-.4-.7-1.4l4-11.4q.3-1 1.3-.6Z',
  steam: 'M5 17a4 4 0 1 0 4-4l-4-2m5.5 2.5 3-6A5 5 0 1 1 18 15l-5 3m5-11a2 2 0 1 0 .01 0Z',
  jogador: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  comunidade: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M18 4a4 4 0 0 1 0 8m2 3a4 4 0 0 1 2 3.5V21M6 4a4 4 0 0 0 0 8m-2 3a4 4 0 0 0-2 3.5V21',
  configuracoes: 'M9.5 3h5l.6 2.8 2 .9 2.5-.9 2.5 4.3-2 1.9v2l2 1.9-2.5 4.3-2.5-.9-2 .9-.6 2.8h-5l-.6-2.8-2-.9-2.5.9-2.5-4.3 2-1.9v-2l-2-1.9 2.5-4.3 2.5.9 2-.9L9.5 3ZM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  busca: 'M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.5-2 5 5',
  aparencia: 'M14.5 6.5 18 3a2.1 2.1 0 1 1 3 3l-7.5 7.5-3-3 4-4ZM10.5 10.5 8 13m5.5.5L11 16m0 0c0 2.8-2.2 5-5 5H3c1.5-1.2 1.2-2.8 1.8-4.5A4 4 0 0 1 8 13l3 3Z',
  desempenho: 'M4.5 19a9 9 0 1 1 15 0M12 7v1m-5 2 1 1m8 0 1-1m-5 5 3-3m-3 3h.01',
  acessibilidade: 'M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 10l7 1 7-1m-7 1v4m0 0-4 6m4-6 4 6',
  atualizacoes: 'M20 7a9 9 0 0 0-15 3m15-7v4h-4M4 17a9 9 0 0 0 15-3M4 21v-4h4',
  recuperacao: 'M3 12a9 9 0 1 1 2.6 6.4M3 8v4h4m5-5v5l3 2',
  armazenamento: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  avancar: 'M3 12h17m-6-6 6 6-6 6',
  chevron: 'm9 4 8 8-8 8',
  sino: 'M10 20a2 2 0 0 0 4 0M5 17h14v-1.5l-1.5-1.5V9a5.5 5.5 0 0 0-11 0v5L5 15.5V17Z',
  minimizarJanela: 'M4 12h16',
  maximizarJanela: 'M5 5h14v14H5z',
  restaurarJanela: 'M8 8V4h12v12h-4M4 8h12v12H4z',
  fecharJanela: 'm5 5 14 14M19 5 5 19',
  livro: 'M12 6v15m0-15C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2Z',
  resumo: 'M9 5h12M9 12h12M9 19h12M3 4h2v2H3zM3 11h2v2H3zM3 18h2v2H3z',
  informacao: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Zm0-11v6m0-10h.01',
  alerta: 'm10.3 4.3-8 14A1.8 1.8 0 0 0 3.9 21h16.2a1.8 1.8 0 0 0 1.6-2.7l-8-14a2 2 0 0 0-3.4 0ZM12 9v4m0 4h.01',
  linkExterno: 'M13 5H5v14h14v-8M15 4h5v5m0-5-9 9',
  imagem: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6m-6-10h.01',
  ampliar: 'M14 4h6v6m0-6-7 7m-3 9H4v-6m0 6 7-7',
  cadeado: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm7 4.5v3',
};

type NomeDoIcone = keyof typeof desenhos;

export function Icone({ nome }: { nome: NomeDoIcone }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={desenhos[nome]} />
    </svg>
  );
}

export function TrofeuDaCasa() {
  return (
    <span className="trofeu-da-casa" aria-hidden="true">
      <img src={trofeuPlatina} width="224" height="280" alt="" />
      <span className="emblema-do-trofeu"><Icone nome="trofeu" /></span>
    </span>
  );
}

const abasPrincipais = [
  { caminho: caminhoDoInicio, icone: 'inicio', titulo: 'Início' },
  { caminho: caminhoDoCatalogo, icone: 'catalogo', titulo: 'Catálogo de Jogos' },
  { caminho: caminhoDosGuias, icone: 'trofeu', titulo: 'Guias de Platina' },
  { caminho: caminhoDosMapas, icone: 'mapa', titulo: 'Mapas Interativos' },
  { caminho: caminhoDaComunidade, icone: 'comunidade', titulo: 'Comunidade' },
] as const;

const abasDoAplicativo = [
  { caminho: caminhoDasConfiguracoes, icone: 'configuracoes', titulo: 'Configurações' },
  { caminho: caminhoDoSobreMais, icone: 'informacao', titulo: 'Saiba Mais' },
] as const;

const pacotesVazios: Pacote[] = [];
const ordemDeTitulos = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const resumoVazio = resumirJornadas([], []);

export function classeDaCapa(identificador: string) {
  switch (identificador) {
    case 'arquipelago-do-ambar': return 'arte-arquipelago';
    case 'estacao-dos-ventos': return 'arte-estacao';
    default: return '';
  }
}

export function NavegacaoDoInicio({ aoPular, caminhoAtivo }: { aoPular: () => void; caminhoAtivo: string }) {
  function renderizarAba({ caminho, icone, titulo }: (typeof abasPrincipais | typeof abasDoAplicativo)[number]) {
    return (
      <a key={caminho} href={caminho} aria-current={caminhoAtivo === caminho ? 'page' : undefined}>
        <Icone nome={icone} />{titulo}
      </a>
    );
  }

  return (
    <aside className="lateral-inicio">
      <button className="pular-navegacao" type="button" onClick={aoPular}>Ir para o conteúdo</button>
      <a className="marca-inicio" href={caminhoDoInicio} aria-label="Casa da Platina">
        <img className="simbolo-inicio" src={marcaCasaDaPlatina} alt="" width={128} height={128} />
        <span><small>Casa da</small><strong>Platina</strong></span>
      </a>
      <nav aria-label="Navegação principal">
        {abasPrincipais.map(renderizarAba)}
        <div className="divisao-inicio" aria-hidden="true" />
        {abasDoAplicativo.map(renderizarAba)}
      </nav>
      <PerfilDoJogador />
    </aside>
  );
}

export function BarraDoInicio({ progresso, rotulo }: { progresso: ProgressoMedido; rotulo: string }) {
  const percentual = percentualDoProgresso(progresso);
  if (percentual === null) return null;
  return (
    <span className="linha-progresso-inicio">
      <progress value={progresso.marcados} max={progresso.total} aria-label={rotulo}
        aria-valuetext={`${percentual}%, ${progresso.marcados} de ${progresso.total}`} />
      <strong aria-hidden="true">{percentual}%</strong>
    </span>
  );
}

type HistoricoDaJanela = EventTarget & {
  currentEntry: NavigationHistoryEntry | null;
  entries(): NavigationHistoryEntry[];
};

const historicoDaJanela = (window as Window & { navigation?: HistoricoDaJanela }).navigation;
const lerEntradaAtual = () => historicoDaJanela?.currentEntry;

function acompanharHistorico(ouvinte: () => void) {
  historicoDaJanela?.addEventListener('currententrychange', ouvinte);
  return () => historicoDaJanela?.removeEventListener('currententrychange', ouvinte);
}

function entradaInterna(entrada?: NavigationHistoryEntry) {
  if (!entrada?.url) return false;
  const url = new URL(entrada.url);
  return url.origin === window.location.origin && url.pathname === window.location.pathname;
}

export function BarraDeNavegacao({ children, caminhoDeVolta }: { children: ReactNode; caminhoDeVolta?: string }) {
  const atual = useSyncExternalStore(acompanharHistorico, lerEntradaAtual);
  const entradas = atual && historicoDaJanela?.entries();
  const podeVoltar = Boolean(atual && entradas && entradaInterna(entradas[atual.index - 1]));
  const podeAvancar = Boolean(atual && entradas && entradaInterna(entradas[atual.index + 1]));
  const volta = caminhoDeVolta && textoDeVoltaDoJogo(caminhoDeVolta);

  return (
    <header className="barra-inicio">
      <nav className="historico-de-navegacao" aria-label="Histórico de navegação">
        {!podeVoltar && caminhoDeVolta ? (
          <a className="voltar-na-navegacao" href={caminhoDeVolta} aria-label={volta} title={volta}><Icone nome="chevron" /></a>
        ) : (
          <button className="voltar-na-navegacao" type="button" disabled={!podeVoltar}
            aria-label="Voltar" title="Voltar" onClick={() => window.history.back()}><Icone nome="chevron" /></button>
        )}
        <button type="button" disabled={!podeAvancar}
          aria-label="Avançar" title="Avançar" onClick={() => window.history.forward()}><Icone nome="chevron" /></button>
      </nav>
      {children}
    </header>
  );
}

type Propriedades = {
  catalogo: EstadoCatalogo;
  selecao: ReturnType<typeof usePaginaDoCatalogo>;
  aoRecarregar: () => void;
  efeitosReduzidos: boolean;
};

export function Inicio({ catalogo, selecao, aoRecarregar, efeitosReduzidos }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : pacotesVazios;
  const ordenados = useMemo(() => [...pacotes].sort((primeiro, segundo) => ordemDeTitulos.compare(primeiro.jogo.titulo, segundo.jogo.titulo)), [pacotes]);
  const guiasLocais = useMemo(() => ordenados.filter(({ guia }) => guia), [ordenados]);
  const guias = useMemo(() => [guiaPublicado, ...guiasLocais], [guiasLocais]);
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const { estado: jornadas, recarregar: recarregarProgresso } = useProgressoDosGuias(guias);
  const [destaqueAtual, definirDestaqueAtual] = useState(0);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);

  const resumo = useMemo(() => guias.length && jornadas?.tipo === 'pronto'
    ? resumirJornadas(guias, jornadas.progressos) : resumoVazio, [guias, jornadas]);
  const destaques = selecao.primeiraPagina;
  const indiceDoDestaque = destaqueAtual % Math.max(1, destaques.length);
  const destaqueDoCatalogo = destaques[indiceDoDestaque];
  const outrosJogos = destaques.slice(1);
  const edicoesPorPacote = new Map<string, JogoOnline>();
  const pacotesPorEdicao = new Map<number, Pacote>();
  for (const jogo of selecao.primeiraPagina) {
    if (!temConquistasSteam(jogo)) continue;
    edicoesPorPacote.set(guiaPublicado.jogo.identificador, jogo);
    if (pacoteDoPiloto) edicoesPorPacote.set(pacoteDoPiloto.jogo.identificador, jogo);
    pacotesPorEdicao.set(jogo.identificador, guiaPublicado);
  }
  const pacotesCarregados = catalogo.estado === 'pronto';
  const progressoDisponivel = jornadas?.tipo === 'pronto';
  const progressoCarregando = !jornadas;

  function mudarDestaque(passo: number) {
    definirDestaqueAtual((atual) => (atual % destaques.length + passo + destaques.length) % destaques.length);
  }

  function cartaoDeGuia({ jogo }: Pacote) {
    const progresso = resumo.porJogo.get(jogo.identificador);
    const capa = edicoesPorPacote.get(jogo.identificador)?.id_capa;
    return (
      <li key={jogo.identificador}>
        <a className={`cartao-ilustrado-inicio ${classeDaCapa(jogo.identificador)}`} href={caminhoDaFicha(jogo, destinoParaAbrirGuia(jogo))}>
          <span className="ilustracao-do-cartao-inicio" aria-hidden="true">
            {capa && <CapaDoJogoOnline identificador={capa} classe="capa-do-cartao-inicio" />}
          </span>
          <span className="legenda-do-cartao-inicio">
            <strong>{jogo.titulo}</strong>
            {jogo === guiaPublicado.jogo && <small>Steam · Xbox · PlayStation</small>}
            {progresso?.total ? <BarraDoInicio progresso={progresso} rotulo={`Progresso do roteiro de ${jogo.titulo}`} /> : null}
          </span>
        </a>
      </li>
    );
  }

  return (
    <>
      {!conectado && <p className="aviso-offline-inicio" role="status">Sem conexão. Os guias deste dispositivo e o progresso local continuam disponíveis.</p>}
      <div className="grade-inicio">
        <DestaqueDoJogo jogo={destaqueDoCatalogo ?? dadosDoPiloto} classe="destaque-inicio" nivel="h2"
          efeitosReduzidos={efeitosReduzidos}
          aoTerminarAnimacao={!efeitosReduzidos && destaques.length > 1 ? () => mudarDestaque(1) : undefined}
          contexto={destaqueDoCatalogo ? plataformasDoJogo(destaqueDoCatalogo) : 'Guia disponível offline'}
          subtitulo={destaqueDoCatalogo && temConquistasSteam(destaqueDoCatalogo)
            ? 'Em busca de Ciri, Geralt percorre um continente em guerra, investiga monstros e encontra tempo para uma partida de Gwent.'
            : !destaqueDoCatalogo ? guiaPublicado.jogo.descricao : undefined}
          controles={destaques.length > 1 && (
            <div className="alternar-destaque-do-inicio" role="group" aria-label="Jogos em destaque">
              <button type="button" aria-label="Destaque anterior" onClick={() => mudarDestaque(-1)}><Icone nome="chevron" /></button>
              <button type="button" aria-label="Próximo destaque" onClick={() => mudarDestaque(1)}><Icone nome="chevron" /></button>
            </div>
          )}>
          <a className="botao ver-jogo-destaque"
            href={destaqueDoCatalogo ? caminhoDoJogoOnline(destaqueDoCatalogo) : caminhoDaFicha(guiaPublicado.jogo)}>
            <span>Ver jogo</span>
          </a>
          {!destaqueDoCatalogo && conectado && selecao.carregando && <p role="status">Carregando jogos…</p>}
          {selecao.usandoIncluido && <p role="status">Mostrando os jogos incluídos no aplicativo.</p>}
          {!destaqueDoCatalogo && conectado && selecao.erro != null && (
            <>
              <p role="alert">{mensagemDaConsulta(selecao.erro)}</p>
              <button className="botao botao-secundario" type="button" onClick={() => void selecao.tentarNovamente()}>Tentar novamente</button>
            </>
          )}
        </DestaqueDoJogo>
        <section className="painel-inicio painel-progresso-do-inicio" aria-labelledby="meu-progresso">
          {!efeitosReduzidos && <BordaDoResumo />}
          <header className="titulo-secao-inicio">
            <h2 id="meu-progresso" tabIndex={-1}>Meu progresso</h2>
            <a className="ligacao-inicio" href={caminhoDoMeuProgresso}>Ver detalhes <Icone nome="avancar" /></a>
          </header>
          {progressoCarregando && <p className="texto-auxiliar-inicio" role="status">Carregando progresso local…</p>}
          {catalogo.estado === 'erro' ? (
            <div className="erro-progresso-inicio">
              <p role="alert">{catalogo.mensagem}</p>
              <button className="botao botao-secundario" type="button" onClick={aoRecarregar}>Tentar novamente</button>
            </div>
          ) : jornadas?.tipo === 'erro' ? (
            <div className="erro-progresso-inicio">
              <p role="alert">{jornadas.mensagem}</p>
              <button className="botao botao-secundario" type="button" onClick={() => {
                document.getElementById('meu-progresso')?.focus();
                recarregarProgresso();
              }}>Tentar novamente</button>
            </div>
          ) : (
            <div className="resumo-inicio">
              <TrofeuDaCasa />
              <dl>
                <div><dt>Platinas concluídas</dt><dd>{progressoDisponivel ? resumo.guiasConcluidos : '—'}</dd></div>
                <div><dt>Platinas em progresso</dt><dd>{progressoDisponivel ? resumo.emAndamento.length : '—'}</dd></div>
                <div><dt>Jogos instalados</dt><dd>{pacotesCarregados ? pacotes.length : '—'}</dd></div>
              </dl>
            </div>
          )}
        </section>
        {progressoCarregando ? <p role="status" className="mensagem-inicio">Lendo o progresso local…</p>
          : progressoDisponivel && <PainelDeRetomada jornadas={resumo.emAndamento} jogos={destaques} />}
        <div className="centro-inicio">

          {outrosJogos.length > 0 && (
            <section className="secao-inicio" aria-labelledby="titulo-jogos-selecionados">
              <header className="titulo-secao-inicio">
                <h2 id="titulo-jogos-selecionados">Jogos selecionados</h2>
                <a className="ligacao-inicio" href={caminhoDoCatalogo}>Ver catálogo <Icone nome="avancar" /></a>
              </header>
              <ul className="jogos-selecionados-inicio">
                {outrosJogos.map((jogo) => {
                  const pacote = pacotesPorEdicao.get(jogo.identificador);
                  const progresso = pacote && resumo.porJogo.get(pacote.jogo.identificador);
                  const imagem = jogo.id_capa ?? jogo.id_arte;
                  return (
                    <li key={jogo.identificador}>
                      <a className="cartao-ilustrado-inicio" href={caminhoDoJogoOnline(jogo)}>
                        <span className="ilustracao-do-cartao-inicio" aria-hidden="true">
                          {imagem && <CapaDoJogoOnline identificador={imagem} classe="capa-do-cartao-inicio" panoramica={!jogo.id_capa} />}
                        </span>
                        <span className="legenda-do-cartao-inicio">
                          <strong>{jogo.titulo}</strong>
                          {progresso?.total ? <BarraDoInicio progresso={progresso} rotulo={`Progresso do guia de ${jogo.titulo}`} />
                            : <small>{pacote?.guia ? 'Guia no dispositivo' : 'Guia ainda indisponível'}</small>}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="secao-inicio" aria-labelledby="titulo-guias-destaque">
            <header className="titulo-secao-inicio">
              <h2 id="titulo-guias-destaque">Guias em destaque</h2>
              <a className="ligacao-inicio" href={caminhoDosGuias}>Ver todos <Icone nome="avancar" /></a>
            </header>
            <ul className="guias-inicio">{cartaoDeGuia(guiaPublicado)}</ul>
          </section>

          {guiasLocais.some((pacote) => pacote !== pacoteDoPiloto) && <section className="secao-inicio" aria-labelledby="titulo-guias-inicio">
            <header className="titulo-secao-inicio">
              <h2 id="titulo-guias-inicio">Seus guias</h2>
              <a className="ligacao-inicio" href={caminhoDosGuias}>Ver todos <Icone nome="avancar" /></a>
            </header>
            <ul className="guias-inicio">
              {guiasLocais.filter((pacote) => pacote !== pacoteDoPiloto).slice(0, 6).map(cartaoDeGuia)}
            </ul>
          </section>}
        </div>

      </div>
    </>
  );
}
