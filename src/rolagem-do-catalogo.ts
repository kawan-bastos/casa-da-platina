import { useEffect, useRef, useState } from 'react';

const pixelsPorSegundo = 24;
const intervaloEmMilissegundos = 2200;

export function useRolagemDaFileira(quantidade: number) {
  const fileira = useRef<HTMLUListElement>(null);
  const [disponivel, definirDisponibilidade] = useState(false);
  const [pausada, definirPausa] = useState(false);

  useEffect(() => {
    const lista = fileira.current;
    if (!lista) {
      definirDisponibilidade(false);
      return;
    }

    const elemento = lista;
    const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
    let visivel = false;
    let tocando = false;
    let quadro = 0;
    let limite = 0;
    let posicao = 0;
    let sentido = 1;
    let retomarEm = 0;
    let instanteAnterior = 0;

    function rolar(instante: number) {
      if (instante >= retomarEm) {
        const decorrido = Math.min(instante - instanteAnterior, 50);
        posicao = Math.max(0, Math.min(limite, posicao + sentido * pixelsPorSegundo * decorrido / 1000));
        elemento.scrollLeft = Math.round(posicao);
        if (posicao === 0 || posicao === limite) {
          sentido = posicao === 0 ? 1 : -1;
          retomarEm = instante + intervaloEmMilissegundos;
        }
      }
      instanteAnterior = instante;
      quadro = requestAnimationFrame(rolar);
    }

    function atualizar() {
      cancelAnimationFrame(quadro);
      if (!visivel || document.hidden || movimentoReduzido.matches || pausada || limite <= 4 || tocando
        || elemento.matches(':hover, :focus-within')) return;
      posicao = elemento.scrollLeft;
      if (posicao <= 1) sentido = 1;
      if (posicao >= limite - 1) sentido = -1;
      instanteAnterior = performance.now();
      retomarEm = instanteAnterior + intervaloEmMilissegundos;
      quadro = requestAnimationFrame(rolar);
    }

    function medir() {
      limite = elemento.scrollWidth - elemento.clientWidth;
      definirDisponibilidade(limite > 4 && !movimentoReduzido.matches);
      atualizar();
    }

    function iniciarToque(evento: PointerEvent) {
      if (evento.pointerType === 'mouse') return;
      tocando = true;
      atualizar();
    }

    function encerrarToque() {
      if (!tocando) return;
      tocando = false;
      atualizar();
    }

    const dimensoes = new ResizeObserver(medir);
    dimensoes.observe(elemento);
    const intersecao = new IntersectionObserver(([entrada]) => {
      visivel = entrada.intersectionRatio >= 0.25;
      atualizar();
    }, { threshold: 0.25 });
    intersecao.observe(elemento);
    medir();

    const interacoes = ['pointerenter', 'pointerleave', 'focusin', 'focusout'] as const;
    for (const evento of interacoes) elemento.addEventListener(evento, atualizar);
    elemento.addEventListener('pointerdown', iniciarToque);
    window.addEventListener('pointerup', encerrarToque);
    window.addEventListener('pointercancel', encerrarToque);
    document.addEventListener('visibilitychange', atualizar);
    movimentoReduzido.addEventListener('change', medir);

    return () => {
      cancelAnimationFrame(quadro);
      dimensoes.disconnect();
      intersecao.disconnect();
      for (const evento of interacoes) elemento.removeEventListener(evento, atualizar);
      elemento.removeEventListener('pointerdown', iniciarToque);
      window.removeEventListener('pointerup', encerrarToque);
      window.removeEventListener('pointercancel', encerrarToque);
      document.removeEventListener('visibilitychange', atualizar);
      movimentoReduzido.removeEventListener('change', medir);
    };
  }, [quantidade, pausada]);

  return { fileira, disponivel, pausada, alternarPausa: () => definirPausa((atual) => !atual) };
}
