import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { usarEstadoDoCatalogoDeGuias, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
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
  edicaoDoGuiaOficial, identificadorDoProgressoDoGuiaOficial, idDoGuiaDeAShortHike, idSteamDoAShortHike, lerEdicaoDoGuiaOficial,
  listasDaEdicaoOficial } from './progresso-do-guia-oficial';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, useEdicoesAtivasDosGuiasOficiais, useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { InformacoesDoJogo, medirConquistasDoJogoBase, NotasDaFicha, VisaoGeralDaFicha } from './visao-geral-da-ficha';
import './guia-do-piloto.css';

type PropriedadesDaFicha = { id: string; destino?: DestinoDoJogo; titulo: Ref<HTMLHeadingElement>; caminhoDeVolta: string };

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
  const edicaoSteam = dados.edicoes.find((item) => item.plataforma === 'steam');
  const jogo = { titulo: entrada.titulo, plataformas: entrada.plataformas, edicao: null, slug: id,
    id_capa: null, id_arte: null, id_aplicativo_steam: (edicaoSteam && appSteamDoGuiaOficial(id, edicaoSteam.id)) ?? null };
  const arte = entrada.ficha?.arte ?? dados.arte;
  const capa = entrada.ficha?.imagem ?? dados.capa;
  const plataformas = entrada.plataformas.join(' · ');
  const acao = appSteam ? <AcaoDaPlatina idAplicativo={appSteam} plataforma="steam" />
    : <AcaoDaPlatina fichaOficial={id} plataforma={edicao.id} />;
  const etapaSalva = progresso.estado.estado === 'pronto' ? progresso.estado.progresso.etapa_atual : null;
  const etapa = dados.capitulos.find((capitulo) => capitulo.id === etapaSalva);
  const retomada = etapa || platinaAtiva ? caminhoDaFichaOficial(id, { secao: 'roteiro', edicao: edicao.id, etapa: etapa?.id }, origem) : undefined;
  const informacoes = [{ titulo: 'Plataformas', texto: plataformas }, ...(dados.informacoes ?? [])];
  if (aba === 'geral') {
    const capturas = id === idDoGuiaDeAShortHike && (dados.capturas?.length ?? 0) < 4
      ? shortHikeIncluido.ficha.capturas
      : dados.capturas;
    const objetivos = conquistas.map((meta) => ({ identificador: meta.id, dlc: meta.expansao ?? null }));
    const expansoes = dados.expansoes.filter(({ id }) => conquistas.some(({ expansao }) => expansao === id));
    const conquistasPorPlataforma = dados.edicoes.flatMap(({ id, rotulo, plataforma, platina }) => {
      const lista = conquistasDaEdicaoOficial(dados, id);
      if (!lista.length) return [];
      const base = lista.filter((meta) => !meta.expansao && meta.id !== platina).length;
      const unidade = plataforma === 'playstation' ? 'troféus' : 'conquistas';
      return [<p key={id}><strong>{rotulo}.</strong> {base} {unidade} no jogo base
        {base < lista.length && ` · ${lista.length} na lista completa`}.</p>];
    });
    return <VisaoGeralDaFicha jogo={jogo} tituloRef={titulo} contexto={plataformas} imagens={{ capa, destaque: arte }} abas={paginas}
      descricao={[dados.descricao]} capturas={capturas?.map(({ imagem, descricao }) => ({ incluida: imagem, descricao }))}
      informacoes={informacoes} fontes={dados.fontes}
      historico={dados.atualizacoes?.length ? <NotasDaFicha notas={dados.atualizacoes} /> : undefined}
      acaoDaPlatina={acao} retomada={retomada ? { href: retomada, etapa: etapa?.titulo } : undefined}
      platina={{
        estimativas: entrada.estimativas, escopoDoTempo: dados.expansoes.length ? undefined : 'Jogo base',
        temPerdiveis: !entrada.semPerdiveis, plataforma: edicao.rotulo,
        unidade: edicao.plataforma === 'playstation' ? 'troféus' : 'conquistas',
        progresso: medirConquistasDoJogoBase(objetivos, mostrarContagem ? marcadas : undefined, edicao.platina),
        integracao: appSteam && <SituacaoDaPlatinaSteam idAplicativo={appSteam} />,
        conquistasPorPlataforma: conquistasPorPlataforma.length > 0 && conquistasPorPlataforma,
        expansoes: expansoes.length > 0 && expansoes.map(({ id, titulo }) => <p key={id}><strong>{titulo}</strong>
          {' · '}{conquistas.filter(({ expansao }) => expansao === id).length} objetivos nesta edição</p>),
      }} />;
  }
  return <div className={`ficha-piloto${guiaOuMapa ? ' ficha-piloto-com-guia' : ''}${aba === 'mapa' ? ' ficha-piloto-com-mapa' : ''}`}>
    {guiaOuMapa ? <TopoDaFichaDoGuia titulo={entrada.titulo} tituloRef={titulo} arte={arte}
      capa={capa} plataformas={plataformas}>{acao}</TopoDaFichaDoGuia>
      : <DestaqueDoJogo jogo={jogo} tituloRef={titulo} classe="destaque-ficha" contexto={plataformas}
        imagens={{ capa, destaque: arte }} usarCapaComoFundo={false}>
        {acao}
        {retomada && <LinkDeRetomada rotulo="Retomar roteiro" href={retomada} />}
      </DestaqueDoJogo>}
    <AbasDaFicha abas={paginas} selecionada={aba} />
    <div className={aba === 'mapa' ? 'conteudo-ficha conteudo-ficha-com-mapa-oficial' : 'conteudo-ficha'}>
      {appSteam && aba === 'conquistas' && <SituacaoDaPlatinaSteam idAplicativo={appSteam} />}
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
      <InformacoesDoJogo informacoes={informacoes} />
      {Boolean(dados.fontes?.length) && <details className="fontes-ficha">
        <summary>Fontes</summary>
        {dados.fontes?.map((fonte) => <ConsultaExterna key={fonte.endereco} publica endereco={fonte.endereco}>
          {fonte.titulo}
        </ConsultaExterna>)}
      </details>}
    </section></aside>}
  </div>;
}

function ConquistasOficiais({ conquistas, marcadas, alvo, mostrarContagem = false }: {
  conquistas: ConquistaDaFicha[]; marcadas: ReadonlySet<string>; alvo?: string; mostrarContagem?: boolean;
}) {
  const [busca, definirBusca] = useState('');
  const [filtro, definirFiltro] = useState<FiltroDeConquistas>('todas');
  const [semSpoilers, definirSemSpoilers] = useState(true);
  const termo = normalizarTextoDeBusca(busca);
  const temOcultas = conquistas.some(({ oculta }) => oculta);
  const visiveis = conquistas.filter((meta) => {
    if (meta.oculta && semSpoilers && meta.id !== alvo) return false;
    if (filtro !== 'todas' && marcadas.has(meta.id) !== (filtro === 'alcancadas')) return false;
    return !termo || normalizarTextoDeBusca(`${meta.titulo} ${meta.descricao}`).includes(termo);
  });
  useEffect(() => { if (alvo) focarNoGuia(`ficha-conquista-${alvo}`); }, [alvo]);
  return <section className="definicoes-conquistas-steam conquistas-steam-completas" aria-labelledby="titulo-conquistas-oficiais">
    <header className="cabecalho-conquistas-steam">
      <h2 id="titulo-conquistas-oficiais"><Icone nome="trofeu" /> Conquistas</h2>
      {conquistas.length > 0 && <BuscaDeConquistasDaFicha rotulo="Buscar conquistas" valor={busca} aoBuscar={definirBusca} />}
    </header>
    {conquistas.length > 0 && <>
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
  </section>;
}
