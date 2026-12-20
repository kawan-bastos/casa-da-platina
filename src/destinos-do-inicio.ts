import { caminhoDoCuphead, jogoDoCuphead } from './guia-do-cuphead';
import { caminhoDosJogos, filtrosIniciais, type Filtros } from './catalogo';
import { caminhoDoPiloto, guiaPublicado, partesDoGuia, type ParteDoGuia } from './guia-publicado';
import { caminhoDoSilentHill, jogoDoSilentHill } from './guia-do-silent-hill';
import type { Pacote } from './pacotes';

export const caminhoDoInicio = '#/inicio';
export const caminhoDoCatalogo = '#/';
export const caminhoDosPacotesLocais = '#/pacotes-locais';
export const caminhoDosGuias = `${caminhoDoCatalogo}?conteudo=guia`;
export const caminhoDosMapas = `${caminhoDoCatalogo}?conteudo=mapas`;
export const caminhoDaComunidade = '#/comunidade';
export const caminhoDasConfiguracoes = '#/configuracoes';
export const caminhoDoSobreMais = '#/sobre-mais';
export const caminhoDoProgressoInicial = '#/inicio?secao=progresso';
export const caminhoDoMeuProgresso = '#/progresso';
export const caminhoDoMeuPerfil = '#/perfil';

const origensDaFicha = { guias: caminhoDosGuias, progresso: caminhoDoMeuProgresso, perfil: caminhoDoMeuPerfil, mapas: caminhoDoCatalogo,
  'pacotes-locais': caminhoDosPacotesLocais } as const;
const colecoesDoCatalogo = ['todos', 'novos', 'atualizados', 'remakes', 'descobrir'] as const;
export type ColecaoDoCatalogo = (typeof colecoesDoCatalogo)[number];
export type OrigemDaFicha = keyof typeof origensDaFicha | `colecao-${ColecaoDoCatalogo}`;

export function colecaoDoCatalogoNosParametros(consulta: string | undefined) {
  const colecao = new URLSearchParams(consulta).get('colecao');
  return colecoesDoCatalogo.find((opcao) => opcao === colecao);
}

export function caminhoDaColecaoDoCatalogo(colecao: ColecaoDoCatalogo) {
  return `${caminhoDoCatalogo}?colecao=${colecao}`;
}

export function origemDaFicha(caminho: string): OrigemDaFicha | undefined {
  if (caminho === caminhoDosGuias) return 'guias';
  if (caminho === caminhoDoMeuProgresso) return 'progresso';
  if (caminho === caminhoDoMeuPerfil) return 'perfil';
  if (caminho === caminhoDosPacotesLocais) return 'pacotes-locais';
  if (caminho === caminhoDosMapas) return 'mapas';
  const [pagina, consulta] = caminho.split('?');
  const colecao = pagina === caminhoDoCatalogo ? colecaoDoCatalogoNosParametros(consulta) : undefined;
  if (colecao) return `colecao-${colecao}`;
}

export function linkDeVoltaDoJogo(caminho: string) {
  const [, consulta] = caminho.split('?');
  const origem = new URLSearchParams(consulta).get('origem');
  if (origem === 'guias' || origem === 'progresso' || origem === 'perfil' || origem === 'mapas' || origem === 'pacotes-locais') {
    return origensDaFicha[origem];
  }
  const colecao = colecoesDoCatalogo.find((opcao) => origem === `colecao-${opcao}`);
  return colecao ? caminhoDaColecaoDoCatalogo(colecao) : caminhoDoCatalogo;
}

export function textoDeVoltaDoJogo(caminho: string) {
  if (caminho === caminhoDosGuias) return 'Voltar aos guias';
  if (caminho === caminhoDoMeuProgresso) return 'Voltar ao meu progresso';
  if (caminho === caminhoDoMeuPerfil) return 'Voltar ao meu perfil';
  if (caminho === caminhoDosMapas) return 'Voltar aos mapas';
  if (caminho === caminhoDosPacotesLocais) return 'Voltar aos pacotes locais';
  return 'Voltar ao catálogo';
}

type FiltroDeAtalho = 'todos' | 'guia' | 'mapas' | 'checklists';
export type DestinoDoJogo =
  | { secao: 'mapa'; marcador?: string }
  | { secao: 'checklists' }
  | { secao: 'roteiro'; etapa?: string; edicao?: string }
  | { secao: 'guia'; parte?: ParteDoGuia; alvo?: string; expansao?: string }
  | { secao: 'conquistas'; conquista?: string };

export function caminhoDoCatalogoFiltrado(conteudo: FiltroDeAtalho) {
  return conteudo === 'guia' ? caminhoDosGuias : `${caminhoDoCatalogo}?conteudo=${conteudo}`;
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

export function caminhoDoJogo(jogo: string, destino?: DestinoDoJogo, origem?: OrigemDaFicha) {
  return caminhoComDestino(`${caminhoDosJogos}${jogo}`, destino, origem);
}

const prefixoDaFichaOficial = `${caminhoDosJogos}guia/`;

export function caminhoDaFichaOficial(id: string, destino?: DestinoDoJogo, origem: OrigemDaFicha = 'guias') {
  return caminhoComDestino(prefixoDaFichaOficial + id, destino, origem);
}

export function idDaFichaOficial(caminho: string) {
  const [pagina] = caminho.split('?');
  const id = pagina.startsWith(prefixoDaFichaOficial) ? pagina.slice(prefixoDaFichaOficial.length) : '';
  return id.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ? id : undefined;
}

export function caminhoDaFicha(jogo: Pacote['jogo'], destino?: DestinoDoJogo, origem?: OrigemDaFicha) {
  if (jogo === jogoDoCuphead) return caminhoComDestino(caminhoDoCuphead, destino, origem);
  if (jogo === jogoDoSilentHill) return caminhoComDestino(caminhoDoSilentHill, destino, origem);
  return jogo === guiaPublicado.jogo ? caminhoComDestino(caminhoDoPiloto, destino, origem)
    : caminhoDoJogo(jogo.identificador, destino, origem);
}

export function destinoParaAbrirGuia(jogo: Pacote['jogo']): DestinoDoJogo {
  return { secao: jogo === guiaPublicado.jogo || jogo === jogoDoSilentHill || jogo === jogoDoCuphead ? 'guia' : 'roteiro' };
}

function caminhoComDestino(pagina: string, destino?: DestinoDoJogo, origem?: OrigemDaFicha) {
  if (!destino && !origem) return pagina;
  const consulta = new URLSearchParams();
  if (destino) consulta.set('abrir', destino.secao);
  if (destino?.secao === 'guia' && destino.parte) consulta.set('parte', destino.parte);
  if (destino?.secao === 'guia' && destino.alvo) consulta.set('alvo', destino.alvo);
  if (destino?.secao === 'guia' && destino.expansao) consulta.set('expansao', destino.expansao);
  if (destino?.secao === 'roteiro' && destino.etapa) consulta.set('etapa', destino.etapa);
  if (destino?.secao === 'roteiro' && destino.edicao) consulta.set('edicao', destino.edicao);
  if (destino?.secao === 'conquistas' && destino.conquista) consulta.set('conquista', destino.conquista);
  if (destino?.secao === 'mapa' && destino.marcador) consulta.set('marcador', destino.marcador);
  if (origem) consulta.set('origem', origem);
  return `${pagina}?${consulta}`;
}

export function destinoDoJogo(caminho: string): DestinoDoJogo | undefined {
  if (!caminho.startsWith(caminhoDosJogos)) return;
  const [pagina, parametros] = caminho.split('?');
  const consulta = new URLSearchParams(parametros);
  const secao = consulta.get('abrir');
  const fichaOficial = idDaFichaOficial(pagina);
  if (secao === 'guia' && (fichaOficial || pagina === caminhoDoPiloto || pagina === caminhoDoSilentHill || pagina === caminhoDoCuphead)) {
    const alvo = consulta.get('alvo');
    const expansao = fichaOficial && consulta.get('expansao');
    return { secao, parte: partesDoGuia.find(({ identificador }) => identificador === consulta.get('parte'))?.identificador,
      ...(expansao && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(expansao) ? { expansao } : {}),
      alvo: alvo && /^guia-(?:etapa|lista|conquista|item)-[a-z0-9-]+$/.test(alvo) ? alvo : undefined };
  }
  if (secao === 'roteiro') {
    const etapa = consulta.get('etapa');
    const edicao = consulta.get('edicao');
    return { secao, etapa: etapa && /^[a-z0-9-]+$/.test(etapa) ? etapa : undefined,
      edicao: edicao && /^[a-z0-9-]+$/.test(edicao) ? edicao : undefined };
  }
  if (secao === 'mapa') {
    const marcador = consulta.get('marcador');
    return { secao, marcador: marcador && /^[a-z0-9-]+$/.test(marcador) ? marcador : undefined };
  }
  if (secao === 'checklists') return { secao };
  if (secao === 'conquistas') return { secao, conquista: consulta.get('conquista') ?? undefined };
}
