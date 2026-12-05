export type Estimativa = { minimo: number; maximo?: number };

export function valorDaDificuldade({ minimo, maximo }: Estimativa) {
  return maximo === undefined ? `${minimo}/10` : `${minimo}–${maximo}/10`;
}

export function valorDoTempo({ minimo, maximo }: Estimativa) {
  return maximo === undefined ? `${minimo} h ou mais` : `${minimo}–${maximo} h`;
}
