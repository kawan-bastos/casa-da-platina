import { memo, useEffect, useRef, useState, type RefObject } from 'react';
import { circleMarker, control, CRS, divIcon, icon, imageOverlay, latLngBounds, layerGroup, map as criarMapa, marker, point, tileLayer, TileLayer } from 'leaflet';
import type { CircleMarker, Coords, Icon, ImageOverlay, LatLngBounds, LayerGroup, Map as MapaLeaflet, Marker } from 'leaflet';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import { lerImagemDeMapa, type RegiaoDeMapa } from './pacotes';
import type { CartografiaDoMapa, IconeDoMapa } from './cartografia-do-witcher';
import { zoomMinimoDoTerreno } from './cartografia-do-witcher';
import 'leaflet/dist/leaflet.css';

type Propriedades = {
  pacote: string;
  mapa: string;
  regiao: RegiaoDeMapa;
  marcadores: readonly MarcadorVisivel[];
  cores: ReadonlyMap<string, string>;
  selecionado: string | null;
  aoSelecionar: (identificador: string) => void;
  imagemIncluida?: string;
  cartografia?: CartografiaDoMapa;
  icones?: ReadonlyMap<string, IconeDoMapa>;
  painelDosMarcadores?: RefObject<HTMLElement | null>;
};

type InstanciaDeMapa = {
  mapa: MapaLeaflet;
  limites: LatLngBounds;
  enquadramento?: LatLngBounds;
  camada: LayerGroup;
  pontos: Map<string, PontoDoMapa>;
  icones: Map<string, Icon>;
  iconesIndisponiveis: Set<string>;
  tentativa: number;
};

type PontoDoMapa = ({ tipo: 'circulo'; ponto: CircleMarker } | { tipo: 'icone'; ponto: Marker }) & {
  titulo: string;
  concluido: boolean;
  cor?: string;
  selecionado: boolean;
  chaveDoIcone?: string;
};

const margem = { padding: [12, 12] as [number, number], animate: false };
const margemTotal = point(24, 24);
const passoDoZoom = 0.25;
const zoomDosPontosNaVisaoGeral = 4;

class CamadaTmsPlana extends TileLayer {
  getTileUrl(coordenadas: Coords) {
    // Em CRS.Simple o Leaflet não inverte TMS: y do mapa é negativo, e y do arquivo começa em zero.
    const invertidas = point(coordenadas.x, -coordenadas.y - 1) as Coords;
    invertidas.z = coordenadas.z;
    return super.getTileUrl(invertidas);
  }
}

class CamadaComFormatosMistos extends TileLayer {
  constructor(endereco: string, opcoes: Parameters<typeof tileLayer>[1], private arquivosPng: ReadonlySet<string>) {
    super(endereco, opcoes);
  }
  getTileUrl(coordenadas: Coords) {
    const endereco = super.getTileUrl(coordenadas);
    // Os tiles parciais usam PNG conforme o catálogo da cartografia; não sondar URLs inexistentes.
    return this.arquivosPng.has(`${coordenadas.z}/${coordenadas.x}/${coordenadas.y}`) ? endereco.replace(/\.jpg$/, '.png') : endereco;
  }
}

export default memo(function MapaDaRegiao({
  pacote, mapa, regiao, marcadores, cores, selecionado, aoSelecionar, imagemIncluida, cartografia, icones, painelDosMarcadores,
}: Propriedades) {
  const area = useRef<HTMLDivElement>(null);
  const instancia = useRef<InstanciaDeMapa | null>(null);
  const [tentativa, definirTentativa] = useState(0);
  const [imagem, definirImagem] = useState<'carregando' | 'pronta' | 'erro'>('carregando');
  const [falhasDosIcones, definirFalhasDosIcones] = useState(0);
  const selecionar = useRef(aoSelecionar);
  const { altura, largura, identificador, titulo } = regiao;
  const integrado = Boolean(painelDosMarcadores);

  useEffect(() => { selecionar.current = aoSelecionar; }, [aoSelecionar]);

  useEffect(() => {
    const elemento = area.current;
    if (!elemento) return;

    // O pacote mede y para baixo. O Leaflet ordena os eixos como [y, x] e mede y para cima.
    const limites = cartografia ? latLngBounds([cartografia.limiteSul, cartografia.limiteOeste],
      [cartografia.limiteNorte, cartografia.limiteLeste]) : latLngBounds([-altura, 0], [0, largura]);
    const areaInicial = cartografia?.enquadramento;
    const enquadramento = areaInicial && latLngBounds([areaInicial.sul, areaInicial.oeste], [areaInicial.norte, areaInicial.leste]);
    const mapaLocal = criarMapa(elemento, {
      crs: cartografia && cartografia.projecao !== 'plana' ? CRS.EPSG3857 : CRS.Simple,
      preferCanvas: true,
      attributionControl: false,
      zoomControl: false,
      minZoom: cartografia ? cartografia.zoomMinimo - 2 : -8,
      maxZoom: cartografia ? cartografia.zoomMaximoDeVisualizacao ?? cartografia.zoomMaximo + 1 : 4,
      zoomSnap: passoDoZoom,
      zoomDelta: 0.5,
      zoomAnimation: false,
      fadeAnimation: !cartografia,
      maxBounds: cartografia ? limites : limites.pad(0.15),
      maxBoundsViscosity: 1,
      trackResize: false,
    }).fitBounds(enquadramento ?? limites, margem);
    const zoomParaPreencherAltura = () => {
      const alturaDoPainel = mapaLocal.getSize().y;
      if (!alturaDoPainel) return mapaLocal.getMinZoom();
      const alturaDoTerreno = mapaLocal.project(limites.getSouthWest(), 0).y - mapaLocal.project(limites.getNorthEast(), 0).y;
      const zoom = mapaLocal.getScaleZoom(alturaDoPainel / alturaDoTerreno, 0);
      return Math.ceil(zoom / passoDoZoom) * passoDoZoom;
    };
    const zoomDoEnquadramento = () => {
      if (!cartografia?.visaoGeral) return mapaLocal.getBoundsZoom(limites, true);
      if (!enquadramento) return zoomParaPreencherAltura();

      const painel = mapaLocal.getSize().subtract(margemTotal);
      const tamanho = mapaLocal.project(enquadramento.getSouthEast(), 0).subtract(mapaLocal.project(enquadramento.getNorthWest(), 0));
      // Calcule o encaixe sem usar o limite anterior, que ainda vale durante o redimensionamento.
      const escala = Math.min(Math.max(1, painel.x) / tamanho.x, Math.max(1, painel.y) / tamanho.y);
      const zoom = mapaLocal.getScaleZoom(escala, 0);
      return Math.floor(zoom / passoDoZoom) * passoDoZoom;
    };
    function ajustarAfastamento() {
      if (!cartografia) return;
      const zoomMinimo = cartografia.visaoGeral ? zoomDoEnquadramento()
        : zoomMinimoDoTerreno(mapaLocal.getBoundsZoom(limites), zoomDoEnquadramento(), mapaLocal.getMaxZoom());
      const limiteDeAfastamento = enquadramento ? Math.max(cartografia.zoomMinimo - 2, zoomMinimo - passoDoZoom) : zoomMinimo;
      mapaLocal.setMinZoom(Math.min(limiteDeAfastamento, mapaLocal.getMaxZoom()));
    }
    ajustarAfastamento();
    if (cartografia) mapaLocal.setZoom(zoomDoEnquadramento());
    control.zoom({ zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar', position: cartografia || integrado ? 'bottomright' : 'topleft' }).addTo(mapaLocal);
    if (cartografia) control.attribution({ prefix: false })
      .addAttribution(cartografia.credito ?? '© CD PROJEKT RED · <a href="https://github.com/witcher3map/witcher3map" target="_blank" rel="noopener noreferrer">Witcher 3 Map</a>')
      .addTo(mapaLocal);
    const camada = layerGroup().addTo(mapaLocal);
    instancia.current = { mapa: mapaLocal, limites, enquadramento, camada, pontos: new Map(), icones: new Map(), iconesIndisponiveis: new Set(), tentativa: 0 };

    const zoomDeReferencia = () => cartografia?.visaoGeral ? mapaLocal.getMinZoom() : zoomDoEnquadramento();
    const observarTamanho = new ResizeObserver(() => {
      if (!elemento.clientWidth || !elemento.clientHeight) return;
      const enquadrado = mapaLocal.getZoom() <= mapaLocal.getBoundsZoom(limites, false, margemTotal);
      const aproximacaoRelativa = mapaLocal.getZoom() - zoomDeReferencia();
      mapaLocal.invalidateSize({ animate: false });
      ajustarAfastamento();
      if (cartografia) mapaLocal.setZoom(Math.max(mapaLocal.getMinZoom(), zoomDeReferencia() + aproximacaoRelativa));
      if (enquadrado && !cartografia) mapaLocal.fitBounds(limites, margem);
    });
    observarTamanho.observe(elemento);
    return () => {
      observarTamanho.disconnect();
      mapaLocal.remove();
      instancia.current = null;
    };
  }, [altura, largura, cartografia, integrado]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor) return;

    if (cartografia) {
      let falhas = 0;
      definirImagem('carregando');
      const arquivosPng = cartografia.arquivosPng;
      // Cada cartografia declara a numeração; XYZ plano conserva o y negativo da fonte.
      const criarCamada = arquivosPng
        ? (endereco: string, opcoes: Parameters<typeof tileLayer>[1]) => new CamadaComFormatosMistos(endereco, opcoes, arquivosPng)
        : cartografia.projecao === 'plana' && cartografia.numeracao !== 'xyz'
        ? (endereco: string, opcoes: Parameters<typeof tileLayer>[1]) => new CamadaTmsPlana(endereco, opcoes)
        : tileLayer;
      const terreno = criarCamada(cartografia.tiles, {
        tms: cartografia.projecao !== 'plana' && cartografia.numeracao !== 'xyz', noWrap: true, bounds: motor.limites,
        minNativeZoom: cartografia.zoomMinimo, maxNativeZoom: cartografia.zoomMaximo,
        minZoom: cartografia.zoomMinimo - 2, maxZoom: motor.mapa.getMaxZoom(),
        keepBuffer: 1, updateWhenIdle: true, updateWhenZooming: false,
      }).on('loading', () => { falhas = 0; definirImagem('carregando'); })
        .on('tileerror', () => { falhas++; definirImagem('erro'); })
        .on('load', () => definirImagem(falhas ? 'erro' : 'pronta'))
        .addTo(motor.mapa);
      return () => { terreno.off().remove(); };
    }

    let vigente = true;
    let endereco: string | undefined;
    let fundo: ImageOverlay | undefined;
    definirImagem('carregando');
    const carregamento = imagemIncluida ? Promise.resolve(imagemIncluida) : lerImagemDeMapa(pacote, mapa, identificador).then((dados) => {
      if (!vigente) return '';
      endereco = URL.createObjectURL(new Blob([dados], { type: 'image/png' }));
      return endereco;
    });
    carregamento.then((url) => {
      if (!vigente) return;
      fundo = imageOverlay(url, motor.limites, { alt: `Carta de ${titulo}` })
        .once('load', () => definirImagem('pronta'))
        .once('error', () => definirImagem('erro'))
        .addTo(motor.mapa);
    }).catch(() => {
      if (vigente) definirImagem('erro');
    });
    return () => {
      vigente = false;
      fundo?.off().remove();
      if (endereco) URL.revokeObjectURL(endereco);
    };
  }, [pacote, mapa, identificador, titulo, tentativa, altura, largura, imagemIncluida, cartografia]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor) return;
    // Apenas a repetição explícita tenta novamente imagens que já falharam.
    if (motor.tentativa !== tentativa) {
      motor.camada.clearLayers();
      motor.pontos.clear();
      motor.iconesIndisponiveis.clear();
      motor.tentativa = tentativa;
    }
    definirFalhasDosIcones(motor.iconesIndisponiveis.size);

    const sincronizarPontos = () => {
      // A margem evita trocar ícones a cada pequeno deslocamento. O catálogo e a busca permanecem completos.
      const janela = motor.mapa.getBounds().pad(0.25);
      const zoomAtual = motor.mapa.getZoom();
      const presentes = new Set<string>();
      for (const marcador of marcadores) {
        const id = marcador.identificador;
        const coordenada = cartografia?.coordenadas.get(id);
        const posicao: [number, number] = coordenada ? [coordenada[0], coordenada[1]] : [-marcador.y, marcador.x];
        const entradaAtual = motor.pontos.get(id);
        const temFoco = entradaAtual?.ponto.getElement() === document.activeElement;
        if (cartografia && id !== selecionado && !temFoco
          && (zoomAtual < (cartografia.zoomDosMarcadores?.get(id) ?? -Infinity) || !janela.contains(posicao))) continue;
        presentes.add(id);
        let entrada = entradaAtual;
        const arte = icones?.get(id);
        const chaveDoIcone = arte && `${arte.endereco}|${arte.largura}|${arte.altura}`;
        if (entrada && entrada.chaveDoIcone !== chaveDoIcone) {
          motor.camada.removeLayer(entrada.ponto);
          motor.pontos.delete(id);
          motor.iconesIndisponiveis.delete(id);
          entrada = undefined;
        }
        const cor = cores.get(marcador.camada) ?? '#7dd3fc';
        if (!entrada) {
          const rotulo = document.createElement('span');
          rotulo.textContent = marcador.titulo;
          if (arte && chaveDoIcone) {
            let desenho = motor.icones.get(chaveDoIcone);
            if (!desenho) {
              desenho = icon({ iconUrl: arte.endereco, iconSize: [arte.largura, arte.altura],
                iconAnchor: [arte.largura / 2, arte.altura / 2], className: 'icone-local-do-mapa' });
              motor.icones.set(chaveDoIcone, desenho);
            }
            const indisponivel = () => divIcon({ className: 'icone-indisponivel-do-mapa', html: '?', iconSize: [26, 30] });
            const ponto = marker(posicao, {
              icon: motor.iconesIndisponiveis.has(id) ? indisponivel() : desenho,
              title: marcador.titulo, alt: marcador.titulo, keyboard: true, autoPanOnFocus: true,
              riseOnHover: true, opacity: marcador.concluido ? 0.45 : 1,
            });
            ponto.on('add', () => {
              if (motor.iconesIndisponiveis.has(id)) return;
              ponto.getElement()?.addEventListener('error', () => {
                if (instancia.current !== motor || motor.pontos.get(id)?.ponto !== ponto) return;
                motor.iconesIndisponiveis.add(id);
                definirFalhasDosIcones(motor.iconesIndisponiveis.size);
                ponto.setIcon(indisponivel());
                ponto.getElement()?.setAttribute('aria-label', marcador.titulo);
                ponto.getElement()?.classList.toggle('icone-local-selecionado', motor.pontos.get(id)?.selecionado ?? false);
              }, { once: true });
            });
            entrada = { tipo: 'icone', ponto, titulo: marcador.titulo, concluido: marcador.concluido, cor, selecionado: false, chaveDoIcone };
          } else {
            const ponto = circleMarker(posicao, { radius: 6, weight: 2,
              color: marcador.concluido ? '#dcfce7' : '#12202a', fillColor: cor,
              fillOpacity: marcador.concluido ? 0.35 : 1, dashArray: marcador.concluido ? '2 2' : undefined,
              bubblingMouseEvents: false });
            entrada = { tipo: 'circulo', ponto, titulo: marcador.titulo, concluido: marcador.concluido, cor, selecionado: false };
          }
          motor.pontos.set(id, entrada);
          entrada.ponto.bindTooltip(rotulo).on('click', () => selecionar.current(id)).addTo(motor.camada);
          if (entrada.tipo === 'icone') entrada.ponto.getElement()?.setAttribute('aria-label', marcador.titulo);
        }
        if (!entrada.ponto.getLatLng().equals(posicao)) entrada.ponto.setLatLng(posicao);
        if (entrada.titulo !== marcador.titulo) {
          const rotulo = document.createElement('span');
          rotulo.textContent = marcador.titulo;
          entrada.ponto.setTooltipContent(rotulo);
          if (entrada.tipo === 'icone') {
            entrada.ponto.options.title = marcador.titulo;
            entrada.ponto.options.alt = marcador.titulo;
            const elemento = entrada.ponto.getElement();
            elemento?.setAttribute('title', marcador.titulo);
            elemento?.setAttribute('alt', marcador.titulo);
            elemento?.setAttribute('aria-label', marcador.titulo);
          }
          entrada.titulo = marcador.titulo;
        }
        const estaSelecionado = id === selecionado;
        if (entrada.tipo === 'icone') {
          if (entrada.concluido !== marcador.concluido) entrada.ponto.setOpacity(marcador.concluido ? 0.45 : 1);
          if (entrada.selecionado !== estaSelecionado) {
            entrada.ponto.setZIndexOffset(estaSelecionado ? 1000 : 0);
            entrada.ponto.getElement()?.classList.toggle('icone-local-selecionado', estaSelecionado);
          }
        } else if (entrada.concluido !== marcador.concluido || entrada.cor !== cor || entrada.selecionado !== estaSelecionado) {
          entrada.ponto.setRadius(estaSelecionado ? 9 : 6).setStyle({
            color: estaSelecionado ? '#f1f5f9' : marcador.concluido ? '#dcfce7' : '#12202a',
            weight: estaSelecionado ? 3 : 2, fillColor: cor,
            fillOpacity: marcador.concluido ? 0.35 : 1, dashArray: marcador.concluido ? '2 2' : undefined,
          });
          if (estaSelecionado) entrada.ponto.bringToFront();
        }
        entrada.concluido = marcador.concluido;
        entrada.cor = cor;
        entrada.selecionado = estaSelecionado;
      }
      for (const [id, entrada] of motor.pontos) {
        if (presentes.has(id)) continue;
        motor.camada.removeLayer(entrada.ponto);
        entrada.ponto.off();
        motor.pontos.delete(id);
      }
    };

    sincronizarPontos();
    // Sem laço contínuo ou atualização por pixel: agrupar os eventos ao terminar a navegação.
    let quadro: number | undefined;
    function agendarSincronizacao() {
      if (quadro !== undefined) return;
      quadro = requestAnimationFrame(() => { quadro = undefined; sincronizarPontos(); });
    }
    motor.mapa.on('moveend zoomend resize', agendarSincronizacao);
    return () => {
      motor.mapa.off('moveend zoomend resize', agendarSincronizacao);
      if (quadro !== undefined) cancelAnimationFrame(quadro);
    };
  }, [marcadores, cores, selecionado, altura, largura, cartografia, icones, tentativa]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor || selecionado === null) return;
    const ponto = motor.pontos.get(selecionado)?.ponto;
    const zoomDoPonto = Math.max(zoomDosPontosNaVisaoGeral, cartografia?.zoomDosMarcadores?.get(selecionado) ?? 0);
    if (ponto && cartografia?.visaoGeral && motor.mapa.getZoom() < zoomDoPonto) {
      motor.mapa.setView(ponto.getLatLng(), zoomDoPonto, { animate: false });
    }
    const enquadrarPonto = () => {
      const entrada = motor.pontos.get(selecionado);
      if (!entrada) return;
      const painel = painelDosMarcadores?.current;
      const terreno = area.current;
      const recuo = painel && terreno && getComputedStyle(painel).position === 'absolute'
        ? terreno.getBoundingClientRect().right - painel.getBoundingClientRect().left : 0;
      motor.mapa.panInside(entrada.ponto.getLatLng(), recuo > 0
        ? { paddingTopLeft: [24, 24], paddingBottomRight: [recuo + 12, 48], animate: false }
        : margem);
    };
    enquadrarPonto();
    motor.mapa.on('resize', enquadrarPonto);
    return () => { motor.mapa.off('resize', enquadrarPonto); };
  }, [selecionado, altura, largura, cartografia, tentativa, painelDosMarcadores]);

  return (
    <div className="regiao-mapa">
      <div className="moldura-mapa">
        <div ref={area} className={`area-mapa${cartografia ? ' area-mapa-terreno' : ''}`} role="region" aria-label={`Mapa de ${titulo}`} />
        <button className="botao botao-secundario enquadrar-mapa" type="button" onClick={() => {
          const motor = instancia.current;
          if (!motor) return;
          if (motor.enquadramento) {
            motor.mapa.fitBounds(motor.enquadramento, margem);
          } else if (cartografia?.visaoGeral) {
            motor.mapa.setView(motor.limites.getCenter(), motor.mapa.getMinZoom(), { animate: false });
          } else {
            motor.mapa.fitBounds(motor.limites, margem);
            if (cartografia) motor.mapa.setZoom(motor.mapa.getBoundsZoom(motor.limites, true));
          }
        }}>{cartografia || integrado ? 'Centralizar' : 'Enquadrar região'}</button>
      </div>
      {imagem === 'carregando' && <p className="contagem" role="status">{cartografia ? `Carregando terreno de ${titulo}…` : 'Carregando imagem da região…'}</p>}
      {(imagem === 'erro' || falhasDosIcones > 0) && (
        <div className="falha-mapa">
          <p role="alert">{cartografia
            ? 'Não foi possível carregar parte do terreno ou dos ícones. Confira a conexão. A busca, os detalhes e seu progresso continuam disponíveis.'
            : 'A imagem desta região está indisponível. Os marcadores continuam acessíveis.'}</p>
          <button className="botao botao-secundario" type="button" onClick={() => {
            definirImagem('carregando');
            definirTentativa((atual) => atual + 1);
          }}>Tentar novamente</button>
        </div>
      )}
    </div>
  );
});
