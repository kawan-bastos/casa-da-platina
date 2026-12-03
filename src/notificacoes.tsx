import { useEffect, useId, useRef, useState } from 'react';
import { Icone } from './inicio';
import './notificacoes.css';

export function Notificacoes() {
  const [aberto, definirAberto] = useState(false);
  const sino = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLElement>(null);
  const idPainel = useId();
  const idTitulo = useId();

  useEffect(() => {
    if (!aberto) return;

    function fecharAoClicarFora(evento: MouseEvent) {
      const caminho = evento.composedPath();
      if (sino.current && caminho.includes(sino.current)) return;
      if (painel.current && caminho.includes(painel.current)) return;
      definirAberto(false);
    }

    function fecharPeloTeclado(evento: KeyboardEvent) {
      if (evento.key !== 'Escape' || evento.defaultPrevented || document.querySelector('dialog:modal')) return;
      evento.preventDefault();
      definirAberto(false);
      sino.current?.focus({ preventScroll: true });
    }

    document.addEventListener('click', fecharAoClicarFora, true);
    document.addEventListener('keydown', fecharPeloTeclado);
    return () => {
      document.removeEventListener('click', fecharAoClicarFora, true);
      document.removeEventListener('keydown', fecharPeloTeclado);
    };
  }, [aberto]);

  return (
    <>
      <button ref={sino} className="botao-de-notificacoes" type="button" title="Notificações"
        aria-label="Notificações, 0 não lidas" aria-expanded={aberto} aria-controls={idPainel}
        onClick={() => definirAberto((atual) => !atual)}>
        <Icone nome="sino" />
      </button>
      <section ref={painel} id={idPainel} className="painel-de-notificacoes" aria-labelledby={idTitulo} hidden={!aberto}>
        <header className="cabecalho-de-notificacoes">
          <h2 id={idTitulo}>Notificações</h2>
        </header>
        <div className="historico-de-notificacoes" tabIndex={0} role="region" aria-label="Histórico de notificações">
          <p className="notificacoes-vazias">Nenhuma notificação por enquanto.</p>
        </div>
      </section>
    </>
  );
}
