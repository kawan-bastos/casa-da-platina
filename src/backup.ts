import { invoke } from '@tauri-apps/api/core';

export const caminhoDoBackup = '#/backup';

export type OrigemDoBackup = 'arquivo' | 'copia_de_recuperacao';

export type ReferenciaDePacote = {
  identificador: string;
  identificador_jogo: string;
  titulo: string;
  versao_pacote: string;
};

export type ResumoDoBackup = {
  jogos_com_progresso: number;
  roteiros: number;
  marcacoes: number;
  atualizacao_automatica_steam: boolean;
  pacotes_ausentes: ReferenciaDePacote[];
  pacotes_com_outra_versao: ReferenciaDePacote[];
  jogos_sem_referencia_de_pacote: string[];
};

export type PreviaDaRestauracao = {
  codigo: number;
  nome_arquivo: string;
  resumo: ResumoDoBackup;
};

export function exportarBackup() {
  return invoke<string | null>('exportar_backup');
}

export function prepararRestauracaoBackup(origem: OrigemDoBackup) {
  return invoke<PreviaDaRestauracao | null>('preparar_restauracao_backup', { origem });
}

export function descartarPreviaBackup(codigo: number) {
  return invoke<void>('descartar_previa_backup', { codigo });
}

export function restaurarBackup(codigo: number) {
  return invoke<void>('restaurar_backup', { codigo });
}

export function existeCopiaDeRecuperacao() {
  return invoke<boolean>('existe_copia_de_recuperacao');
}
