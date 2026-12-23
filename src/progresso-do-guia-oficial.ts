import type { DadosDaFichaOficial, EdicaoDaFicha } from './formato-do-guia-oficial';
import { conquistaDesbloqueadaNaSteam, type DesbloqueiosSteam } from './vinculos-com-a-steam.ts';

export const idDoGuiaDeAShortHike = 'a-short-hike';

export function conquistasDaEdicaoOficial(dados: DadosDaFichaOficial, edicao: string) {
  return dados.conquistas.filter((meta) => !meta.edicoes || meta.edicoes.includes(edicao));
}

export function conquistasSteamDaFichaOficial(steam: EdicaoDaFicha['steam'], estado?: {
  desbloqueios: DesbloqueiosSteam | null; definicoes: readonly { identificador: string }[];
}) {
  if (!steam || !estado?.desbloqueios) return;
  const conhecidas = new Set(estado.definicoes.map(({ identificador }) => identificador));
  const vinculos = Object.entries(steam.conquistas);
  if (vinculos.some(([, chave]) => !conhecidas.has(chave))) return;
  return new Set(vinculos.flatMap(([id, chave]) => conquistaDesbloqueadaNaSteam(estado.desbloqueios, chave) ? [id] : []));
}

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
