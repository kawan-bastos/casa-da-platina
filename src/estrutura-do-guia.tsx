import { useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { BuscaDeConquistasDaFicha, CartaoDeConquistaDaFicha, ListaDeConquistasDaFicha } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { conquistasDaMeta, percentualDoProgresso } from './dados-do-inicio';
import { gruposDeFontesDaFicha, type FonteDaFicha, type ValidacaoDoGuia } from './formato-do-guia-oficial';
import { Icone } from './inicio';
import type { Conquista, ItemDeLista, ListaDeVerificacao } from './pacotes';
import { SimboloDaPlataforma } from './simbolo-da-plataforma';
import './guia-do-piloto.css';

type EntradaDoIndice = { titulo: string; destino: string; alvo: string; ativa: boolean };

type PlataformaDoProgresso = ComponentProps<typeof SimboloDaPlataforma>['plataforma'];
type ProgressoDoGuia = {
  plataforma?: PlataformaDoProgresso;
  edicao?: string;
  conquistas: readonly Conquista[];
  concluidas?: ReadonlySet<string>;
  idDaPlatina?: string;
};

const nomesDasPlataformas: Record<PlataformaDoProgresso, string> = {
  steam: 'Steam', xbox: 'Xbox', playstation: 'PlayStation',
};

export const eventoDeAlvoOcultoNoChecklist = 'revelar-alvo-no-checklist';

export function focarNoGuia(identificador: string) {
  const alvo = document.getElementById(identificador);
  if (alvo?.closest('[data-oculto-pelo-checklist]')) {
    alvo.dispatchEvent(new CustomEvent(eventoDeAlvoOcultoNoChecklist, { bubbles: true, detail: identificador }));
    return;
  }
  let grupo = alvo?.closest('details');
  while (grupo) {
    grupo.open = true;
    grupo = grupo.parentElement?.closest('details') ?? null;
  }
  alvo?.focus();
}

export function focarAoReabrirGuia(evento: MouseEvent<HTMLAnchorElement>, identificador: string) {
  if (evento.currentTarget.hash !== window.location.hash || evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;
  evento.preventDefault();
  focarNoGuia(identificador);
}

export function focoEmSeletorDoGuia() {
  return Boolean(document.activeElement?.closest('.plataformas-guia-publicado, .navegacao-capitulos'));
}

export function EstruturaDoGuia({ idTitulo, plataformas, progresso, indice, integracao, children }: {
  idTitulo: string; plataformas?: ReactNode; progresso: ProgressoDoGuia; indice: ReactNode; integracao?: ReactNode; children: ReactNode;
}) {
  const { plataforma, edicao, conquistas, concluidas, idDaPlatina } = progresso;
  return (
    <article className="guia-publicado" aria-labelledby={idTitulo}>
      <header className="cabecalho-guia-publicado">
        <h2 id={idTitulo} tabIndex={-1}>Guia de Platina</h2>
        {plataformas}
      </header>
      {concluidas && plataforma && <ProgressoDaPlatinaNoGuia key={edicao ?? plataforma}
        plataforma={plataforma} conquistas={conquistas} concluidas={concluidas} idDaPlatina={idDaPlatina} />}
      {integracao}
      <div className="grade-guia-publicado">
        {indice}
        <div className="painel leitura-guia-publicado">
          {children}
          <RodapeDoGuia plataforma={plataforma} conquistas={conquistas} concluidas={concluidas} />
        </div>
      </div>
    </article>
  );
}

type ContagemDoProgresso = { marcadas: number; total: number };

function contarConquistas(conquistas: readonly Conquista[], concluidas: ReadonlySet<string>): ContagemDoProgresso {
  return {
    marcadas: conquistas.filter(({ identificador }) => concluidas.has(identificador)).length,
    total: conquistas.length,
  };
}

export function RodapeDoGuia({ plataforma, conquistas, concluidas }: {
  plataforma?: PlataformaDoProgresso;
  conquistas: readonly Conquista[];
  concluidas?: ReadonlySet<string>;
}) {
  if (!conquistas.length) return null;
  const marcadas = concluidas ? contarConquistas(conquistas, concluidas).marcadas : '—';
  return <footer className="rodape-guia-publicado">
    <strong>Meu progresso</strong>
    {plataforma && <span className="plataforma-do-progresso-guia">
      <SimboloDaPlataforma plataforma={plataforma} /> {nomesDasPlataformas[plataforma]}
    </span>}
    <p className="contagem-do-guia" role="status">
      {marcadas} de {conquistas.length} {plataforma === 'playstation' ? 'troféus' : 'conquistas'}
    </p>
  </footer>;
}

function percentualDaContagem({ marcadas, total }: ContagemDoProgresso) {
  return percentualDoProgresso({ marcados: marcadas, total }) ?? 0;
}

function ProgressoDaPlatinaNoGuia({ plataforma, conquistas, concluidas, idDaPlatina }: {
  plataforma: PlataformaDoProgresso;
  conquistas: readonly Conquista[];
  concluidas: ReadonlySet<string>;
  idDaPlatina?: string;
}) {
  const contar = (objetivos: readonly Conquista[]) => contarConquistas(objetivos, concluidas);

  const jogoBase = conquistas.filter(({ dlc }) => dlc === null);
  const expansoes = [...new Set(conquistas.flatMap(({ dlc }) => dlc === null ? [] : [dlc]))];
  const playStation = plataforma === 'playstation';
  const temPlatina = playStation && jogoBase.some(({ identificador }) => identificador === idDaPlatina);
  const rotulo = playStation ? 'troféus' : 'conquistas';
  const progressoCompleto = contar(conquistas);
  const meta = playStation ? contar(conquistasDaMeta(conquistas, plataforma, idDaPlatina)) : progressoCompleto;
  if (!meta.total) return null;

  const mostrarListaCompleta = meta.total !== progressoCompleto.total;
  const grupos = [
    ...(jogoBase.length > 0 ? [{ nome: 'Jogo base', ...contar(jogoBase) }] : []),
    ...expansoes.map((nome) => ({ nome, ...contar(conquistas.filter(({ dlc }) => dlc === nome)) })),
  ];
  const temDivisaoPorConteudo = grupos.length > 1;
  const temDetalhes = mostrarListaCompleta || temDivisaoPorConteudo;
  const resumo = <>
    <span className="leitura-do-progresso-da-platina">
      <span className="texto-do-progresso-da-platina">
        <strong>{playStation ? 'Progresso rumo à platina' : 'Progresso rumo a 100%'}</strong>
        <span className="contagem-do-progresso-da-platina">
          <b>{meta.marcadas} de {meta.total}</b> {rotulo} {playStation ? 'do jogo base' : 'da lista completa'}
        </span>
      </span>
      <span className="percentual-do-progresso-da-platina">{percentualDaContagem(meta)}%</span>
    </span>
    {temDetalhes && <span className="seta-do-progresso-da-platina"><Icone nome="chevron" /></span>}
    <progress className="barra-principal-da-platina" max={meta.total} value={meta.marcadas} aria-hidden="true" />
  </>;

  if (!temDetalhes) return <div className="progresso-da-platina-no-guia">
    <div className="resumo-do-progresso-da-platina" role="status">{resumo}</div>
  </div>;

  return (
    <details className="progresso-da-platina-no-guia">
      <summary>{resumo}</summary>
      <div className="detalhes-do-progresso-da-platina">
        {mostrarListaCompleta && <div className="progresso-completo-da-lista">
          <div className="leitura-da-lista-completa">
            <div>
              <strong>Lista completa</strong>
              <span>{progressoCompleto.marcadas} de {progressoCompleto.total} {rotulo}</span>
            </div>
            <b>{percentualDaContagem(progressoCompleto)}%</b>
          </div>
          <progress max={progressoCompleto.total} value={progressoCompleto.marcadas}
            aria-label="Lista completa" />
        </div>}
        {temDivisaoPorConteudo && <ul className="faixas-do-progresso-da-platina">
          {grupos.map(({ nome, marcadas, total }) => (
            <li key={nome}>
              <span>{nome}</span>
              <small><b>{marcadas}</b> / {total} {rotulo}</small>
              <progress max={total} value={marcadas} aria-label={nome} />
            </li>
          ))}
        </ul>}
        {temPlatina && <p className="nota-do-progresso-da-platina">A lista completa inclui o troféu de platina.</p>}
      </div>
    </details>
  );
}

export function IndiceDoGuia({ idTitulo, entradas }: { idTitulo: string; entradas: readonly EntradaDoIndice[] }) {
  return (
    <nav className="painel indice-guia-publicado" aria-labelledby={idTitulo}>
      <h3 id={idTitulo}>Neste guia</h3>
      <ul>
        {entradas.map(({ titulo, destino, alvo, ativa }) => (
          <li key={alvo}>
            <a href={destino} aria-current={ativa ? 'location' : undefined}
              onClick={(evento) => focarAoReabrirGuia(evento, alvo)}>{titulo}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SeletorDePlataformaDoGuia<Plataforma extends string>({ nome, opcoes, selecionada, aoEscolher }: {
  nome: string;
  opcoes: readonly { valor: Plataforma; rotulo: string; simbolo: ComponentProps<typeof SimboloDaPlataforma>['plataforma'] }[];
  selecionada: Plataforma;
  aoEscolher: (valor: Plataforma) => void;
}) {
  return (
    <div className="plataformas-guia-publicado" role="radiogroup" aria-label="Plataforma do guia">
      {opcoes.map(({ valor, rotulo, simbolo }) => (
        <label key={valor}>
          <input type="radio" name={nome} value={valor} checked={selecionada === valor} onChange={() => aoEscolher(valor)} />
          <span><SimboloDaPlataforma plataforma={simbolo} />{rotulo}</span>
        </label>
      ))}
    </div>
  );
}

export function SecaoDaEstruturaDoGuia({ id, titulo, icone, apresentacao, children }: {
  id: string; titulo: string; icone: ComponentProps<typeof Icone>['nome'];
  apresentacao?: 'checklist' | 'roteiro' | 'preparacao' | 'fontes'; children: ReactNode;
}) {
  return (
    <section className="secao-guia-publicado" data-apresentacao={apresentacao} aria-labelledby={id}>
      <h3 id={id} tabIndex={-1}>{!apresentacao && <Icone nome={icone} />}{titulo}</h3>
      {children}
    </section>
  );
}

export function NavegacaoDosCapitulos({ capitulo, caminho, children }: {
  capitulo: string; caminho: (id: string) => string; children: ReactNode;
}) {
  return <label className="campo navegacao-capitulos">Escolher capítulo
    <select value={capitulo} onChange={(evento) => {
      const destino = caminho(evento.currentTarget.value);
      if (destino !== window.location.hash) window.location.hash = destino;
    }}>{children}</select>
  </label>;
}

type OrientacaoDaPreparacao = { titulo: string; paragrafos: readonly ReactNode[] };

function ParagrafosDaPreparacao({ paragrafos }: Pick<OrientacaoDaPreparacao, 'paragrafos'>) {
  return <>{paragrafos.map((paragrafo, indice) => <p key={indice}>{paragrafo}</p>)}</>;
}

function OrientacoesComplementares({ orientacoes }: { orientacoes: readonly OrientacaoDaPreparacao[] }) {
  return <>{orientacoes.map(({ titulo, paragrafos }, indice) => (
    <section key={indice}><h5>{titulo}</h5><ParagrafosDaPreparacao paragrafos={paragrafos} /></section>
  ))}</>;
}

const nomesDoConteudoDaMeta = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' });

export function PreparacaoDoGuia({ aviso, plataforma, conquistas, idDaPlatina, notaDaMeta, decisoes, plano,
  detalhesDoPlano = [], acompanhamento = [], steamIntegrada = true, temChecklist = true, roteiro, retomada, editorial }: {
  aviso: string;
  plataforma?: PlataformaDoProgresso;
  editorial?: boolean;
  conquistas: readonly Pick<Conquista, 'dlc'>[];
  idDaPlatina?: string;
  notaDaMeta?: string;
  decisoes: readonly OrientacaoDaPreparacao[];
  plano: readonly OrientacaoDaPreparacao[];
  detalhesDoPlano?: readonly OrientacaoDaPreparacao[];
  acompanhamento?: readonly OrientacaoDaPreparacao[];
  steamIntegrada?: boolean;
  temChecklist?: boolean;
  roteiro?: string;
  retomada?: string;
}) {
  const grupos = new Set(conquistas.map(({ dlc }) => dlc ?? 'o jogo base'));
  const expansoes = [...grupos].filter((grupo) => grupo !== 'o jogo base');
  const escopo = plataforma === 'playstation' && idDaPlatina
    ? 'Os troféus do jogo base rendem a platina.' + (expansoes.length ? ' As expansões entram no 100%.' : '')
    : grupos.size ? `O 100% inclui ${nomesDoConteudoDaMeta.format([...grupos])}.` : undefined;
  const rotuloDaMeta = plataforma ? `Meta ${plataforma === 'steam' ? 'na' : 'no'} ${nomesDasPlataformas[plataforma]}` : 'Meta do guia';

  return <div className="preparacao-do-guia">
    <AvisoDoGuia titulo="O roteiro contém spoilers">{aviso}</AvisoDoGuia>
    {(escopo || notaDaMeta) && <section className="meta-da-preparacao">
      <Icone nome="trofeu" />
      <div><h4>{rotuloDaMeta}</h4><p>{[escopo, notaDaMeta].filter(Boolean).join(' ')}</p></div>
    </section>}
    {(decisoes.length > 0 || plano.length > 0) && <div className="grade-da-preparacao">
      {decisoes.length > 0 && <section className="cartao-da-preparacao">
        <h4>Decisões antes de jogar</h4>
        <dl className="decisoes-da-preparacao">
          {decisoes.map(({ titulo, paragrafos }, indice) => <div key={indice}>
            <dt>{titulo}</dt><dd><ParagrafosDaPreparacao paragrafos={paragrafos} /></dd>
          </div>)}
        </dl>
      </section>}
      {plano.length > 0 && <section className="cartao-da-preparacao">
        <h4>Ordem recomendada</h4>
        <ol className="ordem-da-preparacao">
          {plano.map(({ titulo, paragrafos }, indice) => <li key={indice}>
            <strong>{titulo}</strong><ParagrafosDaPreparacao paragrafos={paragrafos} />
          </li>)}
        </ol>
        {detalhesDoPlano.length > 0 && <details className="detalhes-da-preparacao detalhes-da-ordem">
          <summary>Detalhes do percurso <Icone nome="chevron" /></summary>
          <div className="corpo-dos-detalhes-da-preparacao"><OrientacoesComplementares orientacoes={detalhesDoPlano} /></div>
        </details>}
      </section>}
    </div>}
    <details className="detalhes-da-preparacao">
      <summary>Como acompanhar no app <Icone nome="chevron" /></summary>
      <div className="corpo-dos-detalhes-da-preparacao corpo-do-acompanhamento">
        {editorial ? <p>O progresso desta visualização é simulado e termina ao fechar a janela.</p>
          : <p>Use <strong>Iniciar platina</strong> para registrar a jornada desta edição. {plataforma === 'steam' && steamIntegrada
          ? 'O app acompanha os desbloqueios da conta Steam selecionada.'
          : 'Consulte os desbloqueios na plataforma em que estiver jogando.'}</p>}
        {roteiro && <p>Salve o capítulo no Roteiro{temChecklist && ' e marque as coletas e tarefas no Checklist'}.
          {' '}<strong>Desistir da platina</strong> conserva a etapa salva{temChecklist && ' e as marcações do Checklist'}.</p>}
        <OrientacoesComplementares orientacoes={acompanhamento} />
      </div>
    </details>
    <div className="acoes-do-capitulo acoes-da-preparacao">
      {roteiro ? <a className="botao botao-principal abrir-roteiro-da-preparacao" href={roteiro}>Começar roteiro <Icone nome="avancar" /></a>
        : <p role="status">Roteiro em elaboração.</p>}
      {retomada && <a className="botao botao-secundario" href={retomada}>Retomar etapa salva</a>}
    </div>
  </div>;
}

export function CapituloDoRoteiro({ id, titulo, local, salvo, retomada, gravando, aoSalvar, children }: {
  id: string; titulo: string; local?: string; salvo: boolean; retomada?: string;
  gravando: boolean; aoSalvar?: () => Promise<boolean>; children: ReactNode;
}) {
  return <article className="leitura-do-capitulo" aria-labelledby={id}>
    <header className="topo-do-capitulo">
      <div className="identidade-do-capitulo">
        <h4 id={id} tabIndex={-1}>{titulo}</h4>
        {local && <p className="local-do-capitulo">{local}</p>}
      </div>
      {(salvo || aoSalvar || retomada) && <div className="acoes-do-capitulo">
        {salvo ? <p className="etapa-atual">Etapa salva</p> : aoSalvar && (
          <button type="button" className="botao botao-secundario" aria-disabled={gravando || undefined}
            onClick={async (evento) => {
              if (gravando) return;
              const botao = evento.currentTarget;
              const tituloDaEtapa = document.getElementById(id);
              const gravou = await aoSalvar();
              if (gravou && tituloDaEtapa?.isConnected && (document.activeElement === botao || document.activeElement === document.body)) {
                focarNoGuia(id);
              }
            }}>Salvar como etapa atual</button>
        )}
        {retomada && <a className="botao botao-secundario" href={retomada}>Retomar etapa salva</a>}
      </div>}
    </header>
    {children}
  </article>;
}

type ReferenciaDeCapitulo = { id: string; titulo: string };

export function ContinuarRoteiro({ anterior, seguinte, caminho }: {
  anterior?: ReferenciaDeCapitulo; seguinte?: ReferenciaDeCapitulo; caminho: (id: string) => string;
}) {
  if (!anterior && !seguinte) return null;
  return <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
    {[anterior, seguinte].map((capitulo, lado) => capitulo && (
      <a key={capitulo.id} href={caminho(capitulo.id)} className={lado ? 'capitulo-seguinte' : 'capitulo-anterior'}>
        <span>
          <small>{lado ? 'Próximo capítulo' : 'Capítulo anterior'}</small>
          <strong>{capitulo.titulo}</strong>
        </span>
        <Icone nome="avancar" />
      </a>
    ))}
  </nav>;
}

export function AvisoDoGuia({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="aviso-do-passo">
    <Icone nome="alerta" />
    <div><strong>{titulo}</strong><p>{children}</p></div>
  </div>;
}

export function InstrucoesDoGuia({ texto, numerar = false }: { texto: string; numerar?: boolean }) {
  const instrucoes = texto.split('\n');
  if (instrucoes.length === 1 && !numerar) return <p>{texto}</p>;
  return <ol className="instrucoes-do-objetivo">
    {instrucoes.map((instrucao, indice) => <li key={indice}>{instrucao}</li>)}
  </ol>;
}

type OrientacaoDaConquista = { titulo: string; onde: string; como: string; antes?: string; conferir?: string };

export function ObjetivosDoGuia({ objetivos, concluidas, sincronizadas, rotulo, alvo, controles, resumo, detalhes,
  icone, instrucoes, passos, progressoDisponivel = true }: {
  objetivos: readonly (Conquista & { gamerscore?: number; grau?: string })[];
  concluidas: ReadonlySet<string>;
  sincronizadas: ReadonlySet<string>;
  rotulo: string;
  progressoDisponivel?: boolean;
  alvo?: string;
  controles?: ReactNode;
  resumo?: ReactNode;
  detalhes: (objetivo: Conquista) => ReactNode;
  icone: (objetivo: Conquista) => ReactNode;
  instrucoes: (objetivo: Conquista) => string | null;
  passos?: (objetivo: Conquista) => readonly OrientacaoDaConquista[];
}) {
  const [busca, definirBusca] = useState('');
  const termo = normalizarTextoDeBusca(busca);
  const resultados = objetivos.filter(({ identificador, titulo }) => alvo === `guia-conquista-${identificador}`
    || normalizarTextoDeBusca(titulo).includes(termo));
  return <>
    <p role="status">{progressoDisponivel && <>{objetivos.filter(({ identificador }) => concluidas.has(identificador)).length} de </>}
      {objetivos.length} {rotulo}{resumo}{!progressoDisponivel && ' · Progresso indisponível'}</p>
    <div className="controles-dos-objetivos-guia">
      <BuscaDeConquistasDaFicha rotulo={`Buscar ${rotulo} neste grupo`} placeholder={`Buscar ${rotulo}…`}
        valor={busca} aoBuscar={definirBusca} />
      {controles}
    </div>
    {resultados.length ? <ListaDeConquistasDaFicha>
      {resultados.map((objetivo) => {
        const { identificador, titulo, gamerscore, grau } = objetivo;
        const como = instrucoes(objetivo);
        const orientacoes = como === null ? [] : passos?.(objetivo) ?? [];
        const situacao = sincronizadas.has(identificador) ? 'Desbloqueada na Steam'
          : concluidas.has(identificador) ? 'Concluída' : undefined;
        const metadados = <>
          {Boolean(gamerscore) && <small>{gamerscore} G</small>}
          {grau && <small>{grau}</small>}
        </>;
        return <CartaoDeConquistaDaFicha key={identificador} id={`guia-conquista-${identificador}`} titulo={titulo}
          recolhivel={{ situacao, metadados }}
          icone={como === null ? <span className="icone-ficha-atalho"><Icone nome="cadeado" /></span> : icone(objetivo)}>
          <div className="como-conseguir-conquista">
            {como === null ? <p>Detalhes ocultos pelo modo de spoilers.</p> : <>
              <h4>Como conseguir</h4>
              {orientacoes.map(({ titulo, onde, como, antes, conferir }, indice) => (
                <section className="orientacao-da-conquista" key={indice}>
                  <h5>{titulo}</h5>
                  <p>{onde}</p>
                  {antes && <AvisoDoGuia titulo="Antes de avançar">{antes}</AvisoDoGuia>}
                  <InstrucoesDoGuia texto={como} numerar />
                  {conferir && <p className="confirmacao-do-passo"><strong>Como conferir</strong> {conferir}</p>}
                </section>
              ))}
              {orientacoes.length > 0 && <h5>Condição de desbloqueio</h5>}
              <InstrucoesDoGuia texto={como} numerar />
              {detalhes(objetivo)}
            </>}
          </div>
        </CartaoDeConquistaDaFicha>;
      })}
    </ListaDeConquistasDaFicha> : <p role="status">Nenhum objetivo encontrado.</p>}
  </>;
}

export function GrupoRecolhivelDoCapitulo({ titulo, quantidade, classe, children }: {
  titulo: string; quantidade: number; classe?: string; children: ReactNode;
}) {
  if (!quantidade) return null;
  return <details className={`grupo-recolhivel-do-capitulo ${classe ?? ''}`}>
    <summary>
      <span className="rotulo-do-grupo-do-capitulo">{titulo}</span>
      <span className="quantidade-do-grupo-do-capitulo">{quantidade}</span>
      <Icone nome="chevron" />
    </summary>
    {children}
  </details>;
}

const titulosDosGruposDeFontes = {
  conquistas: 'Conquistas e troféus',
  roteiro: 'Roteiro e colecionáveis',
  jogo: 'Edições e atualizações',
};

export function FontesDoGuia({ referencias = [], validacao, creditos = [], notas = [], publica }: {
  referencias?: readonly FonteDaFicha[];
  validacao?: ValidacaoDoGuia;
  creditos?: readonly string[];
  notas?: readonly string[];
  publica?: boolean;
}) {
  const grupos = [
    ...gruposDeFontesDaFicha.map((grupo) => ({
      titulo: titulosDosGruposDeFontes[grupo],
      fontes: referencias.filter((fonte) => fonte.grupo === grupo),
    })),
    { titulo: 'Outras referências', fontes: referencias.filter((fonte) => !fonte.grupo) },
  ];
  return <div className="fontes-do-guia">
    <section className="validacao-do-guia">
      <h4>Validação do guia</h4>
      <dl>
        <div><dt>Conferido nas fontes</dt><dd>{validacao?.fontes ?? 'Revisão de fontes sem registro.'}</dd></div>
        <div><dt>Conferência em jogo</dt><dd>{validacao?.jogo ?? 'Conferência em jogo sem registro.'}</dd></div>
      </dl>
      {notas.length > 0 && <details className="detalhes-das-fontes">
        <summary>Notas da revisão <Icone nome="chevron" /></summary>
        <div className="texto-das-fontes">{notas.map((texto, indice) => <p key={indice}>{texto}</p>)}</div>
      </details>}
    </section>
    <section className="referencias-do-guia">
      <h4>Fontes consultadas</h4>
      {!referencias.length && <p>Nenhuma fonte cadastrada para este guia.</p>}
      {grupos.map(({ titulo, fontes }) => fontes.length > 0 && <details key={titulo} className="detalhes-das-fontes">
        <summary>{titulo} <Icone nome="chevron" /></summary>
        <ul className="fontes-guia-publicado">
          {fontes.map(({ titulo, endereco, provedor }, indice) => <li key={`${endereco}-${indice}`}>
            <ConsultaExterna endereco={endereco} publica={publica}>
              <span>
                <strong>{provedor && titulo.startsWith(`${provedor} · `) ? titulo.slice(provedor.length + 3) : titulo}</strong>
                <small>{provedor ?? new URL(endereco).hostname.replace(/^www\./, '')}</small>
              </span>
              <Icone nome="linkExterno" />
            </ConsultaExterna>
          </li>)}
        </ul>
      </details>)}
    </section>
    {creditos.length > 0 && <details className="detalhes-das-fontes">
      <summary>Créditos de mídia <Icone nome="chevron" /></summary>
      <div className="texto-das-fontes">{creditos.map((texto, indice) => <p key={indice}>{texto}</p>)}</div>
    </details>}
  </div>;
}

type SubgrupoDeColecionaveis = { titulo: string; itens: readonly ItemDeLista[] };

export function ColecionaveisDoCapitulo({ listas, destino, imagem, subgruposEmTexto }: {
  listas: readonly ListaDeVerificacao[];
  destino: (lista: ListaDeVerificacao, item?: ItemDeLista) => string;
  imagem?: (item: ItemDeLista) => string | undefined;
  subgruposEmTexto?: (lista: ListaDeVerificacao, itens: readonly ItemDeLista[]) => readonly SubgrupoDeColecionaveis[] | undefined;
}) {
  const [imagensIndisponiveis, definirImagensIndisponiveis] = useState<ReadonlySet<string>>(() => new Set());
  if (!listas.length) return null;
  const colecoes = listas.map((lista) => {
    const ilustrados: { item: ItemDeLista; endereco: string }[] = [];
    const emTexto: ItemDeLista[] = [];
    for (const item of lista.itens) {
      const endereco = imagem?.(item);
      if (endereco && !imagensIndisponiveis.has(endereco)) ilustrados.push({ item, endereco });
      else emTexto.push(item);
    }
    return { lista, titulo: lista.titulo.split(' · ')[0], ilustrados, emTexto };
  });
  const colecoesIlustradas = colecoes.filter(({ ilustrados }) => ilustrados.length > 0);
  const colecoesEmTexto = colecoes.filter(({ emTexto }) => emTexto.length > 0);

  function listaEmTexto(lista: ListaDeVerificacao, itens: readonly ItemDeLista[]) {
    return <ul>{itens.map((item) => <li key={item.identificador}>
      <a href={destino(lista, item)}>{item.texto.split(' · ')[0]}</a>
    </li>)}</ul>;
  }

  return <GrupoRecolhivelDoCapitulo titulo="Colecionáveis deste capítulo" classe="colecionaveis-do-capitulo"
    quantidade={listas.reduce((total, lista) => total + lista.itens.length, 0)}>
    {colecoesIlustradas.length > 0 && <div className="listas-de-colecionaveis">
      {colecoesIlustradas.map(({ lista, titulo, ilustrados }) => <div key={lista.identificador}>
        <h5>{titulo}</h5>
        <ul className="colecionaveis-ilustrados">{ilustrados.map(({ item, endereco }) => <li key={item.identificador}>
          <a href={destino(lista, item)}>
            <img src={endereco} alt="" width={48} height={75} loading="lazy" decoding="async"
              onError={() => definirImagensIndisponiveis((anteriores) => new Set([...anteriores, endereco]))} />
            <span>{item.texto.split(' · ')[0]}</span>
          </a>
        </li>)}</ul>
      </div>)}
    </div>}
    {colecoesEmTexto.length > 0 && <div className="listas-de-colecionaveis colecionaveis-em-texto">
      {colecoesEmTexto.map(({ lista, titulo, emTexto }) => {
        const subgrupos = subgruposEmTexto?.(lista, emTexto);
        return <div key={lista.identificador}>
          <h5>{titulo}</h5>
          {subgrupos?.length ? <div className="subgrupos-de-colecionaveis">
            {subgrupos.map((grupo) => <div key={grupo.titulo}>
              <h6>{grupo.titulo}</h6>
              {listaEmTexto(lista, grupo.itens)}
            </div>)}
          </div> : listaEmTexto(lista, emTexto)}
        </div>;
      })}
    </div>}
  </GrupoRecolhivelDoCapitulo>;
}

export function VideoDoPasso({ video, inicio, fim, titulo, canal, resumo, publica }: {
  video: string; inicio: number; fim?: number; titulo: string; canal: string; resumo?: string; publica?: boolean;
}) {
  const tempoInicial = `${Math.floor(inicio / 60)}:${String(inicio % 60).padStart(2, '0')}`;
  const trecho = new URLSearchParams({ start: String(inicio), autoplay: '0', controls: '1', rel: '0' });
  if (fim !== undefined) trecho.set('end', String(fim));
  return <section className="video-do-passo" aria-label={titulo}>
    <header className="cabecalho-do-video">
      <div className="titulo-do-video">
        <small>YouTube</small>
        <strong>{titulo}</strong>
        <p>{canal}</p>
      </div>
      <span className="inicio-do-video">A partir de {tempoInicial}</span>
      {resumo && <p className="resumo-do-video">{resumo}</p>}
    </header>
    <iframe title={titulo} src={`https://www.youtube-nocookie.com/embed/${video}?${trecho}`}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin" />
    <footer className="rodape-do-video">
      <ConsultaExterna publica={publica} endereco={`https://www.youtube.com/watch?v=${video}&t=${inicio}s`}>Abrir trecho no YouTube</ConsultaExterna>
    </footer>
  </section>;
}

export function PassoDoGuia({ titulo, onde, antes, midia, como, conferir, video, children, id }: {
  titulo: string; onde: string; antes?: string; midia?: ReactNode; como: string; conferir?: string;
  video?: ReactNode; children?: ReactNode; id?: string;
}) {
  const [aberto, definirAberto] = useState(false);
  return (
    <li>
      <details className="passo-do-capitulo" onToggle={video ? (evento) => definirAberto(evento.currentTarget.open) : undefined}>
        <summary id={id}>
          <span className="rotulo-do-passo">
            <strong>{titulo}</strong>
            <span className="local-do-passo">{onde}</span>
          </span>
          <Icone nome="chevron" />
        </summary>
        <div className="corpo-do-passo">
          {antes && <AvisoDoGuia titulo="Antes de avançar">{antes}</AvisoDoGuia>}
          <InstrucoesDoGuia texto={como} />
          {midia}
          {conferir && <p className="confirmacao-do-passo"><strong>Confira antes de seguir</strong> {conferir}</p>}
          {aberto && video}
          {children}
        </div>
      </details>
    </li>
  );
}
