import type { MouseEvent, ReactNode } from 'react';
import { caminhoDaFicha, type OrigemDaFicha } from './destinos-do-inicio';
import { guiaPublicado, type ParteDoGuia } from './guia-publicado';

export const tituloDaEtapaPublicada = 'guia-lista-carta-de-zoltan';
export const idDaParte = (parte: ParteDoGuia) => `guia-publicado-${parte}`;

export function focarNoGuia(identificador: string) {
  const alvo = document.getElementById(identificador);
  let capitulo = alvo?.closest('details');
  while (capitulo) {
    capitulo.open = true;
    capitulo = capitulo.parentElement?.closest('details') ?? null;
  }
  alvo?.focus();
}

export function focarAoReabrirGuia(evento: MouseEvent<HTMLAnchorElement>, identificador: string) {
  if (evento.currentTarget.hash !== window.location.hash || evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;
  evento.preventDefault();
  focarNoGuia(identificador);
}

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
] as const satisfies readonly (readonly [ParteDoGuia, string])[];

export function IndiceDoGuia({ parteAtiva, origem }: {
  parteAtiva: ParteDoGuia; origem?: OrigemDaFicha;
}) {
  return (
    <nav className="painel indice-guia-publicado" aria-labelledby="titulo-indice-do-guia">
      <h3 id="titulo-indice-do-guia">Neste guia</h3>
      <ul>
        {entradasDoIndice.map(([identificador, rotulo]) => (
          <li key={identificador}>
            <a href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte: identificador }, origem)}
              aria-current={parteAtiva === identificador ? 'location' : undefined}
              onClick={(evento) => focarAoReabrirGuia(evento, idDaParte(identificador))}>
              {rotulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
