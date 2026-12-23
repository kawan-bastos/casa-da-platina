import type { Estimativa } from './contrato-dos-guias/catalogo';
export type { Estimativa } from './contrato-dos-guias/catalogo';

export function valorDaDificuldade({ minimo, maximo }: Estimativa) {
  return maximo === undefined ? `${minimo}/10` : `${minimo}–${maximo}/10`;
}

export function valorDoTempo({ minimo, maximo }: Estimativa) {
  return maximo === undefined ? `${minimo} h ou mais` : `${minimo}–${maximo} h`;
}
