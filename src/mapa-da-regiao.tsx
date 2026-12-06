import { useEffect, useRef, useState } from 'react';
import { circleMarker, control, CRS, imageOverlay, latLngBounds, layerGroup, map as criarMapa, point } from 'leaflet';
import type { CircleMarker, ImageOverlay, LatLngBounds, LayerGroup, Map as MapaLeaflet } from 'leaflet';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import { lerImagemDeMapa, type RegiaoDeMapa } from './pacotes';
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
};

type InstanciaDeMapa = {
  mapa: MapaLeaflet;
  limites: LatLngBounds;
  camada: LayerGroup;
  pontos: Map<string, CircleMarker>;
};

const margem = { padding: [12, 12] as [number, number], animate: false };

export default function MapaDaRegiao({ pacote, mapa, regiao, marcadores, cores, selecionado, aoSelecionar, imagemIncluida }: Propriedades) {
  const area = useRef<HTMLDivElement>(null);
  const instancia = useRef<InstanciaDeMapa | null>(null);
  const [tentativa, definirTentativa] = useState(0);
  const [imagem, definirImagem] = useState<'carregando' | 'pronta' | 'erro'>('carregando');
  const { altura, largura, identificador, titulo } = regiao;

  useEffect(() => {
    const elemento = area.current;
    if (!elemento) return;

    // O pacote mede y para baixo. O Leaflet ordena os eixos como [y, x] e mede y para cima.
    const limites = latLngBounds([-altura, 0], [0, largura]);
    const mapaLocal = criarMapa(elemento, {
      crs: CRS.Simple,
      preferCanvas: true,
      attributionControl: false,
      zoomControl: false,
      minZoom: -8,
      maxZoom: 4,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      zoomAnimation: false,
      maxBounds: limites.pad(0.15),
      maxBoundsViscosity: 1,
      trackResize: false,
    }).fitBounds(limites, margem);
    control.zoom({ zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(mapaLocal);
    const camada = layerGroup().addTo(mapaLocal);
    instancia.current = { mapa: mapaLocal, limites, camada, pontos: new Map() };

    const observarTamanho = new ResizeObserver(() => {
      const enquadrado = mapaLocal.getZoom() <= mapaLocal.getBoundsZoom(limites, false, point(24, 24));
      mapaLocal.invalidateSize({ animate: false });
      if (enquadrado) mapaLocal.fitBounds(limites, margem);
    });
    observarTamanho.observe(elemento);
    return () => {
      observarTamanho.disconnect();
      mapaLocal.remove();
      instancia.current = null;
    };
  }, [altura, largura]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor) return;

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
  }, [pacote, mapa, identificador, titulo, tentativa, altura, largura, imagemIncluida]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor) return;
    motor.camada.clearLayers();
    motor.pontos.clear();
    for (const marcador of marcadores) {
      const rotulo = document.createElement('span');
      rotulo.textContent = marcador.titulo;
      const ponto = circleMarker([-marcador.y, marcador.x], {
        radius: 6,
        weight: 2,
        color: marcador.concluido ? '#dcfce7' : '#12202a',
        fillColor: cores.get(marcador.camada) ?? '#7dd3fc',
        fillOpacity: marcador.concluido ? 0.35 : 1,
        dashArray: marcador.concluido ? '2 2' : undefined,
        bubblingMouseEvents: false,
      }).bindTooltip(rotulo).on('click', () => aoSelecionar(marcador.identificador)).addTo(motor.camada);
      motor.pontos.set(marcador.identificador, ponto);
    }
  }, [marcadores, cores, aoSelecionar, altura, largura]);

  useEffect(() => {
    const motor = instancia.current;
    if (!motor || selecionado === null) return;
    const ponto = motor.pontos.get(selecionado);
    if (!ponto) return;
    const { color: cor, weight: espessura } = ponto.options;
    ponto.setRadius(9).setStyle({ color: '#f1f5f9', weight: 3 }).bringToFront();
    motor.mapa.panInside(ponto.getLatLng(), margem);
    return () => { ponto.setRadius(6).setStyle({ color: cor, weight: espessura }); };
  }, [selecionado, marcadores, cores, altura, largura]);

  return (
    <div className="regiao-mapa">
      <div className="moldura-mapa">
        <div ref={area} className="area-mapa" role="region" aria-label={`Mapa de ${titulo}`} />
        <button className="botao botao-secundario enquadrar-mapa" type="button" onClick={() => {
          const motor = instancia.current;
          motor?.mapa.fitBounds(motor.limites, margem);
        }}>Enquadrar região</button>
      </div>
      {imagem === 'carregando' && <p className="contagem" role="status">Carregando imagem da região…</p>}
      {imagem === 'erro' && (
        <div className="falha-mapa">
          <p role="alert">A imagem desta região está indisponível. Os marcadores continuam acessíveis.</p>
          <button className="botao botao-secundario" type="button" onClick={() => {
            definirImagem('carregando');
            definirTentativa((atual) => atual + 1);
          }}>Tentar novamente</button>
        </div>
      )}
    </div>
  );
}
