import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { caminhoDoArmazenamento } from './armazenamento';
import { caminhoDoBackup } from './backup';
import { buscarNoInicio, normalizarTextoDeBusca } from './busca';
import { caminhoDaConquistaSteam, type DefinicoesCarregadas } from './conquistas-steam';
import { percentualDoProgresso, resumirJornadas, type EstadoCatalogo, type ObjetivoPendente, type ProgressoMedido } from './dados-do-inicio';
import { caminhoDoCatalogo, caminhoDoCatalogoComBusca, caminhoDoCatalogoFiltrado, caminhoDoInicio, caminhoDoJogo,
  caminhoDoProgressoInicial, type DestinoDoJogo } from './destinos-do-inicio';
import { acompanharConexao, caminhoDaSteam, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, caminhoDoJogoOnline, mensagemDaConsulta, pacoteDaEdicao, plataformasDoJogo,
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
  progresso: 'M4 3v17h17M8 16v-4m5 4V9m5 7V5',
  steam: 'M5 17a4 4 0 1 0 4-4l-4-2m5.5 2.5 3-6A5 5 0 1 1 18 15l-5 3m5-11a2 2 0 1 0 .01 0Z',
  backup: 'M20 7v12H4V7m-2-4h20v4H2V3Zm7 10h6',
  armazenamento: 'M4 5h16l2 10v4H2v-4L4 5ZM2 15h20m-5 2h2',
  busca: 'M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.5-2 5 5',
  avancar: 'M3 12h17m-6-6 6 6-6 6',
  retomar: 'M8 5v14l11-7L8 5Z',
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

export function NavegacaoDoInicio({ aoPular, pagina = 'inicio' }: { aoPular: () => void; pagina?: 'inicio' | 'guias' | 'catalogo' }) {
  function irAoProgresso() {
    document.getElementById('meu-progresso')?.focus();
  }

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
        {pagina === 'inicio'
          ? <button type="button" onClick={irAoProgresso}><Icone nome="progresso" />Meu progresso</button>
          : <a href={caminhoDoProgressoInicial}><Icone nome="progresso" />Meu progresso</a>}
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
        <input ref={campo} type="search" aria-label="Buscar jogos, guias e conquistas"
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
                const destino: DestinoDoJogo | undefined = tipo === 'Guia' ? { secao: 'roteiro' }
                  : tipo === 'Conquista' ? { secao: 'conquistas', conquista: resultado.identificador } : undefined;
                return (
                  <li key={`${jogo.identificador}:${tipo}:${tipo === 'Conquista' ? resultado.identificador : ''}`}>
                    <a href={caminhoDoJogo(jogo.identificador, destino)}>
                      <span><strong>{titulo}</strong>{tipo === 'Conquista' && <small>{jogo.titulo}</small>}</span>
                      <span className="tipo-busca-inicio">{tipo}</span>
                    </a>
                  </li>
                );
              })}
              {conquistasSteam && conquistasEncontradas.slice(0, Math.max(0, limiteDaBusca - encontrados.length)).map((conquista) => (
                <li key={conquista.identificador}>
                  <a href={caminhoDaConquistaSteam(conquistasSteam.jogo, conquista)}>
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

function BarraDoInicio({ progresso, rotulo }: { progresso: ProgressoMedido; rotulo: string }) {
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

function MetaDoInicio({ objetivo }: { objetivo: ObjetivoPendente }) {
  const { pacote, conquista, itensMarcados, totalDeItens } = objetivo;
  return (
    <li>
      <a href={caminhoDoJogo(pacote.jogo.identificador, { secao: 'conquistas', conquista: conquista.identificador })}>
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
  conquistasSteam?: DefinicoesCarregadas;
};

export function Inicio({ catalogo, selecao, aoRecarregar, conquistasSteam }: Propriedades) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : pacotesVazios;
  const ordenados = useMemo(() => [...pacotes].sort((primeiro, segundo) => ordemDeTitulos.compare(primeiro.jogo.titulo, segundo.jogo.titulo)), [pacotes]);
  const guias = useMemo(() => ordenados.filter(({ guia }) => guia), [ordenados]);
  const { estado: jornadas, recarregar: recarregarProgresso } = useProgressoDosGuias(guias);
  const [mostrarJornadas, definirMostrarJornadas] = useState(false);
  const [mostrarMetas, definirMostrarMetas] = useState(false);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);

  const resumo = useMemo(() => guias.length && jornadas?.tipo === 'pronto'
    ? resumirJornadas(guias, jornadas.progressos) : resumoVazio, [guias, jornadas]);
  const [destaqueDoCatalogo, ...outrosJogos] = selecao.primeiraPagina;
  const edicoesPorPacote = new Map<string, JogoOnline>();
  const pacotesPorEdicao = new Map<number, Pacote>();
  for (const jogo of selecao.primeiraPagina) {
    const pacote = pacoteDaEdicao(jogo, pacotes);
    if (!pacote) continue;
    edicoesPorPacote.set(pacote.jogo.identificador, jogo);
    pacotesPorEdicao.set(jogo.identificador, pacote);
  }
  const destaque = destaqueDoCatalogo ? undefined : (guias[0] ?? ordenados[0]);
  const pacotesCarregados = catalogo.estado === 'pronto';
  const progressoDisponivel = pacotesCarregados && (guias.length === 0 || jornadas?.tipo === 'pronto');
  const progressoCarregando = catalogo.estado === 'carregando' || (guias.length > 0 && !jornadas);

  return (
    <>
      <div className="barra-inicio">
        <BuscaDoInicio pacotes={ordenados} podeBuscar={conectado || pacotesCarregados || Boolean(conquistasSteam)}
          buscarNoCatalogo={conectado} conquistasSteam={conquistasSteam} />
      </div>
      {!conectado && <p className="aviso-offline-inicio" role="status">Sem conexão. Os conteúdos instalados e o progresso local continuam disponíveis.</p>}
      <div className="grade-inicio">
        <div className="centro-inicio">
          <section className={`destaque-inicio ${destaque ? classeDaCapa(destaque.jogo.identificador) : 'destaque-jogo-online'}`}
            aria-labelledby="titulo-destaque-inicio">
            <div className="texto-destaque-inicio">
              {destaque?.guia && <span className="rotulo-inicio">Guia no dispositivo</span>}
              <h2 id="titulo-destaque-inicio">{destaqueDoCatalogo?.titulo ?? destaque?.jogo.titulo ?? 'Explore o catálogo'}</h2>
              {destaqueDoCatalogo ? (
                <>
                  <p>{plataformasDoJogo(destaqueDoCatalogo)}</p>
                  <a className="botao botao-principal" href={caminhoDoJogoOnline(destaqueDoCatalogo.identificador)}>
                    Ver jogo<Icone nome="avancar" />
                  </a>
                </>
              ) : destaque ? (
                <>
                  <p>{destaque.jogo.descricao}</p>
                  <a className="botao botao-principal" href={caminhoDoJogo(destaque.jogo.identificador, destaque.guia ? { secao: 'roteiro' } : undefined)}>
                    {destaque.guia ? 'Ver guia de platina' : 'Ver jogo'}<Icone nome="avancar" />
                  </a>
                </>
              ) : !conectado ? <p>Conecte-se para descobrir novos jogos.</p>
                : selecao.carregando ? <p role="status">Carregando jogos…</p>
                : selecao.erro != null ? (
                  <>
                    <p role="alert">{mensagemDaConsulta(selecao.erro)}</p>
                    <button className="botao botao-secundario" type="button" onClick={() => void selecao.tentarNovamente()}>Tentar novamente</button>
                  </>
                ) : (
                  <a className="botao botao-principal" href={caminhoDoCatalogo}>Abrir catálogo<Icone nome="avancar" /></a>
                )}
            </div>
            {destaqueDoCatalogo && <ArteDoDestaque jogo={destaqueDoCatalogo} classe="arte-de-fundo-inicio" />}
          </section>

          <nav className="atalhos-inicio" aria-label="Atalhos">
            {atalhosDeConteudo.map(({ icone, titulo, descricao, filtro, secao }) => {
              const comConteudo = filtro === 'mapas' ? ordenados.filter(({ mapas }) => mapas?.length)
                : filtro === 'checklists' ? guias.filter(({ guia }) => guia?.listas.length) : guias;
              const href = comConteudo.length === 1
                ? caminhoDoJogo(comConteudo[0].jogo.identificador, { secao }) : caminhoDoCatalogoFiltrado(filtro);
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
                  return (
                    <li key={pacote.jogo.identificador} className={capa || undefined}>
                      {edicao?.id_capa ? <CapaDoJogoOnline identificador={edicao.id_capa} classe="miniatura-inicio" />
                        : capa && <span className="miniatura-inicio" aria-hidden="true" />}
                      {edicao && <ArteDoDestaque jogo={edicao} classe="fundo-da-jornada-inicio" />}
                      <div className="texto-da-jornada-inicio">
                        <h3>{pacote.jogo.titulo}</h3>
                        {etapa && <p>{etapa.titulo}</p>}
                        {objetivos.total > 0 && (
                          <div className="barra-jornada-inicio">
                            <small>Progresso do guia</small>
                            <BarraDoInicio progresso={objetivos} rotulo={`Progresso do guia de ${pacote.jogo.titulo}`} />
                          </div>
                        )}
                      </div>
                      <a className="botao botao-secundario" href={caminhoDoJogo(pacote.jogo.identificador, { secao: 'roteiro' })}>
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
                      <a className="cartao-ilustrado-inicio" href={caminhoDoJogoOnline(jogo.identificador)}>
                        {imagem && <CapaDoJogoOnline identificador={imagem} classe="capa-do-cartao-inicio" panoramica={!jogo.id_capa} />}
                        <span className="legenda-do-cartao-inicio">
                          <strong>{jogo.titulo}</strong>
                          {progresso?.total ? <BarraDoInicio progresso={progresso} rotulo={`Progresso do guia de ${jogo.titulo}`} />
                            : <small>{pacote?.guia ? 'Guia no dispositivo' : 'Guia indisponível'}</small>}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {guias.length > 0 && <section className="secao-inicio" aria-labelledby="titulo-guias-inicio">
            <header className="titulo-secao-inicio">
              <h2 id="titulo-guias-inicio">Seus guias</h2>
              <a className="ligacao-inicio" href={caminhoDoCatalogoFiltrado('guia')}>Ver todos <Icone nome="avancar" /></a>
            </header>
            <ul className="guias-inicio">
              {guias.slice(0, 6).map(({ jogo }) => {
                const progresso = resumo.porJogo.get(jogo.identificador);
                const capa = edicoesPorPacote.get(jogo.identificador)?.id_capa;
                return (
                  <li key={jogo.identificador}>
                    <a className={`cartao-ilustrado-inicio ${classeDaCapa(jogo.identificador)}`}
                      href={caminhoDoJogo(jogo.identificador, { secao: 'roteiro' })}>
                      {capa && <CapaDoJogoOnline identificador={capa} classe="capa-do-cartao-inicio" />}
                      <span className="legenda-do-cartao-inicio">
                        <strong>{jogo.titulo}</strong>
                        {progresso?.total ? <BarraDoInicio progresso={progresso} rotulo={`Progresso do guia de ${jogo.titulo}`} /> : null}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>}
        </div>

        <aside className="paineis-inicio" aria-label="Resumo da jornada">
          <section className="painel-inicio" aria-labelledby="meu-progresso">
            <h2 id="meu-progresso" tabIndex={-1}>Meu progresso</h2>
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
                  <div><dt>Guias concluídos</dt><dd>{progressoDisponivel ? resumo.guiasConcluidos : '—'}</dd></div>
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
