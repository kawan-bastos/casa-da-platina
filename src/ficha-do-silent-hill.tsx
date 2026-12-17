import { useMemo, useState, type Ref } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { valorDaDificuldade, valorDoTempo } from './comparacoes-de-platina';
import { chaveDaConquista, ConquistasSteam } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import {
  arteDoSilentHill, atualizacoesDoSilentHill, capaDoSilentHill, capturasDoSilentHill,
  chaveDaPlataformaDoSilentHill, dadosIncluidosDoSilentHill, estimativasDoSilentHill, fontesDoSilentHill,
  idSteamDoSilentHill, idsDeProgressoDoSilentHill, jogoDoSilentHill, montarGuiasDoSilentHill,
  plataformaDoSilentHillSalva, podeOcultarConquistaDoSilentHill, slugDoSilentHill,
  type DadosDoSilentHill, type PlataformaDoSilentHill,
} from './guia-do-silent-hill';
import { Icone } from './inicio';
import { GuiaDoSilentHill } from './interface-do-guia-silent-hill';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, usePlatinaAtivaDoGuiaIncluido, useRastreamentoSteam } from './rastreamento-steam';
import { usarDadosDoSilentHill } from './silent-hill-online';
import type { Guia } from './pacotes';
import type { DefinicaoConquistaSteam } from './steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { GaleriaDoJogo } from './visao-geral-do-piloto';
import './ficha-do-piloto.css';
import './guia-do-piloto.css';

const plataformas = jogoDoSilentHill.plataformas.join(' · ');
const imagens = { destaque: arteDoSilentHill, capa: capaDoSilentHill };
const dadosDaFicha = {
  titulo: jogoDoSilentHill.titulo, plataformas: jogoDoSilentHill.plataformas,
  id_aplicativo_steam: idSteamDoSilentHill,
  edicao: 'Standard / Deluxe', id_capa: null, id_arte: null, slug: slugDoSilentHill,
};
const galeria = capturasDoSilentHill.map(({ url, descricao }) => ({ incluida: url, descricao }));
const dataDaNota = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
const chaveDoTitulo = (texto: string) => normalizarTextoDeBusca(texto).replace(/[^a-z0-9]+/g, '');
function usarConquistasDoSilentHill({ objetivos, icones: iconesPublicos }: DadosDoSilentHill) {
  const { estado } = useRastreamentoSteam(idSteamDoSilentHill);
  return useMemo(() => {
    const icones = new Map(Object.entries(iconesPublicos));
    const idsPorIcone = new Map([...Object.entries(dadosIncluidosDoSilentHill.icones), ...Object.entries(iconesPublicos)]
      .map(([id, icone]) => [icone, id]));
    icones.set('you-made-me-happy', 'https://m.exophase.com/psn/awards/s/00367egd.png?777c04528e78af53071a6d0e88cfc96a=');
    const idsPorTitulo = new Map([...dadosIncluidosDoSilentHill.objetivos, ...objetivos].filter(({ id }) => id !== 'you-made-me-happy')
      .flatMap(({ id, titulo, ingles }) => [[chaveDoTitulo(titulo), id], [chaveDoTitulo(ingles), id]] as const));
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
    return { icones, porObjetivo, desbloqueios };
  }, [estado, iconesPublicos, objetivos]);
}

function dadosDasConquistas(guia: Guia, plataforma: PlataformaDoSilentHill, sincronizacao: ReturnType<typeof usarConquistasDoSilentHill>) {
  return guia.conquistas.map(({ identificador, titulo, texto }) => {
    const local = sincronizacao.porObjetivo.get(identificador);
    return {
      identificador: plataforma === 'steam' && local ? local.identificador : identificador,
      titulo, descricao: texto, icone: sincronizacao.icones.get(identificador) ?? null,
      oculta: local?.oculta ?? podeOcultarConquistaDoSilentHill(identificador),
    };
  });
}

function InformacoesDoSilentHill({ origem, atalho }: { origem?: OrigemDaFicha; atalho: boolean }) {
  return <aside className="lateral-ficha">
    <section className="painel painel-ficha">
      <h2><Icone nome="informacao" /> Informações do jogo</h2>
      <dl className="informacoes-ficha">
        <div><dt>Plataformas</dt><dd>Steam (Windows), Xbox Series X|S / Play Anywhere e PS5</dd></div>
        <div><dt>Gênero</dt><dd>Terror psicológico de sobrevivência</dd></div>
        <div><dt>Modo</dt><dd>Um jogador</dd></div>
        <div><dt>Desenvolvedora</dt><dd>Bloober Team</dd></div>
        <div><dt>Publicadora</dt><dd>KONAMI</dd></div>
        <div><dt>Idiomas</dt><dd>Interface e legendas em português do Brasil. Vozes em inglês e japonês.</dd></div>
        <div><dt>Edições</dt><dd>Standard e Deluxe (remake de 2024)</dd></div>
      </dl>
      <details className="fontes-ficha">
        <summary>Fontes oficiais</summary>
        <ConsultaExterna endereco={fontesDoSilentHill.steam}>Steam</ConsultaExterna>
        <ConsultaExterna endereco={fontesDoSilentHill.xbox}>Xbox</ConsultaExterna>
        <ConsultaExterna endereco={fontesDoSilentHill.playstation}>PlayStation</ConsultaExterna>
      </details>
    </section>
    {atalho && <section className="painel painel-ficha resumo-guia-visao-jogo">
      <h2><Icone nome="trofeu" /> Guia de Platina</h2>
      <div><span className="icone-ficha-atalho"><Icone nome="lista" /></span>
        <div><small>Checklist do guia</small><p>Coletáveis, armas e finais</p></div>
      </div>
      <a className="ligacao-inicio" href={caminhoDaFicha(jogoDoSilentHill, { secao: 'guia', parte: 'checklist' }, origem)}>
        Abrir checklist <Icone nome="avancar" />
      </a>
    </section>}
  </aside>;
}

function SobreOSilentHill({ totalSteam }: { totalSteam: number }) {
  return <>
    <section className="painel galeria-visao-jogo">
      <h2><Icone nome="imagem" /> Capturas do jogo</h2>
      <GaleriaDoJogo capturas={galeria} />
      <ConsultaExterna endereco={fontesDoSilentHill.playstation}>Galeria oficial · KONAMI e Bloober Team</ConsultaExterna>
    </section>
    <section className="secao-visao-jogo">
      <h2><Icone nome="livro" /> Sobre o jogo</h2>
      <p>{jogoDoSilentHill.descricao} Você explora a cidade com uma câmera por cima do ombro, resolve enigmas e administra munição e itens de cura.</p>
    </section>
    <section className="secao-visao-jogo">
      <h2><Icone nome="trofeu" /> Sobre a platina</h2>
      <dl className="estatisticas-visao-jogo">
        <div><dt>Objetivo na Steam</dt><dd>100% das conquistas</dd></div>
        <div><dt>Conquistas na lista da Steam</dt><dd>{totalSteam}</dd></div>
        <div><dt>Dificuldade estimada</dt><dd>{valorDaDificuldade(estimativasDoSilentHill.dificuldade)}</dd></div>
        <div><dt>Tempo estimado para o jogo base</dt><dd>{valorDoTempo(estimativasDoSilentHill.tempo)}</dd></div>
        <div><dt>Perdíveis</dt><dd>Sim</dd></div>
      </dl>
      <p><strong>PlayStation.</strong> Os 43 troféus do jogo base rendem a platina, o 44º troféu.</p>
      <p><strong>Xbox.</strong> São 43 conquistas e 1.000 G. O Play Anywhere compartilha a lista entre o console e a edição Xbox no PC.</p>
      <p><strong>Campanhas.</strong> Planeje uma primeira campanha de coleta, um Novo Jogo+ e replays de finais a partir de saves manuais.
        Bliss e Stillness são opcionais. A Deluxe acrescenta bônus cosméticos e materiais digitais à mesma lista.</p>
      <ConsultaExterna endereco={fontesDoSilentHill.dificuldade}>Estimativa de dificuldade · PowerPyx</ConsultaExterna>
      {' · '}<ConsultaExterna endereco={fontesDoSilentHill.tempo}>Tempos do Xbox · TrueAchievements</ConsultaExterna>
    </section>
  </>;
}

function HistoricoDoSilentHill() {
  return <section className="secao-visao-jogo historico-visao-jogo">
    <h2><Icone nome="lista" /> Histórico de atualizações</h2>
    <p>Notas oficiais confirmadas para Steam e PS5, com a data de lançamento da edição Xbox.</p>
    <ul>
      {atualizacoesDoSilentHill.map(({ data, titulo, endereco, resumo }) => (
        <li key={data}><strong>{titulo}</strong>{' · '}<time dateTime={data}>{dataDaNota.format(new Date(data))}</time>
          {resumo && <p>{resumo}</p>}
          <p><ConsultaExterna endereco={endereco}>Ler publicação oficial <Icone nome="avancar" /></ConsultaExterna></p>
        </li>
      ))}
    </ul>
  </section>;
}

export function FichaDoSilentHill({ titulo, caminhoDeVolta, destino, mostrarGuia }: {
  titulo: Ref<HTMLHeadingElement>; caminhoDeVolta: string; destino?: DestinoDoJogo; mostrarGuia: boolean;
}) {
  const origem = origemDaFicha(caminhoDeVolta);
  const [plataforma, definirPlataforma] = useState<PlataformaDoSilentHill>(() => {
    const edicao = destino?.secao === 'roteiro' ? destino.edicao : undefined;
    if (edicao === 'steam' || edicao === 'xbox' || edicao === 'playstation') return edicao;
    try { return plataformaDoSilentHillSalva(localStorage); } catch { return 'steam'; }
  });
  const [aviso, definirAviso] = useState(false);
  const dados = usarDadosDoSilentHill();
  const guias = useMemo(() => montarGuiasDoSilentHill(dados), [dados]);
  const sincronizacao = usarConquistasDoSilentHill(dados);
  const secao = destino?.secao === 'conquistas' ? 'conquistas' : mostrarGuia || destino ? 'guia' : 'geral';
  const steam = useProgressoDoJogo(idsDeProgressoDoSilentHill.steam, true);
  const xbox = useProgressoDoJogo(idsDeProgressoDoSilentHill.xbox, true);
  const playstation = useProgressoDoJogo(idsDeProgressoDoSilentHill.playstation, true);
  const controle = { steam, xbox, playstation }[plataforma];
  const abas = [
    { alvo: 'geral', rotulo: 'Visão geral', href: caminhoDaFicha(jogoDoSilentHill, undefined, origem) },
    { alvo: 'conquistas', rotulo: 'Conquistas', href: caminhoDaFicha(jogoDoSilentHill, { secao: 'conquistas' }, origem) },
    { alvo: 'guia', rotulo: 'Guia de Platina', href: caminhoDaFicha(jogoDoSilentHill, { secao: 'guia' }, origem) },
  ];

  function escolher(valor: PlataformaDoSilentHill) {
    definirPlataforma(valor);
    try {
      localStorage.setItem(chaveDaPlataformaDoSilentHill, valor);
      definirAviso(false);
    } catch {
      definirAviso(true);
    }
  }

  const mostrarSteam = plataforma === 'steam';
  const acoesSteam = <AcaoDaPlatina idAplicativo={idSteamDoSilentHill} plataforma={plataforma} />;
  const progresso = controle.estado.estado === 'pronto' ? controle.estado.progresso : undefined;
  const platinaAtiva = usePlatinaAtivaDoGuiaIncluido(idSteamDoSilentHill, plataforma);
  const etapa = guias[plataforma].etapas.find(({ identificador }) => identificador === progresso?.etapa_atual)?.identificador;
  const retomada = etapa || platinaAtiva
    ? caminhoDaFicha(jogoDoSilentHill, { secao: 'roteiro', etapa, edicao: plataforma }, origem) : undefined;
  const dadosSteam = useMemo(() => dadosDasConquistas(guias.steam, 'steam', sincronizacao), [guias, sincronizacao]);
  const dadosDaPlataforma = useMemo(() => plataforma === 'steam' ? dadosSteam
    : dadosDasConquistas(guias[plataforma], plataforma, sincronizacao), [dadosSteam, guias, plataforma, sincronizacao]);
  const caminhoDasConquistas = (conquista?: DefinicaoConquistaSteam) => caminhoDaFicha(jogoDoSilentHill,
    { secao: 'conquistas', conquista: conquista && chaveDaConquista(conquista.identificador) }, origem);
  const alvo = destino?.secao === 'conquistas' ? destino.conquista : undefined;
  const tituloDasConquistas = plataforma === 'playstation' ? 'Trof\u00e9us PlayStation'
    : 'Conquistas';

  return <div className={`ficha-piloto ${secao === 'geral' ? 'ficha-piloto-com-historico' : secao === 'guia' ? 'ficha-piloto-com-guia' : ''}`}>
    {secao === 'guia' ? <TopoDaFichaDoGuia titulo={jogoDoSilentHill.titulo} tituloRef={titulo}
      plataformas={plataformas} arte={arteDoSilentHill} capa={capaDoSilentHill}>{acoesSteam}</TopoDaFichaDoGuia>
      : <DestaqueDoJogo jogo={dadosDaFicha} imagens={imagens} tituloRef={titulo} classe="destaque-ficha" contexto={plataformas}>
        {acoesSteam}
        {retomada && <LinkDeRetomada rotulo="Retomar roteiro" href={retomada} />}
      </DestaqueDoJogo>}
    <AbasDaFicha abas={abas} selecionada={secao} />
    <div className="conteudo-ficha">
      {mostrarSteam && secao !== 'guia' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoSilentHill} />}
      {secao === 'geral' && <div className="blocos-visao-jogo">
        <SobreOSilentHill totalSteam={guias.steam.conquistas.length} />
        <ConquistasSteam jogo={dadosDaFicha} dadosIncluidos={dadosSteam} resumida conquistaSelecionada={null}
          caminhoParaConquistas={caminhoDasConquistas} aoAbrirLista={() => escolher('steam')} />
      </div>}
      {secao === 'conquistas' && <ConquistasSteam key={plataforma} jogo={dadosDaFicha} dadosIncluidos={dadosDaPlataforma}
        tituloDaSecao={tituloDasConquistas} resumida={false}
        conquistaSelecionada={alvo ? alvo.startsWith('steam-') ? alvo
          : chaveDaConquista(sincronizacao.porObjetivo.get(alvo)?.identificador ?? alvo) : null}
        progressoDeConsole={plataforma === 'steam' ? undefined : new Set(progresso?.conquistas_concluidas)}
        caminhoParaConquistas={caminhoDasConquistas} />}
      {secao === 'guia' && <GuiaDoSilentHill destino={destino} origem={origem} plataforma={plataforma} controle={controle}
        roteiro={dados.roteiro} guia={guias[plataforma]}
        aoEscolher={escolher} avisoDaEscolha={aviso} desbloqueios={plataforma === 'steam' ? sincronizacao.desbloqueios : new Set()}
        icones={sincronizacao.icones} />}
    </div>
    {secao !== 'guia' && <InformacoesDoSilentHill origem={origem} atalho={secao === 'geral'} />}
    {secao === 'geral' && <HistoricoDoSilentHill />}
  </div>;
}
