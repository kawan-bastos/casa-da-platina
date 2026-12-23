import type { Guia } from './pacotes';
export { ehChaveDaConquistaSteam } from './validacao-do-guia-online.ts';

export const idDoPilotoSteam = 292030;
export type DesbloqueiosSteam = Readonly<Record<string, number | null>>;

export function conquistaDesbloqueadaNaSteam(desbloqueios: DesbloqueiosSteam | null | undefined, identificador: string) {
  return Boolean(desbloqueios && Object.hasOwn(desbloqueios, identificador));
}

export function conquistasDoGuiaDesbloqueadas(guia: Guia | undefined, idAplicativo: number | undefined,
  desbloqueios: DesbloqueiosSteam | null | undefined) {
  const concluidas = new Set<string>();
  if (idAplicativo !== idDoPilotoSteam || !desbloqueios) return concluidas;
  for (const { identificador, identificador_conquista_steam } of guia?.conquistas ?? []) {
    if (identificador_conquista_steam && conquistaDesbloqueadaNaSteam(desbloqueios, identificador_conquista_steam)) {
      concluidas.add(identificador);
    }
  }
  return concluidas;
}
