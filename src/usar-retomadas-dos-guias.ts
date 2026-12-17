import { useMemo } from 'react';
import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import { ehObjeto, lerCache, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { jogosLocaisReais, resumirProgressoDoGuia, type EstadoCatalogo, type ProgressoMedido } from './dados-do-inicio';
import { caminhoDaFicha, caminhoDaFichaOficial, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { lerFichaOficial } from './formato-do-guia-oficial';
import { arteDoCuphead, capaDoCuphead, guiaPublicadoDoCuphead, guiasDoCuphead, idDaPlatinaDoCuphead,
  idsDeProgressoDoCuphead, idSteamDoCuphead, plataformaDoCupheadSalva } from './guia-do-cuphead';
import { arteDoSilentHill, capaDoSilentHill, guiaPublicadoDoSilentHill, guiasDoSilentHill, idDaPlatinaDoSilentHill,
  idsDeProgressoDoSilentHill, idSteamDoSilentHill, plataformaDoSilentHillSalva } from './guia-do-silent-hill';
import { conquistaDaPlatina, guiasDoWitcher, identificadoresDoProgressoDoGuia, lerEscolhaDoGuia } from './guia-do-witcher';
import { guiaPublicado } from './guia-publicado';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import type { Guia, Pacote } from './pacotes';
import { appSteamDoGuiaOficial, conquistasDaEdicaoOficial, identificadorDoProgressoDoGuiaOficial,
  idDoGuiaDeAShortHike, idSteamDoAShortHike, lerEdicaoDoGuiaOficial } from './progresso-do-guia-oficial';
import { useEdicoesAtivasDosGuiasIncluidos, useEdicoesAtivasDosGuiasOficiais, useRastreamentoSteam } from './rastreamento-steam';
import { useLeituraDoProgresso } from './usar-progresso-dos-guias';
import { idDoPilotoSteam } from './vinculos-com-a-steam';

type Situacao = ReturnType<typeof resumirProgressoDoGuia>['situacao'];
type Destino = Extract<DestinoDoJogo, { secao: 'roteiro' }>;
type JogoDaRetomada = {
  id: string; titulo: string; capa?: string; arte?: string;
  caminho: (destino: Destino, origem?: OrigemDaFicha) => string;
};
export type Retomada = JogoDaRetomada & {
  destino: Destino; etapa?: { titulo: string }; progresso?: ProgressoMedido;
  unidade: 'conquistas' | 'troféus'; atividadeEm: number; situacao: Situacao;
};
type Fonte = JogoDaRetomada & {
  chave: string; edicao?: string; guiaOficial?: string; app?: number; appSteam?: number;
  etapas: readonly { identificador: string; titulo: string }[];
  conquistas: readonly string[]; unidade: Retomada['unidade']; preferida?: boolean;
  itens: ReadonlySet<string>;
  guiaLocal?: Guia;
};

export function jogoDaRetomada(pacote: Pacote): JogoDaRetomada {
  const { jogo } = pacote;
  const imagens = pacote === guiaPublicado ? { capa: imagensIncluidasDoWitcher.capa, arte: imagensIncluidasDoWitcher.destaque }
    : pacote === guiaPublicadoDoSilentHill ? { capa: capaDoSilentHill, arte: arteDoSilentHill }
      : pacote === guiaPublicadoDoCuphead ? { capa: capaDoCuphead, arte: arteDoCuphead } : {};
  return { id: jogo.identificador, titulo: jogo.titulo, ...imagens,
    caminho: (destino, origem) => caminhoDaFicha(jogo, destino, origem) };
}

function fontesIncluidas(pacote: Pacote, app: number, guias: Record<string, Guia>, chaves: Record<string, string>,
  platina: string, preferida: string): Fonte[] {
  const jogo = jogoDaRetomada(pacote);
  return Object.entries(guias).map(([edicao, guia]) => ({
    ...jogo, chave: chaves[edicao], edicao, app, appSteam: edicao === 'steam' ? app : undefined,
    etapas: guia.etapas, conquistas: guia.conquistas.filter(({ identificador }) => identificador !== platina).map(({ identificador }) => identificador),
    itens: new Set(guia.listas.flatMap(({ itens }) => itens.map(({ identificador }) => identificador))),
    unidade: edicao === 'steam' || edicao === 'xbox' ? 'conquistas' : 'troféus', preferida: edicao === preferida,
  }));
}

function escolhaSalva<Escolha>(ler: (armazenamento: Storage) => Escolha, padrao: Escolha) {
  try { return ler(localStorage); } catch { return padrao; }
}

function fontesOficiais(entrada: EntradaDeGuiaOnline): Fonte[] {
  const { id, titulo, ficha } = entrada;
  if (ficha?.formato !== 1) return [];
  const cache = lerCache(`casa-da-platina:guia-online:${id}:2`);
  const dados = (ehObjeto(cache) && cache.id === id && cache.versao_esquema === 2 ? lerFichaOficial(cache) : undefined)
    ?? (id === idDoGuiaDeAShortHike ? lerFichaOficial(shortHikeIncluido) : undefined);
  if (!dados) return [];
  const preferida = lerEdicaoDoGuiaOficial(id) ?? dados.edicoes[0].id;
  const etapas = dados.capitulos.map(({ id, titulo }) => ({ identificador: id, titulo }));
  return dados.edicoes.map(({ id: edicao, plataforma, platina }) => ({
    id, titulo, capa: ficha.imagem ?? dados.capa, arte: ficha.arte ?? dados.arte, guiaOficial: id, edicao,
    chave: identificadorDoProgressoDoGuiaOficial(id, edicao), appSteam: appSteamDoGuiaOficial(id, edicao), etapas,
    conquistas: conquistasDaEdicaoOficial(dados, edicao).filter(({ id }) => id !== platina).map(({ id }) => id),
    itens: new Set(dados.listas.filter((lista) => !lista.edicoes || lista.edicoes.includes(edicao))
      .flatMap(({ itens }) => itens.map(({ id }) => id))),
    caminho: (destino, origem) => caminhoDaFichaOficial(id, destino, origem), preferida: edicao === preferida,
    unidade: plataforma === 'playstation' ? 'troféus' : 'conquistas',
  }));
}

const semPacotes: Pacote[] = [];
const prioridade: Record<Situacao, number> = { 'nao-iniciado': 0, concluido: 1, 'em-andamento': 2 };

export function useRetomadasDosGuias(catalogo: EstadoCatalogo, catalogoOficial: readonly EntradaDeGuiaOnline[]) {
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const fontes = useMemo(() => {
    const escolha = escolhaSalva(lerEscolhaDoGuia, { plataforma: 'steam', edicao: 'ps5' });
    const incluidas = [
      ...fontesIncluidas(guiaPublicado, idDoPilotoSteam, { steam: guiasDoWitcher.steam, xbox: guiasDoWitcher.xbox,
        ps4: guiasDoWitcher.playstation, ps5: guiasDoWitcher.playstation }, identificadoresDoProgressoDoGuia,
      conquistaDaPlatina, escolha.plataforma === 'playstation' ? escolha.edicao : escolha.plataforma),
      ...fontesIncluidas(guiaPublicadoDoSilentHill, idSteamDoSilentHill, guiasDoSilentHill, idsDeProgressoDoSilentHill,
        idDaPlatinaDoSilentHill, escolhaSalva(plataformaDoSilentHillSalva, 'steam')),
      ...fontesIncluidas(guiaPublicadoDoCuphead, idSteamDoCuphead, guiasDoCuphead, idsDeProgressoDoCuphead,
        idDaPlatinaDoCuphead, escolhaSalva(plataformaDoCupheadSalva, 'steam')),
    ];
    const oficiais = catalogoOficial.flatMap(fontesOficiais);
    const apps = new Set([...incluidas, ...oficiais].flatMap(({ appSteam }) => appSteam ? [appSteam] : []));
    const locais = jogosLocaisReais(pacotes).flatMap((pacote): Fonte[] => {
      const { guia, jogo } = pacote;
      if (!guia || (jogo.id_aplicativo_steam && apps.has(jogo.id_aplicativo_steam))) return [];
      return [{ ...jogoDaRetomada(pacote), chave: jogo.identificador, etapas: guia.etapas,
        itens: new Set(guia.listas.flatMap(({ itens }) => itens.map(({ identificador }) => identificador))),
        conquistas: guia.conquistas.map(({ identificador }) => identificador), unidade: 'conquistas', guiaLocal: guia }];
    });
    return [...incluidas, ...oficiais, ...locais];
  }, [catalogoOficial, pacotes]);
  const chaves = useMemo(() => fontes.map(({ chave }) => chave), [fontes]);
  const { estado, recarregar } = useLeituraDoProgresso(chaves);
  const edicoesIncluidas = useEdicoesAtivasDosGuiasIncluidos();
  const edicoesOficiais = useEdicoesAtivasDosGuiasOficiais();
  const witcher = useRastreamentoSteam(idDoPilotoSteam);
  const silentHill = useRastreamentoSteam(idSteamDoSilentHill);
  const cuphead = useRastreamentoSteam(idSteamDoCuphead);
  const shortHike = useRastreamentoSteam(idSteamDoAShortHike);
  const rastreamentos: Readonly<Partial<Record<number, typeof witcher>>> = {
    [idDoPilotoSteam]: witcher, [idSteamDoSilentHill]: silentHill, [idSteamDoCuphead]: cuphead, [idSteamDoAShortHike]: shortHike,
  };

  const porJogo = new Map<string, Retomada>();
  const retomadaPorJogo = new Map<string, Retomada>();
  if (estado?.tipo === 'pronto') for (const [indice, fonte] of fontes.entries()) {
    const salvo = estado.progressos[indice];
    const { app, appSteam, edicao, guiaOficial, guiaLocal } = fonte;
    const rastreamento = appSteam ? rastreamentos[appSteam] : undefined;
    const ativa = rastreamento?.ativo || (app && edicao && edicoesIncluidas?.[app]?.includes(edicao))
      || (guiaOficial && edicao && edicoesOficiais.get(guiaOficial)?.includes(edicao));
    const marcadas = new Set(salvo.conquistas_concluidas);
    const progresso = appSteam ? rastreamento?.progresso : {
      marcados: fonte.conquistas.filter((id) => marcadas.has(id)).length, total: fonte.conquistas.length,
    };
    const concluiu = Boolean(progresso?.total && progresso.marcados === progresso.total);
    const situacao = guiaLocal ? resumirProgressoDoGuia(guiaLocal, salvo).situacao
      : ativa ? concluiu ? 'concluido' : 'em-andamento' : 'nao-iniciado';
    const etapa = fonte.etapas.find(({ identificador }) => identificador === salvo.etapa_atual);
    const atividadeEm = Math.max(salvo.atividade_em ?? 0, rastreamento?.atividadeEm ?? 0);
    const resumo = { ...fonte, situacao, atividadeEm, etapa, progresso,
      destino: { secao: 'roteiro', edicao, etapa: etapa?.identificador } } satisfies Retomada;
    const anterior = porJogo.get(fonte.id);
    if (!anterior || prioridade[situacao] > prioridade[anterior.situacao]
      || (situacao === anterior.situacao && (atividadeEm > anterior.atividadeEm
        || (atividadeEm === anterior.atividadeEm && fonte.preferida)))) {
      porJogo.set(fonte.id, resumo);
    }
    const temAvancoLocal = etapa || salvo.itens_concluidos.some((id) => fonte.itens.has(id));
    const retomada = retomadaPorJogo.get(fonte.id);
    if (!concluiu && (situacao === 'em-andamento' || temAvancoLocal) && (!retomada || atividadeEm > retomada.atividadeEm
      || (atividadeEm === retomada.atividadeEm && fonte.preferida))) {
      retomadaPorJogo.set(fonte.id, resumo);
    }
  }
  const resumos = [...porJogo.values()];
  const retomadas = [...retomadaPorJogo.values()].filter(({ id }) => porJogo.get(id)?.situacao !== 'concluido')
    .sort((a, b) => b.atividadeEm - a.atividadeEm || Number(Boolean(b.etapa)) - Number(Boolean(a.etapa)));
  const emAndamento = resumos.filter(({ situacao }) => situacao === 'em-andamento').length;
  const concluidas = resumos.filter(({ situacao }) => situacao === 'concluido').length;
  return { estado, recarregar, porJogo, retomadas, emAndamento, concluidas };
}
