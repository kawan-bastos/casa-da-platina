import type { ConquistaDaFicha, DadosDaFichaOficial } from './formato-do-guia-oficial';
import { conquistaDesbloqueadaNaSteam, type DesbloqueiosSteam } from './vinculos-com-a-steam';

export const idSteamDoAShortHike = 1055540;
export const idDoGuiaDeAShortHike = 'a-short-hike';
export const edicaoSteamDoAShortHike = 'steam-pc';

const conquistasSteamDoAShortHike: Readonly<Partial<Record<string, string>>> = {
  'feather-finder': 'TenFeathers',
  'hawk-peak': 'ReachedSummit',
  'feathers-forever': 'AllFeathers',
  'the-fish-are-biting-today': 'AllFish',
  'green-thumb': 'AllPlants',
  'only-you-can-prevent-campfires': 'ExtinguishCampfires',
  'remember-this-day-forever': 'BeachstickballChamp',
  'not-a-scratch': 'FastBoat',
  'parkour-master': 'AllRaces',
  'photo-friends': 'PhotoTaken',
  crispy: 'AteToast',
  'the-end': 'FinishedGame',
};

export function appSteamDoGuiaOficial(id: string, edicao: string) {
  return id === idDoGuiaDeAShortHike && edicao === edicaoSteamDoAShortHike ? idSteamDoAShortHike : undefined;
}

export function conquistasDaEdicaoOficial(dados: DadosDaFichaOficial, edicao: string) {
  return dados.conquistas.filter((meta) => !meta.edicoes || meta.edicoes.includes(edicao));
}

export function conquistasSteamDaFichaOficial(conquistas: readonly ConquistaDaFicha[], desbloqueios?: DesbloqueiosSteam | null) {
  return new Set(conquistas.flatMap(({ id }) => {
    const chave = conquistasSteamDoAShortHike[id];
    return chave && conquistaDesbloqueadaNaSteam(desbloqueios, chave) ? [id] : [];
  }));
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
