import { useEffect, useRef } from 'react';
import type { Conquista, Etapa, Guia, ListaDeVerificacao, PreRequisito, TipoAlerta } from './pacotes';
import type { AlteracaoProgresso, ProgressoDoJogo } from './progresso';

const nomesDosAlertas: Record<TipoAlerta, string> = {
  perdivel: 'Perdível',
  ponto_de_nao_retorno: 'Ponto de não retorno',
};

type MarcacoesDoRoteiro = {
  conquistas: ReadonlySet<string>;
  itens: ReadonlySet<string>;
  gravando: boolean;
  aoSalvar: (alteracao: AlteracaoProgresso) => Promise<boolean>;
};

type PropriedadesDoRoteiro = {
  guia: Guia;
  etapa: Etapa;
  progresso: ProgressoDoJogo;
  gravando: boolean;
  aoConsultar: (identificador: string) => void;
  aoSalvar: MarcacoesDoRoteiro['aoSalvar'];
};

function RotuloDlc({ dlc }: { dlc: string | null }) {
  return dlc && <span className="rotulo-dlc">DLC · {dlc.trim()}</span>;
}

function ListasDeVerificacao({ listas, marcacoes }: { listas: ListaDeVerificacao[]; marcacoes: MarcacoesDoRoteiro }) {
  return (
    <div className="listas-do-guia">
      {listas.map((lista) => (
        <fieldset className="lista-do-guia" key={lista.identificador}>
          <legend>{lista.titulo} <RotuloDlc dlc={lista.dlc} /></legend>
          {lista.itens.map((item) => (
            <label className="marcacao-guia" key={item.identificador}>
              <input
                type="checkbox" checked={marcacoes.itens.has(item.identificador)} aria-disabled={marcacoes.gravando}
                onChange={(evento) => void marcacoes.aoSalvar({
                  tipo: 'item_de_lista', identificador: item.identificador, concluido: evento.currentTarget.checked,
                })}
              />
              {item.texto}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function ConquistasDoGuia({ conquistas, listas, marcacoes }: {
  conquistas: Conquista[];
  listas: ListaDeVerificacao[];
  marcacoes: MarcacoesDoRoteiro;
}) {
  return (
    <ul className="conquistas-do-guia">
      {conquistas.map((conquista) => {
        const concluida = marcacoes.conquistas.has(conquista.identificador);
        const relacionadas = listas.filter((lista) => conquista.listas.includes(lista.identificador));
        return (
          <li key={conquista.identificador}>
            <details className="conquista-do-guia">
              <summary>{conquista.titulo} <RotuloDlc dlc={conquista.dlc} />{concluida && <span className="conquista-concluida">Concluída</span>}</summary>
              <div className="corpo-conquista">
                <p>{conquista.texto}</p>
                <label className="marcacao-guia">
                  <input
                    type="checkbox" checked={concluida} aria-disabled={marcacoes.gravando}
                    onChange={(evento) => void marcacoes.aoSalvar({
                      tipo: 'conquista', identificador: conquista.identificador, concluida: evento.currentTarget.checked,
                    })}
                  />
                  Marcar conquista como concluída
                </label>
                {relacionadas.length > 0 && <ListasDeVerificacao listas={relacionadas} marcacoes={marcacoes} />}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function dadosDoPreRequisito(requisito: PreRequisito, guia: Guia, etapaSalva: number, marcacoes: MarcacoesDoRoteiro) {
  const { identificador, tipo } = requisito;
  switch (tipo) {
    case 'etapa': {
      const indice = guia.etapas.findIndex((etapa) => etapa.identificador === identificador);
      return { texto: guia.etapas[indice].titulo, cumprido: etapaSalva > indice };
    }
    case 'conquista':
      return {
        texto: guia.conquistas.find((conquista) => conquista.identificador === identificador)?.titulo,
        cumprido: marcacoes.conquistas.has(identificador),
      };
    case 'item_de_lista':
      return {
        texto: guia.listas.flatMap((lista) => lista.itens).find((item) => item.identificador === identificador)?.texto,
        cumprido: marcacoes.itens.has(identificador),
      };
  }
}

export function RoteiroDePlatina({ guia, etapa, progresso, gravando, aoConsultar, aoSalvar }: PropriedadesDoRoteiro) {
  const tituloEtapas = useRef<HTMLHeadingElement>(null);
  const marcacoes = {
    conquistas: new Set(progresso.conquistas_concluidas),
    itens: new Set(progresso.itens_concluidos),
    gravando,
    aoSalvar,
  };
  const indiceEtapaSalva = guia.etapas.findIndex((entrada) => entrada.identificador === progresso.etapa_atual);
  const eEtapaAtual = etapa.identificador === progresso.etapa_atual;
  const conquistas = guia.conquistas.filter((conquista) => etapa.conquistas.includes(conquista.identificador));
  const listas = guia.listas.filter((lista) => etapa.listas.includes(lista.identificador));

  useEffect(() => {
    tituloEtapas.current?.scrollIntoView({ block: 'start' });
    tituloEtapas.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div id="roteiro-de-platina" className="roteiro-de-platina">
      <div className="corpo-roteiro">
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

        <section id="etapa-do-roteiro" className="orientacao-da-etapa" aria-labelledby="titulo-etapa">
          <header className="acoes-roteiro">
            <div>
              <h3 id="titulo-etapa">{etapa.titulo}</h3>
              <RotuloDlc dlc={etapa.dlc} />
            </div>
            {eEtapaAtual ? <span className="etapa-atual">Etapa atual</span> : (
              <button className="botao botao-secundario" type="button" disabled={gravando}
                onClick={() => void aoSalvar({ tipo: 'etapa_atual', identificador: etapa.identificador })}>
                Salvar como etapa atual
              </button>
            )}
          </header>
          <p className="texto-do-guia">{etapa.texto}</p>
          {etapa.alertas.length > 0 && (
            <section className="bloco-da-etapa" aria-labelledby="titulo-alertas">
              <h4 id="titulo-alertas">Alertas desta etapa</h4>
              <ul className="alertas-da-etapa">
                {etapa.alertas.map((alerta) => (
                  <li className="alerta-do-guia" key={alerta.identificador}>
                    <strong>{nomesDosAlertas[alerta.tipo]}</strong>
                    <p>{alerta.texto}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {etapa.pre_requisitos.length > 0 && (
            <section className="bloco-da-etapa">
              <h4>Pré-requisitos</h4>
              <ul className="requisitos-da-etapa">
                {etapa.pre_requisitos.map((requisito) => {
                  const { texto, cumprido } = dadosDoPreRequisito(requisito, guia, indiceEtapaSalva, marcacoes);
                  return <li key={`${requisito.tipo}-${requisito.identificador}`}>{texto} <span>{cumprido ? 'Cumprido' : 'Pendente'}</span></li>;
                })}
              </ul>
            </section>
          )}
          {listas.length > 0 && (
            <section className="bloco-da-etapa">
              <h4>Checklists desta etapa</h4>
              <ListasDeVerificacao listas={listas} marcacoes={marcacoes} />
            </section>
          )}
          {conquistas.length > 0 && (
            <section className="bloco-da-etapa">
              <h4>Conquistas desta etapa</h4>
              <ConquistasDoGuia conquistas={conquistas} listas={guia.listas} marcacoes={marcacoes} />
            </section>
          )}
        </section>
      </div>

      {guia.conquistas.length > 0 && (
        <details className="indice-do-guia">
          <summary>Todas as conquistas do guia</summary>
          <ConquistasDoGuia conquistas={guia.conquistas} listas={guia.listas} marcacoes={marcacoes} />
        </details>
      )}
      {guia.listas.length > 0 && (
        <details className="indice-do-guia">
          <summary>Todos os checklists do guia</summary>
          <ListasDeVerificacao listas={guia.listas} marcacoes={marcacoes} />
        </details>
      )}
    </div>
  );
}
