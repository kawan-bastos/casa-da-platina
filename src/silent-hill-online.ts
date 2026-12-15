import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useState } from 'react';
import {
  compararVersoes, ehIdentificador, ehObjeto, ehVersao, guardarCache, lerCache, usarEntradaDeGuiaOnline,
} from './catalogo-dos-guias-online';
import {
  dadosIncluidosDoSilentHill, resumoDoSilentHill, tipoDeListaDoSilentHill, type DadosDoSilentHill,
} from './guia-do-silent-hill';

const chave = `casa-da-platina:guia-online:${resumoDoSilentHill.id}:1`;
type Publicacao = DadosDoSilentHill & { versao_esquema: 1; id: string; versao: string };

function ehTexto(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0;
}

function textos(valor: unknown): valor is string[] {
  return Array.isArray(valor) && valor.length > 0 && valor.every(ehTexto);
}

function ehLink(valor: unknown) {
  if (typeof valor !== 'string') return false;
  try { return new URL(valor).protocol === 'https:'; } catch { return false; }
}

function segundos(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 0;
}

function passoValido(passo: unknown) {
  if (!ehObjeto(passo) || ![passo.titulo, passo.onde, passo.conferir].every(ehTexto)) return false;
  const { imagem, video } = passo;
  if (imagem !== undefined && (!ehObjeto(imagem) || !ehTexto(imagem.descricao) || !ehTexto(imagem.legenda)
    || ('url' in imagem ? !ehLink(imagem.url) : typeof imagem.arquivo !== 'string' || !/^[a-z0-9-]+\.png$/.test(imagem.arquivo)))) return false;
  return video === undefined || (ehObjeto(video) && typeof video.video === 'string' && /^[A-Za-z0-9_-]{11}$/.test(video.video)
    && ehTexto(video.titulo) && ehTexto(video.canal) && segundos(video.inicio)
    && (video.fim === undefined || (segundos(video.fim) && video.fim > video.inicio)));
}

function preservaIds<T>(novos: T[], anteriores: T[], id: (item: T) => string) {
  const ids = new Set(novos.map(id));
  return ids.size === novos.length && anteriores.every((item) => ids.has(id(item)));
}

function prepararPublicacao(valor: unknown): Publicacao | undefined {
  if (!ehObjeto(valor) || valor.versao_esquema !== 1 || valor.id !== resumoDoSilentHill.id || !ehVersao(valor.versao)
    || compararVersoes(valor.versao, resumoDoSilentHill.versao) < 0) return;
  const { roteiro, objetivos, icones } = valor;
  if (!ehObjeto(roteiro) || !ehObjeto(roteiro.preparacao) || !Array.isArray(roteiro.etapas) || !Array.isArray(roteiro.listas)
    || !Array.isArray(objetivos) || !ehObjeto(icones)) return;
  const p = roteiro.preparacao;
  if (![p.aviso, p.edicoes, p.listaDasEdicoes, p.finais, p.mapa, p.avisoDoRoteiro].every(ehTexto)
    || !ehObjeto(p.metas) || ![p.metas.steam, p.metas.xbox, p.metas.playstation].every(ehTexto)
    || !textos(p.primeiraCampanha) || !textos(p.novoJogo)) return;
  const { etapas, listas } = roteiro;
  if (!etapas.every((etapa) => ehObjeto(etapa) && ehIdentificador(etapa.id)
    && [etapa.titulo, etapa.local, etapa.alerta, etapa.conferencia].every(ehTexto)
    && (etapa.segundos === null || segundos(etapa.segundos))
    && (etapa.referencia === undefined || ehLink(etapa.referencia))
    && textos(etapa.acoes) && Array.isArray(etapa.passos)
    && etapa.acoes.length === etapa.passos.length && etapa.passos.every(passoValido))) return;
  const idsDeEtapa = new Set(etapas.map(({ id }) => id));
  if (!listas.every((lista) => ehObjeto(lista) && idsDeEtapa.has(lista.etapa)
    && typeof lista.tipo === 'string' && tipoDeListaDoSilentHill(lista.tipo)
    && Array.isArray(lista.itens) && lista.itens.length > 0
    && lista.itens.every((item) => ehObjeto(item) && ehIdentificador(item.id) && ehTexto(item.texto)))) return;
  if (!objetivos.every((objetivo) => ehObjeto(objetivo) && ehIdentificador(objetivo.id) && idsDeEtapa.has(objetivo.etapa)
    && [objetivo.titulo, objetivo.ingles, objetivo.texto].every(ehTexto))) return;
  if (!Object.values(icones).every((icone) => typeof icone === 'string'
    && (/^[a-f0-9]{40}\.jpg$/.test(icone) || ehLink(icone)))) return;

  // Uma revisão publicada deve reconhecer os IDs que a cópia incluída já usava.
  const incluida = dadosIncluidosDoSilentHill;
  const listasValidadas = listas as DadosDoSilentHill['roteiro']['listas'];
  const chaveDaLista = ({ tipo, etapa }: DadosDoSilentHill['roteiro']['listas'][number]) => `${tipo}-${etapa}`;
  if (!preservaIds(etapas, incluida.roteiro.etapas, ({ id }) => id)
    || !preservaIds(objetivos, incluida.objetivos, ({ id }) => id)
    || !preservaIds(listasValidadas, incluida.roteiro.listas, chaveDaLista)
    || !preservaIds(listasValidadas.flatMap(({ itens }) => itens), [], ({ id }) => id)) return;
  const itensPorLista = new Map(listasValidadas.map((lista) => [chaveDaLista(lista), lista.itens]));
  if (!incluida.roteiro.listas.every((lista) => preservaIds(itensPorLista.get(chaveDaLista(lista)) ?? [], lista.itens, ({ id }) => id))) return;
  return valor as Publicacao;
}

export function usarDadosDoSilentHill(): DadosDoSilentHill {
  const entrada = usarEntradaDeGuiaOnline(resumoDoSilentHill);
  const [publicacao, definirPublicacao] = useState(() => prepararPublicacao(lerCache(chave)));
  useEffect(() => {
    if (!isTauri() || !entrada || (publicacao && compararVersoes(entrada.versao, publicacao.versao) <= 0)) return;
    let vigente = true;
    void invoke<unknown>('baixar_guia_oficial', { id: entrada.id, versao: entrada.versao })
      .then((valor) => {
        const recebido = prepararPublicacao(valor);
        if (!vigente || recebido?.versao !== entrada.versao) return;
        guardarCache(chave, recebido);
        definirPublicacao(recebido);
      })
      .catch(() => undefined);
    return () => { vigente = false; };
  }, [entrada, publicacao]);
  return publicacao ?? dadosIncluidosDoSilentHill;
}
