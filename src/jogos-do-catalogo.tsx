import { caminhoDoCuphead, idSteamDoCuphead, slugDoCuphead } from './guia-do-cuphead';
import { useState } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { caminhoDoCatalogo } from './destinos-do-inicio';
import { caminhoDoPiloto, guiaPublicado, slugDoPiloto } from './guia-publicado';
import { caminhoDoSilentHill, idSteamDoSilentHill, slugDoSilentHill } from './guia-do-silent-hill';
import type { Pacote } from './pacotes';

export type DadosDoJogo = {
  titulo: string;
  edicao: string | null;
  plataformas: string[];
  id_aplicativo_steam: number | null;
  slug: string | null;
};
export type JogoDoCatalogo = DadosDoJogo & { identificador: number };
export const dadosDoPiloto = {
  titulo: guiaPublicado.jogo.titulo, edicao: 'Remastered', plataformas: guiaPublicado.jogo.plataformas,
  slug: slugDoPiloto, id_aplicativo_steam: 292030 as const,
} satisfies DadosDoJogo;

export function caminhoDoJogoIncluido(jogo: JogoDoCatalogo) {
  if (jogo.id_aplicativo_steam === idSteamDoCuphead || jogo.slug === slugDoCuphead) return caminhoDoCuphead;
  if (jogo.id_aplicativo_steam === idSteamDoSilentHill || jogo.slug === slugDoSilentHill
    || jogo.slug === 'silent-hill-2-deluxe-edition') return caminhoDoSilentHill;
  return temConquistasSteam(jogo) ? caminhoDoPiloto : caminhoDoCatalogo;
}

export function temConquistasSteam<T extends DadosDoJogo>(jogo: T): jogo is T & { id_aplicativo_steam: 292030 } {
  return jogo.id_aplicativo_steam === 292030 && jogo.slug === slugDoPiloto;
}

export function pacoteDaEdicao(jogo: DadosDoJogo, pacotes: Pacote[]) {
  if (!temConquistasSteam(jogo)) return;
  const compativeis = pacotes.filter(({ jogo: local }) => local.id_aplicativo_steam === jogo.id_aplicativo_steam
      && /^(?:the )?witcher 3 wild hunt remastered$/.test(normalizarTextoDeBusca(local.titulo).replace(/[^a-z0-9]+/g, ' ').trim())
      && local.plataformas.some((plataforma) => /^(?:pc(?: microsoft)?(?: windows)?|windows)$/.test(
        normalizarTextoDeBusca(plataforma).replace(/[^a-z0-9]+/g, ' ').trim(),
      )));
  if (compativeis.length === 1) return compativeis[0];
}

export function plataformasDoJogo(jogo: DadosDoJogo) {
  return jogo.plataformas.map((nome) => nome === 'PC (Microsoft Windows)' ? 'PC (Windows)' : nome).join(' · ')
    || 'Plataforma não informada';
}

export function useImagemDoJogo(incluida?: string) {
  const [imagemComFalha, definirImagemComFalha] = useState<string>();
  return {
    url: incluida === imagemComFalha ? undefined : incluida,
    indicarFalha: () => definirImagemComFalha(incluida),
  };
}

export function CapaDoJogo({ classe, incluida }: { classe?: string; incluida?: string }) {
  const { url, indicarFalha } = useImagemDoJogo(incluida);
  return url ? <img className={classe} src={url} alt="" decoding="async" onError={indicarFalha} /> : null;
}
