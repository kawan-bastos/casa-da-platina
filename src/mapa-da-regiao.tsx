import { useEffect, useRef, useState } from 'react';
import { circleMarker, control, CRS, divIcon, icon, imageOverlay, latLngBounds, layerGroup, map as criarMapa, marker, point, tileLayer, TileLayer } from 'leaflet';
import type { CircleMarker, Coords, ImageOverlay, LatLngBounds, LayerGroup, Map as MapaLeaflet, Marker } from 'leaflet';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import { lerImagemDeMapa, type RegiaoDeMapa } from './pacotes';
import type { CartografiaDoMapa } from './cartografia-do-witcher';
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
};

type InstanciaDeMapa = {
  mapa: MapaLeaflet;
  limites: LatLngBounds;
  camada: LayerGroup;
  pontos: Map<string, { tipo: 'circulo'; ponto: CircleMarker } | { tipo: 'icone'; ponto: Marker }>;
};

const margem = { padding: [12, 12] as [number, number], animate: false };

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

export default function MapaDaRegiao({ pacote, mapa, regiao, marcadores, cores, selecionado, aoSelecionar, imagemIncluida, cartografia }: Propriedades) {
  const area = useRef<HTMLDivElement>(null);
  const instancia = useRef<InstanciaDeMapa | null>(null);
  const [tentativa, definirTentativa] = useState(0);
  const [imagem, definirImagem] = useState<'carregando' | 'pronta' | 'erro'>('carregando');
  const [falhasDosIcones, definirFalhasDosIcones] = useState(0);
  const { altura, largura, identificador, titulo } = regiao;

  useEffect(() => {
    const elemento = area.current;
    if (!elemento) return;

    // O pacote mede y para baixo. O Leaflet ordena os eixos como [y, x] e mede y para cima.
    const limites = cartografia ? latLngBounds([cartografia.limiteSul, cartografia.limiteOeste],
      [cartografia.limiteNorte, cartografia.limiteLeste]) : latLngBounds([-altura, 0], [0, largura]);
    const mapaLocal = criarMapa(elemento, {
      crs: cartografia && cartografia.projecao !== 'plana' ? CRS.EPSG3857 : CRS.Simple,
      preferCanvas: true,
      attributionControl: false,
      zoomControl: false,
      minZoom: cartografia ? cartografia.zoomMinimo - 2 : -8,
      maxZoom: cartografia ? cartografia.zoomMaximoDeVisualizacao ?? cartografia.zoomMaximo + 1 : 4,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      zoomAnimation: false,
      maxBounds: cartografia ? limites : limites.pad(0.15),
      maxBoundsViscosity: 1,
      trackResize: false,
    }).fitBounds(limites, margem);
    function ajustarAfastamento() {
      if (!cartografia) return;
      mapaLocal.setMinZoom(zoomMinimoDoTerreno(mapaLocal.getBoundsZoom(limites), mapaLocal.getBoundsZoom(limites, true), mapaLocal.getMaxZoom()));
    }
    ajustarAfastamento();
    if (cartografia) mapaLocal.setZoom(mapaLocal.getBoundsZoom(limites, true));
    control.zoom({ zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar', position: cartografia ? 'bottomright' : 'topleft' }).addTo(mapaLocal);
    if (cartografia) control.attribution({ prefix: false })
      .addAttribution('© CD PROJEKT RED · <a href="https://github.com/witcher3map/witcher3map" target="_blank" rel="noopener noreferrer">Witcher 3 Map</a>')
      .addTo(mapaLocal);
    const camada = layerGroup().addTo(mapaLocal);
    instancia.current = { mapa: mapaLocal, limites, camada, pontos: new Map() };

    const observarTamanho = new ResizeObserver(() => {
      const enquadrado = mapaLocal.getZoom() <= mapaLocal.getBoundsZoom(limites, false, point(24, 24));
      const aproximacaoRelativa = mapaLocal.getZoom() - mapaLocal.getBoundsZoom(limites, true);
      mapaLocal.invalidateSize({ animate: false });
      ajustarAfastamento();
      if (cartografia) mapaLocal.setZoom(Math.max(mapaLocal.getMinZoom(), mapaLocal.getBoundsZoom(limites, true) + aproximacaoRelativa));
      if (enquadrado && !cartografia) mapaLocal.fitBounds(limites, margem);
    });
    observarTamanho.observe(elemento);
    return () => {
      observarTamanho.disconnect();
      mapaLocal.remove();
      instancia.current = null;
    };
  }, [altura, largura, cartografia]);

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
        keepBuffer: 1, updateWhenIdle: true,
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
    motor.camada.clearLayers();
    motor.pontos.clear();
    definirFalhasDosIcones(0);
    let vigente = true;
    for (const marcador of marcadores) {
      const rotulo = document.createElement('span');
      rotulo.textContent = marcador.titulo;
      const coordenada = cartografia?.coordenadas.get(marcador.identificador);
      const arte = cartografia?.icones.get(marcador.identificador);
      if (coordenada && arte) {
        const ponto = marker([coordenada[0], coordenada[1]], {
          icon: icon({ iconUrl: arte.endereco, iconSize: [arte.largura, arte.altura],
            iconAnchor: [arte.largura / 2, arte.altura / 2], className: 'icone-local-do-mapa' }),
          title: marcador.titulo, alt: marcador.titulo, keyboard: true, autoPanOnFocus: true,
          riseOnHover: true, opacity: marcador.concluido ? 0.45 : 1,
        }).bindTooltip(rotulo).on('click', () => aoSelecionar(marcador.identificador));
        // O Leaflet dispara add de forma síncrona; a variável precisa existir antes de adicionar o ícone.
        ponto.on('add', () => {
          ponto.getElement()?.addEventListener('error', () => {
            if (!vigente) return;
            definirFalhasDosIcones((total) => total + 1);
            ponto.setIcon(divIcon({ className: 'icone-indisponivel-do-mapa', html: '?', iconSize: [26, 30] }));
          }, { once: true });
        }).addTo(motor.camada);
        motor.pontos.set(marcador.identificador, { tipo: 'icone', ponto });
        continue;
      }
      const ponto = circleMarker([-marcador.y, marcador.x], {
        radius: 6,
        weight: 2,
        color: marcador.concluido ? '#dcfce7' : '#12202a',
        fillColor: cores.get(marcador.camada) ?? '#7dd3fc',
        fillOpacity: marcador.concluido ? 0.35 : 1,
        dashArray: marcador.concluido ? '2 2' : undefined,
        bubblingMouseEvents: false,
      }).bindTooltip(rotulo).on('click', () => aoSelecionar(marcador.identificador)).addTo(motor.camada);
      motor.pontos.set(marcador.identificador, { tipo: 'circulo', ponto });
    }
    return () => { vigente = false; };
  }, [marcadores, cores, aoSelecionar, altura, largura, cartografia, tentativa]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor || selecionado === null) return;
    const entrada = motor.pontos.get(selecionado);
    if (!entrada) return;
    if (entrada.tipo === 'icone') {
      const { ponto } = entrada;
      ponto.setZIndexOffset(1000);
      ponto.getElement()?.classList.add('icone-local-selecionado');
      motor.mapa.panInside(ponto.getLatLng(), cartografia && window.innerWidth > 850
        ? { paddingTopLeft: [32, 32], paddingBottomRight: [330, 48], animate: false } : margem);
      return () => {
        ponto.setZIndexOffset(0);
        ponto.getElement()?.classList.remove('icone-local-selecionado');
      };
    }
    const { ponto } = entrada;
    const { color: cor, weight: espessura } = ponto.options;
    ponto.setRadius(9).setStyle({ color: '#f1f5f9', weight: 3 }).bringToFront();
    motor.mapa.panInside(ponto.getLatLng(), margem);
    return () => { ponto.setRadius(6).setStyle({ color: cor, weight: espessura }); };
  }, [selecionado, marcadores, cores, altura, largura, cartografia, tentativa]);

  return (
    <div className="regiao-mapa">
      <div className="moldura-mapa">
        <div ref={area} className={`area-mapa${cartografia ? ' area-mapa-terreno' : ''}`} role="region" aria-label={`Mapa de ${titulo}`} />
        <button className="botao botao-secundario enquadrar-mapa" type="button" onClick={() => {
          const motor = instancia.current;
          motor?.mapa.fitBounds(motor.limites, margem);
          if (motor && cartografia) motor.mapa.setZoom(motor.mapa.getBoundsZoom(motor.limites, true));
        }}>{cartografia ? 'Centralizar' : 'Enquadrar região'}</button>
      </div>
      {imagem === 'carregando' && <p className="contagem" role="status">{cartografia ? 'Carregando terreno de Pomar Branco…' : 'Carregando imagem da região…'}</p>}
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
}
