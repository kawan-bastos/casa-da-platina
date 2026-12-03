import { caminhoDoCatalogo, caminhoDoInicio, caminhoDoMeuProgresso, caminhoDosGuias } from './destinos-do-inicio';

const chaveDaPaginaDeAbertura = 'casa-da-platina:pagina-de-abertura';

export const paginasDeAbertura = [
  { identificador: 'inicio', titulo: 'Início', caminho: caminhoDoInicio },
  { identificador: 'catalogo', titulo: 'Catálogo de Jogos', caminho: caminhoDoCatalogo },
  { identificador: 'guias', titulo: 'Guias de Platina', caminho: caminhoDosGuias },
  { identificador: 'progresso', titulo: 'Meu progresso', caminho: caminhoDoMeuProgresso },
] as const;

export function lerPaginaDeAbertura() {
  try {
    const identificador = localStorage.getItem(chaveDaPaginaDeAbertura);
    return paginasDeAbertura.find((pagina) => pagina.identificador === identificador) ?? paginasDeAbertura[0];
  } catch {
    return paginasDeAbertura[0];
  }
}

export function salvarPaginaDeAbertura(identificador: (typeof paginasDeAbertura)[number]['identificador']) {
  localStorage.setItem(chaveDaPaginaDeAbertura, identificador);
}
