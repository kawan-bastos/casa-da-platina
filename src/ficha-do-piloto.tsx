import { lazy, Suspense, useState, useSyncExternalStore, type ComponentProps, type ReactNode, type Ref } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { caminhoDasConquistasSteam, ConquistasSteam, type useDefinicoesSteam } from './conquistas-steam';
import type { ProgressoMedido } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import {
  conquistaDaPlatina, guardarEscolhaDoGuia, identificadoresDoProgressoDoGuia, lerEscolhaDoGuia, nomesDasPlataformasDoGuia,
  type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { caminhoDoPiloto, estimativasDoGuiaPublicado, fonteDoGuia, guiaPublicado, plataformasDoGuiaPublicado } from './guia-publicado';
import { HistoricoDoPiloto } from './historico-do-piloto';
import { fonteDasImagensDoWitcher, imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { Icone, TrofeuDaCasa } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import type { ProgressoDoJogo } from './progresso';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, usePlatinaAtivaDoGuiaIncluido, useRastreamentoSteam, usePlatinasSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { InformacoesDoJogo, medirConquistasDoJogoBase, VisaoGeralDaFicha } from './visao-geral-da-ficha';
import { conquistasDoGuiaDesbloqueadas } from './vinculos-com-a-steam';
import { usarDadosDoWitcher } from './witcher-online';
import { MapaDoWitcher } from './interface-do-mapa-witcher';

const GuiaDoPiloto = lazy(() => import('./guia-do-piloto').then(({ GuiaDoPiloto }) => ({ default: GuiaDoPiloto })));

type Propriedades = {
  jogo: DadosDoJogoOnline & { id_aplicativo_steam: 292030 };
  titulo: Ref<HTMLHeadingElement>;
  caminhoDeVolta: string;
  destino?: DestinoDoJogo;
  conquistaSelecionada: string | null;
  definicoes: ReturnType<typeof useDefinicoesSteam>;
  pacoteInstalado?: ReactNode;
  temPacote: boolean;
};

function AtalhoDeProgresso({ href, progresso, estado }: {
  href: string; progresso?: ProgressoMedido; estado: string;
}) {
  const rotulo = 'Conquistas alcançadas';
  return (
    <a className="linha-progresso-ficha" href={href}>
      <Icone nome="trofeu" />
      <span>
        {rotulo}
        <strong role="status">{progresso ? `${progresso.marcados} de ${progresso.total}` : estado}</strong>
        {progresso && <progress max={progresso.total} value={progresso.marcados} aria-label={rotulo} />}
      </span>
      <Icone nome="avancar" />
    </a>
  );
}

const plataformasDaFicha = plataformasDoGuiaPublicado.join(' · ');
const informacoesDoWitcher = [
  { titulo: 'Plataformas', texto: plataformasDaFicha },
  { titulo: 'Gênero', texto: 'RPG de ação' },
  { titulo: 'Modo', texto: 'Um jogador' },
  { titulo: 'Desenvolvedora', texto: 'CD PROJEKT RED' },
  { titulo: 'Idioma', texto: 'Português do Brasil' },
  { titulo: 'Edição', texto: 'Remastered (Steam, Xbox Series X|S e PS5) · Complete Edition / GOTY (Xbox One e PS4)' },
];
const capturasIncluidas = imagensIncluidasDoWitcher.capturas.map((incluida) => ({ incluida }));

function VisaoGeralDoPiloto({ jogo, tituloRef, abas, origem, plataforma, edicao, salvo, ativa }: {
  jogo: Propriedades['jogo']; tituloRef: Propriedades['titulo'];
  abas: ComponentProps<typeof AbasDaFicha>['abas']; origem?: OrigemDaFicha;
  plataforma: PlataformaDoGuia; edicao: 'steam' | 'xbox' | EdicaoPlayStation; salvo?: ProgressoDoJogo; ativa: boolean;
}) {
  const { guiasDoWitcher } = usarDadosDoWitcher();
  const { estado } = useRastreamentoSteam(jogo.id_aplicativo_steam);
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const guia = guiasDoWitcher[plataforma];
  const etapa = guia.etapas.find(({ identificador }) => identificador === salvo?.etapa_atual);
  const retomada = etapa || ativa
    ? { href: caminhoDaFicha(guiaPublicado.jogo, { secao: 'roteiro', etapa: etapa?.identificador, edicao }, origem), etapa: etapa?.titulo }
    : undefined;
  const marcadas = plataforma === 'steam' ? (estado?.desbloqueios
    ? conquistasDoGuiaDesbloqueadas(guia, jogo.id_aplicativo_steam, estado.desbloqueios) : undefined)
    : salvo && new Set(salvo.conquistas_concluidas);
  const capturas = conectado && jogo.ids_capturas?.length
    ? jogo.ids_capturas.map((identificador, indice) => ({ identificador, incluida: imagensIncluidasDoWitcher.capturas[indice] }))
    : capturasIncluidas;

  return <VisaoGeralDaFicha jogo={jogo} tituloRef={tituloRef} contexto={plataformasDaFicha} abas={abas}
    descricao={[
      'Geralt de Rívia, um caçador de monstros, atravessa um continente em guerra à procura de Ciri, sua filha adotiva. A busca passa pelos pântanos de Velen, pelas ruas de Novigrad e pelas ilhas de Skellige. As decisões de Geralt podem mudar o rumo de uma missão e o destino de quem ele encontra.',
      'O combate combina espadas, esquivas, sinais de magia e preparo com óleos e poções. Entre as missões principais, você investiga rastros para cumprir contratos, melhora o equipamento e pode parar para jogar Gwent.',
    ]}
    capturas={capturas} informacoes={informacoesDoWitcher}
    fontes={[
      { titulo: 'CD PROJEKT RED · Ficha oficial', endereco: 'https://www.thewitcher.com/br/pt-br/witcher3' },
      { titulo: 'Ficha e imagens na Steam', endereco: fonteDasImagensDoWitcher },
      { titulo: 'IGDB · Dados do jogo', endereco: `https://www.igdb.com/games/${encodeURIComponent(jogo.slug ?? '')}` },
      { titulo: 'Steam · Lista de conquistas', endereco: 'https://steamcommunity.com/achievements/292030?l=brazilian' },
      { titulo: 'Notas da CD PROJEKT RED', endereco: fonteDoGuia },
    ]}
    historico={<HistoricoDoPiloto idAplicativo={jogo.id_aplicativo_steam} />}
    acaoDaPlatina={<AcaoDaPlatina plataforma={edicao} />} retomada={retomada}
    platina={{
      estimativas: estimativasDoGuiaPublicado, escopoDoTempo: '100% com expansões',
      temPerdiveis: true, notaDosPerdiveis: 'Cartas e escolhas',
      plataforma: plataforma === 'playstation' ? `PlayStation · ${edicao.toUpperCase()}` : nomesDasPlataformasDoGuia[plataforma],
      unidade: plataforma === 'playstation' ? 'troféus' : 'conquistas',
      progresso: medirConquistasDoJogoBase(guia.conquistas, marcadas, conquistaDaPlatina),
      integracao: plataforma === 'steam' && <SituacaoDaPlatinaSteam />,
      requisitos: <>
        <p><strong>Steam.</strong> São 78 conquistas com as expansões.</p>
        <p><strong>Xbox.</strong> A lista coberta soma 78 conquistas e 2.000 G, incluindo as expansões.</p>
        <p><strong>PlayStation.</strong> Os 52 troféus do jogo base rendem a platina. A lista completa soma 79 troféus, contando a platina e as expansões.</p>
        <p>Para <em>Seguiu o Caminho</em>, mantenha Marcha da Morte até o fim da campanha. Faça saves manuais antes de torneios de Gwent e pontos de avanço na história. Jogue Gwent e faça contratos ao longo da campanha para reduzir a coleta no final.</p>
      </>,
      expansoes: <p><em>Hearts of Stone</em> e <em>Blood and Wine</em> vêm com a edição Remastered e acrescentam 13 objetivos cada ao 100% da lista. <em>Colecionador de cartas</em> pede as cartas do jogo base.</p>,
    }} />;
}

export function FichaDoPiloto({ jogo, titulo, caminhoDeVolta, destino, conquistaSelecionada,
  definicoes, temPacote, pacoteInstalado }: Propriedades) {
  const origem = origemDaFicha(caminhoDeVolta);
  const geral = caminhoDaFicha(guiaPublicado.jogo, undefined, origem);
  const conquistas = caminhoDasConquistasSteam({ origem });
  const guia = caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia' }, origem);
  const roteiro = caminhoDaFicha(guiaPublicado.jogo, { secao: 'roteiro' }, origem);
  const caminhoDoPacote = `${caminhoDoPiloto}?conteudo=instalado${origem ? `&origem=${origem}` : ''}`;
  const mostraMapa = destino?.secao === 'mapa';
  const destinoPublicado = mostraMapa ? undefined : destino;
  const secao = conquistaSelecionada !== null ? 'conquistas' : pacoteInstalado || destinoPublicado ? 'guia' : 'geral';
  const mostraGuiaPublicado = (secao === 'guia' || mostraMapa) && !pacoteInstalado;
  const rastreamento = useRastreamentoSteam();
  const platina = usePlatinasSteam().get(292030);
  const percentualDaPlatina = platina?.progresso && platina.progresso.total > 0
    ? Math.min(1, Math.max(0, platina.progresso.marcados / platina.progresso.total)) : undefined;
  const dados = rastreamento.estado?.definicoes.length ? rastreamento.estado.definicoes
    : definicoes.estado?.tipo === 'pronto' ? definicoes.estado.dados : undefined;
  const [escolha, definirEscolha] = useState<{ plataforma: PlataformaDoGuia; edicao: EdicaoPlayStation }>(() => {
    const edicao = destino?.secao === 'roteiro' ? destino.edicao : undefined;
    if (edicao === 'ps4' || edicao === 'ps5') return { plataforma: 'playstation', edicao };
    if (edicao === 'steam' || edicao === 'xbox') return { plataforma: edicao, edicao: 'ps5' };
    try {
      return lerEscolhaDoGuia(localStorage);
    } catch {
      return { plataforma: 'steam', edicao: 'ps5' };
    }
  });
  const [avisoDaEscolha, definirAvisoDaEscolha] = useState<string>();
  const chaveDoGuia = escolha.plataforma === 'playstation' ? escolha.edicao : escolha.plataforma;
  const progressoSteamDoGuia = useProgressoDoJogo(identificadoresDoProgressoDoGuia.steam, true);
  const progressoXbox = useProgressoDoJogo(identificadoresDoProgressoDoGuia.xbox, true);
  const progressoPs5 = useProgressoDoJogo(identificadoresDoProgressoDoGuia.ps5, true);
  const progressoPs4 = useProgressoDoJogo(identificadoresDoProgressoDoGuia.ps4, true);
  const progressoGuia = { steam: progressoSteamDoGuia, xbox: progressoXbox, ps5: progressoPs5, ps4: progressoPs4 }[chaveDoGuia];
  const salvo = progressoGuia.estado.estado === 'pronto' ? progressoGuia.estado.progresso : undefined;
  const podeRetomar = Boolean(salvo?.etapa_atual);
  const platinaDaEdicaoAtiva = usePlatinaAtivaDoGuiaIncluido(jogo.id_aplicativo_steam, chaveDoGuia);
  const mostraSteam = chaveDoGuia === 'steam';
  const progressoSteam = rastreamento.progresso;
  const abas = [
    { alvo: 'geral', href: geral, rotulo: 'Visão geral' },
    { alvo: 'conquistas', href: conquistas, rotulo: 'Conquistas' },
    { alvo: 'guia', href: guia, rotulo: 'Guia de Platina' },
    { alvo: 'mapa', href: caminhoDaFicha(guiaPublicado.jogo, { secao: 'mapa' }, origem), rotulo: 'Mapa interativo' },
  ] as const;

  function escolherPlataforma(plataforma: PlataformaDoGuia, edicao: EdicaoPlayStation) {
    definirEscolha({ plataforma, edicao });
    try {
      guardarEscolhaDoGuia(localStorage, plataforma, edicao);
      definirAvisoDaEscolha(undefined);
    } catch {
      definirAvisoDaEscolha('Não foi possível guardar a escolha da plataforma para a próxima abertura.');
    }
  }

  if (secao === 'geral' && !mostraMapa) return <VisaoGeralDoPiloto jogo={jogo} tituloRef={titulo} abas={abas}
    origem={origem} plataforma={escolha.plataforma} edicao={chaveDoGuia} salvo={salvo} ativa={platinaDaEdicaoAtiva} />;

  return (
    <>
      <div className={`ficha-piloto${mostraGuiaPublicado ? ' ficha-piloto-com-guia' : ''}${mostraMapa ? ' ficha-piloto-com-mapa' : ''}`}>
        {mostraGuiaPublicado ? <TopoDaFichaDoGuia titulo={guiaPublicado.jogo.titulo} tituloRef={titulo}
          plataformas={plataformasDaFicha} arte={imagensIncluidasDoWitcher.destaque}
          capa={imagensIncluidasDoWitcher.capa}
          resumo={mostraMapa && platina?.ativa && <span className="indicador-platina-em-andamento" role="status"
            title={percentualDaPlatina === undefined ? 'Progresso de conquistas indisponível' : `${platina.progresso!.marcados} de ${platina.progresso!.total} conquistas`}>
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" className="trilho-da-platina" />
              <circle cx="16" cy="16" r="12" className="arco-da-platina" pathLength="100"
                strokeDasharray={percentualDaPlatina === undefined ? '20 80' : `${percentualDaPlatina * 100} 100`} /></svg>
            Platina em andamento
          </span>}>
          {<AcaoDaPlatina plataforma={chaveDoGuia} />}
        </TopoDaFichaDoGuia> : <DestaqueDoJogo jogo={jogo} tituloRef={titulo} classe="destaque-ficha"
          contexto={plataformasDaFicha}>
          {<AcaoDaPlatina plataforma={chaveDoGuia} />}
          {podeRetomar && secao !== 'guia' && <LinkDeRetomada rotulo="Retomar roteiro" href={roteiro} />}
        </DestaqueDoJogo>}
        <AbasDaFicha abas={abas} selecionada={mostraMapa ? 'mapa' : secao} />
        <div className="conteudo-ficha">
          {mostraMapa && <MapaDoWitcher plataforma={escolha.plataforma} origem={origem} marcador={destino.marcador} />}
          {!mostraGuiaPublicado && secao !== 'guia' && mostraSteam && <SituacaoDaPlatinaSteam />}
          {secao === 'guia' && (pacoteInstalado || (
            <>
              <Suspense fallback={<p role="status">Abrindo o roteiro…</p>}>
                <GuiaDoPiloto destino={destinoPublicado} origem={origem} progresso={progressoGuia}
                  plataforma={escolha.plataforma} edicao={escolha.edicao} aoEscolher={escolherPlataforma} avisoDaEscolha={avisoDaEscolha} />
              </Suspense>
              {temPacote && <p><a className="botao botao-secundario abrir-roteiro-da-preparacao" href={caminhoDoPacote}>Ver pacote instalado</a></p>}
            </>
          ))}
          {secao === 'conquistas' && !mostraMapa && (
            <ConquistasSteam key={conquistaSelecionada || ''} jogo={jogo} definicoes={definicoes}
              conquistaSelecionada={conquistaSelecionada} resumida={false} origem={origem} />
          )}
        </div>
        {!mostraGuiaPublicado && <aside className="lateral-ficha" aria-label="Resumo do jogo">
          {secao !== 'geral' && <section className="painel painel-ficha" aria-labelledby="progresso-ficha">
            <h2 id="progresso-ficha"><Icone nome="trofeu" /> Meu progresso</h2>
            <div className="progresso-ficha">
              <TrofeuDaCasa />
              <div>
                <AtalhoDeProgresso href={conquistas} progresso={progressoSteam}
                  estado={!rastreamento.ativo && dados?.length === 0 ? 'Sem conquistas' : '—'} />
              </div>
            </div>
          </section>}
          <section className="painel painel-ficha" aria-labelledby="informacoes-ficha">
            <h2 id="informacoes-ficha"><Icone nome="informacao" /> Informações do jogo</h2>
            <InformacoesDoJogo informacoes={informacoesDoWitcher} />
            <details className="fontes-ficha">
              <summary>Fontes <small>IGDB · Steam · CD PROJEKT RED</small></summary>
              <a href={fonteDasImagensDoWitcher} target="_blank" rel="noopener noreferrer">
                Ficha e imagens de CD PROJEKT RED na Loja Steam (abre em outra janela)
              </a>
              <a href={`https://www.igdb.com/games/${encodeURIComponent(jogo.slug ?? '')}`} target="_blank" rel="noopener noreferrer">
                Dados do jogo na IGDB (abre em outra janela)
              </a>
              <a href={`https://steamcommunity.com/achievements/${jogo.id_aplicativo_steam}`} target="_blank" rel="noopener noreferrer">
                Conquistas na Steam (abre em outra janela)
              </a>
              <a href={fonteDoGuia} target="_blank" rel="noopener noreferrer">Notas da CD PROJEKT RED (abre em outra janela)</a>
            </details>
          </section>
        </aside>}
      </div>
    </>
  );
}
