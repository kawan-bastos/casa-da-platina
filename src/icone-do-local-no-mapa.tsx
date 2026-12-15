import { useEffect, useState } from 'react';
import type { IconeDoMapa } from './cartografia-do-witcher';
import './icone-do-local-no-mapa.css';

export function IconeDoLocalNoMapa({ icone }: { icone?: IconeDoMapa }) {
  const [falhou, definirFalha] = useState(false);
  useEffect(() => definirFalha(false), [icone?.endereco]);
  return <span className="icone-do-local-no-mapa" aria-hidden="true">
    {icone && !falhou ? <img src={icone.endereco} alt="" onError={() => definirFalha(true)} /> : '?'}
  </span>;
}
