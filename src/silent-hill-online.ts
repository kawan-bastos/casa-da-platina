import { ehIdentificador, ehObjeto } from './catalogo-dos-guias-online';
import { lerGuiaIncluidoEmCache, usarGuiaOnline } from './guia-online';
import {
  dadosIncluidosDoSilentHill, resumoDoSilentHill, tipoDeListaDoSilentHill, type DadosDoSilentHill,
} from './guia-do-silent-hill';
import { ehLinkHttps, ehSegundo, ehTexto, ehVideoDoGuia, preservaIds, temTextos } from './validacao-do-guia-online';

function passoValido(passo: unknown) {
  if (!ehObjeto(passo) || ![passo.titulo, passo.onde, passo.conferir].every(ehTexto)) return false;
  const { imagem, video } = passo;
  if (imagem !== undefined && (!ehObjeto(imagem) || !ehTexto(imagem.descricao) || !ehTexto(imagem.legenda)
    || ('url' in imagem ? !ehLinkHttps(imagem.url) : typeof imagem.arquivo !== 'string' || !/^[a-z0-9-]+\.png$/.test(imagem.arquivo)))) return false;
  return video === undefined || ehVideoDoGuia(video);
}

function lerDadosDoSilentHill(valor: Record<string, unknown>, anterior = dadosIncluidosDoSilentHill): DadosDoSilentHill | undefined {
  const { roteiro, objetivos, icones } = valor;
  if (!ehObjeto(roteiro) || !ehObjeto(roteiro.preparacao) || !Array.isArray(roteiro.etapas) || !Array.isArray(roteiro.listas)
    || !Array.isArray(objetivos) || !ehObjeto(icones)) return;
  const p = roteiro.preparacao;
  if (![p.aviso, p.edicoes, p.listaDasEdicoes, p.finais, p.mapa, p.avisoDoRoteiro].every(ehTexto)
    || !ehObjeto(p.metas) || ![p.metas.steam, p.metas.xbox, p.metas.playstation].every(ehTexto)
    || !temTextos(p.primeiraCampanha) || !temTextos(p.novoJogo)) return;
  const { etapas, listas } = roteiro;
  if (!etapas.every((etapa) => ehObjeto(etapa) && ehIdentificador(etapa.id)
    && [etapa.titulo, etapa.local, etapa.alerta, etapa.conferencia].every(ehTexto)
    && (etapa.segundos === null || ehSegundo(etapa.segundos))
    && (etapa.referencia === undefined || ehLinkHttps(etapa.referencia))
    && temTextos(etapa.acoes) && Array.isArray(etapa.passos)
    && etapa.acoes.length === etapa.passos.length && etapa.passos.every(passoValido))) return;
  const idsDeEtapa = new Set(etapas.map(({ id }) => id));
  if (!listas.every((lista) => ehObjeto(lista) && idsDeEtapa.has(lista.etapa)
    && typeof lista.tipo === 'string' && tipoDeListaDoSilentHill(lista.tipo)
    && Array.isArray(lista.itens) && lista.itens.length > 0
    && lista.itens.every((item) => ehObjeto(item) && ehIdentificador(item.id) && ehTexto(item.texto)))) return;
  if (!objetivos.every((objetivo) => ehObjeto(objetivo) && ehIdentificador(objetivo.id) && idsDeEtapa.has(objetivo.etapa)
    && [objetivo.titulo, objetivo.ingles, objetivo.texto].every(ehTexto))) return;
  if (!Object.values(icones).every((icone) => typeof icone === 'string'
    && (/^[a-f0-9]{40}\.jpg$/.test(icone) || ehLinkHttps(icone)))) return;

  // Uma revisão publicada deve reconhecer os IDs que a cópia anterior já usava.
  const listasValidadas = listas as DadosDoSilentHill['roteiro']['listas'];
  const chaveDaLista = ({ tipo, etapa }: DadosDoSilentHill['roteiro']['listas'][number]) => `${tipo}-${etapa}`;
  if (!preservaIds(etapas, anterior.roteiro.etapas, ({ id }) => id)
    || !preservaIds(objetivos, anterior.objetivos, ({ id }) => id)
    || !preservaIds(listasValidadas, anterior.roteiro.listas, chaveDaLista)
    || !preservaIds(listasValidadas.flatMap(({ itens }) => itens), [], ({ id }) => id)) return;
  const itensPorLista = new Map(listasValidadas.map((lista) => [chaveDaLista(lista), lista.itens]));
  if (!anterior.roteiro.listas.every((lista) => preservaIds(itensPorLista.get(chaveDaLista(lista)) ?? [], lista.itens, ({ id }) => id))) return;
  return valor as DadosDoSilentHill;
}

export function lerEtapasDoSilentHillEmCache() {
  return lerGuiaIncluidoEmCache(resumoDoSilentHill, dadosIncluidosDoSilentHill, lerDadosDoSilentHill).roteiro.etapas
    .map(({ id, titulo }) => ({ identificador: id, titulo }));
}

export function usarDadosDoSilentHill(): DadosDoSilentHill {
  return usarGuiaOnline(resumoDoSilentHill, dadosIncluidosDoSilentHill, lerDadosDoSilentHill);
}
