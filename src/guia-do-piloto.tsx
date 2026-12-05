import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { capitulosDasExpansoes, capitulosDoWitcher, type EsquemaDoCapitulo } from './capitulos-do-witcher';
import { caminhoDasConquistasSteam, IconeDaConquista } from './conquistas-steam';
import iconesDoWitcher from '../conteudo/icones-das-conquistas-do-witcher.json' with { type: 'json' };
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { fonteDoGuia, guiaPublicado, partesDoGuia, parteDoGuiaPublicada, type ParteDoGuia } from './guia-publicado';
import {
  conquistaDaPlatina, edicoesPlayStation, etapaDaCartaDeZoltan, guiasDoWitcher, listaDaCartaDeZoltan,
  nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { Icone } from './inicio';
import { capturasDosPassos } from './imagens-do-witcher';
import { focarNoGuia, idDaParte, IndiceDoGuia, LinkDoGuia, tituloDaEtapaPublicada } from './navegacao-do-guia-publicado';
import type { ListaDeVerificacao } from './pacotes';
import { SituacaoDaPlatinaSteam, useRastreamentoSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { SimboloDaPlataforma } from './simbolo-da-plataforma';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { conquistasDoGuiaDesbloqueadas, idDoPilotoSteam } from './vinculos-com-a-steam';
import './guia-do-piloto.css';

const tituloDoGuia = 'titulo-guia-publicado';
const idDaColecaoDeGwent = 'guia-lista-colecao-de-cartas';
const iconesDasConquistas: Readonly<Partial<Record<string, { desbloqueado: string; pendente: string }>>> = iconesDoWitcher;
const eChecklistDeGwent = (id: string) => id === listaDaCartaDeZoltan.identificador || id.startsWith('gwent-');

const grupos = [
  { parte: 'jogo-base', dlc: null },
  { parte: 'hearts-of-stone', dlc: 'Hearts of Stone' },
  { parte: 'blood-and-wine', dlc: 'Blood and Wine' },
] as const;

const capitulos = { ...capitulosDoWitcher, ...capitulosDasExpansoes };
const gruposDoChecklist = [
  { id: idDaParte('gwent'), titulo: 'Gwent', inclui: ({ identificador }: ListaDeVerificacao) => eChecklistDeGwent(identificador) },
  ...grupos.map(({ dlc }) => ({
    id: dlc ? undefined : idDaParte('perdiveis'),
    titulo: dlc ?? 'Jogo base',
    inclui: (lista: ListaDeVerificacao) => lista.dlc === dlc && !eChecklistDeGwent(lista.identificador),
  })),
];

const catalogos = {
  steam: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-steam/achievements/pt-BR/',
  xbox: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-complete-edition-xbox-one/achievements/pt-BR/',
  ps5: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-psn/trophies/pt-BR/',
  ps4: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-complete-edition-ps4/trophies/pt-BR/',
};

function ConsultaExterna({ endereco, children }: { endereco: string; children: ReactNode }) {
  const [erro, definirErro] = useState(false);
  function abrir(evento: MouseEvent<HTMLAnchorElement>) {
    if (!isTauri() || (evento.type === 'auxclick' && evento.button !== 1)) return;
    evento.preventDefault();
    definirErro(false);
    void invoke('abrir_guia_no_navegador', { endereco }).catch(() => definirErro(true));
  }
  return <>
    <a className="ligacao-inicio" href={endereco} target="_blank" rel="noopener noreferrer" onClick={abrir} onAuxClick={abrir}>{children}</a>
    {erro && <p role="alert">Não foi possível abrir a referência no navegador.</p>}
  </>;
}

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
  captura: (typeof capturasDosPassos)[keyof typeof capturasDosPassos];
  esquema?: EsquemaDoCapitulo;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId();
  const [falhou, definirFalha] = useState(false);
  const { url, descricao, legenda, credito, fonte, largura, altura } = captura;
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
          <small><ConsultaExterna endereco={fonte}>{credito}</ConsultaExterna></small>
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

function AjudaDoCapitulo({ consulta }: { consulta: (typeof capitulosDoWitcher)[string]['consulta'] }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId();
  return <>
    <button className="botao botao-secundario ajuda-do-capitulo" type="button" aria-haspopup="dialog"
      onClick={() => dialogo.current?.showModal()}>
      <Icone nome="informacao" /> Consulte se precisar de ajuda
    </button>
    <dialog ref={dialogo} className="confirmacao consulta-do-capitulo" aria-labelledby={titulo}>
      <h2 id={titulo}>Ajuda para este capítulo</h2>
      <div className="referencia-do-capitulo">
        <ConsultaExterna endereco={consulta.url}>{consulta.rotulo} <Icone nome="linkExterno" /></ConsultaExterna>
        <p>{consulta.autor} · abre no navegador</p>
      </div>
      <form className="acoes-confirmacao" method="dialog">
        <button className="botao botao-secundario" type="submit" autoFocus>Fechar</button>
      </form>
    </dialog>
  </>;
}

function SecaoDoGuia({ parte, children }: { parte: ParteDoGuia; children: ReactNode }) {
  const definicao = partesDoGuia.find(({ identificador }) => identificador === parte)!;
  const id = idDaParte(parte);
  return (
    <section className="secao-guia-publicado" aria-labelledby={id}>
      <h3 id={id} tabIndex={-1}><Icone nome={definicao.icone} /> {definicao.rotulo}</h3>
      {children}
    </section>
  );
}

function AvisoDoGuia({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="aviso-do-passo">
    <Icone nome="alerta" />
    <div><strong>{titulo}</strong><p>{children}</p></div>
  </div>;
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
  const { estado, gravando, aviso, recarregar, salvar } = progresso;
  const { estado: estadoSteam } = useRastreamentoSteam();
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
  const parteExibida = secaoDoDestino === 'roteiro' && etapaSalva === etapaDaCartaDeZoltan.identificador
    ? 'checklist' : parteDoGuiaPublicada(destino);
  const etapaSolicitada = alvoDoDestino?.startsWith('guia-etapa-') ? alvoDoDestino.slice('guia-etapa-'.length) : undefined;
  const etapaAberta = etapasDoRoteiro.find(({ identificador }) => identificador === (etapaSolicitada ?? etapaSalva))
    ?? etapasDoRoteiro[0];
  const indiceDoCapitulo = etapasDoRoteiro.indexOf(etapaAberta);
  const capitulo = capitulos[etapaAberta.identificador];
  const [termoDeBusca, definirTermoDeBusca] = useState({ parte: parteExibida, valor: '' });
  const busca = termoDeBusca.parte === parteExibida ? termoDeBusca.valor : '';
  const trofeus = plataforma === 'playstation';
  const objetivos = trofeus ? 'troféus' : 'conquistas';

  useEffect(() => {
    if (carregandoRetomada || document.activeElement?.closest('.plataformas-guia-publicado')) return;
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

  function cartaoDaConquista(identificador: string | undefined) {
    const conquista = guia.conquistas.find((item) => item.identificador === identificador);
    if (!conquista) return null;
    const icones = iconesDasConquistas[conquista.identificador];
    const arquivo = icones?.[concluidas.has(conquista.identificador) ? 'desbloqueado' : 'pendente'] ?? null;
    const descricao = conquista.texto.split('\n')[0];
    return (
      <LinkDoGuia parte={parteDaConquista(conquista.dlc)} alvo={`guia-conquista-${conquista.identificador}`} origem={origem}
        classe="cartao-conquista-do-passo">
        <IconeDaConquista key={arquivo} arquivo={arquivo} idAplicativo={idDoPilotoSteam} />
        <span><strong>{conquista.titulo}</strong><span>{descricao}</span></span>
      </LinkDoGuia>
    );
  }

  function verChecklists(listas: ListaDeVerificacao[]) {
    return (
      <div className="capitulos-guia-publicado">
        {listas.map((lista) => {
          const cartaDeZoltan = lista.identificador === listaDaCartaDeZoltan.identificador;
          const localizacao = etapaDaCartaDeZoltan.spoiler?.texto;
          return (
            <details key={lista.identificador}>
              <summary id={`guia-lista-${lista.identificador}`}>
                {cartaDeZoltan ? etapaDaCartaDeZoltan.titulo : lista.titulo}
              </summary>
              <div className="conteudo-capitulo-publicado">
                {cartaDeZoltan && <>
                  <p>{etapaDaCartaDeZoltan.texto}</p>
                  {localizacao && <p className="detalhe-com-spoiler">
                    {trofeus && edicao === 'ps4'
                      ? 'Procure primeiro o estudioso da taverna em Pomar Branco. Confira as alternativas da sua versão no checklist externo de cartas.'
                      : plataforma === 'xbox'
                        ? 'No Xbox Series X|S com o patch 5.02, procure no pé da Árvore do Enforcado em Velen. No Xbox One, priorize o estudioso da taverna em Pomar Branco e consulte as alternativas da sua versão.'
                        : localizacao.replace(' para PC', '')}
                  </p>}
                  {gravarEtapa(etapaDaCartaDeZoltan.identificador)}
                </>}
                <ListasDeVerificacao listas={[lista]} controles={{
                  itens: itensMarcados, gravando: !salvo || gravando,
                  aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'), textoDoSpoiler: (spoiler) => spoiler?.texto ?? null,
                }} />
                {vinculos(guia.conquistas.filter((conquista) => conquista.listas.includes(lista.identificador))
                  .map(({ identificador }) => identificador), 'conquista')}
              </div>
            </details>
          );
        })}
      </div>
    );
  }

  function gravarEtapa(identificador: string) {
    if (!salvo) return null;
    return etapaSalva === identificador ? <p className="etapa-atual">Etapa salva</p> : (
      <button className="botao botao-secundario" type="button" aria-disabled={gravando || undefined}
        onClick={async (evento) => {
          const botao = evento.currentTarget;
          const gravou = await salvar({ tipo: 'etapa_atual', identificador }, 'roteiro');
          if (gravou && (document.activeElement === botao || document.activeElement === document.body)) {
            focarNoGuia(identificador === etapaDaCartaDeZoltan.identificador ? tituloDaEtapaPublicada : `guia-etapa-${identificador}`);
          }
        }}>Salvar como etapa atual</button>
    );
  }

  return (
    <article className="guia-publicado" aria-labelledby={tituloDoGuia}>
      <header className="cabecalho-guia-publicado">
        <h2 id={tituloDoGuia} tabIndex={-1}>Guia de Platina</h2>
        <div className="plataformas-guia-publicado" role="radiogroup" aria-label="Plataforma do guia">
          {Object.keys(nomesDasPlataformasDoGuia).map((chave) => {
            const id = chave as PlataformaDoGuia;
            return <label key={id}>
              <input type="radio" name="plataforma-guia-witcher" value={id} checked={plataforma === id}
                onChange={() => aoEscolher(id, edicao)} />
              <span><SimboloDaPlataforma plataforma={id} />{nomesDasPlataformasDoGuia[id]}</span>
            </label>;
          })}
        </div>
      </header>
      <div className="grade-guia-publicado">
        <IndiceDoGuia parteAtiva={parteExibida} origem={origem} />
        <div className="painel leitura-guia-publicado">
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
            <AvisoDoGuia titulo="O roteiro contém spoilers">
              O passo a passo revela acontecimentos da história e escolhas importantes para ajudar você a concluir os objetivos da plataforma com menos retrabalho.
              Use o roteiro se quiser buscar a platina ou o 100% já na primeira campanha, ou se já tiver terminado o jogo pelo menos uma vez.
              Seguir o roteiro pode prejudicar a experiência de descobrir a história por conta própria. Use por sua conta e risco.
            </AvisoDoGuia>
            <ul className="avisos-de-preparacao">
              <li>
                <h4>{trofeus ? 'Platina e 100%' : 'Meta de 100%'}</h4>
                <p>{trofeus
                  ? 'Em The Witcher 3: Wild Hunt, a PSN concede a platina O limite das possibilidades quando você obtém os outros 52 troféus do jogo base na mesma edição.'
                  : plataforma === 'xbox'
                    ? 'Para completar The Witcher 3: Wild Hunt no Xbox, obtenha as 78 conquistas e 2.000 G na mesma edição.'
                    : 'Para completar The Witcher 3: Wild Hunt na Steam, obtenha as 78 conquistas do jogo base e das duas expansões.'}</p>
                <p>{trofeus
                  ? 'Para chegar a 100%, são 79 troféus ao todo. O jogo base tem 53, contando a platina, e cada expansão tem 13.'
                  : plataforma === 'xbox'
                    ? 'O jogo base vale 52 conquistas e 1.000 G. Hearts of Stone e Blood and Wine valem 13 conquistas e 500 G cada. A conquista Mandou ver vale 50 G e está em Hearts of Stone no roteiro.'
                    : 'O jogo base tem 52 conquistas. Hearts of Stone e Blood and Wine têm 13 cada.'}</p>
              </li>
              <li>
                <h4>Progresso neste guia</h4>
                <p>Use os checklists para registrar o que você já fez. Cada {trofeus ? 'troféu é concedido pela PSN' : 'conquista é desbloqueada na plataforma'} quando você cumpre os requisitos dentro do jogo.</p>
                <p>{plataforma === 'steam'
                  ? 'Use Iniciar platina para ler os desbloqueios locais da Steam. Você também pode marcar conquistas manualmente no guia.'
                  : trofeus
                    ? 'Marque os troféus após confirmá-los na PSN. Cada edição tem seu próprio progresso no guia. Se jogar a versão PS4 por retrocompatibilidade, use a edição PS4. A Remastered mantém os troféus da lista PS5.'
                    : 'Marque as conquistas após confirmá-las no Xbox. Use a lista Complete Edition / GOTY ou sua atualização Remastered. A edição original tem outra lista e pode mostrar Mandou ver em Atualização de título.'}</p>
              </li>
              <li>
                <h4>Dificuldade e ordem de jogo</h4>
                <p>Comece uma campanha nova em <strong>Marcha da Morte!</strong> e mantenha a dificuldade até confirmar Passou no Teste, Superou o Desafio e Seguiu o Caminho. Sangue e Glória! também atende a Superou o Desafio.</p>
                <p>Depois da campanha, você pode baixar a dificuldade para concluir o que ficou pendente. Jogue Hearts of Stone primeiro e deixe Blood and Wine para o fim.</p>
              </li>
              <li>
                <h4>Saves manuais</h4>
                <p>Alterne arquivos e guarde cópias antes dos avisos do roteiro. Uma campanha é suficiente se você conservar o save para os dois desfechos de Blood and Wine. Use um save limpo para os desbloqueios, especialmente em consoles com mods.</p>
              </li>
            </ul>
            <LinkDoGuia parte="roteiro" origem={origem} classe="botao botao-secundario abrir-roteiro-da-preparacao">
              Abrir roteiro <Icone nome="avancar" />
            </LinkDoGuia>
          </SecaoDoGuia>}

          {parteExibida === 'roteiro' && <SecaoDoGuia parte="roteiro">
            <AvisoDoGuia titulo={trofeus ? 'Troféus perdíveis' : 'Conquistas perdíveis'}>
              Siga os capítulos na ordem e faça um save manual antes das missões e escolhas sinalizadas.
            </AvisoDoGuia>
            <form className="navegacao-capitulos" aria-label="Capítulos do roteiro" onSubmit={(evento) => {
              evento.preventDefault();
              const identificador = new FormData(evento.currentTarget).get('capitulo');
              if (identificador === etapaAberta.identificador) {
                focarNoGuia(`guia-etapa-${etapaAberta.identificador}`);
                return;
              }
              window.location.hash = caminhoDaFicha(guiaPublicado.jogo, {
                secao: 'guia', parte: 'roteiro', alvo: `guia-etapa-${identificador}`,
              }, origem);
            }}>
              <label className="campo">
                Escolher capítulo
                <select key={etapaAberta.identificador} name="capitulo" defaultValue={etapaAberta.identificador}>
                  {etapasDoRoteiro.map(({ identificador, titulo }, indice) => (
                    <option key={identificador} value={identificador}>{indice + 1}. {titulo}</option>
                  ))}
                </select>
              </label>
              <button type="submit" className="botao botao-secundario">Abrir capítulo</button>
            </form>

            <article className="leitura-do-capitulo" key={etapaAberta.identificador}
              aria-labelledby={`guia-etapa-${etapaAberta.identificador}`}>
              <header className="topo-do-capitulo">
                <h4 id={`guia-etapa-${etapaAberta.identificador}`} tabIndex={-1}>{etapaAberta.titulo}</h4>
                {gravarEtapa(etapaAberta.identificador)}
              </header>

              <figure className="percurso-do-capitulo">
                <figcaption>Por onde você vai passar</figcaption>
                <ol aria-label="Esquema do percurso">
                  {capitulo.percurso.map((local) => <li key={local}>{local}</li>)}
                </ol>
              </figure>

              <ol className="passos-do-capitulo">
                {capitulo.passos.map(({ titulo, onde, como, antes, conferir, conquista, checklist, imagem, captura }) => (
                  <li key={titulo}>
                    <details className="passo-do-capitulo">
                      <summary>
                        <span className="rotulo-do-passo">
                          <strong>{titulo}</strong>
                          <span className="local-do-passo">{onde}</span>
                        </span>
                        <Icone nome="chevron" />
                      </summary>
                      <div className="corpo-do-passo">
                        {antes && <AvisoDoGuia titulo="Antes de avançar">{antes}</AvisoDoGuia>}
                        {captura ? <CapturaDoPasso captura={capturasDosPassos[captura]} esquema={imagem} />
                          : imagem && <EsquemaDoPasso esquema={imagem} />}
                        {como.includes('\n') ? <ol className="instrucoes-do-objetivo">
                          {como.split('\n').map((instrucao) => <li key={instrucao}>{instrucao}</li>)}
                        </ol> : <p>{como}</p>}
                        {conferir && <p className="confirmacao-do-passo"><strong>Confira antes de seguir</strong> {conferir}</p>}
                        {etapaAberta.identificador === 'pomar-branco' && conquista === 'card-collector' && (
                          <p className="confirmacao-do-passo">
                            <strong>Se já saiu da região</strong>
                            {trofeus && edicao === 'ps4'
                              ? ' Consulte a Árvore do Enforcado na sua versão de PS4. O patch 5.02 citado nas notas oficiais é da Remastered.'
                              : plataforma === 'xbox'
                                ? ' No Series X|S, atualize para 5.02 ou posterior e procure embaixo da Árvore do Enforcado, em Velen. No Xbox One, confira a recuperação na versão instalada.'
                                : ' No patch 5.02 ou posterior, procure embaixo da Árvore do Enforcado, em Velen.'}
                          </p>
                        )}
                        {cartaoDaConquista(conquista)}
                        {(checklist || conquista === 'card-collector' || conquista === 'i-have-a-gwent-problem') && <div className="acoes-do-passo">
                          {checklist && vinculos([checklist], 'lista')}
                          {(conquista === 'card-collector' || conquista === 'i-have-a-gwent-problem') &&
                            <LinkDoGuia parte="checklist" alvo={idDaColecaoDeGwent} origem={origem}>Coleção de cartas</LinkDoGuia>}
                        </div>}
                      </div>
                    </details>
                  </li>
                ))}
              </ol>

              <AjudaDoCapitulo consulta={capitulo.consulta} />
              <details className="metas-do-capitulo">
                <summary>{objetivos === 'troféus' ? 'Troféus' : 'Conquistas'} e checklists deste capítulo</summary>
                {etapaAberta.conquistas.length > 0 && (
                  <ul className="cartoes-das-metas" aria-label={`${objetivos} deste capítulo`}>
                    {etapaAberta.conquistas.map((identificador) => <li key={identificador}>{cartaoDaConquista(identificador)}</li>)}
                  </ul>
                )}
                {vinculos(etapaAberta.listas, 'lista')}
              </details>
              <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
                {[etapasDoRoteiro[indiceDoCapitulo - 1], etapasDoRoteiro[indiceDoCapitulo + 1]].map((etapa, lado) => etapa && (
                  <LinkDoGuia key={etapa.identificador} parte="roteiro" alvo={`guia-etapa-${etapa.identificador}`} origem={origem}
                    classe={lado === 0 ? 'capitulo-anterior' : 'capitulo-seguinte'}>
                    <span>
                      <small>{lado === 0 ? 'Capítulo anterior' : 'Próximo capítulo'}</small>
                      <strong>{etapa.titulo}</strong>
                    </span>
                    <Icone nome="avancar" />
                  </LinkDoGuia>
                ))}
              </nav>
            </article>
          </SecaoDoGuia>}
          {parteExibida === 'checklist' && <SecaoDoGuia parte="checklist">
            <div className="capitulos-guia-publicado">
              {gruposDoChecklist.map(({ id, titulo, inclui }) => (
                <details key={titulo}>
                  <summary id={id}>{titulo}</summary>
                  <div className="conteudo-capitulo-publicado">
                    {id === idDaParte('gwent') && <div className="capitulos-guia-publicado">
                      <details>
                        <summary id={idDaColecaoDeGwent}>Coleção de cartas</summary>
                        <div className="conteudo-capitulo-publicado">
                          <p>Confira o Baralho de Gwent e marque cada cópia que você já tem. As cartas do baralho inicial também aparecem aqui. Para Colecionador de cartas, acompanhe o livro de Gwent do jogo e as listas de missões do jogo base.</p>
                          {verChecklists(guia.listas.filter(({ identificador }) => identificador.startsWith('gwent-cartas-')))}
                        </div>
                      </details>
                    </div>}
                    {verChecklists(guia.listas.filter((lista) => inclui(lista) && !lista.identificador.startsWith('gwent-cartas-')))}
                  </div>
                </details>
              ))}
            </div>
          </SecaoDoGuia>}

          {grupos.filter(({ parte }) => parte === parteExibida).map(({ parte, dlc }) => {
            const conquistas = guia.conquistas.filter((conquista) => conquista.dlc === dlc);
            const consultarSpoiler = salvo ? criarConsultaDeSpoilers(guia.etapas, salvo) : () => null;
            return (
              <SecaoDoGuia key={parte} parte={parte}>
                {parte === 'hearts-of-stone' && <p>Comece perto do nível indicado na missão, em geral 30–32. Consulte os avisos para
                  {' '}<LinkDoGuia parte="roteiro" alvo="guia-etapa-hos-inicio" origem={origem}>casamento e leilão</LinkDoGuia> e para o
                  {' '}<LinkDoGuia parte="roteiro" alvo="guia-etapa-hos-final" origem={origem}>mundo pintado</LinkDoGuia> antes de avançar.</p>}
                {parte === 'blood-and-wine' && <p>Comece depois da campanha, em geral a partir do nível 34. Consulte os avisos antes do
                  {' '}<LinkDoGuia parte="roteiro" alvo="guia-etapa-baw-inicio" origem={origem}>primeiro combate em Toussaint</LinkDoGuia> e
                  {' '}<LinkDoGuia parte="roteiro" alvo="guia-etapa-baw-finais" origem={origem}>dos finais alternativos</LinkDoGuia>.</p>}
                {salvo && <p>{conquistas.filter(({ identificador }) => concluidas.has(identificador)).length} de {conquistas.length} {objetivos}
                  {plataforma === 'xbox' && ` · ${conquistas.filter(({ identificador }) => concluidas.has(identificador))
                    .reduce((total, item) => total + (item.gamerscore ?? 0), 0)} G`}</p>}
                <div className="controles-dos-objetivos-guia">
                  <label className="campo busca-do-guia">
                    Buscar {objetivos} neste grupo
                    <input type="search" value={busca} onChange={(evento) => definirTermoDeBusca({ parte, valor: evento.currentTarget.value })} />
                  </label>
                  {salvo && <SeletorDeSpoilers modo={salvo.modo_spoilers} gravando={gravando}
                    aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
                </div>
                <div className="capitulos-guia-publicado">
                  {conquistas.filter(({ titulo, identificador }) =>
                    normalizarTextoDeBusca(titulo).includes(normalizarTextoDeBusca(busca))
                    || alvoDoDestino === `guia-conquista-${identificador}`).map((conquista) => {
                    const { identificador, titulo, texto, spoiler, gamerscore, grau } = conquista;
                    const detalhe = consultarSpoiler(spoiler);
                    const desbloqueada = desbloqueios.has(identificador);
                    const etapa = etapasDoRoteiro.find((entrada) => entrada.conquistas.includes(identificador));
                    return (
                      <details key={identificador}>
                        <summary id={`guia-conquista-${identificador}`}>
                          {titulo}
                          {gamerscore && <small>{gamerscore} G</small>}
                          {grau && <small>{grau}</small>}
                          {concluidas.has(identificador) && <small>{desbloqueada ? 'Desbloqueada na Steam' : 'Marcado'}</small>}
                        </summary>
                        <div className="conteudo-capitulo-publicado">
                          {texto.includes('\n') ? <ol className="instrucoes-do-objetivo">
                            {texto.split('\n').map((passo) => <li key={passo}>{passo}</li>)}
                          </ol> : <p>{texto}</p>}
                          {detalhe && <p className="detalhe-com-spoiler">{detalhe}</p>}
                          {salvo && <label className="marcacao-guia">
                            <input type="checkbox" checked={concluidas.has(identificador)} disabled={desbloqueada}
                              aria-disabled={gravando || undefined}
                              onChange={(evento) => void salvar({
                                tipo: 'conquista', identificador, concluida: evento.currentTarget.checked,
                              }, 'roteiro')} />
                            {desbloqueada ? 'Desbloqueada na Steam' : trofeus ? 'Marcar troféu' : 'Marcar conquista'}
                          </label>}
                          {etapa && <LinkDoGuia parte="roteiro" alvo={`guia-etapa-${etapa.identificador}`} origem={origem}>
                            Ver no roteiro: {etapa.titulo}
                          </LinkDoGuia>}
                          {vinculos(conquista.listas, 'lista')}
                        </div>
                      </details>
                    );
                  })}
                </div>
              </SecaoDoGuia>
            );
          })}

          {parteExibida === 'expansoes' && <SecaoDoGuia parte="expansoes">
            <ul className="vinculos-guia-publicado">
              <li><LinkDoGuia parte="hearts-of-stone" origem={origem}>Hearts of Stone</LinkDoGuia></li>
              <li><LinkDoGuia parte="blood-and-wine" origem={origem}>Blood and Wine</LinkDoGuia></li>
            </ul>
          </SecaoDoGuia>}
          {parteExibida === 'fontes' && <SecaoDoGuia parte="fontes">
            <ul className="fontes-guia-publicado">
              <li><ConsultaExterna endereco={catalogos[trofeus ? edicao : plataforma]}>Lista de {objetivos} em português</ConsultaExterna></li>
              <li><ConsultaExterna endereco={fonteDoGuia}>Notas do patch 5.02 · CD PROJEKT RED</ConsultaExterna></li>
              <li><ConsultaExterna endereco="https://gwentcards.github.io/">Checklist externo de cartas de Gwent</ConsultaExterna></li>
              <li><ConsultaExterna endereco="https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/GwentManuals/en-Manual-Gwent-ONLINE.pdf">
                Manual ilustrado de Gwent · CD PROJEKT RED · em inglês
              </ConsultaExterna></li>
            </ul>
          </SecaoDoGuia>}
          <footer className="rodape-guia-publicado">
            <div className="resumo-do-progresso-guia">
              <strong>Meu progresso</strong>
              {plataforma === 'steam' && (
                <a className="ligacao-inicio acompanhamento-do-guia" href={caminhoDasConquistasSteam({ origem })}>
                  <SimboloDaPlataforma plataforma="steam" /> Acompanhamento Steam
                </a>
              )}
              {salvo && <p className="contagem-do-guia" role="status">
                {guia.conquistas.filter(({ identificador }) => concluidas.has(identificador)).length}
                {' de '}{guia.conquistas.length} {objetivos}
                {trofeus && (marcacoes.has(conquistaDaPlatina) ? ' · Platina registrada' : ' · Platina pendente')}</p>}
            </div>
            {plataforma === 'steam' && <SituacaoDaPlatinaSteam />}
            <nav aria-label="Mais opções do guia">
              <LinkDoGuia parte="fontes" origem={origem}>Fontes</LinkDoGuia>
            </nav>
          </footer>
        </div>
      </div>
    </article>
  );
}
