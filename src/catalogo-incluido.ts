import { jogoDoCuphead, slugDoCuphead } from './guia-do-cuphead';
import { normalizarTextoDeBusca } from './busca';
import type { ColecaoDoCatalogo } from './destinos-do-inicio';
import { guiaPublicado, slugDoPiloto } from './guia-publicado';
import { jogoDoSilentHill, slugDoSilentHill } from './guia-do-silent-hill';
import type { JogoOnline } from './jogos-do-catalogo';

const nomesDasPlataformas: Readonly<Record<number, string>> = {
  6: 'PC (Windows)',
  48: 'PlayStation 4',
  49: 'Xbox One',
  130: 'Nintendo Switch',
  167: 'PlayStation 5',
  169: 'Xbox Series X|S',
};

const semImagens = { id_capa: null, id_arte: null };
type ColecaoEditorial = Exclude<ColecaoDoCatalogo, 'todos'>;

const selecionados = [
  { colecao: 'descobrir' as const, jogo: { identificador: -268910, titulo: jogoDoCuphead.titulo,
    edicao: 'Jogo base + The Delicious Last Course', slug: slugDoCuphead, id_aplicativo_steam: 268910, ...semImagens },
    plataformas: [6, 48, 49, 167, 169] },
  {
    colecao: 'descobrir' as const,
    jogo: {
      identificador: -292030,
      titulo: guiaPublicado.jogo.titulo,
      edicao: 'Remastered',
      slug: slugDoPiloto,
      id_aplicativo_steam: guiaPublicado.jogo.id_aplicativo_steam,
      ...semImagens,
    },
    plataformas: [6, 48, 49, 167, 169],
  },
  {
    colecao: 'remakes' as const,
    jogo: {
      identificador: -jogoDoSilentHill.id_aplicativo_steam,
      titulo: jogoDoSilentHill.titulo,
      edicao: 'Standard / Deluxe',
      slug: slugDoSilentHill,
      id_aplicativo_steam: jogoDoSilentHill.id_aplicativo_steam,
      ...semImagens,
    },
    plataformas: [6, 167, 169],
  },
].map(({ jogo, plataformas, colecao }) => ({
  jogo: { ...jogo, plataformas: plataformas.map((plataforma) => nomesDasPlataformas[plataforma]) } satisfies JogoOnline,
  plataformas,
  colecao,
}));

export function jogosNaColecaoEditorial(colecao: ColecaoEditorial) {
  return selecionados.filter((entrada) => entrada.colecao === colecao).map(({ jogo }) => jogo);
}

export function combinarComOIncluido(jogos: readonly JogoOnline[], incluidos: readonly JogoOnline[]) {
  const corresponde = (jogo: JogoOnline, incluido: JogoOnline) =>
    jogo.slug === incluido.slug || jogo.id_aplicativo_steam === incluido.id_aplicativo_steam;
  const unidos = jogos.map((jogo) => {
    const incluido = incluidos.find((entrada) => corresponde(jogo, entrada));
    return incluido ? { ...jogo, titulo: incluido.titulo, id_aplicativo_steam: incluido.id_aplicativo_steam } : jogo;
  });
  return [...unidos, ...incluidos.filter((incluido) => !jogos.some((jogo) => corresponde(jogo, incluido)))];
}

export function buscarNoCatalogoIncluido(termo = '', plataforma: number | null = null) {
  const palavras = normalizarTextoDeBusca(termo).replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  return selecionados.filter(({ jogo, plataformas }) => {
    const titulo = normalizarTextoDeBusca(`${jogo.titulo} ${jogo.edicao ?? ''}`);
    return (plataforma === null || plataformas.includes(plataforma)) && palavras.every((palavra) => titulo.includes(palavra));
  }).map(({ jogo }) => jogo);
}
