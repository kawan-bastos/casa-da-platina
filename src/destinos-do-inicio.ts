import { caminhoDosJogos, filtrosIniciais, type Filtros } from './catalogo';
import { caminhoDoPiloto, guiaPublicado } from './guia-publicado';
import type { Pacote } from './pacotes';

export const caminhoDoInicio = '#/inicio';
export const caminhoDoCatalogo = '#/';
export const caminhoDosGuias = `${caminhoDoCatalogo}?conteudo=guia`;
export const caminhoDoProgressoInicial = '#/inicio?secao=progresso';

type FiltroDeAtalho = 'todos' | 'guia' | 'mapas' | 'checklists';
export type DestinoDoJogo =
  | { secao: 'mapa' | 'roteiro' | 'checklists' }
  | { secao: 'conquistas'; conquista?: string };

export function caminhoDoCatalogoFiltrado(conteudo: FiltroDeAtalho) {
  return conteudo === 'guia' ? caminhoDosGuias : `${caminhoDoCatalogo}?conteudo=${conteudo}`;
}

export function caminhoDoCatalogoComBusca(termo: string) {
  return `${caminhoDoCatalogo}?${new URLSearchParams({ busca: termo.trim() })}`;
}

export function buscaDoCatalogoNoCaminho(caminho: string) {
  const [pagina, consulta] = caminho.split('?');
  return pagina === caminhoDoCatalogo ? new URLSearchParams(consulta).get('busca')?.trim().slice(0, 120) : undefined;
}

export function filtrosDoAtalho(caminho: string): Filtros | null {
  const [pagina, consulta] = caminho.split('?');
  if (pagina !== caminhoDoCatalogo) return null;
  const conteudo = new URLSearchParams(consulta).get('conteudo');
  if (conteudo === 'todos') return filtrosIniciais;
  return conteudo === 'guia' || conteudo === 'mapas' || conteudo === 'checklists'
    ? { ...filtrosIniciais, conteudo }
    : null;
}

export function caminhoDoJogo(jogo: string, destino?: DestinoDoJogo, origem?: 'guias') {
  return caminhoComDestino(`${caminhoDosJogos}${jogo}`, destino, origem);
}

export function caminhoDaFicha(jogo: Pacote['jogo'], destino?: DestinoDoJogo, origem?: 'guias') {
  return jogo === guiaPublicado.jogo ? caminhoComDestino(caminhoDoPiloto, destino, origem)
    : caminhoDoJogo(jogo.identificador, destino, origem);
}

function caminhoComDestino(pagina: string, destino?: DestinoDoJogo, origem?: 'guias') {
  if (!destino && !origem) return pagina;
  const consulta = new URLSearchParams();
  if (destino) consulta.set('abrir', destino.secao);
  if (destino?.secao === 'conquistas' && destino.conquista) consulta.set('conquista', destino.conquista);
  if (origem) consulta.set('origem', origem);
  return `${pagina}?${consulta}`;
}

export function destinoDoJogo(caminho: string): DestinoDoJogo | undefined {
  if (!caminho.startsWith(caminhoDosJogos)) return;
  const consulta = new URLSearchParams(caminho.split('?')[1]);
  const secao = consulta.get('abrir');
  if (secao === 'mapa' || secao === 'roteiro' || secao === 'checklists') return { secao };
  if (secao === 'conquistas') return { secao, conquista: consulta.get('conquista') ?? undefined };
}
