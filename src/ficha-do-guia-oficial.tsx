import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import { LinkDeRetomada } from './botao-de-retomada';
import { usarEstadoDoCatalogoDeGuias, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { caminhoDaFichaOficial, origemDaFicha, type DestinoDoJogo } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import { FichaDeConquistas } from './ficha-de-conquistas';
import { fichasOficiaisIncluidas } from './fichas-oficiais-incluidas';
import { lerFichaOficial, type DadosDaFichaOficial, type EdicaoDaFicha } from './formato-do-guia-oficial';
import { GuiaOficial } from './interface-do-guia-oficial';
import { usarPublicacaoDoGuia } from './guia-online';
import { MapaDaFichaOficial } from './mapa-da-ficha-oficial';
import { usarMapaOficial, type MapaPublicado } from './mapa-online';
import { mapasOficiaisIncluidos } from './mapas-oficiais-incluidos';
import { chaveDaEdicaoDoGuiaOficial, conquistasDaEdicaoOficial, conquistasSteamDaFichaOficial,
  edicaoDoGuiaOficial, identificadorDoProgressoDoGuiaOficial, idDoGuiaDeAShortHike, lerEdicaoDoGuiaOficial,
  listasDaEdicaoOficial } from './progresso-do-guia-oficial';
import type { EntradaDaFicha } from './rascunho-editorial';
import { AcaoDaPlatina, AcaoDaPlatinaLocal, SituacaoDaPlatinaSteam, useEdicoesAtivasDosGuiasOficiais, useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo, type ProgressoEmMemoria } from './usar-progresso-do-jogo';
import { medirConquistasDoJogoBase, NotasDaFicha, VisaoGeralDaFicha } from './visao-geral-da-ficha';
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
  const incluida = fichasOficiaisIncluidas.get(entrada.id);
  const publicacao = usarPublicacaoDoGuia(entrada.id, 2, entrada, lerFichaOficial, undefined, incluida);
  const { erro, recarregar } = publicacao;
  const dados = publicacao.dados ?? incluida;
  if (dados) return <FichaComEdicao {...propriedades} entrada={entrada} dados={dados} />;
  return <section className="estado-vazio">
    <h1 ref={propriedades.titulo} tabIndex={-1}>{entrada.titulo}</h1>
    {erro ? <>
      <p role="alert">Não foi possível abrir o pacote do guia.</p>
      <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar novamente</button>
    </> : <p role="status">Carregando guia…</p>}
  </section>;
}

type PropriedadesDaEdicao = PropriedadesDaFicha & { dados: DadosDaFichaOficial } & (
  | { entrada: EntradaDeGuiaOnline; editorial?: undefined }
  | { entrada: EntradaDaFicha; editorial: { mapa?: MapaPublicado } }
);

export function FichaComEdicao(propriedades: PropriedadesDaEdicao) {
  const { id, dados, destino, editorial } = propriedades;
  const [memoria] = useState<ProgressoEmMemoria | undefined>(() => editorial ? new Map() : undefined);
  const [ativas, definirAtivas] = useState<string[]>([]);
  const [escolha, definirEdicao] = useState(() => {
    const edicao = destino?.secao === 'roteiro' ? destino.edicao : undefined;
    return edicao && dados.edicoes.some(({ id }) => id === edicao) ? edicao : editorial ? null : lerEdicaoDoGuiaOficial(id);
  });
  const edicao = dados.edicoes.length ? edicaoDoGuiaOficial(dados, escolha) : undefined;
  const seletorEmFoco = useRef(false);
  useLayoutEffect(() => {
    if (seletorEmFoco.current) document.querySelector<HTMLInputElement>('input[name="edicao-guia-oficial"]:checked')?.focus();
    seletorEmFoco.current = false;
  }, [edicao?.id]);
  function escolher(novaEdicao: string) {
    if (novaEdicao === edicao?.id) return;
    seletorEmFoco.current = Boolean(document.activeElement?.closest('.plataformas-guia-publicado'));
    definirEdicao(novaEdicao);
    if (editorial) return;
    try { localStorage.setItem(chaveDaEdicaoDoGuiaOficial(id), novaEdicao); } catch { /* A escolha continua nesta sessão. */ }
  }
  if (!propriedades.editorial) {
    return edicao ? <FichaPublicada key={edicao.id} {...propriedades} edicao={edicao} escolher={escolher} /> : null;
  }
  const platinaAtiva = edicao && ativas.includes(edicao.id);
  const acao = edicao && <AcaoDaPlatinaLocal ativa={Boolean(platinaAtiva)} carregado ocupado={false} alterar={async (ativa) => {
    definirAtivas((atual) => ativa ? [...atual, edicao.id] : atual.filter((item) => item !== edicao.id));
    return true;
  }} />;
  return <>
    {edicao && dados.edicoes.length > 1 && (!destino || destino.secao === 'conquistas' || destino.secao === 'mapa') && <label className="edicao-editorial">
      Edição <select value={edicao.id} onChange={(evento) => escolher(evento.target.value)}>
        {dados.edicoes.map(({ id, rotulo }) => <option key={id} value={id}>{rotulo}</option>)}
      </select>
    </label>}
    <ConteudoDaFicha key={edicao?.id} {...propriedades} edicao={edicao} escolher={escolher}
      mapa={propriedades.editorial.mapa} memoria={memoria} platinaAtiva={platinaAtiva} acao={acao} />
  </>;
}

type PropriedadesDoConteudo = PropriedadesDaEdicao & {
  edicao: EdicaoDaFicha; escolher: (id: string) => void;
};

function FichaPublicada(propriedades: PropriedadesDoConteudo & { entrada: EntradaDeGuiaOnline }) {
  const { id, entrada, edicao, destino } = propriedades;
  const guiaOuMapa = destino && destino.secao !== 'conquistas';
  const entradaDoMapa = entrada.mapa?.formato === 2 ? entrada.mapa : undefined;
  const { dados: mapa, erro: erroDoMapa, recarregar: recarregarMapa } = usarMapaOficial(
    id, guiaOuMapa ? entradaDoMapa : undefined, undefined, guiaOuMapa ? mapasOficiaisIncluidos.get(id) : undefined,
  );
  const appSteam = edicao.steam?.appId;
  const { estado: rastreamento, ativo: platinaSteamAtiva } = useRastreamentoSteam(appSteam ?? null);
  const edicoesAtivas = useEdicoesAtivasDosGuiasOficiais();
  const platinaAtiva = appSteam ? platinaSteamAtiva : edicoesAtivas.get(id)?.includes(edicao.id);
  const sincronizadas = conquistasSteamDaFichaOficial(edicao.steam, rastreamento);
  const acao = appSteam ? <AcaoDaPlatina idAplicativo={appSteam} plataforma="steam" />
    : <AcaoDaPlatina fichaOficial={id} plataforma={edicao.id} />;
  const integracao = appSteam ? <>
    <SituacaoDaPlatinaSteam idAplicativo={appSteam} progressoConfirmado={Boolean(sincronizadas)} />
    {rastreamento?.desbloqueios && !sincronizadas && <p role="status">
      A lista deste guia não corresponde às conquistas disponíveis no cache da Steam.
    </p>}
  </> : undefined;
  return <ConteudoDaFicha {...propriedades} mapa={mapa} temMapa={Boolean(entradaDoMapa)} erroDoMapa={erroDoMapa} recarregarMapa={recarregarMapa}
    platinaAtiva={platinaAtiva} sincronizadas={sincronizadas} acao={acao} integracao={integracao} />;
}

function ConteudoDaFicha({ id, entrada, dados, titulo, destino, caminhoDeVolta, edicao, escolher, mapa, temMapa = Boolean(mapa), erroDoMapa,
  recarregarMapa, memoria, platinaAtiva, sincronizadas, acao, integracao }: Omit<PropriedadesDoConteudo, 'edicao'> & {
  edicao?: EdicaoDaFicha; mapa?: MapaPublicado; temMapa?: boolean; erroDoMapa?: boolean; recarregarMapa?: () => void;
  memoria?: ProgressoEmMemoria; platinaAtiva?: boolean; sincronizadas?: ReadonlySet<string>;
  acao?: ReactNode; integracao?: ReactNode;
}) {
  const origem = origemDaFicha(caminhoDeVolta);
  const paginas = [
    { alvo: 'geral', rotulo: 'Visão geral', href: caminhoDaFichaOficial(id, undefined, origem) },
    { alvo: 'conquistas', rotulo: 'Conquistas', href: caminhoDaFichaOficial(id, { secao: 'conquistas' }, origem) },
    { alvo: 'guia', rotulo: 'Guia de Platina', href: caminhoDaFichaOficial(id, { secao: 'guia' }, origem) },
  ];
  if (temMapa) paginas.push({ alvo: 'mapa', rotulo: 'Mapa interativo', href: caminhoDaFichaOficial(id, { secao: 'mapa' }, origem) });
  const aba = !destino ? 'geral' : destino.secao === 'conquistas' ? 'conquistas'
    : destino.secao === 'mapa' && temMapa ? 'mapa' : 'guia';
  const idEdicao = edicao?.id ?? '';
  const conquistas = conquistasDaEdicaoOficial(dados, idEdicao);
  const listas = listasDaEdicaoOficial(dados, idEdicao);
  const progresso = useProgressoDoJogo(identificadorDoProgressoDoGuiaOficial(id, idEdicao), true, undefined, memoria);
  const appSteam = edicao?.steam?.appId;
  const marcadas = sincronizadas ?? new Set((memoria || !appSteam) && progresso.estado.estado === 'pronto'
    ? progresso.estado.progresso.conquistas_concluidas : []);
  const mostrarContagem = Boolean(memoria || sincronizadas) || marcadas.size > 0;
  const conquistaSelecionada = destino?.secao === 'conquistas' ? destino.conquista : undefined;
  const jogo = { titulo: entrada.titulo, plataformas: entrada.plataformas, edicao: null, slug: id,
    id_aplicativo_steam: appSteam ?? dados.edicoes.find((item) => item.steam)?.steam?.appId ?? null };
  const arte = entrada.ficha?.arte ?? dados.arte;
  const capa = entrada.ficha?.imagem ?? dados.capa;
  const plataformas = entrada.plataformas.join(' · ') || 'Plataforma em elaboração';
  const etapaSalva = progresso.estado.estado === 'pronto' ? progresso.estado.progresso.etapa_atual : null;
  const etapa = dados.capitulos.find((capitulo) => capitulo.id === etapaSalva);
  const retomada = etapa || platinaAtiva ? caminhoDaFichaOficial(id, { secao: 'roteiro', edicao: idEdicao, etapa: etapa?.id }, origem) : undefined;
  const informacoes = [{ titulo: 'Plataformas', texto: plataformas }, ...(dados.informacoes ?? [])];
  if (aba === 'geral') {
    const capturas = !memoria && id === idDoGuiaDeAShortHike && (dados.capturas?.length ?? 0) < 4
      ? shortHikeIncluido.ficha.capturas
      : dados.capturas;
    const objetivos = conquistas.map((meta) => ({ identificador: meta.id, dlc: meta.expansao ?? null }));
    const expansoes = dados.expansoes.filter(({ id }) => conquistas.some(({ expansao }) => expansao === id));
    const conquistasPorPlataforma = dados.edicoes.flatMap(({ id, rotulo, plataforma, platina }) => {
      const lista = conquistasDaEdicaoOficial(dados, id);
      if (!lista.length) return [];
      const base = lista.filter((meta) => !meta.expansao && meta.id !== platina).length;
      const unidade = plataforma === 'playstation' ? 'troféus' : 'conquistas';
      const pontos = plataforma === 'xbox' && lista.every((meta) => meta.gamerscore !== undefined)
        ? lista.reduce((total, meta) => total + (meta.gamerscore ?? 0), 0) : 0;
      return [<p key={id}><strong>{rotulo}.</strong> {base} {unidade} no jogo base
        {base < lista.length && ` · ${lista.length} na lista completa`}{pontos > 0 && ` · ${pontos.toLocaleString('pt-BR')} G`}.</p>];
    });
    return <VisaoGeralDaFicha jogo={jogo} tituloRef={titulo} contexto={plataformas} imagens={{ capa, destaque: arte }} abas={paginas}
      descricao={[dados.descricao]} capturas={capturas?.map(({ imagem, descricao }) => ({ incluida: imagem, descricao }))}
      informacoes={informacoes} fontes={dados.fontes}
      historico={dados.atualizacoes?.length ? <NotasDaFicha notas={dados.atualizacoes} /> : undefined}
      acaoDaPlatina={acao} retomada={retomada ? { href: retomada, etapa: etapa?.titulo } : undefined}
      platina={{
        estimativas: entrada.estimativas, escopoDoTempo: dados.expansoes.length ? undefined : 'Jogo base',
        temPerdiveis: entrada.semPerdiveis === undefined ? undefined : !entrada.semPerdiveis,
        descricao: dados.sobrePlatina, plataforma: edicao?.rotulo,
        unidade: edicao?.plataforma === 'playstation' ? 'troféus' : 'conquistas',
        progresso: medirConquistasDoJogoBase(objetivos, mostrarContagem ? marcadas : undefined, edicao?.platina),
        integracao,
        conquistasPorPlataforma: conquistasPorPlataforma.length > 0 && conquistasPorPlataforma,
        expansoes: expansoes.length > 0 && expansoes.map(({ id, titulo }) => <p key={id}><strong>{titulo}</strong>
          {' · '}{conquistas.filter(({ expansao }) => expansao === id).length} objetivos nesta edição</p>),
      }} />;
  }
  if (aba === 'conquistas') {
    const expansoes = new Map(dados.expansoes.map(({ id, titulo }) => [id, titulo]));
    return <FichaDeConquistas key={conquistaSelecionada} jogo={jogo} tituloRef={titulo} contexto={plataformas}
      imagens={{ capa, destaque: arte }} abas={paginas} edicao={edicao?.rotulo} trofeus={edicao?.plataforma === 'playstation'}
      conquistas={conquistas.map(({ id, titulo, descricao, expansao, icone, oculta }) => ({
        id: `ficha-conquista-${id}`, atalhos: [id], titulo, descricao, expansao: expansao && expansoes.get(expansao),
        icone: icone ?? null, oculta, alcancada: mostrarContagem ? marcadas.has(id) : undefined,
      }))} alvo={conquistaSelecionada} integracao={memoria && conquistas.length > 0
        ? <details className="simulacao-editorial">
          <summary>Simular desbloqueios</summary>
          {conquistas.map(({ id, titulo }) => <label key={id}>
            <input type="checkbox" checked={marcadas.has(id)} disabled={progresso.estado.estado !== 'pronto'}
              onChange={(evento) => void progresso.salvar({ tipo: 'conquista', identificador: id, concluida: evento.target.checked }, 'roteiro')} />
            {titulo}
          </label>)}
        </details> : integracao}>
      {acao}
      {retomada && <LinkDeRetomada rotulo="Retomar roteiro" href={retomada} />}
    </FichaDeConquistas>;
  }

  return <div className="ficha-piloto ficha-piloto-com-guia">
    <TopoDaFichaDoGuia titulo={entrada.titulo} tituloRef={titulo} arte={arte}
      capa={capa} plataformas={plataformas}>{acao}</TopoDaFichaDoGuia>
    <AbasDaFicha abas={paginas} selecionada={aba} />
    <div className="conteudo-ficha">
      {aba === 'guia' && <GuiaOficial id={id} dados={dados} edicao={edicao} escolher={escolher} progresso={progresso}
        destino={destino} origem={origem} conquistas={conquistas} listas={listas} marcadas={marcadas} sincronizadas={sincronizadas}
        mostrarContagem={mostrarContagem} integracao={integracao} mapa={mapa} editorial={Boolean(memoria)} />}
      {aba === 'mapa' && (mapa
        ? <MapaDaFichaOficial id={id} edicao={idEdicao} mapa={mapa} dados={dados} listas={listas} conquistas={conquistas} memoria={memoria}
          origem={origem} marcador={destino?.secao === 'mapa' ? destino.marcador : undefined}
          etapaAtual={etapaSalva} metasConcluidas={marcadas}
          itensDoGuia={progresso.estado.estado === 'pronto' ? progresso.estado.progresso.itens_concluidos : undefined} />
        : erroDoMapa ? <div className="aviso aviso-erro" role="alert">
          <p>Não foi possível abrir o pacote do mapa.</p>
          <button className="botao botao-secundario" type="button" onClick={recarregarMapa}>Tentar novamente</button>
        </div> : <p role="status">Carregando mapa…</p>)}
    </div>
  </div>;
}
