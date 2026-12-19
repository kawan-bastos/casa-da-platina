import dadosDoCuphead from '../conteudo/guia-cuphead.json' with { type: 'json' };
import catalogoDosGuias from '../conteudo/catalogo-dos-guias.json' with { type: 'json' };
import type { ResumoDeGuiaOnline } from './catalogo-dos-guias-online';
import { capitulosDoCuphead, type CapituloCuphead, type PassoCuphead } from './capitulos-do-cuphead.ts';
import type { Conquista, Guia, ListaDeVerificacao, Pacote } from './pacotes';

export { capitulosDoCuphead };
export const resumoDoCuphead: ResumoDeGuiaOnline = catalogoDosGuias.guias.find(({ id }) => id === 'cuphead')!;
export const idSteamDoCuphead = 268910;
export const caminhoDoCuphead = '#/jogos/steam/268910';
export const slugDoCuphead = 'cuphead';
export const dlcDoCuphead = 'The Delicious Last Course';
export const idDaPlatinaDoCuphead = 'grand-uproar';
export const jogoDoCuphead = {
  identificador: 'guia-casa-cuphead-steam-268910', titulo: resumoDoCuphead.titulo,
  descricao: 'Cuphead e Mugman precisam recuperar contratos para pagar uma dívida com o Diabo. Explore as Ilhas Tinteiro, aprenda os padrões dos chefes e combine tiro, salto e parry em batalhas desenhadas à mão.',
  plataformas: resumoDoCuphead.plataformas, id_aplicativo_steam: idSteamDoCuphead,
};

export const fontesDoCuphead = dadosDoCuphead.fontes;
export const estimativasDoCuphead = resumoDoCuphead.estimativas;
const imagensSteam = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/268910/';
export const arteDoCuphead = `${imagensSteam}library_hero.jpg?t=1709068852`;
export const capaDoCuphead = `${imagensSteam}library_600x900.jpg?t=1709068852`;
export const capturasDoCuphead = [
  { arquivo: 'ss_615455299355eaf552c638c7ea5b24a8b46e02dd', descricao: 'Cuphead e Mugman enfrentam o palhaço Beppi entre os vagões de uma montanha-russa.' },
  { arquivo: 'ss_483fb089be0093beeef03525276803a9ca4f66a1', descricao: 'Cuphead e Mugman correm pelo cenário de brinquedos, entre carrinhos de corrida.' },
  { arquivo: 'ss_48477e4a865827aa0be6a44f00944d8d2a3e5eb9', descricao: 'Cuphead e Mugman pilotam aviões entre os sarcófagos de Djimmi.' },
  { arquivo: 'ss_380296effbf1073bbedfd480e50cf246eb542b66', descricao: 'Cuphead e Mugman atravessam um tronco enquanto um pica-pau ataca de cima.' },
  { arquivo: 'ss_aefad3850c3bc04000cbe0d620bea6807e0a0331', descricao: 'Cuphead rebate uma ficha rosa diante de uma roleta no cassino.' },
  { arquivo: 'ss_1bfaa0d236aa99cdc31234aa7aad314898e3d10e', descricao: 'Cuphead e Mugman enfrentam Sally Stageplay em um palco de teatro.' },
  { arquivo: 'ss_ae3db08c403209d868e52ae513540e1ba0489302', descricao: 'Cuphead e Mugman voam de avião e enfrentam Cala Maria acima das ondas.' },
].map(({ arquivo, descricao }) => ({ url: `${imagensSteam}${arquivo}.1920x1080.jpg?t=1709068852`, descricao }));
export const edicoesDoCuphead = {
  steam: 'Steam · Windows e macOS', xbox: 'Xbox · One / Series X|S (retrocompatível)',
  playstation: 'PlayStation · PS4 / PS5 (retrocompatível)',
} as const;
export type PlataformaDoCuphead = keyof typeof edicoesDoCuphead;
export const chaveDaPlataformaDoCuphead = 'casa-da-platina:cuphead:plataforma-do-guia';
export const idsDeProgressoDoCuphead = {
  steam: jogoDoCuphead.identificador, xbox: 'guia-casa-cuphead-xbox', playstation: 'guia-casa-cuphead-ps4',
};
export function plataformaDoCupheadSalva(armazenamento: Pick<Storage, 'getItem'>): PlataformaDoCuphead {
  const valor = armazenamento.getItem(chaveDaPlataformaDoCuphead);
  return valor === 'xbox' || valor === 'playstation' ? valor : 'steam';
}

type ObjetivoDoCuphead = {
  id: string; titulo: string; ingles: string; texto: string; etapa: string; dlc: string | null;
  icone: string; listas: string[]; oculta: boolean; tituloPlayStation?: string;
};

export type DadosDoCuphead = {
  preparacao: typeof dadosDoCuphead.preparacao;
  introducaoDoRoteiro: string;
  notasDasFontes: string[];
  capitulos: CapituloCuphead[];
  objetivos: ObjetivoDoCuphead[];
  listas: ListaDeVerificacao[];
  videos: Readonly<Partial<Record<string, NonNullable<PassoCuphead['video']>>>>;
  descricoesDasImagens: Readonly<Record<string, string>>;
  fontes: typeof dadosDoCuphead.fontes;
  platina: { id: string; titulo: string; texto: string; etapa: string; icone: string };
};

export const dadosIncluidosDoCuphead: DadosDoCuphead = dadosDoCuphead;
export const catalogoDoCuphead = dadosIncluidosDoCuphead.objetivos;

export function iconesDoGuiaDoCuphead(dados: DadosDoCuphead): Record<string, string> {
  return {
    ...Object.fromEntries(dados.objetivos.map(({ id, icone }) => [id, icone])),
    [dados.platina.id]: dados.platina.icone,
  };
}

export const iconesDoCuphead = iconesDoGuiaDoCuphead(dadosIncluidosDoCuphead);

function montarGuia(dados: DadosDoCuphead, plataforma: PlataformaDoCuphead): Guia {
  const conquistas: Conquista[] = dados.objetivos.map(({ id, titulo, tituloPlayStation, texto, dlc, listas }) => ({
    identificador: id, titulo: plataforma === 'playstation' ? tituloPlayStation ?? titulo : titulo,
    texto, dlc, spoiler: null, listas,
  }));
  const { platina } = dados;
  if (plataforma === 'playstation') conquistas.push({
    identificador: platina.id, titulo: platina.titulo, texto: platina.texto, dlc: null, spoiler: null, listas: [],
  });
  return {
    conquistas, listas: dados.listas,
    etapas: dados.capitulos.map(({ id, titulo, local, dlc, listas }) => ({
      identificador: id, titulo, texto: local, dlc: dlc ? dlcDoCuphead : null, spoiler: null,
      pre_requisitos: [], alertas: [], listas,
      conquistas: [...dados.objetivos.filter(({ etapa }) => etapa === id).map(({ id }) => id),
        ...(id === platina.etapa && plataforma === 'playstation' ? [platina.id] : [])],
    })),
  };
}

export function montarGuiasDoCuphead(dados: DadosDoCuphead) {
  return { steam: montarGuia(dados, 'steam'), xbox: montarGuia(dados, 'xbox'), playstation: montarGuia(dados, 'playstation') };
}

export const guiasDoCuphead = montarGuiasDoCuphead(dadosIncluidosDoCuphead);

export const guiaPublicadoDoCuphead = {
  versao_esquema: 2,
  manifesto: { identificador: 'casa-da-platina-cuphead', versao_pacote: resumoDoCuphead.versao,
    fonte: { nome: 'Guia Casa da Platina', autoria: 'Casa da Platina', endereco: fontesDoCuphead.roteiro },
    licenca: { identificador: 'GPL-3.0-only', endereco: 'https://www.gnu.org/licenses/gpl-3.0.html' } },
  jogo: jogoDoCuphead, guia: guiasDoCuphead.steam, conteudos: [],
} satisfies Pacote;
