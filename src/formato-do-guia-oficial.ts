import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import { ehIdentificador, ehObjeto } from './catalogo-dos-guias-online';
import { ehMidiaDeGuiaOficial } from './midias-dos-guias-oficiais';
import { ehTexto, ehVideoDoGuia, preservaIds, temTextos } from './validacao-do-guia-online';
import { ehChaveDaConquistaSteam } from './vinculos-com-a-steam';

export type PlataformaDaFicha = 'steam' | 'xbox' | 'playstation';
type Referencia = { titulo: string; endereco: string };
export const gruposDeFontesDaFicha = ['conquistas', 'roteiro', 'jogo'] as const;
export type FonteDaFicha = Referencia & { grupo?: typeof gruposDeFontesDaFicha[number]; provedor?: string };
export type ValidacaoDoGuia = { fontes?: string; jogo?: string };
type Foto = { imagem: string; descricao: string };
type Video = { video: string; inicio: number; fim?: number; titulo: string; canal: string; resumo?: string };
type VinculoSteamDaEdicao = { appId: number; conquistas: Readonly<Record<string, string>> };
export type EdicaoDaFicha = { id: string; plataforma: PlataformaDaFicha; rotulo: string; platina?: string; steam?: VinculoSteamDaEdicao };
type Passo = {
  id?: string; titulo: string; onde: string; instrucoes: string[]; conferir: string;
  aviso?: string; foto?: Foto; video?: Video; itens?: string[];
};
export type CapituloDaFicha = { id: string; titulo: string; local: string; aviso?: string; expansao?: string; passos: Passo[]; listas?: string[] };
export type ConquistaDaFicha = {
  id: string; titulo: string; descricao: string; capitulo: string; expansao?: string;
  edicoes?: string[]; listas?: string[]; passos?: string[]; oculta?: boolean; icone?: string;
  gamerscore?: number; grau?: 'Bronze' | 'Prata' | 'Ouro' | 'Platina';
};
type BlocoDaPreparacaoOficial = { titulo: string; paragrafos: string[]; grupo?: 'acompanhamento' };
type ListaDaFicha = { id: string; titulo: string; colecionaveis?: boolean; edicoes?: string[]; itens: { id: string; texto: string }[] };
export type DadosDaFichaOficial = {
  descricao: string;
  arte?: string;
  capa?: string;
  capturas?: Foto[];
  informacoes?: { titulo: string; texto: string }[];
  sobrePlatina?: string[];
  atualizacoes?: (Referencia & { data: string; resumo?: string })[];
  fontes?: FonteDaFicha[];
  validacao?: ValidacaoDoGuia;
  creditosDeMidia?: string[];
  edicoes: EdicaoDaFicha[];
  preparacao: { aviso: string; blocos: BlocoDaPreparacaoOficial[]; plano?: BlocoDaPreparacaoOficial[] };
  expansoes: { id: string; titulo: string }[];
  capitulos: CapituloDaFicha[];
  conquistas: ConquistaDaFicha[];
  listas: ListaDaFicha[];
};

type Objeto = Record<string, unknown>;
const listaDe = (valor: unknown, validar: (item: Objeto) => boolean): valor is Objeto[] =>
  Array.isArray(valor) && valor.every((item) => ehObjeto(item) && validar(item));
const opcional = (valor: unknown, validar: (item: unknown) => boolean) => valor === undefined || validar(valor);
const imagem = (valor: Objeto) => ehMidiaDeGuiaOficial(valor.imagem) && ehTexto(valor.descricao);
const tituloEId = (valor: Objeto) => ehIdentificador(valor.id) && ehTexto(valor.titulo);
const orientacaoDaPreparacao = ({ titulo, paragrafos }: Objeto) => ehTexto(titulo) && temTextos(paragrafos);

function referencia(valor: Objeto) {
  if (!ehTexto(valor.titulo) || !ehTexto(valor.endereco)) return false;
  try {
    const url = new URL(valor.endereco);
    const dominio = url.hostname.includes('.') && !/^[\d.]+$/.test(url.hostname);
    return url.protocol === 'https:' && dominio && !url.username && !url.password && !url.port;
  } catch { return false; }
}

function edicaoValida(valor: Objeto) {
  return ehIdentificador(valor.id) && ehTexto(valor.rotulo)
    && (valor.plataforma === 'steam' || valor.plataforma === 'xbox' || valor.plataforma === 'playstation')
    && opcional(valor.platina, ehIdentificador)
    && (valor.steam === undefined || (valor.plataforma === 'steam' && vinculoSteamValido(valor.steam)));
}

function vinculoSteamValido(valor: unknown) {
  if (!ehObjeto(valor) || typeof valor.appId !== 'number' || !Number.isInteger(valor.appId)
    || valor.appId <= 0 || valor.appId > 0xffff_ffff || !ehObjeto(valor.conquistas)) return false;
  const chaves = Object.values(valor.conquistas);
  return chaves.length > 0 && chaves.every(ehChaveDaConquistaSteam)
    && new Set(chaves).size === chaves.length;
}

function passoValido(valor: Objeto) {
  return [valor.titulo, valor.onde, valor.conferir].every(ehTexto) && temTextos(valor.instrucoes)
    && opcional(valor.id, ehIdentificador)
    && opcional(valor.aviso, ehTexto) && opcional(valor.foto, (foto) => ehObjeto(foto) && imagem(foto))
    && opcional(valor.video, (video) => ehObjeto(video) && ehVideoDoGuia(video) && opcional(video.resumo, ehTexto));
}

function idsValidos(ids: unknown, permitidos: ReadonlySet<unknown>) {
  return ids === undefined || (Array.isArray(ids) && ids.every((id) => permitidos.has(id)) && new Set(ids).size === ids.length);
}

export function lerFichaOficial(valor: Objeto, anterior?: DadosDaFichaOficial): DadosDaFichaOficial | undefined {
  const { ficha } = valor;
  if (!ehObjeto(ficha) || !ehTexto(ficha.descricao) || ![ficha.arte, ficha.capa].every((url) => opcional(url, ehMidiaDeGuiaOficial))
    || !opcional(ficha.capturas, (itens) => listaDe(itens, imagem))
    || !opcional(ficha.informacoes, (itens) => listaDe(itens, ({ titulo, texto }) => ehTexto(titulo) && ehTexto(texto)))
    || !opcional(ficha.sobrePlatina, temTextos)
    || !opcional(ficha.fontes, (itens) => listaDe(itens, (fonte) => referencia(fonte)
      && opcional(fonte.grupo, (grupo) => gruposDeFontesDaFicha.some((opcao) => grupo === opcao))
      && opcional(fonte.provedor, ehTexto)))
    || !opcional(ficha.validacao, (validacao) => ehObjeto(validacao)
      && opcional(validacao.fontes, ehTexto) && opcional(validacao.jogo, ehTexto))
    || !opcional(ficha.creditosDeMidia, temTextos)
    || !opcional(ficha.atualizacoes, (itens) => listaDe(itens, (nota) => referencia(nota) && typeof nota.data === 'string'
      && /^\d{4}-\d{2}-\d{2}$/.test(nota.data) && Number.isFinite(Date.parse(nota.data)) && opcional(nota.resumo, ehTexto)))) return;
  const { preparacao, capitulos, conquistas, expansoes, listas, edicoes } = ficha;
  if (!ehObjeto(preparacao) || !ehTexto(preparacao.aviso)
    || !listaDe(preparacao.blocos, (bloco) => orientacaoDaPreparacao(bloco)
      && opcional(bloco.grupo, (grupo) => grupo === 'acompanhamento'))
    || !opcional(preparacao.plano, (plano) => listaDe(plano, orientacaoDaPreparacao) && plano.length > 0)
    || !listaDe(edicoes, edicaoValida) || !edicoes.length || !listaDe(expansoes, tituloEId)) return;
  const idsDeEdicao = new Set(edicoes.map(({ id }) => id));
  const idsDeExpansao = new Set(expansoes.map(({ id }) => id));
  if (!listaDe(listas, (lista) => tituloEId(lista) && idsValidos(lista.edicoes, idsDeEdicao)
    && opcional(lista.colecionaveis, (colecionaveis) => typeof colecionaveis === 'boolean')
    && listaDe(lista.itens, ({ id, texto }) => ehIdentificador(id) && ehTexto(texto)) && lista.itens.length > 0)) return;
  const idsDeLista = new Set(listas.map(({ id }) => id));
  const idsDosItens = new Set(listas.flatMap(({ itens }) => (itens as Objeto[]).map(({ id }) => id)));
  if (!listaDe(capitulos, (capitulo) => tituloEId(capitulo) && ehTexto(capitulo.local)
    && opcional(capitulo.aviso, ehTexto) && opcional(capitulo.expansao, (id) => idsDeExpansao.has(id))
    && listaDe(capitulo.passos, (passo) => passoValido(passo) && idsValidos(passo.itens, idsDosItens)) && capitulo.passos.length > 0
    && idsValidos(capitulo.listas, idsDeLista)) || !capitulos.length) return;
  const passosPorCapitulo = new Map(capitulos.map(({ id, passos }) => {
    const ids = (passos as Objeto[]).flatMap((passo) => passo.id === undefined ? [] : [passo.id]);
    const distintos = new Set(ids);
    return [id, { ids: distintos, validos: distintos.size === ids.length }] as const;
  }));
  if ([...passosPorCapitulo.values()].some(({ validos }) => !validos)) return;
  if (!listaDe(conquistas, (meta) => tituloEId(meta) && ehTexto(meta.descricao) && passosPorCapitulo.has(meta.capitulo)
    && opcional(meta.expansao, (id) => idsDeExpansao.has(id)) && idsValidos(meta.edicoes, idsDeEdicao)
    && idsValidos(meta.listas, idsDeLista) && opcional(meta.oculta, (oculta) => typeof oculta === 'boolean')
    && idsValidos(meta.passos, passosPorCapitulo.get(meta.capitulo)!.ids)
    && opcional(meta.gamerscore, (valor) => typeof valor === 'number' && Number.isSafeInteger(valor) && valor > 0)
    && opcional(meta.grau, (valor) => ['Bronze', 'Prata', 'Ouro', 'Platina'].some((grau) => valor === grau))
    && opcional(meta.icone, ehMidiaDeGuiaOficial))) return;

  const dados = ficha as DadosDaFichaOficial;
  for (const edicao of dados.edicoes) {
    if (edicao.steam && !cobreConquistasDaEdicao(dados, edicao, edicao.steam)) return;
  }
  const id = (item: { id: string }) => item.id;
  if (idsDeEdicao.size !== edicoes.length || !preservaIds(dados.edicoes, anterior?.edicoes ?? [], (edicao) => `${edicao.id}:${edicao.plataforma}`)
    || !preservaIds(dados.expansoes, anterior?.expansoes ?? [], id)
    || !preservaIds(dados.expansoes, [], ({ titulo }) => titulo)
    || !preservaIds(dados.capitulos, anterior?.capitulos ?? [], id)
    || !preservaIds(dados.conquistas, anterior?.conquistas ?? [], id)
    || !preservaIds(dados.listas, anterior?.listas ?? [], id)
    || !preservaIds(dados.listas.flatMap((lista) => lista.itens), [], id)
    || !dados.edicoes.every((edicao) => !edicao.platina || dados.conquistas.some((meta) =>
      meta.id === edicao.platina && !meta.expansao && (!meta.edicoes || meta.edicoes.includes(edicao.id))))) return;
  if (anterior) {
    if (!anterior.capitulos.every(({ id, passos }) => passos.every((passo) =>
      !passo.id || passosPorCapitulo.get(id)?.ids.has(passo.id)))) return;
    const listasNovas = new Map(dados.listas.map((lista) => [lista.id, lista.itens]));
    if (!anterior.listas.every((lista) => preservaIds(listasNovas.get(lista.id) ?? [], lista.itens, id))) return;
  }
  return usarVinculoSteamDeAShortHikeLegado(valor.id, dados);
}

function cobreConquistasDaEdicao(dados: DadosDaFichaOficial, edicao: EdicaoDaFicha, vinculo: VinculoSteamDaEdicao) {
  const conquistas = dados.conquistas.filter((meta) => !meta.edicoes || meta.edicoes.includes(edicao.id));
  return Object.keys(vinculo.conquistas).length === conquistas.length
    && conquistas.every((meta) => Object.hasOwn(vinculo.conquistas, meta.id));
}

// Versões do guia publicadas antes do cadastro Steam continuam compatíveis.
function usarVinculoSteamDeAShortHikeLegado(id: unknown, dados: DadosDaFichaOficial) {
  if (id !== 'a-short-hike') return dados;
  const antiga = dados.edicoes.find((edicao) => edicao.id === 'steam-pc' && edicao.plataforma === 'steam' && !edicao.steam);
  const steam = shortHikeIncluido.ficha.edicoes.find((edicao) => edicao.id === antiga?.id)?.steam;
  if (!antiga || !steam || !cobreConquistasDaEdicao(dados, antiga, steam)) return dados;
  return { ...dados, edicoes: dados.edicoes.map((edicao) => edicao === antiga ? { ...edicao, steam } : edicao) };
}
