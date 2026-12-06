import type { PassoCuphead } from './capitulos-do-cuphead';

// Tempos conferidos no índice publicado pelo autor; reprodução integral pendente neste ambiente.
const moedas = (inicio: number, titulo: string): NonNullable<PassoCuphead['video']> => ({
  video: 'TQ42y7pYB9Y', inicio, titulo, canal: 'Philderan Series',
});
export const videosDoCuphead: Readonly<Record<string, NonNullable<PassoCuphead['video']>>> = {
  'Crie um arquivo e conclua o tutorial': moedas(0, 'Moeda do tutorial na casa inicial'),
  'Receba três moedas e compre defesa': moedas(27, 'Mac na ponte: as três moedas iniciais'),
  'Forest Follies: recolha as cinco moedas e termine': { video: 'JmEAgMFnbl4', inicio: 11, titulo: 'Forest Follies: as cinco moedas e rota pacifista', canal: 'Jun Guides' },
  'Treetop Trouble: suba sem perder os colecionáveis': { video: 'ntvxkfA4Xfs', inicio: 6, titulo: 'Treetop Trouble: cinco moedas e rota pacifista', canal: 'Jun Guides' },
  'Procure a moeda da árvore após os cinco contratos': moedas(83, 'Ilha I: moeda junto ao personagem machado'),
  'Funfair Fever: use o balão rosa sem perder altura': { video: 'ty7LZJQYkXg', inicio: 5, titulo: 'Funfair Fever: cinco moedas e rota pacifista', canal: 'Jun Guides' },
  'Funhouse Frazzle: controle a gravidade': { video: 'wHp7-i0JlVc', inicio: 8, titulo: 'Funhouse Frazzle: moedas e gravidade', canal: 'Jun Guides' },
  'Atravesse a montanha e encontre as duas recompensas': moedas(200, 'Cabana, atalho de Ginger e recompensa de Buster'),
  'Perilous Piers: confira as moedas antes do polvo sair': moedas(141, 'Perilous Piers: cinco moedas na travessia'),
  'Rugged Ridge: planeje a fuga final': { video: 'aSH9mLKbqi4', inicio: 12, titulo: 'Rugged Ridge: cinco moedas e fuga', canal: 'Jun Guides' },
  'Encontre a moeda do quiosque e compre os itens base': moedas(227, 'Ilha III: bilheteria perto de Cala Maria'),
  'Pegue a última moeda antes da porta': moedas(237, 'Cassino: moeda à esquerda da entrada'),
  'Bispo, Torre e Rainha: termine os cinco campeões': { video: 'SLMhIWLI9Rg', inicio: 1585,
    titulo: 'Rainha: usar os canhões para concluir o quinto desafio', canal: 'Byakko' },
};
