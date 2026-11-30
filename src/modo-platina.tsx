import { useEffect, useState } from 'react';
import { mensagemDeErro } from './mensagem-de-erro';
import type { Guia } from './pacotes';
import { atualizarProgresso, lerProgresso, type AlteracaoProgresso, type ProgressoDoJogo } from './progresso';
import { RoteiroDePlatina } from './roteiro-de-platina';
import './modo-platina.css';

type EstadoProgresso =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'pronto'; progresso: ProgressoDoJogo };

function atualizarMarcacao(marcados: string[], identificador: string, concluido: boolean) {
  if (!concluido) return marcados.filter((marcado) => marcado !== identificador);
  return marcados.includes(identificador) ? marcados : [...marcados, identificador];
}

function aplicarAlteracao(progresso: ProgressoDoJogo, alteracao: AlteracaoProgresso): ProgressoDoJogo {
  switch (alteracao.tipo) {
    case 'etapa_atual':
      return { ...progresso, etapa_atual: alteracao.identificador };
    case 'conquista':
      return {
        ...progresso,
        conquistas_concluidas: atualizarMarcacao(progresso.conquistas_concluidas, alteracao.identificador, alteracao.concluida),
      };
    case 'item_de_lista':
      return {
        ...progresso,
        itens_concluidos: atualizarMarcacao(progresso.itens_concluidos, alteracao.identificador, alteracao.concluido),
      };
    case 'modo_spoilers':
      return { ...progresso, modo_spoilers: alteracao.modo };
  }
}

type Contagem = { total: number; concluidos: number };
type GrupoDeProgresso = { conquistas: Contagem; itens: Contagem };

function ResumoDoProgresso({ guia, progresso }: { guia: Guia; progresso: ProgressoDoJogo }) {
  const grupos = new Map<string | null, GrupoDeProgresso>();
  const conquistasConcluidas = new Set(progresso.conquistas_concluidas);
  const itensConcluidos = new Set(progresso.itens_concluidos);

  function obterGrupo(dlc: string | null) {
    const chave = dlc?.trim() ?? null;
    let grupo = grupos.get(chave);
    if (!grupo) {
      grupo = { conquistas: { total: 0, concluidos: 0 }, itens: { total: 0, concluidos: 0 } };
      grupos.set(chave, grupo);
    }
    return grupo;
  }

  for (const conquista of guia.conquistas) {
    const contagem = obterGrupo(conquista.dlc).conquistas;
    contagem.total += 1;
    if (conquistasConcluidas.has(conquista.identificador)) contagem.concluidos += 1;
  }
  for (const lista of guia.listas) {
    const contagem = obterGrupo(lista.dlc).itens;
    contagem.total += lista.itens.length;
    for (const item of lista.itens) {
      if (itensConcluidos.has(item.identificador)) contagem.concluidos += 1;
    }
  }

  if (grupos.size === 0) return null;
  const gruposOrdenados = [...grupos].sort(([primeiro], [segundo]) => Number(primeiro !== null) - Number(segundo !== null));

  return (
    <ul className="grupos-progresso" aria-label="Progresso do guia">
      {gruposOrdenados.map(([dlc, { conquistas, itens }]) => (
        <li key={dlc === null ? 'base' : `dlc-${dlc}`}>
          <h3>{dlc === null ? 'Jogo base' : `DLC · ${dlc}`}</h3>
          {conquistas.total > 0 && <p>Conquistas <strong>{conquistas.concluidos} de {conquistas.total}</strong></p>}
          {itens.total > 0 && <p>Itens de checklist <strong>{itens.concluidos} de {itens.total}</strong></p>}
        </li>
      ))}
    </ul>
  );
}

export function ModoPlatina({ identificadorJogo, guia }: { identificadorJogo: string; guia: Guia }) {
  const [estado, definirEstado] = useState<EstadoProgresso>({ estado: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [etapaConsultada, definirEtapaConsultada] = useState<string | null>(null);
  const [gravando, definirGravando] = useState(false);
  const [aviso, definirAviso] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    lerProgresso(identificadorJogo).then(
      (progresso) => {
        if (vigente) definirEstado({ estado: 'pronto', progresso });
      },
      (erro: unknown) => {
        if (vigente) definirEstado({ estado: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível carregar o progresso.') });
      },
    );
    return () => { vigente = false; };
  }, [identificadorJogo, tentativa]);

  async function salvar(alteracao: AlteracaoProgresso) {
    if (gravando || estado.estado !== 'pronto') return false;
    definirGravando(true);
    definirAviso(null);
    try {
      await atualizarProgresso(identificadorJogo, alteracao);
      definirEstado((atual) => atual.estado === 'pronto'
        ? { estado: 'pronto', progresso: aplicarAlteracao(atual.progresso, alteracao) }
        : atual);
      return true;
    } catch (erro: unknown) {
      definirAviso(mensagemDeErro(erro, 'Não foi possível salvar o progresso.'));
      return false;
    } finally {
      definirGravando(false);
    }
  }

  const progresso = estado.estado === 'pronto' ? estado.progresso : null;
  const etapaSalva = guia.etapas.find((etapa) => etapa.identificador === progresso?.etapa_atual);
  const etapa = guia.etapas.find((entrada) => entrada.identificador === etapaConsultada);
  const acaoDoRoteiro = etapa ? 'Fechar roteiro' : etapaSalva ? 'Retomar roteiro' : 'Iniciar roteiro';

  async function alternarRoteiro() {
    if (etapa) {
      definirEtapaConsultada(null);
      return;
    }
    const inicial = etapaSalva ?? guia.etapas[0];
    if (etapaSalva || await salvar({ tipo: 'etapa_atual', identificador: inicial.identificador })) {
      definirEtapaConsultada(inicial.identificador);
    }
  }

  return (
    <section className="painel modo-platina" aria-labelledby="titulo-modo-platina">
      <h2 id="titulo-modo-platina">Modo Platina</h2>
      {estado.estado === 'carregando' && <p role="status">Carregando progresso…</p>}
      {estado.estado === 'erro' && (
        <div className="acoes-roteiro">
          <p role="alert">{estado.mensagem}</p>
          <button className="botao botao-secundario" type="button" onClick={() => {
            definirEstado({ estado: 'carregando' });
            definirTentativa((atual) => atual + 1);
          }}>Tentar novamente</button>
        </div>
      )}
      {progresso && (
        <>
          <div className="acoes-roteiro">
            <p role="status">{etapaSalva ? <>Etapa salva <strong>{etapaSalva.titulo}</strong></> : 'Roteiro ainda não iniciado'}</p>
            <button className={`botao ${etapa ? 'botao-secundario' : 'botao-principal'}`} type="button"
              aria-expanded={Boolean(etapa)} aria-controls={etapa ? 'roteiro-de-platina' : undefined}
              disabled={gravando} onClick={alternarRoteiro}>
              {acaoDoRoteiro}
            </button>
          </div>
          {aviso && !etapa && <p className="aviso aviso-erro" role="alert">{aviso}</p>}
          <ResumoDoProgresso guia={guia} progresso={progresso} />
          {etapa && (
            <RoteiroDePlatina
              guia={guia} etapa={etapa} progresso={progresso} gravando={gravando} aviso={aviso}
              aoConsultar={definirEtapaConsultada} aoSalvar={salvar}
            />
          )}
        </>
      )}
    </section>
  );
}
