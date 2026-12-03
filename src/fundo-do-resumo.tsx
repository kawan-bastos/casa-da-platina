import { useEffect, useRef } from 'react';
import fragmento from './shader-do-progresso.frag?raw';

const vertices = `
  attribute vec2 posicao;
  void main() {
    gl_Position = vec4(posicao, 0.0, 1.0);
  }
`;

const intervaloDoQuadro = 1000 / 30;
const limiteDePixels = 440_000;

function compilar(gl: WebGLRenderingContext, tipo: number, codigo: string) {
  const shader = gl.createShader(tipo);
  if (!shader) return null;
  gl.shaderSource(shader, codigo);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function prepararDesenho(gl: WebGLRenderingContext) {
  const programa = gl.createProgram();
  const geometria = gl.createBuffer();
  const vertice = compilar(gl, gl.VERTEX_SHADER, vertices);
  const cor = compilar(gl, gl.FRAGMENT_SHADER, fragmento);
  function liberar() {
    gl.deleteBuffer(geometria);
    gl.deleteProgram(programa);
  }
  if (programa && geometria && vertice && cor) {
    gl.attachShader(programa, vertice);
    gl.attachShader(programa, cor);
    gl.linkProgram(programa);
  }
  gl.deleteShader(vertice);
  gl.deleteShader(cor);
  if (!programa || !geometria || !vertice || !cor || !gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    liberar();
    return null;
  }

  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, geometria);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const posicao = gl.getAttribLocation(programa, 'posicao');
  gl.enableVertexAttribArray(posicao);
  gl.vertexAttribPointer(posicao, 2, gl.FLOAT, false, 0, 0);
  const resolucao = gl.getUniformLocation(programa, 'resolucao');
  const tempo = gl.getUniformLocation(programa, 'tempo');
  const cursor = gl.getUniformLocation(programa, 'cursor');

  return {
    desenhar(largura: number, altura: number, segundos: number, x: number, y: number, intensidade: number) {
      gl.viewport(0, 0, largura, altura);
      gl.uniform2f(resolucao, largura, altura);
      gl.uniform1f(tempo, segundos);
      gl.uniform3f(cursor, x, y, intensidade);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    liberar,
  };
}

export function FundoDoResumo() {
  const referencia = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = referencia.current;
    const painel = canvas?.parentElement;
    const gl = canvas?.getContext('webgl', { antialias: false, depth: false });
    if (!canvas || !painel || !gl) return;

    const superficie = canvas;
    const reduzirMovimento = matchMedia('(prefers-reduced-motion: reduce)');
    let desenho = prepararDesenho(gl);
    let visivel = false;
    let quadro = 0;
    let ultimoQuadro: number | null = null;
    let tempo = 0;
    let x = 0;
    let y = 0;
    let intensidade = 0;
    let alvoX = 0;
    let alvoY = 0;
    let alvoIntensidade = 0;

    function agendar() {
      if (!quadro && desenho && visivel && !document.hidden) quadro = requestAnimationFrame(renderizar);
    }

    function pausar() {
      cancelAnimationFrame(quadro);
      quadro = 0;
      ultimoQuadro = null;
    }

    function renderizar(agora: number) {
      quadro = 0;
      if (!desenho || !visivel || document.hidden) return;
      const estatico = reduzirMovimento.matches;
      const intervalo = ultimoQuadro === null ? 0 : agora - ultimoQuadro;
      if (!estatico && ultimoQuadro !== null && intervalo < intervaloDoQuadro - 1) {
        agendar();
        return;
      }
      ultimoQuadro = agora;
      if (!estatico) {
        const passo = Math.min(intervalo, 100) / 1000;
        const ajuste = 1 - Math.exp(-12 * passo);
        tempo += passo * 0.86;
        x += (alvoX - x) * ajuste;
        y += (alvoY - y) * ajuste;
        intensidade += (alvoIntensidade - intensidade) * ajuste;
      }
      desenho.desenhar(superficie.width, superficie.height, tempo, x, y, estatico ? 0 : intensidade);
      if (!superficie.hasAttribute('data-renderizado')) superficie.setAttribute('data-renderizado', '');
      if (!estatico) agendar();
    }

    function redimensionar() {
      const { clientWidth: largura, clientHeight: altura } = superficie;
      if (!largura || !altura) return;
      const escala = Math.min(devicePixelRatio, 1.5, Math.sqrt(limiteDePixels / (largura * altura)));
      const pixelsX = Math.max(1, Math.floor(largura * escala));
      const pixelsY = Math.max(1, Math.floor(altura * escala));
      if (superficie.width !== pixelsX) superficie.width = pixelsX;
      if (superficie.height !== pixelsY) superficie.height = pixelsY;
      agendar();
    }

    function moverCursor(evento: PointerEvent) {
      if (reduzirMovimento.matches) return;
      const { left, bottom, width, height } = superficie.getBoundingClientRect();
      if (!width || !height) return;
      alvoX = (evento.clientX - left) / width - 0.5;
      alvoY = (bottom - evento.clientY) / height - 0.5;
      alvoIntensidade = 1;
    }

    function retirarCursor() { alvoIntensidade = 0; }

    function atualizarVisibilidade() {
      if (visivel && !document.hidden) agendar();
      else pausar();
    }

    function perderContexto(evento: Event) {
      evento.preventDefault();
      pausar();
      desenho = null;
      superficie.removeAttribute('data-renderizado');
    }

    const restaurarContexto = () => {
      desenho = prepararDesenho(gl);
      redimensionar();
    };

    const tamanho = new ResizeObserver(redimensionar);
    const intersecao = new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      atualizarVisibilidade();
    });
    tamanho.observe(superficie);
    intersecao.observe(superficie);
    redimensionar();
    painel.addEventListener('pointermove', moverCursor, { passive: true });
    painel.addEventListener('pointerleave', retirarCursor);
    superficie.addEventListener('webglcontextlost', perderContexto);
    superficie.addEventListener('webglcontextrestored', restaurarContexto);
    document.addEventListener('visibilitychange', atualizarVisibilidade);
    reduzirMovimento.addEventListener('change', agendar);

    return () => {
      pausar();
      tamanho.disconnect();
      intersecao.disconnect();
      painel.removeEventListener('pointermove', moverCursor);
      painel.removeEventListener('pointerleave', retirarCursor);
      superficie.removeEventListener('webglcontextlost', perderContexto);
      superficie.removeEventListener('webglcontextrestored', restaurarContexto);
      document.removeEventListener('visibilitychange', atualizarVisibilidade);
      reduzirMovimento.removeEventListener('change', agendar);
      desenho?.liberar();
      superficie.removeAttribute('data-renderizado');
    };
  }, []);

  return <canvas className="fundo-do-resumo" ref={referencia} aria-hidden="true" />;
}
