import { useMemo, useState, type Ref } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { valorDaDificuldade, valorDoTempo } from './comparacoes-de-platina';
import { chaveDaConquista, ConquistasSteam } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { usarDadosDoCuphead } from './cuphead-online';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import {
  arteDoCuphead, capaDoCuphead, capturasDoCuphead,
  chaveDaPlataformaDoCuphead, dadosIncluidosDoCuphead, estimativasDoCuphead, fontesDoCuphead,
  iconesDoCuphead, iconesDoGuiaDoCuphead, idSteamDoCuphead, idsDeProgressoDoCuphead, jogoDoCuphead, montarGuiasDoCuphead,
  plataformaDoCupheadSalva, slugDoCuphead, type DadosDoCuphead, type PlataformaDoCuphead,
} from './guia-do-cuphead';
import { Icone } from './inicio';
import { GuiaDoCuphead } from './interface-do-guia-cuphead';
import type { Guia } from './pacotes';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, usePlatinaAtivaDoGuiaIncluido, useRastreamentoSteam } from './rastreamento-steam';
import type { DefinicaoConquistaSteam } from './steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { GaleriaDoJogo } from './visao-geral-do-piloto';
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
    return { icones, porObjetivo, desbloqueios, ocultas };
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

function InformacoesDoCuphead({ origem, atalho }: { origem?: OrigemDaFicha; atalho: boolean }) {
  return <aside className="lateral-ficha">
    <section className="painel painel-ficha">
      <h2><Icone nome="informacao" /> Informações do jogo</h2>
      <dl className="informacoes-ficha">
        <div><dt>Plataformas</dt><dd>Steam (Windows/macOS), Xbox One / Series X|S e PS4 / PS5</dd></div>
        <div><dt>Gênero</dt><dd>Ação, plataforma e batalhas de chefes</dd></div>
        <div><dt>Modo</dt><dd>Um jogador ou cooperativo local para dois</dd></div>
        <div><dt>Desenvolvedora</dt><dd>StudioMDHR</dd></div>
        <div><dt>Publicadora</dt><dd>StudioMDHR</dd></div>
        <div><dt>Idiomas</dt><dd>Steam: interface em português do Brasil; a loja não declara dublagem ou legendas em português. Confira os idiomas da edição de console na sua loja.</dd></div>
        <div><dt>Edições</dt><dd>Jogo base de 2017 e expansão The Delicious Last Course (2022)</dd></div>
      </dl>
      <details className="fontes-ficha">
        <summary>Fontes oficiais</summary>
        <ConsultaExterna endereco={fontesDoCuphead.steam}>Steam</ConsultaExterna>
        <ConsultaExterna endereco={fontesDoCuphead.listaXbox}>Xbox</ConsultaExterna>
        <ConsultaExterna endereco={fontesDoCuphead.listaPlayStation}>PlayStation</ConsultaExterna>
      </details>
    </section>
    {atalho && <section className="painel painel-ficha resumo-guia-visao-jogo">
      <h2><Icone nome="trofeu" /> Guia de Platina</h2>
      <div><span className="icone-ficha-atalho"><Icone nome="lista" /></span>
        <div><small>Checklist do guia</small><p>Moedas, notas, Expert e pacifista</p></div>
      </div>
      <a className="ligacao-inicio" href={caminhoDaFicha(jogoDoCuphead, { secao: 'guia', parte: 'checklist' }, origem)}>
        Abrir checklist <Icone nome="avancar" />
      </a>
    </section>}
  </aside>;
}

function SobreOCuphead({ totalSteam }: { totalSteam: number }) {
  return <>
    <section className="painel galeria-visao-jogo">
      <h2><Icone nome="imagem" /> Capturas do jogo</h2>
      <GaleriaDoJogo capturas={galeria} />
      <ConsultaExterna endereco={fontesDoCuphead.steam}>Galeria oficial · StudioMDHR na Steam</ConsultaExterna>
    </section>
    <section className="secao-visao-jogo">
      <h2><Icone nome="livro" /> Sobre o jogo</h2>
      <p>{jogoDoCuphead.descricao} Aprenda os padrões de cada chefe, compre armas e amuletos com moedas e domine o parry nos objetos rosas. O DLC traz Ms. Chalice, uma quarta ilha e novos desafios.</p>
    </section>
    <section className="secao-visao-jogo">
      <h2><Icone nome="trofeu" /> Sobre a platina</h2>
      <dl className="estatisticas-visao-jogo">
        <div><dt>Objetivo na Steam</dt><dd>100% das conquistas</dd></div>
        <div><dt>Conquistas na lista da Steam</dt><dd>{totalSteam}</dd></div>
        <div><dt>Dificuldade estimada</dt><dd>{valorDaDificuldade(estimativasDoCuphead.dificuldade)}</dd></div>
        <div><dt>Tempo estimado para o jogo base</dt><dd>{valorDoTempo(estimativasDoCuphead.tempo)}</dd></div>
        <div><dt>Perdíveis definitivos</dt><dd>Não</dd></div>
      </dl>
      <p><strong>PlayStation.</strong> Os 28 objetivos base rendem Grand Uproar: 29 troféus contando a platina. Os 14 do DLC entram apenas no 100%, que soma 43. PS5 executa a edição PS4 por retrocompatibilidade.</p>
      <p><strong>Steam e Xbox.</strong> São 28 conquistas base e 14 do DLC, totalizando 42. The Delicious Last Course precisa estar instalado para o 100% da lista atual.</p>
      <p><strong>Rota.</strong> Termine no Regular, repita para A- ou melhor nos chefes e P nas seis Run & Gun, vença todos os 19 chefes base no Expert e obtenha um S. O DLC pede A- nos seis chefes e S em um deles.</p>
      <p>Faixa editorial para iniciantes: 25–50 h no jogo base e mais 8–15 h no DLC, com grande variação conforme habilidade. A referência de pesquisa estima 8,5/10; o cartão arredonda a dificuldade para 9/10.</p>
      <ConsultaExterna endereco={fontesDoCuphead.dificuldade}>Referência de dificuldade e tempo · PlayStationTrophies</ConsultaExterna>
    </section>
  </>;
}
function HistoricoDoCuphead() {
  return <section className="secao-visao-jogo historico-visao-jogo">
    <h2><Icone nome="lista" /> Histórico de atualizações</h2>
    <p>Marcos de lançamento da edição coberta. O histórico integral de patches de cada console ainda não foi confirmado.</p>
    <ul><li><strong>The Delicious Last Course</strong> · <time dateTime="2022-06-30">30 de junho de 2022</time>
      <p>Expansão com Ms. Chalice, Ilha IV, novas armas e 14 conquistas.</p>
      <ConsultaExterna endereco={fontesDoCuphead.dlc}>Publicação oficial na Steam</ConsultaExterna></li>
      <li><strong>Cuphead no PlayStation 4</strong> · <time dateTime="2020-07-28">28 de julho de 2020</time></li>
      <li><strong>Jogo base no PC e Xbox One</strong> · <time dateTime="2017-09-29">29 de setembro de 2017</time>
        <p><ConsultaExterna endereco={fontesDoCuphead.steam}>Publicação oficial na Steam</ConsultaExterna></p></li></ul>
  </section>;
}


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
  const etapa = guias[plataforma].etapas.find(({ identificador }) => identificador === progresso?.etapa_atual)?.identificador;
  const retomada = etapa || platinaAtiva
    ? caminhoDaFicha(jogoDoCuphead, { secao: 'roteiro', etapa, edicao: plataforma }, origem) : undefined;
  const dadosSteam = useMemo(() => dadosDasConquistas(guias.steam, 'steam', sincronizacao), [guias, sincronizacao]);
  const dadosDaPlataforma = useMemo(() => plataforma === 'steam' ? dadosSteam
    : dadosDasConquistas(guias[plataforma], plataforma, sincronizacao), [dadosSteam, guias, plataforma, sincronizacao]);
  const caminhoDasConquistas = (conquista?: DefinicaoConquistaSteam) => caminhoDaFicha(jogoDoCuphead,
    { secao: 'conquistas', conquista: conquista && chaveDaConquista(conquista.identificador) }, origem);
  const alvo = destino?.secao === 'conquistas' ? destino.conquista : undefined;
  const tituloDasConquistas = plataforma === 'playstation' ? 'Trof\u00e9us PlayStation'
    : 'Conquistas';

  return <div className={`ficha-piloto ${secao === 'geral' ? 'ficha-piloto-com-historico' : secao === 'guia' ? 'ficha-piloto-com-guia' : ''}`}>
    {secao === 'guia' ? <TopoDaFichaDoGuia titulo={jogoDoCuphead.titulo} tituloRef={titulo}
      plataformas={plataformas} arte={arteDoCuphead} capa={capaDoCuphead}>{acoesSteam}</TopoDaFichaDoGuia>
      : <DestaqueDoJogo jogo={dadosDaFicha} imagens={imagens} tituloRef={titulo} classe="destaque-ficha" contexto={plataformas}>
        {acoesSteam}
        {retomada && <LinkDeRetomada rotulo="Retomar roteiro" href={retomada} />}
      </DestaqueDoJogo>}
    <AbasDaFicha abas={abas} selecionada={secao} />
    <div className="conteudo-ficha">
      {mostrarSteam && secao !== 'guia' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoCuphead} />}
      {secao === 'geral' && <div className="blocos-visao-jogo">
        <SobreOCuphead totalSteam={guias.steam.conquistas.length} />
        <ConquistasSteam jogo={dadosDaFicha} dadosIncluidos={dadosSteam} resumida conquistaSelecionada={null}
          caminhoParaConquistas={caminhoDasConquistas} aoAbrirLista={() => escolher('steam')} />
      </div>}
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
    {secao !== 'guia' && <InformacoesDoCuphead origem={origem} atalho={secao === 'geral'} />}
    {secao === 'geral' && <HistoricoDoCuphead />}
  </div>;
}
