import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { caminhoDoArmazenamento } from './armazenamento';
import { caminhoDoBackup } from './backup';
import { buscarNoInicio, normalizarTextoDeBusca } from './busca';
import { caminhoDasConquistasSteam, type DefinicoesCarregadas } from './conquistas-steam';
import { percentualDoProgresso, resumirJornadas, type EstadoCatalogo, type ObjetivoPendente, type ProgressoMedido } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, caminhoDoCatalogo, caminhoDoCatalogoComBusca, caminhoDoCatalogoFiltrado, caminhoDoInicio,
  caminhoDoMeuProgresso, destinoParaAbrirGuia, textoDeVoltaDoJogo, type DestinoDoJogo } from './destinos-do-inicio';
import { guiaPublicado } from './guia-publicado';
import { acompanharConexao, caminhoDaSteam, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, caminhoDoJogoOnline, dadosDoPiloto, mensagemDaConsulta, pacoteDaEdicao, plataformasDoJogo, temConquistasSteam,
  type JogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import type { Pacote } from './pacotes';
import trofeuPlatina from './recursos/trofeu-platina.png';
import { useProgressoDosGuias } from './usar-progresso-dos-guias';
import './inicio.css';

const desenhos = {
  inicio: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9',
  catalogo: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  trofeu: 'M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 2h8m-6-2h4',
  mapa: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
  lista: 'M9 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-4M9 3h6v5H9V3Zm-1 11 2 2 5-5',
  cartas: 'm3 6 6-2m-6 2q-1 .3-.7 1.4l3.1 12q.3 1 1.3.7l2.4-.6M10 3l5-.3q1 0 1.2 1L16.4 6m-6.4-3q-1 0-1 1.1l.8 13.8q.1 1 1.2 1l1.2-.1m3.5-13 5.7 2q1 .3.7 1.3l-4 11.4q-.3 1-1.3.7l-5.7-2q-1-.4-.7-1.4l4-11.4q.3-1 1.3-.6Z',
  progresso: 'M4 3v17h17M8 16v-4m5 4V9m5 7V5',
  steam: 'M5 17a4 4 0 1 0 4-4l-4-2m5.5 2.5 3-6A5 5 0 1 1 18 15l-5 3m5-11a2 2 0 1 0 .01 0Z',
  backup: 'M20 7v12H4V7m-2-4h20v4H2V3Zm7 10h6',
  armazenamento: 'M4 5h16l2 10v4H2v-4L4 5ZM2 15h20m-5 2h2',
  busca: 'M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.5-2 5 5',
  avancar: 'M3 12h17m-6-6 6 6-6 6',
  chevron: 'm9 4 8 8-8 8',
  sino: 'M10 20a2 2 0 0 0 4 0M5 17h14v-1.5l-1.5-1.5V9a5.5 5.5 0 0 0-11 0v5L5 15.5V17Z',
  minimizarJanela: 'M4 12h16',
  maximizarJanela: 'M5 5h14v14H5z',
  restaurarJanela: 'M8 8V4h12v12h-4M4 8h12v12H4z',
  fecharJanela: 'm5 5 14 14M19 5 5 19',
  retomar: 'M8 5v14l11-7L8 5Z',
  livro: 'M12 6v15m0-15C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2Z',
  resumo: 'M9 5h12M9 12h12M9 19h12M3 4h2v2H3zM3 11h2v2H3zM3 18h2v2H3z',
  informacao: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Zm0-11v6m0-10h.01',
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

const atalhosDeConteudo = [
  { icone: 'trofeu', titulo: 'Guias de platina', descricao: 'Roteiros passo a passo', filtro: 'guia', secao: 'roteiro' },
  { icone: 'mapa', titulo: 'Mapas interativos', descricao: 'Regiões e colecionáveis', filtro: 'mapas', secao: 'mapa' },
  { icone: 'lista', titulo: 'Checklists', descricao: 'Itens e objetivos do roteiro', filtro: 'checklists', secao: 'checklists' },
] as const;

const pacotesVazios: Pacote[] = [];
const ordemDeTitulos = new Intl.Collator('pt-BR', { sensitivity: 'base' });
const limiteDaBusca = 8;
const resumoVazio = resumirJornadas([], []);

export function classeDaCapa(identificador: string) {
  switch (identificador) {
    case 'arquipelago-do-ambar': return 'arte-arquipelago';
    case 'estacao-dos-ventos': return 'arte-estacao';
    default: return '';
  }
}

export function NavegacaoDoInicio({ aoPular, pagina = 'inicio' }: { aoPular: () => void; pagina?: 'inicio' | 'guias' | 'catalogo' | 'progresso' }) {
  return (
    <aside className="lateral-inicio">
      <button className="pular-navegacao" type="button" onClick={aoPular}>Ir para o conteúdo</button>
      <a className="marca-inicio" href={caminhoDoInicio} aria-label="Casa da Platina">
        <span className="simbolo-inicio"><Icone nome="trofeu" /></span>
        <span><small>Casa da</small><strong>Platina</strong></span>
      </a>
      <nav aria-label="Navegação principal">
        <a href={caminhoDoInicio} aria-current={pagina === 'inicio' ? 'page' : undefined}><Icone nome="inicio" />Início</a>
        {atalhosDeConteudo.map(({ icone, titulo, filtro }) => (
          <a key={filtro} href={caminhoDoCatalogoFiltrado(filtro)}
            aria-current={pagina === 'guias' && filtro === 'guia' ? 'page' : undefined}><Icone nome={icone} />{titulo}</a>
        ))}
        <a href={caminhoDoMeuProgresso} aria-current={pagina === 'progresso' ? 'page' : undefined}><Icone nome="progresso" />Meu progresso</a>
        <a href={pagina === 'catalogo' ? caminhoDoCatalogo : caminhoDoCatalogoFiltrado('todos')}
          aria-current={pagina === 'catalogo' ? 'page' : undefined}><Icone nome="catalogo" />Catálogo de jogos</a>
        <div className="divisao-inicio" />
        <a href={caminhoDoArmazenamento}><Icone nome="armazenamento" />Armazenamento</a>
        <a href={caminhoDoBackup}><Icone nome="backup" />Backup</a>
      </nav>
      <a className="perfil-inicio" href={caminhoDaSteam}>
        <span className="icone-perfil-inicio"><Icone nome="steam" /></span>
        <span><strong>Steam</strong><small>Gerenciar integração</small></span>
        <Icone nome="avancar" />
      </a>
    </aside>
  );
}

export function BuscaDoInicio({ pacotes, podeBuscar, buscarNoCatalogo = false, conquistasSteam }: {
  pacotes: Pacote[];
  podeBuscar: boolean;
  buscarNoCatalogo?: boolean;
  conquistasSteam?: DefinicoesCarregadas;
}) {
  const [texto, definirTexto] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const resultados = useRef<HTMLUListElement>(null);
  const buscando = Boolean(texto.trim()) && podeBuscar;
  const encontrados = useMemo(() => buscarNoInicio(pacotes, texto), [pacotes, texto]);
  const termo = normalizarTextoDeBusca(texto);
  const conquistasEncontradas = termo && conquistasSteam ? conquistasSteam.dados.filter(({ oculta, titulo }) =>
    !oculta && titulo && normalizarTextoDeBusca(titulo).includes(termo)) : [];
  const total = encontrados.length + conquistasEncontradas.length;
  const oferecerCatalogo = buscarNoCatalogo && texto.trim().length >= 2;

  useEffect(() => {
    function focarBusca(evento: KeyboardEvent) {
      if (evento.ctrlKey && !evento.altKey && !evento.shiftKey && evento.key.toLowerCase() === 'k' && podeBuscar) {
        evento.preventDefault();
        campo.current?.focus();
      }
    }
    window.addEventListener('keydown', focarBusca);
    return () => { window.removeEventListener('keydown', focarBusca); };
  }, [podeBuscar]);

  return (
    <div className="busca-inicio" onKeyDown={(evento) => {
      if (evento.key === 'Escape' && texto) {
        evento.preventDefault();
        definirTexto('');
        campo.current?.focus();
      }
    }}>
      <form className="campo-busca-inicio" role="search" aria-label="Busca geral" onSubmit={(evento) => {
        evento.preventDefault();
        resultados.current?.querySelector('a')?.focus();
      }}>
        <Icone nome="busca" />
        <input ref={campo} id="busca-geral" type="search" aria-label="Buscar jogos, guias e conquistas"
          aria-keyshortcuts="Control+K" placeholder="Buscar jogos, guias e conquistas…"
          disabled={!podeBuscar} maxLength={120} value={texto} onChange={(evento) => definirTexto(evento.currentTarget.value)} />
        {podeBuscar && <kbd aria-hidden="true">Ctrl + K</kbd>}
      </form>
      {buscando && (
        <div className="resultados-busca-inicio">
          {(total > 0 || !oferecerCatalogo) && (
            <p role="status">{total === 0 ? 'Nenhum resultado nesta busca.' : total === 1
              ? '1 resultado' : `${total} resultados`}</p>
          )}
          {(total > 0 || oferecerCatalogo) && (
            <ul ref={resultados}>
              {encontrados.slice(0, limiteDaBusca).map((resultado) => {
                const { tipo, titulo, jogo } = resultado;
                const destino: DestinoDoJogo | undefined = tipo === 'Guia' ? destinoParaAbrirGuia(jogo)
                  : tipo === 'Conquista' ? { secao: 'conquistas', conquista: resultado.identificador } : undefined;
                return (
                  <li key={`${jogo.identificador}:${tipo}:${tipo === 'Conquista' ? resultado.identificador : ''}`}>
                    <a href={caminhoDaFicha(jogo, destino)}>
                      <span><strong>{titulo}</strong>{tipo === 'Conquista' && <small>{jogo.titulo}</small>}</span>
                      <span className="tipo-busca-inicio">{tipo}</span>
                    </a>
                  </li>
                );
              })}
              {conquistasSteam && conquistasEncontradas.slice(0, Math.max(0, limiteDaBusca - encontrados.length)).map((conquista) => (
                <li key={conquista.identificador}>
                  <a href={caminhoDasConquistasSteam({ conquista })}>
                    <span><strong>{conquista.titulo}</strong><small>{conquistasSteam.jogo.titulo}</small></span>
                    <span className="tipo-busca-inicio">Conquista Steam</span>
                  </a>
                </li>
              ))}
              {oferecerCatalogo && <li><a href={caminhoDoCatalogoComBusca(texto)}>Buscar no catálogo <Icone nome="avancar" /></a></li>}
            </ul>
          )}
          {total > limiteDaBusca && <p>Digite mais letras para encontrar um resultado específico.</p>}
        </div>
      )}
    </div>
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

function ArteDoDestaque({ jogo, classe }: { jogo: JogoOnline; classe: string }) {
  const arte = jogo.id_arte ?? jogo.id_capa;
  return arte && <CapaDoJogoOnline key={arte} identificador={arte} classe={classe}
    panoramica={Boolean(jogo.id_arte)} alternativa={jogo.id_arte ? jogo.id_capa : undefined} />;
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

function MetaDoInicio({ objetivo }: { objetivo: ObjetivoPendente }) {
  const { pacote, conquista, itensMarcados, totalDeItens } = objetivo;
  return (
    <li>
      <a href={caminhoDaFicha(pacote.jogo, { secao: 'conquistas', conquista: conquista.identificador })}>
        <span className="texto-meta-inicio">
          <strong>{conquista.titulo}</strong>
          <small>{pacote.jogo.titulo}</small>
          <small className="descricao-meta-inicio">{conquista.texto}</small>
          {totalDeItens > 0 && (
            <span className="barra-meta-inicio">
              <BarraDoInicio progresso={{ marcados: itensMarcados, total: totalDeItens }} rotulo={`Itens vinculados a ${conquista.titulo}`} />
              <small>Itens vinculados · {itensMarcados} de {totalDeItens}</small>
            </span>
          )}
        </span>
      </a>
    </li>
  );
}

type Propriedades = {
  catalogo: EstadoCatalogo;
  selecao: ReturnType<typeof usePaginaDoCatalogo>;
  aoRecarregar: () => void;
};

export function Inicio({ catalogo, selecao, aoRecarregar }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : pacotesVazios;
  const ordenados = useMemo(() => [...pacotes].sort((primeiro, segundo) => ordemDeTitulos.compare(primeiro.jogo.titulo, segundo.jogo.titulo)), [pacotes]);
  const guiasLocais = useMemo(() => ordenados.filter(({ guia }) => guia), [ordenados]);
  const guias = useMemo(() => [guiaPublicado, ...guiasLocais], [guiasLocais]);
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const { estado: jornadas, recarregar: recarregarProgresso } = useProgressoDosGuias(guias);
  const [mostrarJornadas, definirMostrarJornadas] = useState(false);
  const [mostrarMetas, definirMostrarMetas] = useState(false);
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
            {jogo === guiaPublicado.jogo && <small>Primeira seção</small>}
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
          contexto={destaqueDoCatalogo ? plataformasDoJogo(destaqueDoCatalogo) : 'Guia disponível offline'}
          subtitulo={destaqueDoCatalogo && temConquistasSteam(destaqueDoCatalogo)
            ? 'Em busca de Ciri, Geralt percorre um continente em guerra, investiga monstros e encontra tempo para uma partida de Gwent.'
            : !destaqueDoCatalogo ? guiaPublicado.jogo.descricao : undefined}
          controles={destaques.length > 1 && (
            <div className="alternar-destaque-do-inicio" role="group" aria-label="Jogos em destaque">
              <button type="button" aria-label="Destaque anterior" onClick={() => mudarDestaque(-1)}><Icone nome="chevron" /></button>
              <output aria-label={`Destaque ${indiceDoDestaque + 1} de ${destaques.length}: ${destaqueDoCatalogo.titulo}`}>
                {indiceDoDestaque + 1} / {destaques.length}
              </output>
              <button type="button" aria-label="Próximo destaque" onClick={() => mudarDestaque(1)}><Icone nome="chevron" /></button>
            </div>
          )}>
          <a className="botao botao-principal" href={destaqueDoCatalogo ? caminhoDoJogoOnline(destaqueDoCatalogo) : caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia' })}>
            {destaqueDoCatalogo ? 'Ver jogo' : 'Ver guia de platina'} <Icone nome="avancar" />
          </a>
          {destaqueDoCatalogo && temConquistasSteam(destaqueDoCatalogo) && (
            <a className="botao botao-secundario" href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia' })}><Icone nome="livro" /> Abrir guia</a>
          )}
          {!destaqueDoCatalogo && conectado && selecao.carregando && <p role="status">Carregando jogos…</p>}
          {!destaqueDoCatalogo && conectado && selecao.erro != null && (
            <>
              <p role="alert">{mensagemDaConsulta(selecao.erro)}</p>
              <button className="botao botao-secundario" type="button" onClick={() => void selecao.tentarNovamente()}>Tentar novamente</button>
            </>
          )}
        </DestaqueDoJogo>
        <div className="centro-inicio">

          <nav className="atalhos-inicio" aria-label="Atalhos">
            {atalhosDeConteudo.map(({ icone, titulo, descricao, filtro, secao }) => {
              const comConteudo = filtro === 'mapas' ? ordenados.filter(({ mapas }) => mapas?.length)
                : filtro === 'checklists' ? guias.filter(({ guia }) => guia?.listas.length) : guias;
              const href = filtro !== 'guia' && comConteudo.length === 1
                ? caminhoDaFicha(comConteudo[0].jogo, { secao }) : caminhoDoCatalogoFiltrado(filtro);
              return <a key={icone} href={href}><Icone nome={icone} /><strong>{titulo}</strong><small>{descricao}</small></a>;
            })}
            <a href={caminhoDaSteam}><Icone nome="steam" /><strong>Integração Steam</strong><small>Importe jogos e conquistas</small></a>
          </nav>

          <section className="secao-inicio" aria-labelledby="titulo-continuar">
            <header className="titulo-secao-inicio">
              <h2 id="titulo-continuar">Continue de onde parou</h2>
              {resumo.emAndamento.length > 1 && (
                <button className="ligacao-inicio" type="button" aria-expanded={mostrarJornadas} aria-controls="jornadas-inicio"
                  onClick={() => definirMostrarJornadas(!mostrarJornadas)}>{mostrarJornadas ? 'Ver menos' : 'Ver todos'}</button>
              )}
            </header>
            {resumo.emAndamento.length > 0 ? (
              <ul className="jornadas-inicio" id="jornadas-inicio">
                {resumo.emAndamento.slice(0, mostrarJornadas ? undefined : 1).map(({ pacote, etapa, objetivos }) => {
                  const capa = classeDaCapa(pacote.jogo.identificador);
                  const edicao = edicoesPorPacote.get(pacote.jogo.identificador);
                  const paisagem = edicao?.ids_capturas?.[0] ?? edicao?.id_arte;
                  const miniatura = paisagem ?? edicao?.id_capa;
                  return (
                    <li key={pacote.jogo.identificador} className={capa || undefined}>
                      {(miniatura || capa) && <span className="miniatura-inicio" aria-hidden="true">
                        {miniatura && <CapaDoJogoOnline identificador={miniatura} panoramica={Boolean(paisagem)}
                          alternativa={paisagem ? edicao?.id_capa : undefined} classe="imagem-da-jornada-inicio" />}
                      </span>}
                      {edicao?.id_arte && <ArteDoDestaque jogo={edicao} classe="fundo-da-jornada-inicio" />}
                      <div className="texto-da-jornada-inicio">
                        <h3>{pacote.jogo.titulo}</h3>
                        {etapa && <p>{etapa.titulo}</p>}
                        {objetivos.total > 0 && (
                          <div className="barra-jornada-inicio">
                            <small>{pacote === guiaPublicado ? 'Progresso da seção' : 'Progresso do guia'}</small>
                            <BarraDoInicio progresso={objetivos} rotulo={`Progresso do roteiro de ${pacote.jogo.titulo}`} />
                          </div>
                        )}
                      </div>
                      <a className="botao botao-secundario" href={caminhoDaFicha(pacote.jogo, { secao: 'roteiro' })}>
                        <Icone nome="retomar" />Continuar guia
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mensagem-inicio">{progressoCarregando ? 'Lendo o progresso local…'
              : progressoDisponivel ? 'Salve uma etapa em um guia para retomá-la aqui.' : 'O progresso está indisponível.'}</p>}
          </section>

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
              <a className="ligacao-inicio" href={caminhoDoCatalogoFiltrado('guia')}>Ver todos <Icone nome="avancar" /></a>
            </header>
            <ul className="guias-inicio">{cartaoDeGuia(guiaPublicado)}</ul>
          </section>

          {guiasLocais.some((pacote) => pacote !== pacoteDoPiloto) && <section className="secao-inicio" aria-labelledby="titulo-guias-inicio">
            <header className="titulo-secao-inicio">
              <h2 id="titulo-guias-inicio">Seus guias</h2>
              <a className="ligacao-inicio" href={caminhoDoCatalogoFiltrado('guia')}>Ver todos <Icone nome="avancar" /></a>
            </header>
            <ul className="guias-inicio">
              {guiasLocais.filter((pacote) => pacote !== pacoteDoPiloto).slice(0, 6).map(cartaoDeGuia)}
            </ul>
          </section>}
        </div>

        <aside className="paineis-inicio" aria-label="Resumo da jornada">
          <section className="painel-inicio" aria-labelledby="meu-progresso">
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
                <img className="trofeu-resumo-inicio" src={trofeuPlatina} width="224" height="280" alt="" />
                <dl>
                  <div><dt>Roteiros concluídos</dt><dd>{progressoDisponivel ? resumo.guiasConcluidos : '—'}</dd></div>
                  <div><dt>Jogos em progresso</dt><dd>{progressoDisponivel ? resumo.emAndamento.length : '—'}</dd></div>
                  <div><dt>Jogos instalados</dt><dd>{pacotesCarregados ? pacotes.length : '—'}</dd></div>
                </dl>
              </div>
            )}
          </section>

          <section className="painel-inicio" aria-labelledby="titulo-metas-inicio">
            <header className="titulo-secao-inicio">
              <h2 id="titulo-metas-inicio">Próximas conquistas</h2>
              {resumo.pendentes.length > 2 && (
                <button className="ligacao-inicio" type="button" aria-expanded={mostrarMetas} aria-controls="metas-inicio"
                  onClick={() => definirMostrarMetas(!mostrarMetas)}>{mostrarMetas ? 'Ver menos' : 'Ver todas'}</button>
              )}
            </header>
            {resumo.pendentes.length > 0 ? (
              <ul className="metas-inicio" id="metas-inicio">
                {resumo.pendentes.slice(0, mostrarMetas ? undefined : 2).map((objetivo) =>
                  <MetaDoInicio key={`${objetivo.pacote.jogo.identificador}:${objetivo.conquista.identificador}`} objetivo={objetivo} />)}
              </ul>
            ) : <p className="texto-auxiliar-inicio">{progressoDisponivel ? 'Aqui aparecem as conquistas pendentes dos jogos em progresso.'
              : 'As conquistas pendentes dependem do progresso local.'}</p>}
          </section>
        </aside>
      </div>
    </>
  );
}
