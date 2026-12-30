import { ehMidiaDeGuiaOficial } from '../midias-dos-guias-oficiais.ts';
import { ehIdentificador, ehObjeto, ehTexto, ehVersao } from '../validacao-do-guia-online.ts';

export type Estimativa = { minimo: number; maximo?: number };

export type ResumoDeGuiaOnline = {
  id: string;
  versao: string;
  titulo: string;
  plataformas: string[];
  estimativas: { dificuldade: Estimativa; tempo: Estimativa };
  semPerdiveis: boolean;
};

export type EntradaDeGuiaOnline = ResumoDeGuiaOnline & {
  mapa?: { versao: string; formato: 1 | 2 };
  ficha?: {
    formato: 1; imagem?: string; arte?: string; resumo: string; colecao?: (typeof colecoesOficiais)[number];
    destaque?: true;
    fonteDaDificuldade?: { nome: string; url: string };
    plataformasDeBusca?: string[];
  };
};

export const colecoesOficiais = ['remakes', 'novos', 'atualizados', 'descobrir'] as const;

export function ehEstimativa(valor: unknown, maximo: number): valor is Estimativa {
  return ehObjeto(valor) && typeof valor.minimo === 'number' && valor.minimo > 0 && valor.minimo <= maximo
    && (valor.maximo === undefined || (typeof valor.maximo === 'number' && valor.maximo >= valor.minimo && valor.maximo <= maximo));
}

function lerResumoDaFicha(valor: unknown): EntradaDeGuiaOnline['ficha'] {
  if (!ehObjeto(valor) || valor.formato !== 1 || typeof valor.resumo !== 'string' || !valor.resumo.trim()) return;
  return {
    formato: 1, resumo: valor.resumo, imagem: ehMidiaDeGuiaOficial(valor.imagem) ? valor.imagem : undefined,
    arte: ehMidiaDeGuiaOficial(valor.arte) ? valor.arte : undefined,
    colecao: colecoesOficiais.find((colecao) => colecao === valor.colecao), destaque: valor.destaque === true ? true : undefined,
    fonteDaDificuldade: lerFonteDaDificuldade(valor.fonteDaDificuldade),
    plataformasDeBusca: Array.isArray(valor.plataformasDeBusca) && valor.plataformasDeBusca.every((nome) =>
      typeof nome === 'string' && nome.trim()) ? valor.plataformasDeBusca : undefined,
  };
}

function lerFonteDaDificuldade(valor: unknown) {
  if (!ehObjeto(valor) || typeof valor.nome !== 'string' || !valor.nome.trim() || typeof valor.url !== 'string') return;
  try {
    const url = new URL(valor.url);
    if (url.protocol === 'https:' && url.hostname.includes('.') && !url.username && !url.password && !url.port) {
      return { nome: valor.nome, url: url.href };
    }
  } catch { /* Estimativas antigas podem não ter uma fonte cadastrada. */ }
}
export function lerEntradaDoCatalogo(item: unknown): EntradaDeGuiaOnline | undefined {
  if (!ehObjeto(item) || !ehIdentificador(item.id) || !ehVersao(item.versao)
    || !ehTexto(item.titulo) || !Array.isArray(item.plataformas)
    || !item.plataformas.length || !item.plataformas.every(ehTexto)
    || typeof item.semPerdiveis !== 'boolean' || !ehObjeto(item.estimativas)
    || !ehEstimativa(item.estimativas.dificuldade, 10) || !ehEstimativa(item.estimativas.tempo, 10_000)) return;
  return {
    id: item.id, versao: item.versao, titulo: item.titulo, plataformas: item.plataformas,
    estimativas: { dificuldade: item.estimativas.dificuldade, tempo: item.estimativas.tempo },
    semPerdiveis: item.semPerdiveis,
    ficha: lerResumoDaFicha(item.ficha),
    mapa: ehObjeto(item.mapa) && ehVersao(item.mapa.versao)
      && (item.mapa.formato === undefined || item.mapa.formato === 1 || item.mapa.formato === 2)
      ? { versao: item.mapa.versao, formato: item.mapa.formato ?? 1 } : undefined,
  };
}
