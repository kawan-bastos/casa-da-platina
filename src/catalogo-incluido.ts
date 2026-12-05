import { normalizarTextoDeBusca } from './busca';
import { comparacoesComunitarias } from './comparacoes-de-platina';
import { guiaPublicado, slugDoPiloto } from './guia-publicado';
import type { JogoOnline } from './jogos-do-catalogo';

const nomesDasPlataformas: Readonly<Record<number, string>> = {
  6: 'PC (Windows)',
  48: 'PlayStation 4',
  49: 'Xbox One',
  130: 'Nintendo Switch',
  167: 'PlayStation 5',
  169: 'Xbox Series X|S',
};

const plataformasDosGuias: Readonly<Record<string, readonly number[]>> = {
  'elden-ring': [6, 48, 49, 167, 169],
  'hades--1': [6, 48, 49, 130, 167, 169],
  'hollow-knight': [48, 49],
};

const semImagens = { id_capa: null, id_arte: null };

const selecionados = [
  {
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
  ...comparacoesComunitarias.flatMap(({ identificadorIgdb, titulo, edicao, slug }) => {
    const plataformas = plataformasDosGuias[slug];
    return plataformas ? [{
      jogo: { identificador: identificadorIgdb, titulo, edicao: edicao ?? null, slug, id_aplicativo_steam: null, ...semImagens },
      plataformas,
    }] : [];
  }),
].map(({ jogo, plataformas }) => ({
  jogo: { ...jogo, plataformas: plataformas.map((plataforma) => nomesDasPlataformas[plataforma]) } satisfies JogoOnline,
  plataformas,
}));

export function buscarNoCatalogoIncluido(termo = '', plataforma: number | null = null) {
  const palavras = normalizarTextoDeBusca(termo).replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  return selecionados.filter(({ jogo, plataformas }) => {
    const titulo = normalizarTextoDeBusca(`${jogo.titulo} ${jogo.edicao ?? ''}`);
    return (plataforma === null || plataformas.includes(plataforma)) && palavras.every((palavra) => titulo.includes(palavra));
  }).map(({ jogo }) => jogo);
}
