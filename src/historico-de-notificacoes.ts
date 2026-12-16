const chaveDoHistorico = 'casa-da-platina:notificacoes';
const eventoDoHistorico = 'casa-da-platina:notificacoes-alteradas';

export type Notificacao = {
  identificador: string;
  tipo: 'steam' | 'guia' | 'aplicativo';
  titulo: string;
  detalhes: string;
  criadaEm: number;
  lida: boolean;
  destino?: string;
};

const semNotificacoes: readonly Notificacao[] = [];
let textoLido: string | null | undefined;
let historicoLido = semNotificacoes;

function interpretarHistorico(texto: string | null): readonly Notificacao[] {
  const porIdentificador = new Map<string, Notificacao>();
  try {
    const dados: unknown = JSON.parse(texto ?? 'null');
    if (!Array.isArray(dados)) return semNotificacoes;
    for (const entrada of dados) {
      if (!entrada || typeof entrada !== 'object') continue;
      const { identificador, tipo, titulo, detalhes, criadaEm, lida, destino } = entrada as Partial<Record<keyof Notificacao, unknown>>;
      if (typeof identificador !== 'string' || !identificador || porIdentificador.has(identificador)
        || (tipo !== 'steam' && tipo !== 'guia' && tipo !== 'aplicativo')
        || typeof titulo !== 'string' || !titulo.trim() || typeof detalhes !== 'string'
        || typeof criadaEm !== 'number' || !Number.isFinite(new Date(criadaEm).getTime())) continue;
      porIdentificador.set(identificador, {
        identificador, tipo, titulo, detalhes, criadaEm, lida: lida === true,
        destino: typeof destino === 'string' && destino.startsWith('#/') ? destino : undefined,
      });
    }
  } catch {
    return semNotificacoes;
  }
  return [...porIdentificador.values()].sort((a, b) => b.criadaEm - a.criadaEm);
}

export function lerHistoricoDeNotificacoes() {
  try {
    const texto = localStorage.getItem(chaveDoHistorico);
    if (texto !== textoLido) {
      historicoLido = interpretarHistorico(texto);
      textoLido = texto;
    }
    return historicoLido;
  } catch {
    return semNotificacoes;
  }
}

export function acompanharHistoricoDeNotificacoes(atualizar: () => void) {
  function aoMudarArmazenamento(evento: StorageEvent) {
    if (evento.key === chaveDoHistorico || evento.key === null) atualizar();
  }
  window.addEventListener(eventoDoHistorico, atualizar);
  window.addEventListener('storage', aoMudarArmazenamento);
  return () => {
    window.removeEventListener(eventoDoHistorico, atualizar);
    window.removeEventListener('storage', aoMudarArmazenamento);
  };
}

export function marcarNotificacoesComoLidas(identificador?: string) {
  const historico = interpretarHistorico(localStorage.getItem(chaveDoHistorico));
  const deveMarcar = (notificacao: Notificacao) => !notificacao.lida
    && (identificador === undefined || notificacao.identificador === identificador);
  if (!historico.some(deveMarcar)) return;
  const atualizado = historico.map((notificacao) => deveMarcar(notificacao) ? { ...notificacao, lida: true } : notificacao);
  localStorage.setItem(chaveDoHistorico, JSON.stringify(atualizado));
  window.dispatchEvent(new Event(eventoDoHistorico));
}

export function registrarNotificacao(notificacao: Notificacao) {
  registrarNotificacoes([notificacao]);
}

export function registrarNotificacoes(notificacoes: readonly Notificacao[]) {
  if (notificacoes.length === 0) return;
  const historico = interpretarHistorico(localStorage.getItem(chaveDoHistorico));
  const identificadores = new Set(historico.map(({ identificador }) => identificador));
  const novas: Notificacao[] = [];
  for (const notificacao of notificacoes) {
    if (identificadores.has(notificacao.identificador)) continue;
    novas.push(notificacao);
    identificadores.add(notificacao.identificador);
  }
  if (novas.length === 0) return;
  localStorage.setItem(chaveDoHistorico, JSON.stringify([...novas, ...historico]));
  window.dispatchEvent(new Event(eventoDoHistorico));
}
