import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { capitulosDasExpansoes, capitulosDoWitcher, type EsquemaDoCapitulo } from './capitulos-do-witcher';
import { caminhoDasConquistasSteam, CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import iconesDoWitcher from '../conteudo/icones-das-conquistas-do-witcher.json' with { type: 'json' };
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  AvisoDoGuia, ColecionaveisDoCapitulo, EstruturaDoGuia, GrupoRecolhivelDoCapitulo, ObjetivosDoGuia, PassoDoGuia,
  ProgressoDaPlatinaNoGuia, SecaoDaEstruturaDoGuia,
  SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import { fonteDoGuia, guiaPublicado, partesDoGuia, parteDoGuiaPublicada, type ParteDoGuia } from './guia-publicado';
import {
  colecionaveisDoCapituloDoWitcher, conquistaDaPlatina, edicoesPlayStation, etapaDaCartaDeZoltan, guiasDoWitcher, listaDaCartaDeZoltan,
  imagemDoColecionavelDoWitcher, nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { Icone } from './inicio';
import { capturasDosPassos } from './imagens-do-witcher';
import { focarAoReabrirGuia, focarNoGuia, idDaParte, IndiceDoGuiaDoWitcher, LinkDoGuia, tituloDaEtapaPublicada } from './navegacao-do-guia-publicado';
import type { ListaDeVerificacao } from './pacotes';
import { SituacaoDaPlatinaSteam, useRastreamentoSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { SimboloDaPlataforma } from './simbolo-da-plataforma';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { conquistasDoGuiaDesbloqueadas, idDoPilotoSteam } from './vinculos-com-a-steam';
import { alvoDoPassoDoMapa, marcadoresDaListaDoWitcher, marcadoresDoCapituloDoWitcher, marcadoresDoItemDoWitcher, marcadoresDoPassoDoWitcher } from './mapa-do-witcher';
import { iconeDoPontoDoWitcher } from './cartografia-do-witcher';
import { IconeDoLocalNoMapa } from './icone-do-local-no-mapa';

const tituloDoGuia = 'titulo-guia-publicado';
const idDaColecaoDeGwent = 'guia-lista-colecao-de-cartas';
const opcoesDePlataforma = (Object.keys(nomesDasPlataformasDoGuia) as PlataformaDoGuia[]).map((valor) => ({
  valor, rotulo: nomesDasPlataformasDoGuia[valor], simbolo: valor,
}));
const iconesDasConquistas: Readonly<Partial<Record<string, { desbloqueado: string; pendente: string }>>> = iconesDoWitcher;
const iconeDaPlatinaPorEdicao: Record<EdicaoPlayStation, string> = {
  ps4: 'https://m.exophase.com/psn/awards/s/460j8d.png',
  ps5: 'https://m.exophase.com/psn/awards/s/6463415.png',
};
const eChecklistDeGwent = (id: string) => id === listaDaCartaDeZoltan.identificador || id.startsWith('gwent-');
const idDoItem = (identificador: string) => `guia-lista-item-${identificador}`;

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
  return (
    <SecaoDaEstruturaDoGuia id={idDaParte(parte)} titulo={definicao.rotulo} icone={definicao.icone}>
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
  const etapaSolicitada = alvoDoDestino?.startsWith('guia-etapa-')
    ? alvoDoDestino.slice('guia-etapa-'.length).replace(/-passo-\d+$/, '') : undefined;
  const etapaAberta = etapasDoRoteiro.find(({ identificador }) => identificador === (etapaSolicitada ?? etapaSalva))
    ?? etapasDoRoteiro[0];
  const indiceDoCapitulo = etapasDoRoteiro.indexOf(etapaAberta);
  const capitulo = capitulos[etapaAberta.identificador];
  const colecionaveis = parteExibida === 'roteiro' ? colecionaveisDoCapituloDoWitcher(etapaAberta) : [];
  const trofeus = plataforma === 'playstation';
  const objetivos = trofeus ? 'troféus' : 'conquistas';
  const conquistasDoJogoBase = guia.conquistas.filter(({ dlc, identificador }) => dlc === null && identificador !== conquistaDaPlatina);
  const progressoDaPlatina = {
    marcadas: conquistasDoJogoBase.filter(({ identificador }) => concluidas.has(identificador)).length,
    total: conquistasDoJogoBase.length,
  };
  const progressoCompleto = {
    marcadas: guia.conquistas.filter(({ identificador }) => concluidas.has(identificador)).length,
    total: guia.conquistas.length,
  };
  const faixasDoProgresso = grupos.map(({ parte, dlc }) => {
    const conquistas = guia.conquistas.filter(({ dlc: expansao, identificador }) => expansao === dlc
      && !(dlc === null && identificador === conquistaDaPlatina));
    return {
      identificador: parte,
      rotulo: dlc ?? 'Jogo base',
      marcadas: conquistas.filter(({ identificador }) => concluidas.has(identificador)).length,
      total: conquistas.length,
    };
  });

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

  function iconeDoObjetivo(identificador: string) {
    const arquivos = iconesDasConquistas[identificador];
    const arquivo = identificador === conquistaDaPlatina ? iconeDaPlatinaPorEdicao[edicao]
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
                <ListasDeVerificacao listas={[lista]} idDoItem={idDoItem} renderizarComplementoDoItem={(item) => {
                  const pontos = marcadoresDoItemDoWitcher(item.identificador);
                  return pontos.length > 0 && <nav className="locais-do-item-no-mapa" aria-label={`Mapa: ${item.texto.split(' · ')[0]}`}>
                    {pontos.map((ponto) => <a className="ligacao-inicio" key={ponto.identificador} href={caminhoDaFicha(guiaPublicado.jogo, {
                      secao: 'mapa', marcador: ponto.identificador,
                    }, origem)}>Ver no mapa · {ponto.titulo}</a>)}
                  </nav>;
                }} controles={{
                  itens: itensMarcados, gravando: !salvo || gravando,
                  aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'), textoDoSpoiler: (spoiler) => spoiler?.texto ?? null,
                }} />
                {lista.itens.some(({ texto }) => texto.includes('Comprar de Elsa,') || texto.startsWith('Zoltan Chivay ·')
                  || texto.startsWith('Demônio do Poço ·')) && locaisNoMapa(marcadoresDoPassoDoWitcher(
                    lista.identificador === 'contratos-base' ? 6 : lista.identificador.includes('neutras') ? 3 : 2,
                    'pomar-branco'), 'Ver locais em Pomar Branco no mapa')}
                {locaisNoMapa(marcadoresDaListaDoWitcher(lista.identificador), 'Abrir locais relacionados no mapa')}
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
    <EstruturaDoGuia idTitulo={tituloDoGuia}
      plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-witcher" opcoes={opcoesDePlataforma}
        selecionada={plataforma} aoEscolher={(valor) => aoEscolher(valor, edicao)} />}
      progresso={salvo && <ProgressoDaPlatinaNoGuia key={`${plataforma}-${edicao}`}
        titulo="Progresso rumo à platina" progressoDaPlatina={progressoDaPlatina}
        progressoCompleto={progressoCompleto} rotulo={objetivos} grupos={faixasDoProgresso}
        nota={trofeus ? 'O total da lista completa inclui o troféu de platina, concedido ao concluir os 52 troféus do jogo base.' : undefined} />}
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
                <p>Use Iniciar platina na plataforma e edição em que vai jogar. A jornada fica salva mesmo sem integração de conquistas. Desistir encerra essa jornada e mantém as etapas e os checklists para retomar depois.</p>
                <p>{plataforma === 'steam'
                  ? 'Na Steam, Iniciar platina também acompanha os desbloqueios locais da conta em uso.'
                  : trofeus
                    ? 'Confira os desbloqueios dos troféus na PSN. Cada edição tem seu próprio progresso no guia. Se jogar a versão PS4 por retrocompatibilidade, use a edição PS4. A Remastered mantém os troféus da lista PS5.'
                    : 'Confira os desbloqueios das conquistas no Xbox. Use a lista Complete Edition / GOTY ou sua atualização Remastered. A edição original tem outra lista e pode mostrar Mandou ver em Atualização de título.'}</p>
              </li>
              <li>
                <h4>Explore com o mapa interativo</h4>
                <p>A aba Mapa interativo reúne Pomar Branco, Velen e Novigrad, Skellige, Kaer Morhen e Toussaint. Hearts of Stone aparece junto de Velen e Novigrad. No roteiro, abra Ver locais deste passo no mapa e escolha um local para ir direto ao seu cartão.</p>
                <p>No mapa, use a busca, selecione categorias ou amplie para tela cheia. O cartão explica o acesso e oferece os vínculos disponíveis para voltar ao passo ou ao item do checklist. Antes de agir, leia os avisos de perdíveis do roteiro. Os pontos podem revelar missões e personagens.</p>
                <p>Marque um local depois de conferir o resultado no jogo. O mapa compartilha suas marcações entre plataformas no mesmo perfil, com separação para contas identificadas. Os checklists continuam separados por plataforma, edição e conta. Visitas, cartas, receitas e conquistas têm confirmações próprias.</p>
                <p>O terreno e os ícones exigem internet. Os textos, pontos cadastrados e progresso ficam no aplicativo. Há locais condicionados à campanha e áreas ainda sem cobertura, como interiores e outros mundos.</p>
                <a className="ligacao-inicio" href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'mapa' }, origem)}>Abrir mapa interativo</a>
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

              {capitulo.mapa && <p className="confirmacao-do-passo">{capitulo.mapa}</p>}

              <ol className="passos-do-capitulo">
                {capitulo.passos.map(({ titulo, onde, como, antes, conferir, conquista, checklist, imagem, captura, video }, indice) => (
                  <PassoDoGuia key={titulo} titulo={titulo} onde={onde} antes={antes} como={como} conferir={conferir}
                    id={alvoDoPassoDoMapa(indice + 1, etapaAberta.identificador)}
                    video={video && <VideoDoPasso {...video} />}
                    midia={captura ? <CapturaDoPasso captura={capturasDosPassos[captura]} esquema={imagem} />
                      : imagem && <EsquemaDoPasso esquema={imagem} />}>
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

              {locaisNoMapa(marcadoresDoCapituloDoWitcher(etapaAberta.identificador), 'Locais deste capítulo no mapa')}
              <AjudaDoCapitulo consulta={capitulo.consulta} />
              <GrupoRecolhivelDoCapitulo key={etapaAberta.identificador} classe="conquistas-do-capitulo"
                titulo={trofeus ? 'Troféus deste capítulo' : 'Conquistas deste capítulo'} quantidade={etapaAberta.conquistas.length}>
                <ul className="cartoes-das-metas" aria-label={`${objetivos} deste capítulo`}>
                  {etapaAberta.conquistas.map((identificador) => <li key={identificador}>{cartaoDaConquista(identificador)}</li>)}
                </ul>
              </GrupoRecolhivelDoCapitulo>
              <ColecionaveisDoCapitulo listas={colecionaveis} imagem={(item) => imagemDoColecionavelDoWitcher(item.identificador)}
                destino={(lista, item) => caminhoDaFicha(guiaPublicado.jogo, {
                  secao: 'guia', parte: 'checklist', alvo: item ? idDoItem(item.identificador) : `guia-lista-${lista.identificador}`,
                }, origem)} />
              {vinculos(etapaAberta.listas.filter((id) => !colecionaveis.some(({ identificador }) => identificador === id)), 'lista')}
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
                          <p>As cartas que você recebe no começo da campanha já vêm marcadas. Marque as outras cópias conforme forem obtidas. Em Blood and Wine, marque as cartas entregues em conjunto depois de receber o baralho de Skellige em Toussaint.</p>
                          <p>Para Colecionador de cartas, confira as regiões pendentes no livro Um guia miraculoso de gwent. As cartas das expansões têm listas próprias.</p>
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
                <ObjetivosDoGuia key={parte} objetivos={conquistas} concluidas={concluidas} sincronizadas={desbloqueios}
                  rotulo={objetivos} alvo={alvoDoDestino} icone={(objetivo) => iconeDoObjetivo(objetivo.identificador)}
                  resumo={plataforma === 'xbox' && ` · ${conquistas.filter(({ identificador }) => concluidas.has(identificador))
                    .reduce((total, item) => total + (item.gamerscore ?? 0), 0)} G`}
                  controles={salvo && <SeletorDeSpoilers modo={salvo.modo_spoilers} gravando={gravando}
                    aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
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
              <li><ConsultaExterna endereco="https://steamcommunity.com/sharedfiles/filedetails/?id=852367583">Gwent em português · Jogo base</ConsultaExterna></li>
              <li><ConsultaExterna endereco="https://gamergeek.com.br/topico/2782/the-witcher-3-como-conseguir-todas-as-cartas-de-gwent-dos-dlcs">Gwent em português · Expansões</ConsultaExterna></li>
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
    </EstruturaDoGuia>
  );
}
