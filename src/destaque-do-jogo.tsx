import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { temConquistasSteam, useImagemDoJogoOnline, type DadosDoJogoOnline } from './jogos-do-catalogo';
import './destaque-do-jogo.css';

type ImagensDoJogo = { capa?: string; destaque?: string };
type Midia = Pick<DadosDoJogoOnline, 'id_arte' | 'id_capa'> & { chave: string; imagens?: ImagensDoJogo };

function ImagensDoDestaque({ midia, anterior, entrando, pronta, aoCarregar, aoTerminarTransicao, aoTerminarAnimacao }: {
  midia: Midia; anterior: boolean; entrando: boolean; pronta: boolean; aoCarregar?: () => void;
  aoTerminarTransicao?: () => void; aoTerminarAnimacao?: () => void;
}) {
  const panoramica = useImagemDoJogoOnline({ identificador: midia.id_arte, panoramica: true,
    incluida: midia.imagens?.destaque });
  const original = useImagemDoJogoOnline({ identificador: midia.id_capa, incluida: midia.imagens?.capa });
  const cenario = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (anterior) return;
    const zoom = cenario.current?.getAnimations().find((animacao) =>
      animacao instanceof CSSAnimation && animacao.animationName === 'aproximar-cenario');
    if (zoom) zoom.currentTime = 0;
  }, [anterior]);

  return (
    <>
      <div className="cenario-destaque-de-jogo" ref={cenario} aria-hidden="true"
        data-anterior={anterior || undefined} data-entrada={entrando || undefined} data-pronta={pronta || undefined}
        onAnimationEnd={(evento) => {
          if (evento.target === evento.currentTarget && evento.animationName === 'aproximar-cenario') aoTerminarAnimacao?.();
        }}
        onTransitionEnd={(evento) => {
          if (evento.target === evento.currentTarget && evento.propertyName === 'opacity') aoTerminarTransicao?.();
        }}>
        {!panoramica.url && original.url && <img className="fundo-destaque-de-jogo" src={original.url} alt=""
          onLoad={!midia.id_arte || panoramica.url === null ? aoCarregar : undefined} />}
        {panoramica.url && <img className="paisagem-destaque-de-jogo" src={panoramica.url} alt=""
          onLoad={aoCarregar} onError={panoramica.indicarFalha} />}
      </div>
      {original.url && <img className="capa-destaque-de-jogo" data-anterior={anterior || undefined}
        data-ocultar={entrando && !pronta || undefined} src={original.url} alt="" onError={original.indicarFalha} />}
    </>
  );
}

function MidiaDoDestaque({ atual, animarTroca, aoTerminarAnimacao }: {
  atual: Midia; animarTroca: boolean; aoTerminarAnimacao?: () => void;
}) {
  const [troca, definirTroca] = useState<{ atual: Midia; anterior?: Midia; pronta: boolean }>({ atual, pronta: true });
  if (troca.atual.chave !== atual.chave) {
    const animar = animarTroca && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anterior = troca.pronta ? troca.atual : troca.anterior ?? troca.atual;
    const emTransicao = animar && anterior.chave !== atual.chave;
    definirTroca({ atual, anterior: emTransicao ? anterior : undefined, pronta: !emTransicao });
  }
  const { anterior, pronta } = troca;
  const chave = atual.chave;

  useEffect(() => {
    if (!anterior || pronta) return;
    // Uma capa ausente ou lenta não deve segurar o destaque anterior indefinidamente.
    const limite = window.setTimeout(() => {
      definirTroca((estado) => estado.atual.chave === chave ? { ...estado, pronta: true } : estado);
    }, 650);
    return () => window.clearTimeout(limite);
  }, [anterior, chave, pronta]);

  return (anterior ? [anterior, atual] : [atual]).map((midia) => {
    const ativa = midia.chave === chave;
    return <ImagensDoDestaque key={midia.chave} midia={midia} anterior={!ativa} entrando={ativa && Boolean(anterior)} pronta={pronta}
      aoTerminarAnimacao={ativa ? aoTerminarAnimacao : undefined}
      aoCarregar={ativa && anterior && !pronta ? () => {
        definirTroca((estado) => estado.atual.chave === chave ? { ...estado, pronta: true } : estado);
      } : undefined}
      aoTerminarTransicao={ativa && anterior && pronta ? () => {
        definirTroca((estado) => estado.atual.chave === chave ? { ...estado, anterior: undefined } : estado);
      } : undefined} />;
  });
}

export function DestaqueDoJogo({ jogo, classe, contexto, subtitulo, nivel: Titulo = 'h1', tituloRef, controles,
  efeitosReduzidos = false, aoTerminarAnimacao, imagens, children }: {
  jogo: DadosDoJogoOnline & { identificador?: number }; classe: string; contexto?: string; subtitulo?: string;
  nivel?: 'h1' | 'h2'; tituloRef?: Ref<HTMLHeadingElement>; controles?: ReactNode;
  efeitosReduzidos?: boolean; aoTerminarAnimacao?: () => void; imagens?: ImagensDoJogo; children?: ReactNode;
}) {
  const id = useId();
  const [comFoco, definirComFoco] = useState(false);
  const texto = useRef<HTMLDivElement>(null);
  const animarTroca = Boolean(controles) && !efeitosReduzidos;
  const chave = `${jogo.identificador ?? jogo.titulo}:${jogo.id_arte}:${jogo.id_capa}`;
  const edicao = jogo.edicao && jogo.titulo.endsWith(jogo.edicao) ? jogo.edicao : null;
  const nome = edicao ? jogo.titulo.slice(0, -edicao.length).trimEnd().replace(/\s+[—–-]$/, '') : jogo.titulo;
  const separador = nome.indexOf(': ');

  useLayoutEffect(() => {
    if (!animarTroca || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entrada = texto.current?.animate([{ opacity: 0.35, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
      { duration: 360, easing: 'ease-out' });
    return () => entrada?.cancel();
  }, [animarTroca, chave]);

  return (
    <header className={`destaque-de-jogo ${classe}`} aria-labelledby={id}
      onFocus={controles ? () => definirComFoco(true) : undefined}
      onBlur={controles ? (evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) definirComFoco(false);
      } : undefined}>
      <MidiaDoDestaque atual={{ chave, id_arte: jogo.id_arte, id_capa: jogo.id_capa,
        imagens: imagens ?? (temConquistasSteam(jogo) ? imagensIncluidasDoWitcher : undefined) }}
        animarTroca={animarTroca} aoTerminarAnimacao={aoTerminarAnimacao} />
      {controles}
      <div className="texto-destaque-de-jogo" ref={texto}>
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
