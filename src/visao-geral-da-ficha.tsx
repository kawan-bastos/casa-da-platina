import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { valorDaDificuldade, valorDoTempo, type Estimativa } from './comparacoes-de-platina';
import { ConsultaExterna } from './consulta-externa';
import type { ProgressoMedido } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { AbasDaFicha } from './estrutura-da-ficha';
import { GaleriaDoJogo, type CapturaDaGaleria } from './galeria-do-jogo';
import { Icone } from './inicio';
import type { Conquista } from './pacotes';
import { requisitosDeSistema, type Configuracao, type RequisitosDaPlataforma } from './requisitos-de-sistema';
import './visao-geral-da-ficha.css';

type Destaque = Pick<ComponentProps<typeof DestaqueDoJogo>, 'jogo' | 'tituloRef' | 'imagens' | 'contexto'>;
type InformacaoDoJogo = { titulo: string; texto: string };
type FonteDaFicha = { titulo: string; endereco: string };
type NotaDaFicha = { titulo: string; data: string; resumo?: string; endereco?: string };
type Platina = {
  estimativas?: { dificuldade: Estimativa; tempo: Estimativa };
  escopoDoTempo?: string;
  temPerdiveis?: boolean;
  notaDosPerdiveis?: string;
  descricao?: readonly string[];
  progresso?: ProgressoMedido;
  plataforma?: string;
  unidade: 'conquistas' | 'troféus';
  conquistasPorPlataforma?: ReactNode;
  expansoes?: ReactNode;
  integracao?: ReactNode;
};

type Propriedades = Destaque & {
  abas?: ComponentProps<typeof AbasDaFicha>['abas'];
  descricao?: readonly string[];
  capturas?: CapturaDaGaleria[];
  informacoes?: readonly InformacaoDoJogo[];
  fontes?: readonly FonteDaFicha[];
  historico?: ReactNode;
  platina?: Platina;
  acaoDaPlatina?: ReactNode;
  retomada?: { href: string; etapa?: string };
  semGuia?: boolean;
};

const dataDaNota = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
const prioridadesDasInformacoes = new Map([
  ['Desenvolvedora', 0], ['Gênero', 1], ['Modo', 2], ['Idioma', 3], ['Idiomas', 3],
]);

export function medirConquistasDoJogoBase(conquistas: readonly Pick<Conquista, 'identificador' | 'dlc'>[],
  concluidas?: ReadonlySet<string>, idDaPlatina?: string): ProgressoMedido | undefined {
  if (!concluidas) return;
  const base = conquistas.filter(({ dlc, identificador }) => dlc === null && identificador !== idDaPlatina);
  if (!base.length) return;
  return { marcados: base.filter(({ identificador }) => concluidas.has(identificador)).length, total: base.length };
}

export function InformacoesDoJogo({ informacoes }: { informacoes: readonly InformacaoDoJogo[] }) {
  return <dl className="informacoes-ficha">
    {informacoes.map(({ titulo, texto }, indice) => <div key={`${titulo}-${indice}`}><dt>{titulo}</dt><dd>{texto}</dd></div>)}
  </dl>;
}

export function NotasDaFicha({ notas, introducao }: { notas: readonly NotaDaFicha[]; introducao?: string }) {
  return <>
    {introducao && <p>{introducao}</p>}
    <ol className="notas-da-ficha">
      {notas.map(({ titulo, data, resumo, endereco }) => <li key={`${data}-${titulo}`}>
        <p><strong>{titulo}</strong> <time dateTime={data}>{dataDaNota.format(new Date(data))}</time></p>
        {resumo && <p>{resumo}</p>}
        {endereco && <ConsultaExterna publica endereco={endereco}>Ler publicação oficial</ConsultaExterna>}
      </li>)}
    </ol>
  </>;
}

function DetalhesDaFicha({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <details className="detalhes-da-visao-geral">
    <summary>{titulo}<Icone nome="chevron" /></summary>
    <div className="conteudo-dos-detalhes-da-ficha">{children}</div>
  </details>;
}

const camposDosRequisitos = [
  ['sistema', 'Sistema'],
  ['processador', 'Processador'],
  ['memoria', 'RAM'],
  ['video', 'Placa de vídeo'],
  ['vram', 'VRAM'],
  ['armazenamento', 'Armazenamento'],
  ['directX', 'DirectX'],
] as const;

function TabelaDeRequisitos({ minimo, recomendado }: { minimo: Configuracao; recomendado?: Configuracao }) {
  return <table className="tabela-requisitos-de-sistema">
    <thead><tr>
      <th scope="col">Componente</th>
      <th scope="col">Mínimo</th>
      {recomendado && <th scope="col">Recomendado</th>}
    </tr></thead>
    <tbody>
      {camposDosRequisitos.map(([campo, rotulo]) => (minimo[campo] || recomendado?.[campo]) && <tr key={campo}>
        <th scope="row">{rotulo}</th>
        <td>{minimo[campo] ?? '—'}</td>
        {recomendado && <td>{recomendado[campo] ?? '—'}</td>}
      </tr>)}
    </tbody>
  </table>;
}

function RequisitosDeSistema({ plataformas }: { plataformas: readonly RequisitosDaPlataforma[] }) {
  const [sistema, definirSistema] = useState(plataformas[0].plataforma);
  const id = useId();
  const requisitos = plataformas.find(({ plataforma }) => plataforma === sistema) ?? plataformas[0];
  return <section className="requisitos-na-visao-geral cartao-da-visao-geral" aria-labelledby="titulo-requisitos-de-sistema">
    <header>
      <div><h2 id="titulo-requisitos-de-sistema">Requisitos de sistema</h2>
        <p>Steam{plataformas.length === 1 && ` · ${requisitos.plataforma}`}</p>
      </div>
      {plataformas.length > 1 && <div className="campo sistema-da-visao-geral">
        <label htmlFor={id}>Sistema</label>
        <select id={id} value={requisitos.plataforma} onChange={(evento) => definirSistema(evento.currentTarget.value)}>
          {plataformas.map(({ plataforma }) => <option key={plataforma} value={plataforma}>{plataforma}</option>)}
        </select>
      </div>}
    </header>
    <TabelaDeRequisitos minimo={requisitos.minimo} recomendado={requisitos.recomendado} />
    {requisitos.nota && <p className="nota-requisitos-de-sistema">{requisitos.nota}</p>}
    {requisitos.expansao && <DetalhesDaFicha titulo={requisitos.expansao.titulo}>
      <TabelaDeRequisitos minimo={requisitos.expansao.minimo} />
    </DetalhesDaFicha>}
  </section>;
}

export function VisaoGeralDaFicha({ jogo, tituloRef, imagens, contexto, abas, descricao = [], capturas = [], informacoes = [],
  fontes = [], historico, platina, acaoDaPlatina, retomada, semGuia }: Propriedades) {
  const temSobreOJogo = descricao.length > 0 || capturas.length > 0;
  const appSteam = jogo.id_aplicativo_steam;
  const plataformasDosRequisitos = appSteam === null ? undefined : requisitosDeSistema.get(appSteam);
  const temColunaDeInformacoes = Boolean(platina || informacoes.length || plataformasDosRequisitos?.length);
  const fonteDosRequisitos = `https://store.steampowered.com/app/${appSteam}/`;
  const fontesDaFicha = plataformasDosRequisitos && !fontes.some(({ endereco }) => endereco.startsWith(fonteDosRequisitos))
    ? [...fontes, { titulo: 'Steam · Requisitos de sistema', endereco: fonteDosRequisitos }] : fontes;
  const informacoesOrdenadas = [...informacoes].sort((a, b) => (prioridadesDasInformacoes.get(a.titulo) ?? 4)
    - (prioridadesDasInformacoes.get(b.titulo) ?? 4));
  return <div className="visao-geral-da-ficha">
    <DestaqueDoJogo jogo={jogo} tituloRef={tituloRef} imagens={imagens} contexto={contexto} classe="destaque-visao-geral">
      {retomada ? <>
        <LinkDeRetomada rotulo="Retomar roteiro" href={retomada.href} />
        {retomada.etapa && <p className="etapa-na-visao-geral">Etapa salva · {retomada.etapa}</p>}
      </> : acaoDaPlatina}
    </DestaqueDoJogo>
    {abas && <AbasDaFicha abas={abas} selecionada="geral" />}
    {(temColunaDeInformacoes || temSobreOJogo) && <div className={temColunaDeInformacoes && temSobreOJogo
      ? 'corpo-da-visao-geral corpo-da-visao-geral-em-colunas' : 'corpo-da-visao-geral'}>
      {temColunaDeInformacoes && <div className="coluna-de-informacoes-da-visao-geral">
        {platina && <section className="platina-na-visao-geral cartao-da-visao-geral" aria-labelledby="titulo-platina-visao-geral">
          <h2 id="titulo-platina-visao-geral">Sobre a platina</h2>
          {platina.estimativas && <dl className="metricas-da-visao-geral">
            <div><dt>Dificuldade</dt><dd>{valorDaDificuldade(platina.estimativas.dificuldade)}</dd></div>
            <div><dt>Tempo estimado</dt><dd>{valorDoTempo(platina.estimativas.tempo)}</dd>
              {platina.escopoDoTempo && <dd className="nota-da-metrica">{platina.escopoDoTempo}</dd>}</div>
            {platina.temPerdiveis !== undefined && <div><dt>Perdíveis</dt><dd>{platina.temPerdiveis ? 'Sim' : 'Não'}</dd>
              {platina.notaDosPerdiveis && <dd className="nota-da-metrica">{platina.notaDosPerdiveis}</dd>}</div>}
          </dl>}
          {platina.descricao?.map((texto) => <p key={texto}>{texto}</p>)}
          {platina.progresso && <div className="progresso-na-visao-geral">
            <header><h3>Meu progresso</h3><span>{platina.plataforma ? `${platina.plataforma} · Jogo base` : 'Jogo base'}</span></header>
            <p role="status"><strong>{platina.progresso.marcados} de {platina.progresso.total}</strong> {platina.unidade}</p>
            <progress max={platina.progresso.total} value={platina.progresso.marcados}
              aria-label={platina.plataforma ? `Progresso do jogo base em ${platina.plataforma}` : 'Progresso do jogo base'} />
          </div>}
          {platina.integracao}
          {platina.conquistasPorPlataforma && <DetalhesDaFicha titulo="Conquistas por plataforma">{platina.conquistasPorPlataforma}</DetalhesDaFicha>}
          {platina.expansoes && <DetalhesDaFicha titulo="Expansões">{platina.expansoes}</DetalhesDaFicha>}
          {retomada && acaoDaPlatina && <DetalhesDaFicha titulo="Opções da platina">{acaoDaPlatina}</DetalhesDaFicha>}
        </section>}
        {informacoes.length > 0 && <section className="informacoes-na-visao-geral cartao-da-visao-geral" aria-labelledby="titulo-informacoes-visao-geral">
          <h2 id="titulo-informacoes-visao-geral">Informações do jogo</h2>
          <InformacoesDoJogo informacoes={informacoesOrdenadas} />
        </section>}
        {plataformasDosRequisitos && plataformasDosRequisitos.length > 0 &&
          <RequisitosDeSistema key={appSteam} plataformas={plataformasDosRequisitos} />}
      </div>}
      {temSobreOJogo && <div className="jogo-na-visao-geral">
        {capturas.length > 0 && <section className="galeria-visao-jogo" aria-labelledby="titulo-capturas-visao-geral">
          <h2 id="titulo-capturas-visao-geral">Capturas do jogo</h2>
          <GaleriaDoJogo capturas={capturas} />
        </section>}
        {descricao.length > 0 && <section className="sobre-o-jogo-na-visao-geral cartao-da-visao-geral" aria-labelledby="titulo-jogo-visao-geral">
          <h2 id="titulo-jogo-visao-geral">Sobre o jogo</h2>
          {descricao.map((texto, indice) => <p key={indice}>{texto}</p>)}
        </section>}
      </div>}
    </div>}
    {semGuia && <p className="guia-ausente-na-visao-geral">Guia ainda indisponível.</p>}
    {historico && <DetalhesDaFicha titulo="Histórico de atualizações">{historico}</DetalhesDaFicha>}
    {fontesDaFicha.length > 0 && <DetalhesDaFicha titulo="Fontes">
      <ul className="fontes-da-visao-geral">
        {fontesDaFicha.map(({ titulo, endereco }) => <li key={`${titulo}-${endereco}`}><ConsultaExterna publica endereco={endereco}>
          {titulo}
        </ConsultaExterna></li>)}
      </ul>
    </DetalhesDaFicha>}
  </div>;
}
