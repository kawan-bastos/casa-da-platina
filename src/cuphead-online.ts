import { ehIdentificador, ehObjeto } from './catalogo-dos-guias-online';
import { dadosIncluidosDoCuphead, dlcDoCuphead, idDaPlatinaDoCuphead, resumoDoCuphead, type DadosDoCuphead } from './guia-do-cuphead';
import { lerGuiaIncluidoEmCache, usarGuiaOnline } from './guia-online';
import { ehLinkHttps, ehTexto, ehVideoDoGuia, preservaIds, temTextos } from './validacao-do-guia-online';

function lerDadosDoCuphead(valor: Record<string, unknown>, anterior = dadosIncluidosDoCuphead): DadosDoCuphead | undefined {
  const { preparacao, capitulos, objetivos, listas, platina, videos, descricoesDasImagens, fontes } = valor;
  if (!ehObjeto(preparacao) || !ehObjeto(preparacao.metas) || !ehTexto(preparacao.aviso) || !ehTexto(preparacao.localizacao)
    || ![preparacao.metas.steam, preparacao.metas.xbox, preparacao.metas.playstation].every(ehTexto)
    || !Array.isArray(preparacao.orientacoes) || !preparacao.orientacoes.length
    || !preparacao.orientacoes.every((item) => ehObjeto(item) && ehTexto(item.titulo) && temTextos(item.paragrafos))
    || !ehTexto(valor.introducaoDoRoteiro) || !temTextos(valor.notasDasFontes)) return;
  if (!ehObjeto(fontes) || !Object.keys(dadosIncluidosDoCuphead.fontes).every((nome) => Object.hasOwn(fontes, nome))
    || !Object.values(fontes).every(ehLinkHttps) || !ehObjeto(descricoesDasImagens)
    || !Object.values(descricoesDasImagens).every(ehTexto) || !ehObjeto(videos)) return;

  if (!Array.isArray(listas) || !listas.every((lista) => ehObjeto(lista) && ehIdentificador(lista.identificador)
    && ehTexto(lista.titulo) && ehGrupoDoCuphead(lista.dlc)
    && Array.isArray(lista.itens) && lista.itens.length > 0 && lista.itens.every((item) => ehObjeto(item)
      && ehIdentificador(item.identificador) && ehTexto(item.texto) && item.spoiler === null))) return;
  const idsDeLista = new Set(listas.map(({ identificador }) => identificador));
  const titulosDosPassos = new Set<string>();
  const vinculosValidos = (ids: unknown): ids is string[] =>
    Array.isArray(ids) && ids.every((id) => idsDeLista.has(id)) && new Set(ids).size === ids.length;
  if (!Array.isArray(capitulos) || !capitulos.every((capitulo) => ehObjeto(capitulo) && ehIdentificador(capitulo.id)
    && [capitulo.titulo, capitulo.local, capitulo.alerta].every(ehTexto) && typeof capitulo.dlc === 'boolean'
    && vinculosValidos(capitulo.listas) && Array.isArray(capitulo.passos) && capitulo.passos.length > 0
    && capitulo.passos.every((passo) => {
      if (!ehObjeto(passo) || !ehTexto(passo.titulo) || ![passo.onde, passo.como, passo.conferir].every(ehTexto)
        || (passo.antes !== undefined && !ehTexto(passo.antes)) || (passo.video !== undefined && !ehVideoDoGuia(passo.video))
        || (passo.imagem !== undefined && (typeof passo.imagem !== 'string' || !Object.hasOwn(descricoesDasImagens, passo.imagem)
          || !Object.hasOwn(dadosIncluidosDoCuphead.descricoesDasImagens, passo.imagem)))) return false;
      titulosDosPassos.add(passo.titulo);
      return true;
    }))) return;
  if (!Object.entries(videos).every(([titulo, video]) => titulosDosPassos.has(titulo) && ehVideoDoGuia(video))) return;
  const idsDeCapitulo = new Set(capitulos.map(({ id }) => id));
  if (!Array.isArray(objetivos) || !objetivos.every((objetivo) => ehObjeto(objetivo) && ehIdentificador(objetivo.id)
    && objetivo.id !== idDaPlatinaDoCuphead && idsDeCapitulo.has(objetivo.etapa) && ehGrupoDoCuphead(objetivo.dlc)
    && [objetivo.titulo, objetivo.ingles, objetivo.texto].every(ehTexto) && ehLinkHttps(objetivo.icone)
    && (objetivo.tituloPlayStation === undefined || ehTexto(objetivo.tituloPlayStation))
    && typeof objetivo.oculta === 'boolean' && vinculosValidos(objetivo.listas))) return;
  if (!ehObjeto(platina) || platina.id !== idDaPlatinaDoCuphead || !idsDeCapitulo.has(platina.etapa)
    || ![platina.titulo, platina.texto].every(ehTexto) || !ehLinkHttps(platina.icone)) return;

  const dados = valor as DadosDoCuphead;
  const listasPorId = new Map(dados.listas.map((lista) => [lista.identificador, lista]));
  const listasVinculadas = new Set(dados.capitulos.flatMap((capitulo) => capitulo.listas));
  const idDeItem = ({ identificador }: { identificador: string }) => identificador;
  if (listasVinculadas.size !== listasPorId.size
    || !preservaIds(dados.capitulos, anterior.capitulos, ({ id, dlc }) => `${id}:${dlc}`)
    || dados.capitulos.length !== idsDeCapitulo.size
    || !preservaIds(dados.objetivos, [], ({ id }) => id)
    || !preservaIds(dados.objetivos, anterior.objetivos, ({ id, dlc }) => `${id}:${dlc}`)
    || !preservaIds(dados.listas, anterior.listas, idDeItem)
    || !preservaIds(dados.listas.flatMap(({ itens }) => itens), [], idDeItem)
    || !anterior.listas.every((lista) => {
      const recebida = listasPorId.get(lista.identificador);
      return recebida !== undefined && recebida.dlc === lista.dlc && preservaIds(recebida.itens, lista.itens, idDeItem);
    })) return;
  return dados;
}

function ehGrupoDoCuphead(dlc: unknown) {
  return dlc === null || dlc === dlcDoCuphead;
}

export function lerEtapasDoCupheadEmCache() {
  return lerGuiaIncluidoEmCache(resumoDoCuphead, dadosIncluidosDoCuphead, lerDadosDoCuphead).capitulos
    .map(({ id, titulo }) => ({ identificador: id, titulo }));
}

export function usarDadosDoCuphead(): DadosDoCuphead {
  return usarGuiaOnline(resumoDoCuphead, dadosIncluidosDoCuphead, lerDadosDoCuphead);
}
