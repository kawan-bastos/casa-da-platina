import { useEffect, useRef, useState } from 'react';
import { currentMonitor, PhysicalPosition, PhysicalSize, primaryMonitor, type Window } from '@tauri-apps/api/window';
import { lerPreferenciaDoTamanho, salvarPreferenciaDoTamanho } from './preferencias-gerais';

function limitar(valor: number, minimo: number, maximo: number) {
  return Math.min(Math.max(minimo, valor), maximo);
}

async function restaurarTamanho(janela: Window) {
  const tamanho = lerPreferenciaDoTamanho()?.tamanho;
  if (!tamanho) return;

  const monitor = await currentMonitor() ?? await primaryMonitor();
  if (!monitor) return;
  const [interior, exterior, posicao] = await Promise.all([
    janela.innerSize(), janela.outerSize(), janela.outerPosition(),
  ]);
  const area = monitor.workArea;
  const bordaHorizontal = Math.max(0, exterior.width - interior.width);
  const bordaVertical = Math.max(0, exterior.height - interior.height);
  const largura = limitar(Math.round(tamanho.largura * monitor.scaleFactor), 1, Math.max(1, area.size.width - bordaHorizontal));
  const altura = limitar(Math.round(tamanho.altura * monitor.scaleFactor), 1, Math.max(1, area.size.height - bordaVertical));
  const x = limitar(posicao.x, area.position.x, Math.max(area.position.x, area.position.x + area.size.width - largura - bordaHorizontal));
  const y = limitar(posicao.y, area.position.y, Math.max(area.position.y, area.position.y + area.size.height - altura - bordaVertical));

  if (!lerPreferenciaDoTamanho()) return;
  await janela.setSize(new PhysicalSize(largura, altura));
  if (x !== posicao.x || y !== posicao.y) await janela.setPosition(new PhysicalPosition(x, y));
}

export function useTamanhoDaJanela(janela: Window | null, lembrar: boolean) {
  const restauracao = useRef<Promise<void> | null>(null);
  const [erro, definirErro] = useState(false);

  useEffect(() => {
    if (!janela || !lembrar) return;

    let vigente = true;
    let consultaAtual = 0;
    let espera = 0;

    const guardar = async () => {
      const consulta = ++consultaAtual;
      try {
        const [maximizada, telaCheia, minimizada, tamanho, escala] = await Promise.all([
          janela.isMaximized(), janela.isFullscreen(), janela.isMinimized(), janela.innerSize(), janela.scaleFactor(),
        ]);
        if (!vigente || consulta !== consultaAtual || maximizada || telaCheia || minimizada || !lerPreferenciaDoTamanho()) return;
        if (tamanho.width <= 0 || tamanho.height <= 0) return;
        salvarPreferenciaDoTamanho(true, { largura: tamanho.width / escala, altura: tamanho.height / escala });
        definirErro(false);
      } catch {
        if (vigente && consulta === consultaAtual) definirErro(true);
      }
    };

    function aoRedimensionar() {
      consultaAtual += 1;
      window.clearTimeout(espera);
      espera = window.setTimeout(() => void guardar(), 120);
    }

    restauracao.current ??= restaurarTamanho(janela);
    void restauracao.current.then(
      () => {
        if (!vigente) return;
        window.addEventListener('resize', aoRedimensionar);
        aoRedimensionar();
      },
      () => {
        if (!vigente) return;
        definirErro(true);
        window.addEventListener('resize', aoRedimensionar);
      },
    );

    return () => {
      vigente = false;
      window.clearTimeout(espera);
      window.removeEventListener('resize', aoRedimensionar);
    };
  }, [janela, lembrar]);

  return lembrar && erro;
}
