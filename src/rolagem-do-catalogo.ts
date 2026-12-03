import { useEffect, useRef } from 'react';

const pixelsPorSegundo = 32;
const atrasoParaRetomar = 120;
const pausaNasExtremidades = 550;

export function useRolagemDaFileira(quantidade: number, rolagemAutomatica: boolean) {
  const fileira = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rolagemAutomatica) return;
    const area = fileira.current;
    const lista = area?.querySelector('ul');
    if (!area || !lista) return;

    const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
    let visivel = false;
    let tocando = false;
    let indoParaADireita = true;
    let espera = 0;
    let trecho: { animacao: Animation; inicio: number; destino: number } | undefined;

    const parar = () => {
      window.clearTimeout(espera);
      if (!trecho) return;
      const { animacao, inicio, destino } = trecho;
      const progresso = animacao.effect?.getComputedTiming().progress ?? 0;
      const posicao = area.scrollLeft + inicio + (destino - inicio) * progresso;
      animacao.cancel();
      trecho = undefined;
      // A rolagem nativa assume a posição visual ao interagir com os cartões.
      area.scrollLeft = posicao;
    };

    const iniciar = () => {
      const limite = area.scrollWidth - area.clientWidth;
      if (limite <= 4 || !visivel || document.hidden || movimentoReduzido.matches || tocando
        || area.matches(':hover, :focus-within')) return;

      const inicio = area.scrollLeft;
      if (inicio <= 1) indoParaADireita = true;
      else if (inicio >= limite - 1) indoParaADireita = false;
      const destino = indoParaADireita ? limite : 0;
      area.scrollLeft = 0;
      const animacao = lista.animate(
        [{ transform: `translateX(${-inicio}px)` }, { transform: `translateX(${-destino}px)` }],
        { duration: Math.abs(destino - inicio) / pixelsPorSegundo * 1000, fill: 'both' },
      );
      trecho = { animacao, inicio, destino };
      animacao.onfinish = () => {
        if (trecho?.animacao !== animacao) return;
        indoParaADireita = destino === 0;
        programar(pausaNasExtremidades);
      };
    };

    function programar(atraso = atrasoParaRetomar) {
      parar();
      if (movimentoReduzido.matches) return;
      espera = window.setTimeout(iniciar, atraso);
    }

    const atualizar = () => programar();
    function iniciarToque(evento: PointerEvent) {
      if (evento.pointerType === 'mouse') return;
      tocando = true;
      parar();
    }

    function encerrarToque() {
      if (!tocando) return;
      tocando = false;
      programar(pausaNasExtremidades);
    }

    function focarCartao(evento: FocusEvent) {
      parar();
      if (evento.target instanceof HTMLElement) {
        evento.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    }

    const dimensoes = new ResizeObserver(atualizar);
    dimensoes.observe(area);
    const intersecao = new IntersectionObserver(([entrada]) => {
      visivel = entrada.intersectionRatio >= 0.25;
      atualizar();
    }, { threshold: 0.25 });
    intersecao.observe(area);

    const eventos = new AbortController();
    const opcoes = { signal: eventos.signal };
    area.addEventListener('pointerenter', parar, opcoes);
    area.addEventListener('pointerleave', atualizar, opcoes);
    area.addEventListener('focusin', focarCartao, opcoes);
    area.addEventListener('focusout', atualizar, opcoes);
    area.addEventListener('pointerdown', iniciarToque, opcoes);
    window.addEventListener('pointerup', encerrarToque, opcoes);
    window.addEventListener('pointercancel', encerrarToque, opcoes);
    document.addEventListener('visibilitychange', atualizar, opcoes);
    movimentoReduzido.addEventListener('change', atualizar, opcoes);

    return () => {
      parar();
      dimensoes.disconnect();
      intersecao.disconnect();
      eventos.abort();
    };
  }, [quantidade, rolagemAutomatica]);

  return fileira;
}
