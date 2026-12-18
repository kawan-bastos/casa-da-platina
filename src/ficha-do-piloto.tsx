import { lazy, Suspense, useEffect, useState, type ComponentProps, type ReactNode, type Ref } from 'react';
import conquistasSteamIncluidas from '../conteudo/conquistas-the-witcher-3.json' with { type: 'json' };
import { LinkDeRetomada } from './botao-de-retomada';
import { caminhoDasConquistasSteam, chaveDaConquista, type useDefinicoesSteam } from './conquistas-steam';
import type { ProgressoMedido } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { AbasDaFicha, TopoDaFichaDoGuia } from './estrutura-da-ficha';
import { FichaDeConquistas, type ConquistaNaFicha } from './ficha-de-conquistas';
import {
  conquistaDaPlatina, edicoesPlayStation, guardarEscolhaDoGuia, identificadoresDoProgressoDoGuia, lerEscolhaDoGuia, nomesDasPlataformasDoGuia,
  type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { caminhoDoPiloto, estimativasDoGuiaPublicado, fonteDoGuia, guiaPublicado, plataformasDoGuiaPublicado } from './guia-publicado';
import { HistoricoDoPiloto } from './historico-do-piloto';
import { fonteDasImagensDoWitcher, galeriaDoWitcher, imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { Icone, TrofeuDaCasa } from './inicio';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import type { ProgressoDoJogo } from './progresso';
import { AcaoDaPlatina, SituacaoDaPlatinaSteam, usePlatinaAtivaDoGuiaIncluido, useRastreamentoSteam, usePlatinasSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { urlDoIconeDaConquista } from './url-do-icone-da-conquista';
import { InformacoesDoJogo, medirConquistasDoJogoBase, VisaoGeralDaFicha } from './visao-geral-da-ficha';
import { conquistaDesbloqueadaNaSteam, conquistasDoGuiaDesbloqueadas } from './vinculos-com-a-steam';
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

function VisaoGeralDoPiloto({ jogo, tituloRef, abas, origem, plataforma, edicao, salvo, ativa }: {
  jogo: Propriedades['jogo']; tituloRef: Propriedades['titulo'];
  abas: ComponentProps<typeof AbasDaFicha>['abas']; origem?: OrigemDaFicha;
  plataforma: PlataformaDoGuia; edicao: 'steam' | 'xbox' | EdicaoPlayStation; salvo?: ProgressoDoJogo; ativa: boolean;
}) {
  const { guiasDoWitcher } = usarDadosDoWitcher();
  const { estado } = useRastreamentoSteam(jogo.id_aplicativo_steam);
  const guia = guiasDoWitcher[plataforma];
  const etapa = guia.etapas.find(({ identificador }) => identificador === salvo?.etapa_atual);
  const retomada = etapa || ativa
    ? { href: caminhoDaFicha(guiaPublicado.jogo, { secao: 'roteiro', etapa: etapa?.identificador, edicao }, origem), etapa: etapa?.titulo }
    : undefined;
  const marcadas = plataforma === 'steam' ? (estado?.desbloqueios
    ? conquistasDoGuiaDesbloqueadas(guia, jogo.id_aplicativo_steam, estado.desbloqueios) : undefined)
    : salvo && new Set(salvo.conquistas_concluidas);

  return <VisaoGeralDaFicha jogo={jogo} tituloRef={tituloRef} contexto={plataformasDaFicha} abas={abas}
    descricao={[
      'Geralt de Rívia, um caçador de monstros, atravessa um continente em guerra à procura de Ciri, sua filha adotiva. A busca passa pelos pântanos de Velen, pelas ruas de Novigrad e pelas ilhas de Skellige. As decisões de Geralt podem mudar o rumo de uma missão e o destino de quem ele encontra.',
      'O combate combina espadas, esquivas, sinais de magia e preparo com óleos e poções. Entre as missões principais, você investiga rastros para cumprir contratos, melhora o equipamento e pode parar para jogar Gwent.',
    ]}
    capturas={galeriaDoWitcher} informacoes={informacoesDoWitcher}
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
      conquistasPorPlataforma: <>
        <p><strong>Steam.</strong> São 78 conquistas com as expansões.</p>
        <p><strong>Xbox.</strong> A lista coberta soma 78 conquistas e 2.000 G, incluindo as expansões.</p>
        <p><strong>PlayStation.</strong> Os 52 troféus do jogo base rendem a platina. A lista completa soma 79 troféus, contando a platina e as expansões.</p>
      </>,
      expansoes: <p><em>Hearts of Stone</em> e <em>Blood and Wine</em> vêm com a edição Remastered e acrescentam 13 objetivos cada ao 100% da lista.</p>,
    }} />;
}

function ConquistasDoPiloto({ jogo, titulo, abas, plataforma, edicao, salvo, alvo, definicoes, roteiro }: {
  jogo: Propriedades['jogo']; titulo: Propriedades['titulo']; abas: ComponentProps<typeof AbasDaFicha>['abas'];
  plataforma: PlataformaDoGuia; edicao: 'steam' | 'xbox' | EdicaoPlayStation; salvo?: ProgressoDoJogo;
  alvo?: string; definicoes: Propriedades['definicoes']; roteiro: string;
}) {
  const { guiasDoWitcher, icones, iconesDaPlatina } = usarDadosDoWitcher();
  const { estado } = useRastreamentoSteam(jogo.id_aplicativo_steam);
  const { estado: estadoDaConsulta, consultar } = definicoes;
  const mostraSteam = plataforma === 'steam';
  const definicoesLocais = estado?.definicoes;
  useEffect(() => {
    if (mostraSteam && !definicoesLocais?.length && !estadoDaConsulta) void consultar(jogo);
  }, [mostraSteam, definicoesLocais, estadoDaConsulta, consultar, jogo]);

  const listaSteam = definicoesLocais?.length ? definicoesLocais
    : estadoDaConsulta?.tipo === 'pronto' ? estadoDaConsulta.dados : [];
  const extraPorId = new Map([...conquistasSteamIncluidas, ...listaSteam].map((item) => [item.identificador, item]));
  const steamPorObjetivo = new Map(guiasDoWitcher.steam.conquistas.map((meta) => [meta.identificador, meta.identificador_conquista_steam]));
  const marcadas = mostraSteam ? undefined : salvo && new Set(salvo.conquistas_concluidas);
  const desbloqueios = mostraSteam ? estado?.desbloqueios : undefined;
  const conquistas: ConquistaNaFicha[] = guiasDoWitcher[plataforma].conquistas.map((meta) => {
    const api = steamPorObjetivo.get(meta.identificador);
    const adicional = api ? extraPorId.get(api) : undefined;
    const arquivo = meta.identificador === conquistaDaPlatina && (edicao === 'ps4' || edicao === 'ps5')
      ? iconesDaPlatina[edicao] : icones[meta.identificador]?.desbloqueado ?? adicional?.icone;
    return {
      id: chaveDaConquista((mostraSteam && api) || meta.identificador),
      atalhos: api ? [meta.identificador, chaveDaConquista(api)] : [meta.identificador],
      titulo: (mostraSteam && adicional?.titulo) || meta.titulo,
      descricao: (mostraSteam && adicional?.descricao) || meta.texto,
      expansao: meta.dlc, oculta: adicional?.oculta || Boolean(meta.spoiler),
      icone: urlDoIconeDaConquista(arquivo ?? null, jogo.id_aplicativo_steam),
      alcancada: desbloqueios && api ? conquistaDesbloqueadaNaSteam(desbloqueios, api) : marcadas?.has(meta.identificador),
    };
  });
  if (mostraSteam) {
    const conhecidas = new Set(steamPorObjetivo.values());
    for (const item of listaSteam) {
      if (conhecidas.has(item.identificador)) continue;
      conquistas.push({
        id: chaveDaConquista(item.identificador), atalhos: [item.identificador],
        titulo: item.titulo ?? item.identificador, descricao: item.descricao, oculta: item.oculta,
        expansao: item.identificador.startsWith('EP1_') ? 'Hearts of Stone'
          : item.identificador.startsWith('EP2_') ? 'Blood and Wine' : undefined,
        icone: urlDoIconeDaConquista(item.icone, jogo.id_aplicativo_steam),
        alcancada: desbloqueios ? conquistaDesbloqueadaNaSteam(desbloqueios, item.identificador) : undefined,
      });
    }
  }
  const rotuloDaEdicao = edicao === 'ps4' || edicao === 'ps5'
    ? `PlayStation · ${edicoesPlayStation[edicao]}` : nomesDasPlataformasDoGuia[edicao];
  return <FichaDeConquistas key={`${edicao}:${alvo ?? ''}`} jogo={jogo} tituloRef={titulo} contexto={plataformasDaFicha}
    abas={abas} conquistas={conquistas} alvo={alvo} edicao={rotuloDaEdicao} trofeus={plataforma === 'playstation'}
    integracao={mostraSteam && <SituacaoDaPlatinaSteam />}>
    <AcaoDaPlatina plataforma={edicao} />
    {salvo?.etapa_atual && <LinkDeRetomada rotulo="Retomar roteiro" href={roteiro} />}
  </FichaDeConquistas>;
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
  const alvoDaConquista = conquistaSelecionada || (destino?.secao === 'conquistas' ? destino.conquista : undefined);
  const secao = conquistaSelecionada !== null || destino?.secao === 'conquistas' ? 'conquistas'
    : pacoteInstalado || destinoPublicado ? 'guia' : 'geral';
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

  if (secao === 'conquistas' && !mostraMapa) return <ConquistasDoPiloto jogo={jogo} titulo={titulo} abas={abas}
    plataforma={escolha.plataforma} edicao={chaveDoGuia} salvo={salvo} alvo={alvoDaConquista} definicoes={definicoes} roteiro={roteiro} />;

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
