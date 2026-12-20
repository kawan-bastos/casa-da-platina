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
export type PlatinaSteamAtiva = { ativa: boolean; localAtiva?: boolean; progresso?: ProgressoMedido; atividadeEm?: number };

const pacotesDeDemonstracao = new Set([
  'casa-da-platina-arquipelago-do-ambar',
  'casa-da-platina-estacao-dos-ventos',
  'casa-da-platina-farol-da-neblina',
  'casa-da-platina-metro-da-aurora',
]);

export function jogosLocaisReais(pacotes: readonly Pacote[]) {
  return pacotes.filter(({ manifesto }) => !pacotesDeDemonstracao.has(manifesto.identificador));
}

function chaveDoJogo({ jogo }: Pacote) {
  return jogo.id_aplicativo_steam ?? jogo.identificador;
}

export function percentualDoProgresso({ marcados, total }: ProgressoMedido) {
  return total > 0 ? Math.floor(marcados * 100 / total) : null;
}

export function conquistasDaMeta<Objetivo extends Pick<Conquista, 'identificador' | 'dlc'>>(
  conquistas: readonly Objetivo[], plataforma?: string, platina?: string,
) {
  return plataforma === 'playstation'
    ? conquistas.filter(({ dlc, identificador }) => dlc === null && identificador !== platina)
    : conquistas;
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
  const terminou = guia.conquistas.length > 0 && conquistasPendentes.length === 0;
  const situacao: 'concluido' | 'em-andamento' | 'nao-iniciado' = terminou ? 'concluido' : iniciado ? 'em-andamento' : 'nao-iniciado';
  const objetivos = { marcados: conquistasMarcadas, total: guia.conquistas.length };
  return { etapa, situacao, conquistasPendentes, conquistasMarcadas, itensSalvos, objetivos, atividadeEm: progresso.atividade_em ?? 0 };
}

export function resumirGuiasPorJogo<ComGuia extends Pacote>(guias: readonly ComGuia[], progressos: readonly ProgressoDoJogo[],
  platinasSteam: ReadonlyMap<number, PlatinaSteamAtiva>) {
  const porJogo = new Map<string | number, ReturnType<typeof resumirProgressoDoGuia> & { pacote: ComGuia; steam?: PlatinaSteamAtiva }>();
  for (const [indice, pacote] of guias.entries()) {
    const progresso = progressos[indice];
    if (!pacote.guia || !progresso) continue;
    const resumo = resumirProgressoDoGuia(pacote.guia, progresso);
    const chave = chaveDoJogo(pacote);
    const steam = typeof chave === 'number' ? platinasSteam.get(chave) : undefined;
    let situacao = resumo.situacao;
    if (steam?.ativa) {
      situacao = steam.progresso && steam.progresso.total > 0 && steam.progresso.marcados === steam.progresso.total
        && !steam.localAtiva ? 'concluido' : 'em-andamento';
    } else if (steam) {
      situacao = 'nao-iniciado';
    }
    const objetivos = steam ? steam.progresso ?? { marcados: 0, total: 0 } : resumo.objetivos;
    const atividadeEm = Math.max(resumo.atividadeEm, steam?.atividadeEm ?? 0);
    const jornada = { ...resumo, pacote, situacao, objetivos, atividadeEm, steam };
    const anterior = porJogo.get(chave);
    const prioridade = { 'nao-iniciado': 0, 'em-andamento': 1, concluido: 2 };
    if (!anterior || prioridade[situacao] > prioridade[anterior.situacao]) porJogo.set(chave, jornada);
  }
  return [...porJogo.values()].sort((a, b) => b.atividadeEm - a.atividadeEm);
}

export function resumirJornadas(guias: Pacote[], progressos: ProgressoDoJogo[], platinasSteam = new Map<number, PlatinaSteamAtiva>()) {
  let guiasConcluidos = 0;
  const emAndamento = [];
  const pendentes: ObjetivoPendente[] = [];
  const porJogo = new Map<string, ProgressoMedido>();

  for (const { pacote, etapa, situacao, conquistasPendentes, itensSalvos, objetivos } of resumirGuiasPorJogo(guias, progressos, platinasSteam)) {
    const guia = pacote.guia!;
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
