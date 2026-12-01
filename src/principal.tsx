import { StrictMode, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Armazenamento, caminhoDoArmazenamento } from './armazenamento';
import { caminhoDoBackup } from './backup';
import { BackupERecuperacao } from './backup-e-recuperacao';
import { caminhoDosJogos, Catalogo, filtrosIniciais, temPlataforma } from './catalogo';
import { BuscaDoCatalogo, identificadorDoJogoOnline, PaginaDoJogoOnline, useBuscaDoCatalogo } from './catalogo-online';
import type { EstadoCatalogo } from './dados-do-inicio';
import { caminhoDoCatalogo, caminhoDoCatalogoFiltrado, caminhoDoInicio, caminhoDoProgressoInicial, caminhoDosGuias, destinoDoJogo, filtrosDoAtalho } from './destinos-do-inicio';
import { ConfirmacaoDeRemocao, DetalhesDoJogo } from './detalhes-do-jogo';
import { Inicio, NavegacaoDoInicio } from './inicio';
import { GuiasDePlatina, opcoesIniciaisDosGuias } from './guias';
import { caminhoDaSteam, IntegracaoSteam } from './integracao-steam';
import { mensagemDeErro } from './mensagem-de-erro';
import { atualizarPacote, instalarPacote, listarPacotes, removerPacote, type Pacote, type ReferenciaDePacote } from './pacotes';
import './estilos.css';

type Aviso = { tipo: 'sucesso' | 'erro'; mensagem: string; identificadorJogo: string };
type PacoteParaRemover = Pick<ReferenciaDePacote, 'identificador' | 'identificador_jogo' | 'titulo'>;

function jogoDaPagina(caminho: string) {
  const [pagina] = caminho.split('?');
  return pagina.startsWith(caminhoDosJogos) ? pagina.slice(caminhoDosJogos.length) : '';
}

function linkDeVoltaDoJogo(caminho: string) {
  const consulta = new URLSearchParams(caminho.split('?')[1]);
  return consulta.get('origem') === 'guias' ? caminhoDosGuias : caminhoDoCatalogo;
}

function Aplicativo() {
  const [catalogo, definirCatalogo] = useState<EstadoCatalogo>({ estado: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [caminho, definirCaminho] = useState(() => window.location.hash);
  const caminhoAnterior = useRef(caminho);
  const paginaInicio = caminho === '' || caminho === caminhoDoInicio || caminho === caminhoDoProgressoInicial;
  const paginaGuias = caminho === caminhoDosGuias;
  const identificadorOnline = identificadorDoJogoOnline(caminho);
  const paginaCatalogo = caminho === caminhoDoCatalogo || caminho === caminhoDoCatalogoFiltrado('todos');
  const paginaCatalogoOnline = paginaCatalogo || identificadorOnline !== undefined;
  const comNavegacaoLateral = paginaInicio || paginaGuias || paginaCatalogoOnline;
  const identificadorJogo = jogoDaPagina(caminho);
  const paginaSteam = caminho === caminhoDaSteam;
  const paginaBackup = caminho === caminhoDoBackup;
  const paginaArmazenamento = caminho === caminhoDoArmazenamento;
  const [revisaoDoCatalogo, definirRevisaoDoCatalogo] = useState(0);
  const [geracaoDoProgresso, definirGeracaoDoProgresso] = useState(0);
  const [filtros, definirFiltros] = useState(() => paginaGuias ? filtrosIniciais : filtrosDoAtalho(caminho) ?? filtrosIniciais);
  const buscaOnline = useBuscaDoCatalogo();
  const limparBuscaOnline = buscaOnline.limpar;
  const [opcoesDosGuias, definirOpcoesDosGuias] = useState(opcoesIniciaisDosGuias);
  const [ocupacao, definirOcupacao] = useState<'instalando' | 'atualizando' | 'removendo' | null>(null);
  const [aviso, definirAviso] = useState<Aviso | null>(null);
  const [pacoteParaRemover, definirPacoteParaRemover] = useState<PacoteParaRemover | null>(null);
  const pacoteParaAtualizar = useRef<Pacote | null>(null);
  const campoArquivo = useRef<HTMLInputElement>(null);
  const tituloPagina = useRef<HTMLHeadingElement>(null);
  const pacoteDaPagina = catalogo.estado === 'pronto' ? catalogo.pacotes.find(({ jogo }) => jogo.identificador === identificadorJogo) : undefined;
  const destino = destinoDoJogo(caminho);
  const abriuSecao = Boolean(destino && (destino.secao === 'mapa' ? pacoteDaPagina?.mapas?.length : pacoteDaPagina?.guia));

  useEffect(() => {
    let vigente = true;
    listarPacotes().then(
      (pacotes) => {
        if (vigente) definirCatalogo({ estado: 'pronto', pacotes });
      },
      (erro: unknown) => {
        if (vigente) definirCatalogo({
          estado: 'erro',
          mensagem: mensagemDeErro(erro, 'Não foi possível abrir o catálogo.'),
        });
      },
    );
    return () => { vigente = false; };
  }, [tentativa]);

  useEffect(() => {
    function atualizarPagina() {
      const proximoCaminho = window.location.hash;
      const proximoJogo = jogoDaPagina(proximoCaminho);
      const filtroDoAtalho = filtrosDoAtalho(proximoCaminho);
      const voltandoAoCatalogo = proximoCaminho === caminhoDoCatalogoFiltrado('todos')
        && identificadorDoJogoOnline(caminhoAnterior.current) !== undefined;
      if (filtroDoAtalho && proximoCaminho !== caminhoDosGuias && !voltandoAoCatalogo) {
        definirFiltros(filtroDoAtalho);
        limparBuscaOnline();
      }
      caminhoAnterior.current = proximoCaminho;
      definirCaminho(proximoCaminho);
      definirAviso((atual) => atual?.identificadorJogo === proximoJogo ? atual : null);
    }
    window.addEventListener('hashchange', atualizarPagina);
    return () => { window.removeEventListener('hashchange', atualizarPagina); };
  }, [limparBuscaOnline]);

  useEffect(() => {
    if (abriuSecao) return;
    if (caminho === caminhoDoProgressoInicial) {
      document.getElementById('meu-progresso')?.focus();
    } else if (paginaInicio) {
      if (caminho) tituloPagina.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (paginaCatalogoOnline || paginaGuias || paginaSteam || paginaBackup || paginaArmazenamento || catalogo.estado !== 'carregando') {
      tituloPagina.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [abriuSecao, catalogo.estado, caminho, paginaArmazenamento, paginaBackup, paginaCatalogoOnline, paginaGuias, paginaInicio, paginaSteam]);

  function recarregarCatalogo() {
    tituloPagina.current?.focus({ preventScroll: true });
    definirCatalogo({ estado: 'carregando' });
    definirTentativa((atual) => atual + 1);
  }

  function mudarFiltros(proximos: typeof filtros) {
    if (proximos.titulo !== filtros.titulo) limparBuscaOnline();
    definirFiltros(proximos);
  }

  function selecionarArquivo() {
    pacoteParaAtualizar.current = null;
    campoArquivo.current?.click();
  }

  function selecionarAtualizacao(pacote: Pacote) {
    pacoteParaAtualizar.current = pacote;
    campoArquivo.current?.click();
  }

  function atualizarListaDoCatalogo(pacotes: Pacote[]) {
    definirCatalogo({ estado: 'pronto', pacotes });
    definirRevisaoDoCatalogo((atual) => atual + 1);
    definirFiltros((atuais) => atuais.plataforma && !pacotes.some((pacote) => temPlataforma(pacote, atuais.plataforma))
      ? { ...atuais, plataforma: '' }
      : atuais);
  }

  async function aoSelecionarArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.currentTarget.files?.item(0);
    const anterior = pacoteParaAtualizar.current;
    pacoteParaAtualizar.current = null;
    evento.currentTarget.value = '';
    if (!arquivo || ocupacao || catalogo.estado !== 'pronto') return;

    const jogoDoAviso = anterior?.jogo.identificador ?? identificadorJogo;
    definirAviso(null);
    definirOcupacao(anterior ? 'atualizando' : 'instalando');
    try {
      const pacote = anterior ? await atualizarPacote(anterior.manifesto.identificador, arquivo) : await instalarPacote(arquivo);
      const pacotes = anterior
        ? catalogo.pacotes.map((instalado) => instalado.manifesto.identificador === pacote.manifesto.identificador ? pacote : instalado)
        : [...catalogo.pacotes, pacote];
      atualizarListaDoCatalogo(pacotes);
      const mensagem = anterior
        ? `${pacote.jogo.titulo} foi atualizado para a versão ${pacote.manifesto.versao_pacote}.`
        : `${pacote.jogo.titulo} foi instalado.`;
      definirAviso({ tipo: 'sucesso', mensagem, identificadorJogo: jogoDoAviso });
    } catch (erro: unknown) {
      const mensagemPadrao = anterior ? 'Não foi possível atualizar o pacote.' : 'Não foi possível instalar o pacote.';
      definirAviso({
        tipo: 'erro',
        mensagem: mensagemDeErro(erro, mensagemPadrao),
        identificadorJogo: jogoDoAviso,
      });
    } finally {
      definirOcupacao(null);
    }
  }

  async function confirmarRemocao() {
    if (!pacoteParaRemover || ocupacao) return;
    const { identificador, identificador_jogo, titulo } = pacoteParaRemover;

    definirAviso(null);
    definirOcupacao('removendo');
    try {
      const resultado = await removerPacote(identificador);
      if (catalogo.estado === 'pronto') {
        atualizarListaDoCatalogo(catalogo.pacotes.filter((pacote) => pacote.manifesto.identificador !== identificador));
      } else {
        definirCatalogo({ estado: 'carregando' });
        definirTentativa((atual) => atual + 1);
        definirRevisaoDoCatalogo((atual) => atual + 1);
      }
      const mensagem = resultado.catalogo_compactado
        ? `O pacote de ${titulo} foi removido. Seu progresso está salvo.`
        : `O pacote de ${titulo} foi removido. O espaço está disponível para novos pacotes dentro do catálogo.`;
      definirAviso({ tipo: 'sucesso', mensagem, identificadorJogo: '' });
      const paginaAtual = window.location.hash;
      if (jogoDaPagina(paginaAtual) === identificador_jogo) window.location.replace(linkDeVoltaDoJogo(paginaAtual));
    } catch (erro: unknown) {
      definirAviso({
        tipo: 'erro',
        mensagem: mensagemDeErro(erro, 'Não foi possível remover o pacote.'),
        identificadorJogo,
      });
    } finally {
      definirOcupacao(null);
      definirPacoteParaRemover(null);
    }
  }

  const paginaDeJogo = catalogo.estado === 'pronto' && Boolean(identificadorJogo);
  const caminhoDeVolta = paginaDeJogo ? linkDeVoltaDoJogo(caminho) : caminhoDoCatalogo;
  let titulo = 'Catálogo de jogos';
  let conteudoPrincipal: ReactNode;
  if (paginaInicio) {
    titulo = 'Início';
    conteudoPrincipal = <Inicio catalogo={catalogo} instalando={ocupacao === 'instalando'}
      ocupado={ocupacao !== null} aoInstalar={selecionarArquivo} aoRecarregar={recarregarCatalogo} />;
  } else if (paginaGuias) {
    conteudoPrincipal = <GuiasDePlatina catalogo={catalogo} opcoes={opcoesDosGuias} aoMudar={definirOpcoesDosGuias}
      titulo={tituloPagina} ocupado={ocupacao !== null} instalando={ocupacao === 'instalando'}
      aoInstalar={selecionarArquivo} aoRecarregarCatalogo={recarregarCatalogo} />;
  } else if (paginaSteam) {
    titulo = 'Integração Steam';
  } else if (paginaBackup) {
    titulo = 'Backup e recuperação';
    conteudoPrincipal = <BackupERecuperacao aoRestaurar={() => definirGeracaoDoProgresso((atual) => atual + 1)} />;
  } else if (paginaArmazenamento) {
    titulo = 'Armazenamento';
    conteudoPrincipal = <Armazenamento key={`armazenamento:${revisaoDoCatalogo}`} ocupado={ocupacao !== null}
      aoRemover={definirPacoteParaRemover} />;
  } else if (identificadorOnline !== undefined) {
    const encontrado = buscaOnline.estado?.tipo === 'pronto'
      ? buscaOnline.estado.dados.find((jogo) => jogo.identificador === identificadorOnline) : undefined;
    conteudoPrincipal = <PaginaDoJogoOnline key={identificadorOnline} identificador={identificadorOnline}
      encontrado={encontrado} titulo={tituloPagina} />;
  } else if (catalogo.estado === 'carregando') {
    conteudoPrincipal = <p className="estado-abertura" role="status">Carregando catálogo…</p>;
  } else if (catalogo.estado === 'erro') {
    conteudoPrincipal = (
      <section className="estado-vazio">
        <h2>Catálogo indisponível</h2>
        <p role="alert">{catalogo.mensagem}</p>
        <button className="botao botao-secundario" type="button" onClick={recarregarCatalogo}>
          Tentar novamente
        </button>
      </section>
    );
  } else if (paginaDeJogo) {
    const pacote = pacoteDaPagina;
    titulo = pacote?.jogo.titulo ?? 'Jogo indisponível';
    conteudoPrincipal = pacote ? (
      <DetalhesDoJogo key={`${caminho}:${pacote.manifesto.versao_pacote}:${geracaoDoProgresso}`} destino={destino}
        pacote={pacote} ocupado={ocupacao !== null} atualizando={ocupacao === 'atualizando'}
        aoAtualizar={() => selecionarAtualizacao(pacote)}
        aoRemover={() => definirPacoteParaRemover({
          identificador: pacote.manifesto.identificador, identificador_jogo: pacote.jogo.identificador, titulo: pacote.jogo.titulo,
        })} />
    ) : <p className="estado-abertura">Este jogo não está instalado neste computador.</p>;
  } else {
    conteudoPrincipal = (
      <Catalogo
        pacotes={catalogo.pacotes}
        filtros={filtros}
        aoFiltrar={mudarFiltros}
        aoSelecionarArquivo={selecionarArquivo}
        instalando={ocupacao === 'instalando'}
        buscaCompartilhada={paginaCatalogo}
      />
    );
  }

  return (
    <>
      <div className={comNavegacaoLateral ? 'estrutura-inicio' : undefined}>
        {comNavegacaoLateral ? (
          <NavegacaoDoInicio pagina={paginaCatalogoOnline ? 'catalogo' : paginaGuias ? 'guias' : 'inicio'}
            aoPular={() => tituloPagina.current?.focus()} />
        ) : (
          <header className="cabecalho">
            <div className="largura cabecalho-conteudo">
              <a className="marca" href={caminhoDoInicio}>
                <span className="emblema" aria-hidden="true" />
                Casa da Platina
              </a>
              <div className="cabecalho-acoes">
                <a className="botao botao-secundario" aria-current={paginaSteam ? 'page' : undefined} href={caminhoDaSteam}>Steam</a>
                <a className="botao botao-secundario" aria-current={paginaBackup ? 'page' : undefined} href={caminhoDoBackup}>Backup</a>
                <a className="botao botao-secundario" aria-current={paginaArmazenamento ? 'page' : undefined} href={caminhoDoArmazenamento}>Armazenamento</a>
                {!paginaSteam && !paginaBackup && catalogo.estado === 'pronto' && (catalogo.pacotes.length > 0 || paginaArmazenamento) && (
                  <button className="botao botao-principal" type="button" onClick={selecionarArquivo} disabled={ocupacao !== null}>
                    {ocupacao === 'instalando' ? 'Instalando pacote…' : 'Instalar pacote'}
                  </button>
                )}
              </div>
            </div>
          </header>
        )}

        <main className={paginaCatalogoOnline ? 'pagina-inicio pagina-catalogo-online'
          : paginaGuias ? 'pagina-inicio pagina-guias' : paginaInicio ? 'pagina-inicio' : 'largura pagina'}>
          {(paginaDeJogo || paginaSteam || paginaBackup || paginaArmazenamento) && (
            <a className="voltar-catalogo" href={caminhoDeVolta}>
              {caminhoDeVolta === caminhoDosGuias ? '← Voltar aos guias' : '← Voltar ao catálogo'}
            </a>
          )}
          {!paginaGuias && identificadorOnline === undefined && (
            <h1 ref={tituloPagina} tabIndex={-1} className={paginaInicio ? 'titulo-pagina-inicio' : undefined}>{titulo}</h1>
          )}
          {!paginaSteam && !paginaBackup && aviso?.identificadorJogo === identificadorJogo && (
            <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</p>
          )}
          {paginaCatalogo ? (
            <>
              <BuscaDoCatalogo texto={filtros.titulo} busca={buscaOnline}
                aoEditar={(texto) => mudarFiltros({ ...filtros, titulo: texto })} />
              <section className="catalogo-instalado" aria-labelledby="titulo-jogos-instalados">
                <div className="cabecalho-jogos-instalados">
                  <h2 id="titulo-jogos-instalados">Jogos instalados</h2>
                  {catalogo.estado === 'pronto' && catalogo.pacotes.length > 0 && (
                    <button className="botao botao-secundario" type="button" disabled={ocupacao !== null} onClick={selecionarArquivo}>
                      {ocupacao === 'instalando' ? 'Instalando pacote…' : 'Instalar pacote'}
                    </button>
                  )}
                </div>
                {conteudoPrincipal}
              </section>
            </>
          ) : conteudoPrincipal}
          <IntegracaoSteam key={`steam:${geracaoDoProgresso}`} visivel={paginaSteam}
            pacotes={catalogo.estado === 'pronto' ? catalogo.pacotes : []} />
        </main>
      </div>
      <input ref={campoArquivo} type="file" accept=".json,application/json" hidden onChange={aoSelecionarArquivo} />

      {pacoteParaRemover && (
        <ConfirmacaoDeRemocao
          tituloDoJogo={pacoteParaRemover.titulo}
          aoCancelar={() => definirPacoteParaRemover(null)}
          aoConfirmar={confirmarRemocao}
          removendo={ocupacao === 'removendo'}
        />
      )}
    </>
  );
}

const elementoAplicativo = document.getElementById('aplicativo');

if (!elementoAplicativo) {
  throw new Error('O elemento principal do aplicativo não foi encontrado.');
}

createRoot(elementoAplicativo).render(
  <StrictMode>
    <Aplicativo />
  </StrictMode>,
);
