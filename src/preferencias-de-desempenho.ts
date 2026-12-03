const chaveDosEfeitosVisuais = 'casa-da-platina:efeitos-visuais';
const chaveDaRolagemAutomatica = 'casa-da-platina:rolagem-automatica-catalogo';
const chaveDaQualidadeDasCapas = 'casa-da-platina:qualidade-das-capas';

export type EfeitosVisuais = 'padrao' | 'reduzido';
export type QualidadeDasCapas = 'padrao' | 'economico';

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

export function lerQualidadeDasCapas(): QualidadeDasCapas {
  try {
    return localStorage.getItem(chaveDaQualidadeDasCapas) === 'economico' ? 'economico' : 'padrao';
  } catch {
    return 'padrao';
  }
}

export function salvarQualidadeDasCapas(qualidade: QualidadeDasCapas) {
  if (qualidade === 'economico') localStorage.setItem(chaveDaQualidadeDasCapas, qualidade);
  else localStorage.removeItem(chaveDaQualidadeDasCapas);
}
