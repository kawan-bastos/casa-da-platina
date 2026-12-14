import { useEffect, useRef, type ReactNode } from 'react';
import type { DestinoDoJogo } from './destinos-do-inicio';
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

function DetalheComSpoiler({ texto }: { texto: string | null }) {
  if (texto === null) return null;
  return <p className="detalhe-com-spoiler"><strong>Spoiler</strong>{texto}</p>;
}

export function ListasDeVerificacao({ listas, controles, idDoItem, renderizarComplementoDoItem }: {
  listas: ListaDeVerificacao[];
  controles: Pick<ControlesDoRoteiro, 'itens' | 'gravando' | 'aoSalvar' | 'textoDoSpoiler'>;
  idDoItem?: (identificador: string) => string;
  renderizarComplementoDoItem?: (item: ListaDeVerificacao['itens'][number]) => ReactNode;
}) {
  return (
    <div className="listas-do-guia">
      {listas.map((lista) => (
        <fieldset className="lista-do-guia" key={lista.identificador}>
          <legend>{lista.titulo} <RotuloDlc dlc={lista.dlc} /></legend>
          {lista.itens.map((item) => (
            <div key={item.identificador}>
              <label className="marcacao-guia">
                <input
                  id={idDoItem?.(item.identificador)}
                  type="checkbox" checked={item.automatico || controles.itens.has(item.identificador)}
                  disabled={item.automatico} aria-disabled={controles.gravando || undefined}
                  onChange={(evento) => void controles.aoSalvar({
                    tipo: 'item_de_lista', identificador: item.identificador, concluido: evento.currentTarget.checked,
                  })}
                />
                {item.texto}
              </label>
              <DetalheComSpoiler texto={controles.textoDoSpoiler(item.spoiler)} />
              {renderizarComplementoDoItem?.(item)}
            </div>
          ))}
        </fieldset>
      ))}
    </div>
  );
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

  function ligarAoRoteiro(identificador: string) {
    const alvo = guia.etapas.find((etapa) => etapa.conquistas.includes(identificador));
    if (!alvo) return;
    return <button className="ligacao-inicio" type="button" onClick={() => {
      if (alvo === etapa) tituloEtapa.current?.focus();
      else {
        transferirFoco.current = true;
        aoConsultar(alvo.identificador);
      }
    }}>Abrir etapa relacionada</button>;
  }

  return (
    <div id="roteiro-de-platina" className="roteiro-de-platina">
      <div className="corpo-roteiro" ref={corpoRoteiro}>
        <div className="navegacao-do-roteiro">
          <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
            aoAlterar={(modo) => void aoSalvar({ tipo: 'modo_spoilers', modo })} />
          {aviso && <p className="aviso aviso-erro" role="alert">{aviso}</p>}
          <nav aria-labelledby="titulo-etapas">
            <h3 id="titulo-etapas" ref={tituloEtapas} tabIndex={-1}>Etapas</h3>
            <ol className="etapas-do-guia">
              {guia.etapas.map((entrada) => (
                <li key={entrada.identificador}>
                  <button
                    className="etapa-do-guia" type="button"
                    aria-pressed={entrada.identificador === etapa.identificador}
                    aria-current={entrada.identificador === progresso.etapa_atual ? 'step' : undefined}
                    aria-controls="etapa-do-roteiro" onClick={() => aoConsultar(entrada.identificador)}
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
          <header className="acoes-roteiro">
            <div>
              <h3 id="titulo-etapa" ref={tituloEtapa} tabIndex={apresentacao ? -1 : undefined}>{etapa.titulo}</h3>
              <RotuloDlc dlc={etapa.dlc} />
            </div>
            {eEtapaAtual ? <span className="etapa-atual">Etapa atual</span> : (
              <button className="botao botao-secundario" type="button" disabled={gravando}
                onClick={() => void aoSalvar({ tipo: 'etapa_atual', identificador: etapa.identificador })}>
                Salvar como etapa atual
              </button>
            )}
          </header>
          {!apresentacao && <p className="texto-do-guia">{etapa.texto}</p>}
          <DetalheComSpoiler texto={controles.textoDoSpoiler(etapa.spoiler)} />
          {etapa.alertas.length > 0 && (
            <section className="bloco-da-etapa" aria-labelledby="titulo-alertas">
              <h4 id="titulo-alertas">Alertas desta etapa</h4>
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
          {apresentacao?.renderizarEtapa(etapa, controles.textoDoSpoiler)}
          {etapa.pre_requisitos.length > 0 && (
            <section className="bloco-da-etapa">
              <h4>Pré-requisitos</h4>
              <ul className="requisitos-da-etapa">
                {etapa.pre_requisitos.map((requisito) => {
                  const { texto, cumprido } = dadosDoPreRequisito(requisito, guia, indiceEtapaSalva, controles);
                  return <li key={`${requisito.tipo}-${requisito.identificador}`}>{texto} <span>{cumprido ? 'Cumprido' : 'Pendente'}</span></li>;
                })}
              </ul>
            </section>
          )}
          {listas.length > 0 && (
            <section className="bloco-da-etapa">
              <h4>Checklists desta etapa</h4>
              <ListasDeVerificacao listas={listas} controles={controles} />
            </section>
          )}
          {conquistas.length > 0 && (
            <section className="bloco-da-etapa">
              <h4>{apresentacao?.rotuloDosObjetivos ?? 'Conquistas'} desta etapa</h4>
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
        <details className="indice-do-guia" ref={indiceChecklists} open={destino?.secao === 'checklists' || undefined}>
          <summary>Todos os checklists do guia</summary>
          <ListasDeVerificacao listas={guia.listas} controles={controles} />
        </details>
      )}
    </div>
  );
}
