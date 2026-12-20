import { caminhoDoCatalogo, caminhoDoInicio, caminhoDoMeuPerfil, caminhoDosGuias } from './destinos-do-inicio';

const chaveDaPaginaDeAbertura = 'casa-da-platina:pagina-de-abertura';
const chaveDoTamanhoDaJanela = 'casa-da-platina:tamanho-da-janela';
const chaveDeMinimizarAoFechar = 'casa-da-platina:minimizar-ao-fechar';

export type TamanhoDaJanela = { largura: number; altura: number };

export const paginasDeAbertura = [
  { identificador: 'inicio', titulo: 'Início', caminho: caminhoDoInicio },
  { identificador: 'catalogo', titulo: 'Catálogo de Jogos', caminho: caminhoDoCatalogo },
  { identificador: 'guias', titulo: 'Guias de Platina', caminho: caminhoDosGuias },
  { identificador: 'perfil', titulo: 'Meu perfil', caminho: caminhoDoMeuPerfil },
] as const;

export function lerPaginaDeAbertura() {
  try {
    const salvo = localStorage.getItem(chaveDaPaginaDeAbertura);
    const identificador = salvo === 'progresso' ? 'perfil' : salvo;
    return paginasDeAbertura.find((pagina) => pagina.identificador === identificador) ?? paginasDeAbertura[0];
  } catch {
    return paginasDeAbertura[0];
  }
}

export function salvarPaginaDeAbertura(identificador: (typeof paginasDeAbertura)[number]['identificador']) {
  localStorage.setItem(chaveDaPaginaDeAbertura, identificador);
}

export function lerPreferenciaDoTamanho() {
  try {
    const dados: { ativada?: unknown; tamanho?: Partial<TamanhoDaJanela> } | null =
      JSON.parse(localStorage.getItem(chaveDoTamanhoDaJanela) ?? 'null');
    if (dados?.ativada !== true) return null;
    const { largura, altura } = dados.tamanho ?? {};
    const tamanho = typeof largura === 'number' && Number.isFinite(largura) && largura > 0
      && typeof altura === 'number' && Number.isFinite(altura) && altura > 0 ? { largura, altura } : null;
    return { tamanho };
  } catch {
    return null;
  }
}

export function salvarPreferenciaDoTamanho(ativa: boolean, tamanho: TamanhoDaJanela | null = null) {
  if (ativa) localStorage.setItem(chaveDoTamanhoDaJanela, JSON.stringify({ ativada: true, tamanho }));
  else localStorage.removeItem(chaveDoTamanhoDaJanela);
}

export function lerMinimizarAoFechar() {
  try {
    return localStorage.getItem(chaveDeMinimizarAoFechar) === 'true';
  } catch {
    return false;
  }
}

export function salvarMinimizarAoFechar(ativa: boolean) {
  if (ativa) localStorage.setItem(chaveDeMinimizarAoFechar, 'true');
  else localStorage.removeItem(chaveDeMinimizarAoFechar);
}
