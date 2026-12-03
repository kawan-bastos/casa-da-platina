const chaveDosEfeitosVisuais = 'casa-da-platina:efeitos-visuais';
const chaveDaRolagemAutomatica = 'casa-da-platina:rolagem-automatica-catalogo';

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

export function lerRolagemAutomatica() {
  try {
    return localStorage.getItem(chaveDaRolagemAutomatica) !== 'desativada';
  } catch {
    return true;
  }
}

export function salvarRolagemAutomatica(ativa: boolean) {
  if (ativa) localStorage.removeItem(chaveDaRolagemAutomatica);
  else localStorage.setItem(chaveDaRolagemAutomatica, 'desativada');
}
