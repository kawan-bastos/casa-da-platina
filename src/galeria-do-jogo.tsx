import { useRef, useState } from 'react';
import { Icone } from './inicio';
import { CapaDoJogo } from './jogos-do-catalogo';

export type CapturaDaGaleria = { incluida: string; descricao?: string };

function enderecoDaMiniatura(endereco?: string) {
  return endereco?.startsWith('https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/')
    ? endereco.replace(/\.1920x1080\.jpg(?=\?|$)/, '.600x338.jpg')
    : endereco;
}

export function GaleriaDoJogo({ capturas }: { capturas: readonly CapturaDaGaleria[] }) {
  const [selecionada, definirSelecionada] = useState(0);
  const [falhas, definirFalhas] = useState<ReadonlySet<string>>(() => new Set());
  const ampliada = useRef<HTMLDialogElement>(null);
  const indiceAtual = Math.min(selecionada, capturas.length - 1);
  const captura = capturas[indiceAtual];
  if (!captura) return null;
  const legenda = `Captura ${indiceAtual + 1} de ${capturas.length}`;
  const descricao = captura.descricao ?? legenda;
  const url = captura.incluida;
  const indisponivel = falhas.has(url);

  function navegar(passo: number) {
    definirSelecionada((indice) => (Math.min(indice, capturas.length - 1) + passo + capturas.length) % capturas.length);
  }

  return (
    <>
      <div className="grade-capturas-jogo">
        <div className="captura-principal-jogo" role="group" aria-label={legenda}
          onKeyDown={(evento) => {
            if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return;
            evento.preventDefault();
            navegar(evento.key === 'ArrowLeft' ? -1 : 1);
          }}>
          {!indisponivel ? (
            <>
              <img src={url} alt={descricao} onError={() => definirFalhas((atuais) => new Set([...atuais, url]))} />
              <button type="button" className="ampliar-captura" aria-label="Ampliar captura"
                onClick={() => ampliada.current?.showModal()}><Icone nome="ampliar" /></button>
            </>
          ) : <p role="status">Não foi possível carregar a captura.</p>}
          {capturas.length > 1 && (
            <>
              <button type="button" className="captura-anterior" aria-label="Captura anterior" onClick={() => navegar(-1)}>
                <Icone nome="avancar" />
              </button>
              <button type="button" className="captura-seguinte" aria-label="Próxima captura" onClick={() => navegar(1)}>
                <Icone nome="avancar" />
              </button>
            </>
          )}
        </div>
        {capturas.length > 1 && <ul className="miniaturas-capturas-jogo" aria-label="Escolher captura">
          {capturas.map((captura, indice) => (
            <li key={`${captura.incluida}-${indice}`}>
              <button type="button" aria-label={`Mostrar captura ${indice + 1}`} aria-pressed={indice === indiceAtual}
                onClick={() => definirSelecionada(indice)}>
                <CapaDoJogo incluida={enderecoDaMiniatura(captura.incluida)} classe="miniatura-captura-jogo" />
              </button>
            </li>
          ))}
        </ul>}
      </div>
      <p className="legenda-captura-jogo" aria-live="polite">{legenda}{captura.descricao && ` · ${captura.descricao}`}</p>
      <dialog className="captura-ampliada-jogo" ref={ampliada} aria-label="Captura ampliada">
        {!indisponivel && <img src={url} alt={descricao} />}
        <form method="dialog"><button className="botao botao-secundario" type="submit">Fechar captura</button></form>
      </dialog>
    </>
  );
}
