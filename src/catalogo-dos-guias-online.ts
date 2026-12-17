import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useState } from 'react';
import type { Estimativa } from './comparacoes-de-platina';
import { ehMidiaDeGuiaOficial } from './midias-dos-guias-oficiais';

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
    destaque?: true; idIgdb?: number; plataformasIgdb?: number[];
  };
};

const colecoesOficiais = ['remakes', 'novos', 'atualizados', 'descobrir'] as const;
const chaveDoCatalogo = 'casa-da-platina:catalogo-dos-guias:1';
let consulta: Promise<EntradaDeGuiaOnline[]> | undefined;

export function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function ehIdentificador(valor: unknown): valor is string {
  return typeof valor === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor) && valor.length <= 100;
}

export function ehVersao(valor: unknown): valor is string {
  return typeof valor === 'string' && /^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(valor);
}

export function compararVersoes(a: string, b: string) {
  const partes = b.split('.').map(Number);
  return a.split('.').map((parte, indice) => Number(parte) - partes[indice]).find((dif) => dif !== 0) ?? 0;
}

export function lerCache(chave: string): unknown {
  try { return JSON.parse(localStorage.getItem(chave) ?? 'null'); } catch { return null; }
}

export function guardarCache(chave: string, valor: unknown) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* O conteúdo continua disponível nesta sessão. */ }
}

function ehEstimativa(valor: unknown, maximo: number): valor is Estimativa {
  return ehObjeto(valor) && typeof valor.minimo === 'number' && valor.minimo > 0 && valor.minimo <= maximo
    && (valor.maximo === undefined || (typeof valor.maximo === 'number' && valor.maximo >= valor.minimo && valor.maximo <= maximo));
}

function lerResumoDaFicha(valor: unknown): EntradaDeGuiaOnline['ficha'] {
  if (!ehObjeto(valor) || valor.formato !== 1 || typeof valor.resumo !== 'string' || !valor.resumo.trim()) return;
  return {
    formato: 1, resumo: valor.resumo, imagem: ehMidiaDeGuiaOficial(valor.imagem) ? valor.imagem : undefined,
    arte: ehMidiaDeGuiaOficial(valor.arte) ? valor.arte : undefined,
    colecao: colecoesOficiais.find((colecao) => colecao === valor.colecao), destaque: valor.destaque === true ? true : undefined,
    idIgdb: ehIdIgdb(valor.idIgdb) ? valor.idIgdb : undefined,
    plataformasIgdb: Array.isArray(valor.plataformasIgdb) ? valor.plataformasIgdb.filter(ehIdIgdb) : undefined,
  };
}

function ehIdIgdb(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor > 0;
}

function lerCatalogo(valor: unknown): EntradaDeGuiaOnline[] {
  if (!ehObjeto(valor) || valor.versao_esquema !== 1 || !Array.isArray(valor.guias)) return [];
  const entradas = new Map<string, EntradaDeGuiaOnline>();
  for (const item of valor.guias) {
    if (!ehObjeto(item) || !ehIdentificador(item.id) || !ehVersao(item.versao)
      || typeof item.titulo !== 'string' || !item.titulo.trim() || !Array.isArray(item.plataformas)
      || !item.plataformas.length || !item.plataformas.every((nome) => typeof nome === 'string' && nome.trim())
      || typeof item.semPerdiveis !== 'boolean' || !ehObjeto(item.estimativas)
      || !ehEstimativa(item.estimativas.dificuldade, 10) || !ehEstimativa(item.estimativas.tempo, 10_000)) continue;
    entradas.set(item.id, {
      id: item.id, versao: item.versao, titulo: item.titulo, plataformas: item.plataformas,
      estimativas: { dificuldade: item.estimativas.dificuldade, tempo: item.estimativas.tempo },
      semPerdiveis: item.semPerdiveis,
      ficha: lerResumoDaFicha(item.ficha),
      mapa: ehObjeto(item.mapa) && ehVersao(item.mapa.versao)
        && (item.mapa.formato === undefined || item.mapa.formato === 1 || item.mapa.formato === 2)
        ? { versao: item.mapa.versao, formato: item.mapa.formato ?? 1 } : undefined,
    });
  }
  return [...entradas.values()];
}

export function consultarCatalogo() {
  consulta ??= invoke<unknown>('baixar_catalogo_dos_guias')
    .then((valor) => {
      if (!ehObjeto(valor) || valor.versao_esquema !== 1 || !Array.isArray(valor.guias)) {
        throw new Error('Formato de catálogo incompatível.');
      }
      const guias = lerCatalogo(valor);
      guardarCache(chaveDoCatalogo, { versao_esquema: 1, guias });
      return guias;
    })
    .finally(() => { consulta = undefined; });
  return consulta;
}

export function usarEstadoDoCatalogoDeGuias() {
  const [catalogo, definirCatalogo] = useState(() => lerCatalogo(lerCache(chaveDoCatalogo)));
  const [estado, definirEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando');
  const [tentativa, definirTentativa] = useState(0);
  useEffect(() => {
    if (!isTauri()) {
      definirEstado('erro');
      return;
    }
    let vigente = true;
    function atualizar() {
      void consultarCatalogo().then((guias) => {
        if (vigente) {
          definirCatalogo(guias);
          definirEstado('pronto');
        }
      }).catch(() => { if (vigente) definirEstado('erro'); });
    }
    atualizar();
    window.addEventListener('online', atualizar);
    return () => {
      vigente = false;
      window.removeEventListener('online', atualizar);
    };
  }, [tentativa]);
  function recarregar() {
    definirEstado('carregando');
    definirTentativa((valor) => valor + 1);
  }
  return { catalogo, estado, recarregar };
}

export function usarCatalogoDeGuiasOnline() {
  return usarEstadoDoCatalogoDeGuias().catalogo;
}

export function encontrarEntradaDeGuiaOnline(catalogo: EntradaDeGuiaOnline[], incluida: EntradaDeGuiaOnline) {
  const entrada = catalogo.find(({ id }) => id === incluida.id);
  return entrada && compararVersoes(entrada.versao, incluida.versao) >= 0 ? entrada : undefined;
}
