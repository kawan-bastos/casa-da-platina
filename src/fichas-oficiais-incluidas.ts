import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import eldenRingIncluido from '../conteudo/guia-elden-ring.json' with { type: 'json' };
import { lerFichaOficial, type DadosDaFichaOficial } from './formato-do-guia-oficial';
import { idDoGuiaDeAShortHike } from './progresso-do-guia-oficial';

export const fichasOficiaisIncluidas = new Map<string, DadosDaFichaOficial | undefined>([
  [idDoGuiaDeAShortHike, lerFichaOficial(shortHikeIncluido)],
  ['elden-ring', lerFichaOficial(eldenRingIncluido)],
]);
