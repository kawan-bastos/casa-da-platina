import dados from '../conteudo/the-witcher-3-remastered.json' with { type: 'json' };
import { guiasDoWitcher } from './guia-do-witcher';
import type { Pacote } from './pacotes';

export const guiaPublicado = {
  ...dados,
  versao_esquema: 2,
  guia: guiasDoWitcher.steam,
} satisfies Pacote;
export const caminhoDoPiloto = '#/jogos/steam/292030';
export const slugDoPiloto = 'the-witcher-3-wild-hunt-remastered';
export const fonteDoGuia = 'https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel';

export const partesDoGuia = [
  { identificador: 'preparacao', rotulo: 'Antes de começar', icone: 'informacao' },
  { identificador: 'roteiro', rotulo: 'Roteiro sugerido', icone: 'resumo' },
  { identificador: 'perdiveis', rotulo: 'Perdíveis e Gwent', icone: 'catalogo' },
  { identificador: 'jogo-base', rotulo: 'Jogo base', icone: 'trofeu' },
  { identificador: 'expansoes', rotulo: 'Expansões', icone: 'mapa' },
  { identificador: 'hearts-of-stone', rotulo: 'Hearts of Stone', icone: 'trofeu' },
  { identificador: 'blood-and-wine', rotulo: 'Blood and Wine', icone: 'trofeu' },
  { identificador: 'fontes', rotulo: 'Fontes', icone: 'livro' },
] as const;

export type ParteDoGuia = (typeof partesDoGuia)[number]['identificador'];
