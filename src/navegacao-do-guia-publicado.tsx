import type { MouseEvent, ReactNode } from 'react';
import { caminhoDaFicha, type OrigemDaFicha } from './destinos-do-inicio';
import { guiaPublicado, partesDoGuia, type ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';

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

export function LinkDoGuia({ parte, alvo, origem, children }: {
  parte: ParteDoGuia; alvo?: string; origem?: OrigemDaFicha; children: ReactNode;
}) {
  return <a className="ligacao-inicio"
    href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte, alvo }, origem)}
    onClick={(evento) => focarAoReabrirGuia(evento, alvo ?? idDaParte(parte))}>{children}</a>;
}

export function IndiceDoGuia({ parteAtiva, origem, compacto = false }: {
  parteAtiva: ParteDoGuia; origem?: OrigemDaFicha; compacto?: boolean;
}) {
  return (
    <nav className={`painel indice-guia-publicado${compacto ? ' indice-guia-compacto' : ''}`} aria-label="Neste guia">
      <h2><Icone nome="informacao" /> Neste guia</h2>
      <ul>
        {partesDoGuia.filter(({ identificador }) => identificador !== 'expansoes').map(({ identificador, rotulo, icone }) => (
          <li key={identificador}>
            <a href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte: identificador }, origem)}
              aria-current={parteAtiva === identificador ? 'location' : undefined}
              onClick={(evento) => focarAoReabrirGuia(evento, idDaParte(identificador))}>
              <Icone nome={icone} /> {rotulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}


