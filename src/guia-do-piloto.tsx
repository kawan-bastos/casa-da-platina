import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { fonteDoGuia, guiaPublicado, partesDoGuia, type ParteDoGuia } from './guia-publicado';
import {
  conquistaDaPlatina, edicoesPlayStation, etapaDaCartaDeZoltan, guiasDoWitcher, listaDaCartaDeZoltan,
  nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { Icone } from './inicio';
import { useRastreamentoSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { conquistasDoGuiaDesbloqueadas, idDoPilotoSteam } from './vinculos-com-a-steam';
import './guia-do-piloto.css';

const tituloDoGuia = 'titulo-guia-publicado';
export const tituloDaEtapaPublicada = 'guia-lista-carta-de-zoltan';
const grupos = [
  { parte: 'jogo-base', dlc: null },
  { parte: 'hearts-of-stone', dlc: 'Hearts of Stone' },
  { parte: 'blood-and-wine', dlc: 'Blood and Wine' },
] as const;

const catalogos = {
  steam: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-steam/achievements/pt-BR/',
  xbox: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-complete-edition-xbox-one/achievements/pt-BR/',
  ps5: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-psn/trophies/pt-BR/',
  ps4: 'https://www.exophase.com/game/the-witcher-3-wild-hunt-complete-edition-ps4/trophies/pt-BR/',
};

const idDaParte = (parte: ParteDoGuia) => `guia-publicado-${parte}`;

function focarNoGuia(identificador: string) {
  const alvo = document.getElementById(identificador);
  let capitulo = alvo?.closest('details');
  while (capitulo) {
    capitulo.open = true;
    capitulo = capitulo.parentElement?.closest('details') ?? null;
  }
  alvo?.focus();
}

export function focarAoReabrirGuia(evento: MouseEvent<HTMLAnchorElement>, identificador: string) {
  if (evento.currentTarget.hash !== window.location.hash || evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;
  evento.preventDefault();
  focarNoGuia(identificador);
}

function LinkDoGuia({ parte, alvo, origem, children }: {
  parte: ParteDoGuia; alvo?: string; origem?: OrigemDaFicha; children: ReactNode;
}) {
  return <a className="ligacao-inicio"
    href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte, alvo }, origem)}
    onClick={(evento) => focarAoReabrirGuia(evento, alvo ?? idDaParte(parte))}>{children}</a>;
}

export function IndiceDoGuia({ parteAtiva, origem, compacto = false }: {
  parteAtiva: ParteDoGuia; origem?: OrigemDaFicha; compacto?: boolean;
}) {
  return (
    <nav className={`painel indice-guia-publicado${compacto ? ' indice-guia-compacto' : ''}`} aria-label="Neste guia">
      <h2><Icone nome="informacao" /> Neste guia</h2>
      <ul>
        {partesDoGuia.filter(({ identificador }) => identificador !== 'expansoes').map(({ identificador, rotulo, icone }) => (
          <li key={identificador}>
            <a href={caminhoDaFicha(guiaPublicado.jogo, { secao: 'guia', parte: identificador }, origem)}
              aria-current={parteAtiva === identificador ? 'location' : undefined}
              onClick={(evento) => focarAoReabrirGuia(evento, idDaParte(identificador))}>
              <Icone nome={icone} /> {rotulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SecaoDoGuia({ parte, children }: { parte: ParteDoGuia; children: ReactNode }) {
  const definicao = partesDoGuia.find(({ identificador }) => identificador === parte)!;
  const id = idDaParte(parte);
  return (
    <section className={parte === 'preparacao' ? 'secao-guia-publicado preparacao-guia-publicado' : 'secao-guia-publicado'} aria-labelledby={id}>
      <h3 id={id} tabIndex={-1}><Icone nome={definicao.icone} /> {definicao.rotulo}</h3>
      {children}
    </section>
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
  indiceCompacto: ReactNode;
};

export function GuiaDoPiloto({ destino, origem, progresso, plataforma, edicao, aoEscolher, avisoDaEscolha, indiceCompacto }: Propriedades) {
  const { estado, gravando, aviso, recarregar, salvar } = progresso;
  const { estado: estadoSteam } = useRastreamentoSteam();
  const guia = guiasDoWitcher[plataforma];
  const etapasDoRoteiro = guia.etapas.filter((etapa) => etapa.identificador !== etapaDaCartaDeZoltan.identificador);
  const salvo = estado.estado === 'pronto' ? estado.progresso : undefined;
  const etapaSalva = salvo?.etapa_atual;
  const consultarSpoiler = salvo ? criarConsultaDeSpoilers(guia.etapas, salvo) : () => null;
  const desbloqueios = conquistasDoGuiaDesbloqueadas(guia, plataforma === 'steam' ? idDoPilotoSteam : undefined, estadoSteam?.desbloqueios);
  const marcacoes = new Set(salvo?.conquistas_concluidas);
  const concluidas = new Set([...desbloqueios, ...marcacoes]);
  const parteDoDestino = destino?.secao === 'guia' ? destino.parte : undefined;
  const alvoDoDestino = destino?.secao === 'guia' ? destino.alvo : undefined;
  const secaoDoDestino = destino?.secao;
  const carregandoRetomada = secaoDoDestino === 'roteiro' && estado.estado === 'carregando';
  const trofeus = plataforma === 'playstation';
  const objetivos = trofeus ? 'troféus' : 'conquistas';
  const edicaoExibida = plataforma === 'steam' ? 'PC · Remastered'
    : plataforma === 'xbox' ? 'Xbox One · Complete Edition / GOTY ou Xbox Series X|S · Remastered da mesma edição'
    : edicoesPlayStation[edicao];

  useEffect(() => {
    if (carregandoRetomada) return;
    const alvoDaEtapa = etapaSalva && etapaSalva !== etapaDaCartaDeZoltan.identificador
      ? `guia-etapa-${etapaSalva}` : etapaSalva ? tituloDaEtapaPublicada : idDaParte('roteiro');
    const alvo = secaoDoDestino === 'checklists' ? tituloDaEtapaPublicada
      : secaoDoDestino === 'roteiro' ? alvoDaEtapa
      : parteDoDestino ? idDaParte(parteDoDestino) : tituloDoGuia;
    const destinoSolicitado = alvoDoDestino ?? alvo;
    focarNoGuia(document.getElementById(destinoSolicitado) ? destinoSolicitado : idDaParte(parteDoDestino ?? 'roteiro'));
    // A etapa salva é consultada ao abrir a retomada, sem interferir no foco durante a leitura.
  }, [secaoDoDestino, parteDoDestino, alvoDoDestino, carregandoRetomada]);

  const parteDaConquista = (dlc: string | null) => grupos.find((grupo) => grupo.dlc === dlc)?.parte ?? 'jogo-base';
  const parteDaLista = (dlc: string | null) => dlc ? parteDaConquista(dlc) : 'perdiveis';

  function vinculos(identificadores: string[], tipo: 'conquista' | 'lista') {
    if (!identificadores.length) return null;
    const entradas = tipo === 'lista' ? guia.listas : guia.conquistas;
    return (
      <ul className="vinculos-guia-publicado" aria-label={tipo === 'lista' ? 'Checklists relacionados' : `Veja os ${objetivos} relacionados`}>
        {identificadores.map((identificador) => {
          const entrada = entradas.find((item) => item.identificador === identificador)!;
          return <li key={identificador}>
            <LinkDoGuia parte={tipo === 'lista' ? parteDaLista(entrada.dlc) : parteDaConquista(entrada.dlc)}
              alvo={`guia-${tipo}-${identificador}`} origem={origem}>{entrada.titulo}</LinkDoGuia>
          </li>;
        })}
      </ul>
    );
  }

  function verChecklists(dlc: string | null) {
    return (
      <div className="capitulos-guia-publicado">
        {guia.listas.filter((lista) => lista.dlc === dlc).map((lista) => {
          const cartaDeZoltan = lista.identificador === listaDaCartaDeZoltan.identificador;
          const localizacao = cartaDeZoltan ? consultarSpoiler(etapaDaCartaDeZoltan.spoiler) : null;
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
                  itens: new Set(salvo?.itens_concluidos), gravando: !salvo || gravando,
                  aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'), textoDoSpoiler: consultarSpoiler,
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
        <div>
          <h2 id={tituloDoGuia} tabIndex={-1}><Icone nome="livro" /> Guia de Platina</h2>
          <p>{edicaoExibida}</p>
        </div>
        <div className="seletores-guia-publicado">
          <label className="campo">
            Plataforma do guia
            <select value={plataforma} onChange={(evento) => aoEscolher(evento.currentTarget.value as PlataformaDoGuia, edicao)}>
              {Object.entries(nomesDasPlataformasDoGuia).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </label>
          {trofeus && <label className="campo">
            Edição PlayStation
            <select value={edicao} onChange={(evento) => aoEscolher(plataforma, evento.currentTarget.value as EdicaoPlayStation)}>
              {Object.entries(edicoesPlayStation).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </label>}
          {salvo && <SeletorDeSpoilers modo={salvo.modo_spoilers} gravando={gravando}
            aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        </div>
      </header>
      {avisoDaEscolha && <p className="aviso aviso-erro" role="alert">{avisoDaEscolha}</p>}
      {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
      {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
        <p>{estado.mensagem}</p>
        <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar novamente</button>
      </div>}
      {aviso?.origem === 'roteiro' && <p className="aviso aviso-erro" role="alert">{aviso.mensagem}</p>}

      <SecaoDoGuia parte="preparacao">
        <ul className="avisos-de-preparacao">
          <li>
            <strong>{trofeus ? 'Platina e 100%' : 'Meta de 100%'}</strong>
            <p>{trofeus
              ? 'A platina O limite das possibilidades é concedida pelos outros 52 troféus do jogo base na mesma lista da PSN. Para 100%, são 79 troféus: 53 do jogo base com a platina, 13 de Hearts of Stone e 13 de Blood and Wine.'
              : plataforma === 'xbox'
                ? 'Obtenha as 78 conquistas e 2.000 G na mesma lista: 52 e 1.000 G no jogo base, 13 e 500 G em Hearts of Stone, 13 e 500 G em Blood and Wine. Mandou ver vale 50 G e fica junto de Hearts of Stone no roteiro.'
                : 'Obtenha as 78 conquistas do AppID 292030: 52 do jogo base, 13 de Hearts of Stone e 13 de Blood and Wine. A lista da Steam termina com a última conquista.'}</p>
          </li>
          <li>
            <strong>Progresso neste guia</strong>
            <p>{plataforma === 'steam'
              ? 'Use Iniciar platina para ler os desbloqueios locais da Steam. Você também pode marcar conquistas manualmente no guia.'
              : trofeus
                ? 'Marque os troféus após confirmá-los na PSN. Cada edição tem seu próprio progresso no guia. Se jogar a versão PS4 por retrocompatibilidade, use a edição PS4. A Remastered mantém os troféus da lista PS5.'
                : 'Marque as conquistas após confirmá-las no Xbox. Use a lista Complete Edition / GOTY ou sua atualização Remastered. A edição original tem outra lista e pode mostrar Mandou ver em Atualização de título.'}</p>
            {salvo && <p role="status"><strong>{concluidas.size} de {guia.conquistas.length} {objetivos}</strong>
              {trofeus && (marcacoes.has(conquistaDaPlatina) ? ' · Platina registrada' : ' · Platina pendente')}</p>}
          </li>
          <li>
            <strong>Dificuldade e ordem de jogo</strong>
            <p>Comece uma campanha nova em <strong>Marcha da Morte!</strong> e mantenha a dificuldade até confirmar Passou no Teste, Superou o Desafio e Seguiu o Caminho. Sangue e Glória! também atende a Superou o Desafio. Depois da campanha, você pode baixar a dificuldade para a limpeza e as expansões. Faça Hearts of Stone primeiro e deixe Blood and Wine para o fim.</p>
          </li>
          <li>
            <strong>Saves manuais</strong>
            <p>Alterne arquivos e guarde cópias antes dos avisos do roteiro. Uma campanha é suficiente se você conservar o save para os dois desfechos de Blood and Wine. Use um save limpo para os desbloqueios, especialmente em consoles com mods.</p>
          </li>
        </ul>
      </SecaoDoGuia>
      {indiceCompacto}

      <SecaoDoGuia parte="roteiro">
        <p>Em Marcha da Morte!, use esquivas curtas e consulte o bestiário. Use Quen, poções e óleos quando o objetivo permitir. Compre cartas de Gwent e enfrente novos adversários desde Pomar Branco.</p>
        <div className="capitulos-guia-publicado">
          {etapasDoRoteiro.map((etapa) => {
            const detalhe = consultarSpoiler(etapa.spoiler);
            return (
              <details key={etapa.identificador}>
                <summary id={`guia-etapa-${etapa.identificador}`}>{etapa.titulo}</summary>
                <div className="conteudo-capitulo-publicado">
                  {etapa.alertas.length > 0 && <ul className="avisos-guia-publicado">
                    {etapa.alertas.map(({ identificador, tipo, texto }) => <li key={identificador}>
                      <strong>{tipo === 'perdivel' ? 'Perdível' : 'Ponto de não retorno'}</strong> · {texto}
                    </li>)}
                  </ul>}
                  <ul className="passos-guia-publicado">
                    {etapa.texto.split('\n').map((passo) => <li key={passo}>{passo}</li>)}
                  </ul>
                  {detalhe && <div className="detalhe-com-spoiler">{detalhe.split('\n').map((linha) => <p key={linha}>{linha}</p>)}</div>}
                  {gravarEtapa(etapa.identificador)}
                  {vinculos(etapa.conquistas, 'conquista')}
                  {vinculos(etapa.listas, 'lista')}
                </div>
              </details>
            );
          })}
        </div>
      </SecaoDoGuia>

      <SecaoDoGuia parte="perdiveis">
        <p>Antes do baile de Triss, do trabalho para Zoltan e do torneio do Passiflora, guarde um save manual. Para Colecionador de cartas, use o livro de Gwent para localizar regiões pendentes e o checklist externo para conferir cartas individuais.</p>
        <p>Comece com Reinos do Norte e procure espiões, médicos e cartas com vínculo. A primeira vitória contra cada adversário comum pode render uma carta até esgotar o conjunto. Dê prioridade às partidas de missão e aos estoques dos comerciantes.</p>
        {verChecklists(null)}
      </SecaoDoGuia>

      {grupos.map(({ parte, dlc }) => {
        const conquistas = guia.conquistas.filter((conquista) => conquista.dlc === dlc);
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
            <div className="capitulos-guia-publicado">
              {conquistas.map((conquista) => {
                const { identificador, titulo, texto, spoiler, gamerscore, grau } = conquista;
                const desbloqueada = desbloqueios.has(identificador);
                const detalhe = consultarSpoiler(spoiler);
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
                      <p>{texto}</p>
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
            {dlc && verChecklists(dlc)}
          </SecaoDoGuia>
        );
      })}

      <SecaoDoGuia parte="expansoes">
        <ul className="vinculos-guia-publicado">
          <li><LinkDoGuia parte="hearts-of-stone" origem={origem}>Hearts of Stone</LinkDoGuia></li>
          <li><LinkDoGuia parte="blood-and-wine" origem={origem}>Blood and Wine</LinkDoGuia></li>
        </ul>
      </SecaoDoGuia>
      <SecaoDoGuia parte="fontes">
        <ul className="fontes-guia-publicado">
          <li><a className="ligacao-inicio" href={catalogos[trofeus ? edicao : plataforma]} target="_blank" rel="noopener noreferrer">Lista de {objetivos} em português</a></li>
          <li><a className="ligacao-inicio" href={fonteDoGuia} target="_blank" rel="noopener noreferrer">Notas do patch 5.02 · CD PROJEKT RED</a></li>
          <li><a className="ligacao-inicio" href="https://gwentcards.github.io/" target="_blank" rel="noopener noreferrer">Checklist externo de cartas de Gwent</a></li>
        </ul>
      </SecaoDoGuia>
    </article>
  );
}
