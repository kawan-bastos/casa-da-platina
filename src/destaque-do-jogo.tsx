import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { temConquistasSteam, useImagemDoJogoOnline, type DadosDoJogoOnline } from './jogos-do-catalogo';
import './destaque-do-jogo.css';

type ImagensDoJogo = { capa?: string; destaque?: string };
type Midia = Pick<DadosDoJogoOnline, 'id_arte' | 'id_capa'> & {
  chave: string;
  imagens?: ImagensDoJogo;
  usarCapaComoFundo: boolean;
};
const intervaloDaRotacao = 4600;

function ImagensDoDestaque({ midia, anterior, entrando, pronta, aoCarregar, aoTerminarTransicao }: {
  midia: Midia; anterior: boolean; entrando: boolean; pronta: boolean; aoCarregar?: () => void;
  aoTerminarTransicao?: () => void;
}) {
  const panoramica = useImagemDoJogoOnline({ identificador: midia.id_arte, panoramica: true,
    incluida: midia.imagens?.destaque });
  const original = useImagemDoJogoOnline({ identificador: midia.id_capa, incluida: midia.imagens?.capa });

  return (
    <>
      <div className="cenario-destaque-de-jogo" aria-hidden="true"
        data-anterior={anterior || undefined} data-entrada={entrando || undefined} data-pronta={pronta || undefined}
        onTransitionEnd={(evento) => {
          if (evento.target === evento.currentTarget && evento.propertyName === 'opacity') aoTerminarTransicao?.();
        }}>
        {midia.usarCapaComoFundo && !panoramica.url && original.url && <img className="fundo-destaque-de-jogo" src={original.url} alt=""
          onLoad={!midia.id_arte || panoramica.url === null ? aoCarregar : undefined} />}
        {panoramica.url && <img className="paisagem-destaque-de-jogo" src={panoramica.url} alt=""
          onLoad={aoCarregar} onError={panoramica.indicarFalha} />}
      </div>
      {original.url && <img className="capa-destaque-de-jogo" data-anterior={anterior || undefined}
        data-ocultar={entrando && !pronta || undefined} src={original.url} alt="" onError={original.indicarFalha} />}
    </>
  );
}

function MidiaDoDestaque({ atual, animarTroca }: { atual: Midia; animarTroca: boolean }) {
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
      aoCarregar={ativa && anterior && !pronta ? () => {
        definirTroca((estado) => estado.atual.chave === chave ? { ...estado, pronta: true } : estado);
      } : undefined}
      aoTerminarTransicao={ativa && anterior && pronta ? () => {
        definirTroca((estado) => estado.atual.chave === chave ? { ...estado, anterior: undefined } : estado);
      } : undefined} />;
  });
}

export function DestaqueDoJogo({ jogo, classe, contexto, subtitulo, nivel: Titulo = 'h1', tituloRef, controles,
  aoAvancarAutomaticamente, imagens, usarCapaComoFundo = true, children }: {
  jogo: DadosDoJogoOnline & { identificador?: number }; classe: string; contexto?: string; subtitulo?: string;
  nivel?: 'h1' | 'h2'; tituloRef?: Ref<HTMLHeadingElement>; controles?: ReactNode;
  aoAvancarAutomaticamente?: () => void; imagens?: ImagensDoJogo; usarCapaComoFundo?: boolean; children?: ReactNode;
}) {
  const id = useId();
  const [comFoco, definirComFoco] = useState(false);
  const [comPonteiro, definirComPonteiro] = useState(false);
  const texto = useRef<HTMLDivElement>(null);
  const animarTroca = Boolean(controles);
  const chave = `${jogo.identificador ?? jogo.titulo}:${jogo.id_arte}:${jogo.id_capa}`;
  const edicao = jogo.edicao && jogo.titulo.endsWith(jogo.edicao) ? jogo.edicao : null;
  const nome = edicao ? jogo.titulo.slice(0, -edicao.length).trimEnd().replace(/\s+[—–-]$/, '') : jogo.titulo;
  const separador = nome.indexOf(': ');

  useEffect(() => {
    if (!aoAvancarAutomaticamente || !animarTroca || comFoco || comPonteiro) return;
    const avancar = aoAvancarAutomaticamente;
    const reduzirMovimento = matchMedia('(prefers-reduced-motion: reduce)');
    const podeAvancar = () => !document.hidden && !reduzirMovimento.matches;
    let espera: number | undefined;

    function agendar() {
      window.clearTimeout(espera);
      if (!podeAvancar()) return;
      espera = window.setTimeout(() => {
        if (podeAvancar()) avancar();
      }, intervaloDaRotacao);
    }

    agendar();
    document.addEventListener('visibilitychange', agendar);
    reduzirMovimento.addEventListener('change', agendar);
    return () => {
      window.clearTimeout(espera);
      document.removeEventListener('visibilitychange', agendar);
      reduzirMovimento.removeEventListener('change', agendar);
    };
  }, [aoAvancarAutomaticamente, animarTroca, chave, comFoco, comPonteiro]);

  useLayoutEffect(() => {
    if (!animarTroca || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entrada = texto.current?.animate([{ opacity: 0.35 }, { opacity: 1 }],
      { duration: 220, easing: 'ease-out' });
    return () => entrada?.cancel();
  }, [animarTroca, chave]);

  return (
    <header className={`destaque-de-jogo ${classe}`} aria-labelledby={id}
      onPointerEnter={aoAvancarAutomaticamente ? (evento) => definirComPonteiro(evento.pointerType !== 'touch') : undefined}
      onPointerLeave={aoAvancarAutomaticamente ? () => definirComPonteiro(false) : undefined}
      onFocus={controles ? () => definirComFoco(true) : undefined}
      onBlur={controles ? (evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) definirComFoco(false);
      } : undefined}>
      <MidiaDoDestaque atual={{ chave, id_arte: jogo.id_arte, id_capa: jogo.id_capa, usarCapaComoFundo,
        imagens: imagens ?? (temConquistasSteam(jogo) ? imagensIncluidasDoWitcher : undefined) }}
        animarTroca={animarTroca} />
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
