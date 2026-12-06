import dados from '../conteudo/mapa-pomar-branco.json' with { type: 'json' };
import type { Mapa } from './pacotes';
import type { EdicaoPlayStation, PlataformaDoGuia } from './guia-do-witcher';

export const fonteDoMapaDoWitcher = dados.fonte;
export const mapasDoWitcher: Mapa[] = [{ ...dados, regioes: dados.regioes.map((regiao) => ({
  ...regiao, marcadores: regiao.marcadores.map((marcador) => ({
    ...marcador,
    // Esconde o ponto inteiro antes de buscas, filtros e contagem, como nos pacotes.
    spoiler: ['colecionaveis', 'tesouros', 'missoes', 'contratos'].includes(marcador.camada)
      ? { revelar_na_etapa: 'pomar-branco', texto: 'Este ponto revela uma descoberta ou atividade de Pomar Branco.' } : null,
  })),
})) }];

export function identificadorDoProgressoDoMapa(plataforma: PlataformaDoGuia, edicao: EdicaoPlayStation, conta?: number) {
  const perfil = plataforma === 'steam' ? `steam-${conta === undefined ? 'local' : `conta-${conta}`}`
    : plataforma === 'playstation' ? `playstation-${edicao}` : 'xbox-complete';
  return `mapa-the-witcher-3-${perfil}`;
}

export function passoDoMarcadorDoWitcher(camada: string, titulo: string) {
  if (camada === 'locais-de-poder') return 5;
  if (camada === 'contratos' || titulo.startsWith('Tomira')) return 6;
  if (titulo.startsWith('Aldert')) return 3;
  if (camada === 'gwent' || titulo.startsWith('Bram')) return 2;
  return undefined;
}

export function alvoDoPassoDoMapa(passo: number) {
  return `guia-etapa-pomar-branco-passo-${passo}`;
}

export function marcadorDoPassoDoWitcher(passo: number) {
  const marcadores = mapasDoWitcher[0].regioes[0].marcadores;
  if (passo === 6) return marcadores.find(({ camada }) => camada === 'contratos')?.identificador;
  if (passo === 1 || passo === 4) return marcadorDoPassoDoWitcher(passo === 1 ? 2 : 3);
  return marcadores.find((marcador) => passoDoMarcadorDoWitcher(marcador.camada, marcador.titulo) === passo)?.identificador;
}
