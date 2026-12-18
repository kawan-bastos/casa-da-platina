import { useMemo, useState, type Ref } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { chaveDaConquista, ConquistasSteam } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { usarDadosDoCuphead } from './cuphead-online';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import {
  arteDoCuphead, capaDoCuphead, capturasDoCuphead,
  chaveDaPlataformaDoCuphead, dadosIncluidosDoCuphead, edicoesDoCuphead, estimativasDoCuphead, fontesDoCuphead, idDaPlatinaDoCuphead,
  iconesDoCuphead, iconesDoGuiaDoCuphead, idSteamDoCuphead, idsDeProgressoDoCuphead, jogoDoCuphead, montarGuiasDoCuphead,
  plataformaDoCupheadSalva, slugDoCuphead, type DadosDoCuphead, type PlataformaDoCuphead,
} from './guia-do-cuphead';
import { Icone } from './inicio';
import { GuiaDoCuphead } from './interface-do-guia-cuphead';
import type { Guia } from './pacotes';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, usePlatinaAtivaDoGuiaIncluido, useRastreamentoSteam } from './rastreamento-steam';
import type { DefinicaoConquistaSteam } from './steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { InformacoesDoJogo, medirConquistasDoJogoBase, NotasDaFicha, VisaoGeralDaFicha } from './visao-geral-da-ficha';
import './ficha-do-piloto.css';
import './guia-do-piloto.css';

const plataformas = jogoDoCuphead.plataformas.join(' · ');
const imagens = { destaque: arteDoCuphead, capa: capaDoCuphead };
const dadosDaFicha = {
  titulo: jogoDoCuphead.titulo, plataformas: jogoDoCuphead.plataformas,
  id_aplicativo_steam: idSteamDoCuphead,
  edicao: 'Jogo base + The Delicious Last Course', id_capa: null, id_arte: null, slug: slugDoCuphead,
};
const galeria = capturasDoCuphead.map(({ url, descricao }) => ({ incluida: url, descricao }));
const chaveDoTitulo = (texto: string) => normalizarTextoDeBusca(texto).replace(/[^a-z0-9]+/g, '');
function usarConquistasDoCuphead(dados: DadosDoCuphead) {
  const { estado } = useRastreamentoSteam(idSteamDoCuphead);
  return useMemo(() => {
    const icones = new Map(Object.entries(iconesDoGuiaDoCuphead(dados)));
    const idsPorIcone = new Map([...Object.entries(iconesDoCuphead), ...icones].map(([id, icone]) => [icone, id]));
    const idsPorTitulo = new Map([...dadosIncluidosDoCuphead.objetivos, ...dados.objetivos]
      .flatMap(({ id, titulo, ingles }) => [[chaveDoTitulo(titulo), id], [chaveDoTitulo(ingles), id]] as const));
    const ocultas = new Set(dados.objetivos.filter(({ oculta }) => oculta).map(({ id }) => id));
    const porObjetivo = new Map<string, DefinicaoConquistaSteam>();
    const desbloqueios = new Set<string>();
    for (const definicao of estado?.definicoes ?? []) {
      const id = (definicao.icone && idsPorIcone.get(definicao.icone))
        || (definicao.titulo && idsPorTitulo.get(chaveDoTitulo(definicao.titulo)));
      if (!id) continue;
      porObjetivo.set(id, definicao);
      if (definicao.icone) icones.set(id, definicao.icone);
      if (estado?.desbloqueios && Object.hasOwn(estado.desbloqueios, definicao.identificador)) desbloqueios.add(id);
    }
    return { icones, porObjetivo, desbloqueios, ocultas, leuDesbloqueios: Boolean(estado?.desbloqueios) };
  }, [dados, estado]);
}

function dadosDasConquistas(guia: Guia, plataforma: PlataformaDoCuphead, sincronizacao: ReturnType<typeof usarConquistasDoCuphead>) {
  return guia.conquistas.map(({ identificador, titulo, texto }) => {
    const local = sincronizacao.porObjetivo.get(identificador);
    return {
      identificador: plataforma === 'steam' && local ? local.identificador : identificador,
      titulo, descricao: texto, icone: sincronizacao.icones.get(identificador) ?? null,
      oculta: local?.oculta ?? sincronizacao.ocultas.has(identificador),
    };
  });
}

const informacoesDoCuphead = [
  { titulo: 'Plataformas', texto: 'Steam (Windows/macOS), Xbox One / Series X|S e PS4 / PS5' },
  { titulo: 'Gênero', texto: 'Ação, plataforma e batalhas de chefes' },
  { titulo: 'Modo', texto: 'Um jogador ou cooperativo local para dois' },
  { titulo: 'Desenvolvedora', texto: 'StudioMDHR' },
  { titulo: 'Publicadora', texto: 'StudioMDHR' },
  { titulo: 'Idiomas', texto: 'Steam: interface em português do Brasil. A loja não declara dublagem ou legendas em português. Confira os idiomas da edição de console na sua loja.' },
  { titulo: 'Edições', texto: 'Jogo base de 2017 e expansão The Delicious Last Course (2022)' },
];
const fontesDaFicha = [
  { titulo: 'Galeria oficial · StudioMDHR na Steam', endereco: fontesDoCuphead.steam },
  { titulo: 'Xbox · Conquistas', endereco: fontesDoCuphead.listaXbox },
  { titulo: 'PlayStation · Troféus', endereco: fontesDoCuphead.listaPlayStation },
  { titulo: 'Estimativa de dificuldade e tempo · PlayStationTrophies', endereco: fontesDoCuphead.dificuldade },
];
const notasDoCuphead = [
  { titulo: 'The Delicious Last Course', data: '2022-06-30', resumo: 'Expansão com Ms. Chalice, Ilha IV, novas armas e 14 conquistas.',
    endereco: fontesDoCuphead.dlc },
  { titulo: 'Cuphead no PlayStation 4', data: '2020-07-28' },
  { titulo: 'Jogo base no PC e Xbox One', data: '2017-09-29', endereco: fontesDoCuphead.steam },
];


export function FichaDoCuphead({ titulo, caminhoDeVolta, destino, mostrarGuia }: {
  titulo: Ref<HTMLHeadingElement>; caminhoDeVolta: string; destino?: DestinoDoJogo; mostrarGuia: boolean;
}) {
  const origem = origemDaFicha(caminhoDeVolta);
  const [plataforma, definirPlataforma] = useState<PlataformaDoCuphead>(() => {
    const edicao = destino?.secao === 'roteiro' ? destino.edicao : undefined;
    if (edicao === 'steam' || edicao === 'xbox' || edicao === 'playstation') return edicao;
    try { return plataformaDoCupheadSalva(localStorage); } catch { return 'steam'; }
  });
  const [aviso, definirAviso] = useState(false);
  const dados = usarDadosDoCuphead();
  const guias = useMemo(() => montarGuiasDoCuphead(dados), [dados]);
  const sincronizacao = usarConquistasDoCuphead(dados);
  const secao = destino?.secao === 'conquistas' ? 'conquistas' : mostrarGuia || destino ? 'guia' : 'geral';
  const steam = useProgressoDoJogo(idsDeProgressoDoCuphead.steam, true);
  const xbox = useProgressoDoJogo(idsDeProgressoDoCuphead.xbox, true);
  const playstation = useProgressoDoJogo(idsDeProgressoDoCuphead.playstation, true);
  const controle = { steam, xbox, playstation }[plataforma];
  const abas = [
    { alvo: 'geral', rotulo: 'Visão geral', href: caminhoDaFicha(jogoDoCuphead, undefined, origem) },
    { alvo: 'conquistas', rotulo: 'Conquistas', href: caminhoDaFicha(jogoDoCuphead, { secao: 'conquistas' }, origem) },
    { alvo: 'guia', rotulo: 'Guia de Platina', href: caminhoDaFicha(jogoDoCuphead, { secao: 'guia' }, origem) },
  ];

  function escolher(valor: PlataformaDoCuphead) {
    definirPlataforma(valor);
    try {
      localStorage.setItem(chaveDaPlataformaDoCuphead, valor);
      definirAviso(false);
    } catch {
      definirAviso(true);
    }
  }

  const mostrarSteam = plataforma === 'steam';
  const acoesSteam = <AcaoDaPlatina idAplicativo={idSteamDoCuphead} plataforma={plataforma} />;
  const progresso = controle.estado.estado === 'pronto' ? controle.estado.progresso : undefined;
  const platinaAtiva = usePlatinaAtivaDoGuiaIncluido(idSteamDoCuphead, plataforma);
  const etapa = dados.capitulos.find(({ id }) => id === progresso?.etapa_atual);
  const retomada = etapa || platinaAtiva
    ? caminhoDaFicha(jogoDoCuphead, { secao: 'roteiro', etapa: etapa?.id, edicao: plataforma }, origem) : undefined;
  const dadosDaPlataforma = useMemo(() => dadosDasConquistas(guias[plataforma], plataforma, sincronizacao), [guias, plataforma, sincronizacao]);
  const caminhoDasConquistas = (conquista?: DefinicaoConquistaSteam) => caminhoDaFicha(jogoDoCuphead,
    { secao: 'conquistas', conquista: conquista && chaveDaConquista(conquista.identificador) }, origem);
  const alvo = destino?.secao === 'conquistas' ? destino.conquista : undefined;
  const tituloDasConquistas = plataforma === 'playstation' ? 'Trof\u00e9us PlayStation'
    : 'Conquistas';

  if (secao === 'geral') {
    const marcadas = mostrarSteam ? (sincronizacao.leuDesbloqueios ? sincronizacao.desbloqueios : undefined)
      : progresso && new Set(progresso.conquistas_concluidas);
    return <VisaoGeralDaFicha jogo={dadosDaFicha} tituloRef={titulo} contexto={plataformas} imagens={imagens} abas={abas}
      descricao={[`${jogoDoCuphead.descricao} Aprenda os padrões de cada chefe, compre armas e amuletos com moedas e domine o parry nos objetos rosas.`]}
      capturas={galeria} informacoes={informacoesDoCuphead} fontes={fontesDaFicha}
      historico={<NotasDaFicha notas={notasDoCuphead}
        introducao="Marcos de lançamento da edição coberta. O histórico integral de patches de cada console ainda não foi confirmado." />}
      acaoDaPlatina={acoesSteam} retomada={retomada ? { href: retomada, etapa: etapa?.titulo } : undefined}
      platina={{
        estimativas: estimativasDoCuphead, escopoDoTempo: 'Jogo base', temPerdiveis: false,
        plataforma: edicoesDoCuphead[plataforma], unidade: plataforma === 'playstation' ? 'troféus' : 'conquistas',
        progresso: medirConquistasDoJogoBase(guias[plataforma].conquistas, marcadas, idDaPlatinaDoCuphead),
        integracao: mostrarSteam && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoCuphead} />,
        requisitos: <>
          <p><strong>Steam e Xbox.</strong> São 28 conquistas no jogo base e 42 com a expansão.</p>
          <p><strong>PlayStation.</strong> Os 28 troféus do jogo base rendem Grand Uproar. São 29 contando a platina e 43 na lista completa. O PS5 executa a edição de PS4 por retrocompatibilidade.</p>
          <p>Termine no Regular, repita os chefes para A- ou melhor e as seis Run & Gun para nota P. Vença os 19 chefes do jogo base no Expert e obtenha uma nota S.</p>
          <p>A referência de pesquisa estima a dificuldade do jogo base em 8,5/10. A ficha arredonda para 9/10.</p>
        </>,
        expansoes: <>
          <p><strong>The Delicious Last Course.</strong> Traz Ms. Chalice, uma quarta ilha e 14 objetivos necessários para o 100% da lista. Obtenha A- nos seis chefes e S em um deles.</p>
          <p>Estime mais 8–15 h para a expansão.</p>
        </>,
      }} />;
  }

  return <div className={`ficha-piloto${secao === 'guia' ? ' ficha-piloto-com-guia' : ''}`}>
    {secao === 'guia' ? <TopoDaFichaDoGuia titulo={jogoDoCuphead.titulo} tituloRef={titulo}
      plataformas={plataformas} arte={arteDoCuphead} capa={capaDoCuphead}>{acoesSteam}</TopoDaFichaDoGuia>
      : <DestaqueDoJogo jogo={dadosDaFicha} imagens={imagens} tituloRef={titulo} classe="destaque-ficha" contexto={plataformas}>
        {acoesSteam}
        {retomada && <LinkDeRetomada rotulo="Retomar roteiro" href={retomada} />}
      </DestaqueDoJogo>}
    <AbasDaFicha abas={abas} selecionada={secao} />
    <div className="conteudo-ficha">
      {mostrarSteam && secao !== 'guia' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoCuphead} />}
      {secao === 'conquistas' && <ConquistasSteam key={plataforma} jogo={dadosDaFicha} dadosIncluidos={dadosDaPlataforma}
        tituloDaSecao={tituloDasConquistas} resumida={false}
        conquistaSelecionada={alvo ? alvo.startsWith('steam-') ? alvo
          : chaveDaConquista(sincronizacao.porObjetivo.get(alvo)?.identificador ?? alvo) : null}
        progressoDeConsole={plataforma === 'steam' ? undefined : new Set(progresso?.conquistas_concluidas)}
        caminhoParaConquistas={caminhoDasConquistas} />}
      {secao === 'guia' && <GuiaDoCuphead destino={destino} origem={origem} plataforma={plataforma} controle={controle}
        dados={dados} guia={guias[plataforma]} ocultas={sincronizacao.ocultas}
        aoEscolher={escolher} avisoDaEscolha={aviso} desbloqueios={plataforma === 'steam' ? sincronizacao.desbloqueios : new Set()}
        icones={sincronizacao.icones} />}
    </div>
    {secao === 'conquistas' && <aside className="lateral-ficha"><section className="painel painel-ficha">
      <h2><Icone nome="informacao" /> Informações do jogo</h2>
      <InformacoesDoJogo informacoes={informacoesDoCuphead} />
      <details className="fontes-ficha">
        <summary>Fontes oficiais</summary>
        <ConsultaExterna endereco={fontesDoCuphead.steam}>Steam</ConsultaExterna>
        <ConsultaExterna endereco={fontesDoCuphead.listaXbox}>Xbox</ConsultaExterna>
        <ConsultaExterna endereco={fontesDoCuphead.listaPlayStation}>PlayStation</ConsultaExterna>
      </details>
    </section></aside>}
  </div>;
}
