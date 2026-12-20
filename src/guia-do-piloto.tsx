import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import conquistasSteamIncluidas from '../conteudo/conquistas-the-witcher-3.json' with { type: 'json' };
import type { EsquemaDoCapitulo } from './capitulos-do-witcher';
import { ChecklistDoGuia, type GrupoDoChecklist } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  PreparacaoDoGuia, AvisoDoGuia, CapituloDoRoteiro, ColecionaveisDoCapitulo, ContinuarRoteiro, EstruturaDoGuia,
  focoEmSeletorDoGuia, FontesDoGuia, GrupoRecolhivelDoCapitulo, NavegacaoDosCapitulos, ObjetivosDoGuia, PassoDoGuia, SecaoDaEstruturaDoGuia,
  SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import { guiaPublicado, partesDoGuia, parteDoGuiaPublicada, type ParteDoGuia } from './guia-publicado';
import {
  agruparReceitasDoLoboPorNivel, conquistaDaPlatina, edicoesPlayStation, listaDaCartaDeZoltan,
  nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { Icone } from './inicio';
import { enderecoDaCapturaDoWitcher } from './imagens-do-witcher';
import { focarAoReabrirGuia, focarNoGuia, idDaParte, IndiceDoGuiaDoWitcher, LinkDoGuia, tituloDaEtapaPublicada } from './navegacao-do-guia-publicado';
import type { ListaDeVerificacao } from './pacotes';
import { useRastreamentoSteam } from './rastreamento-steam';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { conquistasDoGuiaDesbloqueadas, idDoPilotoSteam } from './vinculos-com-a-steam';
import { alvoDoPassoDoMapa } from './mapa-do-witcher';
import { usarMapaDoWitcher } from './mapa-witcher-online';
import { iconeDoPontoDoWitcher } from './cartografia-do-witcher';
import { IconeDoLocalNoMapa } from './icone-do-local-no-mapa';
import { usarDadosDoWitcher, type CapturaDoWitcher } from './witcher-online';

const tituloDoGuia = 'titulo-guia-publicado';
const conquistasOcultasDaSteam = new Set(conquistasSteamIncluidas.filter(({ oculta }) => oculta).map(({ identificador }) => identificador));
const idDaColecaoDeGwent = 'guia-lista-colecao-de-cartas';
const opcoesDePlataforma = (Object.keys(nomesDasPlataformasDoGuia) as PlataformaDoGuia[]).map((valor) => ({
  valor, rotulo: nomesDasPlataformasDoGuia[valor], simbolo: valor,
}));
const eChecklistDeGwent = (id: string) => id === listaDaCartaDeZoltan.identificador || id.startsWith('gwent-');
const idDoItem = (identificador: string) => `guia-lista-item-${identificador}`;
const passosDoPomarBrancoPorLista: Readonly<Partial<Record<string, number>>> = {
  'contratos-base': 6,
  'gwent-cartas-neutras-e-especiais-jogo-base': 3,
  'gwent-cartas-reinos-do-norte-jogo-base': 2,
};

const grupos = [
  { parte: 'jogo-base', dlc: null },
  { parte: 'hearts-of-stone', dlc: 'Hearts of Stone', orientacao: 'heartsOfStone', alvos: ['hos-inicio', 'hos-final'] },
  { parte: 'blood-and-wine', dlc: 'Blood and Wine', orientacao: 'bloodAndWine', alvos: ['baw-inicio', 'baw-finais'] },
] as const;

const gruposDoChecklist = [
  { id: idDaParte('gwent'), titulo: 'Gwent', inclui: ({ identificador }: ListaDeVerificacao) => eChecklistDeGwent(identificador) },
  ...grupos.map(({ dlc }) => ({
    id: dlc ? undefined : idDaParte('perdiveis'),
    titulo: dlc ?? 'Jogo base',
    inclui: (lista: ListaDeVerificacao) => lista.dlc === dlc && !eChecklistDeGwent(lista.identificador),
  })),
];

function EsquemaDoPasso({ esquema }: { esquema: EsquemaDoCapitulo }) {
  return (
    <figure className="imagem-do-passo">
      <img src={`${import.meta.env.BASE_URL}guias/${esquema.arquivo}`} alt={esquema.descricao}
        width={640} height={280} loading="lazy" />
      <figcaption>{esquema.legenda}</figcaption>
    </figure>
  );
}

function CapturaDoPasso({ captura, esquema }: {
  captura: CapturaDoWitcher;
  esquema?: EsquemaDoCapitulo;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId();
  const [falhou, definirFalha] = useState(false);
  const { arquivo, descricao, legenda, credito, fonte, largura, altura } = captura;
  const url = enderecoDaCapturaDoWitcher(arquivo);
  useEffect(() => definirFalha(false), [url]);
  const remota = url.startsWith('https://');
  const vertical = altura > largura ? ' captura-vertical' : '';
  if (falhou) return (
    <>
      <p role="status">Não foi possível carregar a imagem.</p>
      {esquema && <EsquemaDoPasso esquema={esquema} />}
    </>
  );

  return (
    <>
      <figure className={`imagem-do-passo captura-do-passo${vertical}`}>
        <button className="ampliar-captura-do-passo" type="button" aria-haspopup="dialog" aria-label={`Ampliar imagem. ${descricao}`}
          onClick={() => dialogo.current?.showModal()}>
          <img src={url} alt="" width={largura} height={altura} loading="lazy" decoding="async"
            referrerPolicy="no-referrer" onError={() => definirFalha(true)} />
          <span><Icone nome="ampliar" /> Ampliar imagem</span>
        </button>
        <figcaption>
          {legenda}
          <small><ConsultaExterna publica endereco={fonte}>{credito}</ConsultaExterna></small>
        </figcaption>
        <dialog className={`confirmacao captura-ampliada-do-passo${vertical}`} ref={dialogo} aria-labelledby={titulo}>
          <h2 id={titulo}>Imagem do jogo</h2>
          <img src={url} alt={descricao} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <p>{legenda}</p>
          <form className="acoes-confirmacao" method="dialog">
            <button className="botao botao-secundario" type="submit" autoFocus>Fechar imagem</button>
          </form>
        </dialog>
      </figure>
      {esquema && !remota && <EsquemaDoPasso esquema={esquema} />}
    </>
  );
}

function SecaoDoGuia({ parte, children }: { parte: ParteDoGuia; children: ReactNode }) {
  const definicao = partesDoGuia.find(({ identificador }) => identificador === parte)!;
  return (
    <SecaoDaEstruturaDoGuia id={idDaParte(parte)} titulo={definicao.rotulo} icone={definicao.icone}
      apresentacao={parte === 'checklist' || parte === 'roteiro' || parte === 'preparacao' || parte === 'fontes' ? parte : undefined}>
      {children}
    </SecaoDaEstruturaDoGuia>
  );
}

type Propriedades = {
  destino?: DestinoDoJogo;
  origem?: OrigemDaFicha;
  progresso: ControleDoProgresso;
  plataforma: PlataformaDoGuia;
  edicao: EdicaoPlayStation;
  aoEscolher: (plataforma: PlataformaDoGuia, edicao: EdicaoPlayStation) => void;
  avisoDaEscolha?: string;
};

export function GuiaDoPiloto({ destino, origem, progresso, plataforma, edicao, aoEscolher, avisoDaEscolha }: Propriedades) {
  const { marcadoresDaListaDoWitcher, marcadoresDoCapituloDoWitcher,
    marcadoresDoItemDoWitcher, marcadoresDoPassoDoWitcher } = usarMapaDoWitcher();
  const { estado, gravando, aviso, recarregar, salvar } = progresso;
  const { estado: estadoSteam } = useRastreamentoSteam();
  const { preparacao, capitulos, capturas, guiasDoWitcher, icones, iconesDaPlatina, orientacoes, fontes, dadosDoRoteiro,
    colecionaveisDoCapituloDoWitcher, imagemDoColecionavelDoWitcher } = usarDadosDoWitcher();
  const etapaDaCartaDeZoltan = dadosDoRoteiro.zoltan.etapa;
  const guia = guiasDoWitcher[plataforma];
  const etapasDoRoteiro = guia.etapas.filter((etapa) => etapa.identificador !== etapaDaCartaDeZoltan.identificador);
  const salvo = estado.estado === 'pronto' ? estado.progresso : undefined;
  const etapaSalva = salvo?.etapa_atual;
  const desbloqueios = conquistasDoGuiaDesbloqueadas(guia, plataforma === 'steam' ? idDoPilotoSteam : undefined, estadoSteam?.desbloqueios);
  const marcacoes = new Set(salvo?.conquistas_concluidas);
  const concluidas = new Set([...desbloqueios, ...marcacoes]);
  const itensMarcados = new Set(salvo?.itens_concluidos);
  const parteDoDestino = destino?.secao === 'guia' ? destino.parte : undefined;
  const alvoDoDestino = destino?.secao === 'guia' ? destino.alvo : undefined;
  const secaoDoDestino = destino?.secao;
  const carregandoRetomada = secaoDoDestino === 'roteiro' && estado.estado === 'carregando';
  const etapaDaRetomada = destino?.secao === 'roteiro' ? destino.etapa ?? etapaSalva : etapaSalva;
  const parteExibida = secaoDoDestino === 'roteiro' && etapaDaRetomada === etapaDaCartaDeZoltan.identificador
    ? 'checklist' : parteDoGuiaPublicada(destino);
  const etapaSolicitada = alvoDoDestino?.startsWith('guia-etapa-')
    ? alvoDoDestino.slice('guia-etapa-'.length).replace(/-passo-\d+$/, '') : undefined;
  const etapaAberta = etapasDoRoteiro.find(({ identificador }) => identificador === (etapaSolicitada ?? etapaDaRetomada))
    ?? etapasDoRoteiro[0];
  const indiceDoCapitulo = etapasDoRoteiro.indexOf(etapaAberta);
  const capitulo = capitulos[etapaAberta.identificador];
  const colecionaveis = parteExibida === 'roteiro' ? colecionaveisDoCapituloDoWitcher(etapaAberta) : [];
  const trofeus = plataforma === 'playstation';
  const objetivos = trofeus ? 'troféus' : 'conquistas';

  useEffect(() => {
    if (carregandoRetomada || focoEmSeletorDoGuia()) return;
    const alvoDaEtapa = etapaSalva && etapaSalva !== etapaDaCartaDeZoltan.identificador
      ? `guia-etapa-${etapaSalva}` : etapaSalva ? tituloDaEtapaPublicada : idDaParte('roteiro');
    const alvo = secaoDoDestino === 'checklists' ? tituloDaEtapaPublicada
      : secaoDoDestino === 'roteiro' ? alvoDaEtapa
      : parteDoDestino ? idDaParte(parteDoDestino) : tituloDoGuia;
    const destinoSolicitado = alvoDoDestino ?? alvo;
    focarNoGuia(document.getElementById(destinoSolicitado) ? destinoSolicitado : idDaParte(parteExibida));
    // A etapa salva é consultada ao abrir a retomada, sem interferir no foco durante a leitura.
  }, [secaoDoDestino, parteDoDestino, alvoDoDestino, carregandoRetomada, parteExibida]);

  const parteDaConquista = (dlc: string | null) => grupos.find((grupo) => grupo.dlc === dlc)?.parte ?? 'jogo-base';
  const capitulosParaNavegar = etapasDoRoteiro.map(({ identificador, titulo }) => ({ id: identificador, titulo }));
  const caminhoDoCapitulo = (id: string) => caminhoDaFicha(guiaPublicado.jogo, {
    secao: 'guia', parte: 'roteiro', alvo: `guia-etapa-${id}`,
  }, origem);
  const retomada = etapaSalva
    ? etapaSalva === etapaDaCartaDeZoltan.identificador
      ? caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte: 'checklist', alvo: tituloDaEtapaPublicada }, origem)
      : caminhoDoCapitulo(etapaSalva)
    : undefined;

  function vinculos(identificadores: string[], tipo: 'conquista' | 'lista') {
    if (!identificadores.length) return null;
    const entradas = tipo === 'lista' ? guia.listas : guia.conquistas;
    return (
      <ul className="vinculos-guia-publicado" aria-label={tipo === 'lista' ? 'Checklists relacionados' : `Veja os ${objetivos} relacionados`}>
        {identificadores.map((identificador) => {
          const entrada = entradas.find((item) => item.identificador === identificador)!;
          return <li key={identificador}>
            <LinkDoGuia parte={tipo === 'lista' ? 'checklist' : parteDaConquista(entrada.dlc)}
              alvo={`guia-${tipo}-${identificador}`} origem={origem}>{entrada.titulo}</LinkDoGuia>
          </li>;
        })}
      </ul>
    );
  }

  function iconeDoObjetivo(identificador: string) {
    const arquivos = icones[identificador];
    const arquivo = identificador === conquistaDaPlatina ? iconesDaPlatina[edicao]
      : arquivos?.[concluidas.has(identificador) ? 'desbloqueado' : 'pendente'] ?? null;
    return <IconeDaConquista key={arquivo} arquivo={arquivo} idAplicativo={idDoPilotoSteam} />;
  }

  function cartaoDaConquista(identificador: string | undefined) {
    const conquista = guia.conquistas.find((item) => item.identificador === identificador);
    if (!conquista) return null;
    const alvo = `guia-conquista-${conquista.identificador}`;
    return (
      <CartaoDeConquistaDoPasso titulo={conquista.titulo} descricao={conquista.texto.split('\n')[0]}
        href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte: parteDaConquista(conquista.dlc), alvo }, origem)}
        onClick={(evento) => focarAoReabrirGuia(evento, alvo)}
        icone={iconeDoObjetivo(conquista.identificador)} />
    );
  }

  function locaisNoMapa(pontos: readonly { identificador: string; titulo: string }[], rotulo: string) {
    if (!pontos.length) return null;
    return <GrupoRecolhivelDoCapitulo titulo={rotulo} quantidade={pontos.length} classe="locais-do-guia-no-mapa">
      <ul>{pontos.map((ponto) => <li key={ponto.identificador}>
        <IconeDoLocalNoMapa icone={iconeDoPontoDoWitcher(ponto.identificador)} />
        <a className="ligacao-inicio" href={caminhoDaFicha(guiaPublicado.jogo, {
          secao: 'mapa', marcador: ponto.identificador,
        }, origem)}>{ponto.titulo}</a>
      </li>)}</ul>
    </GrupoRecolhivelDoCapitulo>;
  }

  function gruposParaListas(listas: ListaDeVerificacao[]): GrupoDoChecklist[] {
    return listas.map((lista) => {
      const identificador = lista.identificador;
      const cartaDeZoltan = identificador === listaDaCartaDeZoltan.identificador;
      const localizacao = etapaDaCartaDeZoltan.spoiler?.texto;
      const passoNoPomarBranco = passosDoPomarBrancoPorLista[identificador];
      return {
        lista, id: `guia-lista-${identificador}`, titulo: cartaDeZoltan ? etapaDaCartaDeZoltan.titulo : lista.titulo,
        referencias: guia.etapas.filter((etapa) => etapa.listas.includes(identificador)).map(({ titulo }) => titulo),
        introducao: cartaDeZoltan && <>
          <p>{etapaDaCartaDeZoltan.texto}</p>
          {localizacao && <p className="detalhe-com-spoiler">
            {trofeus && edicao === 'ps4'
              ? orientacoes.zoltanNoChecklist.ps4
              : plataforma === 'xbox' ? orientacoes.zoltanNoChecklist.xbox : localizacao.replace(' para PC', '')}
          </p>}
          <div>{gravarEtapaDaCartaDeZoltan()}</div>
        </>,
        rodape: <>
          {passoNoPomarBranco !== undefined && locaisNoMapa(marcadoresDoPassoDoWitcher(passoNoPomarBranco, 'pomar-branco'),
            'Ver locais em Pomar Branco no mapa')}
          {locaisNoMapa(marcadoresDaListaDoWitcher(identificador), 'Abrir locais relacionados no mapa')}
          {vinculos(guia.conquistas.filter((conquista) => conquista.listas.includes(identificador))
            .map((conquista) => conquista.identificador), 'conquista')}
        </>,
      };
    });
  }

  function montarGruposDoChecklist(): GrupoDoChecklist[] {
    return gruposDoChecklist.map(({ id, titulo, inclui }) => {
      const listas = guia.listas.filter(inclui);
      const grupos = gruposParaListas(listas.filter(({ identificador }) => !identificador.startsWith('gwent-cartas-')));
      if (id === idDaParte('gwent')) {
        grupos.unshift({
          id: idDaColecaoDeGwent, titulo: 'Coleção de cartas',
          grupos: gruposParaListas(listas.filter(({ identificador }) => identificador.startsWith('gwent-cartas-'))),
          introducao: <div className="nota-do-checklist">
            {orientacoes.gwent.map((texto, indice) => <p key={indice}>{texto}</p>)}
          </div>,
        });
      }
      return { id, titulo, grupos };
    });
  }

  function gravarEtapaDaCartaDeZoltan() {
    if (!salvo) return null;
    const identificador = etapaDaCartaDeZoltan.identificador;
    return etapaSalva === identificador ? <p className="etapa-atual">Etapa salva</p> : (
      <button className="botao botao-secundario" type="button" aria-disabled={gravando || undefined}
        onClick={async (evento) => {
          const botao = evento.currentTarget;
          const gravou = await salvar({ tipo: 'etapa_atual', identificador }, 'roteiro');
          if (gravou && (document.activeElement === botao || document.activeElement === document.body)) {
            focarNoGuia(tituloDaEtapaPublicada);
          }
        }}>Salvar como etapa atual</button>
    );
  }

  return (
    <EstruturaDoGuia idTitulo={tituloDoGuia}
      plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-witcher" opcoes={opcoesDePlataforma}
        selecionada={plataforma} aoEscolher={(valor) => aoEscolher(valor, edicao)} />}
      progresso={{ plataforma, edicao: `${plataforma}-${edicao}`, conquistas: guia.conquistas,
        concluidas: salvo && concluidas, idDaPlatina: conquistaDaPlatina }}
      indice={<IndiceDoGuiaDoWitcher parteAtiva={parteExibida} origem={origem} />}>
          {trofeus && <label className="campo edicao-do-guia-publicado">
            Edição PlayStation
            <select value={edicao} onChange={(evento) => aoEscolher(plataforma, evento.currentTarget.value as EdicaoPlayStation)}>
              {Object.entries(edicoesPlayStation).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </label>}
          {avisoDaEscolha && <p className="aviso aviso-erro" role="alert">{avisoDaEscolha}</p>}
          {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
          {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
            <p>{estado.mensagem}</p>
            <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar novamente</button>
          </div>}
          {aviso?.origem === 'roteiro' && <p className="aviso aviso-erro" role="alert">{aviso.mensagem}</p>}

          {parteExibida === 'preparacao' && <SecaoDoGuia parte="preparacao">
            <PreparacaoDoGuia aviso={preparacao.aviso} plataforma={plataforma} conquistas={guia.conquistas}
              idDaPlatina={conquistaDaPlatina}
              decisoes={[
                { titulo: 'Dificuldade da campanha', paragrafos: [
                  <>{preparacao.campanha.inicio} <strong>{preparacao.campanha.dificuldade}</strong> {preparacao.campanha.conclusao}</>,
                ] },
                { titulo: 'Saves e perdíveis', paragrafos: [preparacao.saves] },
              ]}
              plano={[
                { titulo: 'Campanha principal', paragrafos: ['Avance na história, intercale contratos e jogue Gwent quando encontrar novos adversários.'] },
                { titulo: 'Hearts of Stone', paragrafos: ['Comece depois de concluir a campanha base.'] },
                { titulo: 'Blood and Wine', paragrafos: ['Deixe Toussaint para o fim e guarde um save para os desfechos.'] },
              ]}
              detalhesDoPlano={[{ titulo: 'Ordem das expansões', paragrafos: [preparacao.campanha.expansoes] }]}
              acompanhamento={[
                { titulo: 'Edição e lista', paragrafos: [...preparacao.metas[plataforma],
                  ...(plataforma === 'steam' ? [] : [preparacao.progresso.plataformas[plataforma]])] },
                { titulo: 'Mapa interativo', paragrafos: preparacao.mapa },
              ]}
              roteiro={caminhoDoCapitulo(etapasDoRoteiro[0].identificador)} retomada={retomada} />
          </SecaoDoGuia>}

          {parteExibida === 'roteiro' && <SecaoDoGuia parte="roteiro">
            <AvisoDoGuia titulo={trofeus ? 'Troféus perdíveis' : 'Conquistas perdíveis'}>
              {orientacoes.roteiro}
            </AvisoDoGuia>
            <NavegacaoDosCapitulos capitulo={etapaAberta.identificador} caminho={caminhoDoCapitulo}>
              {capitulosParaNavegar.map(({ id, titulo }, indice) => (
                <option key={id} value={id}>{indice + 1}. {titulo}</option>
              ))}
            </NavegacaoDosCapitulos>
            <CapituloDoRoteiro key={etapaAberta.identificador} id={`guia-etapa-${etapaAberta.identificador}`} titulo={etapaAberta.titulo}
              salvo={etapaSalva === etapaAberta.identificador}
              retomada={etapaSalva !== etapaAberta.identificador ? retomada : undefined} gravando={gravando}
              aoSalvar={salvo && (() => salvar({ tipo: 'etapa_atual', identificador: etapaAberta.identificador }, 'roteiro'))}>
              {capitulo.mapa && <section className="orientacao-de-mapa-do-capitulo" aria-labelledby="orientacao-de-mapa-witcher">
                <h5 id="orientacao-de-mapa-witcher">Como usar o mapa neste capítulo</h5>
                <p>{capitulo.mapa}</p>
              </section>}
              <figure className="percurso-do-capitulo">
                <figcaption>Por onde você vai passar</figcaption>
                <ol aria-label="Esquema do percurso">
                  {capitulo.percurso.map((local) => <li key={local}>{local}</li>)}
                </ol>
              </figure>

              <ol className="passos-do-capitulo">
                {capitulo.passos.map(({ id, titulo, onde, como, antes, conferir, conquista, checklist, imagem, captura, video }, indice) => (
                  <PassoDoGuia key={id} titulo={titulo} onde={onde} antes={antes} como={como} conferir={conferir}
                    id={alvoDoPassoDoMapa(indice + 1, etapaAberta.identificador)}
                    video={video && <VideoDoPasso {...video} />}
                    midia={captura ? <CapturaDoPasso captura={capturas[captura]} esquema={imagem} />
                      : imagem && <EsquemaDoPasso esquema={imagem} />}>
                        {etapaAberta.identificador === 'pomar-branco' && conquista === 'card-collector' && (
                          <p className="confirmacao-do-passo">
                            <strong>Se já saiu da região</strong>{' '}
                            {trofeus && edicao === 'ps4'
                              ? orientacoes.zoltanNoRoteiro.ps4
                              : plataforma === 'xbox'
                                ? orientacoes.zoltanNoRoteiro.xbox : orientacoes.zoltanNoRoteiro.demais}
                          </p>
                        )}
                        {cartaoDaConquista(conquista)}
                        {locaisNoMapa(
                          marcadoresDoPassoDoWitcher(indice + 1, etapaAberta.identificador), 'Ver locais deste passo no mapa')}
                        {(checklist || conquista === 'card-collector' || conquista === 'i-have-a-gwent-problem') && <div className="acoes-do-passo">
                          {checklist && vinculos([checklist], 'lista')}
                          {(conquista === 'card-collector' || conquista === 'i-have-a-gwent-problem') &&
                            <LinkDoGuia parte="checklist" alvo={idDaColecaoDeGwent} origem={origem}>Coleção de cartas</LinkDoGuia>}
                        </div>}
                  </PassoDoGuia>
                ))}
              </ol>

              <div className="fecho-do-capitulo">
                {locaisNoMapa(marcadoresDoCapituloDoWitcher(etapaAberta.identificador), 'Locais deste capítulo no mapa')}
                <GrupoRecolhivelDoCapitulo key={etapaAberta.identificador} classe="conquistas-do-capitulo"
                  titulo={trofeus ? 'Troféus deste capítulo' : 'Conquistas deste capítulo'} quantidade={etapaAberta.conquistas.length}>
                  <ul className="cartoes-das-metas" aria-label={`${objetivos} deste capítulo`}>
                    {etapaAberta.conquistas.map((identificador) => <li key={identificador}>{cartaoDaConquista(identificador)}</li>)}
                  </ul>
                </GrupoRecolhivelDoCapitulo>
                <ColecionaveisDoCapitulo listas={colecionaveis} imagem={(item) => imagemDoColecionavelDoWitcher(item.identificador)}
                  subgruposEmTexto={agruparReceitasDoLoboPorNivel}
                  destino={(lista, item) => caminhoDaFicha(guiaPublicado.jogo, {
                    secao: 'guia', parte: 'checklist', alvo: item ? idDoItem(item.identificador) : `guia-lista-${lista.identificador}`,
                  }, origem)} />
              </div>
              <ContinuarRoteiro anterior={capitulosParaNavegar[indiceDoCapitulo - 1]}
                seguinte={capitulosParaNavegar[indiceDoCapitulo + 1]} caminho={caminhoDoCapitulo} />
            </CapituloDoRoteiro>
          </SecaoDoGuia>}
          {parteExibida === 'checklist' && <SecaoDoGuia parte="checklist">
            <ChecklistDoGuia key={`${plataforma}-${edicao}`} grupos={montarGruposDoChecklist()} idDoItem={idDoItem}
              renderizarComplementoDoItem={(item) => {
                const pontos = marcadoresDoItemDoWitcher(item.identificador);
                return pontos.length > 0 && <nav className="locais-do-item-no-mapa" aria-label={`Mapa: ${item.texto.split(' · ')[0]}`}>
                  {pontos.map((ponto) => <a className="ligacao-inicio" key={ponto.identificador} href={caminhoDaFicha(guiaPublicado.jogo, {
                    secao: 'mapa', marcador: ponto.identificador,
                  }, origem)}>Ver no mapa · {ponto.titulo}</a>)}
                </nav>;
              }}
              controles={{
                itens: itensMarcados, gravando: !salvo || gravando,
                aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'), textoDoSpoiler: (spoiler) => spoiler?.texto ?? null,
              }} />
          </SecaoDoGuia>}

          {grupos.filter(({ parte }) => parte === parteExibida).map((grupo) => {
            const { parte, dlc } = grupo;
            const conquistas = guia.conquistas.filter((conquista) => conquista.dlc === dlc);
            const consultarSpoiler = salvo ? criarConsultaDeSpoilers(guia.etapas, salvo) : () => null;
            const nota = 'orientacao' in grupo ? orientacoes[grupo.orientacao] : undefined;
            return (
              <SecaoDoGuia key={parte} parte={parte}>
                {nota && 'alvos' in grupo && <p>{nota.inicio}{' '}
                  <LinkDoGuia parte="roteiro" alvo={`guia-etapa-${grupo.alvos[0]}`} origem={origem}>{nota.primeiroVinculo}</LinkDoGuia>
                  {' '}{nota.transicao}{' '}
                  <LinkDoGuia parte="roteiro" alvo={`guia-etapa-${grupo.alvos[1]}`} origem={origem}>{nota.segundoVinculo}</LinkDoGuia>
                  {nota.fim}</p>}
                <ObjetivosDoGuia key={`${plataforma}-${edicao}-${parte}`} objetivos={conquistas} concluidas={concluidas} sincronizadas={desbloqueios}
                  rotulo={objetivos} alvo={alvoDoDestino} icone={(objetivo) => iconeDoObjetivo(objetivo.identificador)}
                  resumo={plataforma === 'xbox' && ` · ${conquistas.filter(({ identificador }) => concluidas.has(identificador))
                    .reduce((total, item) => total + (item.gamerscore ?? 0), 0)} G`}
                  controles={salvo && <SeletorDeSpoilers modo={salvo.modo_spoilers} gravando={gravando}
                    aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
                  instrucoes={(conquista) => {
                    if (concluidas.has(conquista.identificador) || alvoDoDestino === `guia-conquista-${conquista.identificador}`
                      || salvo?.modo_spoilers === 'completo') return conquista.texto;
                    const chaveSteam = conquista.identificador_conquista_steam
                      ?? guiasDoWitcher.steam.conquistas.find(({ identificador }) => identificador === conquista.identificador)
                        ?.identificador_conquista_steam;
                    if (!conquista.spoiler && (!chaveSteam || !conquistasOcultasDaSteam.has(chaveSteam))) return conquista.texto;
                    const etapa = etapasDoRoteiro.find(({ conquistas }) => conquistas.includes(conquista.identificador));
                    const revelar = conquista.spoiler?.revelar_na_etapa ?? etapa?.identificador;
                    return revelar ? consultarSpoiler({ revelar_na_etapa: revelar, texto: conquista.texto }) : null;
                  }}
                  passos={(conquista) => Object.values(capitulos).flatMap(({ passos }) =>
                    passos.filter((passo) => passo.conquista === conquista.identificador))}
                  detalhes={(conquista) => {
                    const detalhe = consultarSpoiler(conquista.spoiler);
                    const etapa = etapasDoRoteiro.find((entrada) => entrada.conquistas.includes(conquista.identificador));
                    const pontosDosPassos = Object.entries(capitulos).flatMap(([capitulo, conteudo]) =>
                      conteudo.passos.flatMap((passo, indice) => passo.conquista === conquista.identificador
                        ? marcadoresDoPassoDoWitcher(indice + 1, capitulo).map(({ identificador, titulo }) => ({ identificador, titulo })) : []));
                    const pontosDasListas = conquista.listas.flatMap((lista) => marcadoresDaListaDoWitcher(lista)
                      .map(({ identificador, titulo }) => ({ identificador, titulo })));
                    const pontos = new Map<string, { identificador: string; titulo: string }>();
                    for (const ponto of [...pontosDosPassos, ...pontosDasListas]) {
                      pontos.set(ponto.identificador, { identificador: ponto.identificador, titulo: ponto.titulo });
                    }
                    return <>
                      {detalhe && <p className="detalhe-com-spoiler">{detalhe}</p>}
                      {etapa && <LinkDoGuia parte="roteiro" alvo={`guia-etapa-${etapa.identificador}`} origem={origem}>
                        Ver no roteiro: {etapa.titulo}
                      </LinkDoGuia>}
                      {vinculos(conquista.listas, 'lista')}
                      {locaisNoMapa([...pontos.values()], 'Locais relacionados a este objetivo no mapa')}
                    </>;
                  }} />
              </SecaoDoGuia>
            );
          })}

          {parteExibida === 'expansoes' && <SecaoDoGuia parte="expansoes">
            <div className="acoes-do-capitulo">
              <LinkDoGuia parte="hearts-of-stone" origem={origem} classe="botao botao-secundario">Hearts of Stone</LinkDoGuia>
              <LinkDoGuia parte="blood-and-wine" origem={origem} classe="botao botao-secundario">Blood and Wine</LinkDoGuia>
            </div>
          </SecaoDoGuia>}
          {parteExibida === 'fontes' && <SecaoDoGuia parte="fontes">
            <FontesDoGuia publica
              validacao={{
                fontes: 'Catálogos de conquistas e troféus das edições cobertas. Nomes das cartas de Gwent conferidos nos arquivos de idioma do jogo.',
                jogo: 'Em andamento segundo o registro de 15/12/2026. Falta concluir a campanha de validação e conferir as cópias de Gwent nas edições de console.',
              }}
              creditos={[
                'Capturas oficiais da CD PROJEKT RED na Steam. As imagens e os vídeos dos passos mantêm os créditos junto ao conteúdo.',
              ]}
              referencias={[
                { titulo: `Lista de ${objetivos} em português`, endereco: fontes.catalogos[trofeus ? edicao : plataforma], grupo: 'conquistas' },
                ...fontes.referencias.map(({ titulo, url }) => ({
                  titulo, endereco: url, grupo: url.startsWith('https://www.thewitcher.com/') ? 'jogo' as const : 'roteiro' as const,
                })),
              ]} />
          </SecaoDoGuia>}
    </EstruturaDoGuia>
  );
}
