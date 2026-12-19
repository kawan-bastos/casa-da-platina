import catalogo from '../conteudo/conquistas-silent-hill-2.json' with { type: 'json' };
import iconesPublicos from '../conteudo/icones-das-conquistas-do-silent-hill.json' with { type: 'json' };
import roteiroIncluido from '../conteudo/roteiro-silent-hill-2.json' with { type: 'json' };
import catalogoDosGuias from '../conteudo/catalogo-dos-guias.json' with { type: 'json' };
import type { ResumoDeGuiaOnline } from './catalogo-dos-guias-online';
import type { Conquista, Etapa, Guia, ListaDeVerificacao, Pacote } from './pacotes';

export const resumoDoSilentHill: ResumoDeGuiaOnline = catalogoDosGuias.guias.find(({ id }) => id === 'silent-hill-2-remake')!;
export const idSteamDoSilentHill = 2124490;
export const idDaPlatinaDoSilentHill = 'you-made-me-happy';
export const caminhoDoSilentHill = '#/jogos/steam/2124490';
export const slugDoSilentHill = 'silent-hill-2--1';
export const plataformasDoSilentHill = resumoDoSilentHill.plataformas;
export const jogoDoSilentHill = {
  identificador: 'guia-casa-silent-hill-2-steam-2124490',
  titulo: resumoDoSilentHill.titulo,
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
  enigmas: 'https://www.silenthillmemories.net/sh2_remake/puzzles_en.htm',
  finais: 'https://www.silenthillmemories.net/sh2_remake/endings_en.htm',
  coletaveis: 'https://www.powerpyx.com/silent-hill-2-remake-collectible-guide-100-walkthrough/',
  video: 'https://www.youtube.com/watch?v=2SJtURpWQ68',
};

export const estimativasDoSilentHill = resumoDoSilentHill.estimativas;
export const arteDoSilentHill = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2124490/library_hero.jpg?t=1744248682';
export const capaDoSilentHill = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2124490/library_600x900_2x.jpg?t=1744248682';

const objetivosPublicos = new Set([
  'you-never-know', 'shattered', 'blunt-force-trauma', 'no-big-deal', 'merciless',
  'i-saw-that-town', 'faster-than-fog', 'radio-silence', 'as-close-as-you-like', 'archivist',
]);

export function podeOcultarConquistaDoSilentHill(id: string) {
  return !objetivosPublicos.has(id);
}

const origemDasCapturas = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2124490/';
export const capturasDoSilentHill = [
  { arquivo: 'ss_002b780c7a34d50f186456adcc87dc6012741f97', descricao: 'James caminha por uma rua de Silent Hill coberta de neblina.' },
  { arquivo: 'ss_b20363454a190d737e5ff8e6410d66f0034bd807', descricao: 'Mirante com o carro de James no estacionamento, a mureta e o prédio dos banheiros.' },
  { arquivo: 'ss_1fdda21610fa23d0ce20b5c44fab8aebd509c5cb', descricao: 'James empunha uma tábua diante de um inimigo na rua.' },
  { arquivo: 'ss_7ba4f2993853179e3049a7f56d7b690b892f33bf', descricao: 'Um carro verde está estacionado em uma rua molhada, cercada de neblina.' },
  { arquivo: 'ss_b400fbaacc414f558551594c046ec2a941260ad7', descricao: 'James avista uma criatura no corredor, perto da porta do quarto M4.' },
  { arquivo: 'ss_313dec3dcd7aa9063de8ed68a9cc61901365deef', descricao: 'James encontra uma marca vermelha sobre a mesa de um escritório abandonado.' },
  { arquivo: 'ss_1a5e45381c91088531798b409888a147bc3b30c1', descricao: 'James aponta a arma para uma enfermeira em um corredor escuro.' },
].map(({ arquivo, descricao }) => ({ url: `${origemDasCapturas}${arquivo}.1920x1080.jpg?t=1744248682`, descricao }));

export const atualizacoesDoSilentHill = [
  { data: '2026-11-10', titulo: 'Patch 1.08 · PS5 e PS5 Pro',
    resumo: 'Corrige problemas no modo Desempenho, melhora iluminação e sombras e corrige falhas ao obter alguns itens.',
    endereco: 'https://www.konami.com/games/silenthill/2r/news/jp/ja/update_108_ps' },
  { data: '2026-08-06', titulo: 'Patch 1.07 · PS5 e PS5 Pro',
    endereco: 'https://www.konami.com/games/silenthill/2r/news/jp/ja/update_107_ps' },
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
export type MidiaDoPasso = ({ arquivo: string } | { url: string }) & { descricao: string; legenda: string };
type VideoDoPasso = { video: string; inicio: number; fim?: number; titulo: string; canal: string };
type CapituloDoSilentHill = {
  id: string; titulo: string; local: string; alerta: string; conferencia: string;
  segundos: number | null; referencia?: string; acoes: string[];
  passos: { titulo: string; onde: string; conferir: string; imagem?: MidiaDoPasso; video?: VideoDoPasso }[];
};
export type DadosDoSilentHill = {
  roteiro: {
    preparacao: typeof roteiroIncluido.preparacao;
    etapas: CapituloDoSilentHill[];
    listas: { etapa: string; tipo: string; itens: { id: string; texto: string }[] }[];
  };
  objetivos: typeof catalogo;
  icones: Record<string, string>;
};

export const dadosIncluidosDoSilentHill: DadosDoSilentHill = {
  roteiro: roteiroIncluido, objetivos: catalogo, icones: iconesPublicos,
};
export const capitulosDoSilentHill = dadosIncluidosDoSilentHill.roteiro.etapas;

function montarListas(roteiro: DadosDoSilentHill['roteiro']): ListaDeVerificacao[] {
  const locais = new Map(roteiro.etapas.map(({ id, titulo }) => [id, titulo]));
  const contagemPorTipo = new Map<string, number>();
  const tipos = Object.keys(nomesDasListas);
  return [...roteiro.listas].sort((a, b) => tipos.indexOf(a.tipo) - tipos.indexOf(b.tipo)).map(({ etapa, tipo, itens }) => {
    const eColeta = prefixosDeColeta.has(tipo);
    return {
      identificador: `${tipo}-${etapa}`,
      titulo: eColeta ? `${nomesDasListas[tipo]} · ${locais.get(etapa)}` : nomesDasListas[tipo],
      dlc: null,
      itens: itens.map(({ id, texto }) => {
        const numero = (contagemPorTipo.get(tipo) ?? 0) + 1;
        contagemPorTipo.set(tipo, numero);
        return { identificador: id, texto: eColeta ? `${numero}. ${texto}` : texto, spoiler: null };
      }),
    };
  });
}

export function tipoDeListaDoSilentHill(tipo: string) {
  return Object.hasOwn(nomesDasListas, tipo);
}

const categoriasPorConquista: Readonly<Record<string, string>> = {
  archivist: 'memorandos', 'pieces-unarranged': 'fotos', echoes: 'vislumbres', 'james-of-all-trades': 'armas',
};

function montarGuia({ roteiro, objetivos: catalogo }: DadosDoSilentHill, listas: ListaDeVerificacao[],
  plataforma: PlataformaDoSilentHill): Guia {
  const objetivos = catalogo.filter(({ id }) => plataforma === 'playstation' || id !== idDaPlatinaDoSilentHill);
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
  const etapas: Etapa[] = roteiro.etapas.map(({ id, titulo, local, alerta }) => ({
    identificador: id, titulo: `${titulo} · ${local}`, texto: local, dlc: null, spoiler: null, pre_requisitos: [],
    alertas: [{ identificador: `aviso-${id}`, texto: alerta, tipo: 'perdivel', spoiler: null }],
    conquistas: objetivos.filter(({ etapa }) => etapa === id).map(({ id: conquista }) => conquista),
    listas: roteiro.listas.filter(({ etapa }) => etapa === id).map(({ tipo }) => `${tipo}-${id}`),
  }));
  return { etapas, conquistas, listas };
}

export function montarGuiasDoSilentHill(dados: DadosDoSilentHill) {
  const listas = montarListas(dados.roteiro);
  return {
    steam: montarGuia(dados, listas, 'steam'),
    xbox: montarGuia(dados, listas, 'xbox'),
    playstation: montarGuia(dados, listas, 'playstation'),
  };
}

export const guiasDoSilentHill = montarGuiasDoSilentHill(dadosIncluidosDoSilentHill);

export const guiaPublicadoDoSilentHill = {
  versao_esquema: 2,
  manifesto: {
    identificador: 'casa-da-platina-silent-hill-2',
    versao_pacote: resumoDoSilentHill.versao,
    fonte: { nome: 'Guia Casa da Platina', autoria: 'Casa da Platina', endereco: fontesDoSilentHill.coletaveis },
    licenca: { identificador: 'GPL-3.0-only', endereco: 'https://www.gnu.org/licenses/gpl-3.0.html' },
  },
  jogo: jogoDoSilentHill,
  guia: guiasDoSilentHill.steam,
  conteudos: [],
} satisfies Pacote;
