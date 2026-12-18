import dados from '../conteudo/the-witcher-3-remastered.json' with { type: 'json' };
import { guiasDoWitcher } from './guia-do-witcher';
import type { Pacote } from './pacotes';
import type { DestinoDoJogo } from './destinos-do-inicio';

export const guiaPublicado = {
  ...dados,
  versao_esquema: 2,
  guia: guiasDoWitcher.steam,
} satisfies Pacote;
export const caminhoDoPiloto = '#/jogos/steam/292030';
export const slugDoPiloto = 'the-witcher-3-wild-hunt-remastered';
export const fonteDoGuia = 'https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel';
export const plataformasDoGuiaPublicado = ['Steam', 'Xbox', 'PlayStation'];
export const estimativasDoGuiaPublicado = {
  dificuldade: { minimo: 6 },
  tempo: { minimo: 150, maximo: 200 },
  fonte: {
    nome: 'PlayStationTrophies',
    url: 'https://www.playstationtrophies.org/game/the-witcher-3-wild-hunt/guide/',
  },
};

export const tituloDasFontesDoGuia = 'Fontes e validação';

export const partesDoGuia = [
  { identificador: 'roteiro', rotulo: 'Roteiro', icone: 'resumo' },
  { identificador: 'checklist', rotulo: 'Checklist', icone: 'lista' },
  { identificador: 'gwent', rotulo: 'Checklist de Gwent', icone: 'lista' },
  { identificador: 'preparacao', rotulo: 'Antes de começar', icone: 'informacao' },
  { identificador: 'perdiveis', rotulo: 'Checklists do jogo base', icone: 'catalogo' },
  { identificador: 'jogo-base', rotulo: 'Jogo base', icone: 'trofeu' },
  { identificador: 'expansoes', rotulo: 'Expansões', icone: 'mapa' },
  { identificador: 'hearts-of-stone', rotulo: 'Hearts of Stone', icone: 'trofeu' },
  { identificador: 'blood-and-wine', rotulo: 'Blood and Wine', icone: 'trofeu' },
  { identificador: 'fontes', rotulo: tituloDasFontesDoGuia, icone: 'livro' },
] as const;

export type ParteDoGuia = (typeof partesDoGuia)[number]['identificador'];

export function parteDoGuiaPublicada(destino?: DestinoDoJogo): ParteDoGuia {
  if (destino?.secao === 'checklists') return 'checklist';
  if (destino?.secao === 'guia') {
    const { parte, alvo } = destino;
    if (parte === 'gwent' || parte === 'perdiveis' || alvo?.startsWith('guia-lista-')) return 'checklist';
    return parte ?? (alvo ? 'roteiro' : 'preparacao');
  }
  return destino?.secao === 'roteiro' ? 'roteiro' : 'preparacao';
}
