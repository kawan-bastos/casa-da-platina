import { FichaDoCuphead } from './ficha-do-cuphead';
import { caminhoDoCuphead } from './guia-do-cuphead';
import { StrictMode, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { iniciarVerificacaoDeAtualizacoes } from './atualizacoes-do-aplicativo';
import { caminhoDosJogos, Catalogo, filtrosIniciais, temPlataforma } from './catalogo';
import { CatalogoOnline, PaginaDoJogoOnline } from './catalogo-online';
import { ConfiguracoesDesempenho } from './configuracoes-desempenho';
import { ConfiguracoesGerais } from './configuracoes-gerais';
import { caminhoDaCategoria, categoriaNoCaminho, Configuracoes } from './configuracoes';
import { useDefinicoesSteam } from './conquistas-steam';
import { ProvedorDoRastreamentoSteam } from './rastreamento-steam';
import { ControlesDaJanela } from './controles-da-janela';
import type { EstadoCatalogo } from './dados-do-inicio';
import { buscaDoCatalogoNoCaminho, caminhoDaComunidade, caminhoDasConfiguracoes, caminhoDoCatalogo, caminhoDoCatalogoFiltrado,
  caminhoDoInicio, caminhoDoMeuProgresso, caminhoDoProgressoInicial, caminhoDosGuias, caminhoDosMapas, caminhoDoSobreMais,
  colecaoDoCatalogoNosParametros, destinoDoJogo, filtrosDoAtalho, idDaFichaOficial, linkDeVoltaDoJogo, textoDeVoltaDoJogo } from './destinos-do-inicio';
import { ConfirmacaoDeRemocao, DetalhesDoJogo } from './detalhes-do-jogo';
import { FichaDoPiloto } from './ficha-do-piloto';
import { FichaDoGuiaOficial } from './ficha-do-guia-oficial';
import { FichaDoSilentHill } from './ficha-do-silent-hill';
import { filtrosValidosDosGuias, lerFiltrosLembrados, opcoesIniciaisDosGuias, salvarFiltrosLembrados,
  type FiltrosLembrados, type OpcoesDosGuias } from './filtros-de-navegacao';
import { caminhoDoPiloto } from './guia-publicado';
import { caminhoDoSilentHill } from './guia-do-silent-hill';
import { BarraDeNavegacao, Icone, Inicio, NavegacaoDoInicio } from './inicio';
import { GuiasDePlatina } from './guias';
import { caminhoDaSteam, IntegracaoSteam } from './integracao-steam';
import { caminhoDoJogoOnline, dadosDoPiloto, lerRotaDoJogoOnline, pacoteDaEdicao, temConquistasSteam, usePaginaDoCatalogo } from './jogos-do-catalogo';
import { mensagemDeErro } from './mensagem-de-erro';
import { MeuProgresso } from './meu-progresso';
import { atualizarPacote, instalarPacote, listarPacotes, removerPacote, type Pacote, type ReferenciaDePacote } from './pacotes';
import { lerEfeitosVisuais, lerQualidadeDasCapas, lerRolagemAutomatica, salvarEfeitosVisuais, salvarQualidadeDasCapas,
  salvarRolagemAutomatica } from './preferencias-de-desempenho';
import { lerMinimizarAoFechar, lerPaginaDeAbertura, lerPreferenciaDoTamanho, salvarMinimizarAoFechar,
  salvarPreferenciaDoTamanho } from './preferencias-gerais';
import { SaibaMais } from './saiba-mais';
import './estilos.css';

type Aviso = { tipo: 'sucesso' | 'erro'; mensagem: string; identificadorJogo: string };
type PacoteParaRemover = Pick<ReferenciaDePacote, 'identificador' | 'identificador_jogo' | 'titulo'>;
const semPacotes: Pacote[] = [];
const titulosEmManutencao = new Map([
  [caminhoDaComunidade, 'Comunidade'],
]);

function jogoDaPagina(caminho: string) {
  const [pagina] = caminho.split('?');
  const trecho = pagina.startsWith(caminhoDosJogos) ? pagina.slice(caminhoDosJogos.length) : '';
  return trecho.includes('/') ? '' : trecho;
}

function Aplicativo() {
  useEffect(iniciarVerificacaoDeAtualizacoes, []);
  const [catalogo, definirCatalogo] = useState<EstadoCatalogo>({ estado: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [lembrarTamanho, definirLembrarTamanho] = useState(() => Boolean(lerPreferenciaDoTamanho()));
  const [minimizarAoFechar, definirMinimizarAoFechar] = useState(lerMinimizarAoFechar);
  const [efeitosVisuais, definirEfeitosVisuais] = useState(lerEfeitosVisuais);
  const [rolagemAutomatica, definirRolagemAutomatica] = useState(lerRolagemAutomatica);
  const [qualidadeDasCapas, definirQualidadeDasCapas] = useState(lerQualidadeDasCapas);
  const [filtrosLembrados, definirFiltrosLembrados] = useState(lerFiltrosLembrados);
  const [erroAoLembrarFiltros, definirErroAoLembrarFiltros] = useState(false);
  const [caminho, definirCaminho] = useState(() => window.location.hash);
  const paginaInicio = caminho === '' || caminho === caminhoDoInicio || caminho === caminhoDoProgressoInicial;
  const paginaGuias = caminho === caminhoDosGuias;
  const paginaProgresso = caminho === caminhoDoMeuProgresso;
  const paginaMapas = caminho === caminhoDosMapas;
  useEffect(() => {
    // Links antigos continuam chegando ao mapa, agora dentro da ficha do jogo.
    if (paginaMapas) window.location.replace(`${caminhoDoPiloto}?abrir=mapa`);
  }, [paginaMapas]);
  const rotaOnline = lerRotaDoJogoOnline(caminho);
  const identificadorOnline = rotaOnline?.identificador;
  const [pagina, parametros] = caminho.split('?');
  const paginaPiloto = pagina === caminhoDoPiloto;
  const paginaSilentHill = pagina === caminhoDoSilentHill;
  const paginaCuphead = pagina === caminhoDoCuphead;
  const guiaOficial = idDaFichaOficial(pagina);
  const parametrosDoJogo = new URLSearchParams(parametros);
  const paginaDoCatalogo = paginaPiloto || paginaSilentHill || paginaCuphead || guiaOficial !== undefined || identificadorOnline !== undefined;
  const termoDoCaminho = buscaDoCatalogoNoCaminho(caminho);
  const colecao = pagina === caminhoDoCatalogo ? colecaoDoCatalogoNosParametros(parametros) : undefined;
  const colecaoAberta = colecao ?? (caminho === caminhoDoCatalogoFiltrado('todos') ? 'todos' : undefined);
  const paginaCatalogo = caminho === caminhoDoCatalogo || colecaoAberta !== undefined || termoDoCaminho !== undefined;
  const paginaCatalogoOnline = paginaCatalogo || paginaDoCatalogo;
  const categoriaDasConfiguracoes = categoriaNoCaminho(caminho);
  const paginaConfiguracoes = categoriaDasConfiguracoes !== undefined;
  const paginaSaibaMais = pagina === caminhoDoSobreMais;
  const tituloEmManutencao = titulosEmManutencao.get(caminho);
  const comNavegacaoLateral = paginaInicio || paginaGuias || paginaCatalogoOnline || paginaProgresso
    || paginaConfiguracoes || paginaSaibaMais || paginaMapas || tituloEmManutencao !== undefined;
  const caminhoAtivoNaLateral = paginaInicio ? caminhoDoInicio
    : guiaOficial ? caminhoDosGuias : paginaCatalogoOnline ? caminhoDoCatalogo : paginaConfiguracoes ? caminhoDasConfiguracoes : paginaSaibaMais ? pagina : caminho;
  const identificadorJogo = jogoDaPagina(caminho);
  const paginaSteam = caminho === caminhoDaSteam;
  const [geracaoDoProgresso, definirGeracaoDoProgresso] = useState(0);
  const definicoesSteam = useDefinicoesSteam();
  const [filtros, definirFiltros] = useState(() => paginaGuias || tituloEmManutencao
    ? filtrosIniciais : filtrosDoAtalho(caminho) ?? filtrosIniciais);
  const [textoDoCatalogo, definirTextoDoCatalogo] = useState(termoDoCaminho ?? '');
  const [consulta, definirConsulta] = useState<{ termo: string; plataforma: number | null }>(() => ({
    termo: termoDoCaminho ?? '',
    plataforma: termoDoCaminho === undefined ? filtrosLembrados?.plataformaDoCatalogo ?? null : null,
  }));
  const comFiltroOnline = Boolean(consulta.termo || consulta.plataforma);
  const selecao = usePaginaDoCatalogo(paginaInicio || (paginaCatalogo && !comFiltroOnline) || paginaPiloto || paginaGuias || paginaProgresso);
  const busca = usePaginaDoCatalogo(paginaCatalogo && comFiltroOnline, consulta.termo, consulta.plataforma);
  const lista = comFiltroOnline ? busca : selecao;
  const [opcoesDosGuias, definirOpcoesDosGuias] = useState(() => ({ ...opcoesIniciaisDosGuias, ...filtrosLembrados?.guias }));
  const [ocupacao, definirOcupacao] = useState<'instalando' | 'atualizando' | 'removendo' | null>(null);
  const [aviso, definirAviso] = useState<Aviso | null>(null);
  const [pacoteParaRemover, definirPacoteParaRemover] = useState<PacoteParaRemover | null>(null);
  const pacoteParaAtualizar = useRef<Pacote | null>(null);
  const campoArquivo = useRef<HTMLInputElement>(null);
  const campoBuscaCatalogo = useRef<HTMLInputElement>(null);
  const voltarParaBusca = useRef(false);
  const areaPrincipal = useRef<HTMLElement>(null);
  const tituloPagina = useRef<HTMLHeadingElement>(null);
  const pacotes = catalogo.estado === 'pronto' ? catalogo.pacotes : semPacotes;
  const pacoteDaPagina = pacotes.find(({ jogo }) => jogo.identificador === identificadorJogo);
  const jogosConhecidos = [...selecao.jogos, ...busca.jogos];
  const jogoEncontrado = paginaPiloto ? (jogosConhecidos.find(temConquistasSteam) ?? dadosDoPiloto)
    : jogosConhecidos.find((jogo) => jogo.identificador === identificadorOnline);
  const pacoteDoPiloto = pacoteDaEdicao(dadosDoPiloto, pacotes);
  const mostrarPacoteDoPiloto = paginaPiloto && Boolean(pacoteDoPiloto) && parametrosDoJogo.get('conteudo') === 'instalado';
  const destino = destinoDoJogo(caminho);
  const conquistaSelecionada = parametrosDoJogo.get('conquista-steam');
  const guiaDoPiloto = paginaPiloto && !mostrarPacoteDoPiloto;
  const pacoteDaSecao = pacoteDaPagina ?? (mostrarPacoteDoPiloto ? pacoteDoPiloto : undefined);
  const abriuSecao = (paginaPiloto && conquistaSelecionada !== null)
    || ((paginaSilentHill || paginaCuphead || guiaOficial) && (destino?.secao === 'guia' || (destino?.secao === 'conquistas' && Boolean(destino.conquista))))
    || Boolean(destino && (destino.secao === 'mapa' ? guiaDoPiloto || pacoteDaSecao?.mapas?.length : pacoteDaSecao?.guia || guiaDoPiloto
      || ((paginaSilentHill || paginaCuphead || guiaOficial) && ['roteiro', 'checklists'].includes(destino.secao))));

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
    function atualizarPagina(evento: HashChangeEvent) {
      const proximoCaminho = window.location.hash;
      const caminhoAnterior = new URL(evento.oldURL).hash;
      voltarParaBusca.current = caminhoAnterior.split('?')[0] === caminhoDoPiloto
        || caminhoAnterior.split('?')[0] === caminhoDoSilentHill || caminhoAnterior.split('?')[0] === caminhoDoCuphead
        || Boolean(lerRotaDoJogoOnline(caminhoAnterior) || idDaFichaOficial(caminhoAnterior));
      const proximoJogo = jogoDaPagina(proximoCaminho);
      const filtroDoAtalho = filtrosDoAtalho(proximoCaminho);
      if (filtroDoAtalho && proximoCaminho !== caminhoDosGuias && !titulosEmManutencao.has(proximoCaminho)) {
        definirFiltros(filtroDoAtalho);
      }
      const termo = buscaDoCatalogoNoCaminho(proximoCaminho);
      if (termo !== undefined) {
        definirTextoDoCatalogo(termo);
        const preservarPlataforma = voltarParaBusca.current || caminhoAnterior.split('?')[0] === caminhoDoCatalogo;
        definirConsulta((atual) => preservarPlataforma && atual.termo === termo ? atual : { termo, plataforma: null });
      }
      definirCaminho(proximoCaminho);
      definirAviso((atual) => atual?.identificadorJogo === proximoJogo ? atual : null);
    }
    window.addEventListener('hashchange', atualizarPagina);
    return () => { window.removeEventListener('hashchange', atualizarPagina); };
  }, []);

  const abrirPacoteNaPaginaCanonica = Boolean(pacoteDaPagina && pacoteDaPagina === pacoteDoPiloto);
  const destinoCanonico = abrirPacoteNaPaginaCanonica ? caminhoDoPiloto
    : rotaOnline?.antiga ? caminhoDoJogoOnline(rotaOnline.identificador)
      : caminho === '#/backup' ? caminhoDaCategoria('backup')
        : caminho === '#/armazenamento' ? caminhoDaCategoria('armazenamento') : undefined;
  useEffect(() => {
    if (!destinoCanonico || window.location.hash !== caminho) return;
    const consulta = new URLSearchParams(caminho.split('?')[1]);
    if (abrirPacoteNaPaginaCanonica) consulta.set('conteudo', 'instalado');
    window.location.replace(destinoCanonico + (consulta.size ? '?' + consulta : ''));
  }, [abrirPacoteNaPaginaCanonica, caminho, destinoCanonico]);

  useEffect(() => {
    if (abriuSecao || paginaConfiguracoes || paginaSaibaMais) return;
    if (caminho === caminhoDoProgressoInicial) {
      document.getElementById('meu-progresso')?.focus();
    } else if (paginaCatalogo && voltarParaBusca.current && !colecaoAberta) {
      campoBuscaCatalogo.current?.focus();
    } else if (paginaInicio) {
      if (caminho) tituloPagina.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (comNavegacaoLateral || paginaSteam || catalogo.estado !== 'carregando') {
      tituloPagina.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [abriuSecao, catalogo.estado, caminho, colecaoAberta, comNavegacaoLateral, paginaCatalogo, paginaConfiguracoes, paginaInicio, paginaSaibaMais, paginaSteam]);

  function recarregarCatalogo() {
    tituloPagina.current?.focus({ preventScroll: true });
    definirCatalogo({ estado: 'carregando' });
    definirTentativa((atual) => atual + 1);
  }

  function gravarFiltrosLembrados(filtros: FiltrosLembrados | null) {
    try {
      salvarFiltrosLembrados(filtros);
      definirFiltrosLembrados(filtros);
      definirErroAoLembrarFiltros(false);
    } catch {
      definirErroAoLembrarFiltros(true);
    }
  }

  function mudarLembrancaDosFiltros(lembrar: boolean) {
    gravarFiltrosLembrados(lembrar ? {
      plataformaDoCatalogo: consulta.plataforma,
      guias: filtrosValidosDosGuias(opcoesDosGuias),
    } : null);
  }

  function alterarOpcoesDosGuias(opcoes: OpcoesDosGuias) {
    definirOpcoesDosGuias(opcoes);
    if (!filtrosLembrados) return;
    const guias = filtrosValidosDosGuias(opcoes);
    if (JSON.stringify(guias) !== JSON.stringify(filtrosLembrados.guias)) {
      gravarFiltrosLembrados({ ...filtrosLembrados, guias });
    }
  }

  function filtrarCatalogo(texto: string, plataforma: number | null) {
    if (termoDoCaminho !== undefined && paginaCatalogo) {
      const parametrosDaLista = new URLSearchParams(parametros);
      parametrosDaLista.delete('busca');
      const destinoDaLista = caminhoDoCatalogo + (parametrosDaLista.size ? '?' + parametrosDaLista : '');
      window.history.replaceState(window.history.state, '', destinoDaLista);
      definirCaminho(destinoDaLista);
    }
    definirConsulta({ termo: texto.trim(), plataforma });
    if (filtrosLembrados && plataforma !== consulta.plataforma) {
      gravarFiltrosLembrados({ ...filtrosLembrados, plataformaDoCatalogo: plataforma });
    }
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
  const caminhoDeVolta = paginaDeJogo || paginaDoCatalogo ? linkDeVoltaDoJogo(caminho) : caminhoDoCatalogo;

  function renderizarDetalhes(pacote: Pacote) {
    return <DetalhesDoJogo key={`${caminho}:${pacote.manifesto.versao_pacote}:${geracaoDoProgresso}`} destino={destino}
      pacote={pacote} ocupado={ocupacao !== null} atualizando={ocupacao === 'atualizando'}
      aoAtualizar={() => selecionarAtualizacao(pacote)}
      aoRemover={() => definirPacoteParaRemover({
        identificador: pacote.manifesto.identificador, identificador_jogo: pacote.jogo.identificador, titulo: pacote.jogo.titulo,
      })} />;
  }

  let titulo = 'Catálogo de Jogos';
  let conteudoPrincipal: ReactNode;
  if (paginaInicio) {
    titulo = 'Início';
    conteudoPrincipal = <Inicio catalogo={catalogo} selecao={selecao} aoRecarregar={recarregarCatalogo}
      efeitosReduzidos={efeitosVisuais === 'reduzido'} />;
  } else if (paginaGuias) {
    conteudoPrincipal = <GuiasDePlatina opcoes={opcoesDosGuias} aoMudar={alterarOpcoesDosGuias}
      selecao={selecao}
      titulo={tituloPagina} />;
  } else if (paginaMapas) {
    titulo = 'Mapa interativo';
    conteudoPrincipal = <p role="status">Abrindo o mapa na página do jogo…</p>;
  } else if (paginaProgresso) {
    conteudoPrincipal = <MeuProgresso key={geracaoDoProgresso} catalogo={catalogo} titulo={tituloPagina}
      aoRecarregarCatalogo={recarregarCatalogo} jogoDoPiloto={jogosConhecidos.find(temConquistasSteam)} jogos={selecao.primeiraPagina} />;
  } else if (paginaSteam) {
    titulo = 'Integração Steam';
    conteudoPrincipal = <IntegracaoSteam />;
  } else if (categoriaDasConfiguracoes) {
    conteudoPrincipal = (
      <Configuracoes categoria={categoriaDasConfiguracoes} titulo={tituloPagina}
        desempenho={<ConfiguracoesDesempenho efeitosVisuais={efeitosVisuais} rolagemAutomatica={rolagemAutomatica}
          qualidadeDasCapas={qualidadeDasCapas} aoMudarQualidade={(qualidade) => {
            salvarQualidadeDasCapas(qualidade);
            definirQualidadeDasCapas(qualidade);
          }}
          aoMudarEfeitos={(efeitos) => {
            salvarEfeitosVisuais(efeitos);
            definirEfeitosVisuais(efeitos);
          }}
          aoMudarRolagem={(ativa) => {
            salvarRolagemAutomatica(ativa);
            definirRolagemAutomatica(ativa);
          }} />}
        geral={<ConfiguracoesGerais lembrarTamanho={lembrarTamanho} minimizarAoFechar={minimizarAoFechar}
          lembrarFiltros={filtrosLembrados !== null} aoMudarLembrancaDosFiltros={mudarLembrancaDosFiltros}
          erroAoLembrarFiltros={erroAoLembrarFiltros}
          aoMudarLembranca={(lembrar) => {
            salvarPreferenciaDoTamanho(lembrar);
            definirLembrarTamanho(lembrar);
          }}
          aoMudarMinimizacao={(minimizar) => {
            salvarMinimizarAoFechar(minimizar);
            definirMinimizarAoFechar(minimizar);
          }} />}
        aoRestaurar={() => definirGeracaoDoProgresso((atual) => atual + 1)}
        armazenamento={(
          <section className="painel pacotes-locais-configuracoes" aria-labelledby="titulo-pacotes-locais">
            <h3 id="titulo-pacotes-locais">Pacotes locais</h3>
            <p>Instale pacotes opcionais para adicionar guias, mapas e checklists ao dispositivo.</p>
            {catalogo.estado === 'carregando' && <p role="status">Carregando pacotes…</p>}
            {catalogo.estado === 'erro' && (
              <>
                <p role="alert">{catalogo.mensagem}</p>
                <button className="botao botao-secundario" type="button" onClick={recarregarCatalogo}>Tentar novamente</button>
              </>
            )}
            {catalogo.estado === 'pronto' && (
              <button className="botao botao-secundario" type="button" onClick={selecionarArquivo} disabled={ocupacao !== null}>
                {ocupacao === 'instalando' ? 'Instalando pacote…' : 'Instalar pacote'}
              </button>
            )}
          </section>
        )} />
    );
  } else if (paginaSaibaMais) {
    conteudoPrincipal = <SaibaMais secao={new URLSearchParams(parametros).get('secao')} titulo={tituloPagina} />;
  } else if (tituloEmManutencao) {
    titulo = tituloEmManutencao;
    conteudoPrincipal = (
      <section className="painel aviso-de-manutencao" aria-labelledby="titulo-manutencao">
        <Icone nome="informacao" />
        <div>
          <h2 id="titulo-manutencao">Em manutenção</h2>
          <p>Estamos preparando esta seção para uma atualização futura. Fique de olho no sino para acompanhar as novidades quando as notificações forem liberadas.</p>
        </div>
      </section>
    );
  } else if (guiaOficial) {
    conteudoPrincipal = <FichaDoGuiaOficial key={`${guiaOficial}:${geracaoDoProgresso}`} id={guiaOficial}
      titulo={tituloPagina} caminhoDeVolta={caminhoDeVolta} destino={destino} />;
  } else if (paginaCuphead) {
    conteudoPrincipal = <FichaDoCuphead key={geracaoDoProgresso} titulo={tituloPagina} caminhoDeVolta={caminhoDeVolta}
      destino={destino} mostrarGuia={destino?.secao === 'guia'} />;
  } else if (paginaSilentHill) {
    conteudoPrincipal = <FichaDoSilentHill key={geracaoDoProgresso} titulo={tituloPagina} caminhoDeVolta={caminhoDeVolta}
      destino={destino} mostrarGuia={destino?.secao === 'guia'} />;
  } else if (paginaPiloto && jogoEncontrado && temConquistasSteam(jogoEncontrado)) {
    conteudoPrincipal = <FichaDoPiloto key={geracaoDoProgresso} jogo={jogoEncontrado}
      titulo={tituloPagina} caminhoDeVolta={caminhoDeVolta} destino={destino}
      conquistaSelecionada={conquistaSelecionada} definicoes={definicoesSteam} temPacote={Boolean(pacoteDoPiloto)}
      pacoteInstalado={mostrarPacoteDoPiloto && pacoteDoPiloto ? (
        <section className="conteudo-local-jogo-online" aria-label="Conteúdo disponível neste dispositivo">
          {aviso?.identificadorJogo === pacoteDoPiloto.jogo.identificador && (
            <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</p>
          )}
          {renderizarDetalhes(pacoteDoPiloto)}
        </section>
      ) : undefined} />;
  } else if (paginaDoCatalogo) {
    conteudoPrincipal = <PaginaDoJogoOnline key={pagina} identificador={identificadorOnline}
      encontrado={jogoEncontrado} titulo={tituloPagina} />;
  } else if (paginaCatalogo) {
    conteudoPrincipal = <CatalogoOnline campo={campoBuscaCatalogo} texto={textoDoCatalogo} aoEditar={definirTextoDoCatalogo} termoAplicado={consulta.termo}
      plataforma={consulta.plataforma} aoBuscar={filtrarCatalogo} lista={lista} pacotes={pacotes} colecao={colecaoAberta}
      rolagemAutomatica={rolagemAutomatica && efeitosVisuais !== 'reduzido'} qualidadeDasCapas={qualidadeDasCapas} />;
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
      renderizarDetalhes(pacote)
    ) : <p className="estado-abertura">Este jogo não está instalado neste computador.</p>;
  } else {
    conteudoPrincipal = (
      <Catalogo
        pacotes={catalogo.pacotes}
        filtros={filtros}
        aoFiltrar={definirFiltros}
        aoSelecionarArquivo={selecionarArquivo}
        instalando={ocupacao === 'instalando'}
      />
    );
  }

  return (
    <>
      <div className={comNavegacaoLateral ? 'estrutura-inicio' : undefined} data-efeitos-visuais={efeitosVisuais}>
        <BarraDeNavegacao caminhoDeVolta={paginaDoCatalogo ? caminhoDeVolta : undefined}>
          <ControlesDaJanela lembrarTamanho={lembrarTamanho} minimizarAoFechar={minimizarAoFechar} />
        </BarraDeNavegacao>
        {comNavegacaoLateral ? (
          <NavegacaoDoInicio caminhoAtivo={caminhoAtivoNaLateral} aoPular={() => areaPrincipal.current?.focus()} />
        ) : (
          <header className="cabecalho">
            <div className="largura cabecalho-conteudo">
              <a className="marca" href={caminhoDoInicio}>
                <span className="emblema" aria-hidden="true" />
                Casa da Platina
              </a>
              <div className="cabecalho-acoes">
                <a className="botao botao-secundario" aria-current={paginaSteam ? 'page' : undefined} href={caminhoDaSteam}>Steam</a>
                <a className="botao botao-secundario" href={caminhoDasConfiguracoes}>Configurações</a>
                {!paginaSteam && catalogo.estado === 'pronto' && catalogo.pacotes.length > 0 && (
                  <button className="botao botao-principal" type="button" onClick={selecionarArquivo} disabled={ocupacao !== null}>
                    {ocupacao === 'instalando' ? 'Instalando pacote…' : 'Instalar pacote'}
                  </button>
                )}
              </div>
            </div>
          </header>
        )}

        <main ref={areaPrincipal} tabIndex={-1}
          className={paginaCatalogo ? 'pagina-inicio pagina-descoberta' : paginaPiloto || paginaSilentHill || paginaCuphead || guiaOficial ? 'pagina-inicio pagina-ficha' : paginaDoCatalogo ? 'pagina-inicio pagina-catalogo-online'
          : paginaGuias ? 'pagina-inicio pagina-guias' : comNavegacaoLateral ? 'pagina-inicio' : 'largura pagina'}>
          {(paginaDeJogo || paginaSteam) && (
            <a className="voltar-catalogo" href={caminhoDeVolta}>
              <span aria-hidden="true">← </span>{textoDeVoltaDoJogo(caminhoDeVolta)}
            </a>
          )}
          {!paginaGuias && !paginaDoCatalogo && !paginaProgresso && !paginaConfiguracoes && !paginaSaibaMais && !paginaMapas && (
            <h1 ref={tituloPagina} tabIndex={-1} className={paginaInicio ? 'titulo-pagina-inicio' : undefined}>
              {paginaCatalogo && <Icone nome="catalogo" />}{titulo}
            </h1>
          )}
          {!paginaSteam && !tituloEmManutencao && aviso?.identificadorJogo === identificadorJogo && (
            <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</p>
          )}
          {erroAoLembrarFiltros && (paginaCatalogo || paginaGuias) && (
            <p className="aviso aviso-erro" role="alert">Não foi possível guardar os filtros neste dispositivo.</p>
          )}
          {conteudoPrincipal}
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

if (!window.location.hash) {
  window.history.replaceState(window.history.state, '', lerPaginaDeAbertura().caminho);
}

createRoot(elementoAplicativo).render(
  <StrictMode>
    <ProvedorDoRastreamentoSteam><Aplicativo /></ProvedorDoRastreamentoSteam>
  </StrictMode>,
);
