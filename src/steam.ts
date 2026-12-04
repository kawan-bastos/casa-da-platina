import { invoke } from '@tauri-apps/api/core';
import { mensagemDeErro } from './mensagem-de-erro';

export type DefinicaoConquistaSteam = {
  identificador: string;
  titulo: string | null;
  descricao: string | null;
  oculta: boolean;
  icone: string | null;
};
export type AtualizacaoSteam = {
  identificador: string;
  versao: string;
  publicada_em: string;
  trecho: string | null;
};
export type ErroSteam = { codigo: string; mensagem: string; tentar_novamente_em_segundos?: number };

export function lerDefinicoesConquistasSteam(idAplicativo: number) {
  return invoke<DefinicaoConquistaSteam[]>('ler_definicoes_conquistas_steam', { idAplicativo });
}

export function lerAtualizacoesSteam(idAplicativo: number) {
  return invoke<AtualizacaoSteam[]>('ler_atualizacoes_steam', { idAplicativo });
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
