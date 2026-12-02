import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref, type RefObject } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { normalizarTextoDeBusca } from './busca';
import { caminhoDasConquistasSteam, idTituloConquistasSteam } from './conquistas-steam';
import { caminhoDaFicha, caminhoDoJogo, caminhoDosGuias } from './destinos-do-inicio';
import { caminhoDoPiloto, guiaPublicado } from './guia-publicado';
import { Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, caminhoDoJogoOnline, dadosDoPiloto, mensagemDaConsulta, pacoteDaEdicao, plataformasDoJogo,
  temConquistasSteam, type DadosDoJogoOnline, type JogoOnline, type usePaginaDoCatalogo } from './jogos-do-catalogo';
import type { Pacote } from './pacotes';
import './catalogo-online.css';

type Consulta<Dados> =
  | { tipo: 'carregando' }
  | { tipo: 'erro'; erro: unknown }
  | { tipo: 'pronto'; dados: Dados };

const plataformasDoFiltro = [
  { identificador: 6, rotulo: 'PC (Windows)', nomesLocais: /^(?:pc(?: microsoft)?(?: windows)?|windows)$/ },
  { identificador: 167, rotulo: 'PlayStation 5', nomesLocais: /^(?:ps5|playstation 5)$/ },
  { identificador: 48, rotulo: 'PlayStation 4', nomesLocais: /^(?:ps4|playstation 4)$/ },
  { identificador: 169, rotulo: 'Xbox Series X|S', nomesLocais: /^xbox series(?: x(?: s)?| s)?$/ },
  { identificador: 130, rotulo: 'Nintendo Switch', nomesLocais: /^(?:nintendo )?switch$/ },
];

type PropriedadesDaBusca = {
  campo: RefObject<HTMLInputElement | null>;
  texto: string;
  aoEditar: (texto: string) => void;
  termoAplicado: string;
  plataforma: number | null;
  aoBuscar: (texto: string, plataforma: number | null) => void;
  lista: ReturnType<typeof usePaginaDoCatalogo>;
  pacotes: Pacote[];
};

export function CatalogoOnline({ campo, texto, aoEditar, termoAplicado, plataforma, aoBuscar, lista, pacotes }: PropriedadesDaBusca) {
  const resultados = useRef<HTMLUListElement>(null);
  const novoCartao = useRef<number | null>(null);
  const { jogos, carregando, conectado, erro, temMais, tentarNovamente, carregarMais } = lista;
  const termoNormalizado = normalizarTextoDeBusca(termoAplicado);
  const filtroLocal = plataformasDoFiltro.find(({ identificador }) => identificador === plataforma)?.nomesLocais;
  const associados = new Set(jogos.map((jogo) => pacoteDaEdicao(jogo, pacotes)?.jogo.identificador));
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const mostrarGuiaLocal = (!plataforma || plataforma === 6) && !jogos.some(temConquistasSteam)
    && normalizarTextoDeBusca(guiaPublicado.jogo.titulo).includes(termoNormalizado);
  const instaladosSemDuplicar = pacotes.filter((pacote) => (
    normalizarTextoDeBusca(pacote.jogo.titulo).includes(termoNormalizado)
      && (!filtroLocal || pacote.jogo.plataformas.some((nome) => filtroLocal.test(
        normalizarTextoDeBusca(nome).replace(/[^a-z0-9]+/g, ' ').trim(),
      )))
      && !associados.has(pacote.jogo.identificador) && !(mostrarGuiaLocal && pacote === pacoteDoPiloto)
  ));

  useEffect(() => {
    function focarBusca(evento: KeyboardEvent) {
      if (evento.ctrlKey && !evento.altKey && !evento.shiftKey && evento.key.toLowerCase() === 'k') {
        evento.preventDefault();
        campo.current?.focus();
      }
    }
    window.addEventListener('keydown', focarBusca);
    return () => { window.removeEventListener('keydown', focarBusca); };
  }, [campo]);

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

  return (
    <>
      <form className="formulario-catalogo-online" role="search" aria-label="Buscar no catálogo"
        onSubmit={(evento) => {
          evento.preventDefault();
          novoCartao.current = null;
          aoBuscar(texto, plataforma);
        }}>
        <label className="campo">
          Título do jogo
          <span className="campo-catalogo-online">
            <Icone nome="busca" />
            <input ref={campo} type="search" maxLength={120} value={texto}
              onChange={(evento) => {
                const termo = evento.currentTarget.value;
                aoEditar(termo);
                if (!termo && termoAplicado) {
                  novoCartao.current = null;
                  aoBuscar('', plataforma);
                }
              }} placeholder="Digite o nome de um jogo" />
            <kbd aria-hidden="true">Ctrl + K</kbd>
          </span>
        </label>
        <label className="campo">
          Plataforma
          <select value={plataforma ?? ''} onChange={(evento) => {
            novoCartao.current = null;
            aoBuscar(termoAplicado, Number(evento.currentTarget.value) || null);
          }}>
            <option value="">Todas as plataformas</option>
            {plataformasDoFiltro.map(({ identificador, rotulo }) => <option key={identificador} value={identificador}>{rotulo}</option>)}
          </select>
        </label>
        <button className="botao botao-principal" type="submit">Buscar</button>
      </form>

      <section className="secao-catalogo-online" aria-labelledby="titulo-resultados-catalogo">
        <h2 id="titulo-resultados-catalogo">{termoAplicado ? 'Resultados da busca' : 'Jogos para explorar'}</h2>
        <p className="situacao-catalogo-online" role="status">
          {!conectado ? 'Sem conexão. Os conteúdos e o progresso salvos continuam disponíveis.'
            : carregando ? (jogos.length ? 'Carregando mais jogos…' : 'Carregando jogos…')
            : erro ? null
            : jogos.length ? `${jogos.length} ${jogos.length === 1 ? 'jogo exibido' : 'jogos exibidos'}`
              : 'Nenhum jogo encontrado.'}
        </p>
        {conectado && erro != null && (
          <div className="mensagem-do-catalogo">
            <p className="aviso aviso-erro" role="alert">{mensagemDaConsulta(erro)}</p>
            <button className="botao botao-secundario" type="button" onClick={() => void tentarNovamente()}>Tentar novamente</button>
          </div>
        )}
        {jogos.length > 0 && (
          <ul ref={resultados} className="lista-jogos lista-catalogo-online" aria-label="Jogos do catálogo">
            {jogos.map((jogo) => (
              <li key={jogo.identificador}>
                <a className="cartao-jogo cartao-catalogo-online" href={caminhoDoJogoOnline(jogo)}>
                  <h3>{jogo.titulo}</h3>
                  <p>{plataformasDoJogo(jogo)}</p>
                </a>
              </li>
            ))}
          </ul>
        )}
        {conectado && temMais && erro == null && (
          <button className="botao botao-secundario carregar-mais-catalogo" type="button"
            aria-disabled={carregando} onClick={() => { if (!carregando) verMais(); }}>Carregar mais jogos</button>
        )}
      </section>

      {(mostrarGuiaLocal || instaladosSemDuplicar.length > 0) && (
        <section className="catalogo-instalado" aria-labelledby="titulo-jogos-instalados">
          <h2 id="titulo-jogos-instalados">Disponíveis neste dispositivo</h2>
          <ul className="lista-jogos">
            {mostrarGuiaLocal && (
              <li>
                <a className="cartao-jogo" href={caminhoDoPiloto}>
                  <h3>{guiaPublicado.jogo.titulo}</h3>
                  <p className="descricao-cartao">Guia disponível offline · PC (Windows)</p>
                </a>
              </li>
            )}
            {instaladosSemDuplicar.map(({ jogo }) => (
              <li key={jogo.identificador}>
                <a className="cartao-jogo" href={caminhoDoJogo(jogo.identificador)}>
                  <h3>{jogo.titulo}</h3>
                  <p className="descricao-cartao">{jogo.plataformas.join(' · ')}</p>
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
  caminhoDeVolta: string;
  renderizarConteudo: (jogo: DadosDoJogoOnline) => ReactNode;
};

export function PaginaDoJogoOnline({ identificador, encontrado, titulo, caminhoDeVolta, renderizarConteudo }: PropriedadesDaPagina) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const [consulta, definirConsulta] = useState<Consulta<JogoOnline> | null>(null);
  const [tentativa, definirTentativa] = useState(0);
  const jogo = encontrado ?? (consulta?.tipo === 'pronto' ? consulta.dados : undefined);
  const origem = caminhoDeVolta === caminhoDosGuias ? 'guias' : undefined;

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

  return (
    <>
      <a className="voltar-catalogo" href={caminhoDeVolta}>
        {caminhoDeVolta === caminhoDosGuias ? '← Voltar aos guias' : '← Voltar ao catálogo'}
      </a>
      <div className="pagina-jogo-online painel">
        {jogo?.id_capa && <CapaDoJogoOnline key={jogo.id_capa} identificador={jogo.id_capa} />}
        <div className="texto-jogo-online">
          <h1 ref={titulo} tabIndex={-1}>{jogo?.titulo ?? 'Página do jogo'}</h1>
          {jogo ? (
            <>
              <dl>
                {jogo.edicao && <div><dt>Edição</dt><dd>{jogo.edicao}</dd></div>}
                <div><dt>Plataformas</dt><dd>{plataformasDoJogo(jogo)}</dd></div>
                {jogo.id_aplicativo_steam && <div><dt>Steam no PC</dt><dd>AppID {jogo.id_aplicativo_steam}</dd></div>}
              </dl>
              {temConquistasSteam(jogo) ? (
                <div className="acoes-jogo-online">
                  <a className="botao botao-principal" href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'roteiro' }, origem)}>
                    Abrir guia de platina
                  </a>
                  <a className="botao botao-secundario" href={caminhoDasConquistasSteam({ origem })}
                    onClick={(evento) => {
                      if (evento.currentTarget.hash !== window.location.hash
                        || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
                      evento.preventDefault();
                      document.getElementById(idTituloConquistasSteam)?.focus();
                    }}>
                    Ver conquistas Steam
                  </a>
                </div>
              ) : <p>Guia ainda indisponível.</p>}
              <section className="fonte-catalogo-online" aria-labelledby="fontes-jogo-online">
                <h2 id="fontes-jogo-online">Fontes</h2>
                <a href={jogo.slug ? `https://www.igdb.com/games/${encodeURIComponent(jogo.slug)}` : 'https://www.igdb.com/'}
                  target="_blank" rel="noopener noreferrer">Dados do jogo na IGDB (abre em outra janela)</a>
              </section>
            </>
          ) : !conectado ? <p role="status">Conecte-se para abrir este jogo do catálogo.</p>
            : consulta?.tipo === 'erro' ? (
              <>
                <p role="alert">{mensagemDaConsulta(consulta.erro)}</p>
                <button className="botao botao-secundario" type="button" onClick={() => {
                  definirConsulta({ tipo: 'carregando' });
                  definirTentativa((atual) => atual + 1);
                }}>Tentar novamente</button>
              </>
            ) : <p role="status">Carregando jogo…</p>}
        </div>
      </div>
      {jogo && !(identificador !== undefined && temConquistasSteam(jogo)) && renderizarConteudo(jogo)}
    </>
  );
}
