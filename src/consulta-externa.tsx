import { invoke, isTauri } from '@tauri-apps/api/core';
import { useState, type MouseEvent, type ReactNode } from 'react';

export function ConsultaExterna({ endereco, children, publica = false }: { endereco: string; children: ReactNode; publica?: boolean }) {
  const [erro, definirErro] = useState(false);

  function abrir(evento: MouseEvent<HTMLAnchorElement>) {
    if (!isTauri() || (evento.type === 'auxclick' && evento.button !== 1)) return;
    evento.preventDefault();
    definirErro(false);
    void invoke(publica ? 'abrir_referencia_oficial' : 'abrir_guia_no_navegador', { endereco }).catch(() => definirErro(true));
  }

  return <>
    <a className="ligacao-inicio" href={endereco} target="_blank" rel="noopener noreferrer" onClick={abrir} onAuxClick={abrir}>{children}</a>
    {erro && <span role="alert">Não foi possível abrir a referência no navegador.</span>}
  </>;
}
