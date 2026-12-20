import dados from '../conteudo/mapa-pomar-branco.json' with { type: 'json' };
import dadosDeVelen from '../conteudo/mapa-velen-novigrad.json' with { type: 'json' };
import dadosDeSkellige from '../conteudo/mapa-skellige.json' with { type: 'json' };
import dadosDeKaerMorhen from '../conteudo/mapa-kaer-morhen.json' with { type: 'json' };
import dadosDeToussaint from '../conteudo/mapa-toussaint.json' with { type: 'json' };
import terrenoExpandido from '../conteudo/cartografia-velen-expandida.json' with { type: 'json' };
import terrenoDeKaerMorhen from '../conteudo/cartografia-kaer-morhen.json' with { type: 'json' };
import terrenoDeToussaint from '../conteudo/cartografia-toussaint.json' with { type: 'json' };
import type { LimitesDoTerreno, MapaPublicado } from './mapa-online';

export type IconeDoMapa = { endereco: string; largura: number; altura: number };
export type CartografiaDoMapa = {
  projecao?: 'mercator' | 'plana';
  numeracao?: 'tms' | 'xyz';
  arquivosPng?: ReadonlySet<string>;
  tiles: string;
  credito?: string;
  visaoGeral?: boolean;
  enquadramento?: LimitesDoTerreno;
  limiteSul: number;
  limiteOeste: number;
  limiteNorte: number;
  limiteLeste: number;
  zoomMinimo: number;
  zoomMaximo: number;
  zoomMaximoDeVisualizacao?: number;
  zoomDosMarcadores?: ReadonlyMap<string, number>;
  coordenadas: ReadonlyMap<string, readonly [number, number]>;
  icones: ReadonlyMap<string, IconeDoMapa>;
};

export const revisaoDasImagensDoMapa = 'df7fa74609df7587afc324e569d2574cf5b4f1ec';
const raizDosIcones = `https://raw.githubusercontent.com/witcher3map/witcher3map/${dados.fonte.revisao}/assets/images/icons/`;
const tamanhos: Readonly<Record<string, readonly [string, number, number]>> = {
  abandoned: ['abandoned', 30, 30], armourer: ['armourer', 24, 34], armourerstable: ['armourerstable', 30, 27],
  alchemy: ['alchemy', 20, 28], barber: ['barber', 30, 30], brothel: ['brothel', 28, 26],
  banditcamp: ['banditcamp', 29, 30], blacksmith: ['blacksmith', 27, 30], entrance: ['entrance', 28, 27],
  grindstone: ['grindstone', 30, 26], guarded: ['guarded', 23, 34], gwent: ['gwent', 24, 30],
  herbalist: ['herbalist', 25, 28], hidden: ['hidden', 23, 34], innkeep: ['tavern', 26, 30],
  monsternest: ['monsternest', 23, 30], notice: ['notice', 23, 28], pop: ['pop', 27, 30],
  poi: ['poi', 28, 28], shopkeeper: ['merchant', 21, 30], signpost: ['fasttravel', 27, 34],
  smugglers: ['smugglers', 28, 30], spoils: ['spoils', 25, 28],
  harbor: ['harbor', 27, 30], monsterden: ['monsterden', 30, 27], pid: ['pid', 24, 34],
  contract: ['tempcontract', 18, 29], sidequest: ['sidequests', 10, 30], gwentquest: ['gwent', 24, 30],
  boat: ['boat', 30, 28], treasure: ['hidden', 23, 34], treasurehunt: ['hidden', 23, 34],
};

// As coordenadas originais evitam arredondamentos e preservam os IDs de progresso já publicados.
const pontos = dados.regioes[0].marcadores;
export const cartografiaDePomarBranco: CartografiaDoMapa = {
  tiles: `https://raw.githubusercontent.com/witcher3map/witcher3map-maps/${revisaoDasImagensDoMapa}/white_orchard/{z}/{x}/{y}.png`,
  limiteSul: -85, limiteOeste: -180, limiteNorte: 0, limiteLeste: 45,
  zoomMinimo: 2, zoomMaximo: 5,
  coordenadas: new Map(pontos.map((ponto) => [ponto.identificador, ponto.coordenada_original as [number, number]])),
  icones: new Map(pontos.map((ponto) => {
    const tipo = ponto.referencia_original.split('[')[0];
    const [arquivo, largura, altura] = ponto.camada === 'missoes' ? ['sidequests', 10, 30] : tamanhos[tipo];
    return [ponto.identificador, { endereco: `${raizDosIcones}${arquivo}.png`, largura, altura }];
  })),
};

const pontosDeVelen = dadosDeVelen.regioes[0].marcadores;
export const cartografiaDeVelenNovigrad: CartografiaDoMapa = {
  projecao: 'plana', numeracao: 'xyz',
  tiles: `https://raw.githubusercontent.com/msinger/witcher3map/${terrenoExpandido.fonte.revisao}/files/maps/velen/{z}/{x}/{y}.jpg`,
  arquivosPng: new Set(terrenoExpandido.arquivos_png),
  limiteSul: terrenoExpandido.limites.sul, limiteOeste: terrenoExpandido.limites.oeste,
  limiteNorte: terrenoExpandido.limites.norte, limiteLeste: terrenoExpandido.limites.leste,
  zoomMinimo: terrenoExpandido.zoom_nativo_minimo, zoomMaximo: terrenoExpandido.zoom_nativo_maximo, zoomMaximoDeVisualizacao: 6,
  coordenadas: new Map(pontosDeVelen.map((ponto) => [ponto.identificador, ponto.coordenada_original as [number, number]])),
  icones: new Map(pontosDeVelen.map((ponto) => {
    const tipo = 'tipo_icone' in ponto ? ponto.tipo_icone as string : ponto.referencia_original.split('[')[0];
    const [arquivo, largura, altura] = tamanhos[tipo];
    return [ponto.identificador, { endereco: `${raizDosIcones}${arquivo}.png`, largura, altura }];
  })),
};

const pontosDeSkellige = dadosDeSkellige.regioes[0].marcadores;
export const cartografiaDeSkellige: CartografiaDoMapa = {
  projecao: 'plana', numeracao: 'xyz',
  tiles: `https://raw.githubusercontent.com/msinger/witcher3map/${dadosDeSkellige.fonte.revisao}/files/maps/skellige/{z}/{x}/{y}.jpg`,
  limiteSul: 0, limiteOeste: 0, limiteNorte: 256, limiteLeste: 256,
  zoomMinimo: 2, zoomMaximo: 6, zoomMaximoDeVisualizacao: 6,
  coordenadas: new Map(pontosDeSkellige.map((ponto) => [ponto.identificador, ponto.coordenada_original as [number, number]])),
  icones: new Map(pontosDeSkellige.map((ponto) => {
    const [arquivo, largura, altura] = tamanhos[ponto.tipo_icone];
    return [ponto.identificador, { endereco: `${raizDosIcones}${arquivo}.png`, largura, altura }];
  })),
};

const pontosDeKaerMorhen = dadosDeKaerMorhen.regioes[0].marcadores;
export const cartografiaDeKaerMorhen: CartografiaDoMapa = {
  projecao: 'plana', numeracao: 'xyz',
  tiles: `https://raw.githubusercontent.com/msinger/witcher3map/${terrenoDeKaerMorhen.fonte.revisao}/files/maps/kaer_morhen/{z}/{x}/{y}.jpg`,
  arquivosPng: new Set(terrenoDeKaerMorhen.arquivos_png),
  limiteSul: terrenoDeKaerMorhen.limites.sul, limiteOeste: terrenoDeKaerMorhen.limites.oeste,
  limiteNorte: terrenoDeKaerMorhen.limites.norte, limiteLeste: terrenoDeKaerMorhen.limites.leste,
  zoomMinimo: terrenoDeKaerMorhen.zoom_nativo_minimo, zoomMaximo: terrenoDeKaerMorhen.zoom_nativo_maximo, zoomMaximoDeVisualizacao: 6,
  coordenadas: new Map(pontosDeKaerMorhen.map((ponto) => [ponto.identificador, ponto.coordenada_original as [number, number]])),
  icones: new Map(pontosDeKaerMorhen.map((ponto) => {
    const [arquivo, largura, altura] = tamanhos[ponto.tipo_icone];
    return [ponto.identificador, { endereco: `${raizDosIcones}${arquivo}.png`, largura, altura }];
  })),
};

const pontosDeToussaint = dadosDeToussaint.regioes[0].marcadores;
export const cartografiaDeToussaint: CartografiaDoMapa = {
  projecao: 'plana', numeracao: 'xyz',
  tiles: `https://raw.githubusercontent.com/msinger/witcher3map/${terrenoDeToussaint.fonte.revisao}/files/maps/toussaint/{z}/{x}/{y}.jpg`,
  arquivosPng: new Set(terrenoDeToussaint.arquivos_png),
  limiteSul: terrenoDeToussaint.limites.sul, limiteOeste: terrenoDeToussaint.limites.oeste,
  limiteNorte: terrenoDeToussaint.limites.norte, limiteLeste: terrenoDeToussaint.limites.leste,
  zoomMinimo: terrenoDeToussaint.zoom_nativo_minimo, zoomMaximo: terrenoDeToussaint.zoom_nativo_maximo, zoomMaximoDeVisualizacao: 6,
  coordenadas: new Map(pontosDeToussaint.map((ponto) => [ponto.identificador, ponto.coordenada_original as [number, number]])),
  icones: new Map(pontosDeToussaint.map((ponto) => {
    const [arquivo, largura, altura] = tamanhos[ponto.tipo_icone];
    return [ponto.identificador, { endereco: `${raizDosIcones}${arquivo}.png`, largura, altura }];
  })),
};

export const cartografiasDoWitcher: ReadonlyMap<string, CartografiaDoMapa> = new Map([
  ['pomar-branco', cartografiaDePomarBranco],
  ['velen-novigrad', cartografiaDeVelenNovigrad],
  ['skellige', cartografiaDeSkellige],
  ['kaer-morhen', cartografiaDeKaerMorhen],
  ['toussaint', cartografiaDeToussaint],
]);

export function cartografiasDoMapaPublicado(mapa: MapaPublicado): ReadonlyMap<string, CartografiaDoMapa> {
  return new Map<string, CartografiaDoMapa>(mapa.regioes.map(({ identificador, marcadores }) => {
    const terreno = cartografiasDoWitcher.get(identificador)!;
    const coordenadas = new Map<string, readonly [number, number]>();
    const icones = new Map<string, IconeDoMapa>();
    for (const ponto of marcadores) {
      if (ponto.coordenada_original) coordenadas.set(ponto.identificador, ponto.coordenada_original);
      const medidas = ponto.tipo_icone && Object.hasOwn(tamanhos, ponto.tipo_icone) ? tamanhos[ponto.tipo_icone] : undefined;
      if (medidas) {
        const [arquivo, largura, altura] = medidas;
        icones.set(ponto.identificador, { endereco: `${raizDosIcones}${arquivo}.png`, largura, altura });
      }
    }
    return [identificador, { ...terreno, coordenadas, icones }];
  }));
}

export function iconeDoPontoDoWitcher(identificador: string) {
  for (const cartografia of cartografiasDoWitcher.values()) {
    const icone = cartografia.icones.get(identificador);
    if (icone) return icone;
  }
}

// Coordenada de imagem no nível 4: o equador é o topo da região, não o topo do mundo Mercator.
export function posicaoDoPontoNoTerreno(latitude: number, longitude: number, zoom: number) {
  const escala = 256 * 2 ** zoom;
  const seno = Math.sin(latitude * Math.PI / 180);
  return {
    x: (longitude + 180) / 360 * escala,
    y: (0.5 - Math.log((1 + seno) / (1 - seno)) / (4 * Math.PI)) * escala,
  };
}

export function tileTmsDoPonto(latitude: number, longitude: number, zoom: number) {
  const posicao = posicaoDoPontoNoTerreno(latitude, longitude, zoom);
  return { x: Math.floor(posicao.x / 256), y: 2 ** zoom - 1 - Math.floor(posicao.y / 256) };
}

export function zoomMinimoDoTerreno(paraCaber: number, paraPreencher: number, maximo: number) {
  // Permite uma visão mais ampla sem reduzir a região a uma miniatura em telas largas.
  return Math.min(maximo, Math.ceil(Math.max(paraCaber, paraPreencher - 0.75) * 4) / 4);
}
