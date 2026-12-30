import { ehMidiaDeGuiaOficial } from '../midias-dos-guias-oficiais.ts';
import { ehIdentificador, ehObjeto, ehTexto } from '../validacao-do-guia-online.ts';
import { problema, type ResultadoDoContrato } from './diagnosticos.ts';

export type Spoiler = { revelar_na_etapa: string; texto: string };

export type CamadaDeMapa = { identificador: string; titulo: string };

export type MarcadorDeMapa = {
  identificador: string;
  titulo: string;
  texto: string;
  termos_busca?: string;
  camada: string;
  x: number;
  y: number;
  conquistas: string[];
  itens: string[];
  spoiler: Spoiler | null;
};

export type RegiaoDeMapa = {
  identificador: string;
  titulo: string;
  imagem: string;
  largura: number;
  altura: number;
  marcadores: MarcadorDeMapa[];
};

export type Mapa = {
  identificador: string;
  titulo: string;
  camadas: CamadaDeMapa[];
  regioes: RegiaoDeMapa[];
};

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

function pontoValido(valor: unknown, largura: number, altura: number, ladrilhado: boolean, midia: (valor: unknown) => boolean) {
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
    && (valor.icone === undefined || midia(valor.icone))
    && (valor.capitulo === undefined || ehIdentificador(valor.capitulo))
    && (valor.passo === undefined || (ehIdentificador(valor.capitulo) && ehIdentificador(valor.passo)))
    && (valor.destinosNoMapa === undefined || idsValidos(valor.destinosNoMapa))
    && (valor.zoomDeAparicao === undefined || (ehNumero(valor.zoomDeAparicao)
      && valor.zoomDeAparicao >= 0 && valor.zoomDeAparicao <= 7))
    && (valor.passosRelacionados === undefined || (ehIdentificador(valor.capitulo) && Array.isArray(valor.passosRelacionados)
      && valor.passosRelacionados.every((vinculo) => ehObjeto(vinculo)
        && ehIdentificador(vinculo.capitulo) && ehIdentificador(vinculo.passo))));
}

export function validarMapaOficial(valor: unknown, ladrilhado = false): ResultadoDoContrato<MapaPublicado> {
  return validarMapa(valor, ladrilhado, ehMidiaDeGuiaOficial);
}

export function validarMapaDeRascunho(valor: unknown, midia: (valor: unknown) => boolean): ResultadoDoContrato<MapaPublicado> {
  return validarMapa(valor, false, midia);
}

function validarMapa(valor: unknown, ladrilhado: boolean, midia: (valor: unknown) => boolean): ResultadoDoContrato<MapaPublicado> {
  const mapa = ehObjeto(valor) ? valor.mapa : undefined;
  if (!registroValido(mapa) || !Array.isArray(mapa.camadas) || !mapa.camadas.length
    || !Array.isArray(mapa.regioes) || !mapa.regioes.length
    || (mapa.credito !== undefined && !ehTexto(mapa.credito))) {
    return { valido: false, problema: problema('/mapa', 'campo_invalido', 'Informe o mapa, suas camadas e regiões.') };
  }

  const camadas = new Set<string>();
  const regioes = new Set<string>();
  const pontos = new Set<string>();
  for (const [indice, camada] of mapa.camadas.entries()) {
    const caminho = '/mapa/camadas/' + indice;
    if (!registroValido(camada) || (camada.icone !== undefined && !midia(camada.icone))) {
      return { valido: false, problema: problema(caminho, 'campo_invalido', 'Camada ou ícone inválido.') };
    }
    if (camadas.has(camada.identificador)) {
      return { valido: false, problema: problema(caminho, 'id_duplicado', 'Camada repetida: ' + camada.identificador) };
    }
    camadas.add(camada.identificador);
  }
  for (const [indice, regiao] of mapa.regioes.entries()) {
    const caminho = '/mapa/regioes/' + indice;
    if (!registroValido(regiao) || !dimensaoValida(regiao.largura) || !dimensaoValida(regiao.altura) || !Array.isArray(regiao.marcadores)) {
      return { valido: false, problema: problema(caminho, 'campo_invalido', 'Informe a região, suas dimensões e seus marcadores.') };
    }
    if (regioes.has(regiao.identificador)) {
      return { valido: false, problema: problema(caminho, 'id_duplicado', 'Região repetida: ' + regiao.identificador) };
    }
    const temTerrenoPlano = regiao.terreno !== undefined;
    if (temTerrenoPlano && (ladrilhado || !terrenoValido(regiao.terreno, regiao.largura, regiao.altura))) {
      return { valido: false, problema: problema(caminho + '/terreno', 'campo_invalido', 'Terreno, limites ou faixa de zoom inválidos.') };
    }
    if (ladrilhado || temTerrenoPlano ? regiao.imagem !== '' : !midia(regiao.imagem)) {
      return { valido: false, problema: problema(caminho + '/imagem', 'campo_invalido', 'Imagem incompatível com o tipo de região.') };
    }
    regioes.add(regiao.identificador);
    for (const [posicao, ponto] of regiao.marcadores.entries()) {
      const alvo = caminho + '/marcadores/' + posicao;
      if (!pontoValido(ponto, regiao.largura, regiao.altura, ladrilhado, midia)) {
        return { valido: false, problema: problema(alvo, 'campo_invalido', 'Marcador, coordenadas ou vínculos fora do formato.') };
      }
      if (pontos.has(ponto.identificador)) {
        return { valido: false, problema: problema(alvo, 'id_duplicado', 'Marcador repetido: ' + ponto.identificador) };
      }
      if (!camadas.has(ponto.camada)) {
        return { valido: false, problema: problema(alvo + '/camada', 'referencia_invalida', 'Camada inexistente: ' + ponto.camada) };
      }
      pontos.add(ponto.identificador);
    }
  }
  const dados = mapa as MapaPublicado;
  if (!ladrilhado) {
    for (const [regiao, { marcadores }] of dados.regioes.entries()) {
      for (const [indice, ponto] of marcadores.entries()) {
        const destino = ponto.destinosNoMapa?.find((id) => id === ponto.identificador || !pontos.has(id));
        if (destino) return { valido: false, problema: problema(
          '/mapa/regioes/' + regiao + '/marcadores/' + indice + '/destinosNoMapa', 'referencia_invalida', 'Destino inválido: ' + destino,
        ) };
      }
    }
  }
  return { valido: true, dados };
}

export function lerMapaCompleto(valor: Record<string, unknown>, ladrilhado = false): MapaPublicado | undefined {
  const resultado = validarMapaOficial(valor, ladrilhado);
  if (resultado.valido) return resultado.dados;
}
