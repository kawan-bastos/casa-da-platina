import { useState, type Ref } from 'react';
import { ConsultaExterna } from './consulta-externa';
import { DestaqueDoJogo } from './destaque-do-jogo';
import { caminhoDaFicha, origemDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  arteDoSilentHill, atualizacoesDoSilentHill, capaDoSilentHill, capitulosDoSilentHill, capturasDoSilentHill,
  chaveDaPlataformaDoSilentHill, edicoesDoSilentHill, fontesDoSilentHill, guiasDoSilentHill, idsDeProgressoDoSilentHill,
  jogoDoSilentHill, plataformaDoSilentHillSalva, type PlataformaDoSilentHill,
} from './guia-do-silent-hill';
import { ModoPlatina } from './modo-platina';
import { ConquistasDoGuia } from './roteiro-de-platina';
import { criarConsultaDeSpoilers, type ConsultaDeSpoilers } from './spoilers';
import { useProgressoDoJogo, type ControleDoProgresso } from './usar-progresso-do-jogo';
import { GaleriaDoJogo } from './visao-geral-do-piloto';
import './ficha-do-piloto.css';
import './guia-do-piloto.css';

const plataformas = jogoDoSilentHill.plataformas.join(' · ');
const imagens = { destaque: arteDoSilentHill, capa: capaDoSilentHill };
const dadosDaFicha = {
  titulo: jogoDoSilentHill.titulo, plataformas: jogoDoSilentHill.plataformas,
  id_aplicativo_steam: jogoDoSilentHill.id_aplicativo_steam,
  edicao: 'Standard / Deluxe', id_capa: null, id_arte: null, slug: 'silent-hill-2-remake',
};
const galeria = capturasDoSilentHill.map(({ url, descricao }) => ({ incluida: url, descricao }));
const capitulos = new Map(capitulosDoSilentHill.map((capitulo) => [capitulo.id, capitulo]));
const semDesbloqueios = new Set<string>();

const referenciasVisuais: Readonly<Partial<Record<string, string>>> = {
  'wood-side': 'https://www.powerpyx.com/silent-hill-2-remake-wood-side-apartments-collectible-locations/',
  brookhaven: 'https://www.powerpyx.com/silent-hill-2-remake-brookhaven-hospital-collectible-locations/',
  'brookhaven-escuro': 'https://www.powerpyx.com/silent-hill-2-remake-brookhaven-hospital-otherworld-collectible-locations/',
  labirinto: 'https://www.powerpyx.com/silent-hill-2-remake-labyrinth-collectible-locations/',
  hotel: 'https://www.powerpyx.com/silent-hill-2-remake-lakeview-hotel-collectible-locations/',
};

function VisaoGeral() {
  return <>
    <div className="blocos-visao-jogo conteudo-ficha">
      <section className="secao-visao-jogo">
        <h2>Sobre o jogo</h2>
        <p>{jogoDoSilentHill.descricao} Você explora a cidade com uma câmera por cima do ombro, resolve enigmas e administra munição e itens de cura.</p>
      </section>
      <section className="painel galeria-visao-jogo">
        <h2>Capturas do jogo</h2>
        <GaleriaDoJogo capturas={galeria} />
        <p>Capturas de KONAMI e Bloober Team publicadas pela PlayStation.</p>
        <ConsultaExterna endereco={fontesDoSilentHill.playstation}>Ver galeria oficial</ConsultaExterna>
      </section>
      <section className="secao-visao-jogo">
        <h2>Sobre a platina</h2>
        <dl className="estatisticas-visao-jogo">
          <div><dt>Dificuldade</dt><dd>3/10</dd></div>
          <div><dt>Tempo para o jogo base</dt><dd>20–30 h</dd></div>
          <div><dt>Perdíveis</dt><dd>Sim</dd></div>
        </dl>
        <p>No PS5, os 43 troféus do jogo base rendem a platina, o 44º. Na Steam, 43 conquistas completam a lista. No Xbox, são 43 conquistas e 1.000 G. Os bônus Deluxe incluem itens cosméticos e materiais digitais.</p>
        <p>Planeje duas campanhas e replays de finais a partir de saves manuais. As três coleções exigem uma campanha cada. Bliss e Stillness são finais opcionais para a lista de troféus.</p>
        <ul className="vinculos-guia-publicado">
          <li><ConsultaExterna endereco={fontesDoSilentHill.dificuldade}>Estimativa de dificuldade · PowerPyx</ConsultaExterna></li>
          <li><ConsultaExterna endereco={fontesDoSilentHill.tempo}>Tempos do Xbox · TrueAchievements</ConsultaExterna></li>
        </ul>
      </section>
    </div>
    <aside className="lateral-ficha">
      <section className="painel painel-ficha">
        <h2>Informações do jogo</h2>
        <dl className="informacoes-ficha">
          <div><dt>Plataformas</dt><dd>Steam (Windows), Xbox Series X|S / Play Anywhere e PS5</dd></div>
          <div><dt>Gênero</dt><dd>Terror psicológico de sobrevivência</dd></div>
          <div><dt>Modo</dt><dd>Um jogador</dd></div>
          <div><dt>Desenvolvedora</dt><dd>Bloober Team</dd></div>
          <div><dt>Publicadora</dt><dd>KONAMI</dd></div>
          <div><dt>Idioma</dt><dd>Interface e legendas em português do Brasil. Vozes em inglês ou japonês.</dd></div>
          <div><dt>Edições</dt><dd>Standard e Deluxe (remake de 2024)</dd></div>
        </dl>
        <details className="fontes-ficha">
          <summary>Fontes oficiais</summary>
          <ConsultaExterna endereco={fontesDoSilentHill.steam}>Steam</ConsultaExterna>
          <ConsultaExterna endereco={fontesDoSilentHill.xbox}>Xbox</ConsultaExterna>
          <ConsultaExterna endereco={fontesDoSilentHill.playstation}>PlayStation</ConsultaExterna>
        </details>
      </section>
    </aside>
  </>;
}

function HistoricoDoSilentHill() {
  return <section className="secao-visao-jogo historico-visao-jogo">
    <h2>Histórico de atualizações</h2>
    <ul>
      {atualizacoesDoSilentHill.map(({ data, titulo, endereco }) => (
        <li key={data}>
          <time dateTime={data}>{new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(data))}</time>
          {' · '}<ConsultaExterna endereco={endereco}>{titulo}</ConsultaExterna>
        </li>
      ))}
    </ul>
  </section>;
}

function AntesDeComecar({ origem }: { origem?: OrigemDaFicha }) {
  return <section className="secao-guia-publicado" aria-labelledby="antes-de-comecar-silent-hill">
    <h3 id="antes-de-comecar-silent-hill">Antes de começar</h3>
    <p><strong>Aviso de spoilers.</strong> Abra o roteiro quando estiver pronto para consultar soluções, chefes e condições dos finais.</p>
    <ol>
      <li><strong>Novo Jogo.</strong> Use a dificuldade Leve em combate e quebra-cabeças para seguir os códigos do roteiro. Em qualquer dificuldade, faça os três checklists de coleta na mesma campanha, trabalhe nas mortes com armas de fogo e prepare o final Maria desde o primeiro encontro.</li>
      <li><strong>Saves manuais.</strong> Alterne entre os espaços antes de mudar de área. Preserve um save no hotel antes do quarto 312 e outro nas nove marcas vermelhas. Recarregue para buscar os outros finais normais. Se faltar um, volte ao save anterior que permite mudar as decisões.</li>
      <li><strong>Novo Jogo+.</strong> Use a motosserra, desligue o rádio no primeiro encontro, evite mortes com armas de fogo e tente concluir em menos de dez horas. Prepare os finais especiais no caminho.</li>
    </ol>
    <p>Os 68 memorandos, 26 fotos e 26 vislumbres recomeçam a cada campanha. No Novo Jogo+, a Carta Críptica do boliche substitui o memorando de Achados e Perdidos. Este checklist segue o Novo Jogo normal.</p>
    <a className="ligacao-inicio" href={caminhoDaFicha(jogoDoSilentHill, { secao: 'checklists' }, origem)}>Ir aos checklists</a>
  </section>;
}

function Orientacoes({ identificador, consultarSpoilers }: { identificador: string; consultarSpoilers: ConsultaDeSpoilers }) {
  const capitulo = capitulos.get(identificador);
  if (!capitulo) return null;
  const { acoes, conferencia, segundos } = capitulo;
  const referenciaVisual = referenciasVisuais[identificador];
  const eFinal = identificador.startsWith('finais');
  if (eFinal && !consultarSpoilers({ revelar_na_etapa: identificador, texto: 'finais' })) {
    return <p>Altere o modo de spoilers para Completo ou salve esta etapa com o modo Baseado no progresso para ler como obter cada final.</p>;
  }

  return <div className="bloco-da-etapa">
    <h4>O que fazer</h4>
    <ol>{acoes.map((acao) => <li key={acao}>{acao}</li>)}</ol>
    <p><strong>Como conferir.</strong> {conferencia}</p>
    {referenciaVisual && <p><ConsultaExterna endereco={referenciaVisual}>Capturas e mapas desta área · PowerPyx</ConsultaExterna></p>}
    {segundos !== null && (
      <details>
        <summary>Vídeo de referência · PowerPyx</summary>
        <p>O vídeo mostra locais de coleta e a progressão da área. Ele continua para os próximos capítulos.</p>
        <ConsultaExterna endereco={`${fontesDoSilentHill.video}&t=${segundos}s`}>Abrir no início deste trecho</ConsultaExterna>
      </details>
    )}
    {eFinal && <p><ConsultaExterna endereco={fontesDoSilentHill.finais}>Ver demonstrações dos finais · Silent Hill Memories</ConsultaExterna></p>}
  </div>;
}

function ConquistasSteamDoSilentHill({ controle, origem, abrirEtapa }: {
  controle: ControleDoProgresso; origem?: OrigemDaFicha; abrirEtapa: () => void;
}) {
  const guia = guiasDoSilentHill.steam;
  const progresso = controle.estado.estado === 'pronto' ? controle.estado.progresso : undefined;
  const marcadas = new Set(progresso?.conquistas_concluidas);
  return <section className="painel">
    <h2>Conquistas Steam</h2>
    <p role="status">{marcadas.size} de {guia.conquistas.length} marcadas neste computador.</p>
    <p>As marcações manuais também aparecem no guia Steam.</p>
    {controle.estado.estado === 'carregando' && <p role="status">Carregando progresso…</p>}
    {controle.estado.estado === 'erro' && <div>
      <p role="alert">{controle.estado.mensagem}</p>
      <button type="button" className="botao botao-secundario" onClick={controle.recarregar}>Tentar novamente</button>
    </div>}
    {controle.aviso && <p role="alert">{controle.aviso.mensagem}</p>}
    {progresso && <ConquistasDoGuia conquistas={guia.conquistas} listas={[]} controles={{
      conquistas: marcadas, conquistasSteam: semDesbloqueios, itens: new Set(progresso.itens_concluidos), gravando: controle.gravando,
      aoSalvar: (alteracao) => controle.salvar(alteracao, 'roteiro'), textoDoSpoiler: criarConsultaDeSpoilers(guia.etapas, progresso),
    }} ligarAoRoteiro={(conquista) => {
      const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(conquista))?.identificador;
      return <a className="ligacao-inicio" onClick={abrirEtapa}
        href={caminhoDaFicha(jogoDoSilentHill, { secao: 'roteiro', etapa }, origem)}>Abrir etapa no roteiro Steam</a>;
    }} />}
    <ConsultaExterna endereco={fontesDoSilentHill.listaSteam}>Ver catálogo Steam em português · Exophase</ConsultaExterna>
  </section>;
}

export function FichaDoSilentHill({ titulo, caminhoDeVolta, destino, mostrarGuia }: {
  titulo: Ref<HTMLHeadingElement>; caminhoDeVolta: string; destino?: DestinoDoJogo; mostrarGuia: boolean;
}) {
  const origem = origemDaFicha(caminhoDeVolta);
  const [plataforma, definirPlataforma] = useState<PlataformaDoSilentHill>(() => {
    try { return plataformaDoSilentHillSalva(localStorage); } catch { return 'steam'; }
  });
  const [aviso, definirAviso] = useState(false);
  const secao = destino?.secao === 'conquistas' ? 'conquistas' : mostrarGuia || destino ? 'guia' : 'geral';
  const steam = useProgressoDoJogo(idsDeProgressoDoSilentHill.steam, true);
  const xbox = useProgressoDoJogo(idsDeProgressoDoSilentHill.xbox, true);
  const playstation = useProgressoDoJogo(idsDeProgressoDoSilentHill.playstation, true);
  const controle = { steam, xbox, playstation }[plataforma];
  const geral = caminhoDaFicha(jogoDoSilentHill, undefined, origem);
  const abas = [
    { id: 'geral', titulo: 'Visão geral', href: geral },
    { id: 'conquistas', titulo: 'Conquistas Steam', href: caminhoDaFicha(jogoDoSilentHill, { secao: 'conquistas' }, origem) },
    { id: 'guia', titulo: 'Guia de Platina', href: caminhoDaFicha(jogoDoSilentHill, { secao: 'guia' }, origem) },
  ];

  function escolher(valor: PlataformaDoSilentHill) {
    definirPlataforma(valor);
    try {
      localStorage.setItem(chaveDaPlataformaDoSilentHill, valor);
      definirAviso(false);
    } catch {
      definirAviso(true);
    }
  }

  return <div className={`ficha-piloto ${secao === 'geral' ? 'ficha-piloto-com-historico' : 'ficha-piloto-com-guia'}`}>
    <DestaqueDoJogo jogo={dadosDaFicha} imagens={imagens} tituloRef={titulo} classe="destaque-ficha" contexto={plataformas} />
    <nav className="abas-ficha" aria-label="Seções do jogo">
      {abas.map(({ id, titulo, href }) => (
        <a key={id} href={href} aria-current={secao === id ? 'page' : undefined}>{titulo}</a>
      ))}
    </nav>
    {secao === 'geral' ? <><VisaoGeral /><HistoricoDoSilentHill /></> : (
      <div className="conteudo-ficha">
        {secao === 'conquistas' ? <ConquistasSteamDoSilentHill controle={steam} origem={origem} abrirEtapa={() => escolher('steam')} /> : <>
          <label className="edicao-do-guia-publicado">
            <span>Plataforma do guia</span>{' '}
            <select value={plataforma} onChange={(evento) => escolher(evento.currentTarget.value as PlataformaDoSilentHill)}>
              {Object.entries(edicoesDoSilentHill).map(([id, rotulo]) => <option key={id} value={id}>{rotulo}</option>)}
            </select>
          </label>
          {aviso && <p role="status">Não foi possível guardar a plataforma escolhida.</p>}
          <ModoPlatina key={`${plataforma}-${destino?.secao ?? ''}-${destino?.secao === 'roteiro' ? destino.etapa ?? '' : ''}`}
            guia={guiasDoSilentHill[plataforma]} controle={controle}
            tituloDaSecao="Guia de Platina" conquistasSteam={semDesbloqueios} destino={destino?.secao === 'guia' ? undefined : destino}
            apresentacao={{ rotuloDosObjetivos: plataforma === 'playstation' ? 'Troféus' : 'Conquistas',
              renderizarEtapa: ({ identificador }, consultarSpoilers) => <Orientacoes identificador={identificador} consultarSpoilers={consultarSpoilers} /> }}>
            <AntesDeComecar origem={origem} />
          </ModoPlatina>
        </>}
      </div>
    )}
  </div>;
}
