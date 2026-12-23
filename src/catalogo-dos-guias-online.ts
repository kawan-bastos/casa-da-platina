import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useState } from 'react';
import catalogoIncluido from '../conteudo/catalogo-dos-guias.json' with { type: 'json' };
import { lerEntradaDoCatalogo, type EntradaDeGuiaOnline } from './contrato-dos-guias/catalogo';
import { compararVersoes, ehObjeto } from './validacao-do-guia-online';

export type { EntradaDeGuiaOnline, ResumoDeGuiaOnline } from './contrato-dos-guias/catalogo';
export { compararVersoes, ehIdentificador, ehObjeto, ehVersao } from './validacao-do-guia-online';

const chaveDoCatalogo = 'casa-da-platina:catalogo-dos-guias:1';
let consulta: Promise<EntradaDeGuiaOnline[]> | undefined;

export function lerCache(chave: string): unknown {
  try { return JSON.parse(localStorage.getItem(chave) ?? 'null'); } catch { return null; }
}

export function guardarCache(chave: string, valor: unknown) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* O conteúdo continua disponível nesta sessão. */ }
}

function lerCatalogo(valor: unknown): EntradaDeGuiaOnline[] {
  if (!ehObjeto(valor) || valor.versao_esquema !== 1 || !Array.isArray(valor.guias)) return [];
  const entradas = new Map<string, EntradaDeGuiaOnline>();
  for (const item of valor.guias) {
    const entrada = lerEntradaDoCatalogo(item);
    if (entrada) entradas.set(entrada.id, entrada);
  }
  return [...entradas.values()];
}

const fichasIncluidas = lerCatalogo(catalogoIncluido).filter(({ ficha }) => ficha);

function completarCatalogo(guias: EntradaDeGuiaOnline[]) {
  const comMapasIncluidos = guias.map((guia) => {
    const mapa = fichasIncluidas.find(({ id }) => id === guia.id)?.mapa;
    return mapa && !guia.mapa ? { ...guia, mapa } : guia;
  });
  return [...comMapasIncluidos, ...fichasIncluidas.filter(({ id }) => !guias.some((guia) => guia.id === id))];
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
  const [catalogo, definirCatalogo] = useState(() => {
    const guardado = lerCache(chaveDoCatalogo);
    return guardado ? completarCatalogo(lerCatalogo(guardado)) : fichasIncluidas;
  });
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
          definirCatalogo(completarCatalogo(guias));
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
