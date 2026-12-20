import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { normalizarTextoDeBusca } from './busca';
import { marcadorConcluido, revelarMarcadores, type MarcacoesDoMapa, type MarcadorVisivel } from './marcadores-do-mapa';
import type { Guia, Mapa, MarcadorDeMapa, RegiaoDeMapa } from './pacotes';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import './mapas-do-jogo.css';
import './mapa-integrado.css';
import type { CartografiaDoMapa, IconeDoMapa } from './cartografia-do-witcher';
import { IconeDoLocalNoMapa } from './icone-do-local-no-mapa';
import { ProtecaoDoMapa } from './protecao-do-mapa';
import { Icone } from './inicio';

const MapaDaRegiao = lazy(() => import('./mapa-da-regiao'));
const janelaDoAplicativo = isTauri() ? getCurrentWindow() : null;
const coresDeCamadas = ['#7dd3fc', '#fbd180', '#b7e480', '#fcafab', '#86e2d5', '#f6efd2'];
const tamanhoDaPagina = 40;
const ordemDasCategorias = ['locais-de-poder', 'gwent', 'contratos', 'tesouros', 'viagem', 'servicos'];

export function CreditosDoMapa({ children }: { children: ReactNode }) {
  return <details className="fontes-ficha creditos-do-mapa">
    <summary>Fontes e licença do mapa <Icone nome="chevron" /></summary>
    <div className="corpo-dos-creditos-do-mapa">{children}</div>
  </details>;
}

type ContextoDoMapa = {
  pacote: string; guia?: Guia; controle: ControleDoProgresso; conquistasSteam: ReadonlySet<string>;
  imagemIncluida?: string;
  cartografia?: CartografiaDoMapa;
  cartografias?: ReadonlyMap<string, CartografiaDoMapa>;
  imagensOnline?: boolean;
  icones?: ReadonlyMap<string, IconeDoMapa>;
  iconesDasCamadas?: ReadonlyMap<string, string>;
  integrado?: boolean;
  informacaoDoMapa?: ReactNode;
  informacaoDaRegiao?: (regiao: RegiaoDeMapa) => ReactNode;
  opcoesDaRegiao?: (regiao: RegiaoDeMapa) => ReactNode;
  filtrarMarcador?: (marcador: Pick<MarcadorDeMapa, 'identificador'>) => boolean;
  conclusaoIndividual?: boolean;
  marcadorInicial?: string;
  etapaAtual?: string | null;
  renderizarVinculos?: (marcador: MarcadorVisivel) => ReactNode;
};

export function MapasDoJogo({ mapas, abrirAoEntrar = false, focarAoAbrir = true, ...contexto }: ContextoDoMapa & {
  mapas?: Mapa[]; abrirAoEntrar?: boolean; focarAoAbrir?: boolean;
}) {
  const [aberto, definirAberto] = useState(abrirAoEntrar);
  const focarAoEntrar = useRef(abrirAoEntrar);
  const [identificadorMapa, definirMapa] = useState('');
  const secao = useRef<HTMLElement>(null);
  const [telaCheia, definirTelaCheia] = useState(false);
  const [erroDeTelaCheia, definirErroDeTelaCheia] = useState(false);
  const janelaEmTelaCheiaPeloMapa = useRef(false);
  const alternandoTelaCheia = useRef(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const mapa = mapas?.find((entrada) => entrada.identificador === identificadorMapa) ?? mapas?.[0];

  const restaurarMapaNaFicha = useCallback(() => {
    janelaEmTelaCheiaPeloMapa.current = false;
    definirTelaCheia(false);
    definirErroDeTelaCheia(false);
    secao.current?.querySelector<HTMLButtonElement>('.alternar-tela-cheia')?.focus();
  }, []);

  const alternarTelaCheia = useCallback(async () => {
    const elemento = secao.current;
    if (!elemento || alternandoTelaCheia.current) return;
    alternandoTelaCheia.current = true;
    definirErroDeTelaCheia(false);
    try {
      if (telaCheia) {
        if (janelaDoAplicativo && janelaEmTelaCheiaPeloMapa.current) await janelaDoAplicativo.setFullscreen(false);
        else if (document.fullscreenElement === elemento) await document.exitFullscreen();
        restaurarMapaNaFicha();
      } else {
        try {
          if (janelaDoAplicativo) {
            if (!await janelaDoAplicativo.isFullscreen() && secao.current === elemento) {
              await janelaDoAplicativo.setFullscreen(true);
              if (secao.current !== elemento) {
                await janelaDoAplicativo.setFullscreen(false);
                return;
              }
              janelaEmTelaCheiaPeloMapa.current = true;
            }
          } else {
            await elemento.requestFullscreen();
          }
        } catch {
          // Se o host recusar a expansão, o painel ainda ocupa a área da janela.
        }
        if (secao.current === elemento) definirTelaCheia(true);
      }
    } catch {
      if (secao.current === elemento) definirErroDeTelaCheia(true);
    } finally {
      alternandoTelaCheia.current = false;
    }
  }, [telaCheia, restaurarMapaNaFicha]);

  useEffect(() => {
    if (!telaCheia) return;
    let vigente = true;
    const mudou = () => { if (!document.fullscreenElement) restaurarMapaNaFicha(); };
    function sair(evento: KeyboardEvent) {
      if (evento.key !== 'Escape' || document.fullscreenElement) return;
      evento.preventDefault();
      void alternarTelaCheia();
    }
    function aoRedimensionar() {
      if (!janelaDoAplicativo || !janelaEmTelaCheiaPeloMapa.current || alternandoTelaCheia.current) return;
      void janelaDoAplicativo.isFullscreen().then((expandida) => {
        if (vigente && !expandida && janelaEmTelaCheiaPeloMapa.current && !alternandoTelaCheia.current) restaurarMapaNaFicha();
      }).catch(() => { /* A saída pelo botão e pela tecla Esc continua disponível. */ });
    }
    document.addEventListener('fullscreenchange', mudou);
    document.addEventListener('keydown', sair);
    window.addEventListener('resize', aoRedimensionar);
    return () => {
      vigente = false;
      document.removeEventListener('fullscreenchange', mudou);
      document.removeEventListener('keydown', sair);
      window.removeEventListener('resize', aoRedimensionar);
    };
  }, [telaCheia, alternarTelaCheia, restaurarMapaNaFicha]);

  useEffect(() => () => {
    if (!janelaDoAplicativo || !janelaEmTelaCheiaPeloMapa.current) return;
    janelaEmTelaCheiaPeloMapa.current = false;
    void janelaDoAplicativo.setFullscreen(false).catch(() => { /* A janela também pode estar sendo fechada. */ });
  }, []);

  useEffect(() => {
    if (aberto && focarAoAbrir) secao.current?.scrollIntoView({ block: 'start' });
    if (focarAoEntrar.current && focarAoAbrir) {
      focarAoEntrar.current = false;
      titulo.current?.focus();
    }
  }, [aberto, focarAoAbrir]);

  return (
    <section ref={secao} className={`mapas-do-jogo ${contexto.integrado ? 'mapa-integrado' : 'painel'}${telaCheia ? ' mapa-em-tela-cheia' : ''}`} aria-label="Mapa interativo">
      {erroDeTelaCheia && <p className="aviso aviso-erro" role="alert">Não foi possível sair da tela cheia. Tente novamente.</p>}
      {!contexto.integrado && <div className="cabecalho-mapas">
        <div>
          <h2 id="titulo-mapas" ref={titulo} tabIndex={-1}>Mapas interativos</h2>
          {!mapa && <p>Este pacote não inclui um mapa. Os demais conteúdos continuam disponíveis na página do jogo.</p>}
          {mapa && (!aberto || mapas?.length === 1) && (
            <p>{mapa.titulo}{mapas && mapas.length > 1 ? ` e mais ${mapas.length - 1}` : ''}</p>
          )}
        </div>
        {mapa && (
          <button className={`botao ${aberto ? 'botao-secundario' : 'botao-principal'}`} type="button"
            aria-expanded={aberto} aria-controls={aberto ? 'mapa-aberto' : undefined} onClick={() => definirAberto(!aberto)}>
            {aberto ? 'Fechar mapa' : 'Abrir mapa'}
          </button>
        )}
      </div>}
      {(aberto || contexto.integrado) && mapa && (
        <div className="mapa-aberto" id="mapa-aberto">
          {mapas && mapas.length > 1 && (
            <label className="campo seletor-mapa">
              Mapa
              <select value={mapa.identificador} onChange={(evento) => definirMapa(evento.currentTarget.value)}>
                {mapas.map((entrada) => <option key={entrada.identificador} value={entrada.identificador}>{entrada.titulo}</option>)}
              </select>
            </label>
          )}
          <MapaAberto key={mapa.identificador} {...contexto} mapa={mapa} telaCheia={telaCheia} alternarTelaCheia={alternarTelaCheia} />
        </div>
      )}
    </section>
  );
}

function MapaAberto({ mapa, telaCheia, alternarTelaCheia, ...contexto }: ContextoDoMapa & { mapa: Mapa; telaCheia: boolean; alternarTelaCheia: () => void }) {
  const { guia, controle, integrado } = contexto;
  const usaMapasEmPlanos = mapa.regioes.length > 1 && mapa.regioes.every(({ identificador }) => contexto.cartografias?.get(identificador)?.visaoGeral);
  const regiaoDoMarcadorInicial = mapa.regioes.find((regiao) => regiao.marcadores.some(({ identificador }) => identificador === contexto.marcadorInicial));
  const regiaoDoMarcador = regiaoDoMarcadorInicial?.identificador;
  const camadaDoMarcadorInicial = regiaoDoMarcadorInicial?.marcadores.find(({ identificador }) => identificador === contexto.marcadorInicial)?.camada;
  const [identificadorRegiao, definirRegiao] = useState(regiaoDoMarcador ?? mapa.regioes[0].identificador);
  const [camadasOcultas, definirCamadasOcultas] = useState<ReadonlySet<string>>(() => new Set());
  const [ocultarConcluidos, definirOcultarConcluidos] = useState(false);
  useEffect(() => {
    if (regiaoDoMarcador) definirRegiao(regiaoDoMarcador);
    if (usaMapasEmPlanos && camadaDoMarcadorInicial) {
      definirCamadasOcultas((atuais) => atuais.has(camadaDoMarcadorInicial)
        ? new Set([...atuais].filter((camada) => camada !== camadaDoMarcadorInicial)) : atuais);
      definirOcultarConcluidos(false);
    }
  }, [regiaoDoMarcador, contexto.marcadorInicial, camadaDoMarcadorInicial, usaMapasEmPlanos]);
  const regiao = mapa.regioes.find((entrada) => entrada.identificador === identificadorRegiao) ?? mapa.regioes[0];
  const cartografia = contexto.cartografias?.get(regiao.identificador) ?? contexto.cartografia;
  const { estado, gravando, aviso, recarregar, salvar } = controle;
  const progresso = estado.estado === 'pronto' ? estado.progresso : null;
  const cores = useMemo(() => new Map(mapa.camadas.map((camada, indice) => (
    [camada.identificador, coresDeCamadas[indice % coresDeCamadas.length]]
  ))), [mapa.camadas]);

  function alternarCamada(identificador: string) {
    definirCamadasOcultas((atuais) => {
      const novas = new Set(atuais);
      if (!novas.delete(identificador)) novas.add(identificador);
      return novas;
    });
  }

  function alternarTodasAsCamadas(identificadores: readonly string[]) {
    definirCamadasOcultas((atuais) => {
      const novas = new Set(atuais);
      const todasAtivas = identificadores.every((identificador) => !atuais.has(identificador));
      for (const identificador of identificadores) {
        if (todasAtivas) novas.add(identificador);
        else novas.delete(identificador);
      }
      return novas;
    });
  }

  const mapaContinuo = mapa.regioes.length === 1 && cartografia?.visaoGeral;
  const seletorDeRegiao = mapaContinuo ? null : <label className="campo seletor-regiao-mapa">
    {usaMapasEmPlanos ? 'Mapa' : 'Região'}
    <select value={regiao.identificador} onChange={(evento) => definirRegiao(evento.currentTarget.value)}>
      {mapa.regioes.map((entrada) => <option key={entrada.identificador} value={entrada.identificador}>{entrada.titulo}</option>)}
    </select>
  </label>;
  const opcoes = <div className="opcoes-mapa">
        {!integrado && seletorDeRegiao}
        {progresso && !integrado && (
          <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
            aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'mapa')} />
        )}
      {guia && (integrado ? <button type="button" className="botao-filtro-mapa filtro-de-concluidos"
        aria-pressed={ocultarConcluidos} disabled={!progresso} onClick={() => definirOcultarConcluidos((atual) => !atual)}>
        Ocultar concluídos
      </button> : <label className="marcacao-guia filtro-de-concluidos">
        <input type="checkbox" checked={ocultarConcluidos} disabled={!progresso}
          onChange={(evento) => definirOcultarConcluidos(evento.currentTarget.checked)} />
        Ocultar concluídos
      </label>)}
      {contexto.opcoesDaRegiao?.(regiao)}
    </div>;
  const avisos = <>
    {guia && estado.estado === 'erro' && (
      <div className="falha-mapa">
        <p role="alert">{estado.mensagem}</p>
        <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar carregar o progresso</button>
      </div>
    )}
    {aviso?.origem === 'mapa' && <p className="aviso aviso-erro" role="alert">{aviso.mensagem}</p>}
  </>;
  return (
    <>
      {!integrado && <>{opcoes}{avisos}</>}
      <NavegacaoDaRegiao key={regiao.identificador} {...contexto} mapa={mapa} regiao={regiao}
        imagemIncluida={contexto.imagensOnline ? regiao.imagem : contexto.imagemIncluida}
        marcadorInicial={regiaoDoMarcador && regiaoDoMarcador !== regiao.identificador ? undefined : contexto.marcadorInicial}
        cartografia={cartografia}
        informacaoDoMapa={contexto.informacaoDaRegiao?.(regiao) ?? contexto.informacaoDoMapa}
        telaCheia={telaCheia} alternarTelaCheia={alternarTelaCheia}
        seletorDeRegiao={seletorDeRegiao} opcoes={integrado ? opcoes : undefined} avisos={integrado ? avisos : undefined}
        alternarTodasAsCamadas={alternarTodasAsCamadas}
        cores={cores} camadasOcultas={camadasOcultas}
        alternarCamada={alternarCamada} ocultarConcluidos={ocultarConcluidos} />
    </>
  );
}

type PropriedadesDaNavegacao = ContextoDoMapa & {
  mapa: Mapa;
  regiao: RegiaoDeMapa;
  cores: ReadonlyMap<string, string>;
  camadasOcultas: ReadonlySet<string>;
  alternarCamada: (identificador: string) => void;
  ocultarConcluidos: boolean;
  opcoes?: ReactNode;
  avisos?: ReactNode;
  seletorDeRegiao: ReactNode;
  alternarTodasAsCamadas: (identificadores: readonly string[]) => void;
  telaCheia: boolean;
  alternarTelaCheia: () => void;
};

function NavegacaoDaRegiao({
  pacote, mapa, regiao, guia, controle, conquistasSteam, cores, camadasOcultas, alternarCamada, ocultarConcluidos,
  imagemIncluida, cartografia, icones, iconesDasCamadas, integrado, conclusaoIndividual, renderizarVinculos, marcadorInicial, etapaAtual,
  opcoes, avisos, seletorDeRegiao, alternarTodasAsCamadas, informacaoDoMapa, telaCheia, alternarTelaCheia, filtrarMarcador,
}: PropriedadesDaNavegacao) {
  const [busca, definirBusca] = useState('');
  const [selecionado, definirSelecionado] = useState<string | null>(marcadorInicial ?? null);
  const [limite, definirLimite] = useState(tamanhoDaPagina);
  const arrasto = useRef<{ inicio: number; rolagem: number; arrastando: boolean } | null>(null);
  const ignorarClique = useRef(false);
  const campoDaConsulta = useRef<HTMLInputElement>(null);
  const painelDosMarcadores = useRef<HTMLElement>(null);
  const tituloDoDetalhe = useRef<HTMLHeadingElement>(null);
  const focarDetalhe = useRef(false);
  const progresso = controle.estado.estado === 'pronto' ? controle.estado.progresso : null;
  const modoSpoilers = progresso?.modo_spoilers ?? 'sem_spoilers';
  const etapaSalva = etapaAtual === undefined ? progresso?.etapa_atual ?? null : etapaAtual;
  useEffect(() => {
    if (integrado && marcadorInicial) focarDetalhe.current = true;
    definirSelecionado(marcadorInicial ?? null);
    definirBusca('');
  }, [integrado, marcadorInicial]);
  const conquistasConcluidas = progresso?.conquistas_concluidas;
  const itensConcluidos = progresso?.itens_concluidos;
  const marcacoesManuais = useMemo(() => ({
    conquistas: new Set(conquistasConcluidas), itens: new Set(itensConcluidos),
  }), [conquistasConcluidas, itensConcluidos]);
  const marcacoes = useMemo(() => ({
    conquistas: new Set([...marcacoesManuais.conquistas, ...conquistasSteam]), itens: marcacoesManuais.itens,
  }), [marcacoesManuais, conquistasSteam]);
  const iconesDaRegiao = cartografia?.icones ?? icones;
  const catalogo = useMemo(() => {
    const consultar = criarConsultaDeSpoilers(guia?.etapas ?? [], { modo_spoilers: modoSpoilers, etapa_atual: etapaSalva });
    return revelarMarcadores(regiao.marcadores, consultar).map((marcador) => ({
      marcador, indice: normalizarTextoDeBusca(`${marcador.titulo} ${marcador.texto} ${marcador.termos_busca ?? ''} ${marcador.textoDoSpoiler ?? ''}`),
    }));
  }, [regiao, guia, modoSpoilers, etapaSalva]);
  const camadasDaRegiao = useMemo(() => new Set(catalogo.map(({ marcador }) => marcador.camada)), [catalogo]);
  const consulta = normalizarTextoDeBusca(busca);
  const resultados = useMemo(() => {
    const encontrados: MarcadorVisivel[] = [];
    for (const { marcador, indice } of catalogo) {
      if (filtrarMarcador && !filtrarMarcador(marcador)) continue;
      if (camadasOcultas.has(marcador.camada) || !indice.includes(consulta)) continue;
      const concluido = conclusaoIndividual
        ? marcacoes.itens.has(marcador.identificador) : marcadorConcluido(marcador, marcacoes);
      if (!ocultarConcluidos || !concluido) encontrados.push({ ...marcador, concluido });
    }
    return encontrados;
  }, [catalogo, camadasOcultas, consulta, marcacoes, ocultarConcluidos, conclusaoIndividual, filtrarMarcador]);
  const detalhe = resultados.find(({ identificador }) => identificador === selecionado);
  const pontoEmDetalhe = detalhe?.identificador;
  useEffect(() => {
    if (!integrado || !pontoEmDetalhe || !focarDetalhe.current) return;
    focarDetalhe.current = false;
    tituloDoDetalhe.current?.focus();
  }, [integrado, pontoEmDetalhe]);

  const selecionarMarcador = useCallback((identificador: string) => {
    if (integrado) {
      if (identificador === pontoEmDetalhe) tituloDoDetalhe.current?.focus();
      else focarDetalhe.current = true;
    }
    definirSelecionado(identificador);
  }, [integrado, pontoEmDetalhe]);

  const fimDoResumo = integrado && detalhe && detalhe.camada !== 'locais-de-poder' && detalhe.texto.length > 300 ? detalhe.texto.indexOf('. ') + 1 : 0;
  const camadasDisponiveis = mapa.camadas.filter(({ identificador }) => camadasDaRegiao.has(identificador));
  const todasAsCamadasAtivas = camadasDisponiveis.every(({ identificador }) => !camadasOcultas.has(identificador));
  if (integrado) camadasDisponiveis.sort((a, b) => {
    const prioridade = (id: string) => ordemDasCategorias.indexOf(id) < 0 ? ordemDasCategorias.length : ordemDasCategorias.indexOf(id);
    return prioridade(a.identificador) - prioridade(b.identificador);
  });
  const campoDeBusca = <label className="campo busca-do-mapa">
    <span>{integrado ? 'Buscar local' : 'Buscar nesta região'}</span>
    <input ref={campoDaConsulta} type="search" value={busca} placeholder="Nome ou descrição" onChange={(evento) => {
      definirBusca(evento.currentTarget.value);
      definirLimite(tamanhoDaPagina);
      definirSelecionado(null);
    }} />
  </label>;

  const filtros = <div className="filtros-do-mapa">
    {camadasDaRegiao.size > 0 && (
      <fieldset className="camadas-mapa"
        onPointerDown={integrado ? (evento) => {
          if (evento.button === 0 && evento.pointerType === 'mouse') {
            ignorarClique.current = false;
            arrasto.current = { inicio: evento.clientX, rolagem: evento.currentTarget.scrollLeft, arrastando: false };
          }
        } : undefined}
        onPointerMove={integrado ? (evento) => {
          const gesto = arrasto.current;
          if (!gesto) return;
          if (Math.abs(evento.clientX - gesto.inicio) > 6) gesto.arrastando = true;
          if (gesto.arrastando) {
            evento.currentTarget.setPointerCapture(evento.pointerId);
            evento.currentTarget.scrollLeft = gesto.rolagem + gesto.inicio - evento.clientX;
            evento.preventDefault();
          }
        } : undefined}
        onPointerUp={() => { ignorarClique.current = arrasto.current?.arrastando ?? false; arrasto.current = null; }}
        onPointerCancel={() => { arrasto.current = null; ignorarClique.current = false; }}
        onClickCapture={(evento) => {
          if (ignorarClique.current) { evento.preventDefault(); evento.stopPropagation(); ignorarClique.current = false; }
        }}>
        <legend>{integrado ? 'Categorias' : 'Camadas'}</legend>
        {integrado && <button className="camada-mapa todas-as-camadas" type="button" aria-pressed={todasAsCamadasAtivas}
          title={todasAsCamadasAtivas ? 'Ocultar todas as categorias' : 'Mostrar todas as categorias'}
          onClick={() => {
            alternarTodasAsCamadas(camadasDisponiveis.map(({ identificador }) => identificador));
            definirLimite(tamanhoDaPagina);
            definirSelecionado(null);
          }}><Icone nome="resumo" /> Todos</button>}
        {camadasDisponiveis.map((camada) => {
          const ponto = regiao.marcadores.find((ponto) => ponto.camada === camada.identificador);
          const imagem = iconesDasCamadas?.get(camada.identificador) ?? (ponto && iconesDaRegiao?.get(ponto.identificador)?.endereco);
          return (
            <label className="camada-mapa" key={camada.identificador}>
              <input type="checkbox" checked={!camadasOcultas.has(camada.identificador)} onChange={() => {
                definirLimite(tamanhoDaPagina);
                definirSelecionado(null);
                alternarCamada(camada.identificador);
              }} />
              {integrado && imagem ? <img key={imagem} className="icone-da-categoria" alt="" aria-hidden="true"
                src={imagem} onError={(evento) => { evento.currentTarget.hidden = true; }} />
                : <span className="cor-de-camada" aria-hidden="true" style={{ backgroundColor: cores.get(camada.identificador) }} />}
              {camada.titulo}
            </label>
          );
        })}
      </fieldset>
    )}
    {opcoes}
  </div>;
  const terreno = <ProtecaoDoMapa><Suspense fallback={<p className="estado-abertura" role="status">Carregando mapa…</p>}>
    <MapaDaRegiao pacote={pacote} mapa={mapa.identificador} regiao={regiao} marcadores={resultados}
      imagemIncluida={imagemIncluida} cartografia={cartografia} icones={iconesDaRegiao} cores={cores}
      selecionado={pontoEmDetalhe ?? null} aoSelecionar={selecionarMarcador}
      painelDosMarcadores={integrado ? painelDosMarcadores : undefined} />
  </Suspense></ProtecaoDoMapa>;
  const buscaAberta = integrado && Boolean(consulta) && !detalhe;
  const listaDeLocais = <div className="lista-de-locais-do-mapa">
    {buscaAberta && <h3 className="titulo-resultados-busca">Resultados da busca</h3>}
    {resultados.length === 0 ? <p className="estado-abertura">Nenhum marcador disponível com esses filtros.</p> : (
      <ul className="resultados-mapa">
        {resultados.slice(0, limite).map((marcador) => (
          <li key={marcador.identificador}>
            <button type="button" aria-pressed={marcador.identificador === selecionado}
              onClick={() => selecionarMarcador(marcador.identificador)}>
              {iconesDaRegiao?.has(marcador.identificador) ? <IconeDoLocalNoMapa icone={iconesDaRegiao.get(marcador.identificador)} />
                : <span className="cor-de-camada" aria-hidden="true" style={{ backgroundColor: cores.get(marcador.camada) }} />}
              <span>{marcador.titulo}{marcador.concluido && <span className="marcador-concluido">Concluído</span>}</span>
            </button>
          </li>
        ))}
      </ul>
    )}
    {resultados.length > limite && (
      <button className="botao botao-secundario" type="button" onClick={() => definirLimite(limite + tamanhoDaPagina)}>
        Mostrar mais marcadores
      </button>
    )}
  </div>;
  const navegacao = <div className="navegacao-regiao">
    {integrado ? <div className="visual-da-regiao">{terreno}</div> : terreno}
    <aside ref={painelDosMarcadores} className="marcadores-mapa" aria-label="Marcadores da região">
      {!integrado && campoDeBusca}
      <p className={`contagem${integrado ? ' rotulo-acessivel' : ''}`} role="status">{resultados.length === 1 ? '1 marcador' : `${resultados.length} marcadores`}</p>
      {marcadorInicial && !catalogo.some(({ marcador }) => marcador.identificador === marcadorInicial) &&
        <p role="status">{integrado ? 'O ponto solicitado não está disponível nesta região.' : 'O ponto solicitado está oculto pelo modo de spoilers ou não está disponível nesta região. Para revelar descobertas, altere o modo de spoilers.'}</p>}
      <div className="anuncio-do-marcador" aria-live="polite">
        {detalhe && (
          <div className="detalhe-marcador">
            <div>
              <div className="identidade-do-local">
                {integrado && iconesDaRegiao?.get(detalhe.identificador) && <img className="icone-do-detalhe" alt=""
                  src={iconesDaRegiao.get(detalhe.identificador)!.endereco} onError={(evento) => { evento.currentTarget.hidden = true; }} />}
                <div>
                  {integrado && <span className="regiao-do-detalhe">{regiao.titulo}</span>}
                  <h3 ref={tituloDoDetalhe} tabIndex={integrado ? -1 : undefined}>{detalhe.titulo}</h3>
                </div>
              </div>
              {detalhe.concluido && <span className="marcador-concluido">Concluído</span>}
              <p>{fimDoResumo > 0 ? detalhe.texto.slice(0, fimDoResumo) : detalhe.texto}</p>
              {fimDoResumo > 0 && <details className="orientacao-do-local" key={detalhe.identificador}>
                <summary>Orientação e cuidados</summary>
                <p>{detalhe.texto.slice(fimDoResumo).trim()}</p>
              </details>}
              {detalhe.textoDoSpoiler && (
                <p className="spoiler-do-marcador"><strong>Spoiler</strong>{detalhe.textoDoSpoiler}</p>
              )}
              {renderizarVinculos?.(detalhe)}
              {conclusaoIndividual && <label className="marcacao-guia">
                <input type="checkbox" checked={detalhe.concluido} disabled={!progresso || controle.gravando}
                  onChange={(evento) => void controle.salvar({ tipo: 'item_de_lista', identificador: detalhe.identificador,
                    concluido: evento.currentTarget.checked }, 'mapa')} />
                Concluí este ponto
              </label>}
              {!conclusaoIndividual && guia && <VinculosDoMarcador guia={guia} marcador={detalhe} marcacoes={marcacoesManuais}
                conquistasSteam={conquistasSteam} controle={controle} />}
            </div>
            <button className="fechar-detalhe-marcador" type="button" aria-label="Fechar detalhes do marcador"
              onClick={() => {
                definirSelecionado(null);
                if (integrado) campoDaConsulta.current?.focus();
              }}>×</button>
          </div>
        )}
      </div>
      {(!integrado || (!buscaAberta && resultados.length === 0)) && listaDeLocais}
    </aside>
  </div>;

  if (!integrado) return <>{filtros}{navegacao}</>;
  return <>
    <header className="cabecalho-do-mapa">
      <h2>{seletorDeRegiao ? 'Mapa interativo' : regiao.titulo}</h2>
      {informacaoDoMapa}
    </header>
    <div className="painel-da-regiao-do-mapa">
      <div className="barra-do-mapa">
        {seletorDeRegiao}
        {campoDeBusca}
        <button className="botao botao-secundario alternar-tela-cheia" type="button" onClick={alternarTelaCheia}
          title={telaCheia ? 'Sair da tela cheia (Esc)' : undefined} aria-pressed={telaCheia}>
          <Icone nome={telaCheia ? 'restaurarJanela' : 'ampliar'} />
          {telaCheia ? 'Sair da tela cheia' : 'Tela cheia'}
        </button>
      </div>
      <details className="filtros-recolhiveis-do-mapa">
        <summary><Icone nome="resumo" /> Filtros do mapa <Icone nome="chevron" /></summary>
        {filtros}
      </details>
      {avisos}
      {buscaAberta && listaDeLocais}
      {navegacao}
    </div>
  </>;
}

function VinculosDoMarcador({ guia, marcador, marcacoes, conquistasSteam, controle }: {
  guia: Guia; marcador: MarcadorVisivel; marcacoes: MarcacoesDoMapa; conquistasSteam: ReadonlySet<string>;
  controle: ControleDoProgresso;
}) {
  if (marcador.conquistas.length === 0 && marcador.itens.length === 0) return null;
  const conquistas = guia.conquistas.filter((entrada) => marcador.conquistas.includes(entrada.identificador));
  const itens = guia.listas.flatMap((lista) => lista.itens).filter((entrada) => marcador.itens.includes(entrada.identificador));
  const bloqueado = controle.estado.estado !== 'pronto' || controle.gravando;

  return (
    <fieldset className="vinculos-do-marcador">
      <legend>Progresso vinculado</legend>
      {conquistas.map(({ identificador, titulo }) => (
        <label className="marcacao-guia" key={`conquista-${identificador}`}>
          <input type="checkbox" checked={marcacoes.conquistas.has(identificador)} aria-disabled={bloqueado}
            onChange={(evento) => void controle.salvar({
              tipo: 'conquista', identificador, concluida: evento.currentTarget.checked,
            }, 'mapa')} />
          <span><small>{conquistasSteam.has(identificador) ? 'Desbloqueada na Steam' : 'Conquista'}</small>{titulo}</span>
        </label>
      ))}
      {itens.map(({ identificador, texto }) => (
        <label className="marcacao-guia" key={`item-${identificador}`}>
          <input type="checkbox" checked={marcacoes.itens.has(identificador)} aria-disabled={bloqueado}
            onChange={(evento) => void controle.salvar({
              tipo: 'item_de_lista', identificador, concluido: evento.currentTarget.checked,
            }, 'mapa')} />
          <span><small>Checklist</small>{texto}</span>
        </label>
      ))}
    </fieldset>
  );
}
