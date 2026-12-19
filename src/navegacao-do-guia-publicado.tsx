import type { ReactNode } from 'react';
import { caminhoDaFicha, type OrigemDaFicha } from './destinos-do-inicio';
import { focarAoReabrirGuia, IndiceDoGuia } from './estrutura-do-guia';
import { guiaPublicado, tituloDasFontesDoGuia, type ParteDoGuia } from './guia-publicado';

export { focarAoReabrirGuia, focarNoGuia } from './estrutura-do-guia';

export const tituloDaEtapaPublicada = 'guia-lista-carta-de-zoltan';
export const idDaParte = (parte: ParteDoGuia) => `guia-publicado-${parte}`;

export function LinkDoGuia({ parte, alvo, origem, classe = 'ligacao-inicio', children }: {
  parte: ParteDoGuia; alvo?: string; origem?: OrigemDaFicha; classe?: string; children: ReactNode;
}) {
  return <a className={classe}
    href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte, alvo }, origem)}
    onClick={(evento) => focarAoReabrirGuia(evento, alvo ?? idDaParte(parte))}>{children}</a>;
}

const entradasDoIndice = [
  ['preparacao', 'Antes de começar'],
  ['roteiro', 'Roteiro'],
  ['jogo-base', 'Jogo base'],
  ['hearts-of-stone', 'Hearts of Stone'],
  ['blood-and-wine', 'Blood and Wine'],
  ['checklist', 'Checklist'],
  ['fontes', tituloDasFontesDoGuia],
] as const satisfies readonly (readonly [ParteDoGuia, string])[];

export function IndiceDoGuiaDoWitcher({ parteAtiva, origem }: {
  parteAtiva: ParteDoGuia; origem?: OrigemDaFicha;
}) {
  return (
    <IndiceDoGuia idTitulo="titulo-indice-do-guia" entradas={entradasDoIndice.map(([identificador, titulo]) => ({
      titulo,
      destino: caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte: identificador }, origem),
      alvo: idDaParte(identificador),
      ativa: parteAtiva === identificador,
    }))} />
  );
}
