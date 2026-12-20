import { useRef, useState, type Ref } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { usarCatalogoDeGuiasOnline } from './catalogo-dos-guias-online';
import { percentualDoProgresso, type EstadoCatalogo } from './dados-do-inicio';
import { caminhoDosGuias } from './destinos-do-inicio';
import type { PlataformaDaFicha } from './formato-do-guia-oficial';
import { Icone, TrofeuDaCasa } from './inicio';
import { CapaDoJogo } from './jogos-do-catalogo';
import { AvatarDoJogador, EditorDoPerfil, ImagemDoPerfil, limiteDeDestaques, usePerfilDoJogador } from './perfil-do-jogador';
import { useEstadoDasJornadas } from './rastreamento-steam';
import { SimboloDaPlataforma } from './simbolo-da-plataforma';
import { useRetomadasDosGuias, type EdicaoNoPerfil } from './usar-retomadas-dos-guias';

type Filtro = 'todos' | 'concluidos' | 'em-progresso';
type Ordenacao = 'recentes' | 'nome' | 'progresso';
type JogoDoPerfil = Pick<EdicaoNoPerfil, 'id' | 'titulo' | 'capa' | 'caminho'> & {
  edicoes: EdicaoNoPerfil[];
  atividadeEm: number;
  percentual: number;
};

const filtros: { valor: Filtro; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'concluidos', rotulo: 'Platinas / 100%' },
  { valor: 'em-progresso', rotulo: 'Em progresso' },
];
const plataformas: Record<PlataformaDaFicha, string> = {
  steam: 'Steam', xbox: 'Xbox', playstation: 'PlayStation',
};
const ordenacaoPorNome = new Intl.Collator('pt-BR', { sensitivity: 'base' });

function concluiu({ conclusao }: EdicaoNoPerfil) {
  return conclusao === 'platina' || conclusao === 'lista-completa';
}

function emProgresso(edicao: EdicaoNoPerfil) {
  return edicao.emAndamento && !concluiu(edicao);
}

function percentualDaEdicao({ meta, conclusao, plataforma, progressoManual }: EdicaoNoPerfil) {
  if (conclusao === 'platina') return 100;
  if (plataforma && progressoManual && !meta?.marcados) return null;
  return meta ? percentualDoProgresso(meta) : null;
}

function agruparJogos(edicoes: readonly EdicaoNoPerfil[]) {
  const porJogo = new Map<string, JogoDoPerfil>();
  for (const edicao of edicoes) {
    const { id, titulo, capa, caminho, atividadeEm } = edicao;
    const jogo = porJogo.get(id) ?? { id, titulo, capa, caminho, edicoes: [], atividadeEm: 0, percentual: -1 };
    jogo.edicoes.push(edicao);
    jogo.atividadeEm = Math.max(jogo.atividadeEm, atividadeEm);
    jogo.percentual = Math.max(jogo.percentual, percentualDaEdicao(edicao) ?? -1);
    porJogo.set(id, jogo);
  }
  return [...porJogo.values()];
}

function nomeDaEdicao({ plataforma, rotuloDaEdicao }: EdicaoNoPerfil) {
  if (!plataforma) return 'Guia local';
  const nome = plataformas[plataforma];
  if (!rotuloDaEdicao) return nome;
  if (normalizarTextoDeBusca(rotuloDaEdicao).includes(normalizarTextoDeBusca(nome))) return rotuloDaEdicao;
  return `${nome} · ${rotuloDaEdicao}`;
}

function rotuloDeConclusao({ conclusao }: EdicaoNoPerfil) {
  if (conclusao === 'platina') return 'Platina';
  if (conclusao === 'jogo-base') return 'Jogo base concluído';
  return '100%';
}

function ProgressoDaEdicao({ edicao, retomadaPrincipal }: { edicao: EdicaoNoPerfil; retomadaPrincipal: boolean }) {
  const { plataforma, meta, conclusao, unidade, caminho, destino, etapa, progressoManual } = edicao;
  const percentual = percentualDaEdicao(edicao);
  const rotulo = nomeDaEdicao(edicao);
  let leitura = 'Aguardando dados da Steam';
  if (conclusao === 'platina') leitura = 'Troféu de platina';
  else if (percentual !== null && meta) {
    leitura = `${meta.marcados} de ${meta.total} ${unidade}${plataforma === 'playstation' ? ' do jogo base' : ''}`;
  } else if (progressoManual) leitura = `Sem ${unidade} registrados no app`;
  return <li className="edicao-no-perfil" data-concluida={concluiu(edicao) || undefined}>
    <div className="dados-da-edicao-no-perfil">
      <div className="leitura-da-edicao-no-perfil">
        <span className="plataforma-no-perfil">{plataforma && <SimboloDaPlataforma plataforma={plataforma} />}{rotulo}</span>
        <span>{leitura}</span>
        {percentual !== null && <strong>{conclusao ? rotuloDeConclusao(edicao) : `${percentual}%`}</strong>}
      </div>
      {percentual !== null && <progress max={100} value={percentual} aria-label={`Progresso de ${edicao.titulo} em ${rotulo}`} />}
      <p className="capitulo-salvo-no-perfil">{etapa
        ? <>Última etapa salva · <strong>{etapa.titulo}</strong></>
        : edicao.temEtapaSalva ? 'O nome da etapa salva está indisponível neste guia.' : 'Nenhuma etapa salva'}</p>
    </div>
    {etapa && <a className={`botao ${retomadaPrincipal ? 'botao-principal' : 'botao-secundario'} retomar-edicao-no-perfil`}
      href={caminho(destino, 'perfil')} aria-label={`Retomar roteiro de ${edicao.titulo} em ${rotulo}: ${etapa.titulo}`}>
      Retomar roteiro <Icone nome="avancar" />
    </a>}
  </li>;
}

export function PaginaDoPerfil({ catalogo, titulo, aoRecarregarCatalogo }: {
  catalogo: EstadoCatalogo; titulo: Ref<HTMLHeadingElement>; aoRecarregarCatalogo: () => void;
}) {
  const { perfil } = usePerfilDoJogador();
  const catalogoOficial = usarCatalogoDeGuiasOnline();
  const { estado, edicoes, recarregar } = useRetomadasDosGuias(catalogo, catalogoOficial);
  const jornadas = useEstadoDasJornadas();
  const tituloDosJogos = useRef<HTMLHeadingElement>(null);
  const [editando, definirEditando] = useState(false);
  const [filtro, definirFiltro] = useState<Filtro>('todos');
  const [plataforma, definirPlataforma] = useState<PlataformaDaFicha | ''>('');
  const [ordem, definirOrdem] = useState<Ordenacao>('recentes');
  const [busca, definirBusca] = useState('');

  const carregando = !estado || catalogo.estado === 'carregando' || jornadas.carregando;
  const edicoesDoPerfil = edicoes.filter(({ temAtividade }) => temAtividade);
  const plataformasDoPerfil = (Object.keys(plataformas) as PlataformaDaFicha[])
    .filter((id) => edicoesDoPerfil.some((edicao) => edicao.plataforma === id));
  const plataformaAplicada = plataforma && plataformasDoPerfil.includes(plataforma) ? plataforma : '';
  const jogos = agruparJogos(edicoesDoPerfil);
  const concluidas = edicoesDoPerfil.filter(concluiu).sort((a, b) => b.atividadeEm - a.atividadeEm || ordenacaoPorNome.compare(a.titulo, b.titulo));
  const andamento = jogos.filter(({ edicoes: edicoesDoJogo }) => edicoesDoJogo.some(emProgresso)).length;
  const destaques = (perfil.destaques
    ? perfil.destaques.flatMap((chave) => concluidas.filter((edicao) => edicao.chave === chave))
    : concluidas).slice(0, limiteDeDestaques);
  const termo = normalizarTextoDeBusca(busca);
  const resultados = agruparJogos(edicoesDoPerfil.filter((edicao) =>
    (!plataformaAplicada || edicao.plataforma === plataformaAplicada)
    && (filtro === 'todos' || (filtro === 'concluidos' ? concluiu(edicao) : emProgresso(edicao)))
    && normalizarTextoDeBusca(edicao.titulo).includes(termo),
  )).sort((a, b) => (ordem === 'recentes' ? b.atividadeEm - a.atividadeEm
    : ordem === 'progresso' ? b.percentual - a.percentual : 0) || ordenacaoPorNome.compare(a.titulo, b.titulo));
  const contadores = [jogos.length, concluidas.length, andamento];

  function abrirFiltro(valor: Filtro) {
    definirFiltro(valor);
    definirBusca('');
    definirPlataforma('');
    tituloDosJogos.current?.focus();
  }

  return (
    <div className="pagina-meu-perfil">
      <header className="cabecalho-meu-perfil">
        <ImagemDoPerfil dados={perfil.fundo} tipo="fundo" classe="capa-meu-perfil" />
        <div className="identidade-meu-perfil">
          <AvatarDoJogador foto={perfil.foto} />
          <div>
            <p>Meu perfil</p>
            <h1 ref={titulo} tabIndex={-1}>{perfil.nome}</h1>
            {plataformasDoPerfil.length > 0 && <span>{plataformasDoPerfil.map((id) => plataformas[id]).join(' · ')}</span>}
          </div>
        </div>
        <button type="button" className="botao botao-secundario" aria-haspopup="dialog" onClick={() => definirEditando(true)}>
          Editar perfil
        </button>
        <div className="resumo-meu-perfil" role="group" aria-label="Resumo dos jogos">
          {filtros.map(({ valor, rotulo }, indice) => (
            <button type="button" key={valor} onClick={() => abrirFiltro(valor)}>
              <strong>{carregando || estado?.tipo === 'erro' ? '—' : contadores[indice]}</strong>
              <span>{valor === 'todos' ? 'Jogos' : rotulo}</span>
            </button>
          ))}
        </div>
      </header>

      {catalogo.estado === 'erro' && <div className="aviso aviso-erro">
        <p role="alert">{catalogo.mensagem}</p>
        <button className="botao botao-secundario" type="button" onClick={aoRecarregarCatalogo}>Recarregar pacotes</button>
      </div>}
      {jornadas.erro && <p className="aviso aviso-erro" role="alert">{jornadas.erro}</p>}

      {destaques.length > 0 && <section aria-labelledby="titulo-destaques-do-perfil">
        <h2 id="titulo-destaques-do-perfil"><Icone nome="trofeu" /> Platinas em destaque</h2>
        <ul className="vitrine-meu-perfil">
          {destaques.map((edicao) => <li key={edicao.chave}>
            <a href={edicao.caminho(undefined, 'perfil')}>
              <CapaDoJogo classe="arte-destaque-do-perfil" incluida={edicao.arte ?? edicao.capa} />
              <span className="texto-destaque-do-perfil">
                <strong>{edicao.titulo}</strong>
                <span><Icone nome="trofeu" /> {nomeDaEdicao(edicao)} · {rotuloDeConclusao(edicao)}</span>
              </span>
            </a>
          </li>)}
        </ul>
      </section>}

      <section aria-labelledby="titulo-jogos-do-perfil">
        <h2 id="titulo-jogos-do-perfil" tabIndex={-1} ref={tituloDosJogos}>Meus jogos</h2>
        {carregando ? <p className="painel" role="status">Carregando progresso local…</p>
          : estado?.tipo === 'erro' ? <div className="painel">
            <p role="alert">{estado.mensagem}</p>
            <button type="button" className="botao botao-secundario" onClick={() => { tituloDosJogos.current?.focus(); recarregar(); }}>
              Tentar novamente
            </button>
          </div> : jogos.length === 0 ? <div className="painel vazio-meu-perfil">
            <p>Inicie uma platina ou salve uma etapa do roteiro para reunir seus jogos aqui.</p>
            <a className="botao botao-secundario" href={caminhoDosGuias}>Explorar guias <Icone nome="avancar" /></a>
          </div> : <>
            <div className="filtros-meu-perfil" role="group" aria-label="Situação dos jogos">
              {filtros.map(({ valor, rotulo }) => <button type="button" key={valor}
                aria-pressed={filtro === valor} onClick={() => definirFiltro(valor)}>{rotulo}</button>)}
            </div>
            <div className="ferramentas-meu-perfil">
              <label className="busca-meu-perfil">
                <Icone nome="busca" />
                <input type="search" aria-label="Buscar jogo" placeholder="Buscar jogo" value={busca}
                  onChange={({ currentTarget }) => definirBusca(currentTarget.value)} />
              </label>
              <select aria-label="Plataforma" value={plataformaAplicada}
                onChange={({ currentTarget }) => definirPlataforma(currentTarget.value as PlataformaDaFicha | '')}>
                <option value="">Todas as plataformas</option>
                {plataformasDoPerfil.map((id) => <option key={id} value={id}>{plataformas[id]}</option>)}
              </select>
              <select aria-label="Ordenação" value={ordem} onChange={({ currentTarget }) => definirOrdem(currentTarget.value as Ordenacao)}>
                <option value="recentes">Recentes</option>
                <option value="nome">Nome (A–Z)</option>
                <option value="progresso">Maior progresso</option>
              </select>
            </div>
            <p className="contagem-meu-perfil" role="status">{resultados.length
              ? `${resultados.length} ${resultados.length === 1 ? 'jogo' : 'jogos'}` : 'Nenhum jogo encontrado.'}</p>
            {resultados.length > 0 && <ul className="jogos-meu-perfil">
              {resultados.map((jogo) => {
                const retomadaUnica = jogo.edicoes.filter(({ etapa }) => etapa).length === 1;
                const temEdicaoConcluida = jogo.edicoes.some(concluiu);
                return <li key={jogo.id}>
                  <h3>
                    <a className="ficha-jogo-no-perfil" href={jogo.caminho(undefined, 'perfil')} aria-label={`Abrir ficha de ${jogo.titulo}`}>
                      <span className="capa-jogo-no-perfil" aria-hidden="true" data-concluida={temEdicaoConcluida || undefined}>
                        <Icone nome="catalogo" />
                        <CapaDoJogo incluida={jogo.capa} />
                        {temEdicaoConcluida && <span className="trofeu-sobre-capa-no-perfil"><TrofeuDaCasa /></span>}
                      </span>
                      {jogo.titulo}
                    </a>
                  </h3>
                  <ul>{jogo.edicoes.map((edicao) => <ProgressoDaEdicao key={edicao.chave} edicao={edicao}
                    retomadaPrincipal={retomadaUnica} />)}</ul>
                </li>;
              })}
            </ul>}
          </>}
      </section>
      {editando && <EditorDoPerfil opcoesDeDestaque={concluidas.map((edicao) => ({
        chave: edicao.chave, titulo: edicao.titulo, rotulo: nomeDaEdicao(edicao),
      }))} aoFechar={() => definirEditando(false)} />}
    </div>
  );
}
