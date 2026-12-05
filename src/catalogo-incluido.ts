import { normalizarTextoDeBusca } from './busca';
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
  {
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
