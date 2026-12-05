type Estimativa = { minimo: number; maximo?: number };

export function valorDaDificuldade({ minimo, maximo }: Estimativa) {
  return maximo === undefined ? `${minimo}/10` : `${minimo}–${maximo}/10`;
}

export function valorDoTempo({ minimo, maximo }: Estimativa) {
  return maximo === undefined ? `${minimo} h ou mais` : `${minimo}–${maximo} h`;
}

export type ComparacaoComunitaria = {
  identificadorIgdb: number;
  slug: string;
  titulo: string;
  edicao?: string;
  dificuldade: Estimativa;
  tempo: Estimativa;
  perdiveis: boolean;
  comentario: string;
  fonte: { nome: string; url: string };
};

export const comparacoesComunitarias: readonly ComparacaoComunitaria[] = [
  {
    identificadorIgdb: 119133,
    slug: 'elden-ring',
    titulo: 'Elden Ring',
    dificuldade: { minimo: 6, maximo: 7 },
    tempo: { minimo: 60, maximo: 100 },
    perdiveis: true,
    comentario: 'O tempo considera um backup do save para rever os finais.',
    fonte: { nome: 'PowerPyx', url: 'https://www.powerpyx.com/elden-ring-trophy-guide-roadmap/' },
  },
  {
    identificadorIgdb: 113112,
    slug: 'hades--1',
    titulo: 'Hades',
    dificuldade: { minimo: 4, maximo: 7 },
    tempo: { minimo: 50, maximo: 75 },
    perdiveis: false,
    comentario: '4/10 com Modo Deus e 7/10 sem ele.',
    fonte: { nome: 'PowerPyx', url: 'https://www.powerpyx.com/hades-trophy-guide-roadmap/' },
  },
  {
    identificadorIgdb: 14593,
    slug: 'hollow-knight',
    titulo: 'Hollow Knight',
    edicao: 'Voidheart Edition',
    dificuldade: { minimo: 10 },
    tempo: { minimo: 100 },
    perdiveis: false,
    comentario: 'O tempo varia com as tentativas nos panteões.',
    fonte: { nome: 'PlayStationTrophies', url: 'https://www.playstationtrophies.org/forum/topic/315588-hollow-knight-voidheart-edition-roadmap-tophy-guide/' },
  },
];
