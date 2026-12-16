import conteudo from '../conteudo/guia-the-witcher-3.json' with { type: 'json' };

export type EsquemaDoCapitulo = { arquivo: string; descricao: string; legenda: string };

type PassoDoPacote = {
  id: string;
  titulo: string;
  onde: string;
  como: string[];
  conferir?: string;
  antes?: string;
  conquista?: string;
  checklist?: string;
  imagem?: EsquemaDoCapitulo;
  captura?: string;
  video?: { video: string; inicio: number; fim?: number; titulo: string; canal: string; resumo?: string };
};

export type CapituloDoPacote = {
  objetivo: string;
  mapa?: string;
  percurso: readonly string[];
  passos: readonly PassoDoPacote[];
  consulta: { rotulo: string; autor: string; url: string };
};

export type CapituloDoWitcher = Omit<CapituloDoPacote, 'passos'> & {
  passos: readonly (Omit<PassoDoPacote, 'como'> & { como: string })[];
};

export function prepararCapitulosDoWitcher(capitulos: Readonly<Record<string, CapituloDoPacote>>): Record<string, CapituloDoWitcher> {
  return Object.fromEntries(Object.entries(capitulos).map(([id, capitulo]) => [id, {
    ...capitulo,
    passos: capitulo.passos.map((passo) => ({ ...passo, como: passo.como.join('\n') })),
  }]));
}

const capitulosIncluidos = prepararCapitulosDoWitcher(conteudo.capitulos);
const eCapituloDeExpansao = (id: string) => /^(?:hos|baw)-/.test(id);

export const capitulosDoWitcher = Object.fromEntries(
  Object.entries(capitulosIncluidos).filter(([id]) => !eCapituloDeExpansao(id)),
);
export const capitulosDasExpansoes = Object.fromEntries(
  Object.entries(capitulosIncluidos).filter(([id]) => eCapituloDeExpansao(id)),
);
