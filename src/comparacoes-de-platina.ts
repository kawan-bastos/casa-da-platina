type Estimativa = { minimo: number; maximo?: number };

export type ComparacaoComunitaria = {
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
    slug: 'elden-ring',
    titulo: 'Elden Ring',
    dificuldade: { minimo: 6, maximo: 7 },
    tempo: { minimo: 60, maximo: 100 },
    perdiveis: true,
    comentario: 'Alguns finais e itens podem passar batido. A estimativa considera um backup do save para rever os finais.',
    fonte: { nome: 'PowerPyx', url: 'https://www.powerpyx.com/elden-ring-trophy-guide-roadmap/' },
  },
  {
    slug: 'hades--1',
    titulo: 'Hades',
    dificuldade: { minimo: 4, maximo: 7 },
    tempo: { minimo: 50, maximo: 75 },
    perdiveis: false,
    comentario: '4/10 com Modo Deus e 7/10 sem ele. A platina exige várias tentativas de fuga.',
    fonte: { nome: 'PowerPyx', url: 'https://www.powerpyx.com/hades-trophy-guide-roadmap/' },
  },
  {
    slug: 'hollow-knight',
    titulo: 'Hollow Knight',
    edicao: 'Voidheart Edition',
    dificuldade: { minimo: 10 },
    tempo: { minimo: 100 },
    perdiveis: false,
    comentario: 'O tempo depende principalmente de quantas tentativas você precisa para completar os panteões.',
    fonte: { nome: 'PlayStationTrophies', url: 'https://www.playstationtrophies.org/forum/topic/315588-hollow-knight-voidheart-edition-roadmap-tophy-guide/' },
  },
];
