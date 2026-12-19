import anterior from '../conteudo/the-witcher-3-remastered.json' with { type: 'json' };
import roteiro from '../conteudo/roteiro-the-witcher-3.json' with { type: 'json' };
import variantes from '../conteudo/plataformas-the-witcher-3.json' with { type: 'json' };
import cartas from '../conteudo/cartas-de-gwent.json' with { type: 'json' };
import imagensDasCartas from '../conteudo/imagens-das-cartas-de-gwent.json' with { type: 'json' };
import receitasDoLobo from '../conteudo/receitas-lobo-kaer-morhen.json' with { type: 'json' };
import receitasDeGraoMestre from '../conteudo/receitas-grao-mestre-toussaint.json' with { type: 'json' };
import type { Conquista, Etapa, Guia, ItemDeLista, ListaDeVerificacao } from './pacotes';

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

const cartasPorCapitulo: Readonly<Partial<Record<string, readonly string[]>>> = {
  'pomar-branco': [
    'Catapult (1 de 2)', 'Blue Stripes Commando (3 de 3)', 'Crinfrid Reavers Dragon Hunter (1 de 3)',
    'Decoy (1 de 3)', 'Foltest: Lord Commander of the North', 'Zoltan Chivay', 'Foltest: The Siegemaster',
  ],
  velen: ['Sigismund Dijkstra', 'Vernon Roche', 'Letho of Gulet', 'Crone: Weavess', 'Eredin: Destroyer of Worlds'],
  novigrad: [
    'Dandelion', 'Milva', 'Vampire: Bruxa', 'Isengrim Faoiltiarna', 'John Natalis', 'Fringilla Vigo',
    'Geralt of Rivia', 'Foltest: The Steel-Forged', 'Emhyr var Emreis: The Relentless',
    'Francesca Findabair: Queen of Dol Blathanna', 'Eredin: Bringer of Death',
  ],
  skellige: [
    'Leshen', 'Draug', 'Mysterious Elf', 'Yaevinn', 'Vampire: Katakan', 'Emhyr var Emreis: The White Flame', 'Iorveth',
    'Arachas (1 de 3)', 'Arachas (2 de 3)', 'Arachas (3 de 3)', 'Fiend', 'Crone: Whispess', 'Thaler',
    'Werewolf', 'Elven Skirmisher (3 de 3)', 'Scorch (3 de 3)', 'Vampire: Ekimmara', 'Foglet', 'Ice Giant',
    'Vampire: Fleder', 'Ghoul (3 de 3)', 'Harpy', 'Nekker (2 de 3)', 'Botchling', 'Earth Elemental',
    'Eredin: Commander of the Red Riders', 'Scorch (2 de 3)',
  ],
  'hos-inicio': ['Cow'],
  'antes-ilha': ['Triss Merigold'],
  'hos-final': ['Olgierd von Everec', 'Toad'],
};
const normalizarChave = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/u, '');

function receitasDoGuia({ lista, pontos }: {
  lista: { identificador: string; titulo: string; dlc?: string };
  pontos: { local: string; receitas: { identificador: string; titulo: string }[] }[];
}) {
  const { identificador, titulo, dlc = null } = lista;
  return {
    lista: { identificador, titulo, dlc },
    pontos: pontos.map(({ local, receitas }) => ({
      local, receitas: receitas.map(({ identificador, titulo }) => ({ identificador, titulo })),
    })),
  };
}

export const dadosIncluidosDoRoteiroDoWitcher = {
  roteiro,
  variantes,
  cartas,
  imagensDasCartas: { raiz: imagensDasCartas.raiz, cartas: imagensDasCartas.cartas },
  receitasDoLobo: receitasDoGuia(receitasDoLobo),
  receitasDeGraoMestre: receitasDoGuia(receitasDeGraoMestre),
  zoltan: { etapa: etapaDaCartaDeZoltan, lista: listaDaCartaDeZoltan },
};

export type DadosDoRoteiroDoWitcher = typeof dadosIncluidosDoRoteiroDoWitcher;

function listaDasReceitas({ lista, pontos }: ReturnType<typeof receitasDoGuia>): ListaDeVerificacao {
  return {
    ...lista,
    itens: pontos.flatMap(({ local, receitas }) => receitas.map(({ identificador, titulo }) => ({
      identificador, texto: `${titulo} · ${local}. Confira a receita na fabricação.`, spoiler: null,
    }))),
  };
}

const niveisDasReceitasDoLobo = [
  { titulo: 'Básicas', sufixo: /-basicas?$/ },
  { titulo: 'Aprimoradas', sufixo: /-aprimoradas?$/ },
  { titulo: 'Superiores', sufixo: /-superior(?:es)?$/ },
];

export function agruparReceitasDoLoboPorNivel(lista: ListaDeVerificacao, itens: readonly ItemDeLista[]) {
  if (lista.identificador !== receitasDoLobo.lista.identificador) return undefined;

  const grupos = niveisDasReceitasDoLobo.map(({ titulo }) => ({ titulo, itens: [] as ItemDeLista[] }));
  const outras = { titulo: 'Outras receitas', itens: [] as ItemDeLista[] };
  for (const item of itens) {
    const nivel = niveisDasReceitasDoLobo.findIndex(({ sufixo }) => sufixo.test(item.identificador));
    const grupo = grupos[nivel] ?? outras;
    grupo.itens.push(item);
  }
  return [...grupos, outras].filter((grupo) => grupo.itens.length > 0);
}

export function prepararRoteiroDoWitcher({ roteiro, variantes, cartas, imagensDasCartas, receitasDoLobo,
  receitasDeGraoMestre, zoltan }: DadosDoRoteiroDoWitcher) {
  const etapas: Etapa[] = roteiro.etapas.map((etapa) => ({
    ...etapa,
    alertas: etapa.alertas.map((alerta) => ({
      ...alerta, tipo: alerta.tipo === 'perdivel' ? 'perdivel' : 'ponto_de_nao_retorno',
    })),
  }));
  const listasDeCartas = new Map<string, ListaDeVerificacao>();
  const imagensDosColecionaveis = new Map<string, string>();
  const arquivosDasCartas: Readonly<Partial<Record<string, string>>> = imagensDasCartas.cartas;

  for (const [chaveAnterior, nome, faccao, grupo, origem] of cartas) {
    const identificador = `gwent-cartas-${normalizarChave(faccao)}-${normalizarChave(grupo)}`;
    const lista = listasDeCartas.get(identificador) ?? {
      identificador, titulo: `${faccao} · ${grupo}`, dlc: grupo === 'Jogo base' || grupo === 'Bônus' ? null : grupo, itens: [],
    };
    const idDoItem = `${identificador}-${normalizarChave(chaveAnterior)}`;
    const arquivoDaImagem = arquivosDasCartas[chaveAnterior];
    if (arquivoDaImagem) imagensDosColecionaveis.set(idDoItem, `${imagensDasCartas.raiz}${arquivoDaImagem}`);
    lista.itens.push({
      identificador: idDoItem,
      texto: `${nome} · ${origem}`,
      spoiler: null,
      ...(origem === 'Baralho inicial' && { automatico: true }),
    });
    listasDeCartas.set(identificador, lista);
  }

  const listas = [
    zoltan.lista, ...roteiro.listas, listaDasReceitas(receitasDoLobo), listaDasReceitas(receitasDeGraoMestre),
    ...Array.from(listasDeCartas.values()).sort((primeira, segunda) => primeira.titulo.localeCompare(segunda.titulo, 'pt-BR')),
  ];

  function colecionaveisDoCapituloDoWitcher(etapa: Etapa) {
    const chaves = cartasPorCapitulo[etapa.identificador] ?? [];
    const idsDasCartas = new Set(cartas.filter(([chave, , , grupo]) => chaves.includes(chave)
      || (etapa.identificador === 'baw-limpeza' && grupo === 'Blood and Wine'))
      .map(([chave, , faccao, grupo]) => `gwent-cartas-${normalizarChave(faccao)}-${normalizarChave(grupo)}-${normalizarChave(chave)}`));
    return listas.flatMap((lista) => {
      if (etapa.listas.includes(lista.identificador) && ['hos-ofier-lista', 'baw-diagramas', receitasDoLobo.lista.identificador, receitasDeGraoMestre.lista.identificador].includes(lista.identificador)) return [lista];
      const itens = lista.itens.filter(({ identificador }) => idsDasCartas.has(identificador));
      return itens.length ? [{ ...lista, itens }] : [];
    });
  }

  const etapasComGwent = etapas.flatMap((etapa) => etapa.identificador === 'velen' ? [zoltan.etapa, etapa] : [etapa]);
  const conquistasDoXbox: Readonly<Record<string, { titulo: string; gamerscore: number }>> = variantes.xbox;
  const trofeusDoPlayStation: Readonly<Record<string, { titulo: string; grau: string }>> = variantes.playstation;

  const guiasDoWitcher: Record<PlataformaDoGuia, GuiaDoWitcher> = {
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

  return {
    guiasDoWitcher,
    colecionaveisDoCapituloDoWitcher,
    imagemDoColecionavelDoWitcher: (identificador: string) => imagensDosColecionaveis.get(identificador),
  };
}

export const { guiasDoWitcher, imagemDoColecionavelDoWitcher, colecionaveisDoCapituloDoWitcher } =
  prepararRoteiroDoWitcher(dadosIncluidosDoRoteiroDoWitcher);
