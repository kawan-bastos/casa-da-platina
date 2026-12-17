import type { ReactNode, Ref } from 'react';
import './ficha-do-piloto.css';

export function TopoDaFichaDoGuia({ titulo, tituloRef, plataformas, arte, capa, resumo, children }: {
  titulo: string; tituloRef: Ref<HTMLHeadingElement>; plataformas: string; arte?: string; capa?: string; resumo?: ReactNode; children?: ReactNode;
}) {
  return <header className="topo-ficha-do-guia">
    {arte && <div className="arte-do-topo-do-guia" aria-hidden="true"><img src={arte} alt="" /></div>}
    {capa && <img key={capa} className="capa-no-topo-da-ficha" src={capa} alt={`Capa de ${titulo}`} onError={(evento) => { evento.currentTarget.hidden = true; }} />}
    <div className="identidade-do-topo-do-guia">
      <h1 ref={tituloRef} tabIndex={-1}>{titulo}</h1>
      <p className="contexto-destaque-de-jogo">{plataformas}</p>
      {resumo}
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
