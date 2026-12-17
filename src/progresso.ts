import { invoke } from '@tauri-apps/api/core';

export type ModoSpoilers = 'sem_spoilers' | 'baseado_no_progresso' | 'completo';

export type ProgressoDoJogo = {
  etapa_atual: string | null;
  modo_spoilers: ModoSpoilers;
  conquistas_concluidas: string[];
  itens_concluidos: string[];
  atividade_em?: number | null;
};

export type AlteracaoProgresso =
  | { tipo: 'conquista'; identificador: string; concluida: boolean }
  | { tipo: 'item_de_lista'; identificador: string; concluido: boolean }
  | { tipo: 'etapa_atual'; identificador: string | null }
  | { tipo: 'modo_spoilers'; modo: ModoSpoilers };

export function identificadorDoProgressoSteam(idAplicativo: number) {
  return `conquistas-steam-${idAplicativo}`;
}

function atualizarMarcacao(marcados: string[], identificador: string, concluido: boolean) {
  if (!concluido) return marcados.filter((marcado) => marcado !== identificador);
  return marcados.includes(identificador) ? marcados : [...marcados, identificador];
}

export function aplicarAlteracaoAoProgresso(progresso: ProgressoDoJogo, alteracao: AlteracaoProgresso): ProgressoDoJogo {
  switch (alteracao.tipo) {
    case 'etapa_atual':
      return { ...progresso, etapa_atual: alteracao.identificador };
    case 'conquista':
      return {
        ...progresso,
        conquistas_concluidas: atualizarMarcacao(progresso.conquistas_concluidas, alteracao.identificador, alteracao.concluida),
      };
    case 'item_de_lista':
      return {
        ...progresso,
        itens_concluidos: atualizarMarcacao(progresso.itens_concluidos, alteracao.identificador, alteracao.concluido),
      };
    case 'modo_spoilers':
      return { ...progresso, modo_spoilers: alteracao.modo };
  }
}

export function lerProgresso(identificadorJogo: string): Promise<ProgressoDoJogo> {
  return invoke<ProgressoDoJogo>('ler_progresso', { identificadorJogo });
}

export function lerProgressoDosJogos(identificadores: string[]): Promise<ProgressoDoJogo[]> {
  return invoke<ProgressoDoJogo[]>('ler_progresso_dos_jogos', { identificadores });
}

export function atualizarProgresso(identificadorJogo: string, alteracao: AlteracaoProgresso): Promise<void> {
  return invoke<void>('atualizar_progresso', { identificadorJogo, alteracao });
}
