import { lerProgresso, atualizarProgresso, type ProgressoDoJogo } from './progresso.ts';
import { identificadorDoProgressoDoMapa, mapasDoWitcher } from './mapa-do-witcher.ts';

export const marcoDaUnificacaoDoMapa = 'migracao-mapa-unico-v1';
export function identificadorDoMapaUnico(conta?: number) {
  return `mapa-the-witcher-3-unico-${conta === undefined ? 'local' : `conta-${conta}`}`;
}

export function origensDoMapaUnico(conta?: number) {
  // As marcações locais de consoles nunca são transferidas para uma conta Steam identificada.
  return conta === undefined ? [identificadorDoProgressoDoMapa('steam', 'ps5'),
    identificadorDoProgressoDoMapa('xbox', 'ps5'), identificadorDoProgressoDoMapa('playstation', 'ps5'),
    identificadorDoProgressoDoMapa('playstation', 'ps4')] : [identificadorDoProgressoDoMapa('steam', 'ps5', conta)];
}

export async function unificarProgressoDoMapa(conta?: number, ler = lerProgresso, atualizar = atualizarProgresso): Promise<ProgressoDoJogo> {
  const destino = identificadorDoMapaUnico(conta);
  const atual = await ler(destino);
  if (atual.itens_concluidos.includes(marcoDaUnificacaoDoMapa)) return atual;
  const anteriores = await Promise.all(origensDoMapaUnico(conta).map(ler));
  const validos = new Set(mapasDoWitcher[0].regioes[0].marcadores.map(({ identificador }) => identificador));
  const itens = new Set(atual.itens_concluidos);
  for (const progresso of anteriores) for (const item of progresso.itens_concluidos) {
    if (!validos.has(item) || itens.has(item)) continue;
    await atualizar(destino, { tipo: 'item_de_lista', identificador: item, concluido: true });
    itens.add(item);
  }
  // Só confirma a migração após todas as gravações. Uma falha pode ser retomada sem apagar as origens.
  await atualizar(destino, { tipo: 'item_de_lista', identificador: marcoDaUnificacaoDoMapa, concluido: true });
  return { ...atual, itens_concluidos: [...itens, marcoDaUnificacaoDoMapa] };
}

const preparacoes = new Map<string, Promise<ProgressoDoJogo>>();
export function prepararProgressoDoMapa(conta?: number) {
  const chave = identificadorDoMapaUnico(conta);
  let preparacao = preparacoes.get(chave);
  if (!preparacao) {
    preparacao = unificarProgressoDoMapa(conta).finally(() => preparacoes.delete(chave));
    preparacoes.set(chave, preparacao);
  }
  return preparacao;
}
