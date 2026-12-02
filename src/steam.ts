import { invoke } from '@tauri-apps/api/core';
import { mensagemDeErro } from './mensagem-de-erro';

export type JogoSteam = { id_aplicativo: number; nome: string | null };
export type ConquistaSteam = { identificador: string; concluida: boolean; nome: string | null };
export type DefinicaoConquistaSteam = {
  identificador: string;
  titulo: string | null;
  descricao: string | null;
  oculta: boolean;
  icone: string | null;
};
export type ConquistasDoJogoSteam = {
  id_aplicativo: number;
  atualizadas_em: number;
  conquistas: ConquistaSteam[];
};
export type AtualizacaoSteam = {
  identificador: string;
  versao: string;
  publicada_em: string;
  trecho: string | null;
};
export type ImportacaoSteam = {
  id_steam64: string;
  atualizacao_automatica: boolean;
  biblioteca: { atualizada_em: number; jogos: JogoSteam[] };
  conquistas_por_jogo: ConquistasDoJogoSteam[];
};
export type SituacaoSteam = { proxy_configurado: boolean; importacao: ImportacaoSteam | null };
export type ErroSteam = { codigo: string; mensagem: string; tentar_novamente_em_segundos?: number };
export type ResultadoSteam = {
  importacao: ImportacaoSteam;
  falhas_de_conquistas: { id_aplicativo: number; erro: ErroSteam }[];
};

export function lerSteam() {
  return invoke<SituacaoSteam>('ler_steam');
}

export function lerDefinicoesConquistasSteam(idAplicativo: number) {
  return invoke<DefinicaoConquistaSteam[]>('ler_definicoes_conquistas_steam', { idAplicativo });
}

export function lerAtualizacoesSteam(idAplicativo: number) {
  return invoke<AtualizacaoSteam[]>('ler_atualizacoes_steam', { idAplicativo });
}

export function vincularSteam(perfil: string) {
  return invoke<ResultadoSteam>('vincular_steam', { perfil });
}

export function atualizarSteam(somenteConquistasPendentes = false) {
  return invoke<ResultadoSteam>('atualizar_steam', { somenteConquistasPendentes });
}

export function definirAtualizacaoAutomaticaSteam(idSteam64: string, ativada: boolean) {
  return invoke<ImportacaoSteam>('definir_atualizacao_automatica_steam', { idSteam64, ativada });
}

export function desvincularSteam() {
  return invoke<void>('desvincular_steam');
}

export function lerErroSteam(erro: unknown, padrao: string): ErroSteam {
  if (typeof erro === 'object' && erro !== null && 'codigo' in erro && 'mensagem' in erro
      && typeof erro.codigo === 'string' && typeof erro.mensagem === 'string') {
    const espera = 'tentar_novamente_em_segundos' in erro ? erro.tentar_novamente_em_segundos : undefined;
    return {
      codigo: erro.codigo,
      mensagem: erro.mensagem,
      tentar_novamente_em_segundos: typeof espera === 'number' && Number.isSafeInteger(espera) && espera >= 0
        ? espera : undefined,
    };
  }
  return { codigo: 'erro_desconhecido', mensagem: mensagemDeErro(erro, padrao) };
}
