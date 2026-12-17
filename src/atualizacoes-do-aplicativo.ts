import { Channel, invoke, isTauri } from '@tauri-apps/api/core';
import { caminhoDasConfiguracoes } from './destinos-do-inicio';
import { marcarNotificacoesComoLidas, registrarNotificacao } from './historico-de-notificacoes';

type Configuracao = {
  versao_instalada: string;
  disponivel: boolean;
  versao_de_previa?: string;
  notas_da_versao_instalada?: string;
};
type Progresso = { etapa: 'download'; recebidos: number; total: number | null } | { etapa: 'instalacao' };
type Situacao =
  | { etapa: 'inicial' | 'sem-canal' | 'verificando' | 'em-dia' }
  | { etapa: 'disponivel'; versao: string }
  | { etapa: 'download'; versao: string; percentual?: number }
  | { etapa: 'instalacao'; versao: string }
  | { etapa: 'falha-na-verificacao'; mensagem: string }
  | { etapa: 'falha-na-instalacao'; versao: string; mensagem: string };

type EstadoDasAtualizacoes = {
  situacao: Situacao;
  versaoInstalada?: string;
  ultimaVerificacao?: number;
  versaoAdiada?: string;
  avisoNaAbertura: boolean;
  versaoDaPrevia?: string;
  notasDaAtualizacaoInstalada?: { versao: string; texto: string };
};

export const caminhoDasAtualizacoes = `${caminhoDasConfiguracoes}?categoria=atualizacoes`;
const chaveDaVerificacao = 'casa-da-platina:ultima-verificacao-de-atualizacoes';
const notasDaPrevia = [
  '• Novos atalhos para objetivos nos roteiros.',
  '• Melhorias na navegação dos mapas.',
  '• Correções na navegação por teclado.',
].join('\n');
const assinantes = new Set<() => void>();
let estado: EstadoDasAtualizacoes = {
  situacao: { etapa: 'inicial' }, ultimaVerificacao: lerUltimaVerificacao(), avisoNaAbertura: false,
};
let iniciou = false;

function lerUltimaVerificacao() {
  try {
    const instante = Number(localStorage.getItem(chaveDaVerificacao));
    if (instante > 0 && Number.isFinite(new Date(instante).getTime())) return instante;
  } catch {
    // A consulta continua disponível quando o armazenamento local falha.
  }
}

export function lerEstadoDasAtualizacoes() {
  return estado;
}

export function acompanharAtualizacoes(assinante: () => void) {
  assinantes.add(assinante);
  return () => { assinantes.delete(assinante); };
}

function publicar(alteracao: Partial<EstadoDasAtualizacoes>) {
  estado = { ...estado, ...alteracao };
  assinantes.forEach((assinante) => assinante());
}

function operacaoEmAndamento() {
  return ['verificando', 'download', 'instalacao'].includes(estado.situacao.etapa);
}

function identificadorDoAviso(versao: string) {
  return `atualizacao-do-aplicativo:${versao}`;
}

function lerAviso(versao: string) {
  try {
    marcarNotificacoesComoLidas(identificadorDoAviso(versao));
  } catch {
    // A leitura do sino é independente da instalação.
  }
}

function guardarVerificacao(instante: number, versao: string | null) {
  try {
    localStorage.setItem(chaveDaVerificacao, String(instante));
  } catch {
    // O horário da consulta continua disponível nesta sessão.
  }
  if (!versao) return;
  try {
    registrarNotificacao({
      identificador: identificadorDoAviso(versao),
      tipo: 'aplicativo',
      titulo: 'Atualização disponível',
      detalhes: `A versão ${versao} está disponível para baixar e instalar.`,
      criadaEm: instante,
      lida: false,
      destino: caminhoDasAtualizacoes,
    });
  } catch {
    // A atualização continua disponível em Configurações.
  }
}

export async function verificarAtualizacoes({ naAbertura = false } = {}) {
  if (operacaoEmAndamento() || estado.situacao.etapa === 'sem-canal') return;
  if (!isTauri()) {
    publicar({ situacao: { etapa: 'sem-canal' } });
    return;
  }
  publicar({ situacao: { etapa: 'verificando' } });
  try {
    if (!estado.versaoInstalada) {
      const configuracao = await invoke<Configuracao>('ler_configuracao_das_atualizacoes');
      if (configuracao.versao_de_previa) {
        publicar({
          versaoInstalada: configuracao.versao_instalada,
          situacao: { etapa: 'sem-canal' },
          versaoDaPrevia: naAbertura ? configuracao.versao_de_previa : undefined,
        });
        return;
      }
      publicar({
        versaoInstalada: configuracao.versao_instalada,
        notasDaAtualizacaoInstalada: configuracao.notas_da_versao_instalada
          ? { versao: configuracao.versao_instalada, texto: configuracao.notas_da_versao_instalada }
          : undefined,
      });
      lerAviso(configuracao.versao_instalada);
      if (!configuracao.disponivel) {
        publicar({ situacao: { etapa: 'sem-canal' } });
        return;
      }
    }
    const versao = await invoke<string | null>('verificar_atualizacao_do_aplicativo');
    const instante = Date.now();
    guardarVerificacao(instante, versao);
    publicar({
      ultimaVerificacao: instante,
      situacao: versao ? { etapa: 'disponivel', versao } : { etapa: 'em-dia' },
      versaoAdiada: versao === estado.versaoAdiada ? estado.versaoAdiada : undefined,
      avisoNaAbertura: naAbertura && Boolean(versao),
    });
  } catch {
    publicar({ situacao: { etapa: 'falha-na-verificacao',
      mensagem: 'Não foi possível verificar as atualizações. Confira sua conexão e tente novamente.' } });
  }
}

export function iniciarVerificacaoDeAtualizacoes() {
  if (iniciou) return;
  iniciou = true;
  void verificarAtualizacoes({ naAbertura: true });
}

export function fecharPreviaDaAtualizacao() {
  publicar({ versaoDaPrevia: undefined });
}

export function concluirPreviaDaAtualizacao() {
  const versao = estado.versaoDaPrevia;
  if (!versao) return;
  publicar({ versaoDaPrevia: undefined, notasDaAtualizacaoInstalada: { versao, texto: notasDaPrevia } });
}

export function fecharNotasDaAtualizacao() {
  publicar({ notasDaAtualizacaoInstalada: undefined });
}

export function adiarAtualizacao() {
  const situacao = estado.situacao;
  if (situacao.etapa !== 'disponivel') return;
  lerAviso(situacao.versao);
  publicar({ versaoAdiada: situacao.versao });
}

export async function baixarEInstalarAtualizacao() {
  const situacao = estado.situacao;
  if (situacao.etapa !== 'disponivel' && situacao.etapa !== 'falha-na-instalacao') return;
  const { versao } = situacao;
  publicar({ situacao: { etapa: 'download', versao } });
  lerAviso(versao);
  const progresso = new Channel<Progresso>((aviso) => {
    if (aviso.etapa === 'instalacao') {
      publicar({ situacao: { etapa: 'instalacao', versao } });
    } else if (aviso.total && aviso.total > 0) {
      const percentual = Math.min(100, Math.floor(aviso.recebidos * 100 / aviso.total));
      publicar({ situacao: { etapa: 'download', versao, percentual } });
    }
  });
  try {
    await invoke('instalar_atualizacao_do_aplicativo', { versao, progresso });
  } catch (erro) {
    const mensagem = typeof erro === 'string' ? erro : 'Não foi possível concluir a atualização. Tente novamente.';
    publicar({ situacao: { etapa: 'falha-na-instalacao', versao, mensagem } });
  }
}
