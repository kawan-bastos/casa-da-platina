import type { ReactNode, Ref } from 'react';
import './ficha-do-piloto.css';

export function TopoDaFichaDoGuia({ titulo, tituloRef, plataformas, arte, children }: {
  titulo: string; tituloRef: Ref<HTMLHeadingElement>; plataformas: string; arte: string; children?: ReactNode;
}) {
  return <header className="topo-ficha-do-guia">
    <div className="arte-do-topo-do-guia" aria-hidden="true"><img src={arte} alt="" /></div>
    <div className="identidade-do-topo-do-guia">
      <h1 ref={tituloRef} tabIndex={-1}>{titulo}</h1>
      <p className="contexto-destaque-de-jogo">{plataformas}</p>
    </div>
    {children}
  </header>;
}

export function AbasDaFicha({ abas, selecionada }: {
  abas: readonly { alvo: string; href: string; rotulo: string }[];
  selecionada: string;
}) {
  return (
    <nav className="abas-ficha" aria-label="Seções do jogo">
      {abas.map(({ alvo, href, rotulo }) => (
        <a key={alvo} href={href} aria-current={alvo === selecionada ? 'location' : undefined}>{rotulo}</a>
      ))}
    </nav>
  );
}
