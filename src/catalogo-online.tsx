import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type Ref } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { caminhoDoCatalogo } from './destinos-do-inicio';
import { Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import './catalogo-online.css';

type JogoOnline = {
  identificador: number;
  titulo: string;
  edicao: string | null;
  plataformas: string[];
  id_capa: string | null;
  id_aplicativo_steam: number | null;
};

type Consulta<Dados> =
  | { tipo: 'carregando' }
  | { tipo: 'erro'; erro: unknown }
  | { tipo: 'pronto'; dados: Dados };

const caminhoDosJogosOnline = '#/catalogo/igdb/';

export function identificadorDoJogoOnline(caminho: string) {
  if (!caminho.startsWith(caminhoDosJogosOnline)) return;
  const trecho = caminho.slice(caminhoDosJogosOnline.length);
  const identificador = Number(trecho);
  if (/^[1-9][0-9]*$/.test(trecho) && identificador <= 0xffffffff) return identificador;
}

function mensagemDaConsulta(erro: unknown) {
  switch (erro) {
    case 'busca_invalida': return 'Digite pelo menos duas letras ou números.';
    case 'servico_local_inativo': return 'O serviço local do Catálogo está desligado. Você pode continuar usando os jogos instalados.';
    case 'credencial_indisponivel': return 'O serviço local não conseguiu autenticar na IGDB. Tente novamente depois de conferir a configuração.';
    case 'limite_requisicoes': return 'Muitas consultas em sequência. Aguarde um momento e tente novamente.';
    case 'jogo_nao_encontrado': return 'Este jogo não foi encontrado na IGDB.';
    default: return 'Não foi possível consultar a IGDB agora. Tente novamente em instantes.';
  }
}

export function useBuscaDoCatalogo() {
  const [estado, definirEstado] = useState<Consulta<JogoOnline[]> | null>(null);
  const pedidoAtual = useRef(0);
  const termoEnviado = useRef('');

  const limpar = useCallback(() => {
    pedidoAtual.current += 1;
    termoEnviado.current = '';
    definirEstado(null);
  }, []);

  async function buscar(texto: string) {
    const termo = texto.trim();
    if (!lerConexao() || termo.length < 2 || (termo === termoEnviado.current && estado?.tipo === 'carregando')) return;
    const pedido = ++pedidoAtual.current;
    termoEnviado.current = termo;
    definirEstado({ tipo: 'carregando' });
    try {
      const dados = await invoke<JogoOnline[]>('buscar_jogos_online', { termo });
      if (pedido === pedidoAtual.current) definirEstado({ tipo: 'pronto', dados });
    } catch (erro) {
      if (pedido === pedidoAtual.current) definirEstado({ tipo: 'erro', erro });
    }
  }

  return { estado, buscar, limpar };
}

type PropriedadesDaBusca = {
  texto: string;
  aoEditar: (texto: string) => void;
  busca: ReturnType<typeof useBuscaDoCatalogo>;
};

export function BuscaDoCatalogo({ texto, aoEditar, busca }: PropriedadesDaBusca) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const campo = useRef<HTMLInputElement>(null);
  const { estado, buscar } = busca;
  const carregando = estado?.tipo === 'carregando';
  const resultados = estado?.tipo === 'pronto' ? estado.dados : [];

  useEffect(() => {
    function focarBusca(evento: KeyboardEvent) {
      if (evento.ctrlKey && !evento.altKey && !evento.shiftKey && evento.key.toLowerCase() === 'k') {
        evento.preventDefault();
        campo.current?.focus();
      }
    }
    window.addEventListener('keydown', focarBusca);
    return () => { window.removeEventListener('keydown', focarBusca); };
  }, []);

  return (
    <section className="secao-catalogo-online" aria-labelledby="titulo-catalogo-online">
      <h2 id="titulo-catalogo-online">Buscar jogos online</h2>
      <form className="formulario-catalogo-online" role="search" aria-labelledby="titulo-catalogo-online"
        onSubmit={(evento) => { evento.preventDefault(); void buscar(texto); }}>
        <label className="campo">
          Título do jogo
          <span className="campo-catalogo-online">
            <Icone nome="busca" />
            <input ref={campo} type="search" maxLength={120} value={texto}
              onChange={(evento) => aoEditar(evento.currentTarget.value)} placeholder="Ex.: The Witcher 3" />
            <kbd aria-hidden="true">Ctrl + K</kbd>
          </span>
        </label>
        <button className="botao botao-principal" type="submit"
          aria-disabled={!conectado || carregando || texto.trim().length < 2}>
          Buscar na IGDB
        </button>
      </form>
      <p className="situacao-catalogo-online" role="status">
        {!conectado ? 'Sem conexão. Você pode continuar usando os jogos instalados.'
          : carregando ? 'Buscando jogos na IGDB…'
          : estado?.tipo === 'pronto' ? resultados.length === 0 ? 'Nenhum jogo encontrado na IGDB.'
            : `${resultados.length} ${resultados.length === 1 ? 'resultado da IGDB' : 'resultados da IGDB'}`
          : null}
      </p>
      {conectado && estado?.tipo === 'erro' && <p className="aviso aviso-erro" role="alert">{mensagemDaConsulta(estado.erro)}</p>}
      {resultados.length > 0 && (
        <ul className="lista-jogos lista-catalogo-online" aria-label="Resultados da IGDB">
          {resultados.map((jogo) => (
            <li key={jogo.identificador}>
              <a className="cartao-jogo cartao-catalogo-online" href={`${caminhoDosJogosOnline}${jogo.identificador}`}>
                <h3>{jogo.titulo}</h3>
                <p>{jogo.edicao ? `${jogo.edicao} · ` : ''}{jogo.id_aplicativo_steam ? 'PC (Windows) · Steam'
                  : jogo.plataformas.join(' · ') || 'Plataforma não informada'}</p>
                <span className="link-catalogo-online">Abrir página <Icone nome="avancar" /></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CapaDoJogoOnline({ identificador }: { identificador: string }) {
  const [url, definirUrl] = useState<string | null>(null);
  useEffect(() => {
    let ativa = true;
    let urlCriada: string | undefined;
    invoke<ArrayBuffer>('ler_capa_online', { identificador }).then((dados) => {
      if (!ativa) return;
      urlCriada = URL.createObjectURL(new Blob([dados], { type: 'image/jpeg' }));
      definirUrl(urlCriada);
    }).catch(() => undefined);
    return () => {
      ativa = false;
      if (urlCriada) URL.revokeObjectURL(urlCriada);
    };
  }, [identificador]);

  return url ? <img className="capa-catalogo-online" src={url} alt="" onError={() => definirUrl(null)} /> : null;
}

type PropriedadesDaPagina = { identificador: number; encontrado?: JogoOnline; titulo: Ref<HTMLHeadingElement> };

export function PaginaDoJogoOnline({ identificador, encontrado, titulo }: PropriedadesDaPagina) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const [consulta, definirConsulta] = useState<Consulta<JogoOnline> | null>(null);
  const [tentativa, definirTentativa] = useState(0);
  const jogo = encontrado ?? (consulta?.tipo === 'pronto' ? consulta.dados : undefined);

  useEffect(() => {
    if (encontrado || !conectado) return;
    let vigente = true;
    invoke<JogoOnline>('ler_jogo_online', { identificador }).then(
      (dados) => { if (vigente) definirConsulta({ tipo: 'pronto', dados }); },
      (erro: unknown) => { if (vigente) definirConsulta({ tipo: 'erro', erro }); },
    );
    return () => { vigente = false; };
  }, [conectado, encontrado, identificador, tentativa]);

  return (
    <>
      <a className="voltar-catalogo" href={caminhoDoCatalogo}>← Voltar ao catálogo</a>
      <div className="pagina-jogo-online painel">
        {jogo?.id_capa && <CapaDoJogoOnline key={jogo.id_capa} identificador={jogo.id_capa} />}
        <div className="texto-jogo-online">
          <h1 ref={titulo} tabIndex={-1}>{jogo?.titulo ?? 'Página do jogo'}</h1>
          {jogo ? (
            <>
              <dl>
                {jogo.edicao && <div><dt>Edição</dt><dd>{jogo.edicao}</dd></div>}
                <div>
                  <dt>{jogo.id_aplicativo_steam ? 'Plataforma' : 'Plataformas'}</dt>
                  <dd>{jogo.id_aplicativo_steam ? 'PC (Windows) · Steam' : jogo.plataformas.join(', ') || 'Não informadas'}</dd>
                </div>
                {jogo.id_aplicativo_steam && <div><dt>Steam AppID</dt><dd>{jogo.id_aplicativo_steam}</dd></div>}
              </dl>
              <p className="fonte-catalogo-online">Dados fornecidos pela IGDB</p>
            </>
          ) : !conectado ? <p role="status">Sem conexão para abrir este jogo da IGDB.</p>
            : consulta?.tipo === 'erro' ? (
              <>
                <p role="alert">{mensagemDaConsulta(consulta.erro)}</p>
                <button className="botao botao-secundario" type="button" onClick={() => {
                  definirConsulta({ tipo: 'carregando' });
                  definirTentativa((atual) => atual + 1);
                }}>Tentar novamente</button>
              </>
            ) : <p role="status">Carregando jogo da IGDB…</p>}
        </div>
      </div>
    </>
  );
}
