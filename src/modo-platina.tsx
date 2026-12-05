import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ConteudoDoBotaoDeRetomada } from './botao-de-retomada';
import type { DestinoDoJogo } from './destinos-do-inicio';
import type { Guia } from './pacotes';
import type { AlteracaoProgresso, ProgressoDoJogo } from './progresso';
import { RoteiroDePlatina, type ApresentacaoDoRoteiro } from './roteiro-de-platina';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import './modo-platina.css';

type Contagem = { total: number; concluidos: number };
type GrupoDeProgresso = { conquistas: Contagem; itens: Contagem };

function ResumoDoProgresso({ guia, progresso, conquistasSteam }: {
  guia: Guia; progresso: ProgressoDoJogo; conquistasSteam: ReadonlySet<string>;
}) {
  const grupos = new Map<string | null, GrupoDeProgresso>();
  const conquistasConcluidas = new Set([...progresso.conquistas_concluidas, ...conquistasSteam]);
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

export function ModoPlatina({ guia, controle, conquistasSteam, destino, tituloDaSecao = 'Modo Platina', apresentacao, children }: {
  guia: Guia; controle: ControleDoProgresso; conquistasSteam: ReadonlySet<string>;
  destino?: DestinoDoJogo; tituloDaSecao?: string; apresentacao?: ApresentacaoDoRoteiro; children?: ReactNode;
}) {
  const [etapaConsultada, definirEtapaConsultada] = useState<string | null | undefined>(destino ? undefined : null);
  const [destinoInicial, definirDestinoInicial] = useState(destino);
  const titulo = useRef<HTMLHeadingElement>(null);
  const { estado, gravando, aviso: erroAoSalvar, recarregar } = controle;
  const aviso = erroAoSalvar?.origem === 'roteiro' ? erroAoSalvar.mensagem : null;
  const salvar = (alteracao: AlteracaoProgresso) => controle.salvar(alteracao, 'roteiro');

  const progresso = estado.estado === 'pronto' ? estado.progresso : null;
  const etapaSalva = guia.etapas.find((etapa) => etapa.identificador === progresso?.etapa_atual);
  const etapaDoDestino = destinoInicial?.secao === 'roteiro' && destinoInicial.etapa
    ? guia.etapas.find(({ identificador }) => identificador === destinoInicial.etapa) : undefined;
  const etapa = etapaConsultada === undefined
    ? etapaDoDestino ?? etapaSalva ?? guia.etapas[0]
    : guia.etapas.find((entrada) => entrada.identificador === etapaConsultada);
  const acaoDoRoteiro = etapa ? 'Fechar roteiro' : etapaSalva ? 'Retomar roteiro' : 'Iniciar roteiro';
  const podeRetomar = !etapa && Boolean(etapaSalva);
  const estiloDoBotao = etapa ? 'botao-secundario' : podeRetomar ? 'botao-de-retomada' : 'botao-principal';

  useEffect(() => {
    if (destino && estado.estado === 'erro') titulo.current?.focus();
  }, [destino, estado.estado]);

  async function alternarRoteiro() {
    if (etapa) {
      definirEtapaConsultada(null);
      definirDestinoInicial(undefined);
      return;
    }
    const inicial = etapaSalva ?? guia.etapas[0];
    if (etapaSalva || await salvar({ tipo: 'etapa_atual', identificador: inicial.identificador })) {
      definirEtapaConsultada(inicial.identificador);
    }
  }

  return (
    <section className="painel modo-platina" aria-labelledby="titulo-modo-platina">
      <h2 id="titulo-modo-platina" ref={titulo} tabIndex={-1}>{tituloDaSecao}</h2>
      {children}
      {estado.estado === 'carregando' && <p role="status">Carregando progresso…</p>}
      {estado.estado === 'erro' && (
        <div className="acoes-roteiro">
          <p role="alert">{estado.mensagem}</p>
          <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar novamente</button>
        </div>
      )}
      {progresso && (
        <>
          <div className="acoes-roteiro">
            <p role="status">{etapaSalva ? <>Etapa salva <strong>{etapaSalva.titulo}</strong></> : 'Roteiro ainda não iniciado'}</p>
            <button className={`botao ${estiloDoBotao}`} type="button"
              aria-expanded={Boolean(etapa)} aria-controls={etapa ? 'roteiro-de-platina' : undefined}
              disabled={gravando} onClick={alternarRoteiro}>
              {podeRetomar ? <ConteudoDoBotaoDeRetomada rotulo={acaoDoRoteiro} /> : acaoDoRoteiro}
            </button>
          </div>
          {aviso && !etapa && <p className="aviso aviso-erro" role="alert">{aviso}</p>}
          <ResumoDoProgresso guia={guia} progresso={progresso} conquistasSteam={conquistasSteam} />
          {etapa && (
            <RoteiroDePlatina
              guia={guia} etapa={etapa} progresso={progresso} conquistasSteam={conquistasSteam} gravando={gravando} aviso={aviso}
              aoConsultar={definirEtapaConsultada} aoSalvar={salvar} destino={destinoInicial} apresentacao={apresentacao}
            />
          )}
        </>
      )}
    </section>
  );
}
