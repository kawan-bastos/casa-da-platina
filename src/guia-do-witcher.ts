import anterior from '../conteudo/the-witcher-3-remastered.json' with { type: 'json' };
import roteiro from '../conteudo/roteiro-the-witcher-3.json' with { type: 'json' };
import variantes from '../conteudo/plataformas-the-witcher-3.json' with { type: 'json' };
import cartas from '../conteudo/cartas-de-gwent.json' with { type: 'json' };
import type { Conquista, Etapa, Guia, ListaDeVerificacao } from './pacotes';

export const nomesDasPlataformasDoGuia = { steam: 'Steam', xbox: 'Xbox', playstation: 'PlayStation' } as const;
export type PlataformaDoGuia = keyof typeof nomesDasPlataformasDoGuia;
export const edicoesPlayStation = { ps5: 'PS5 · Remastered', ps4: 'PS4 · Complete Edition / GOTY' } as const;
export type EdicaoPlayStation = keyof typeof edicoesPlayStation;

const chaveDaPlataforma = 'casa-da-platina:the-witcher-3:plataforma-do-guia';
const chaveDaEdicao = 'casa-da-platina:the-witcher-3:edicao-playstation';

export function lerEscolhaDoGuia(armazenamento: Pick<Storage, 'getItem'>) {
  const plataforma = armazenamento.getItem(chaveDaPlataforma);
  const edicao = armazenamento.getItem(chaveDaEdicao);
  return {
    plataforma: plataforma === 'xbox' || plataforma === 'playstation' ? plataforma : 'steam',
    edicao: edicao === 'ps4' ? edicao : 'ps5',
  } satisfies { plataforma: PlataformaDoGuia; edicao: EdicaoPlayStation };
}

export function guardarEscolhaDoGuia(armazenamento: Pick<Storage, 'setItem'>,
  plataforma: PlataformaDoGuia, edicao: EdicaoPlayStation) {
  armazenamento.setItem(chaveDaPlataforma, plataforma);
  armazenamento.setItem(chaveDaEdicao, edicao);
}

export const identificadoresDoProgressoDoGuia = {
  steam: anterior.jogo.identificador,
  xbox: 'guia-casa-the-witcher-3-xbox-complete',
  ps5: 'guia-casa-the-witcher-3-playstation-5',
  ps4: 'guia-casa-the-witcher-3-playstation-4-complete',
} as const;

export const etapaDaCartaDeZoltan = anterior.guia.etapas[0];
export const listaDaCartaDeZoltan = anterior.guia.listas[0];
export const conquistaDaPlatina = 'o-limite-das-possibilidades';

type ConquistaDoWitcher = Conquista & { gamerscore?: number; grau?: string };
type GuiaDoWitcher = Omit<Guia, 'conquistas'> & { conquistas: ConquistaDoWitcher[] };

const etapas: Etapa[] = roteiro.etapas.map((etapa) => ({
  ...etapa,
  alertas: etapa.alertas.map((alerta) => ({
    ...alerta, tipo: alerta.tipo === 'perdivel' ? 'perdivel' : 'ponto_de_nao_retorno',
  })),
}));
const listasDeCartas = new Map<string, ListaDeVerificacao>();
const normalizarChave = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/u, '');

for (const [chaveAnterior, nome, faccao, grupo, origem] of cartas) {
  const identificador = `gwent-cartas-${normalizarChave(faccao)}-${normalizarChave(grupo)}`;
  const lista = listasDeCartas.get(identificador) ?? {
    identificador, titulo: `${faccao} · ${grupo}`, dlc: grupo === 'Jogo base' || grupo === 'Bônus' ? null : grupo, itens: [],
  };
  lista.itens.push({
    identificador: `${identificador}-${normalizarChave(chaveAnterior)}`,
    texto: `${nome} · ${origem}`,
    spoiler: null,
    ...(origem === 'Baralho inicial' && { automatico: true }),
  });
  listasDeCartas.set(identificador, lista);
}
const listas = [
  listaDaCartaDeZoltan, ...roteiro.listas,
  ...Array.from(listasDeCartas.values()).sort((primeira, segunda) => primeira.titulo.localeCompare(segunda.titulo, 'pt-BR')),
];
const etapasComGwent = etapas.flatMap((etapa) => etapa.identificador === 'velen' ? [etapaDaCartaDeZoltan, etapa] : [etapa]);
const conquistasDoXbox: Readonly<Record<string, { titulo: string; gamerscore: number }>> = variantes.xbox;
const trofeusDoPlayStation: Readonly<Record<string, { titulo: string; grau: string }>> = variantes.playstation;

export const guiasDoWitcher: Record<PlataformaDoGuia, GuiaDoWitcher> = {
  steam: {
    etapas: etapasComGwent.map((etapa) => ({
      ...etapa, conquistas: etapa.conquistas.filter((id) => id !== conquistaDaPlatina),
    })),
    conquistas: roteiro.conquistas.filter(({ identificador_conquista_steam }) => identificador_conquista_steam),
    listas,
  },
  xbox: prepararGuiaDeConsole(conquistasDoXbox),
  playstation: prepararGuiaDeConsole(trofeusDoPlayStation),
};

function prepararGuiaDeConsole(metadados: Readonly<Record<string, Partial<ConquistaDoWitcher>>>): GuiaDoWitcher {
  return {
    etapas: etapasComGwent.map((etapa) => ({
      ...etapa, conquistas: etapa.conquistas.filter((id) => Object.hasOwn(metadados, id)),
    })),
    conquistas: roteiro.conquistas.flatMap(({ identificador_conquista_steam: _chaveSteam, ...conquista }) =>
      Object.hasOwn(metadados, conquista.identificador) ? [{ ...conquista, ...metadados[conquista.identificador] }] : []),
    listas,
  };
}
