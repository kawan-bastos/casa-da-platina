import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { capitulosDasExpansoes, capitulosDoWitcher } from './capitulos-do-witcher';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { fonteDoGuia, guiaPublicado, partesDoGuia, parteDoGuiaPublicada, type ParteDoGuia } from './guia-publicado';
import {
  conquistaDaPlatina, edicoesPlayStation, etapaDaCartaDeZoltan, guiasDoWitcher, listaDaCartaDeZoltan,
  nomesDasPlataformasDoGuia, type EdicaoPlayStation, type PlataformaDoGuia,
} from './guia-do-witcher';
import { Icone } from './inicio';
import { focarNoGuia, idDaParte, IndiceDoGuia, LinkDoGuia, tituloDaEtapaPublicada } from './navegacao-do-guia-publicado';
import { SituacaoDaPlatinaSteam, useRastreamentoSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { conquistasDoGuiaDesbloqueadas, idDoPilotoSteam } from './vinculos-com-a-steam';
import './guia-do-piloto.css';

const tituloDoGuia = 'titulo-guia-publicado';
const eChecklistDeGwent = (id: string) => id === listaDaCartaDeZoltan.identificador || id.startsWith('gwent-');

const grupos = [
  { parte: 'jogo-base', dlc: null },
  { parte: 'hearts-of-stone', dlc: 'Hearts of Stone' },
  { parte: 'blood-and-wine', dlc: 'Blood and Wine' },
] as const;

const capitulos = { ...capitulosDoWitcher, ...capitulosDasExpansoes };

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
  return <div className="aviso-do-passo"><strong>{titulo}</strong><p>{children}</p></div>;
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
  const consultarSpoiler = salvo ? criarConsultaDeSpoilers(guia.etapas, salvo) : () => null;
  const desbloqueios = conquistasDoGuiaDesbloqueadas(guia, plataforma === 'steam' ? idDoPilotoSteam : undefined, estadoSteam?.desbloqueios);
  const marcacoes = new Set(salvo?.conquistas_concluidas);
  const concluidas = new Set([...desbloqueios, ...marcacoes]);
  const itensDoGuia = guia.listas.flatMap(({ itens }) => itens);
  const itensMarcados = new Set(salvo?.itens_concluidos);
  const parteDoDestino = destino?.secao === 'guia' ? destino.parte : undefined;
  const alvoDoDestino = destino?.secao === 'guia' ? destino.alvo : undefined;
  const secaoDoDestino = destino?.secao;
  const carregandoRetomada = secaoDoDestino === 'roteiro' && estado.estado === 'carregando';
  const parteExibida = secaoDoDestino === 'roteiro' && etapaSalva === etapaDaCartaDeZoltan.identificador
    ? 'gwent' : parteDoGuiaPublicada(destino);
  const etapaSolicitada = alvoDoDestino?.startsWith('guia-etapa-') ? alvoDoDestino.slice('guia-etapa-'.length) : undefined;
  const etapaAberta = etapasDoRoteiro.find(({ identificador }) => identificador === (etapaSolicitada ?? etapaSalva))
    ?? etapasDoRoteiro[0];
  const indiceDoCapitulo = etapasDoRoteiro.indexOf(etapaAberta);
  const capitulo = capitulos[etapaAberta.identificador];
  const revelarCapitulo = etapaAberta.identificador !== 'baw-finais' || Boolean(consultarSpoiler(etapaAberta.spoiler));
  const [termoDeBusca, definirTermoDeBusca] = useState({ parte: parteExibida, valor: '' });
  const busca = termoDeBusca.parte === parteExibida ? termoDeBusca.valor : '';
  const trofeus = plataforma === 'playstation';
  const objetivos = trofeus ? 'troféus' : 'conquistas';
  const edicaoExibida = plataforma === 'steam' ? 'PC · Remastered'
    : plataforma === 'xbox' ? 'Xbox One · Complete Edition / GOTY ou Xbox Series X|S · Remastered da mesma edição'
    : edicoesPlayStation[edicao];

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
  const parteDaLista = (identificador: string, dlc: string | null) =>
    dlc ? parteDaConquista(dlc) : eChecklistDeGwent(identificador) ? 'gwent' : 'perdiveis';

  function vinculos(identificadores: string[], tipo: 'conquista' | 'lista') {
    if (!identificadores.length) return null;
    const entradas = tipo === 'lista' ? guia.listas : guia.conquistas;
    return (
      <ul className="vinculos-guia-publicado" aria-label={tipo === 'lista' ? 'Checklists relacionados' : `Veja os ${objetivos} relacionados`}>
        {identificadores.map((identificador) => {
          const entrada = entradas.find((item) => item.identificador === identificador)!;
          return <li key={identificador}>
            <LinkDoGuia parte={tipo === 'lista' ? parteDaLista(identificador, entrada.dlc) : parteDaConquista(entrada.dlc)}
              alvo={`guia-${tipo}-${identificador}`} origem={origem}>{entrada.titulo}</LinkDoGuia>
          </li>;
        })}
      </ul>
    );
  }

  function linkDoPasso(identificador: string | undefined, tipo: 'conquista' | 'lista') {
    const entrada = (tipo === 'conquista' ? guia.conquistas : guia.listas).find((item) => item.identificador === identificador);
    return entrada && <LinkDoGuia parte={tipo === 'lista' ? parteDaLista(entrada.identificador, entrada.dlc) : parteDaConquista(entrada.dlc)}
      alvo={`guia-${tipo}-${entrada.identificador}`} origem={origem}>{entrada.titulo}</LinkDoGuia>;
  }

  function verChecklists(dlc: string | null, apenasGwent = false) {
    return (
      <div className="capitulos-guia-publicado">
        {guia.listas.filter((lista) => lista.dlc === dlc && (!apenasGwent || eChecklistDeGwent(lista.identificador))).map((lista) => {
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
                  itens: itensMarcados, gravando: !salvo || gravando,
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
        <div className="plataformas-guia-publicado" role="radiogroup" aria-label="Plataforma do guia">
          {Object.keys(nomesDasPlataformasDoGuia).map((chave) => {
            const id = chave as PlataformaDoGuia;
            return <label key={id}>
              <input type="radio" name="plataforma-guia-witcher" value={id} checked={plataforma === id}
                onChange={() => aoEscolher(id, edicao)} />
              <span>{nomesDasPlataformasDoGuia[id]}</span>
            </label>;
          })}
        </div>
      </header>
      <div className="grade-guia-publicado">
        <IndiceDoGuia parteAtiva={parteExibida} origem={origem} />
        <div className="painel leitura-guia-publicado">
          {(trofeus || salvo) && <div className="seletores-guia-publicado">
            {trofeus && <label className="campo">
              Edição PlayStation
              <select value={edicao} onChange={(evento) => aoEscolher(plataforma, evento.currentTarget.value as EdicaoPlayStation)}>
                {Object.entries(edicoesPlayStation).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
              </select>
            </label>}
            {salvo && <SeletorDeSpoilers modo={salvo.modo_spoilers} gravando={gravando}
              aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
          </div>}
          {avisoDaEscolha && <p className="aviso aviso-erro" role="alert">{avisoDaEscolha}</p>}
          {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
          {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
            <p>{estado.mensagem}</p>
            <button className="botao botao-secundario" type="button" onClick={recarregar}>Tentar novamente</button>
          </div>}
          {aviso?.origem === 'roteiro' && <p className="aviso aviso-erro" role="alert">{aviso.mensagem}</p>}

          {parteExibida === 'preparacao' && <SecaoDoGuia parte="preparacao">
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

            <article className="leitura-do-capitulo" aria-labelledby={`guia-etapa-${etapaAberta.identificador}`}>
              <header className="topo-do-capitulo">
                <p>{etapaAberta.dlc ?? 'Jogo base'}</p>
                <h4 id={`guia-etapa-${etapaAberta.identificador}`} tabIndex={-1}>{etapaAberta.titulo}</h4>
                <p>{capitulo.objetivo}</p>
                {gravarEtapa(etapaAberta.identificador)}
              </header>

              <figure className="percurso-do-capitulo">
                <figcaption>Por onde você vai passar</figcaption>
                <ol aria-label="Esquema do percurso">
                  {(revelarCapitulo ? capitulo.percurso : ['Save antes da missão', 'Save antes da escolha', 'Dois resultados']).map((local) =>
                    <li key={local}>{local}</li>)}
                </ol>
              </figure>

              {revelarCapitulo ? (
                <ol className="passos-do-capitulo">
                  {capitulo.passos.map(({ titulo, onde, como, antes, conferir, conquista, checklist }) => (
                    <li key={titulo}>
                      <div className="corpo-do-passo">
                        <h5>{titulo}</h5>
                        <p className="local-do-passo">{onde}</p>
                        {antes && <AvisoDoGuia titulo="Antes de avançar">{antes}</AvisoDoGuia>}
                        <p>{como}</p>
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
                        {(conquista || checklist) && <div className="acoes-do-passo">
                          {linkDoPasso(conquista, 'conquista')}
                          {linkDoPasso(checklist, 'lista')}
                        </div>}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : <AvisoDoGuia titulo="Ponto de não retorno">
                Faça um save manual antes de The Night of Long Fangs. Guarde outro, no mundo dos contos, antes de conversar com a menina dos fósforos.
                Selecione <b>Completo</b> no modo de spoilers para ver as duas tentativas.
              </AvisoDoGuia>}

              {revelarCapitulo && (
                <div className="referencia-do-capitulo">
                  <h5>Consulte se precisar de ajuda</h5>
                  <ConsultaExterna endereco={capitulo.consulta.url}>{capitulo.consulta.rotulo}</ConsultaExterna>
                  <p>{capitulo.consulta.autor} · abre no navegador</p>
                </div>
              )}
              <details className="metas-do-capitulo">
                <summary>{objetivos === 'troféus' ? 'Troféus' : 'Conquistas'} e checklists deste capítulo</summary>
                {vinculos(etapaAberta.conquistas, 'conquista')}
                {vinculos(etapaAberta.listas, 'lista')}
              </details>
              <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
                {[etapasDoRoteiro[indiceDoCapitulo - 1], etapasDoRoteiro[indiceDoCapitulo + 1]].map((etapa, lado) => etapa && (
                  <LinkDoGuia key={etapa.identificador} parte="roteiro" alvo={`guia-etapa-${etapa.identificador}`} origem={origem}>
                    <small>{lado === 0 ? 'Anterior' : 'Próximo capítulo'}</small>
                    <span>{etapa.titulo}</span>
                  </LinkDoGuia>
                ))}
              </nav>
            </article>
          </SecaoDoGuia>}
          {parteExibida === 'gwent' && <SecaoDoGuia parte="gwent">
            {verChecklists(null, true)}
          </SecaoDoGuia>}
          {parteExibida === 'perdiveis' && <SecaoDoGuia parte="perdiveis">
            <p>Abra uma lista para marcar o que já fez. Para voltar à sequência de missões, use o <LinkDoGuia parte="roteiro" origem={origem}>roteiro sugerido</LinkDoGuia>.</p>
            {verChecklists(null)}
          </SecaoDoGuia>}

          {grupos.filter(({ parte }) => parte === parteExibida).map(({ parte, dlc }) => {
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
                <label className="campo busca-do-guia">
                  Buscar {objetivos} neste grupo
                  <input type="search" value={busca} onChange={(evento) => definirTermoDeBusca({ parte, valor: evento.currentTarget.value })} />
                </label>
                <div className="capitulos-guia-publicado">
                  {conquistas.filter(({ titulo, identificador }) =>
                    normalizarTextoDeBusca(titulo).includes(normalizarTextoDeBusca(busca))
                    || alvoDoDestino === `guia-conquista-${identificador}`).map((conquista) => {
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
                {dlc && verChecklists(dlc)}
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
            {salvo && <p className="contagem-do-guia" role="status"><strong>Meu progresso</strong>
              {' · '}{guia.conquistas.filter(({ identificador }) => concluidas.has(identificador)).length}
              {' de '}{guia.conquistas.length} {objetivos}
              {trofeus && (marcacoes.has(conquistaDaPlatina) ? ' · Platina registrada' : ' · Platina pendente')}</p>}
            {plataforma === 'steam' && <SituacaoDaPlatinaSteam />}
            <nav aria-label="Mais opções do guia">
              <LinkDoGuia parte="preparacao" origem={origem}>Antes de começar</LinkDoGuia>
              <LinkDoGuia parte="perdiveis" origem={origem}>Checklists do jogo base</LinkDoGuia>
              <LinkDoGuia parte="fontes" origem={origem}>Fontes</LinkDoGuia>
            </nav>
            {salvo && <p className="contagem-do-guia">
              {itensDoGuia.filter(({ identificador }) => itensMarcados.has(identificador)).length} de {itensDoGuia.length} itens do guia marcados
            </p>}
          </footer>
        </div>
      </div>
    </article>
  );
}
