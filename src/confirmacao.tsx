import { useEffect, useId, useRef, type ReactNode } from 'react';

type Propriedades = {
  titulo: string;
  descricao: ReactNode;
  textoAcao: string;
  textoCancelar?: string | null;
  estiloAcao?: 'principal' | 'perigo';
  children?: ReactNode;
  ocupado: boolean;
  aoCancelar: () => void;
  aoConfirmar: () => void;
};

export function Confirmacao({ titulo, descricao, textoAcao, textoCancelar = 'Cancelar', estiloAcao = 'perigo',
  children, ocupado, aoCancelar, aoConfirmar }: Propriedades) {
  const referencia = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const idDescricao = useId();

  useEffect(() => {
    const dialogo = referencia.current;
    dialogo?.showModal();
    return () => { dialogo?.close(); };
  }, []);

  return (
    <dialog
      ref={referencia}
      className="confirmacao"
      aria-labelledby={idTitulo}
      aria-describedby={idDescricao}
      onCancel={(evento) => {
        evento.preventDefault();
        if (!ocupado) aoCancelar();
      }}
    >
      <h2 id={idTitulo}>{titulo}</h2>
      <p id={idDescricao}>{descricao}</p>
      {children}
      <div className="acoes-confirmacao">
        {textoCancelar !== null && (
          <button className="botao botao-secundario" type="button" autoFocus disabled={ocupado} onClick={aoCancelar}>
            {textoCancelar}
          </button>
        )}
        <button className={`botao botao-${estiloAcao}`} type="button" autoFocus={textoCancelar === null}
          disabled={ocupado} onClick={aoConfirmar}>
          {textoAcao}
        </button>
      </div>
    </dialog>
  );
}
