import { lazy, Suspense, useState, type ReactNode, type Ref } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { caminhoDasConquistasSteam, ConquistasSteam, type useDefinicoesSteam } from './conquistas-steam';
import type { ProgressoMedido } from './dados-do-inicio';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo } from './destinos-do-inicio';
import { focarAoReabrirGuia, IndiceDoGuia, tituloDaEtapaPublicada } from './navegacao-do-guia-publicado';
import {
  etapaDaCartaDeZoltan, guardarEscolhaDoGuia, identificadoresDoProgressoDoGuia, lerEscolhaDoGuia,
  nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { caminhoDoPiloto, fonteDoGuia, guiaPublicado, parteDoGuiaPublicada } from './guia-publicado';
import { HistoricoDoPiloto } from './historico-do-piloto';
import { Icone, TrofeuDaCasa } from './inicio';
import { plataformasDoJogo, type DadosDoJogoOnline } from './jogos-do-catalogo';
import { AcaoDaPlatinaSteam, SituacaoDaPlatinaSteam, useRastreamentoSteam } from './rastreamento-steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { VisaoGeralDoPiloto } from './visao-geral-do-piloto';
import './ficha-do-piloto.css';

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

function AtalhoDeProgresso({ href, rotulo, icone, progresso, estado, alvoAoReabrir }: {
  href: string; rotulo: string; icone: 'trofeu' | 'lista'; progresso?: ProgressoMedido; estado: string; alvoAoReabrir?: string;
}) {
  return (
    <a className="linha-progresso-ficha" href={href}
      onClick={alvoAoReabrir ? (evento) => focarAoReabrirGuia(evento, alvoAoReabrir) : undefined}>
      <Icone nome={icone} />
      <span>
        {rotulo}
        <strong role="status">{progresso ? `${progresso.marcados} de ${progresso.total}` : estado}</strong>
        {progresso && <progress max={progresso.total} value={progresso.marcados} aria-label={rotulo} />}
      </span>
      <Icone nome="avancar" />
    </a>
  );
}

const itensDoGuia = guiaPublicado.guia.listas.flatMap(({ itens }) => itens);

export function FichaDoPiloto({ jogo, titulo, caminhoDeVolta, destino, conquistaSelecionada,
  definicoes, temPacote, pacoteInstalado }: Propriedades) {
  const origem = origemDaFicha(caminhoDeVolta);
  const geral = caminhoDaFicha(guiaPublicado.jogo, undefined, origem);
  const conquistas = caminhoDasConquistasSteam({ origem });
  const guia = caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia' }, origem);
  const roteiro = caminhoDaFicha(guiaPublicado.jogo, { secao: 'roteiro' }, origem);
  const checklist = caminhoDaFicha(guiaPublicado.jogo, { secao: 'checklists' }, origem);
  const caminhoDoPacote = `${caminhoDoPiloto}?conteudo=instalado${origem ? `&origem=${origem}` : ''}`;
  const destinoPublicado = destino?.secao === 'mapa' ? undefined : destino;
  const secao = conquistaSelecionada !== null ? 'conquistas' : pacoteInstalado || destinoPublicado ? 'guia' : 'geral';
  const mostraGuiaPublicado = secao === 'guia' && !pacoteInstalado;
  const parteAtiva = parteDoGuiaPublicada(destinoPublicado);
  const rastreamento = useRastreamentoSteam();
  const dados = rastreamento.estado?.definicoes.length ? rastreamento.estado.definicoes
    : definicoes.estado?.tipo === 'pronto' ? definicoes.estado.dados : undefined;
  const [escolha, definirEscolha] = useState<{ plataforma: PlataformaDoGuia; edicao: EdicaoPlayStation }>(() => {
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
  const podeRetomar = progressoGuia.estado.estado === 'pronto'
    && Boolean(progressoGuia.estado.progresso.etapa_atual);
  const mostraSteam = !mostraGuiaPublicado || chaveDoGuia === 'steam';
  const progressoSteam = rastreamento.progresso;
  const itensMarcados = progressoGuia.estado.estado === 'pronto' ? new Set(progressoGuia.estado.progresso.itens_concluidos) : undefined;
  const progressoChecklist = itensMarcados
    ? { marcados: itensDoGuia.filter(({ identificador }) => itensMarcados.has(identificador)).length, total: itensDoGuia.length }
    : undefined;
  const abas = [
    { alvo: 'geral', href: geral, rotulo: 'Visão geral', icone: 'resumo' },
    { alvo: 'conquistas', href: conquistas, rotulo: 'Conquistas', icone: 'trofeu' },
    { alvo: 'guia', href: guia, rotulo: 'Guia de Platina', icone: 'livro' },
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

  return (
    <>
      <div className={secao === 'geral' ? 'ficha-piloto ficha-piloto-com-historico' : 'ficha-piloto'}>
        {mostraGuiaPublicado ? <header className="topo-ficha-do-guia">
          <h1 ref={titulo} tabIndex={-1}>The Witcher 3: Wild Hunt</h1>
          {mostraSteam && <AcaoDaPlatinaSteam />}
        </header> : <DestaqueDoJogo jogo={jogo} tituloRef={titulo} classe="destaque-ficha"
          contexto={mostraSteam ? 'PC · Steam' : nomesDasPlataformasDoGuia[escolha.plataforma]}>
          {mostraSteam && <AcaoDaPlatinaSteam />}
          {podeRetomar && secao !== 'guia' && <LinkDeRetomada rotulo="Retomar roteiro" href={roteiro} />}
        </DestaqueDoJogo>}
        <nav className="abas-ficha" aria-label="Seções do jogo">
          {abas.map(({ alvo, href, rotulo, icone }) => (
            <a key={alvo} href={href} aria-current={alvo === secao ? 'location' : undefined}><Icone nome={icone} />{rotulo}</a>
          ))}
        </nav>
        <div className="conteudo-ficha">
          {mostraSteam && <SituacaoDaPlatinaSteam />}
          {secao === 'geral' && <VisaoGeralDoPiloto capturas={jogo.ids_capturas ?? []} total={dados?.length || undefined} />}
          {secao === 'guia' && (pacoteInstalado || (
            <>
              <Suspense fallback={<p role="status">Abrindo o roteiro…</p>}>
                <GuiaDoPiloto destino={destinoPublicado} origem={origem} progresso={progressoGuia}
                  plataforma={escolha.plataforma} edicao={escolha.edicao} aoEscolher={escolherPlataforma} avisoDaEscolha={avisoDaEscolha}
                  indiceCompacto={<IndiceDoGuia parteAtiva={parteAtiva} origem={origem} compacto />} />
              </Suspense>
              {temPacote && <p><a className="ligacao-inicio" href={caminhoDoPacote}>Ver pacote instalado</a></p>}
            </>
          ))}
          <div hidden={secao === 'guia'}>
            <ConquistasSteam key={conquistaSelecionada || ''} jogo={jogo} definicoes={definicoes}
              conquistaSelecionada={conquistaSelecionada} resumida={secao !== 'conquistas'} origem={origem} />
          </div>
        </div>
        <aside className="lateral-ficha" aria-label="Resumo do jogo">
          {secao !== 'geral' && <section className="painel painel-ficha" aria-labelledby="progresso-ficha">
            <h2 id="progresso-ficha"><Icone nome="trofeu" /> Meu progresso</h2>
            <div className="progresso-ficha">
              <TrofeuDaCasa />
              <div>
                {!mostraGuiaPublicado && (
                  <AtalhoDeProgresso href={conquistas} rotulo="Conquistas alcançadas"
                    icone="trofeu" progresso={progressoSteam}
                    estado={!rastreamento.ativo && dados?.length === 0 ? 'Sem conquistas' : '—'} />
                )}
                <AtalhoDeProgresso href={checklist} rotulo="Checklists do guia" icone="lista" progresso={progressoChecklist} estado="—"
                  alvoAoReabrir={tituloDaEtapaPublicada} />
              </div>
            </div>
          </section>}
          {mostraGuiaPublicado ? <IndiceDoGuia parteAtiva={parteAtiva} origem={origem} /> : <section className="painel painel-ficha" aria-labelledby="informacoes-ficha">
            <h2 id="informacoes-ficha"><Icone nome="informacao" /> Informações do jogo</h2>
            <dl className="informacoes-ficha">
              {secao === 'geral' ? (
                <>
                  <div><dt>Plataforma</dt><dd>PC · Steam</dd></div>
                  <div><dt>Gênero</dt><dd>RPG de ação</dd></div>
                  <div><dt>Modo</dt><dd>Um jogador</dd></div>
                  <div><dt>Desenvolvedora</dt><dd>CD PROJEKT RED</dd></div>
                  <div><dt>Idioma</dt><dd>Português do Brasil</dd></div>
                </>
              ) : <div><dt>Plataformas</dt><dd>{plataformasDoJogo(jogo)}</dd></div>}
              {jogo.edicao && <div><dt>Edição</dt><dd>{jogo.edicao}</dd></div>}
              {secao !== 'geral' && <div><dt>Steam no PC</dt><dd>AppID {jogo.id_aplicativo_steam}</dd></div>}
            </dl>
            <details className="fontes-ficha">
              <summary>Fontes <small>IGDB · Steam · CD PROJEKT RED</small></summary>
              <a href="https://store.steampowered.com/app/292030/" target="_blank" rel="noopener noreferrer">
                Ficha oficial na Loja Steam (abre em outra janela)
              </a>
              <a href={`https://www.igdb.com/games/${encodeURIComponent(jogo.slug ?? '')}`} target="_blank" rel="noopener noreferrer">
                Dados do jogo na IGDB (abre em outra janela)
              </a>
              <a href={`https://steamcommunity.com/achievements/${jogo.id_aplicativo_steam}`} target="_blank" rel="noopener noreferrer">
                Conquistas na Steam (abre em outra janela)
              </a>
              <a href={fonteDoGuia} target="_blank" rel="noopener noreferrer">Notas da CD PROJEKT RED (abre em outra janela)</a>
            </details>
          </section>}
          {secao === 'geral' && (
            <section className="painel painel-ficha resumo-guia-visao-jogo" aria-labelledby="titulo-guia-visao-jogo">
              <h2 id="titulo-guia-visao-jogo"><Icone nome="trofeu" /> Guia de Platina</h2>
              <div>
                <span className="icone-ficha-atalho"><Icone nome="lista" /></span>
                <div><small>Checklist do guia</small><p>{etapaDaCartaDeZoltan.titulo}</p></div>
              </div>
              <a className="ligacao-inicio" href={checklist}>Abrir checklist <Icone nome="avancar" /></a>
            </section>
          )}
        </aside>
        {secao === 'geral' && <HistoricoDoPiloto idAplicativo={jogo.id_aplicativo_steam} />}
      </div>
    </>
  );
}
