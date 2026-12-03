import type { ReactNode, Ref } from 'react';
import { caminhoDasConquistasSteam, ConquistasSteam, useMarcacoesSteam, type useDefinicoesSteam } from './conquistas-steam';
import type { ProgressoMedido } from './dados-do-inicio';
import { caminhoDaFicha, origemDaFicha, textoDeVoltaDoJogo, type DestinoDoJogo } from './destinos-do-inicio';
import { focarAoReabrirGuia, GuiaDoPiloto, IndiceDoGuia, tituloDaEtapaPublicada } from './guia-do-piloto';
import { caminhoDoPiloto, fonteDoGuia, guiaPublicado } from './guia-publicado';
import { HistoricoDoPiloto } from './historico-do-piloto';
import { Icone } from './inicio';
import { CapaDoJogoOnline, plataformasDoJogo, type DadosDoJogoOnline } from './jogos-do-catalogo';
import trofeuPlatina from './recursos/trofeu-platina.png';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { VisaoGeralDoPiloto } from './visao-geral-do-piloto';
import './ficha-do-piloto.css';

type Propriedades = {
  jogo: DadosDoJogoOnline & { id_aplicativo_steam: 292030 };
  titulo: Ref<HTMLHeadingElement>;
  caminhoDeVolta: string;
  destino?: DestinoDoJogo;
  conquistaSelecionada: string | null;
  definicoes: ReturnType<typeof useDefinicoesSteam>;
  busca: ReactNode;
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

const etapaEmDestaque = guiaPublicado.guia.etapas[0];
const itensDoGuia = guiaPublicado.guia.listas.flatMap(({ itens }) => itens);

export function FichaDoPiloto({ jogo, titulo, caminhoDeVolta, destino, conquistaSelecionada,
  definicoes, busca, temPacote, pacoteInstalado }: Propriedades) {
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
  const parteAtiva = destinoPublicado?.secao === 'guia' ? destinoPublicado.parte ?? 'preparacao' : 'roteiro';
  const dados = definicoes.estado?.tipo === 'pronto' ? definicoes.estado.dados : undefined;
  const marcacoes = useMarcacoesSteam(jogo.id_aplicativo_steam, dados);
  const progressoGuia = useProgressoDoJogo(guiaPublicado.jogo.identificador, true);
  const podeRetomar = progressoGuia.estado.estado === 'pronto'
    && progressoGuia.estado.progresso.etapa_atual === etapaEmDestaque.identificador;
  const progressoSteam = dados?.length && marcacoes.progresso.estado.estado === 'pronto'
    ? { marcados: marcacoes.totalMarcadas, total: dados.length } : undefined;
  const itensMarcados = progressoGuia.estado.estado === 'pronto' ? new Set(progressoGuia.estado.progresso.itens_concluidos) : undefined;
  const progressoChecklist = itensMarcados
    ? { marcados: itensDoGuia.filter(({ identificador }) => itensMarcados.has(identificador)).length, total: itensDoGuia.length }
    : undefined;
  const edicaoNoTitulo = jogo.edicao && jogo.titulo.endsWith(jogo.edicao) ? jogo.edicao : null;
  const nome = edicaoNoTitulo ? jogo.titulo.slice(0, -edicaoNoTitulo.length).trimEnd().replace(/\s+[—–-]$/, '') : jogo.titulo;
  const abas = [
    { alvo: 'geral', href: geral, rotulo: 'Visão geral', icone: 'resumo' },
    { alvo: 'conquistas', href: conquistas, rotulo: 'Conquistas', icone: 'trofeu' },
    { alvo: 'guia', href: guia, rotulo: 'Guia de Platina', icone: 'livro' },
  ] as const;

  return (
    <>
      <div className="barra-inicio barra-ficha">
        <a className="voltar-catalogo" href={caminhoDeVolta}>
          {textoDeVoltaDoJogo(caminhoDeVolta)}
        </a>
        {busca}
      </div>
      <div className={secao === 'geral' ? 'ficha-piloto ficha-piloto-com-historico' : 'ficha-piloto'}>
        <header className="painel destaque-ficha">
          {jogo.id_arte ? (
            <CapaDoJogoOnline classe="arte-ficha" identificador={jogo.id_arte} panoramica alternativa={jogo.id_capa} />
          ) : jogo.id_capa && <CapaDoJogoOnline classe="capa-ficha" identificador={jogo.id_capa} />}
          <div className="identidade-ficha">
            <span>PC · Steam</span>
            <h1 ref={titulo} tabIndex={-1}>{nome}{edicaoNoTitulo && <> <span>{edicaoNoTitulo}</span></>}</h1>
            <a className="botao botao-principal" href={podeRetomar ? roteiro : guia}
              onClick={podeRetomar ? (evento) => focarAoReabrirGuia(evento, tituloDaEtapaPublicada) : undefined}>
              <Icone nome="livro" /> {podeRetomar ? 'Retomar roteiro' : 'Abrir guia'} <Icone nome="avancar" />
            </a>
          </div>
        </header>
        <nav className="abas-ficha" aria-label="Seções do jogo">
          {abas.map(({ alvo, href, rotulo, icone }) => (
            <a key={alvo} href={href} aria-current={alvo === secao ? 'location' : undefined}><Icone nome={icone} />{rotulo}</a>
          ))}
        </nav>
        <div className="conteudo-ficha">
          {secao === 'geral' && <VisaoGeralDoPiloto capturas={jogo.ids_capturas ?? []} total={dados?.length} />}
          {secao === 'guia' && (pacoteInstalado || (
            <>
              <GuiaDoPiloto destino={destinoPublicado} progresso={progressoGuia}
                indiceCompacto={<IndiceDoGuia parteAtiva={parteAtiva} origem={origem} compacto />} />
              {temPacote && <p><a className="ligacao-inicio" href={caminhoDoPacote}>Ver pacote instalado</a></p>}
            </>
          ))}
          <div hidden={secao === 'guia'}>
            <ConquistasSteam key={conquistaSelecionada || ''} jogo={jogo} definicoes={definicoes}
              conquistaSelecionada={conquistaSelecionada} marcacoes={marcacoes} resumida={secao !== 'conquistas'} origem={origem} />
          </div>
        </div>
        <aside className="lateral-ficha" aria-label="Resumo do jogo">
          {secao !== 'geral' && <section className="painel painel-ficha" aria-labelledby="progresso-ficha">
            <h2 id="progresso-ficha"><Icone nome="trofeu" /> Meu progresso</h2>
            <div className="progresso-ficha">
              <img src={trofeuPlatina} alt="" width="96" height="116" />
              <div>
                {!mostraGuiaPublicado && (
                  <AtalhoDeProgresso href={conquistas} rotulo="Conquistas marcadas" icone="trofeu" progresso={progressoSteam}
                    estado={dados?.length === 0 ? 'Sem conquistas' : '—'} />
                )}
                <AtalhoDeProgresso href={checklist} rotulo="Checklist do guia" icone="lista" progresso={progressoChecklist} estado="—"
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
                <div><small>Checklist do guia</small><p>{etapaEmDestaque.titulo}</p></div>
              </div>
              <a className="botao botao-principal" href={guia}><Icone nome="livro" /> Abrir guia <Icone nome="avancar" /></a>
              <a className="ligacao-inicio" href={checklist}>Abrir checklist <Icone nome="avancar" /></a>
            </section>
          )}
        </aside>
        {secao === 'geral' && <HistoricoDoPiloto idAplicativo={jogo.id_aplicativo_steam} />}
      </div>
    </>
  );
}
