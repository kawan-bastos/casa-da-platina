import { arteDoCuphead, idSteamDoCuphead } from './guia-do-cuphead';
import { useEffect, useRef, useState, useSyncExternalStore, type Ref, type RefObject } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { normalizarTextoDeBusca } from './busca';
import { buscarNoCatalogoIncluido, combinarComOIncluido, jogosNaColecaoEditorial } from './catalogo-incluido';
import { usarCatalogoDeGuiasOnline, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { jogosLocaisReais } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaColecaoDoCatalogo, caminhoDaFichaOficial, caminhoDoCatalogo, caminhoDoJogo, type ColecaoDoCatalogo } from './destinos-do-inicio';
import { plataformasDoFiltro, validarPlataformaDoCatalogo } from './filtros-de-navegacao';
import { caminhoDoPiloto, guiaPublicado } from './guia-publicado';
import { arteDoSilentHill, idSteamDoSilentHill } from './guia-do-silent-hill';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { classeDaCapa, Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { caminhoDoJogoOnline, dadosDoPiloto, mensagemDaConsulta, pacoteDaEdicao, plataformasDoJogo, useImagemDoJogoOnline,
  temConquistasSteam, type DadosDoJogoOnline, type JogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import type { Pacote } from './pacotes';
import type { QualidadeDasCapas } from './preferencias-de-desempenho';
import { useRolagemDaFileira } from './rolagem-do-catalogo';
import './catalogo-online.css';

type Consulta<Dados> =
  | { tipo: 'carregando' }
  | { tipo: 'erro'; erro: unknown }
  | { tipo: 'pronto'; dados: Dados };

type PropriedadesDaBusca = {
  campo: RefObject<HTMLInputElement | null>;
  texto: string;
  aoEditar: (texto: string) => void;
  termoAplicado: string;
  plataforma: number | null;
  aoBuscar: (texto: string, plataforma: number | null) => void;
  lista: ReturnType<typeof usePaginaDoCatalogo>;
  pacotes: Pacote[];
  colecao?: ColecaoDoCatalogo;
  rolagemAutomatica: boolean;
  qualidadeDasCapas: QualidadeDasCapas;
};

const secoesDoCatalogo = [
  { colecao: 'novos', titulo: 'Jogos novos' },
  { colecao: 'atualizados', titulo: 'Recém-atualizados' },
  { colecao: 'remakes', titulo: 'Remakes' },
  { colecao: 'descobrir', titulo: 'Jogos para descobrir' },
] as const;

function ImagemDoCartao({ jogo, variante }: { jogo: DadosDoJogoOnline; variante: QualidadeDasCapas }) {
  const arte = useImagemDoJogoOnline({ identificador: jogo.id_arte, panoramica: true, variante,
    incluida: temConquistasSteam(jogo) ? imagensIncluidasDoWitcher.destaque
      : jogo.id_aplicativo_steam === idSteamDoSilentHill ? arteDoSilentHill : jogo.id_aplicativo_steam === idSteamDoCuphead ? arteDoCuphead : undefined });
  const capa = useImagemDoJogoOnline({ identificador: !jogo.id_arte || arte.url === null ? jogo.id_capa : null, variante });
  const imagem = arte.url ? arte : capa;

  return (
    <span className="imagem-cartao-catalogo" aria-hidden="true">
      {imagem.url ? (
        <img className={arte.url ? undefined : 'capa-vertical-catalogo'} src={imagem.url} alt="" loading="lazy"
          decoding="async" onError={imagem.indicarFalha} />
      ) : <Icone nome="imagem" />}
    </span>
  );
}

function caminhoDoCartao(caminho: string, colecao?: ColecaoDoCatalogo) {
  return colecao ? `${caminho}?origem=colecao-${colecao}` : caminho;
}

function ListaDoCatalogo({ jogos, oficiais = [], colecao, fileira, referencia, qualidadeDasCapas }: {
  jogos: JogoOnline[];
  oficiais?: EntradaDeGuiaOnline[];
  colecao?: ColecaoDoCatalogo;
  fileira?: Ref<HTMLDivElement>;
  referencia?: Ref<HTMLUListElement>;
  qualidadeDasCapas: QualidadeDasCapas;
}) {
  if (!jogos.length && !oficiais.length) return null;

  const lista = (
    <ul ref={referencia} className={`lista-de-cartoes-catalogo ${fileira ? 'linha-de-cartoes-catalogo' : 'grade-do-catalogo'}`}>
      {jogos.map((jogo) => (
        <li key={jogo.identificador}>
          <a className="cartao-da-descoberta" href={caminhoDoCartao(caminhoDoJogoOnline(jogo), colecao)}>
            <ImagemDoCartao jogo={jogo} variante={qualidadeDasCapas} />
            <span>{jogo.titulo}</span>
          </a>
        </li>
      ))}
      {oficiais.map(({ id, titulo, ficha }) => <li key={`oficial-${id}`}>
        <a className="cartao-da-descoberta" href={caminhoDaFichaOficial(id, undefined, colecao ? `colecao-${colecao}` : 'colecao-todos')}>
          <span className="imagem-cartao-catalogo" aria-hidden="true">
            {ficha?.imagem ? <img src={ficha.imagem} alt="" loading="lazy" /> : <Icone nome="imagem" />}
          </span>
          <span>{titulo}</span>
        </a>
      </li>)}
    </ul>
  );
  return fileira ? <div ref={fileira} className="janela-da-fileira-catalogo">{lista}</div> : lista;
}

export function CatalogoOnline({ campo, texto, aoEditar, termoAplicado, plataforma, aoBuscar, lista, pacotes, colecao,
  rolagemAutomatica, qualidadeDasCapas }: PropriedadesDaBusca) {
  const resultados = useRef<HTMLUListElement>(null);
  const novoCartao = useRef<number | null>(null);
  const { jogos: jogosOnline, primeiraPagina, carregando, conectado, erro, temMais, tentarNovamente, carregarMais,
    usandoIncluido, consultaOnlineDesativada } = lista;
  const secaoAberta = secoesDoCatalogo.find((secao) => secao.colecao === colecao);
  const mostrarTodos = colecao === 'todos' || (!colecao && Boolean(termoAplicado || plataforma));
  const mostrarDescoberta = !colecao && !mostrarTodos;
  const mostrarDisponiveisNoDispositivo = mostrarTodos || (mostrarDescoberta && (!conectado || erro != null));
  const catalogoOficial = usarCatalogoDeGuiasOnline();
  const termoNormalizado = normalizarTextoDeBusca(termoAplicado);
  const oficiais = catalogoOficial.filter(({ titulo, ficha }) => ficha?.formato === 1
    && normalizarTextoDeBusca(titulo).includes(termoNormalizado)
    && (!plataforma || ficha.plataformasIgdb?.includes(plataforma)));
  const idsOficiais = new Set(oficiais.map(({ ficha }) => ficha?.idIgdb));
  const jogos = combinarComOIncluido(jogosOnline, buscarNoCatalogoIncluido(termoAplicado, plataforma))
    .filter(({ identificador }) => !idsOficiais.has(identificador));
  const jogosParaDescobrir = combinarComOIncluido(primeiraPagina.filter(temConquistasSteam), jogosNaColecaoEditorial('descobrir'));
  const fileira = useRolagemDaFileira(mostrarDescoberta
    ? jogosParaDescobrir.length + oficiais.filter(({ ficha }) => ficha?.colecao === 'descobrir').length : 0, rolagemAutomatica);
  const filtroLocal = plataformasDoFiltro.find(({ identificador }) => identificador === plataforma)?.nomesLocais;
  const associados = new Set(jogos.map((jogo) => pacoteDaEdicao(jogo, pacotes)?.jogo.identificador));
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const mostrarGuiaLocal = (!plataforma || plataforma === 6) && !jogos.some(temConquistasSteam)
    && normalizarTextoDeBusca(guiaPublicado.jogo.titulo).includes(termoNormalizado);
  const instaladosSemDuplicar = jogosLocaisReais(pacotes).filter((pacote) => (
    normalizarTextoDeBusca(pacote.jogo.titulo).includes(termoNormalizado)
      && (!filtroLocal || pacote.jogo.plataformas.some((nome) => filtroLocal.test(
        normalizarTextoDeBusca(nome).replace(/[^a-z0-9]+/g, ' ').trim(),
      )))
      && !associados.has(pacote.jogo.identificador) && !(mostrarGuiaLocal && pacote === pacoteDoPiloto)
  ));

  useEffect(() => {
    if (carregando || novoCartao.current === null || erro) return;
    const destino = resultados.current?.children.item(novoCartao.current) ?? resultados.current?.lastElementChild;
    destino?.querySelector('a')?.focus();
    novoCartao.current = null;
  }, [jogos, carregando, erro]);

  function verMais() {
    novoCartao.current = jogos.length;
    carregarMais();
  }

  function buscar(termo: string, plataformaEscolhida: number | null) {
    novoCartao.current = null;
    aoBuscar(termo, plataformaEscolhida);
    if (secaoAberta) window.location.hash = caminhoDaColecaoDoCatalogo('todos');
  }

  const estadoDaLista = usandoIncluido && oficiais.length ? null : usandoIncluido
    ? jogos.length ? 'Mostrando os jogos incluídos no aplicativo.' : 'Nenhum jogo incluído corresponde à busca e aos filtros.'
    : !conectado ? 'Sem conexão. Os jogos e conteúdos já disponíveis continuam acessíveis.'
    : carregando ? (jogos.length ? 'Carregando mais jogos…' : 'Carregando jogos…')
    : !erro && !jogos.length && !oficiais.length ? 'Nenhum jogo corresponde à busca e aos filtros.'
    : null;

  return (
    <>
      <form className="formulario-catalogo-online" role="search" aria-label="Buscar no catálogo"
        onSubmit={(evento) => {
          evento.preventDefault();
          buscar(texto, plataforma);
        }}>
        <div className="campo campo-catalogo-online">
          <input ref={campo} type="search" aria-label="Buscar no catálogo" maxLength={120} value={texto}
            onChange={(evento) => {
              const termo = evento.currentTarget.value;
              aoEditar(termo);
              if (!termo && termoAplicado) buscar('', plataforma);
            }} placeholder="Buscar no catálogo…" />
          <button type="submit" aria-label="Buscar jogos"><Icone nome="busca" /></button>
        </div>
        <div className="campo">
          <select aria-label="Plataforma" value={plataforma ?? ''}
            onChange={(evento) => buscar(texto, validarPlataformaDoCatalogo(Number(evento.currentTarget.value)))}>
            <option value="">Plataforma</option>
            {plataformasDoFiltro.map(({ identificador, rotulo }) => <option key={identificador} value={identificador}>{rotulo}</option>)}
          </select>
        </div>
        <div className="campo">
          <select aria-label="Gênero (em breve)" disabled><option>Gênero · em breve</option></select>
        </div>
        <a className="botao botao-secundario todos-os-jogos-catalogo" href={caminhoDaColecaoDoCatalogo('todos')}
          aria-current={colecao === 'todos' ? 'page' : undefined}>Todos os jogos</a>
      </form>

      {!mostrarDescoberta && colecao && (
        <a className="link-da-colecao-catalogo volta-da-colecao-catalogo" href={caminhoDoCatalogo}>
          <Icone nome="chevron" /> Explorar catálogo
        </a>
      )}
      {!secaoAberta && (estadoDaLista || (conectado && erro != null)) && (
        <div className="situacao-catalogo-online">
          {estadoDaLista && <p role="status">{estadoDaLista}</p>}
          {conectado && usandoIncluido && !consultaOnlineDesativada && (
            <button className="botao botao-secundario" type="button" onClick={() => void tentarNovamente()}>
              Consultar catálogo online
            </button>
          )}
          {conectado && erro != null && (
            <div className="mensagem-do-catalogo">
              <p role="alert">{mensagemDaConsulta(erro)}</p>
              <button className="botao botao-secundario" type="button" onClick={() => void tentarNovamente()}>
                Tentar novamente
              </button>
            </div>
          )}
        </div>
      )}

      {(mostrarDescoberta || secaoAberta) && (
        <div className="secoes-do-catalogo">
          {(secaoAberta ? [secaoAberta] : secoesDoCatalogo).map((secao) => {
            const fichas = oficiais.filter(({ ficha }) => ficha?.colecao === secao.colecao);
            const ids = new Set(fichas.map(({ ficha }) => ficha?.idIgdb));
            const jogosDaSecao = (secao.colecao === 'descobrir' ? jogosParaDescobrir : jogosNaColecaoEditorial(secao.colecao))
              .filter(({ identificador }) => !ids.has(identificador));
            return (
            <section key={secao.colecao} className="secao-catalogo-online" aria-labelledby={`catalogo-${secao.colecao}`}>
              <header className="cabecalho-da-colecao-catalogo">
                <h2 id={`catalogo-${secao.colecao}`}>{secao.titulo}</h2>
                {mostrarDescoberta && (
                  <a className="link-da-colecao-catalogo" href={caminhoDaColecaoDoCatalogo(secao.colecao)}
                    aria-label={`Ver todos: ${secao.titulo}`}>Ver todos <Icone nome="avancar" /></a>
                )}
              </header>
              {jogosDaSecao.length || fichas.length ? <ListaDoCatalogo jogos={jogosDaSecao} oficiais={fichas} colecao={secao.colecao}
                qualidadeDasCapas={qualidadeDasCapas} fileira={mostrarDescoberta && secao.colecao === 'descobrir' ? fileira : undefined} />
                : <p className="aviso-da-colecao-catalogo">Nenhum jogo nesta coleção por enquanto.</p>}
            </section>
            );
          })}
          {mostrarDescoberta && (
            <section className="recomp-no-catalogo" aria-labelledby="titulo-jogos-recomp">
              <Icone nome="catalogo" />
              <h2 id="titulo-jogos-recomp">Jogos Recomp</h2>
              <span>Em planejamento</span>
            </section>
          )}
        </div>
      )}

      {mostrarTodos && (
        <section className="secao-catalogo-online" aria-labelledby="titulo-resultados-catalogo">
          <header className="cabecalho-da-colecao-catalogo">
            <h2 id="titulo-resultados-catalogo">{termoAplicado ? 'Resultados da busca' : 'Todos os jogos'}</h2>
            {(plataforma || termoAplicado) && (
              <button className="botao botao-secundario" type="button" onClick={() => {
                aoEditar('');
                buscar('', null);
                campo.current?.focus();
              }}>Limpar filtros</button>
            )}
          </header>
          <ListaDoCatalogo jogos={jogos} oficiais={oficiais} colecao={colecao} referencia={resultados} qualidadeDasCapas={qualidadeDasCapas} />
          {conectado && temMais && erro == null && (
            <button className="botao botao-secundario carregar-mais-catalogo" type="button"
              aria-disabled={carregando} onClick={() => { if (!carregando) verMais(); }}>Carregar mais jogos</button>
          )}
        </section>
      )}

      {mostrarDisponiveisNoDispositivo && (mostrarGuiaLocal || instaladosSemDuplicar.length > 0) && (
        <section className="catalogo-instalado" aria-labelledby="titulo-jogos-instalados">
          <h2 id="titulo-jogos-instalados">Disponíveis neste dispositivo</h2>
          <ul className="lista-de-cartoes-catalogo grade-do-catalogo">
            {mostrarGuiaLocal && (
              <li>
                <a className="cartao-da-descoberta" href={caminhoDoCartao(caminhoDoPiloto, colecao)}>
                  <ImagemDoCartao jogo={dadosDoPiloto} variante={qualidadeDasCapas} />
                  <span>{guiaPublicado.jogo.titulo}</span>
                </a>
              </li>
            )}
            {instaladosSemDuplicar.map(({ jogo }) => (
              <li key={jogo.identificador}>
                <a className="cartao-da-descoberta" href={caminhoDoCartao(caminhoDoJogo(jogo.identificador), colecao)}>
                  <span className={`imagem-cartao-catalogo ${classeDaCapa(jogo.identificador)}`} aria-hidden="true">
                    <Icone nome="imagem" />
                  </span>
                  <span>{jogo.titulo}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

type PropriedadesDaPagina = {
  identificador?: number;
  encontrado?: DadosDoJogoOnline;
  titulo: Ref<HTMLHeadingElement>;
};

export function PaginaDoJogoOnline({ identificador, encontrado, titulo }: PropriedadesDaPagina) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const [consulta, definirConsulta] = useState<Consulta<JogoOnline> | null>(null);
  const [tentativa, definirTentativa] = useState(0);
  const incluido = buscarNoCatalogoIncluido().find((jogo) => jogo.identificador === identificador);
  const jogo = encontrado ?? (consulta?.tipo === 'pronto' ? consulta.dados : incluido);

  useEffect(() => {
    if (encontrado || !conectado || identificador === undefined) return;
    let vigente = true;
    invoke<JogoOnline>('ler_jogo_online', { identificador }).then(
      (dados) => { if (vigente) definirConsulta({ tipo: 'pronto', dados }); },
      (erro: unknown) => { if (vigente) definirConsulta({ tipo: 'erro', erro }); },
    );
    return () => { vigente = false; };
  }, [conectado, encontrado, identificador, tentativa]);

  useEffect(() => {
    if (identificador === undefined || !jogo || !temConquistasSteam(jogo)) return;
    const consulta = new URLSearchParams(window.location.hash.split('?')[1]);
    if (consulta.has('abrir')) consulta.set('conteudo', 'instalado');
    window.location.replace(caminhoDoPiloto + (consulta.size ? '?' + consulta : ''));
  }, [identificador, jogo]);

  if (jogo) return (
    <>
      <DestaqueDoJogo jogo={jogo} classe="destaque-catalogo-online" tituloRef={titulo} contexto={plataformasDoJogo(jogo)} />
      <section className="pagina-jogo-online painel texto-jogo-online" aria-label="Informações do jogo">
        <dl>
          {jogo.edicao && <div><dt>Edição</dt><dd>{jogo.edicao}</dd></div>}
          <div><dt>Plataformas</dt><dd>{plataformasDoJogo(jogo)}</dd></div>
          {jogo.id_aplicativo_steam && <div><dt>Steam no PC</dt><dd>AppID {jogo.id_aplicativo_steam}</dd></div>}
        </dl>
        <p>Guia ainda indisponível.</p>
        <section className="fonte-catalogo-online" aria-labelledby="fontes-jogo-online">
          <h2 id="fontes-jogo-online">Fontes</h2>
          <a href={jogo.slug ? `https://www.igdb.com/games/${encodeURIComponent(jogo.slug)}` : 'https://www.igdb.com/'}
            target="_blank" rel="noopener noreferrer">Dados do jogo na IGDB (abre em outra janela)</a>
        </section>
      </section>
    </>
  );

  return (
    <div className="pagina-jogo-online painel texto-jogo-online">
      <h1 ref={titulo} tabIndex={-1}>Página do jogo</h1>
      {!conectado ? <p role="status">Conecte-se para abrir este jogo do catálogo.</p> : consulta?.tipo === 'erro' ? (
        <>
          <p role="alert">{mensagemDaConsulta(consulta.erro)}</p>
          <button className="botao botao-secundario" type="button" onClick={() => {
            definirConsulta({ tipo: 'carregando' });
            definirTentativa((atual) => atual + 1);
          }}>Tentar novamente</button>
        </>
      ) : <p role="status">Carregando jogo…</p>}
    </div>
  );
}
