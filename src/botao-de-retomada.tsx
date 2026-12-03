import type { ComponentProps } from 'react';
import { Icone } from './inicio';
import './botao-de-retomada.css';

export function ConteudoDoBotaoDeRetomada({ rotulo }: { rotulo: string }) {
  return (
    <>
      <span className="seta-do-botao-de-retomada seta-que-entra"><Icone nome="avancar" /></span>
      <span className="rotulo-do-botao-de-retomada">{rotulo}</span>
      <span className="seta-do-botao-de-retomada seta-que-sai"><Icone nome="avancar" /></span>
    </>
  );
}

export function LinkDeRetomada({ rotulo = 'Retomar guia', ...atributos }: {
  href: string;
  rotulo?: string;
} & Pick<ComponentProps<'a'>, 'aria-label' | 'onClick'>) {
  return (
    <a className="botao botao-de-retomada" {...atributos}>
      <ConteudoDoBotaoDeRetomada rotulo={rotulo} />
    </a>
  );
}
