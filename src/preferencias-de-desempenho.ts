const chaveDosEfeitosVisuais = 'casa-da-platina:efeitos-visuais';

export type EfeitosVisuais = 'padrao' | 'reduzido';

export function lerEfeitosVisuais(): EfeitosVisuais {
  try {
    return localStorage.getItem(chaveDosEfeitosVisuais) === 'reduzido' ? 'reduzido' : 'padrao';
  } catch {
    return 'padrao';
  }
}

export function salvarEfeitosVisuais(efeitos: EfeitosVisuais) {
  if (efeitos === 'reduzido') localStorage.setItem(chaveDosEfeitosVisuais, efeitos);
  else localStorage.removeItem(chaveDosEfeitosVisuais);
}
