import dados from '../conteudo/the-witcher-3-remastered.json';
import type { Pacote } from './pacotes';

export const guiaPublicado = { ...dados, versao_esquema: 2 } satisfies Pacote;
export const caminhoDoPiloto = '#/jogos/steam/292030';
export const slugDoPiloto = 'the-witcher-3-wild-hunt-remastered';
export const fonteDoGuia = 'https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel';
