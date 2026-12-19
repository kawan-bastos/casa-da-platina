import { arteDoCuphead, idSteamDoCuphead } from './guia-do-cuphead';
import type { RefObject } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { buscarNoCatalogoIncluido, jogosNaColecaoEditorial } from './catalogo-incluido';
import { usarCatalogoDeGuiasOnline, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { jogosLocaisReais } from './dados-do-inicio';
import { caminhoDaColecaoDoCatalogo, caminhoDaFichaOficial, caminhoDoCatalogo, caminhoDoJogo, caminhoDosPacotesLocais,
  type ColecaoDoCatalogo } from './destinos-do-inicio';
import { plataformasDoFiltro, validarPlataformaDoCatalogo } from './filtros-de-navegacao';
import { arteDoSilentHill, idSteamDoSilentHill } from './guia-do-silent-hill';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { classeDaCapa, Icone } from './inicio';
import { caminhoDoJogoIncluido, pacoteDaEdicao, useImagemDoJogo,
  temConquistasSteam, type DadosDoJogo, type JogoDoCatalogo } from './jogos-do-catalogo';
import type { Pacote } from './pacotes';
import './catalogo-online.css';

type PropriedadesDaBusca = {
  campo: RefObject<HTMLInputElement | null>;
  texto: string;
  aoEditar: (texto: string) => void;
  termoAplicado: string;
  plataforma: number | null;
  aoBuscar: (texto: string, plataforma: number | null) => void;
  pacotes: Pacote[];
  colecao?: ColecaoDoCatalogo;
};

const secoesDoCatalogo = [
  { colecao: 'novos', titulo: 'Jogos novos' },
  { colecao: 'atualizados', titulo: 'Recém-atualizados' },
  { colecao: 'remakes', titulo: 'Remakes' },
  { colecao: 'descobrir', titulo: 'Jogos para descobrir' },
] as const;

function ImagemDoCartao({ jogo }: { jogo: DadosDoJogo }) {
  const imagem = useImagemDoJogo(temConquistasSteam(jogo) ? imagensIncluidasDoWitcher.destaque
    : jogo.id_aplicativo_steam === idSteamDoSilentHill ? arteDoSilentHill
      : jogo.id_aplicativo_steam === idSteamDoCuphead ? arteDoCuphead : undefined);

  return (
    <span className="imagem-cartao-catalogo" aria-hidden="true">
      {imagem.url ? (
        <img src={imagem.url} alt="" loading="lazy"
          decoding="async" onError={imagem.indicarFalha} />
      ) : <Icone nome="imagem" />}
    </span>
  );
}

function caminhoDoCartao(caminho: string, colecao?: ColecaoDoCatalogo) {
  return colecao ? `${caminho}?origem=colecao-${colecao}` : caminho;
}

function ListaDoCatalogo({ jogos, oficiais = [], colecao, fileira = false }: {
  jogos: JogoDoCatalogo[];
  oficiais?: EntradaDeGuiaOnline[];
  colecao?: ColecaoDoCatalogo;
  fileira?: boolean;
}) {
  if (!jogos.length && !oficiais.length) return null;

  const lista = (
    <ul className={`lista-de-cartoes-catalogo ${fileira ? 'linha-de-cartoes-catalogo' : 'grade-do-catalogo'}`}>
      {jogos.map((jogo) => (
        <li key={jogo.identificador}>
          <a className="cartao-da-descoberta" href={caminhoDoCartao(caminhoDoJogoIncluido(jogo), colecao)}>
            <ImagemDoCartao jogo={jogo} />
            <span>{jogo.titulo}</span>
          </a>
        </li>
      ))}
      {oficiais.map(({ id, titulo, ficha }) => (
        <li key={`oficial-${id}`}>
          <a className="cartao-da-descoberta" href={caminhoDaFichaOficial(id, undefined, colecao ? `colecao-${colecao}` : 'colecao-todos')}>
            <span className="imagem-cartao-catalogo" aria-hidden="true">
              {ficha?.arte ? <img src={ficha.arte} alt="" loading="lazy" /> : <Icone nome="imagem" />}
            </span>
            <span>{titulo}</span>
          </a>
        </li>
      ))}
    </ul>
  );
  return fileira ? <div className="janela-da-fileira-catalogo">{lista}</div> : lista;
}

export function CatalogoDeJogos({ campo, texto, aoEditar, termoAplicado, plataforma, aoBuscar, pacotes, colecao }: PropriedadesDaBusca) {
  const secaoAberta = secoesDoCatalogo.find((secao) => secao.colecao === colecao);
  const mostrarTodos = colecao === 'todos' || (!colecao && Boolean(termoAplicado || plataforma));
  const mostrarDescoberta = !colecao && !mostrarTodos;
  const mostrarDisponiveisNoDispositivo = mostrarTodos || mostrarDescoberta;
  const catalogoOficial = usarCatalogoDeGuiasOnline();
  const termoNormalizado = normalizarTextoDeBusca(termoAplicado);
  const filtroLocal = plataformasDoFiltro.find(({ identificador }) => identificador === plataforma)?.nomesLocais;
  const correspondeAPlataforma = (plataformas: string[]) => !filtroLocal || plataformas.some((nome) => filtroLocal.test(
    normalizarTextoDeBusca(nome).replace(/[^a-z0-9]+/g, ' ').trim(),
  ));
  const familiasDasPlataformas: Readonly<Record<number, string>> = { 6: 'steam', 48: 'playstation', 167: 'playstation', 169: 'xbox' };
  const familia = plataforma === null ? undefined : familiasDasPlataformas[plataforma];
  const oficiais = catalogoOficial.filter(({ titulo, ficha, plataformas }) => ficha?.formato === 1
    && normalizarTextoDeBusca(titulo).includes(termoNormalizado)
    && (correspondeAPlataforma(plataformas) || plataformas.some((nome) => normalizarTextoDeBusca(nome) === familia)));
  const jogos = buscarNoCatalogoIncluido(termoAplicado, plataforma);
  const associados = new Set(jogos.map((jogo) => pacoteDaEdicao(jogo, pacotes)?.jogo.identificador));
  const instaladosSemDuplicar = jogosLocaisReais(pacotes).filter((pacote) => (
    normalizarTextoDeBusca(pacote.jogo.titulo).includes(termoNormalizado)
      && correspondeAPlataforma(pacote.jogo.plataformas)
      && !associados.has(pacote.jogo.identificador)
  ));

  function buscar(termo: string, plataformaEscolhida: number | null) {
    aoBuscar(termo, plataformaEscolhida);
    if (secaoAberta) window.location.hash = caminhoDaColecaoDoCatalogo('todos');
  }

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
      {mostrarTodos && !jogos.length && !oficiais.length && !instaladosSemDuplicar.length && (
        <p className="situacao-catalogo-online" role="status">Nenhum jogo corresponde à busca e aos filtros.</p>
      )}

      {(mostrarDescoberta || secaoAberta) && (
        <div className="secoes-do-catalogo">
          {(secaoAberta ? [secaoAberta] : secoesDoCatalogo).map((secao) => {
            const fichas = oficiais.filter(({ ficha }) => ficha?.colecao === secao.colecao);
            const jogosDaSecao = jogosNaColecaoEditorial(secao.colecao);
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
                fileira={mostrarDescoberta && secao.colecao === 'descobrir'} />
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
            {colecao === 'todos' && (
              <a className="link-da-colecao-catalogo" href={caminhoDosPacotesLocais}>Pacotes locais <Icone nome="avancar" /></a>
            )}
          </header>
          <ListaDoCatalogo jogos={jogos} oficiais={oficiais} colecao={colecao} />
        </section>
      )}

      {mostrarDisponiveisNoDispositivo && instaladosSemDuplicar.length > 0 && (
        <section className="catalogo-instalado" aria-labelledby="titulo-jogos-instalados">
          <h2 id="titulo-jogos-instalados">Disponíveis neste dispositivo</h2>
          <ul className="lista-de-cartoes-catalogo grade-do-catalogo">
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
