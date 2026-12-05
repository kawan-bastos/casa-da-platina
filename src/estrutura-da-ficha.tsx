import './ficha-do-piloto.css';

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
