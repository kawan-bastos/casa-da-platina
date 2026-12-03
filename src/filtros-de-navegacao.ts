const chaveDosFiltros = 'casa-da-platina:filtros-lembrados';

export const plataformasDoFiltro = [
  { identificador: 6, rotulo: 'PC (Windows)', nomesLocais: /^(?:pc(?: microsoft)?(?: windows)?|windows)$/ },
  { identificador: 167, rotulo: 'PlayStation 5', nomesLocais: /^(?:ps5|playstation 5)$/ },
  { identificador: 48, rotulo: 'PlayStation 4', nomesLocais: /^(?:ps4|playstation 4)$/ },
  { identificador: 169, rotulo: 'Xbox Series X|S', nomesLocais: /^xbox series(?: x(?: s)?| s)?$/ },
  { identificador: 130, rotulo: 'Nintendo Switch', nomesLocais: /^(?:nintendo )?switch$/ },
];

type Faixa = { valor: string; rotulo: string; minimo: number; maximo: number };

export const dificuldadesDosGuias: Faixa[] = [
  { valor: 'leve', rotulo: '1 a 4 de 10', minimo: 1, maximo: 4 },
  { valor: 'moderada', rotulo: '5 a 7 de 10', minimo: 5, maximo: 7 },
  { valor: 'alta', rotulo: '8 a 10 de 10', minimo: 8, maximo: 10 },
];
export const temposDosGuias: Faixa[] = [
  { valor: 'curto', rotulo: 'Até 50 h', minimo: 0, maximo: 50 },
  { valor: 'medio', rotulo: '51 a 99 h', minimo: 51, maximo: 99 },
  { valor: 'longo', rotulo: '100 h ou mais', minimo: 100, maximo: Infinity },
];
export const ordensDosGuias = [
  { valor: 'destaques', rotulo: 'Destaques' },
  { valor: 'crescente', rotulo: 'Título A–Z' },
  { valor: 'decrescente', rotulo: 'Título Z–A' },
] as const;
export const situacoesDosGuias = [
  { valor: '', rotulo: 'Todas' },
  { valor: 'em-andamento', rotulo: 'Em andamento' },
  { valor: 'concluido', rotulo: 'Concluído' },
] as const;
export const tamanhosDePaginaDosGuias = [6, 12, 24];

type FiltrosDosGuias = {
  plataforma: string;
  dificuldade: string;
  tempo: string;
  semPerdiveis: boolean;
  situacao: (typeof situacoesDosGuias)[number]['valor'];
  ordem: (typeof ordensDosGuias)[number]['valor'];
  porPagina: number;
};
type DadosDosFiltrosDosGuias = Partial<Record<keyof FiltrosDosGuias, unknown>>;

export type OpcoesDosGuias = FiltrosDosGuias & { busca: string; pagina: number };
export type FiltrosLembrados = { plataformaDoCatalogo: number | null; guias: FiltrosDosGuias };

export const opcoesIniciaisDosGuias: OpcoesDosGuias = {
  plataforma: '', dificuldade: '', tempo: '', semPerdiveis: false, situacao: '',
  ordem: 'destaques', porPagina: 6, busca: '', pagina: 1,
};

export function validarPlataformaDoCatalogo(valor: unknown) {
  return plataformasDoFiltro.find(({ identificador }) => identificador === valor)?.identificador ?? null;
}

export function filtrosValidosDosGuias(dados?: DadosDosFiltrosDosGuias | null): FiltrosDosGuias {
  return {
    plataforma: typeof dados?.plataforma === 'string' ? dados.plataforma : '',
    dificuldade: dificuldadesDosGuias.find(({ valor }) => valor === dados?.dificuldade)?.valor ?? '',
    tempo: temposDosGuias.find(({ valor }) => valor === dados?.tempo)?.valor ?? '',
    semPerdiveis: dados?.semPerdiveis === true,
    situacao: situacoesDosGuias.find(({ valor }) => valor === dados?.situacao)?.valor ?? '',
    ordem: ordensDosGuias.find(({ valor }) => valor === dados?.ordem)?.valor ?? opcoesIniciaisDosGuias.ordem,
    porPagina: tamanhosDePaginaDosGuias.find((tamanho) => tamanho === dados?.porPagina) ?? opcoesIniciaisDosGuias.porPagina,
  };
}

export function lerFiltrosLembrados(): FiltrosLembrados | null {
  try {
    const dados: { plataformaDoCatalogo?: unknown; guias?: DadosDosFiltrosDosGuias | null } | null =
      JSON.parse(localStorage.getItem(chaveDosFiltros) ?? 'null');
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return null;
    return {
      plataformaDoCatalogo: validarPlataformaDoCatalogo(dados.plataformaDoCatalogo),
      guias: filtrosValidosDosGuias(dados.guias),
    };
  } catch {
    return null;
  }
}

export function salvarFiltrosLembrados(filtros: FiltrosLembrados | null) {
  if (filtros) localStorage.setItem(chaveDosFiltros, JSON.stringify(filtros));
  else localStorage.removeItem(chaveDosFiltros);
}
