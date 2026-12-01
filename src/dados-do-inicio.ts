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
  return { etapa, situacao, conquistasPendentes, conquistasMarcadas, itensSalvos };
}

export function resumirJornadas(guias: Pacote[], progressos: ProgressoDoJogo[]) {
  let guiasConcluidos = 0;
  const emAndamento = [];
  const pendentes: ObjetivoPendente[] = [];

  for (const [indice, pacote] of guias.entries()) {
    const progresso = progressos[indice];
    const guia = pacote.guia;
    if (!guia || !progresso) continue;

    const { etapa, situacao, conquistasMarcadas, conquistasPendentes, itensSalvos } = resumirProgressoDoGuia(guia, progresso);
    if (situacao === 'concluido') guiasConcluidos += 1;
    if (situacao !== 'em-andamento') continue;

    emAndamento.push({ pacote, etapa, conquistasMarcadas, totalDeConquistas: guia.conquistas.length });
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
  return { guiasConcluidos, emAndamento, pendentes };
}
