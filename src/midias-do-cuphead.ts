import dadosDoCuphead from '../conteudo/guia-cuphead.json' with { type: 'json' };
import type { PassoCuphead } from './capitulos-do-cuphead';

export const videosDoCuphead: Readonly<Record<string, NonNullable<PassoCuphead['video']>>> = dadosDoCuphead.videos;
