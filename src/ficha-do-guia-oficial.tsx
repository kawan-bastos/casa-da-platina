import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { usarEstadoDoCatalogoDeGuias, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { valorDaDificuldade, valorDoTempo } from './comparacoes-de-platina';
import { BuscaDeConquistasDaFicha, CartaoDeConquistaDaFicha, ControlesDeConquistasDaFicha, IconeDaConquista,
  ListaDeConquistasDaFicha, type FiltroDeConquistas } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFichaOficial, origemDaFicha, type DestinoDoJogo } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import { focarNoGuia } from './estrutura-do-guia';
import { lerFichaOficial, type ConquistaDaFicha, type DadosDaFichaOficial, type EdicaoDaFicha } from './formato-do-guia-oficial';
import { GuiaOficial } from './interface-do-guia-oficial';
import { usarPublicacaoDoGuia } from './guia-online';
import { Icone } from './inicio';
import { MapaDaFichaOficial } from './mapa-da-ficha-oficial';
import { usarMapaOficial } from './mapa-online';
import { appSteamDoGuiaOficial, chaveDaEdicaoDoGuiaOficial, conquistasDaEdicaoOficial, conquistasSteamDaFichaOficial,
  edicaoDoGuiaOficial, identificadorDoProgressoDoGuiaOficial, idSteamDoAShortHike, lerEdicaoDoGuiaOficial,
  listasDaEdicaoOficial } from './progresso-do-guia-oficial';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, useEdicoesAtivasDosGuiasOficiais, useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { GaleriaDoJogo } from './visao-geral-do-piloto';
import './guia-do-piloto.css';

type PropriedadesDaFicha = { id: string; destino?: DestinoDoJogo; titulo: Ref<HTMLHeadingElement>; caminhoDeVolta: string };
const dataDaNota = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });

export function FichaDoGuiaOficial(propriedades: PropriedadesDaFicha) {
  const { id, titulo } = propriedades;
  const { catalogo, estado, recarregar } = usarEstadoDoCatalogoDeGuias();
  const entrada = catalogo.find((item) => item.id === id && item.ficha?.formato === 1);
  if (entrada) return <FichaComPacote {...propriedades} entrada={entrada} />;
  return <section className="estado-vazio">
    <h1 ref={titulo} tabIndex={-1}>Guia de Platina</h1>
    {estado === 'carregando' ? <p role="status">Consultando o catálogo de guias…</p> : <>
      <p>{estado === 'erro' ? 'Não foi possível consultar o catálogo de guias.' : 'Este guia não está disponível no catálogo.'}</p>
      <button className="botao botao-secundario" type="button" onClick={recarregar}>Consultar novamente</button>
    </>}
  </section>;
}

function FichaComPacote({ entrada, ...propriedades }: PropriedadesDaFicha & { entrada: EntradaDeGuiaOnline }) {
  const { dados, erro, recarregar } = usarPublicacaoDoGuia(entrada.id, 2, entrada, lerFichaOficial);
  if (dados) return <FichaComEdicao {...propriedades} entrada={entrada} dados={dados} />;
  return <section className="estado-vazio">
    <h1 ref={propriedades.titulo} tabIndex={-1}>{entrada.titulo}</h1>
    {erro ? <>
      <p role="alert">Não foi possível abrir o pacote do guia.</p>
      <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar novamente</button>
    </> : <p role="status">Carregando guia…</p>}
  </section>;
}

type PropriedadesDaEdicao = PropriedadesDaFicha & { entrada: EntradaDeGuiaOnline; dados: DadosDaFichaOficial };

function FichaComEdicao(propriedades: PropriedadesDaEdicao) {
  const { id, dados, destino } = propriedades;
  const [escolha, definirEdicao] = useState(() => {
    const edicao = destino?.secao === 'roteiro' ? destino.edicao : undefined;
    return edicao && dados.edicoes.some(({ id }) => id === edicao) ? edicao : lerEdicaoDoGuiaOficial(id);
  });
  const edicao = edicaoDoGuiaOficial(dados, escolha);
  const seletorEmFoco = useRef(false);
  useLayoutEffect(() => {
    if (seletorEmFoco.current) document.querySelector<HTMLInputElement>('input[name="edicao-guia-oficial"]:checked')?.focus();
    seletorEmFoco.current = false;
  }, [edicao.id]);
  function escolher(novaEdicao: string) {
    if (novaEdicao === edicao.id) return;
    seletorEmFoco.current = Boolean(document.activeElement?.closest('.plataformas-guia-publicado'));
    definirEdicao(novaEdicao);
    try { localStorage.setItem(chaveDaEdicaoDoGuiaOficial(id), novaEdicao); } catch { /* A escolha continua nesta sessão. */ }
  }
  return <ConteudoDaFicha key={edicao.id} {...propriedades} edicao={edicao} escolher={escolher} />;
}

function ConteudoDaFicha({ id, entrada, dados, titulo, destino, caminhoDeVolta, edicao, escolher }: PropriedadesDaEdicao & {
  edicao: EdicaoDaFicha; escolher: (id: string) => void;
}) {
  const origem = origemDaFicha(caminhoDeVolta);
  const paginas = [
    { alvo: 'geral', rotulo: 'Visão geral', href: caminhoDaFichaOficial(id, undefined, origem) },
    { alvo: 'conquistas', rotulo: 'Conquistas', href: caminhoDaFichaOficial(id, { secao: 'conquistas' }, origem) },
    { alvo: 'guia', rotulo: 'Guia de Platina', href: caminhoDaFichaOficial(id, { secao: 'guia' }, origem) },
  ];
  const entradaDoMapa = entrada.mapa?.formato === 2 ? entrada.mapa : undefined;
  if (entradaDoMapa) paginas.push({ alvo: 'mapa', rotulo: 'Mapa interativo', href: caminhoDaFichaOficial(id, { secao: 'mapa' }, origem) });
  const aba = !destino ? 'geral' : destino.secao === 'conquistas' ? 'conquistas'
    : destino.secao === 'mapa' && entradaDoMapa ? 'mapa' : 'guia';
  const guiaOuMapa = aba === 'guia' || aba === 'mapa';
  const { dados: mapa, erro: erroDoMapa, recarregar: recarregarMapa } = usarMapaOficial(id, guiaOuMapa ? entradaDoMapa : undefined);
  const conquistas = conquistasDaEdicaoOficial(dados, edicao.id);
  const listas = listasDaEdicaoOficial(dados, edicao.id);
  const progresso = useProgressoDoJogo(identificadorDoProgressoDoGuiaOficial(id, edicao.id), true);
  const appSteam = appSteamDoGuiaOficial(id, edicao.id);
  const { estado: rastreamento, ativo: platinaSteamAtiva } = useRastreamentoSteam(idSteamDoAShortHike);
  const edicoesAtivas = useEdicoesAtivasDosGuiasOficiais();
  const platinaAtiva = appSteam ? platinaSteamAtiva : edicoesAtivas.get(id)?.includes(edicao.id);
  const sincronizadas = appSteam ? conquistasSteamDaFichaOficial(conquistas, rastreamento?.desbloqueios) : undefined;
  const marcadas = sincronizadas ?? new Set(progresso.estado.estado === 'pronto' ? progresso.estado.progresso.conquistas_concluidas : []);
  const mostrarContagem = appSteam ? Boolean(rastreamento?.desbloqueios) : progresso.estado.estado === 'pronto';
  const conquistaSelecionada = destino?.secao === 'conquistas' ? destino.conquista : undefined;
  const jogo = { titulo: entrada.titulo, plataformas: entrada.plataformas, edicao: null, slug: id,
    id_capa: null, id_arte: null, id_aplicativo_steam: null };
  const arte = entrada.ficha?.arte ?? dados.arte;
  const capa = entrada.ficha?.imagem ?? dados.capa;
  const plataformas = entrada.plataformas.join(' · ');
  const acao = appSteam ? <AcaoDaPlatina idAplicativo={appSteam} plataforma="steam" />
    : <AcaoDaPlatina fichaOficial={id} plataforma={edicao.id} />;
  const etapaSalva = progresso.estado.estado === 'pronto' ? progresso.estado.progresso.etapa_atual : null;
  const etapa = dados.capitulos.find((capitulo) => capitulo.id === etapaSalva)?.id;
  const retomada = etapa || platinaAtiva ? caminhoDaFichaOficial(id, { secao: 'roteiro', edicao: edicao.id, etapa }, origem) : undefined;
  return <div className={`ficha-piloto ${guiaOuMapa ? 'ficha-piloto-com-guia' : 'ficha-piloto-com-historico'}${aba === 'mapa' ? ' ficha-piloto-com-mapa' : ''}`}>
    {guiaOuMapa ? <TopoDaFichaDoGuia titulo={entrada.titulo} tituloRef={titulo} arte={arte}
      capa={capa} plataformas={plataformas}>{acao}</TopoDaFichaDoGuia>
      : <DestaqueDoJogo jogo={jogo} tituloRef={titulo} classe="destaque-ficha" contexto={plataformas}
        imagens={{ capa, destaque: arte }} usarCapaComoFundo={false}>
        {acao}
        {retomada && <LinkDeRetomada rotulo="Retomar roteiro" href={retomada} />}
      </DestaqueDoJogo>}
    <AbasDaFicha abas={paginas} selecionada={aba} />
    <div className={aba === 'mapa' ? 'conteudo-ficha conteudo-ficha-com-mapa-oficial' : 'conteudo-ficha'}>
      {appSteam && (aba === 'geral' || aba === 'conquistas') && <SituacaoDaPlatinaSteam idAplicativo={appSteam} />}
      {aba === 'geral' && <div className="blocos-visao-jogo">
        {Boolean(dados.capturas?.length) && <section className="painel galeria-visao-jogo">
          <h2><Icone nome="imagem" /> Capturas do jogo</h2>
          <GaleriaDoJogo capturas={dados.capturas!.map(({ imagem, descricao }) => ({ incluida: imagem, descricao }))} />
        </section>}
        <section className="secao-visao-jogo"><h2><Icone nome="livro" /> Sobre o jogo</h2><p>{dados.descricao}</p></section>
        <section className="secao-visao-jogo"><h2><Icone nome="trofeu" /> Sobre a platina</h2>
          <dl className="estatisticas-visao-jogo">
            <div><dt>Dificuldade estimada</dt><dd>{valorDaDificuldade(entrada.estimativas.dificuldade)}</dd></div>
            <div><dt>Tempo estimado</dt><dd>{valorDoTempo(entrada.estimativas.tempo)}</dd></div>
            <div><dt>Perdíveis</dt><dd>{entrada.semPerdiveis ? 'Não' : 'Sim'}</dd></div>
          </dl>
          {dados.sobrePlatina?.map((texto) => <p key={texto}>{texto}</p>)}
        </section>
        <ConquistasOficiais conquistas={conquistas} marcadas={marcadas} resumida href={paginas[1].href} />
      </div>}
      {aba === 'conquistas' && <ConquistasOficiais key={conquistaSelecionada} conquistas={conquistas} marcadas={marcadas}
        alvo={conquistaSelecionada} mostrarContagem={mostrarContagem} />}
      {aba === 'guia' && <GuiaOficial id={id} dados={dados} edicao={edicao} escolher={escolher} progresso={progresso}
        destino={destino} origem={origem} conquistas={conquistas} listas={listas} marcadas={marcadas} sincronizadas={sincronizadas}
        mostrarContagem={mostrarContagem} mapa={mapa} />}
      {aba === 'mapa' && (mapa
        ? <MapaDaFichaOficial id={id} edicao={edicao.id} mapa={mapa} dados={dados} listas={listas} conquistas={conquistas}
          origem={origem} marcador={destino?.secao === 'mapa' ? destino.marcador : undefined}
          etapaAtual={etapaSalva} />
        : erroDoMapa ? <div className="aviso aviso-erro" role="alert">
          <p>Não foi possível abrir o pacote do mapa.</p>
          <button className="botao botao-secundario" type="button" onClick={recarregarMapa}>Tentar novamente</button>
        </div> : <p role="status">Carregando mapa…</p>)}
    </div>
    {!guiaOuMapa && <aside className="lateral-ficha"><section className="painel painel-ficha">
      <h2><Icone nome="informacao" /> Informações do jogo</h2>
      <dl className="informacoes-ficha">
        <div><dt>Plataformas</dt><dd>{plataformas}</dd></div>
        {dados.informacoes?.map(({ titulo, texto }) => <div key={titulo}><dt>{titulo}</dt><dd>{texto}</dd></div>)}
      </dl>
      {Boolean(dados.fontes?.length) && <details className="fontes-ficha">
        <summary>Fontes</summary>
        {dados.fontes?.map((fonte) => <ConsultaExterna key={fonte.endereco} publica endereco={fonte.endereco}>
          {fonte.titulo}
        </ConsultaExterna>)}
      </details>}
    </section></aside>}
    {aba === 'geral' && Boolean(dados.atualizacoes?.length) && <section className="secao-visao-jogo historico-visao-jogo">
      <h2><Icone nome="lista" /> Histórico de atualizações</h2>
      <ul>{dados.atualizacoes!.map((nota) => <li key={nota.endereco}>
        <strong>{nota.titulo}</strong>{' · '}<time dateTime={nota.data}>{dataDaNota.format(new Date(nota.data))}</time>
        {nota.resumo && <p>{nota.resumo}</p>}
        <p><ConsultaExterna publica endereco={nota.endereco}>Ler publicação oficial</ConsultaExterna></p>
      </li>)}</ul>
    </section>}
  </div>;
}

function ConquistasOficiais({ conquistas, marcadas, alvo, resumida = false, href, mostrarContagem = false }: {
  conquistas: ConquistaDaFicha[]; marcadas: ReadonlySet<string>; alvo?: string; resumida?: boolean; href?: string; mostrarContagem?: boolean;
}) {
  const [busca, definirBusca] = useState('');
  const [filtro, definirFiltro] = useState<FiltroDeConquistas>('todas');
  const [semSpoilers, definirSemSpoilers] = useState(true);
  const termo = normalizarTextoDeBusca(busca);
  const temOcultas = conquistas.some(({ oculta }) => oculta);
  const filtradas = conquistas.filter((meta) => {
    if (meta.oculta && (resumida || (semSpoilers && meta.id !== alvo))) return false;
    if (filtro !== 'todas' && marcadas.has(meta.id) !== (filtro === 'alcancadas')) return false;
    return !termo || normalizarTextoDeBusca(`${meta.titulo} ${meta.descricao}`).includes(termo);
  });
  const visiveis = resumida ? filtradas.slice(0, 2) : filtradas;
  useEffect(() => { if (alvo) focarNoGuia(`ficha-conquista-${alvo}`); }, [alvo]);
  return <section className="definicoes-conquistas-steam conquistas-steam-completas" aria-labelledby="titulo-conquistas-oficiais">
    <header className="cabecalho-conquistas-steam">
      <h2 id="titulo-conquistas-oficiais"><Icone nome="trofeu" /> Conquistas</h2>
      {!resumida && conquistas.length > 0 && <BuscaDeConquistasDaFicha rotulo="Buscar conquistas" valor={busca} aoBuscar={definirBusca} />}
    </header>
    {!resumida && conquistas.length > 0 && <>
      {mostrarContagem && <p role="status">{conquistas.filter(({ id }) => marcadas.has(id)).length} de {conquistas.length} desbloqueadas</p>}
      <ControlesDeConquistasDaFicha filtro={filtro} aoFiltrar={definirFiltro}
        spoilers={temOcultas ? { ocultar: semSpoilers, aoAlternar: definirSemSpoilers } : undefined} />
    </>}
    {visiveis.length ? <ListaDeConquistasDaFicha>{visiveis.map((meta) => <CartaoDeConquistaDaFicha key={meta.id}
      id={`ficha-conquista-${meta.id}`} titulo={meta.titulo} descricao={meta.descricao}
      icone={<IconeDaConquista publica arquivo={meta.icone ?? null} pendente={!marcadas.has(meta.id)} />}>
      {marcadas.has(meta.id) && <small>Concluída</small>}
    </CartaoDeConquistaDaFicha>)}</ListaDeConquistasDaFicha> : <p role="status">{termo ? 'Nenhuma conquista encontrada.'
      : filtro === 'alcancadas' ? 'Nenhuma conquista alcançada para exibir.'
        : filtro === 'pendentes' ? 'Nenhuma conquista pendente para exibir.' : 'Nenhuma conquista visível nesta edição.'}</p>}
    {resumida && href && conquistas.length > 0 && <a className="ligacao-inicio" href={href}>Ver todas as conquistas</a>}
  </section>;
}
