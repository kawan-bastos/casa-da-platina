import type { Conquista, Guia, Pacote } from './pacotes';
import type { ProgressoDoJogo } from './progresso';

export type EstadoCatalogo =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'pronto'; pacotes: Pacote[] };

export type ObjetivoPendente = {
  pacote: Pacote;
  conquista: Conquista;
  itensMarcados: number;
  totalDeItens: number;
};

export type ProgressoMedido = { marcados: number; total: number };

export function percentualDoProgresso({ marcados, total }: ProgressoMedido) {
  return total > 0 ? Math.floor(marcados * 100 / total) : null;
}

export function resumirProgressoDoGuia(guia: Guia, progresso: ProgressoDoJogo) {
  const conquistasSalvas = new Set(progresso.conquistas_concluidas);
  const itensSalvos = new Set(progresso.itens_concluidos);
  const conquistasPendentes = guia.conquistas.filter(({ identificador }) => !conquistasSalvas.has(identificador));
  const conquistasMarcadas = guia.conquistas.length - conquistasPendentes.length;
  const itens = guia.listas.flatMap((lista) => lista.itens);
  const itensMarcados = itens.filter(({ identificador }) => itensSalvos.has(identificador)).length;
  const etapa = guia.etapas.find(({ identificador }) => identificador === progresso.etapa_atual);
  const iniciado = Boolean(etapa) || conquistasMarcadas > 0 || itensMarcados > 0;
  const temObjetivo = guia.conquistas.length > 0 || itens.length > 0;
  const terminou = temObjetivo && conquistasPendentes.length === 0 && itensMarcados === itens.length;
  const situacao = terminou ? 'concluido' : iniciado ? 'em-andamento' : 'nao-iniciado';
  const objetivos = { marcados: conquistasMarcadas + itensMarcados, total: guia.conquistas.length + itens.length };
  return { etapa, situacao, conquistasPendentes, conquistasMarcadas, itensSalvos, objetivos };
}

export function resumirJornadas(guias: Pacote[], progressos: ProgressoDoJogo[]) {
  let guiasConcluidos = 0;
  const emAndamento = [];
  const pendentes: ObjetivoPendente[] = [];
  const porJogo = new Map<string, ProgressoMedido>();

  for (const [indice, pacote] of guias.entries()) {
    const progresso = progressos[indice];
    const guia = pacote.guia;
    if (!guia || !progresso) continue;

    const { etapa, situacao, conquistasPendentes, itensSalvos, objetivos } = resumirProgressoDoGuia(guia, progresso);
    porJogo.set(pacote.jogo.identificador, objetivos);
    if (situacao === 'concluido') guiasConcluidos += 1;
    if (situacao !== 'em-andamento') continue;

    emAndamento.push({ pacote, etapa, objetivos });
    for (const conquista of conquistasPendentes) {
      const listasVinculadas = guia.listas.filter(({ identificador }) => conquista.listas.includes(identificador));
      const itensVinculados = listasVinculadas.flatMap((lista) => lista.itens);
      pendentes.push({
        pacote, conquista,
        itensMarcados: itensVinculados.filter(({ identificador }) => itensSalvos.has(identificador)).length,
        totalDeItens: itensVinculados.length,
      });
    }
  }
  return { guiasConcluidos, emAndamento, pendentes, porJogo };
}
