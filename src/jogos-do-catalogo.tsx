import { caminhoDoCuphead, idSteamDoCuphead, slugDoCuphead } from './guia-do-cuphead';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { QualidadeDasCapas } from './preferencias-de-desempenho';
import { normalizarTextoDeBusca } from './busca';
import { buscarNoCatalogoIncluido } from './catalogo-incluido';
import { caminhoDoPiloto, guiaPublicado, slugDoPiloto } from './guia-publicado';
import { caminhoDoSilentHill, idSteamDoSilentHill, slugDoSilentHill } from './guia-do-silent-hill';
import { acompanharConexao, lerConexao } from './integracao-steam';
import type { Pacote } from './pacotes';

export type DadosDoJogoOnline = {
  titulo: string;
  edicao: string | null;
  plataformas: string[];
  id_capa: string | null;
  id_arte: string | null;
  ids_capturas?: string[];
  id_aplicativo_steam: number | null;
  slug: string | null;
};
export type JogoOnline = DadosDoJogoOnline & { identificador: number };
export const dadosDoPiloto: DadosDoJogoOnline = {
  titulo: guiaPublicado.jogo.titulo, edicao: 'Remastered', plataformas: guiaPublicado.jogo.plataformas,
  slug: slugDoPiloto, id_aplicativo_steam: guiaPublicado.jogo.id_aplicativo_steam,
  id_capa: null, id_arte: null,
};

type Pagina = { jogos: JogoOnline[]; proxima_pagina: number | null };
type EstadoDaLista = Pagina & { chave: string; carregando: boolean; quantidadeInicial?: number; erro?: unknown };
const listaVazia: Pagina = { jogos: [], proxima_pagina: null };
const rotaDoJogoOnline = '#/jogos/igdb/';
const rotaAntigaDoJogoOnline = '#/catalogo/igdb/';

export function caminhoDoJogoOnline(jogo: JogoOnline | number) {
  if (typeof jogo === 'number') return `${rotaDoJogoOnline}${jogo}`;
  if (jogo.id_aplicativo_steam === idSteamDoCuphead || jogo.slug === slugDoCuphead) return caminhoDoCuphead;
  if (jogo.id_aplicativo_steam === idSteamDoSilentHill || jogo.slug === slugDoSilentHill
    || jogo.slug === 'silent-hill-2-deluxe-edition') return caminhoDoSilentHill;
  return temConquistasSteam(jogo) ? caminhoDoPiloto : `${rotaDoJogoOnline}${jogo.identificador}`;
}

export function lerRotaDoJogoOnline(caminho: string) {
  const rota = caminho.startsWith(rotaAntigaDoJogoOnline) ? rotaAntigaDoJogoOnline : rotaDoJogoOnline;
  if (!caminho.startsWith(rota)) return;
  const trecho = caminho.slice(rota.length).split('?')[0];
  const identificador = Number(trecho);
  if (/^[1-9][0-9]*$/.test(trecho) && identificador <= 0xffffffff) {
    return { identificador, antiga: rota === rotaAntigaDoJogoOnline };
  }
}

export function temConquistasSteam<T extends DadosDoJogoOnline>(jogo: T): jogo is T & { id_aplicativo_steam: 292030 } {
  return jogo.id_aplicativo_steam === 292030 && jogo.slug === slugDoPiloto;
}

export function pacoteDaEdicao(jogo: DadosDoJogoOnline, pacotes: Pacote[]) {
  if (!temConquistasSteam(jogo)) return;
  const compativeis = pacotes.filter(({ jogo: local }) => local.id_aplicativo_steam === jogo.id_aplicativo_steam
      && /^(?:the )?witcher 3 wild hunt remastered$/.test(normalizarTextoDeBusca(local.titulo).replace(/[^a-z0-9]+/g, ' ').trim())
      && local.plataformas.some((plataforma) => /^(?:pc(?: microsoft)?(?: windows)?|windows)$/.test(
        normalizarTextoDeBusca(plataforma).replace(/[^a-z0-9]+/g, ' ').trim(),
      )));
  if (compativeis.length === 1) return compativeis[0];
}

export function plataformasDoJogo(jogo: DadosDoJogoOnline) {
  return jogo.plataformas.map((nome) => nome === 'PC (Microsoft Windows)' ? 'PC (Windows)' : nome).join(' · ')
    || 'Plataforma não informada';
}

export function mensagemDaConsulta(erro: unknown) {
  switch (erro) {
    case 'busca_invalida': return 'Digite pelo menos duas letras ou números.';
    case 'limite_requisicoes': return 'Muitas consultas em sequência. Aguarde um momento e tente novamente.';
    case 'jogo_nao_encontrado': return 'Este jogo não foi encontrado no catálogo.';
    default: return 'Não foi possível carregar o catálogo. Tente novamente em instantes.';
  }
}

export function usePaginaDoCatalogo(ativa: boolean, termo = '', plataforma: number | null = null) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const chave = JSON.stringify([termo, plataforma]);
  const [estado, definirEstado] = useState<EstadoDaLista>();
  const pedidoAtual = useRef<{ chave: string } | null>(null);

  const consultar = useCallback(async (pagina: number) => {
    if (!lerConexao() || pedidoAtual.current?.chave === chave) return;
    const pedido = { chave };
    pedidoAtual.current = pedido;
    definirEstado((anterior) => ({ ...(pagina > 0 && anterior?.chave === chave ? anterior : listaVazia),
      chave, carregando: true, erro: undefined }));
    try {
      const resultado = await invoke<Pagina>('listar_jogos_online', { termo, plataforma, pagina });
      if (pedidoAtual.current !== pedido) return;
      definirEstado((anterior) => {
        const jogos = pagina > 0 && anterior?.chave === chave ? anterior.jogos : [];
        const unicos = new Map(jogos.map((jogo) => [jogo.identificador, jogo]));
        for (const jogo of resultado.jogos) unicos.set(jogo.identificador, jogo);
        return { chave, jogos: [...unicos.values()], proxima_pagina: resultado.proxima_pagina, carregando: false,
          quantidadeInicial: pagina === 0 ? unicos.size : anterior?.quantidadeInicial };
      });
    } catch (erro) {
      if (pedidoAtual.current === pedido) definirEstado((anterior) => ({
        ...(anterior?.chave === chave ? anterior : listaVazia), chave, carregando: false, erro,
      }));
    } finally {
      if (pedidoAtual.current === pedido) pedidoAtual.current = null;
    }
  }, [chave, plataforma, termo]);

  const atual = estado?.chave === chave ? estado : undefined;
  useEffect(() => {
    if (ativa && conectado && !atual) void consultar(0);
  }, [ativa, conectado, consultar, atual]);

  const usandoIncluido = !atual?.jogos.length && (!conectado || (atual?.erro != null && atual.erro !== 'busca_invalida'));
  const jogos = usandoIncluido ? buscarNoCatalogoIncluido(termo, plataforma) : atual?.jogos ?? listaVazia.jogos;

  return {
    conectado,
    jogos,
    primeiraPagina: usandoIncluido ? jogos : atual?.jogos.slice(0, atual.quantidadeInicial ?? 0) ?? listaVazia.jogos,
    carregando: conectado && (atual?.carregando ?? true),
    erro: usandoIncluido ? undefined : atual?.erro,
    usandoIncluido,
    consultaOnlineDesativada: atual?.erro === 'servico_nao_configurado',
    temMais: atual?.proxima_pagina != null,
    tentarNovamente: () => consultar(atual?.proxima_pagina ?? 0),
    carregarMais: () => { if (atual?.proxima_pagina != null) void consultar(atual.proxima_pagina); },
  };
}

const imagensEmAndamento = new Map<string, Promise<ArrayBuffer>>();
const filaDeImagens: (() => void)[] = [];
let imagensBaixando = 0;

function iniciarDownloadDeImagem() {
  if (imagensBaixando < 5) filaDeImagens.shift()?.();
}

function baixarImagem(identificador: string, panoramica: boolean, variante: QualidadeDasCapas) {
  const chave = `${variante}:${panoramica}:${identificador}`;
  const pendente = imagensEmAndamento.get(chave);
  if (pendente) return pendente;
  const consulta = new Promise<ArrayBuffer>((resolver, rejeitar) => {
    filaDeImagens.push(() => {
      imagensBaixando += 1;
      void invoke<ArrayBuffer>('ler_capa_online', { identificador, panoramica, variante: variante === 'economico' ? variante : undefined })
        .then(resolver, rejeitar).finally(() => {
          imagensBaixando -= 1;
          iniciarDownloadDeImagem();
        });
    });
    iniciarDownloadDeImagem();
  }).finally(() => imagensEmAndamento.delete(chave));
  imagensEmAndamento.set(chave, consulta);
  return consulta;
}

export function useImagemDoJogoOnline({ identificador, panoramica = false, alternativa, incluida, variante = 'padrao' }: {
  identificador?: string | null;
  panoramica?: boolean;
  alternativa?: string | null;
  incluida?: string;
  variante?: QualidadeDasCapas;
}) {
  const chave = JSON.stringify([identificador, panoramica, variante, alternativa, incluida]);
  const [resultado, definirResultado] = useState<{ chave: string; url: string | null }>();
  const [incluidaComFalha, definirIncluidaComFalha] = useState<string>();
  useEffect(() => {
    definirResultado(undefined);
    if (!identificador) return;
    const id = identificador;
    let ativa = true;
    let carregando = false;
    let urlCriada: string | undefined;
    async function carregar() {
      if (!lerConexao() || carregando || urlCriada) return;
      carregando = true;
      try {
        const dados = await baixarImagem(id, panoramica, variante).catch((erro: unknown) => {
          if (ativa && lerConexao() && alternativa) return baixarImagem(alternativa, false, variante);
          throw erro;
        });
        if (!ativa) return;
        urlCriada = URL.createObjectURL(new Blob([dados], { type: 'image/jpeg' }));
        definirResultado({ chave, url: urlCriada });
      } catch {
        if (ativa) definirResultado({ chave, url: null });
      } finally {
        carregando = false;
      }
    }
    const parar = acompanharConexao(() => void carregar());
    void carregar();
    return () => {
      ativa = false;
      parar();
      if (urlCriada) URL.revokeObjectURL(urlCriada);
    };
  }, [chave, identificador, panoramica, alternativa, variante]);

  const url = resultado?.chave === chave ? resultado.url : undefined;
  return {
    url: url ?? (incluida && incluida !== incluidaComFalha ? incluida : incluidaComFalha === incluida && incluida ? null : url),
    indicarFalha: () => {
      if (url) definirResultado({ chave, url: null });
      else if (incluida) definirIncluidaComFalha(incluida);
    },
  };
}

export function CapaDoJogoOnline({ identificador, classe = 'capa-catalogo-online', panoramica = false, alternativa, incluida }: {
  identificador?: string | null;
  classe?: string;
  panoramica?: boolean;
  alternativa?: string | null;
  incluida?: string;
}) {
  const { url, indicarFalha } = useImagemDoJogoOnline({ identificador, panoramica, alternativa, incluida });
  return url ? <img className={classe} src={url} alt="" decoding="async" onError={indicarFalha} /> : null;
}
