import { useEffect, useRef, type ReactNode } from 'react';
import { ChecklistDoGuia, DetalheComSpoiler, ListasDeVerificacao } from './checklist-do-guia';
import type { DestinoDoJogo } from './destinos-do-inicio';
import { RodapeDoGuia } from './estrutura-do-guia';
import type { Conquista, Etapa, Guia, ListaDeVerificacao, PreRequisito, TipoAlerta } from './pacotes';
import type { AlteracaoProgresso, ProgressoDoJogo } from './progresso';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers, type ConsultaDeSpoilers } from './spoilers';

const nomesDosAlertas: Record<TipoAlerta, string> = {
  perdivel: 'Perdível',
  ponto_de_nao_retorno: 'Ponto de não retorno',
};

type ControlesDoRoteiro = {
  conquistas: ReadonlySet<string>;
  conquistasSteam: ReadonlySet<string>;
  itens: ReadonlySet<string>;
  gravando: boolean;
  aoSalvar: (alteracao: AlteracaoProgresso) => Promise<boolean>;
  textoDoSpoiler: ConsultaDeSpoilers;
};

type PropriedadesDoRoteiro = {
  guia: Guia;
  etapa: Etapa;
  progresso: ProgressoDoJogo;
  conquistasSteam: ReadonlySet<string>;
  gravando: boolean;
  aviso: string | null;
  aoConsultar: (identificador: string) => void;
  aoSalvar: ControlesDoRoteiro['aoSalvar'];
  destino?: DestinoDoJogo;
  apresentacao?: ApresentacaoDoRoteiro;
};

export type ApresentacaoDoRoteiro = {
  rotuloDosObjetivos: string;
  renderizarEtapa: (etapa: Etapa, consultaDeSpoilers: ConsultaDeSpoilers) => ReactNode;
};

function RotuloDlc({ dlc }: { dlc: string | null }) {
  return dlc && <span className="rotulo-dlc">DLC · {dlc.trim()}</span>;
}

export function ConquistasDoGuia({ conquistas, listas, controles, conquistaEmFoco, ligarAoRoteiro }: {
  conquistas: Conquista[];
  listas: ListaDeVerificacao[];
  controles: ControlesDoRoteiro;
  conquistaEmFoco?: string;
  ligarAoRoteiro?: (conquista: string) => ReactNode;
}) {
  return (
    <ul className="conquistas-do-guia">
      {conquistas.map((conquista) => {
        const concluida = controles.conquistas.has(conquista.identificador);
        const desbloqueada = controles.conquistasSteam.has(conquista.identificador);
        const relacionadas = listas.filter((lista) => conquista.listas.includes(lista.identificador));
        return (
          <li key={conquista.identificador}>
            <details className="conquista-do-guia" open={conquistaEmFoco === conquista.identificador || undefined}>
              <summary data-destino-inicial={conquistaEmFoco === conquista.identificador || undefined}>
                {conquista.titulo} <RotuloDlc dlc={conquista.dlc} />
                {(desbloqueada || concluida) && <span className="conquista-concluida">{desbloqueada ? 'Desbloqueada na Steam' : 'Concluída'}</span>}
              </summary>
              <div className="corpo-conquista">
                <p>{conquista.texto}</p>
                {ligarAoRoteiro?.(conquista.identificador)}
                <DetalheComSpoiler texto={controles.textoDoSpoiler(conquista.spoiler)} />
                <label className="marcacao-guia">
                  <input
                    type="checkbox" checked={concluida} aria-disabled={controles.gravando}
                    onChange={(evento) => void controles.aoSalvar({
                      tipo: 'conquista', identificador: conquista.identificador, concluida: evento.currentTarget.checked,
                    })}
                  />
                  Marcar conquista como concluída
                </label>
                {relacionadas.length > 0 && <ListasDeVerificacao listas={relacionadas} controles={controles} />}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function dadosDoPreRequisito(requisito: PreRequisito, guia: Guia, etapaSalva: number, controles: ControlesDoRoteiro) {
  const { identificador, tipo } = requisito;
  switch (tipo) {
    case 'etapa': {
      const indice = guia.etapas.findIndex((etapa) => etapa.identificador === identificador);
      return { texto: guia.etapas[indice].titulo, cumprido: etapaSalva > indice };
    }
    case 'conquista':
      return {
        texto: guia.conquistas.find((conquista) => conquista.identificador === identificador)?.titulo,
        cumprido: controles.conquistas.has(identificador) || controles.conquistasSteam.has(identificador),
      };
    case 'item_de_lista':
      return {
        texto: guia.listas.flatMap((lista) => lista.itens).find((item) => item.identificador === identificador)?.texto,
        cumprido: controles.itens.has(identificador),
      };
  }
}

export function RoteiroDePlatina({ guia, etapa, progresso, conquistasSteam, gravando, aviso, aoConsultar, aoSalvar, destino,
  apresentacao }: PropriedadesDoRoteiro) {
  const corpoRoteiro = useRef<HTMLDivElement>(null);
  const tituloEtapas = useRef<HTMLHeadingElement>(null);
  const indiceConquistas = useRef<HTMLDetailsElement>(null);
  const indiceChecklists = useRef<HTMLDetailsElement>(null);
  const tituloEtapa = useRef<HTMLHeadingElement>(null);
  const transferirFoco = useRef(false);
  const controles = {
    conquistas: new Set(progresso.conquistas_concluidas),
    conquistasSteam,
    itens: new Set(progresso.itens_concluidos),
    gravando,
    aoSalvar,
    textoDoSpoiler: criarConsultaDeSpoilers(guia.etapas, progresso),
  };
  const indiceEtapaSalva = guia.etapas.findIndex((entrada) => entrada.identificador === progresso.etapa_atual);
  const etapaSalva = guia.etapas[indiceEtapaSalva];
  const eEtapaAtual = etapa.identificador === progresso.etapa_atual;
  const conquistas = guia.conquistas.filter((conquista) => etapa.conquistas.includes(conquista.identificador));
  const listas = guia.listas.filter((lista) => etapa.listas.includes(lista.identificador));

  useEffect(() => {
    if (destino?.secao === 'conquistas' && indiceConquistas.current) {
      const conquista = indiceConquistas.current.querySelector<HTMLElement>('[data-destino-inicial]');
      (conquista ?? indiceConquistas.current.querySelector('summary'))?.focus();
      return;
    }
    if (destino?.secao === 'checklists' && indiceChecklists.current) {
      indiceChecklists.current.querySelector('summary')?.focus();
      return;
    }
    if (destino?.secao === 'roteiro' && destino.etapa) {
      tituloEtapa.current?.focus();
      return;
    }
    corpoRoteiro.current?.scrollIntoView({ block: 'start' });
    tituloEtapas.current?.focus({ preventScroll: true });
  }, [destino]);

  useEffect(() => {
    if (!transferirFoco.current) return;
    transferirFoco.current = false;
    tituloEtapa.current?.focus();
  }, [etapa.identificador]);

  function abrirEtapa(identificador: string) {
    if (identificador === etapa.identificador) {
      tituloEtapa.current?.focus();
      return;
    }
    transferirFoco.current = true;
    aoConsultar(identificador);
  }

  function ligarAoRoteiro(identificador: string) {
    const alvo = guia.etapas.find((etapa) => etapa.conquistas.includes(identificador));
    if (!alvo) return;
    return <button className="ligacao-inicio" type="button" onClick={() => abrirEtapa(alvo.identificador)}>
      Abrir etapa relacionada
    </button>;
  }

  return (
    <div id="roteiro-de-platina" className="roteiro-de-platina" ref={corpoRoteiro}>
      <h3 className="titulo-do-roteiro-do-pacote">Roteiro</h3>
      <div className="corpo-roteiro">
        <div className="navegacao-do-roteiro">
          <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
            aoAlterar={(modo) => void aoSalvar({ tipo: 'modo_spoilers', modo })} />
          {aviso && <p className="aviso aviso-erro" role="alert">{aviso}</p>}
          <nav aria-labelledby="titulo-etapas">
            <h4 id="titulo-etapas" ref={tituloEtapas} tabIndex={-1}>Etapas</h4>
            <ol className="etapas-do-guia">
              {guia.etapas.map((entrada) => (
                <li key={entrada.identificador}>
                  <button
                    className="etapa-do-guia" type="button"
                    aria-pressed={entrada.identificador === etapa.identificador}
                    aria-current={entrada.identificador === progresso.etapa_atual ? 'step' : undefined}
                    aria-controls="etapa-do-roteiro" onClick={() => abrirEtapa(entrada.identificador)}
                  >
                    {entrada.titulo}
                    <RotuloDlc dlc={entrada.dlc} />
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <section id="etapa-do-roteiro" className="orientacao-da-etapa" aria-labelledby="titulo-etapa">
          <header className="topo-do-capitulo">
            <div className="identidade-do-capitulo">
              <h4 id="titulo-etapa" ref={tituloEtapa} tabIndex={-1}>{etapa.titulo}</h4>
              <RotuloDlc dlc={etapa.dlc} />
            </div>
            <div className="acoes-do-capitulo">
              {eEtapaAtual ? <span className="etapa-atual">Etapa salva</span> : (
                <button className="botao botao-secundario" type="button" aria-disabled={gravando || undefined}
                  onClick={async (evento) => {
                    if (gravando) return;
                    const botao = evento.currentTarget;
                    const gravou = await aoSalvar({ tipo: 'etapa_atual', identificador: etapa.identificador });
                    if (gravou && (document.activeElement === botao || document.activeElement === document.body)) {
                      tituloEtapa.current?.focus();
                    }
                  }}>
                  Salvar como etapa atual
                </button>
              )}
              {etapaSalva && !eEtapaAtual && <button className="botao botao-secundario" type="button"
                onClick={() => abrirEtapa(etapaSalva.identificador)}>Retomar etapa salva</button>}
            </div>
          </header>
          {etapa.alertas.length > 0 && (
            <section className="bloco-da-etapa" aria-labelledby="titulo-alertas">
              <h5 id="titulo-alertas">Alertas desta etapa</h5>
              <ul className="alertas-da-etapa">
                {etapa.alertas.map((alerta) => (
                  <li className="alerta-do-guia" key={alerta.identificador}>
                    <strong>{nomesDosAlertas[alerta.tipo]}</strong>
                    <p>{alerta.texto}</p>
                    <DetalheComSpoiler texto={controles.textoDoSpoiler(alerta.spoiler)} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {etapa.pre_requisitos.length > 0 && (
            <section className="bloco-da-etapa">
              <h5>Pré-requisitos</h5>
              <ul className="requisitos-da-etapa">
                {etapa.pre_requisitos.map((requisito) => {
                  const { texto, cumprido } = dadosDoPreRequisito(requisito, guia, indiceEtapaSalva, controles);
                  return <li key={`${requisito.tipo}-${requisito.identificador}`}>{texto} <span>{cumprido ? 'Cumprido' : 'Pendente'}</span></li>;
                })}
              </ul>
            </section>
          )}
          {!apresentacao && <p className="texto-do-guia">{etapa.texto}</p>}
          <DetalheComSpoiler texto={controles.textoDoSpoiler(etapa.spoiler)} />
          {apresentacao?.renderizarEtapa(etapa, controles.textoDoSpoiler)}
          {listas.length > 0 && (
            <section className="bloco-da-etapa">
              <h5>Checklists desta etapa</h5>
              <ListasDeVerificacao listas={listas} controles={controles} />
            </section>
          )}
          {conquistas.length > 0 && (
            <section className="bloco-da-etapa">
              <h5>{apresentacao?.rotuloDosObjetivos ?? 'Conquistas'} desta etapa</h5>
              <ConquistasDoGuia conquistas={conquistas} listas={guia.listas} controles={controles} />
            </section>
          )}
        </section>
      </div>

      {guia.conquistas.length > 0 && (
        <details className="indice-do-guia" ref={indiceConquistas} open={destino?.secao === 'conquistas' || undefined}>
          <summary>{apresentacao ? `${apresentacao.rotuloDosObjetivos} do jogo base` : 'Todas as conquistas do guia'}</summary>
          <ConquistasDoGuia conquistas={guia.conquistas} listas={guia.listas} controles={controles}
            ligarAoRoteiro={apresentacao ? ligarAoRoteiro : undefined}
            conquistaEmFoco={destino?.secao === 'conquistas' ? destino.conquista : undefined} />
        </details>
      )}
      {guia.listas.length > 0 && (
        <details className="indice-do-guia indice-do-checklist" ref={indiceChecklists} open={destino?.secao === 'checklists' || undefined}>
          <summary>Checklist</summary>
          <ChecklistDoGuia controles={controles} grupos={guia.listas.map((lista) => ({
            lista, referencias: guia.etapas.filter((etapa) => etapa.listas.includes(lista.identificador)).map(({ titulo }) => titulo),
          }))} />
        </details>
      )}
      <RodapeDoGuia conquistas={guia.conquistas} concluidas={new Set([...controles.conquistas, ...controles.conquistasSteam])} />
    </div>
  );
}
