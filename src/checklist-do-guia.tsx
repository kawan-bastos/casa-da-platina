import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { eventoDeAlvoOcultoNoChecklist, focarNoGuia } from './estrutura-do-guia';
import { Icone } from './inicio';
import type { ItemDeLista, ListaDeVerificacao } from './pacotes';
import type { AlteracaoProgresso } from './progresso';
import type { ConsultaDeSpoilers } from './spoilers';
import './checklist-do-guia.css';

type ControlesDoChecklist = {
  itens: ReadonlySet<string>;
  gravando: boolean;
  aoSalvar: (alteracao: AlteracaoProgresso) => Promise<boolean>;
  textoDoSpoiler?: ConsultaDeSpoilers;
};

type ApresentacaoDosItens = {
  idDoItem?: (identificador: string) => string;
  renderizarComplementoDoItem?: (item: ItemDeLista) => ReactNode;
};

export type GrupoDoChecklist = {
  id?: string;
  referencias?: readonly string[];
  introducao?: ReactNode;
  rodape?: ReactNode;
} & (
  { lista: ListaDeVerificacao; titulo?: string } |
  { grupos: readonly GrupoDoChecklist[]; titulo: string }
);

export function DetalheComSpoiler({ texto }: { texto: string | null }) {
  if (texto === null) return null;
  return <p className="detalhe-com-spoiler"><strong>Spoiler</strong>{texto}</p>;
}

function itemMarcado(item: ItemDeLista, itens: ReadonlySet<string>) {
  return item.automatico === true || itens.has(item.identificador);
}

const separadorDoItem = ' · ';

function ItensDoChecklist({ itens, visiveis, encontradosNaBusca, controles, idDoItem, renderizarComplementoDoItem }: ApresentacaoDosItens & {
  itens: readonly ItemDeLista[];
  visiveis?: ReadonlySet<string>;
  encontradosNaBusca?: ReadonlySet<string>;
  controles: ControlesDoChecklist;
}) {
  return <ul className="itens-do-checklist">
    {itens.map((item) => {
      const id = idDoItem?.(item.identificador);
      const marcado = itemMarcado(item, controles.itens);
      const indiceDoSeparador = item.texto.indexOf(separadorDoItem);
      const inicioDoComplemento = indiceDoSeparador + separadorDoItem.length;
      const temComplemento = indiceDoSeparador > 0 && inicioDoComplemento < item.texto.length;
      const titulo = temComplemento ? item.texto.slice(0, indiceDoSeparador) : item.texto;
      const complemento = temComplemento ? item.texto.slice(inicioDoComplemento) : '';
      const indiceDoLocal = complemento.indexOf(separadorDoItem);
      const inicioDaInstrucao = indiceDoLocal + separadorDoItem.length;
      const temLocalEInstrucao = indiceDoLocal > 0 && inicioDaInstrucao < complemento.length;
      const local = temLocalEInstrucao ? complemento.slice(0, indiceDoLocal) : undefined;
      const instrucao = temLocalEInstrucao ? complemento.slice(inicioDaInstrucao) : complemento;
      const oculto = visiveis ? !visiveis.has(item.identificador) : false;
      return <li className="item-do-checklist" key={item.identificador} hidden={oculto}
        data-oculto-pelo-checklist={oculto || undefined}
        data-fora-da-busca={(encontradosNaBusca && !encontradosNaBusca.has(item.identificador)) || undefined}
        data-sem-itens-pendentes={marcado || undefined}
        id={item.automatico ? id : undefined} tabIndex={item.automatico && id ? -1 : undefined}>
        <label className="marcacao-do-checklist">
          <input id={item.automatico ? undefined : id} data-item-do-checklist={item.identificador} type="checkbox" checked={marcado}
            disabled={item.automatico} aria-disabled={controles.gravando || undefined}
            onChange={(evento) => {
              if (!controles.gravando) void controles.aoSalvar({
                tipo: 'item_de_lista', identificador: item.identificador, concluido: evento.currentTarget.checked,
              });
            }} />
          <span className="texto-do-item-do-checklist">
            <span className="titulo-do-item-do-checklist">{titulo}</span>
            {local && <span className="local-do-item-do-checklist">{local}</span>}
            {instrucao && <span className="complemento-do-item-do-checklist">{instrucao}</span>}
            {item.automatico && <span className="complemento-do-item-do-checklist">Marcação automática</span>}
          </span>
        </label>
        <DetalheComSpoiler texto={controles.textoDoSpoiler?.(item.spoiler) ?? null} />
        {renderizarComplementoDoItem?.(item)}
      </li>;
    })}
  </ul>;
}

export function ListasDeVerificacao({ listas, controles }: {
  listas: readonly ListaDeVerificacao[];
  controles: ControlesDoChecklist;
}) {
  return <div className="listas-da-etapa">
    {listas.map((lista) => <fieldset className="lista-da-etapa" key={lista.identificador}>
      <legend>{lista.titulo}{lista.dlc && <span className="rotulo-dlc"> · {lista.dlc}</span>}</legend>
      <ItensDoChecklist itens={lista.itens} controles={controles} />
    </fieldset>)}
  </div>;
}

type GrupoPreparado = {
  grupo: GrupoDoChecklist;
  titulo: string;
  total: number;
  marcados: number;
  resultados: number;
  totalDaBusca: number;
  visiveis?: Set<string>;
  encontradosNaBusca?: Set<string>;
  filhos?: GrupoPreparado[];
};

function somarGrupos(grupos: readonly GrupoPreparado[]) {
  return grupos.reduce((soma, grupo) => ({
    total: soma.total + grupo.total,
    marcados: soma.marcados + grupo.marcados,
    resultados: soma.resultados + grupo.resultados,
    totalDaBusca: soma.totalDaBusca + grupo.totalDaBusca,
  }), { total: 0, marcados: 0, resultados: 0, totalDaBusca: 0 });
}

function prepararGrupo(grupo: GrupoDoChecklist, itens: ReadonlySet<string>, termos: readonly string[],
  soPendentes: boolean, contexto = ''): GrupoPreparado {
  const titulo = 'lista' in grupo ? grupo.titulo ?? grupo.lista.titulo : grupo.titulo;
  const textoDoGrupo = normalizarTextoDeBusca([contexto, titulo, 'lista' in grupo ? grupo.lista.titulo : '',
    ...(grupo.referencias ?? [])].join(' '));
  if ('grupos' in grupo) {
    const filhos = grupo.grupos.map((filho) => prepararGrupo(filho, itens, termos, soPendentes, textoDoGrupo));
    return { grupo, titulo, filhos, ...somarGrupos(filhos) };
  }

  let marcados = 0;
  const visiveis = new Set<string>();
  const encontradosNaBusca = new Set<string>();
  for (const item of grupo.lista.itens) {
    const marcado = itemMarcado(item, itens);
    if (marcado) marcados += 1;
    const texto = termos.length ? `${textoDoGrupo} ${normalizarTextoDeBusca(item.texto)}` : '';
    if (!termos.every((termo) => texto.includes(termo))) continue;
    encontradosNaBusca.add(item.identificador);
    if (!soPendentes || !marcado) visiveis.add(item.identificador);
  }
  return {
    grupo, titulo, total: grupo.lista.itens.length, marcados, resultados: visiveis.size,
    totalDaBusca: encontradosNaBusca.size, visiveis, encontradosNaBusca,
  };
}

function GruposDoChecklist({ grupos, controles, buscaAtiva, filtrando, ...apresentacao }: ApresentacaoDosItens & {
  grupos: readonly GrupoPreparado[];
  controles: ControlesDoChecklist;
  buscaAtiva: boolean;
  filtrando: boolean;
}) {
  return <div className="grupos-do-checklist">
    {grupos.map(({ grupo, titulo, total, marcados, resultados, totalDaBusca, visiveis, encontradosNaBusca, filhos }) => {
      const oculto = filtrando && !resultados;
      return <details className="grupo-do-checklist" key={grupo.id ?? ('lista' in grupo ? grupo.lista.identificador : titulo)}
        hidden={oculto} data-oculto-pelo-checklist={oculto || undefined}
        data-fora-da-busca={(buscaAtiva && !totalDaBusca) || undefined}
        data-sem-itens-pendentes={total === marcados || undefined}>
        <summary id={grupo.id} aria-label={`${titulo}, ${marcados} de ${total} itens concluídos`}>
          <span className="titulo-do-grupo-do-checklist">{titulo}</span>
          {total > 0 && <progress className="barra-do-grupo-do-checklist" max={total} value={marcados} aria-hidden="true" />}
          <span className="contagem-do-checklist">{marcados} de {total}</span>
          <Icone nome="chevron" />
        </summary>
        <div className="conteudo-do-grupo-do-checklist">
          {grupo.introducao}
          {'lista' in grupo && <ItensDoChecklist itens={grupo.lista.itens} visiveis={visiveis} encontradosNaBusca={encontradosNaBusca}
            controles={controles} {...apresentacao} />}
          {filhos && <GruposDoChecklist grupos={filhos} controles={controles} buscaAtiva={buscaAtiva}
            filtrando={filtrando} {...apresentacao} />}
          {grupo.rodape}
        </div>
      </details>;
    })}
  </div>;
}

export function ChecklistDoGuia({ grupos, controles, ...apresentacao }: ApresentacaoDosItens & {
  grupos: readonly GrupoDoChecklist[];
  controles: ControlesDoChecklist;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  const pendentes = useRef<HTMLInputElement>(null);
  const gruposAbertosAntesDoFiltro = useRef<Set<HTMLDetailsElement> | null>(null);
  const tituloDoProgresso = useId();
  const reposicionarAposMarcar = useRef<{ caixa: HTMLInputElement; identificador: string } | null>(null);
  const [busca, definirBusca] = useState('');
  const [soPendentes, definirSoPendentes] = useState(false);
  const [alvoOculto, definirAlvoOculto] = useState<string>();
  const consulta = normalizarTextoDeBusca(busca);
  const termos = consulta ? consulta.split(/\s+/) : [];
  const filtrando = termos.length > 0 || soPendentes;
  const preparados = grupos.map((grupo) => prepararGrupo(grupo, controles.itens, termos, soPendentes));
  const { total, marcados, resultados } = somarGrupos(preparados);

  useLayoutEffect(() => {
    const elemento = raiz.current;
    function revelar(evento: Event) {
      const { detail: id } = evento as CustomEvent<string>;
      const alvo = evento.target as HTMLElement;
      const foraDaBusca = alvo.closest('[data-fora-da-busca]');
      if (foraDaBusca) definirBusca('');
      if (!foraDaBusca || alvo.closest('[data-sem-itens-pendentes]')) definirSoPendentes(false);
      definirAlvoOculto(id);
    }
    elemento?.addEventListener(eventoDeAlvoOcultoNoChecklist, revelar);
    return () => elemento?.removeEventListener(eventoDeAlvoOcultoNoChecklist, revelar);
  }, []);

  useLayoutEffect(() => {
    const grupos = Array.from(raiz.current?.querySelectorAll<HTMLDetailsElement>('details.grupo-do-checklist') ?? []);
    if (filtrando) {
      gruposAbertosAntesDoFiltro.current ??= new Set(grupos.filter((grupo) => grupo.open));
      for (const grupo of grupos) {
        if (!grupo.hidden) grupo.open = true;
      }
    } else if (gruposAbertosAntesDoFiltro.current) {
      const anteriores = gruposAbertosAntesDoFiltro.current;
      for (const grupo of grupos) grupo.open = anteriores.has(grupo);
      gruposAbertosAntesDoFiltro.current = null;
    }
  }, [consulta, soPendentes, filtrando]);

  useLayoutEffect(() => {
    if (!alvoOculto) return;
    focarNoGuia(alvoOculto);
    definirAlvoOculto(undefined);
  }, [alvoOculto]);

  useLayoutEffect(() => {
    const solicitacao = reposicionarAposMarcar.current;
    if (!solicitacao || !controles.itens.has(solicitacao.identificador)) return;
    reposicionarAposMarcar.current = null;
    const { caixa } = solicitacao;
    if (!caixa.closest('[hidden]') || (document.activeElement !== caixa && document.activeElement !== document.body)) return;
    const caixas = Array.from(raiz.current?.querySelectorAll<HTMLInputElement>('.marcacao-do-checklist input') ?? []);
    const proxima = caixas.slice(caixas.indexOf(caixa) + 1).find((item) =>
      !item.disabled && !item.closest('[hidden], details:not([open])'));
    (proxima ?? pendentes.current)?.focus();
  }, [controles.itens]);

  async function salvar(alteracao: AlteracaoProgresso) {
    const ativa = document.activeElement;
    if (soPendentes && alteracao.tipo === 'item_de_lista' && alteracao.concluido &&
      ativa instanceof HTMLInputElement && ativa.dataset.itemDoChecklist === alteracao.identificador && raiz.current?.contains(ativa)) {
      reposicionarAposMarcar.current = { caixa: ativa, identificador: alteracao.identificador };
    }
    const confirmou = await controles.aoSalvar(alteracao);
    if (!confirmou) reposicionarAposMarcar.current = null;
    return confirmou;
  }

  return <div className="checklist-do-guia" ref={raiz}>
    {total > 0 && <section className="progresso-do-checklist" aria-labelledby={tituloDoProgresso}>
      <div>
        <h4 id={tituloDoProgresso}>Progresso do checklist</h4>
        <p><strong>{marcados} de {total}</strong> itens concluídos</p>
      </div>
      <progress max={total} value={marcados} aria-labelledby={tituloDoProgresso} />
    </section>}
    <div className="controles-do-checklist">
      <label className="campo busca-do-checklist">Buscar item ou local
        <span><Icone nome="busca" /><input type="search" value={busca} placeholder="Nome, local ou categoria"
          onChange={(evento) => definirBusca(evento.currentTarget.value)} /></span>
      </label>
      <label className="so-pendentes-do-checklist">
        <input type="checkbox" ref={pendentes} checked={soPendentes}
          onChange={(evento) => definirSoPendentes(evento.currentTarget.checked)} />
        Só pendentes
      </label>
    </div>
    <div className="resultado-do-checklist" role="status">
      {filtrando && (resultados === 0 ? 'Nenhum item encontrado.' : resultados === 1 ? '1 item encontrado' : `${resultados} itens encontrados`)}
    </div>
    <GruposDoChecklist grupos={preparados} controles={{ ...controles, aoSalvar: salvar }}
      filtrando={filtrando} buscaAtiva={termos.length > 0} {...apresentacao} />
  </div>;
}
