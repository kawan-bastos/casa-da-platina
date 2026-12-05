import catalogo from '../conteudo/conquistas-silent-hill-2.json' with { type: 'json' };
import roteiro from '../conteudo/roteiro-silent-hill-2.json' with { type: 'json' };
import type { Conquista, Etapa, Guia, ListaDeVerificacao, Pacote } from './pacotes';

export const idSteamDoSilentHill = 2124490;
export const caminhoDoSilentHill = '#/jogos/steam/2124490';
export const slugDoSilentHill = 'silent-hill-2-remake';
export const plataformasDoSilentHill = ['Steam', 'Xbox', 'PlayStation'];
export const jogoDoSilentHill = {
  identificador: 'guia-casa-silent-hill-2-steam-2124490',
  titulo: 'Silent Hill 2 Remake',
  descricao: 'Uma carta de Mary leva James Sunderland de volta a Silent Hill, onde a neblina esconde ruas vazias, monstros e pistas sobre o passado dos dois.',
  plataformas: plataformasDoSilentHill,
  id_aplicativo_steam: idSteamDoSilentHill,
};

export const fontesDoSilentHill = {
  steam: 'https://store.steampowered.com/app/2124490/',
  playstation: 'https://www.playstation.com/pt-br/games/silent-hill-2/',
  xbox: 'https://www.xbox.com/pt-br/games/store/SILENT-HILL-2/9PNVDQKPJRQV',
  dificuldade: 'https://www.powerpyx.com/silent-hill-2-remake-trophy-guide-roadmap/',
  tempo: 'https://www.trueachievements.com/game/Silent-Hill-2/achievements',
  listaSteam: 'https://www.exophase.com/game/silent-hill-2-steam/achievements/pt-BR/',
  listaXbox: 'https://www.exophase.com/game/silent-hill-2-xbox/achievements/',
  listaPlayStation: 'https://www.exophase.com/game/silent-hill-2-psn/trophies/pt-BR/',
  enigmas: 'https://www.silenthillmemories.net/sh2_remake/puzzle_solutions_en.htm',
  finais: 'https://www.silenthillmemories.net/sh2_remake/endings_en.htm',
  coletaveis: 'https://www.powerpyx.com/silent-hill-2-remake-collectible-guide-100-walkthrough/',
  video: 'https://www.youtube.com/watch?v=2SJtURpWQ68',
};

export const estimativasDoSilentHill = { dificuldade: { minimo: 3 }, tempo: { minimo: 20, maximo: 30 } };
export const arteDoSilentHill = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2124490/library_hero.jpg?t=1744248682';
export const capaDoSilentHill = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2124490/library_600x900_2x.jpg?t=1744248682';

const origemDasCapturas = 'https://gmedia.playstation.com/is/image/SIEPDC/';
const varianteDaGaleria = '?%24100px%24=';
export const capturasDoSilentHill = [
  { arquivo: 'silent-hill-2-screen-05-en-06oct22', descricao: 'Rua deserta de Silent Hill coberta de neblina.' },
  { arquivo: 'silent-hill-2-screenshot-hallway-en-29may24', descricao: 'James ilumina um manequim com a lanterna em um corredor escuro.' },
  { arquivo: 'silent-hill-2-screenshot-desk-en-29may24', descricao: 'James examina uma mesa de trabalho coberta de papéis.' },
].map(({ arquivo, descricao }) => ({ url: `${origemDasCapturas}${arquivo}${varianteDaGaleria}`, descricao }));

export const atualizacoesDoSilentHill = [
  { data: '2025-11-21', titulo: 'Lançamento · Xbox Series X|S e Xbox Play Anywhere',
    endereco: 'https://www.konami.com/games/us/en/topics/3041/' },
  { data: '2025-01-30', titulo: 'Patch 1.07 · Steam',
    endereco: 'https://steamcommunity.com/games/2124490/announcements/detail/521955971091660903?l=english' },
  { data: '2024-11-22', titulo: 'Patch 1.06 · PS5 e Steam',
    endereco: 'https://www.konami.com/games/silenthill/2r/news/jp/ja/update_106' },
  { data: '2024-10-25', titulo: 'Patch 1.05 · PS5 e Steam',
    endereco: 'https://www.konami.com/games/silenthill/2r/news/jp/ja/update_105' },
  { data: '2024-10-08', titulo: 'Lançamento · Steam e PS5', endereco: fontesDoSilentHill.playstation },
];

export const edicoesDoSilentHill = {
  steam: 'Steam · Windows',
  xbox: 'Xbox · Series X|S e Play Anywhere',
  playstation: 'PlayStation · PS5',
} as const;
export type PlataformaDoSilentHill = keyof typeof edicoesDoSilentHill;
export const chaveDaPlataformaDoSilentHill = 'casa-da-platina:silent-hill-2:plataforma-do-guia';
export const idsDeProgressoDoSilentHill = {
  steam: jogoDoSilentHill.identificador,
  xbox: 'guia-casa-silent-hill-2-xbox',
  playstation: 'guia-casa-silent-hill-2-ps5',
};
export function plataformaDoSilentHillSalva(armazenamento: Pick<Storage, 'getItem'>): PlataformaDoSilentHill {
  const valor = armazenamento.getItem(chaveDaPlataformaDoSilentHill);
  return valor === 'xbox' || valor === 'playstation' ? valor : 'steam';
}

const nomesDasListas: Readonly<Record<string, string>> = {
  memorandos: 'Memorandos', fotos: 'Fotos estranhas', vislumbres: 'Vislumbres do passado',
  combate: 'Contadores de combate e exploração', armas: 'Mortes com as cinco armas',
  'finais-normais': 'Finais da campanha normal', 'preparacao-plus': 'Desafios do Novo Jogo+',
  ritual: 'Itens de Rebirth', dog: 'Chave do cachorro', ufo: 'Gema azul e ativações', 'finais-plus': 'Finais do Novo Jogo+',
};
const prefixosDeColeta = new Set(['memorandos', 'fotos', 'vislumbres']);
export const capitulosDoSilentHill = roteiro.etapas;
const locais = new Map(capitulosDoSilentHill.map(({ id, titulo }) => [id, titulo]));
const contagemPorTipo = new Map<string, number>();

const tiposDeLista = Object.keys(nomesDasListas);
const listas: ListaDeVerificacao[] = [...roteiro.listas]
  .sort((a, b) => tiposDeLista.indexOf(a.tipo) - tiposDeLista.indexOf(b.tipo)).map(({ etapa, tipo, itens }) => {
  const id = `${tipo}-${etapa}`;
  const eColeta = prefixosDeColeta.has(tipo);
  return {
    identificador: id, titulo: eColeta ? `${nomesDasListas[tipo]} · ${locais.get(etapa)}` : nomesDasListas[tipo],
    dlc: null,
    itens: itens.map((texto, indice) => {
      const numero = (contagemPorTipo.get(tipo) ?? 0) + 1;
      contagemPorTipo.set(tipo, numero);
      return { identificador: `${id}-${indice + 1}`, texto: eColeta ? `${numero}. ${texto}` : texto, spoiler: null };
    }),
  };
});

const categoriasPorConquista: Readonly<Record<string, string>> = {
  archivist: 'memorandos', 'pieces-unarranged': 'fotos', echoes: 'vislumbres', 'james-of-all-trades': 'armas',
};

function montarGuia(plataforma: PlataformaDoSilentHill): Guia {
  const objetivos = catalogo.filter(({ id }) => plataforma === 'playstation' || id !== 'you-made-me-happy');
  const conquistas: Conquista[] = objetivos.map(({ id, titulo, ingles, texto }) => {
    const categoria = categoriasPorConquista[id];
    return {
      identificador: id, titulo,
      texto: plataforma === 'xbox' ? `${texto} Catálogo Xbox em inglês · ${id === 'the-best-friend' ? 'The Goodest Boi' : ingles}.` : texto,
      dlc: null, spoiler: null,
      listas: categoria ? listas.filter((lista) => lista.identificador.startsWith(`${categoria}-`))
        .map(({ identificador }) => identificador) : [],
    };
  });
  const etapas: Etapa[] = capitulosDoSilentHill.map(({ id, titulo, local, alerta }) => ({
    identificador: id, titulo: `${titulo} · ${local}`, texto: local, dlc: null, spoiler: null, pre_requisitos: [],
    alertas: [{ identificador: `aviso-${id}`, texto: alerta, tipo: 'perdivel', spoiler: null }],
    conquistas: objetivos.filter(({ etapa }) => etapa === id).map(({ id: conquista }) => conquista),
    listas: roteiro.listas.filter(({ etapa }) => etapa === id).map(({ tipo }) => `${tipo}-${id}`),
  }));
  return { etapas, conquistas, listas };
}

export const guiasDoSilentHill = {
  steam: montarGuia('steam'), xbox: montarGuia('xbox'), playstation: montarGuia('playstation'),
};

export const guiaPublicadoDoSilentHill = {
  versao_esquema: 2,
  manifesto: {
    identificador: 'casa-da-platina-silent-hill-2',
    versao_pacote: '1.0.0',
    fonte: { nome: 'Guia Casa da Platina', autoria: 'Casa da Platina', endereco: fontesDoSilentHill.coletaveis },
    licenca: { identificador: 'GPL-3.0-only', endereco: 'https://www.gnu.org/licenses/gpl-3.0.html' },
  },
  jogo: jogoDoSilentHill,
  guia: guiasDoSilentHill.steam,
  conteudos: [],
} satisfies Pacote;
