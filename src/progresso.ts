import { invoke } from '@tauri-apps/api/core';

export type ModoSpoilers = 'sem_spoilers' | 'baseado_no_progresso' | 'completo';

export type ProgressoDoJogo = {
  etapa_atual: string | null;
  modo_spoilers: ModoSpoilers;
  conquistas_concluidas: string[];
  itens_concluidos: string[];
};

export type AlteracaoProgresso =
  | { tipo: 'conquista'; identificador: string; concluida: boolean }
  | { tipo: 'item_de_lista'; identificador: string; concluido: boolean }
  | { tipo: 'etapa_atual'; identificador: string | null }
  | { tipo: 'modo_spoilers'; modo: ModoSpoilers };

export function lerProgresso(identificadorJogo: string): Promise<ProgressoDoJogo> {
  return invoke<ProgressoDoJogo>('ler_progresso', { identificadorJogo });
}

export function lerProgressoDosJogos(identificadores: string[]): Promise<ProgressoDoJogo[]> {
  return invoke<ProgressoDoJogo[]>('ler_progresso_dos_jogos', { identificadores });
}

export function atualizarProgresso(identificadorJogo: string, alteracao: AlteracaoProgresso): Promise<void> {
  return invoke<void>('atualizar_progresso', { identificadorJogo, alteracao });
}
