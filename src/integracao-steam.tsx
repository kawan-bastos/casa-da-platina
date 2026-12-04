import { caminhoDoPiloto } from './guia-publicado';
import { SituacaoDaPlatinaSteam, useRastreamentoSteam } from './rastreamento-steam';

export const caminhoDaSteam = '#/steam';

export function acompanharConexao(notificar: () => void) {
  window.addEventListener('online', notificar);
  window.addEventListener('offline', notificar);
  return () => {
    window.removeEventListener('online', notificar);
    window.removeEventListener('offline', notificar);
  };
}

export function lerConexao() {
  return navigator.onLine;
}

export function IntegracaoSteam() {
  const { ativo } = useRastreamentoSteam();
  return (
    <section className="painel" aria-labelledby="titulo-rastreamento-steam">
      <h2 id="titulo-rastreamento-steam">Rastreamento local da Steam</h2>
      {!ativo && <p>Para acompanhar suas conquistas, abra a página de The Witcher 3 e escolha <strong>Iniciar platina</strong>.</p>}
      <SituacaoDaPlatinaSteam />
      <a className="ligacao-inicio" href={caminhoDoPiloto}>Abrir página de The Witcher 3</a>
    </section>
  );
}
