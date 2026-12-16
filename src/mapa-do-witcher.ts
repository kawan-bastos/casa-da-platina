import dados from '../conteudo/mapa-pomar-branco.json' with { type: 'json' };
import dadosDeVelen from '../conteudo/mapa-velen-novigrad.json' with { type: 'json' };
import dadosDeSkellige from '../conteudo/mapa-skellige.json' with { type: 'json' };
import dadosDeKaerMorhen from '../conteudo/mapa-kaer-morhen.json' with { type: 'json' };
import dadosDeToussaint from '../conteudo/mapa-toussaint.json' with { type: 'json' };
import descricoesDoWitcher from '../conteudo/descricoes-mapa-the-witcher-3.json' with { type: 'json' };
import type { Mapa } from './pacotes';
import type { EdicaoPlayStation, PlataformaDoGuia } from './guia-do-witcher';
import type { MapaPublicado, VinculoDoMapaDoWitcher } from './mapa-online';

export const fonteDoMapaDoWitcher = dados.fonte;
export const fonteDoMapaDeVelen = dadosDeVelen.fonte;
export const fonteDoMapaDeSkellige = dadosDeSkellige.fonte;
export const fonteDoMapaDeKaerMorhen = dadosDeKaerMorhen.fonte;
export const fonteDoMapaDeToussaint = dadosDeToussaint.fonte;
const pontosDeHeartsOfStone = new Set(dadosDeVelen.regioes[0].marcadores
  .filter((ponto) => 'expansao' in ponto && ponto.expansao === 'Hearts of Stone')
  .map(({ identificador }) => identificador));

export function ePontoDeHeartsOfStone(ponto: { identificador: string; expansao?: string }) {
  return ponto.expansao === 'Hearts of Stone' || pontosDeHeartsOfStone.has(ponto.identificador);
}

const pontosDeBloodAndWine = new Set(dadosDeToussaint.regioes[0].marcadores
  .filter((ponto) => ponto.expansao === 'Blood and Wine')
  .map(({ identificador }) => identificador));

export function ePontoDeBloodAndWine(ponto: { identificador: string; expansao?: string }) {
  return ponto.expansao === 'Blood and Wine' || pontosDeBloodAndWine.has(ponto.identificador);
}

const pontosComVinculos: readonly { identificador: string; titulo: string; guia?: VinculoDoMapaDoWitcher }[] = [
  ...dadosDeVelen.regioes[0].marcadores, ...dadosDeSkellige.regioes[0].marcadores,
  ...dadosDeKaerMorhen.regioes[0].marcadores, ...dadosDeToussaint.regioes[0].marcadores,
];
const descricoesDePomarBranco: Readonly<Partial<Record<string, string>>> = descricoesDoWitcher.regioes['pomar-branco'];
export const mapasDoWitcher: Mapa[] = [{ ...dados, titulo: 'The Witcher 3',
  camadas: [...new Map([...dados.camadas, ...dadosDeVelen.camadas, ...dadosDeSkellige.camadas, ...dadosDeKaerMorhen.camadas, ...dadosDeToussaint.camadas].map((camada) => [camada.identificador, camada])).values()],
  regioes: [...dados.regioes.map((regiao) => ({
    ...regiao, marcadores: regiao.marcadores.map((marcador) => ({
      ...marcador,
      texto: descricoesDePomarBranco[marcador.identificador] ?? marcador.texto,
      spoiler: null,
    })),
  })),
  ...dadosDeVelen.regioes, ...dadosDeSkellige.regioes, ...dadosDeKaerMorhen.regioes, ...dadosDeToussaint.regioes] }];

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

export function alvoDoPassoDoMapa(passo: number, capitulo = 'pomar-branco') {
  return `guia-etapa-${capitulo}-passo-${passo}`;
}

export function marcadorDoPassoDoWitcher(passo: number, capitulo = 'pomar-branco') {
  if (capitulo !== 'pomar-branco') return pontosComVinculos
    .find((ponto) => ponto.guia?.capitulo === capitulo && ponto.guia.passo === passo)?.identificador;
  const marcadores = mapasDoWitcher[0].regioes[0].marcadores;
  if (passo === 6) return marcadores.find(({ camada }) => camada === 'contratos')?.identificador;
  if (passo === 1 || passo === 4) return marcadorDoPassoDoWitcher(passo === 1 ? 2 : 3);
  return marcadores.find((marcador) => passoDoMarcadorDoWitcher(marcador.camada, marcador.titulo) === passo)?.identificador;
}

const pomarIncluido = new Map(mapasDoWitcher[0].regioes[0].marcadores.map((ponto) => [ponto.identificador, ponto]));
const vinculosIncluidos = new Map(pontosComVinculos.map((ponto) => [ponto.identificador, ponto.guia]));

export function vinculosDoMapaDoWitcher(mapa?: MapaPublicado) {
  const pontos: readonly { identificador: string; titulo: string; guia?: VinculoDoMapaDoWitcher }[] =
    mapa ? mapa.regioes.flatMap(({ marcadores }) => marcadores)
    : [...pomarIncluido.values(), ...pontosComVinculos];
  const vinculados: { identificador: string; titulo: string; guia: VinculoDoMapaDoWitcher }[] = pontos.flatMap((ponto) => {
    const { identificador, titulo } = ponto;
    const original = pomarIncluido.get(identificador);
    const passo = original ? passoDoMarcadorDoWitcher(original.camada, original.titulo) : undefined;
    const guia = passo ? { capitulo: 'pomar-branco', passo, listas: [] }
      : ponto.guia ?? vinculosIncluidos.get(identificador);
    return guia ? [{ identificador, titulo, guia }] : [];
  });
  const porPonto = new Map(vinculados.map(({ identificador, guia }) => [identificador, guia]));
  return {
    vinculoDoMarcadorDoWitcher: ({ identificador }: { identificador: string }) => porPonto.get(identificador),
    marcadoresDaListaDoWitcher: (lista: string) => vinculados.filter(({ guia }) => guia.listas.includes(lista)),
    marcadoresDoItemDoWitcher: (item: string) => vinculados.filter(({ guia }) => guia.itens?.includes(item)),
    marcadoresDoPassoDoWitcher: (passo: number, capitulo: string) => {
      const relacionado = capitulo === 'pomar-branco' ? passo === 1 ? 2 : passo === 4 ? 3 : passo : passo;
      return vinculados.filter(({ guia }) => guia.capitulo === capitulo && guia.passo === relacionado);
    },
    marcadoresDoCapituloDoWitcher: (capitulo: string) => vinculados.filter(({ guia }) => guia.capitulo === capitulo),
  };
}

export const { vinculoDoMarcadorDoWitcher, marcadoresDaListaDoWitcher, marcadoresDoItemDoWitcher,
  marcadoresDoPassoDoWitcher, marcadoresDoCapituloDoWitcher } = vinculosDoMapaDoWitcher();
