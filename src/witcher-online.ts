import conteudo from '../conteudo/guia-the-witcher-3.json' with { type: 'json' };
import { ehObjeto, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { usarGuiaOnline } from './guia-online';
import { estimativasDoGuiaPublicado, guiaPublicado, plataformasDoGuiaPublicado } from './guia-publicado';
import { ehTexto, temTextos } from './validacao-do-guia-online';

type TextoDoPasso = {
  titulo: string;
  onde: string;
  antes?: string;
  como: string[];
  conferir?: string;
};

export type TextosDoPomarBranco = {
  mapa: string;
  percurso: string[];
  passos: Record<keyof typeof conteudo.pomarBranco.passos, TextoDoPasso>;
};

type TextosDoWitcher = { preparacao: typeof conteudo.preparacao; pomarBranco: TextosDoPomarBranco };

const resumoDoWitcher: EntradaDeGuiaOnline = {
  id: 'the-witcher-3',
  versao: '1.0.0',
  titulo: guiaPublicado.jogo.titulo,
  plataformas: plataformasDoGuiaPublicado,
  estimativas: estimativasDoGuiaPublicado,
  semPerdiveis: false,
};

const plataformas = ['steam', 'xbox', 'playstation'] as const;
const idsDePasso = Object.keys(conteudo.pomarBranco.passos);

function preparacaoValida(preparacao: unknown) {
  if (!ehObjeto(preparacao)) return false;
  const { aviso, metas, progresso, mapa, campanha, saves } = preparacao;
  if (!ehTexto(aviso) || !ehObjeto(metas) || !ehObjeto(progresso) || !ehObjeto(campanha)
    || !temTextos(mapa) || !ehTexto(saves)) return false;
  const { plataformas: instrucoes, conquistas, trofeus, jornada } = progresso;
  return ehObjeto(instrucoes) && plataformas.every((id) => temTextos(metas[id]) && ehTexto(instrucoes[id]))
    && [conquistas, trofeus, jornada, campanha.inicio, campanha.dificuldade, campanha.conclusao, campanha.expansoes].every(ehTexto);
}

function passoValido(passo: unknown) {
  return ehObjeto(passo) && ehTexto(passo.titulo) && ehTexto(passo.onde) && temTextos(passo.como)
    && (passo.antes === undefined || ehTexto(passo.antes))
    && (passo.conferir === undefined || ehTexto(passo.conferir));
}

function lerTextosDoWitcher(valor: Record<string, unknown>): TextosDoWitcher | undefined {
  const { preparacao, pomarBranco } = valor;
  if (!preparacaoValida(preparacao) || !ehObjeto(pomarBranco)) return;
  const { mapa, percurso, passos } = pomarBranco;
  if (!ehTexto(mapa) || !temTextos(percurso) || !ehObjeto(passos) || !idsDePasso.every((id) => passoValido(passos[id]))) return;
  return valor as TextosDoWitcher;
}

export function usarTextosDoWitcher(): TextosDoWitcher {
  return usarGuiaOnline<TextosDoWitcher>(resumoDoWitcher, conteudo, lerTextosDoWitcher);
}
