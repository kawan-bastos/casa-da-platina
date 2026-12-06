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

type Situacao = 'inativo' | 'procurando' | 'sem_instalacao' | 'sem_conta' | 'escolher_conta'
  | 'aguardando_cache' | 'cache_indisponivel' | 'acompanhando';
type ContaSteam = { identificador: number; nome: string };
type EstadoDoRastreamento = {
  situacao: Situacao;
  conta: ContaSteam | null;
  opcoes_de_conta: ContaSteam[];
  definicoes: DefinicaoConquistaSteam[];
  desbloqueios: DesbloqueiosSteam | null;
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

function usarControleDoRastreamento(idAplicativo: number) {
  const [leitura, definirLeitura] = useState<Leitura>();
  const [ocupado, definirOcupado] = useState(false);
  const [erro, definirErro] = useState<string>();
  const emAndamento = useRef(false);

  function receber(nova: Leitura) {
    definirLeitura((atual) => !atual || nova.revisao > atual.revisao ? nova : atual);
  }

  useEffect(() => {
    let vigente = true;
    const inscricao = listen<Leitura>('rastreamento-steam-atualizado', ({ payload }) => {
      if (vigente && payload.id_aplicativo === idAplicativo) receber(payload);
    });
    void inscricao.then(() => invoke<Leitura>('ler_rastreamento_steam', { idAplicativo })).then((nova) => {
      if (vigente) receber(nova);
    }).catch((falha: unknown) => {
      if (vigente) definirErro(mensagemDeErro(falha, 'Não foi possível carregar o rastreamento Steam.'));
    });
    return () => {
      vigente = false;
      void inscricao.then((cancelar) => cancelar(), () => {});
    };
  }, [idAplicativo]);

  async function executar(comando: string, argumentos?: { conta: number }) {
    if (emAndamento.current) return;
    emAndamento.current = true;
    definirOcupado(true);
    definirErro(undefined);
    try {
      const nova = await invoke<Leitura | null>(comando, { idAplicativo, ...argumentos });
      if (nova) receber(nova);
    } catch (falha: unknown) {
      definirErro(mensagemDeErro(falha, 'Não foi possível atualizar o rastreamento Steam.'));
    } finally {
      emAndamento.current = false;
      definirOcupado(false);
    }
  }

  const estado = leitura?.estado;
  const ativo = Boolean(estado && estado.situacao !== 'inativo');
  const progresso = estado?.desbloqueios && estado.definicoes.length > 0
    ? { marcados: Object.keys(estado.desbloqueios).length, total: estado.definicoes.length }
    : undefined;
  return { estado, ativo, progresso, ocupado, erro, executar };
}

const ContextoDoRastreamento = createContext<Readonly<Record<number, ReturnType<typeof usarControleDoRastreamento>>> | null>(null);

export function ProvedorDoRastreamentoSteam({ children }: { children: ReactNode }) {
  const witcher = usarControleDoRastreamento(idDoPilotoSteam);
  const silentHill = usarControleDoRastreamento(idSteamDoSilentHill);
  const cuphead = usarControleDoRastreamento(idSteamDoCuphead);
  return <ContextoDoRastreamento.Provider value={{ [idDoPilotoSteam]: witcher, [idSteamDoSilentHill]: silentHill, [idSteamDoCuphead]: cuphead }}>{children}</ContextoDoRastreamento.Provider>;
}

export function useRastreamentoSteam(idAplicativo = idDoPilotoSteam) {
  const controle = useContext(ContextoDoRastreamento)?.[idAplicativo];
  if (!controle) throw new Error('Rastreamento Steam indisponível.');
  return controle;
}

export function usePlatinasSteam() {
  const witcher = useRastreamentoSteam(idDoPilotoSteam);
  const silentHill = useRastreamentoSteam(idSteamDoSilentHill);
  const cuphead = useRastreamentoSteam(idSteamDoCuphead);
  return useMemo(() => new Map<number, PlatinaSteamAtiva>([
    [idSteamDoCuphead, { ativa: cuphead.ativo, progresso: cuphead.progresso }],
    [idDoPilotoSteam, { ativa: witcher.ativo, progresso: witcher.progresso }],
    [idSteamDoSilentHill, { ativa: silentHill.ativo, progresso: silentHill.progresso }],
  ]), [witcher.ativo, witcher.progresso, silentHill.ativo, silentHill.progresso, cuphead.ativo, cuphead.progresso]);
}

type JogoRastreado = { idAplicativo?: number };

export function AcaoDaPlatinaSteam({ idAplicativo }: JogoRastreado) {
  const { ativo, ocupado, executar } = useRastreamentoSteam(idAplicativo);
  if (ativo) return <DesistirDaPlatinaSteam idAplicativo={idAplicativo} />;
  return <button className="botao botao-principal" type="button" disabled={ocupado}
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

export function SituacaoDaPlatinaSteam({ idAplicativo }: JogoRastreado) {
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
        {progresso && ' Exibindo o último progresso confirmado.'}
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
