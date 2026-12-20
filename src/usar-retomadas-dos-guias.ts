import { useMemo } from 'react';
import type { EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { lerEtapasDoCupheadEmCache } from './cuphead-online';
import { conquistasDaMeta, jogosLocaisReais, resumirProgressoDoGuia, type EstadoCatalogo, type ProgressoMedido } from './dados-do-inicio';
import { caminhoDaFicha, caminhoDaFichaOficial, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { fichasOficiaisIncluidas } from './fichas-oficiais-incluidas';
import { lerFichaOficial, type EdicaoDaFicha, type PlataformaDaFicha } from './formato-do-guia-oficial';
import { arteDoCuphead, capaDoCuphead, guiaPublicadoDoCuphead, guiasDoCuphead, idDaPlatinaDoCuphead,
  idsDeProgressoDoCuphead, idSteamDoCuphead, plataformaDoCupheadSalva } from './guia-do-cuphead';
import { arteDoSilentHill, capaDoSilentHill, guiaPublicadoDoSilentHill, guiasDoSilentHill, idDaPlatinaDoSilentHill,
  idsDeProgressoDoSilentHill, idSteamDoSilentHill, plataformaDoSilentHillSalva } from './guia-do-silent-hill';
import { conquistaDaPlatina, guiasDoWitcher, identificadoresDoProgressoDoGuia, lerEscolhaDoGuia } from './guia-do-witcher';
import { guiaPublicado } from './guia-publicado';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import type { Conquista, Guia, Pacote } from './pacotes';
import { conquistasDaEdicaoOficial, conquistasSteamDaFichaOficial, identificadorDoProgressoDoGuiaOficial,
  lerEdicaoDoGuiaOficial } from './progresso-do-guia-oficial';
import { lerPublicacaoEmCache } from './publicacao-oficial';
import { resumirRastreamentoSteam, useEdicoesAtivasDosGuiasIncluidos, useEdicoesAtivasDosGuiasOficiais,
  useLeiturasDoRastreamentoSteam } from './rastreamento-steam';
import { lerEtapasDoSilentHillEmCache } from './silent-hill-online';
import { useLeituraDoProgresso } from './usar-progresso-dos-guias';
import { idDoPilotoSteam } from './vinculos-com-a-steam';
import { lerEtapasDoWitcherEmCache } from './witcher-online';

type Situacao = ReturnType<typeof resumirProgressoDoGuia>['situacao'];
type Destino = Extract<DestinoDoJogo, { secao: 'roteiro' }>;
type JogoDaRetomada = {
  id: string; titulo: string; capa?: string; arte?: string;
  caminho: (destino?: DestinoDoJogo, origem?: OrigemDaFicha) => string;
};
export type Retomada = JogoDaRetomada & {
  destino: Destino; etapa?: { titulo: string }; progresso?: ProgressoMedido;
  unidade: 'conquistas' | 'troféus'; atividadeEm: number; situacao: Situacao;
};
export type EdicaoNoPerfil = Retomada & {
  chave: string; plataforma?: PlataformaDaFicha; rotuloDaEdicao?: string;
  meta?: ProgressoMedido; conclusao?: 'platina' | 'lista-completa' | 'jogo-base';
  emAndamento: boolean; temAtividade: boolean; progressoManual: boolean;
};
type Fonte = JogoDaRetomada & {
  chave: string; edicao?: string; guiaOficial?: string; app?: number; appSteam?: number; steam?: EdicaoDaFicha['steam'];
  plataforma?: PlataformaDaFicha; rotuloDaEdicao?: string; platina?: string;
  etapas: readonly { identificador: string; titulo: string }[];
  conquistas: readonly Pick<Conquista, 'identificador' | 'dlc'>[];
  unidade: Retomada['unidade']; preferida?: boolean;
  itens: ReadonlySet<string>;
  guiaLocal?: Guia;
};

function jogoDaRetomada(pacote: Pacote): JogoDaRetomada {
  const { jogo } = pacote;
  const imagens = pacote === guiaPublicado ? { capa: imagensIncluidasDoWitcher.capa, arte: imagensIncluidasDoWitcher.destaque }
    : pacote === guiaPublicadoDoSilentHill ? { capa: capaDoSilentHill, arte: arteDoSilentHill }
      : pacote === guiaPublicadoDoCuphead ? { capa: capaDoCuphead, arte: arteDoCuphead } : {};
  return { id: jogo.identificador, titulo: jogo.titulo, ...imagens,
    caminho: (destino, origem) => caminhoDaFicha(jogo, destino, origem) };
}

function fontesIncluidas(pacote: Pacote, app: number, guias: Record<string, Guia>, chaves: Record<string, string>,
  platina: string, preferida: string, etapas: Fonte['etapas']): Fonte[] {
  const jogo = jogoDaRetomada(pacote);
  return Object.entries(guias).map(([edicao, guia]) => {
    const plataforma = edicao === 'steam' || edicao === 'xbox' ? edicao : 'playstation';
    return {
      ...jogo, chave: chaves[edicao], edicao, plataforma, app, appSteam: plataforma === 'steam' ? app : undefined,
      platina: plataforma === 'playstation' ? platina : undefined,
      rotuloDaEdicao: edicao === 'ps4' || edicao === 'ps5' ? edicao.toUpperCase() : undefined,
      etapas, conquistas: guia.conquistas,
      itens: new Set(guia.listas.flatMap(({ itens }) => itens.map(({ identificador }) => identificador))),
      unidade: plataforma === 'playstation' ? 'troféus' : 'conquistas', preferida: edicao === preferida,
    };
  });
}

function escolhaSalva<Escolha>(ler: (armazenamento: Storage) => Escolha, padrao: Escolha) {
  try { return ler(localStorage); } catch { return padrao; }
}

function fontesOficiais(entrada: EntradaDeGuiaOnline): Fonte[] {
  const { id, titulo, ficha } = entrada;
  if (ficha?.formato !== 1) return [];
  const incluida = fichasOficiaisIncluidas.get(id);
  const dados = lerPublicacaoEmCache({ tipo: 'guia', id, esquema: 2, conteudoIncluido: incluida, ler: lerFichaOficial })?.dados
    ?? incluida;
  if (!dados) return [];
  const preferida = lerEdicaoDoGuiaOficial(id) ?? dados.edicoes[0].id;
  const etapas = dados.capitulos.map(({ id, titulo }) => ({ identificador: id, titulo }));
  return dados.edicoes.map(({ id: edicao, plataforma, rotulo, platina, steam }) => ({
    id, titulo, capa: ficha.imagem ?? dados.capa, arte: ficha.arte ?? dados.arte, guiaOficial: id,
    edicao, plataforma, rotuloDaEdicao: rotulo, platina,
    chave: identificadorDoProgressoDoGuiaOficial(id, edicao), appSteam: steam?.appId, steam, etapas,
    conquistas: conquistasDaEdicaoOficial(dados, edicao).map(({ id, expansao }) => ({ identificador: id, dlc: expansao ?? null })),
    itens: new Set(dados.listas.filter((lista) => !lista.edicoes || lista.edicoes.includes(edicao))
      .flatMap(({ itens }) => itens.map(({ id }) => id))),
    caminho: (destino, origem) => caminhoDaFichaOficial(id, destino, origem), preferida: edicao === preferida,
    unidade: plataforma === 'playstation' ? 'troféus' : 'conquistas',
  }));
}

const semPacotes: Pacote[] = [];
const prioridade: Record<Situacao, number> = { 'nao-iniciado': 0, concluido: 1, 'em-andamento': 2 };

function horarioDaAtividade(valor: number | null | undefined) {
  return valor && valor > 0 && Number.isFinite(new Date(valor).getTime()) ? valor : 0;
}

export function useRetomadasDosGuias(catalogo: EstadoCatalogo, catalogoOficial: readonly EntradaDeGuiaOnline[]) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const fontes = useMemo(() => {
    const escolha = escolhaSalva(lerEscolhaDoGuia, { plataforma: 'steam', edicao: 'ps5' });
    const incluidas = [
      ...fontesIncluidas(guiaPublicado, idDoPilotoSteam, { steam: guiasDoWitcher.steam, xbox: guiasDoWitcher.xbox,
        ps4: guiasDoWitcher.playstation, ps5: guiasDoWitcher.playstation }, identificadoresDoProgressoDoGuia,
      conquistaDaPlatina, escolha.plataforma === 'playstation' ? escolha.edicao : escolha.plataforma, lerEtapasDoWitcherEmCache()),
      ...fontesIncluidas(guiaPublicadoDoSilentHill, idSteamDoSilentHill, guiasDoSilentHill, idsDeProgressoDoSilentHill,
        idDaPlatinaDoSilentHill, escolhaSalva(plataformaDoSilentHillSalva, 'steam'), lerEtapasDoSilentHillEmCache()),
      ...fontesIncluidas(guiaPublicadoDoCuphead, idSteamDoCuphead, guiasDoCuphead, idsDeProgressoDoCuphead,
        idDaPlatinaDoCuphead, escolhaSalva(plataformaDoCupheadSalva, 'steam'), lerEtapasDoCupheadEmCache()),
    ];
    const oficiais = catalogoOficial.flatMap(fontesOficiais);
    const apps = new Set([...incluidas, ...oficiais].flatMap(({ appSteam }) => appSteam ? [appSteam] : []));
    const locais = jogosLocaisReais(pacotes).flatMap((pacote): Fonte[] => {
      const { guia, jogo } = pacote;
      if (!guia || (jogo.id_aplicativo_steam && apps.has(jogo.id_aplicativo_steam))) return [];
      return [{ ...jogoDaRetomada(pacote), chave: jogo.identificador, etapas: guia.etapas,
        itens: new Set(guia.listas.flatMap(({ itens }) => itens.map(({ identificador }) => identificador))),
        conquistas: guia.conquistas, unidade: 'conquistas', guiaLocal: guia }];
    });
    return [...incluidas, ...oficiais, ...locais];
  }, [catalogoOficial, pacotes]);
  const chaves = useMemo(() => fontes.map(({ chave }) => chave), [fontes]);
  const { estado, recarregar } = useLeituraDoProgresso(chaves);
  const edicoesIncluidas = useEdicoesAtivasDosGuiasIncluidos();
  const edicoesOficiais = useEdicoesAtivasDosGuiasOficiais();
  const rastreamentos = useLeiturasDoRastreamentoSteam();

  const porJogo = new Map<string, Retomada>();
  const retomadaPorJogo = new Map<string, Retomada>();
  const edicoes: EdicaoNoPerfil[] = [];
  if (estado?.tipo === 'pronto') for (const [indice, fonte] of fontes.entries()) {
    const salvo = estado.progressos[indice];
    const { app, appSteam, edicao, guiaOficial, guiaLocal } = fonte;
    const estadoSteam = appSteam ? rastreamentos[appSteam]?.estado : undefined;
    const rastreamento = resumirRastreamentoSteam(estadoSteam);
    const ativa = rastreamento.ativo || (app && edicao && edicoesIncluidas?.[app]?.includes(edicao))
      || (!appSteam && guiaOficial && edicao && edicoesOficiais.get(guiaOficial)?.includes(edicao));
    const conclusoesLocais = salvo.conquistas_concluidas;
    const marcadas = appSteam ? conquistasSteamDaFichaOficial(fonte.steam, estadoSteam)
      : guiaOficial && !conclusoesLocais.length ? undefined : new Set(conclusoesLocais);
    const conquistas = fonte.conquistas.filter(({ identificador }) => identificador !== fonte.platina);
    function contar(objetivos: Fonte['conquistas']) {
      return marcadas ? {
        marcados: objetivos.filter(({ identificador }) => marcadas.has(identificador)).length, total: objetivos.length,
      } : appSteam && !fonte.steam ? rastreamento.progresso : undefined;
    }
    const progresso = contar(conquistas);
    const concluiu = Boolean(progresso?.total && progresso.marcados === progresso.total);
    const situacao = guiaLocal ? resumirProgressoDoGuia(guiaLocal, salvo).situacao
      : ativa ? concluiu ? 'concluido' : 'em-andamento' : 'nao-iniciado';
    const etapa = fonte.etapas.find(({ identificador }) => identificador === salvo.etapa_atual);
    const atividadeEm = Math.max(horarioDaAtividade(salvo.atividade_em), horarioDaAtividade(rastreamento.atividadeEm));
    const resumo = { ...fonte, situacao, atividadeEm, etapa, progresso,
      destino: { secao: 'roteiro', edicao, etapa: etapa?.identificador } } satisfies Retomada;
    const anterior = porJogo.get(fonte.id);
    if (!anterior || prioridade[situacao] > prioridade[anterior.situacao]
      || (situacao === anterior.situacao && (atividadeEm > anterior.atividadeEm
        || (atividadeEm === anterior.atividadeEm && fonte.preferida)))) {
      porJogo.set(fonte.id, resumo);
    }
    const temAvancoLocal = etapa || salvo.itens_concluidos.some((id) => fonte.itens.has(id));
    const meta = fonte.plataforma === 'playstation'
      ? contar(conquistasDaMeta(fonte.conquistas, fonte.plataforma, fonte.platina))
      : progresso;
    const concluiuMeta = Boolean(meta?.total && meta.marcados === meta.total);
    const temPlatina = fonte.platina && marcadas?.has(fonte.platina);
    edicoes.push({
      ...resumo, meta,
      conclusao: fonte.plataforma === 'playstation' ? temPlatina ? 'platina' : concluiuMeta ? 'jogo-base' : undefined
        : fonte.plataforma && concluiuMeta ? 'lista-completa' : undefined,
      emAndamento: Boolean(ativa || (guiaLocal && situacao === 'em-andamento')),
      temAtividade: Boolean(ativa || salvo.etapa_atual || temAvancoLocal || progresso?.marcados || temPlatina),
      progressoManual: !appSteam,
    });
    const retomada = retomadaPorJogo.get(fonte.id);
    if (!concluiu && (situacao === 'em-andamento' || temAvancoLocal) && (!retomada || atividadeEm > retomada.atividadeEm
      || (atividadeEm === retomada.atividadeEm && fonte.preferida))) {
      retomadaPorJogo.set(fonte.id, resumo);
    }
  }
  const retomadas = [...retomadaPorJogo.values()].filter(({ id }) => porJogo.get(id)?.situacao !== 'concluido')
    .sort((a, b) => b.atividadeEm - a.atividadeEm || Number(Boolean(b.etapa)) - Number(Boolean(a.etapa)));
  return { estado, recarregar, porJogo, retomadas, edicoes };
}
