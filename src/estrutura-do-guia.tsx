import type { ComponentProps, MouseEvent, ReactNode } from 'react';
import { Icone } from './inicio';
import { SimboloDaPlataforma } from './simbolo-da-plataforma';
import './guia-do-piloto.css';

type EntradaDoIndice = { titulo: string; destino: string; alvo: string; ativa: boolean };

export function focarNoGuia(identificador: string) {
  const alvo = document.getElementById(identificador);
  let grupo = alvo?.closest('details');
  while (grupo) {
    grupo.open = true;
    grupo = grupo.parentElement?.closest('details') ?? null;
  }
  alvo?.focus();
}

export function focarAoReabrirGuia(evento: MouseEvent<HTMLAnchorElement>, identificador: string) {
  if (evento.currentTarget.hash !== window.location.hash || evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;
  evento.preventDefault();
  focarNoGuia(identificador);
}

export function EstruturaDoGuia({ idTitulo, plataformas, indice, children }: {
  idTitulo: string; plataformas?: ReactNode; indice: ReactNode; children: ReactNode;
}) {
  return (
    <article className="guia-publicado" aria-labelledby={idTitulo}>
      <header className="cabecalho-guia-publicado">
        <h2 id={idTitulo} tabIndex={-1}>Guia de Platina</h2>
        {plataformas}
      </header>
      <div className="grade-guia-publicado">
        {indice}
        <div className="painel leitura-guia-publicado">{children}</div>
      </div>
    </article>
  );
}

export function IndiceDoGuia({ idTitulo, entradas }: { idTitulo: string; entradas: readonly EntradaDoIndice[] }) {
  return (
    <nav className="painel indice-guia-publicado" aria-labelledby={idTitulo}>
      <h3 id={idTitulo}>Neste guia</h3>
      <ul>
        {entradas.map(({ titulo, destino, alvo, ativa }) => (
          <li key={alvo}>
            <a href={destino} aria-current={ativa ? 'location' : undefined}
              onClick={(evento) => focarAoReabrirGuia(evento, alvo)}>{titulo}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SeletorDePlataformaDoGuia<Plataforma extends string>({ nome, opcoes, selecionada, aoEscolher }: {
  nome: string;
  opcoes: readonly { valor: Plataforma; rotulo: string; simbolo: ComponentProps<typeof SimboloDaPlataforma>['plataforma'] }[];
  selecionada: Plataforma;
  aoEscolher: (valor: Plataforma) => void;
}) {
  return (
    <div className="plataformas-guia-publicado" role="radiogroup" aria-label="Plataforma do guia">
      {opcoes.map(({ valor, rotulo, simbolo }) => (
        <label key={valor}>
          <input type="radio" name={nome} value={valor} checked={selecionada === valor} onChange={() => aoEscolher(valor)} />
          <span><SimboloDaPlataforma plataforma={simbolo} />{rotulo}</span>
        </label>
      ))}
    </div>
  );
}

export function SecaoDaEstruturaDoGuia({ id, titulo, icone, children }: {
  id: string; titulo: string; icone: ComponentProps<typeof Icone>['nome']; children: ReactNode;
}) {
  return (
    <section className="secao-guia-publicado" aria-labelledby={id}>
      <h3 id={id} tabIndex={-1}><Icone nome={icone} /> {titulo}</h3>
      {children}
    </section>
  );
}

export function AvisoDoGuia({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="aviso-do-passo">
    <Icone nome="alerta" />
    <div><strong>{titulo}</strong><p>{children}</p></div>
  </div>;
}

export function InstrucoesDoGuia({ texto }: { texto: string }) {
  const instrucoes = texto.split('\n');
  if (instrucoes.length === 1) return <p>{texto}</p>;
  return <ol className="instrucoes-do-objetivo">
    {instrucoes.map((instrucao, indice) => <li key={indice}>{instrucao}</li>)}
  </ol>;
}

export function PassoDoGuia({ titulo, onde, antes, midia, como, conferir, children }: {
  titulo: string; onde: string; antes?: string; midia?: ReactNode; como: string; conferir?: string; children?: ReactNode;
}) {
  return (
    <li>
      <details className="passo-do-capitulo">
        <summary>
          <span className="rotulo-do-passo">
            <strong>{titulo}</strong>
            <span className="local-do-passo">{onde}</span>
          </span>
          <Icone nome="chevron" />
        </summary>
        <div className="corpo-do-passo">
          {antes && <AvisoDoGuia titulo="Antes de avançar">{antes}</AvisoDoGuia>}
          {midia}
          <InstrucoesDoGuia texto={como} />
          {conferir && <p className="confirmacao-do-passo"><strong>Confira antes de seguir</strong> {conferir}</p>}
          {children}
        </div>
      </details>
    </li>
  );
}
