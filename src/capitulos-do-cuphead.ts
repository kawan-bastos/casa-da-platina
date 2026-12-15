import dadosDoCuphead from '../conteudo/guia-cuphead.json' with { type: 'json' };

export type PassoCuphead = {
  titulo: string; onde: string; antes?: string; como: string; conferir: string;
  imagem?: string; video?: { video: string; inicio: number; fim?: number; titulo: string; canal: string };
};
export type CapituloCuphead = {
  id: string; titulo: string; local: string; alerta: string; dlc: boolean; passos: PassoCuphead[]; listas: string[];
};

export const capitulosDoCuphead: CapituloCuphead[] = dadosDoCuphead.capitulos;
