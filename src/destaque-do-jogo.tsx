import { useId, useState, type ReactNode, type Ref } from 'react';
import { useImagemDoJogoOnline, type DadosDoJogoOnline } from './jogos-do-catalogo';
import './destaque-do-jogo.css';

function ImagensDoDestaque({ arte, capa, aoTerminarAnimacao }: {
  arte: string | null; capa: string | null; aoTerminarAnimacao?: () => void;
}) {
  const panoramica = useImagemDoJogoOnline({ identificador: arte, panoramica: true });
  const original = useImagemDoJogoOnline({ identificador: capa });

  return (
    <>
      <div className="cenario-destaque-de-jogo" aria-hidden="true" onAnimationEnd={(evento) => {
        if (evento.target === evento.currentTarget && evento.animationName === 'aproximar-cenario') aoTerminarAnimacao?.();
      }}>
        {!panoramica.url && original.url && <img className="fundo-destaque-de-jogo" src={original.url} alt="" />}
        {panoramica.url && <img className="paisagem-destaque-de-jogo" src={panoramica.url} alt="" onError={panoramica.indicarFalha} />}
      </div>
      {original.url && <img className="capa-destaque-de-jogo" src={original.url} alt="" onError={original.indicarFalha} />}
    </>
  );
}

export function DestaqueDoJogo({ jogo, classe, contexto, subtitulo, nivel: Titulo = 'h1', tituloRef, controles, aoTerminarAnimacao, children }: {
  jogo: DadosDoJogoOnline & { identificador?: number }; classe: string; contexto?: string; subtitulo?: string;
  nivel?: 'h1' | 'h2'; tituloRef?: Ref<HTMLHeadingElement>; controles?: ReactNode;
  aoTerminarAnimacao?: () => void; children?: ReactNode;
}) {
  const id = useId();
  const [comFoco, definirComFoco] = useState(false);
  const edicao = jogo.edicao && jogo.titulo.endsWith(jogo.edicao) ? jogo.edicao : null;
  const nome = edicao ? jogo.titulo.slice(0, -edicao.length).trimEnd().replace(/\s+[—–-]$/, '') : jogo.titulo;
  const separador = nome.indexOf(': ');

  return (
    <header className={`destaque-de-jogo ${classe}`} aria-labelledby={id}
      onFocus={controles ? () => definirComFoco(true) : undefined}
      onBlur={controles ? (evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) definirComFoco(false);
      } : undefined}>
      <ImagensDoDestaque key={`${jogo.identificador ?? jogo.titulo}:${jogo.id_arte}:${jogo.id_capa}`}
        arte={jogo.id_arte} capa={jogo.id_capa} aoTerminarAnimacao={aoTerminarAnimacao} />
      {controles}
      <div className="texto-destaque-de-jogo">
        {contexto && <p className="contexto-destaque-de-jogo">{contexto}</p>}
        <Titulo ref={tituloRef} id={id} tabIndex={tituloRef ? -1 : undefined} aria-live={comFoco ? 'polite' : undefined}>
          {separador < 0 ? nome : <>{nome.slice(0, separador + 1)}<br className="quebra-destaque-de-jogo" /> {nome.slice(separador + 2)}</>}
          {edicao && <> <span>{edicao}</span></>}
        </Titulo>
        {subtitulo && <p className="subtitulo-destaque-de-jogo">{subtitulo}</p>}
        {children && <div className="acoes-destaque-de-jogo">{children}</div>}
      </div>
    </header>
  );
}
