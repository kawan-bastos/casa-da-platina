import { ehMidiaDeGuiaOficial } from '../midias-dos-guias-oficiais.ts';
import {
  ehChaveDaConquistaSteam, ehIdentificador, ehObjeto, ehTexto, ehVideoDoGuia, temTextos,
} from '../validacao-do-guia-online.ts';
import { colecaoDeIds, problema, type ProblemaDoContrato, type ResultadoDoContrato } from './diagnosticos.ts';

export type PlataformaDaFicha = 'steam' | 'xbox' | 'playstation';
export type Referencia = { titulo: string; endereco: string };
export const gruposDeFontesDaFicha = ['conquistas', 'roteiro', 'jogo'] as const;
export type FonteDaFicha = Referencia & { grupo?: typeof gruposDeFontesDaFicha[number]; provedor?: string };
export type ValidacaoDoGuia = { fontes?: string; jogo?: string };
export type Foto = { imagem: string; descricao: string };
export type Video = { video: string; inicio: number; fim?: number; titulo: string; canal: string; resumo?: string };
export type VinculoSteamDaEdicao = { appId: number; conquistas: Readonly<Record<string, string>> };
export type EdicaoDaFicha = { id: string; plataforma: PlataformaDaFicha; rotulo: string; platina?: string; steam?: VinculoSteamDaEdicao };
export type Passo = {
  id?: string; titulo: string; onde: string; instrucoes: string[]; conferir: string;
  aviso?: string; foto?: Foto; video?: Video; itens?: string[];
};
export type CapituloDaFicha = { id: string; titulo: string; local: string; aviso?: string; expansao?: string; passos: Passo[]; listas?: string[] };
export type ConquistaDaFicha = {
  id: string; titulo: string; descricao: string; capitulo: string; expansao?: string;
  edicoes?: string[]; listas?: string[]; passos?: string[]; oculta?: boolean; icone?: string;
  gamerscore?: number; grau?: 'Bronze' | 'Prata' | 'Ouro' | 'Platina';
};
export type BlocoDaPreparacaoOficial = { titulo: string; paragrafos: string[]; grupo?: 'acompanhamento' };
export type ListaDaFicha = { id: string; titulo: string; colecionaveis?: boolean; edicoes?: string[]; itens: { id: string; texto: string }[] };
export type FonteDoGuiaOficial = { ficha: DadosDaFichaOficial };

export type DadosDaFichaOficial = {
  descricao: string;
  arte?: string;
  capa?: string;
  capturas?: Foto[];
  justificativaDasCapturas?: string;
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
type Regra = (valor: unknown) => boolean;

const opcional = (regra: Regra): Regra => (valor) => valor === undefined || regra(valor);
const booleano = (valor: unknown) => typeof valor === 'boolean';
const inteiroPositivo = (valor: unknown) => typeof valor === 'number' && Number.isSafeInteger(valor) && valor > 0;
const lista = (valor: unknown) => Array.isArray(valor);
const listaPreenchida = (valor: unknown) => Array.isArray(valor) && valor.length > 0;
const ids = (valor: unknown) => Array.isArray(valor) && valor.every(ehIdentificador);
const titulada = { id: ehIdentificador, titulo: ehTexto };
const orientacao = { titulo: ehTexto, paragrafos: temTextos };
const plataformas = ['steam', 'xbox', 'playstation'];
const graus = ['Bronze', 'Prata', 'Ouro', 'Platina'];

function ehEnderecoDeFonte(valor: unknown) {
  if (!ehTexto(valor)) return false;
  try {
    const url = new URL(valor);
    return url.protocol === 'https:' && url.hostname.includes('.') && !/^[\d.]+$/.test(url.hostname)
      && !url.username && !url.password && !url.port;
  } catch { return false; }
}

const referencia = { titulo: ehTexto, endereco: ehEnderecoDeFonte };

function lerCampos(valor: unknown, caminho: string, regras: Record<string, Regra>) {
  if (!ehObjeto(valor)) return problema(caminho, 'campo_invalido', 'Informe um objeto.');
  for (const [campo, regra] of Object.entries(regras)) {
    if (!regra(valor[campo])) return problema(caminho + '/' + campo, 'campo_invalido', 'Valor ausente ou fora do formato esperado.');
  }
}

function lerLista(valor: unknown, caminho: string, ler: (item: unknown, caminho: string) => ProblemaDoContrato | undefined) {
  if (valor === undefined) return;
  for (const [indice, item] of (valor as unknown[]).entries()) {
    const erro = ler(item, caminho + '/' + indice);
    if (erro) return erro;
  }
}

function validarForma(ficha: Objeto, midia: Regra, rascunho = false) {
  const imagem = { imagem: midia, descricao: ehTexto };
  const colecao = rascunho ? lista : listaPreenchida;
  return lerCampos(ficha, '/ficha', {
    descricao: ehTexto, arte: opcional(midia), capa: opcional(midia),
    capturas: opcional(lista), informacoes: opcional(lista), sobrePlatina: opcional(temTextos),
    fontes: opcional(lista), validacao: opcional(ehObjeto), creditosDeMidia: opcional(temTextos),
    atualizacoes: opcional(lista), preparacao: ehObjeto, edicoes: colecao,
    expansoes: lista, capitulos: colecao, conquistas: lista, listas: lista,
  }) ?? lerLista(ficha.capturas, '/ficha/capturas', (item, caminho) => lerCampos(item, caminho, imagem))
    ?? lerLista(ficha.informacoes, '/ficha/informacoes', (item, caminho) => lerCampos(item, caminho, { titulo: ehTexto, texto: ehTexto }))
    ?? lerLista(ficha.fontes, '/ficha/fontes', (item, caminho) => lerCampos(item, caminho, {
      ...referencia, grupo: opcional((grupo) => gruposDeFontesDaFicha.some((opcao) => opcao === grupo)), provedor: opcional(ehTexto),
    }))
    ?? (ficha.validacao === undefined ? undefined : lerCampos(ficha.validacao, '/ficha/validacao', {
      fontes: opcional(ehTexto), jogo: opcional(ehTexto),
    }))
    ?? lerLista(ficha.atualizacoes, '/ficha/atualizacoes', (item, caminho) => lerCampos(item, caminho, {
      ...referencia, resumo: opcional(ehTexto),
      data: (valor) => typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor) && Number.isFinite(Date.parse(valor)),
    }))
    ?? validarPreparacao(ficha.preparacao as Objeto)
    ?? lerLista(ficha.edicoes, '/ficha/edicoes', validarEdicao)
    ?? lerLista(ficha.expansoes, '/ficha/expansoes', (item, caminho) => lerCampos(item, caminho, titulada))
    ?? lerLista(ficha.listas, '/ficha/listas', (item, caminho) => lerCampos(item, caminho, {
      ...titulada, edicoes: opcional(ids), colecionaveis: opcional(booleano), itens: colecao,
    }) ?? lerLista((item as Objeto).itens, caminho + '/itens', (entrada, alvo) => lerCampos(entrada, alvo, {
      id: ehIdentificador, texto: ehTexto,
    })))
    ?? lerLista(ficha.capitulos, '/ficha/capitulos', (item, caminho) => lerCampos(item, caminho, {
      ...titulada, local: ehTexto, aviso: opcional(ehTexto), expansao: opcional(ehIdentificador),
      passos: colecao, listas: opcional(ids),
    }) ?? lerLista((item as Objeto).passos, caminho + '/passos', (passo, alvo) => validarPasso(passo, alvo, imagem)))
    ?? lerLista(ficha.conquistas, '/ficha/conquistas', (item, caminho) => lerCampos(item, caminho, {
      ...titulada, descricao: ehTexto, capitulo: rascunho ? opcional(ehIdentificador) : ehIdentificador, expansao: opcional(ehIdentificador),
      edicoes: opcional(ids), listas: opcional(ids), passos: opcional(ids), oculta: opcional(booleano),
      gamerscore: opcional(inteiroPositivo), grau: opcional((grau) => graus.some((opcao) => opcao === grau)),
      icone: opcional(midia),
    }));
}

function validarPreparacao(preparacao: Objeto) {
  return lerCampos(preparacao, '/ficha/preparacao', {
    aviso: ehTexto, blocos: lista, plano: opcional(listaPreenchida),
  }) ?? lerLista(preparacao.blocos, '/ficha/preparacao/blocos', (item, caminho) => lerCampos(item, caminho, {
    ...orientacao, grupo: opcional((grupo) => grupo === 'acompanhamento'),
  })) ?? lerLista(preparacao.plano, '/ficha/preparacao/plano', (item, caminho) => lerCampos(item, caminho, orientacao));
}

function validarEdicao(valor: unknown, caminho: string) {
  const erro = lerCampos(valor, caminho, {
    id: ehIdentificador, rotulo: ehTexto, plataforma: (valor) => plataformas.some((opcao) => opcao === valor),
    platina: opcional(ehIdentificador),
  });
  if (erro) return erro;
  const { steam, plataforma } = valor as Objeto;
  if (steam === undefined) return;
  if (plataforma !== 'steam') return problema(caminho + '/steam', 'campo_invalido', 'O vínculo Steam exige uma edição Steam.');
  return lerCampos(steam, caminho + '/steam', {
    appId: (valor) => typeof valor === 'number' && inteiroPositivo(valor) && valor <= 0xffff_ffff,
    conquistas: (valor) => {
      if (!ehObjeto(valor)) return false;
      const chaves = Object.values(valor);
      return chaves.length > 0 && chaves.every(ehChaveDaConquistaSteam) && new Set(chaves).size === chaves.length;
    },
  });
}

function validarPasso(valor: unknown, caminho: string, imagem: Record<string, Regra>) {
  const erro = lerCampos(valor, caminho, {
    id: opcional(ehIdentificador), titulo: ehTexto, onde: ehTexto, instrucoes: temTextos, conferir: ehTexto,
    aviso: opcional(ehTexto), foto: opcional(ehObjeto), video: opcional(ehVideoDoGuia), itens: opcional(ids),
  });
  if (erro) return erro;
  const { foto, video } = valor as Objeto;
  return (foto === undefined ? undefined : lerCampos(foto, caminho + '/foto', imagem))
    ?? (video === undefined ? undefined : lerCampos(video, caminho + '/video', { resumo: opcional(ehTexto) }));
}

function conferirReferencias(valores: readonly string[] | undefined, permitidos: ReadonlySet<string>, caminho: string) {
  const vistos = new Set<string>();
  for (const [indice, id] of (valores ?? []).entries()) {
    if (!permitidos.has(id)) return problema(caminho + '/' + indice, 'referencia_invalida', 'Alvo inexistente: ' + id);
    if (vistos.has(id)) return problema(caminho + '/' + indice, 'id_duplicado', 'Referência repetida: ' + id);
    vistos.add(id);
  }
}

function validarRelacoes(dados: DadosDaFichaOficial, rascunho = false) {
  const { edicoes, expansoes, capitulos, conquistas, listas } = dados;
  const erro = colecaoDeIds(edicoes, '/ficha/edicoes') ?? colecaoDeIds(expansoes, '/ficha/expansoes')
    ?? colecaoDeIds(capitulos, '/ficha/capitulos') ?? colecaoDeIds(conquistas, '/ficha/conquistas')
    ?? colecaoDeIds(listas, '/ficha/listas');
  if (erro) return erro;

  const idsDasEdicoes = new Set(edicoes.map(({ id }) => id));
  const idsDasExpansoes = new Set(expansoes.map(({ id }) => id));
  if (new Set(expansoes.map(({ titulo }) => titulo)).size !== expansoes.length) {
    return problema('/ficha/expansoes', 'id_duplicado', 'Use títulos distintos para as expansões.');
  }
  const idsDasListas = new Set(listas.map(({ id }) => id));
  const idsDosItens = new Set<string>();
  for (const [indice, lista] of listas.entries()) {
    const caminho = '/ficha/listas/' + indice;
    const erro = conferirReferencias(lista.edicoes, idsDasEdicoes, caminho + '/edicoes');
    if (erro) return erro;
    for (const [posicao, { id }] of lista.itens.entries()) {
      if (idsDosItens.has(id)) return problema(caminho + '/itens/' + posicao + '/id', 'id_duplicado', 'Item repetido: ' + id);
      idsDosItens.add(id);
    }
  }

  const passosPorCapitulo = new Map<string, Set<string>>();
  for (const [indice, capitulo] of capitulos.entries()) {
    const caminho = '/ficha/capitulos/' + indice;
    if (capitulo.expansao && !idsDasExpansoes.has(capitulo.expansao)) {
      return problema(caminho + '/expansao', 'referencia_invalida', 'Expansão inexistente: ' + capitulo.expansao);
    }
    const erro = conferirReferencias(capitulo.listas, idsDasListas, caminho + '/listas');
    if (erro) return erro;
    const passos = new Set<string>();
    for (const [posicao, passo] of capitulo.passos.entries()) {
      const alvo = caminho + '/passos/' + posicao;
      if (passo.id && passos.has(passo.id)) return problema(alvo + '/id', 'id_duplicado', 'Passo repetido no capítulo: ' + passo.id);
      if (passo.id) passos.add(passo.id);
      const erro = conferirReferencias(passo.itens, idsDosItens, alvo + '/itens');
      if (erro) return erro;
    }
    passosPorCapitulo.set(capitulo.id, passos);
  }

  const metasPorId = new Map(conquistas.map((meta) => [meta.id, meta]));
  for (const [indice, meta] of conquistas.entries()) {
    const caminho = '/ficha/conquistas/' + indice;
    const passos = passosPorCapitulo.get(meta.capitulo);
    if (!passos && !(rascunho && meta.capitulo === undefined && !meta.passos?.length)) {
      return problema(caminho + '/capitulo', 'referencia_invalida', 'Capítulo inexistente: ' + meta.capitulo);
    }
    if (meta.expansao && !idsDasExpansoes.has(meta.expansao)) {
      return problema(caminho + '/expansao', 'referencia_invalida', 'Expansão inexistente: ' + meta.expansao);
    }
    const erro = conferirReferencias(meta.passos, passos ?? new Set(), caminho + '/passos')
      ?? conferirReferencias(meta.listas, idsDasListas, caminho + '/listas')
      ?? conferirReferencias(meta.edicoes, idsDasEdicoes, caminho + '/edicoes');
    if (erro) return erro;
  }
  for (const [indice, edicao] of edicoes.entries()) {
    const platina = edicao.platina && metasPorId.get(edicao.platina);
    if (edicao.platina && (!platina || platina.expansao || (platina.edicoes && !platina.edicoes.includes(edicao.id)))) {
      return problema('/ficha/edicoes/' + indice + '/platina', 'referencia_invalida', 'A platina precisa apontar para uma meta do jogo base na edição.');
    }
    if (rascunho && edicao.steam) {
      const aplicaveis = new Set(conquistas.filter((meta) => !meta.edicoes || meta.edicoes.includes(edicao.id)).map(({ id }) => id));
      const erro = conferirReferencias(Object.keys(edicao.steam.conquistas), aplicaveis, '/ficha/edicoes/' + indice + '/steam/conquistas');
      if (erro) return erro;
    } else if (edicao.steam && !cobreConquistasDaEdicao(dados, edicao, edicao.steam)) {
      return problema('/ficha/edicoes/' + indice + '/steam/conquistas', 'referencia_invalida', 'Inclua exatamente as conquistas aplicáveis à edição.');
    }
  }
}

export function cobreConquistasDaEdicao(dados: DadosDaFichaOficial, edicao: EdicaoDaFicha, vinculo: VinculoSteamDaEdicao) {
  const conquistas = dados.conquistas.filter((meta) => !meta.edicoes || meta.edicoes.includes(edicao.id));
  return Object.keys(vinculo.conquistas).length === conquistas.length
    && conquistas.every((meta) => Object.hasOwn(vinculo.conquistas, meta.id));
}

export function conferirIdentidadesDaFicha(dados: DadosDaFichaOficial, anterior: DadosDaFichaOficial) {
  return colecaoDeIds(dados.edicoes, '/ficha/edicoes', anterior.edicoes, (edicao) => edicao.id + ':' + edicao.plataforma)
    ?? colecaoDeIds(dados.expansoes, '/ficha/expansoes', anterior.expansoes)
    ?? colecaoDeIds(dados.capitulos, '/ficha/capitulos', anterior.capitulos)
    ?? colecaoDeIds(dados.conquistas, '/ficha/conquistas', anterior.conquistas)
    ?? colecaoDeIds(dados.listas, '/ficha/listas', anterior.listas)
    ?? conferirFilhosDaFicha(dados, anterior);
}

function conferirFilhosDaFicha(dados: DadosDaFichaOficial, anterior: DadosDaFichaOficial) {
  const passosComId = (passos: Passo[]) => passos.flatMap(({ id }) => id ? [{ id }] : []);
  const passos = new Map(anterior.capitulos.map((capitulo) => [capitulo.id, passosComId(capitulo.passos)]));
  for (const [indice, capitulo] of dados.capitulos.entries()) {
    const erro = colecaoDeIds(passosComId(capitulo.passos), '/ficha/capitulos/' + indice + '/passos', passos.get(capitulo.id));
    if (erro) return erro;
  }
  const itens = new Map(anterior.listas.map((lista) => [lista.id, lista.itens]));
  for (const [indice, lista] of dados.listas.entries()) {
    const erro = colecaoDeIds(lista.itens, '/ficha/listas/' + indice + '/itens', itens.get(lista.id));
    if (erro) return erro;
  }
}

export function validarFichaOficial(valor: unknown, anterior?: DadosDaFichaOficial): ResultadoDoContrato<DadosDaFichaOficial> {
  return validarFicha(valor, ehMidiaDeGuiaOficial, false, anterior);
}

export function validarFichaDeRascunho(valor: unknown, midia: Regra): ResultadoDoContrato<DadosDaFichaOficial> {
  return validarFicha(valor, midia, true);
}

function validarFicha(valor: unknown, midia: Regra, rascunho: boolean, anterior?: DadosDaFichaOficial): ResultadoDoContrato<DadosDaFichaOficial> {
  if (!ehObjeto(valor) || !ehObjeto(valor.ficha)) {
    return { valido: false, problema: problema('/ficha', 'campo_invalido', 'Informe o objeto ficha.') };
  }
  const formaInvalida = validarForma(valor.ficha, midia, rascunho);
  if (formaInvalida) return { valido: false, problema: formaInvalida };

  const dados = valor.ficha as DadosDaFichaOficial;
  const erro = validarRelacoes(dados, rascunho) ?? (anterior && conferirIdentidadesDaFicha(dados, anterior));
  return erro ? { valido: false, problema: erro } : { valido: true, dados };
}
