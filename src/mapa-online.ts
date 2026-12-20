import { compararVersoes, ehIdentificador, ehObjeto, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { ehMidiaDeGuiaOficial } from './midias-dos-guias-oficiais';
import type { Mapa, MarcadorDeMapa, RegiaoDeMapa } from './pacotes';
import { usarPublicacaoOficial } from './publicacao-oficial';
import { ehTexto } from './validacao-do-guia-online';

export type VinculoDoMapaDoWitcher = { capitulo: string; passo: number; listas: string[]; itens?: string[]; rotulo?: string };
type PassoRelacionado = { capitulo: string; passo?: string };
export type PontoPublicado = MarcadorDeMapa & {
  icone?: string;
  capitulo?: string;
  passo?: string;
  passosRelacionados?: (PassoRelacionado & { passo: string })[];
  destinosNoMapa?: string[];
  zoomDeAparicao?: number;
  coordenada_original?: [number, number];
  guia?: VinculoDoMapaDoWitcher;
  expansao?: 'Hearts of Stone' | 'Blood and Wine';
  tipo_icone?: string;
};

export type LimitesDoTerreno = { sul: number; oeste: number; norte: number; leste: number };

export const camadasDaCartografiaOficial = {
  'terras-intermedias': 'overworld',
  subterraneo: 'underground',
  'capital-em-cinzas': 'ashen',
  'reino-das-sombras': 'dlc',
} as const;

type TerrenoPlanoPublicado = {
  fonte: keyof typeof camadasDaCartografiaOficial;
  visaoGeral?: boolean;
  limites: LimitesDoTerreno;
  enquadramento?: LimitesDoTerreno;
  zoomMinimo: number;
  zoomMaximo: number;
};

export type MapaPublicado = Omit<Mapa, 'regioes' | 'camadas'> & {
  credito?: string;
  regioes: (Omit<RegiaoDeMapa, 'marcadores'> & { marcadores: PontoPublicado[]; terreno?: TerrenoPlanoPublicado })[];
  camadas: (Mapa['camadas'][number] & { icone?: string })[];
};
export type MapaIncluido = { versao: string; dados: MapaPublicado };

export function passosDoPontoOficial(ponto: PontoPublicado): PassoRelacionado[] {
  if (!ponto.capitulo) return [];
  return [{ capitulo: ponto.capitulo, passo: ponto.passo }, ...(ponto.passosRelacionados ?? [])];
}

const ehNumero = (valor: unknown): valor is number => typeof valor === 'number' && Number.isFinite(valor);
const idsValidos = (valor: unknown) => Array.isArray(valor) && valor.every(ehIdentificador);
const dimensaoValida = (valor: unknown): valor is number =>
  ehNumero(valor) && Number.isSafeInteger(valor) && valor > 0;

function limitesContidos(valor: unknown, exterior: LimitesDoTerreno): valor is LimitesDoTerreno {
  if (!ehObjeto(valor)) return false;
  const { sul, oeste, norte, leste } = valor;
  return ehNumero(sul) && ehNumero(norte) && sul >= exterior.sul && sul < norte && norte <= exterior.norte
    && ehNumero(oeste) && ehNumero(leste) && oeste >= exterior.oeste && oeste < leste && leste <= exterior.leste;
}

function terrenoValido(terreno: unknown, largura: number, altura: number): terreno is TerrenoPlanoPublicado {
  if (!ehObjeto(terreno) || typeof terreno.fonte !== 'string' || !Object.hasOwn(camadasDaCartografiaOficial, terreno.fonte)
    || (terreno.visaoGeral !== undefined && typeof terreno.visaoGeral !== 'boolean')
    || !ehNumero(terreno.zoomMinimo) || !Number.isInteger(terreno.zoomMinimo) || terreno.zoomMinimo < 0
    || !dimensaoValida(terreno.zoomMaximo) || terreno.zoomMaximo > 6 || terreno.zoomMaximo < terreno.zoomMinimo) return false;
  return limitesContidos(terreno.limites, { sul: -altura, oeste: 0, norte: 0, leste: largura })
    && (terreno.enquadramento === undefined || (terreno.visaoGeral === true && limitesContidos(terreno.enquadramento, terreno.limites)));
}

function registroValido(valor: unknown): valor is Record<string, unknown> & { identificador: string } {
  return ehObjeto(valor) && ehIdentificador(valor.identificador) && ehTexto(valor.titulo);
}

function vinculoValido(valor: unknown) {
  return ehObjeto(valor) && ehIdentificador(valor.capitulo) && dimensaoValida(valor.passo)
    && idsValidos(valor.listas) && (valor.itens === undefined || idsValidos(valor.itens))
    && (valor.rotulo === undefined || ehTexto(valor.rotulo));
}

function pontoValido(valor: unknown, largura: number, altura: number, ladrilhado: boolean) {
  if (!registroValido(valor) || !ehTexto(valor.texto) || !ehIdentificador(valor.camada)
    || !ehNumero(valor.x) || !ehNumero(valor.y) || !idsValidos(valor.conquistas) || !idsValidos(valor.itens)
    || (valor.termos_busca !== undefined && typeof valor.termos_busca !== 'string')
    || (valor.spoiler !== null && (!ehObjeto(valor.spoiler)
      || !ehIdentificador(valor.spoiler.revelar_na_etapa) || !ehTexto(valor.spoiler.texto)))) return false;

  if (ladrilhado) {
    const { coordenada_original, expansao, guia, tipo_icone } = valor;
    return Array.isArray(coordenada_original) && coordenada_original.length === 2 && coordenada_original.every(ehNumero)
      && ehIdentificador(tipo_icone) && (guia === undefined || vinculoValido(guia))
      && (expansao === undefined || expansao === 'Hearts of Stone' || expansao === 'Blood and Wine');
  }
  return valor.x >= 0 && valor.x <= largura && valor.y >= 0 && valor.y <= altura
    && (valor.icone === undefined || ehMidiaDeGuiaOficial(valor.icone))
    && (valor.capitulo === undefined || ehIdentificador(valor.capitulo))
    && (valor.passo === undefined || (ehIdentificador(valor.capitulo) && ehIdentificador(valor.passo)))
    && (valor.destinosNoMapa === undefined || idsValidos(valor.destinosNoMapa))
    && (valor.zoomDeAparicao === undefined || (ehNumero(valor.zoomDeAparicao)
      && valor.zoomDeAparicao >= 0 && valor.zoomDeAparicao <= 7))
    && (valor.passosRelacionados === undefined || (ehIdentificador(valor.capitulo) && Array.isArray(valor.passosRelacionados)
      && valor.passosRelacionados.every((vinculo) => ehObjeto(vinculo)
        && ehIdentificador(vinculo.capitulo) && ehIdentificador(vinculo.passo))));
}

export function lerMapaCompleto({ mapa }: Record<string, unknown>, ladrilhado = false): MapaPublicado | undefined {
  if (!registroValido(mapa) || !Array.isArray(mapa.camadas) || !mapa.camadas.length
    || !Array.isArray(mapa.regioes) || !mapa.regioes.length
    || (mapa.credito !== undefined && !ehTexto(mapa.credito))) return;

  const camadas = new Set<string>();
  const regioes = new Set<string>();
  const pontos = new Set<string>();
  for (const camada of mapa.camadas) {
    if (!registroValido(camada) || camadas.has(camada.identificador)
      || (camada.icone !== undefined && !ehMidiaDeGuiaOficial(camada.icone))) return;
    camadas.add(camada.identificador);
  }
  for (const regiao of mapa.regioes) {
    if (!registroValido(regiao) || regioes.has(regiao.identificador)
      || !dimensaoValida(regiao.largura) || !dimensaoValida(regiao.altura) || !Array.isArray(regiao.marcadores)) return;
    const temTerrenoPlano = regiao.terreno !== undefined;
    if (temTerrenoPlano && (ladrilhado || !terrenoValido(regiao.terreno, regiao.largura, regiao.altura))) return;
    if (ladrilhado || temTerrenoPlano ? regiao.imagem !== '' : !ehMidiaDeGuiaOficial(regiao.imagem)) return;
    regioes.add(regiao.identificador);
    for (const ponto of regiao.marcadores) {
      if (!pontoValido(ponto, regiao.largura, regiao.altura, ladrilhado)
        || pontos.has(ponto.identificador) || !camadas.has(ponto.camada)) return;
      pontos.add(ponto.identificador);
    }
  }
  if (!ladrilhado && mapa.regioes.some(({ marcadores }) => (marcadores as PontoPublicado[]).some((ponto) =>
    ponto.destinosNoMapa?.some((destino) => destino === ponto.identificador || !pontos.has(destino))))) return;
  return mapa as MapaPublicado;
}

const lerMapaComImagem = (valor: Record<string, unknown>) => lerMapaCompleto(valor);

export function usarMapaOficial(id: string, entrada: EntradaDeGuiaOnline['mapa'],
  ler: (valor: Record<string, unknown>) => MapaPublicado | undefined = lerMapaComImagem, incluido?: MapaIncluido) {
  const atualizacao = entrada?.formato === 2 && (!incluido || compararVersoes(entrada.versao, incluido.versao) > 0)
    ? entrada : undefined;
  const publicacao = usarPublicacaoOficial({
    tipo: 'mapa', id, esquema: 2, entrada: atualizacao, ler,
    versaoMinima: incluido?.versao, conteudoIncluido: incluido?.dados,
  });
  return { ...publicacao, dados: publicacao.dados ?? incluido?.dados };
}
