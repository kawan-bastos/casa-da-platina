import type { DadosDaFichaOficial } from './formato-do-guia-oficial';

export function chaveDaEdicaoDoGuiaOficial(id: string) {
  return `casa-da-platina:guia-oficial:${id}:edicao`;
}

export function lerEdicaoDoGuiaOficial(id: string) {
  try { return localStorage.getItem(chaveDaEdicaoDoGuiaOficial(id)); } catch { return null; }
}

export function edicaoDoGuiaOficial(dados: DadosDaFichaOficial, escolha: string | null) {
  return dados.edicoes.find((edicao) => edicao.id === escolha) ?? dados.edicoes[0];
}

export function listasDaEdicaoOficial(dados: DadosDaFichaOficial, edicao: string) {
  return dados.listas.filter((lista) => !lista.edicoes || lista.edicoes.includes(edicao));
}

export function identificadorDoProgressoDoGuiaOficial(id: string, edicao: string) {
  return `guia-oficial-${id.length}-${id}-${edicao}`;
}
