import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import { fonteDoGuia, guiaPublicado, partesDoGuia, type ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import { useRastreamentoSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';
import { conquistaDesbloqueadaNaSteam } from './vinculos-com-a-steam';
import './guia-do-piloto.css';

const guia = guiaPublicado.guia;
const etapaPublicada = guia.etapas[0];
const listasDaEtapa = guia.listas.filter(({ identificador }) => etapaPublicada.listas.includes(identificador));
const conquistaDaColecaoDeGwent = 'CARD_COLLECTOR';
const tituloDoGuia = 'titulo-guia-publicado';
export const tituloDaEtapaPublicada = 'titulo-checklist-zoltan';

const fontes = [
  { titulo: 'Steam · Conquistas da edição Remastered', descricao: 'Critérios de dificuldade, Gwent e jogo base.',
    url: 'https://steamcommunity.com/achievements/292030?l=brazilian' },
  { titulo: 'CD PROJEKT RED · Notas do patch 5.02', descricao: 'Carta de Zoltan e recompensa do torneio de Gwent.',
    url: fonteDoGuia },
  { titulo: 'CD PROJEKT RED · Lançamento de Remastered', descricao: 'Edição Steam e expansões incluídas.',
    url: 'https://www.thewitcher.com/us/en/news/52054/the-witcher-3-the-wild-hunt-remastered-is-available-now' },
  { titulo: 'Comunidade Steam · Guia de conquistas', descricao: 'Referência de organização do roteiro e dos perdíveis.',
    url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3540374782&l=portuguese' },
  { titulo: 'Comunidade Steam · Guia de Gwent na Remastered', descricao: 'Referência para as partidas com cartas de missão.',
    url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3816154125' },
];

const idDaParte = (parte: ParteDoGuia) => `guia-publicado-${parte}`;

function focarNoGuia(identificador: string) {
  const alvo = document.getElementById(identificador);
  const capitulo = alvo?.closest('details');
  if (capitulo) capitulo.open = true;
  alvo?.focus();
}

export function focarAoReabrirGuia(evento: MouseEvent<HTMLAnchorElement>, identificador: string) {
  if (evento.currentTarget.hash !== window.location.hash || evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return;
  evento.preventDefault();
  focarNoGuia(identificador);
}

export function IndiceDoGuia({ parteAtiva, origem, compacto = false }: {
  parteAtiva: ParteDoGuia; origem?: OrigemDaFicha; compacto?: boolean;
}) {
  return (
    <nav className={`painel indice-guia-publicado${compacto ? ' indice-guia-compacto' : ''}`} aria-label="Neste guia">
      <h2><Icone nome="informacao" /> Neste guia</h2>
      <ul>
        {partesDoGuia.map(({ identificador, rotulo, icone }) => (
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
  const { rotulo, icone } = partesDoGuia.find(({ identificador }) => identificador === parte)!;
  const id = idDaParte(parte);
  return (
    <section className={parte === 'preparacao' ? 'secao-guia-publicado preparacao-guia-publicado' : 'secao-guia-publicado'} aria-labelledby={id}>
      <h3 id={id} tabIndex={-1}><Icone nome={icone} /> {rotulo}</h3>
      {children}
    </section>
  );
}

export function GuiaDoPiloto({ destino, progresso, indiceCompacto }: {
  destino?: DestinoDoJogo; progresso: ControleDoProgresso; indiceCompacto: ReactNode;
}) {
  const { estado, gravando, aviso, recarregar, salvar } = progresso;
  const { estado: estadoSteam } = useRastreamentoSteam();
  const desbloqueios = estadoSteam?.desbloqueios;
  const salvo = estado.estado === 'pronto' ? estado.progresso : undefined;
  const etapaSalva = salvo?.etapa_atual === etapaPublicada.identificador;
  const consultarSpoiler = salvo ? criarConsultaDeSpoilers(guia.etapas, salvo) : () => null;
  const detalheDaCarta = consultarSpoiler(etapaPublicada.spoiler);
  const parteDoDestino = destino?.secao === 'guia' ? destino.parte : undefined;
  const secaoDoDestino = destino?.secao;

  useEffect(() => {
    const querEtapa = secaoDoDestino === 'roteiro' || secaoDoDestino === 'checklists';
    const alvo = querEtapa ? tituloDaEtapaPublicada : parteDoDestino ? idDaParte(parteDoDestino) : tituloDoGuia;
    focarNoGuia(alvo);
  }, [secaoDoDestino, parteDoDestino]);

  return (
    <article className="guia-publicado" aria-labelledby={tituloDoGuia}>
      <header className="cabecalho-guia-publicado">
        <div>
          <h2 id={tituloDoGuia} tabIndex={-1}><Icone nome="livro" /> Guia de Platina</h2>
          <p>Jogo base · Steam no PC · Remastered 5.02</p>
        </div>
        {salvo && <SeletorDeSpoilers modo={salvo.modo_spoilers} gravando={gravando}
          aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
      </header>
      <SecaoDoGuia parte="preparacao">
        <ul className="avisos-de-preparacao">
          <li>
            <strong>Dificuldade</strong>
            <p>Para <em>Seguiu o Caminho</em>, comece em <strong>Marcha da Morte!</strong> e mantenha a dificuldade até o fim da campanha. Para <em>Superou o Desafio</em>, Sangue e Glória! também atende ao requisito.</p>
          </li>
          <li>
            <strong>Perdíveis</strong>
            <p>Guarde um save manual antes de torneios de Gwent e de avisos de avanço da história. Resolva os convites a aliados e as partidas disponíveis em missões antes de avançar.</p>
          </li>
        </ul>
      </SecaoDoGuia>

      {indiceCompacto}
      {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
      {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
        <p>{estado.mensagem}</p>
        <button className="botao botao-secundario" type="button" onClick={() => { focarNoGuia(tituloDoGuia); recarregar(); }}>Tentar novamente</button>
      </div>}
      {aviso?.origem === 'roteiro' && <p className="aviso aviso-erro" role="alert">{aviso.mensagem}</p>}

      <SecaoDoGuia parte="roteiro">
        <div className="capitulos-guia-publicado">
          <details name="capitulos-do-piloto">
            <summary><span aria-hidden="true">1</span> Preparar a campanha</summary>
            <div className="conteudo-capitulo-publicado">
              <p>Defina a dificuldade ao criar a campanha. Mantenha um save manual separado para voltar a decisões importantes.</p>
              <p className="disponibilidade-capitulo">Roteiro detalhado ainda não publicado.</p>
            </div>
          </details>
          <details name="capitulos-do-piloto" open>
            <summary><span aria-hidden="true">2</span> Campanha e perdíveis</summary>
            <div className="conteudo-capitulo-publicado">
              <div className="checklist-publicado">
                <span className="icone-checklist-publicado"><Icone nome="cartas" /></span>
                <div className="conteudo-checklist-publicado">
                  <div className="cabecalho-checklist-publicado">
                    <div>
                      <h4 id={tituloDaEtapaPublicada} tabIndex={-1}>{etapaPublicada.titulo}</h4>
                      <p className="disponibilidade-capitulo">Checklist de coleta</p>
                    </div>
                    {salvo && (etapaSalva ? <span className="etapa-atual">Etapa salva</span> : (
                      <button className="botao botao-secundario" type="button" aria-disabled={gravando || undefined}
                        onClick={async (evento) => {
                          const botao = evento.currentTarget;
                          const gravou = await salvar({ tipo: 'etapa_atual', identificador: etapaPublicada.identificador }, 'roteiro');
                          if (gravou && (document.activeElement === botao || document.activeElement === document.body)) focarNoGuia(tituloDaEtapaPublicada);
                        }}>Salvar como etapa atual</button>
                    ))}
                  </div>
                  <p>{etapaPublicada.texto}</p>
                  {detalheDaCarta && <p className="detalhe-com-spoiler"><strong>Localização da carta</strong>{detalheDaCarta}</p>}
                  {salvo && <ListasDeVerificacao listas={listasDaEtapa} controles={{
                    itens: new Set(salvo.itens_concluidos), gravando, aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'),
                    textoDoSpoiler: consultarSpoiler,
                  }} />}
                </div>
              </div>
            </div>
          </details>
          <details name="capitulos-do-piloto">
            <summary><span aria-hidden="true">3</span> Limpeza final</summary>
            <div className="conteudo-capitulo-publicado">
              <p>Compare o diário com a lista de conquistas na Steam. Para objetivos ligados a missões encerradas, consulte o save que guardou antes de avançar.</p>
              <p className="disponibilidade-capitulo">Roteiro detalhado ainda não publicado.</p>
            </div>
          </details>
        </div>
      </SecaoDoGuia>

      <SecaoDoGuia parte="perdiveis">
        <ul className="avisos-guia-publicado">
          <li><strong>Cartas de missão</strong> · Jogue as partidas especiais enquanto a missão estiver aberta. Durante o baile de máscaras, confira a mesa de Gwent antes de sair do evento.</li>
          <li><strong>Jogo Grande</strong> · Guarde um save antes de entrar no torneio do Passiflora. Para <em>Mestre do gwent</em>, vença o torneio e derrote Tybalt.</li>
          <li>
            <strong>Jogo base</strong> · <em>Colecionador de cartas</em> considera as cartas do jogo base. Use o checklist publicado para conferir a carta do Zoltan.
            {desbloqueios && <p>{conquistaDesbloqueadaNaSteam(desbloqueios, conquistaDaColecaoDeGwent)
              ? 'Desbloqueada na Steam' : 'Pendente na Steam'}</p>}
          </li>
        </ul>
      </SecaoDoGuia>

      <SecaoDoGuia parte="expansoes">
        <p>A edição Remastered da Steam inclui as duas expansões. Cada uma terá seu próprio roteiro.</p>
        <dl className="expansoes-guia-publicado">
          <div><dt>Hearts of Stone</dt><dd>Roteiro ainda não publicado</dd></div>
          <div><dt>Blood and Wine</dt><dd>Roteiro ainda não publicado</dd></div>
        </dl>
      </SecaoDoGuia>

      <SecaoDoGuia parte="fontes">
        <p>Guia independente da Casa da Platina.</p>
        <ul className="fontes-guia-publicado">
          {fontes.map(({ titulo, descricao, url }) => (
            <li key={url}>
              <a href={url} className="ligacao-inicio" target="_blank" rel="noopener noreferrer">{titulo} (abre em outra janela)</a>
              <p>{descricao}</p>
            </li>
          ))}
        </ul>
      </SecaoDoGuia>
    </article>
  );
}
