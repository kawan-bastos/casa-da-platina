import { atualizarProgresso, lerProgresso } from './progresso';
import { idSteamDoCuphead } from './guia-do-cuphead';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Confirmacao } from './confirmacao';
import type { PlatinaSteamAtiva } from './dados-do-inicio';
import { mensagemDeErro } from './mensagem-de-erro';
import type { DefinicaoConquistaSteam } from './steam';
import { idSteamDoSilentHill } from './guia-do-silent-hill';
import { idDoPilotoSteam, type DesbloqueiosSteam } from './vinculos-com-a-steam';
import { useProgressoDoJogo, type ControleDoProgresso } from './usar-progresso-do-jogo';

type Situacao = 'inativo' | 'procurando' | 'sem_instalacao' | 'sem_conta' | 'escolher_conta'
  | 'aguardando_cache' | 'cache_indisponivel' | 'acompanhando';
type ContaSteam = { identificador: number; nome: string };
type EstadoDoRastreamento = {
  situacao: Situacao;
  conta: ContaSteam | null;
  opcoes_de_conta: ContaSteam[];
  definicoes: DefinicaoConquistaSteam[];
  desbloqueios: DesbloqueiosSteam | null;
  atividade_sem_data_em: number | null;
};
type Leitura = { id_aplicativo: number; revisao: number; estado: EstadoDoRastreamento };

const orientacoes: Record<Exclude<Situacao, 'inativo' | 'acompanhando'>, string> = {
  procurando: 'Procurando a Steam e a conta em uso…',
  sem_instalacao: 'Localize a pasta que contém steam.exe. No Windows, clique com o botão direito no atalho da Steam e escolha Abrir local do arquivo.',
  sem_conta: 'Abra a Steam e entre na conta que você usa para jogar.',
  escolher_conta: 'Selecione a conta Steam usada para jogar.',
  aguardando_cache: 'Abra o jogo pela Steam para carregar suas conquistas',
  cache_indisponivel: 'Aguardando uma nova leitura do cache da Steam.',
};

type Leituras = Readonly<Partial<Record<number, Leitura>>>;
type ControleSteam = {
  leituras: Leituras;
  carregado: boolean;
  erroInicial?: string;
  erros: Readonly<Partial<Record<number, string>>>;
  ocupados: ReadonlySet<number>;
  executar: (idAplicativo: number, comando: string, argumentos?: { conta: number }) => Promise<void>;
};
const ContextoDoRastreamento = createContext<ControleSteam | null>(null);

function usarControleDoRastreamento(): ControleSteam {
  const [leituras, definirLeituras] = useState<Leituras>({});
  const [carregado, definirCarregado] = useState(false);
  const [erroInicial, definirErroInicial] = useState<string>();
  const [erros, definirErros] = useState<ControleSteam['erros']>({});
  const [ocupados, definirOcupados] = useState<ReadonlySet<number>>(new Set());
  const emAndamento = useRef(new Set<number>());

  function receber(novas: readonly Leitura[]) {
    definirLeituras((atuais) => {
      const atualizadas = { ...atuais };
      for (const nova of novas) {
        const anterior = atuais[nova.id_aplicativo];
        if (!anterior || nova.revisao > anterior.revisao) atualizadas[nova.id_aplicativo] = nova;
      }
      return atualizadas;
    });
  }

  useEffect(() => {
    let vigente = true;
    const inscricao = listen<Leitura>('rastreamento-steam-atualizado', ({ payload }) => {
      if (vigente) receber([payload]);
    });
    void inscricao.then(() => invoke<Leitura[]>('listar_rastreamentos_steam')).then((novas) => {
      if (vigente) receber(novas);
    }).catch((falha: unknown) => {
      if (vigente) definirErroInicial(mensagemDeErro(falha, 'Não foi possível carregar o rastreamento Steam.'));
    }).finally(() => {
      if (vigente) definirCarregado(true);
    });
    return () => {
      vigente = false;
      void inscricao.then((cancelar) => cancelar(), () => {});
    };
  }, []);

  async function executar(idAplicativo: number, comando: string, argumentos?: { conta: number }) {
    if (emAndamento.current.has(idAplicativo)) return;
    emAndamento.current.add(idAplicativo);
    definirOcupados(new Set(emAndamento.current));
    definirErros((atuais) => ({ ...atuais, [idAplicativo]: undefined }));
    try {
      const nova = await invoke<Leitura | null>(comando, { idAplicativo, ...argumentos });
      if (nova) receber([nova]);
    } catch (falha: unknown) {
      definirErros((atuais) => ({ ...atuais,
        [idAplicativo]: mensagemDeErro(falha, 'Não foi possível atualizar o rastreamento Steam.') }));
    } finally {
      emAndamento.current.delete(idAplicativo);
      definirOcupados(new Set(emAndamento.current));
    }
  }

  return { leituras, carregado, erroInicial, erros, ocupados, executar };
}

export function resumirRastreamentoSteam(estado?: EstadoDoRastreamento) {
  const ativo = Boolean(estado && estado.situacao !== 'inativo');
  const progresso = estado?.desbloqueios && estado.definicoes.length > 0
    ? { marcados: Object.keys(estado.desbloqueios).length, total: estado.definicoes.length }
    : undefined;
  const atividadeEm = Object.values(estado?.desbloqueios ?? {}).reduce<number>(
    (ultima, data) => Math.max(ultima, (data ?? 0) * 1000), estado?.atividade_sem_data_em ?? 0);
  return { ativo, progresso, atividadeEm };
}

type ControleLocal = {
  plataformas: Record<number, string[]>;
  carregado: boolean;
  erro?: string;
  ocupado: boolean;
  alterar: (jogo: number, plataforma: string, ativa: boolean) => Promise<boolean>;
};
const ContextoDasPlatinasLocais = createContext<ControleLocal | null>(null);
const ContextoDosGuiasOficiais = createContext<ControleDoProgresso | null>(null);

function ProvedorDosGuiasOficiais({ children }: { children: ReactNode }) {
  const progresso = useProgressoDoJogo('platinas-locais-fichas-oficiais', true);
  return <ContextoDosGuiasOficiais.Provider value={progresso}>{children}</ContextoDosGuiasOficiais.Provider>;
}

const chaveDaJornadaOficial = (guia: string, edicao: string) => `${guia.length}-${guia}-${edicao}`;

export function useEdicoesAtivasDosGuiasOficiais() {
  const estado = useContext(ContextoDosGuiasOficiais)?.estado;
  const itens = estado?.estado === 'pronto' ? estado.progresso.itens_concluidos : undefined;
  return useMemo(() => {
    const guias = new Map<string, string[]>();
    for (const item of itens ?? []) {
      const separador = item.indexOf('-');
      const tamanho = Number(item.slice(0, separador));
      const fim = separador + 1 + tamanho;
      if (separador > 0 && Number.isInteger(tamanho) && tamanho > 0 && item[fim] === '-') {
        const id = item.slice(separador + 1, fim);
        guias.set(id, [...(guias.get(id) ?? []), item.slice(fim + 1)]);
      }
    }
    return guias;
  }, [itens]);
}

function ProvedorDasPlatinasLocais({ children }: { children: ReactNode }) {
  const [plataformas, definirPlataformas] = useState<Record<number, string[]>>({});
  const [carregado, definirCarregado] = useState(false);
  const [erro, definirErro] = useState<string>();
  const [ocupado, definirOcupado] = useState(false);
  const gravando = useRef(false);
  useEffect(() => {
    let vigente = true;
    void Promise.all([idDoPilotoSteam, idSteamDoSilentHill, idSteamDoCuphead].map(async (jogo) =>
      [jogo, (await lerProgresso(`platinas-locais-${jogo}`)).itens_concluidos] as const))
      .then((dados) => { if (vigente) { definirPlataformas(Object.fromEntries(dados)); definirCarregado(true); } })
      .catch((falha: unknown) => { if (vigente) definirErro(mensagemDeErro(falha, 'Não foi possível carregar as platinas locais.')); });
    return () => { vigente = false; };
  }, []);
  async function alterar(jogo: number, plataforma: string, ativa: boolean) {
    if (gravando.current || !carregado) return false;
    gravando.current = true;
    definirOcupado(true);
    definirErro(undefined);
    try {
      await atualizarProgresso(`platinas-locais-${jogo}`, { tipo: 'item_de_lista', identificador: plataforma, concluido: ativa });
      definirPlataformas((atual) => ({ ...atual, [jogo]: ativa
        ? [...new Set([...(atual[jogo] ?? []), plataforma])]
        : (atual[jogo] ?? []).filter((valor) => valor !== plataforma) }));
      return true;
    } catch (falha: unknown) {
      definirErro(mensagemDeErro(falha, 'Não foi possível salvar a platina.'));
      return false;
    } finally { gravando.current = false; definirOcupado(false); }
  }
  return <ContextoDasPlatinasLocais.Provider value={{ plataformas, carregado, erro, ocupado, alterar }}>{children}</ContextoDasPlatinasLocais.Provider>;
}

export function AcaoDaPlatina({ idAplicativo = idDoPilotoSteam, plataforma, fichaOficial }: {
  idAplicativo?: number; plataforma: string; fichaOficial?: string;
}) {
  return fichaOficial ? <AcaoDaFichaOficial ficha={fichaOficial} edicao={plataforma} />
    : <AcaoDaPlatinaVinculada idAplicativo={idAplicativo} plataforma={plataforma} />;
}

function AcaoDaFichaOficial({ ficha, edicao }: { ficha: string; edicao: string }) {
  const controle = useContext(ContextoDosGuiasOficiais)!;
  const chave = chaveDaJornadaOficial(ficha, edicao);
  const itens = controle.estado.estado === 'pronto' ? controle.estado.progresso.itens_concluidos : undefined;
  return <AcaoDaPlatinaLocal ativa={itens?.includes(chave) ?? false} carregado={Boolean(itens)} ocupado={controle.gravando}
    erro={controle.estado.estado === 'erro' ? controle.estado.mensagem : controle.aviso?.mensagem}
    alterar={(concluido) => controle.salvar({ tipo: 'item_de_lista', identificador: chave, concluido }, 'roteiro')} />;
}

function AcaoDaPlatinaVinculada({ idAplicativo, plataforma }: { idAplicativo: number; plataforma: string }) {
  const local = useContext(ContextoDasPlatinasLocais)!;
  if (plataforma === 'steam') return <AcaoDaPlatinaSteam idAplicativo={idAplicativo} />;
  return <AcaoDaPlatinaLocal ativa={local.plataformas[idAplicativo]?.includes(plataforma) ?? false}
    carregado={local.carregado} ocupado={local.ocupado} erro={local.erro}
    alterar={(ativa) => local.alterar(idAplicativo, plataforma, ativa)} />;
}

export function AcaoDaPlatinaLocal({ ativa, carregado, ocupado, erro, alterar }: {
  ativa: boolean; carregado: boolean; ocupado: boolean; erro?: string; alterar: (ativa: boolean) => Promise<boolean>;
}) {
  const [confirmando, definirConfirmando] = useState(false);
  return <div>
    <button className={`botao ${ativa ? 'botao-secundario' : 'botao-principal'}`} type="button"
      disabled={!carregado || ocupado}
      onClick={() => ativa ? definirConfirmando(true) : void alterar(true)}>
      {ativa ? 'Desistir da platina' : 'Iniciar platina'}
    </button>
    {erro && <p role="alert">{erro}</p>}
    {confirmando && <Confirmacao titulo="Desistir da platina?"
      descricao={erro ?? 'O acompanhamento desta plataforma será encerrado. Suas etapas e checklists continuam salvos.'}
      textoAcao="Desistir da platina" ocupado={ocupado} aoCancelar={() => definirConfirmando(false)}
      aoConfirmar={() => void alterar(false).then((salvou) => { if (salvou) definirConfirmando(false); })} />}
  </div>;
}

export function ProvedorDoRastreamentoSteam({ children }: { children: ReactNode }) {
  const controle = usarControleDoRastreamento();
  return <ContextoDoRastreamento.Provider value={controle}>
    <ProvedorDasPlatinasLocais><ProvedorDosGuiasOficiais>{children}</ProvedorDosGuiasOficiais></ProvedorDasPlatinasLocais>
  </ContextoDoRastreamento.Provider>;
}

function useControleDoRastreamentoSteam() {
  const controle = useContext(ContextoDoRastreamento);
  if (!controle) throw new Error('Rastreamento Steam indisponível.');
  return controle;
}

export function useLeiturasDoRastreamentoSteam() {
  return useControleDoRastreamentoSteam().leituras;
}

export function useEstadoDasJornadas() {
  const steam = useControleDoRastreamentoSteam();
  const locais = useContext(ContextoDasPlatinasLocais);
  const oficiais = useContext(ContextoDosGuiasOficiais)?.estado;
  const erro = steam.erroInicial ?? locais?.erro ?? (oficiais?.estado === 'erro' ? oficiais.mensagem : undefined);
  return {
    erro,
    carregando: !erro && (!steam.carregado || !locais?.carregado || oficiais?.estado === 'carregando'),
  };
}

export function useRastreamentoSteam(idAplicativo: number | null = idDoPilotoSteam) {
  const controle = useControleDoRastreamentoSteam();
  const estado = idAplicativo === null ? undefined : controle.leituras[idAplicativo]?.estado;
  return {
    ...resumirRastreamentoSteam(estado), estado, carregado: controle.carregado,
    ocupado: idAplicativo !== null && controle.ocupados.has(idAplicativo),
    erro: idAplicativo === null ? undefined : controle.erros[idAplicativo] ?? (estado ? undefined : controle.erroInicial),
    executar: async (comando: string, argumentos?: { conta: number }) => {
      if (idAplicativo !== null) await controle.executar(idAplicativo, comando, argumentos);
    },
  };
}

export function useEdicoesAtivasDosGuiasIncluidos() {
  return useContext(ContextoDasPlatinasLocais)?.plataformas;
}

export function usePlatinaAtivaDoGuiaIncluido(idAplicativo: number, plataforma: string) {
  const { ativo } = useRastreamentoSteam(idAplicativo);
  const edicoes = useEdicoesAtivasDosGuiasIncluidos();
  return plataforma === 'steam' ? ativo : edicoes?.[idAplicativo]?.includes(plataforma) ?? false;
}

export function usePlatinasSteam() {
  const witcher = useRastreamentoSteam(idDoPilotoSteam);
  const silentHill = useRastreamentoSteam(idSteamDoSilentHill);
  const cuphead = useRastreamentoSteam(idSteamDoCuphead);
  const locais = useContext(ContextoDasPlatinasLocais);
  return useMemo(() => new Map<number, PlatinaSteamAtiva>([
    [idSteamDoCuphead, { ativa: cuphead.ativo, progresso: cuphead.progresso, atividadeEm: cuphead.atividadeEm }],
    [idDoPilotoSteam, { ativa: witcher.ativo, progresso: witcher.progresso, atividadeEm: witcher.atividadeEm }],
    [idSteamDoSilentHill, { ativa: silentHill.ativo, progresso: silentHill.progresso, atividadeEm: silentHill.atividadeEm }],
  ].map(([id, estado]) => {
    const jogo = id as number;
    const steam = estado as PlatinaSteamAtiva;
    const localAtiva = Boolean(locais?.plataformas[jogo]?.length);
    return [jogo, { ...steam, progresso: steam.ativa ? steam.progresso : undefined, ativa: steam.ativa || localAtiva, localAtiva }];
  })), [locais?.plataformas, witcher.ativo, witcher.progresso, witcher.atividadeEm, silentHill.ativo, silentHill.progresso,
    silentHill.atividadeEm, cuphead.ativo, cuphead.progresso, cuphead.atividadeEm]);
}

type JogoRastreado = { idAplicativo?: number };

export function AcaoDaPlatinaSteam({ idAplicativo }: JogoRastreado) {
  const { ativo, ocupado, carregado, executar } = useRastreamentoSteam(idAplicativo);
  if (ativo) return <DesistirDaPlatinaSteam idAplicativo={idAplicativo} />;
  return <button className="botao botao-principal" type="button" disabled={!carregado || ocupado}
    onClick={() => void executar('iniciar_platina_steam')}>{ocupado ? 'Iniciando platina…' : 'Iniciar platina'}</button>;
}

function DesistirDaPlatinaSteam({ idAplicativo }: JogoRastreado) {
  const [confirmando, definirConfirmando] = useState(false);
  const { ocupado, erro, executar } = useRastreamentoSteam(idAplicativo);
  return (
    <>
      <button className="botao botao-secundario" type="button" disabled={ocupado}
        onClick={() => definirConfirmando(true)}>Desistir da platina</button>
      {confirmando && <Confirmacao titulo="Vai mesmo arregar?"
        descricao={erro ? <span role="alert">{erro}</span> : 'A Casa da Platina vai parar de acompanhar este jogo. Seu checklist continua salvo.'}
        textoAcao="Desistir da platina" ocupado={ocupado}
        aoCancelar={() => definirConfirmando(false)} aoConfirmar={() => void executar('desistir_da_platina_steam')} />}
    </>
  );
}

export function SituacaoDaPlatinaSteam({ idAplicativo, progressoConfirmado }: JogoRastreado & { progressoConfirmado?: boolean }) {
  const { estado, ativo, progresso, ocupado, erro, executar } = useRastreamentoSteam(idAplicativo);
  const id = useId();
  if (!ativo || !estado || estado.situacao === 'inativo') {
    return erro ? <p className="aviso aviso-erro" role="alert">{erro}</p> : null;
  }
  return (
    <div className="situacao-da-platina-steam">
      {estado.situacao !== 'acompanhando' && <p role="status">
        {estado.conta && <><strong>{estado.conta.nome}</strong> · </>}
        {orientacoes[estado.situacao]}
        {(progressoConfirmado ?? Boolean(progresso)) && ' Exibindo o último progresso confirmado.'}
      </p>}
      {estado.situacao === 'sem_instalacao' && (
        <button className="botao botao-secundario" type="button" disabled={ocupado}
          onClick={() => void executar('localizar_instalacao_steam')}>Localizar Steam</button>
      )}
      {estado.opcoes_de_conta.length > 0 && (
        <div className="campo">
          <label htmlFor={id}>Conta Steam</label>
          <select id={id} value={estado.conta?.identificador ?? ''} disabled={ocupado}
            onChange={(evento) => void executar('escolher_conta_steam', { conta: Number(evento.currentTarget.value) })}>
            <option value="" disabled>Selecione sua conta</option>
            {estado.opcoes_de_conta.map(({ identificador, nome }) => {
              const nomesIguais = estado.opcoes_de_conta.some((opcao) => opcao.nome === nome && opcao.identificador !== identificador);
              return <option key={identificador} value={identificador}>{nomesIguais ? `${nome} · ${identificador}` : nome}</option>;
            })}
          </select>
        </div>
      )}
      {erro && <p className="aviso aviso-erro" role="alert">{erro}</p>}
    </div>
  );
}
