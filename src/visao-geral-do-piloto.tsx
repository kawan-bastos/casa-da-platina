import { useRef, useState, useSyncExternalStore } from 'react';
import { valorDaDificuldade, valorDoTempo } from './comparacoes-de-platina';
import { estimativasDoGuiaPublicado } from './guia-publicado';
import { fonteDasImagensDoWitcher, imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { CapaDoJogoOnline, useImagemDoJogoOnline } from './jogos-do-catalogo';
import './visao-geral-do-piloto.css';

const fonteDoJogo = 'https://www.thewitcher.com/br/pt-br/witcher3';
const fonteDasConquistas = 'https://steamcommunity.com/achievements/292030?l=brazilian';
const fonteDasCapturas = 'https://www.igdb.com/games/the-witcher-3-wild-hunt-remastered';

type CapturaDaGaleria = { identificador?: string; incluida?: string };
const capturasIncluidas = imagensIncluidasDoWitcher.capturas.map((incluida) => ({ incluida }));

function GaleriaDoJogo({ capturas }: { capturas: CapturaDaGaleria[] }) {
  const [selecionada, definirSelecionada] = useState(0);
  const visualizador = useRef<HTMLDivElement>(null);
  const ampliada = useRef<HTMLDialogElement>(null);
  const { url, indicarFalha } = useImagemDoJogoOnline({ ...capturas[selecionada], panoramica: true });
  const legenda = `Captura ${selecionada + 1} de ${capturas.length}`;

  function navegar(passo: number) {
    definirSelecionada((indice) => (indice + passo + capturas.length) % capturas.length);
  }

  return (
    <>
      <div className="grade-capturas-jogo">
        <div className="captura-principal-jogo" ref={visualizador} tabIndex={-1} role="group" aria-label={legenda}
          onKeyDown={(evento) => {
            if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return;
            evento.preventDefault();
            navegar(evento.key === 'ArrowLeft' ? -1 : 1);
          }}>
          {url ? (
            <>
              <img src={url} alt={legenda} onError={indicarFalha} />
              <button type="button" className="ampliar-captura" aria-label="Ampliar captura"
                onClick={() => ampliada.current?.showModal()}><Icone nome="ampliar" /></button>
            </>
          ) : <p role="status">{url === null ? 'Não foi possível carregar a captura.' : 'Carregando captura…'}</p>}
          {capturas.length > 1 && (
            <>
              <button type="button" className="captura-anterior" aria-label="Captura anterior" onClick={() => navegar(-1)}>
                <Icone nome="avancar" />
              </button>
              <button type="button" className="captura-seguinte" aria-label="Próxima captura" onClick={() => navegar(1)}>
                <Icone nome="avancar" />
              </button>
            </>
          )}
        </div>
        {capturas.length > 1 && <ul className="miniaturas-capturas-jogo" aria-label="Outras capturas">
          {capturas.map((captura, indice) => indice !== selecionada && (
            <li key={captura.identificador ?? captura.incluida}>
              <button type="button" aria-label={`Mostrar captura ${indice + 1}`}
                onClick={() => { definirSelecionada(indice); visualizador.current?.focus(); }}>
                <span>{indice + 1}</span>
                <CapaDoJogoOnline {...captura} panoramica classe="miniatura-captura-jogo" />
              </button>
            </li>
          ))}
        </ul>}
      </div>
      <p className="legenda-captura-jogo" aria-live="polite">{legenda}</p>
      <dialog className="captura-ampliada-jogo" ref={ampliada} aria-label="Captura ampliada">
        {url && <img src={url} alt={legenda} />}
        <form method="dialog"><button className="botao botao-secundario" type="submit">Fechar captura</button></form>
      </dialog>
    </>
  );
}

export function VisaoGeralDoPiloto({ capturas, total }: { capturas: string[]; total?: number }) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const usarCatalogo = conectado && capturas.length > 0;
  const galeria = usarCatalogo
    ? capturas.map((identificador, indice) => ({ identificador, incluida: imagensIncluidasDoWitcher.capturas[indice] }))
    : capturasIncluidas;

  return (
    <div className="blocos-visao-jogo">
      <section className="painel galeria-visao-jogo" aria-labelledby="titulo-capturas-jogo">
        <h2 id="titulo-capturas-jogo"><Icone nome="imagem" /> Capturas do jogo</h2>
        <GaleriaDoJogo key={usarCatalogo ? capturas.join(':') : 'capturas-incluidas'} capturas={galeria} />
        <p className="legenda-captura-jogo">Imagens incluídas por CD PROJEKT RED.{' '}
          <a className="ligacao-inicio" href={fonteDasImagensDoWitcher} target="_blank" rel="noopener noreferrer">
            Fonte na Loja Steam (abre em outra janela)
          </a>
        </p>
        <a className="ligacao-inicio" href={fonteDasCapturas} target="_blank" rel="noopener noreferrer">
          Ver a galeria da IGDB (abre em outra janela)
        </a>
      </section>
      <section className="secao-visao-jogo" aria-labelledby="titulo-sobre-jogo">
        <h2 id="titulo-sobre-jogo"><Icone nome="livro" /> Sobre o jogo</h2>
        <p>Geralt de Rívia, um caçador de monstros, atravessa um continente em guerra à procura de Ciri, sua filha adotiva. A busca passa pelos pântanos de Velen, pelas ruas de Novigrad e pelas ilhas de Skellige. As decisões de Geralt podem mudar o rumo de uma missão e o destino de quem ele encontra.</p>
        <p>O combate combina espadas, esquivas, sinais de magia e preparo com óleos e poções. Entre as missões principais, você investiga rastros para cumprir contratos, melhora o equipamento e pode parar para jogar Gwent. É uma boa escolha para quem gosta de RPGs em que sair do caminho principal costuma render uma história.</p>
        <a className="ligacao-inicio" href={fonteDoJogo} target="_blank" rel="noopener noreferrer">
          Sobre a edição Remastered na CD PROJEKT RED (abre em outra janela)
        </a>
      </section>
      <section className="secao-visao-jogo" aria-labelledby="titulo-sobre-platina">
        <h2 id="titulo-sobre-platina"><Icone nome="trofeu" /> Sobre a platina</h2>
        <dl className="estatisticas-visao-jogo">
          <div><dt>Objetivo na Steam</dt><dd>100% das conquistas</dd></div>
          <div><dt>Conquistas na lista da Steam</dt><dd>{total ?? 'Indisponível'}</dd></div>
          <div><dt>Dificuldade estimada</dt><dd>{valorDaDificuldade(estimativasDoGuiaPublicado.dificuldade)}</dd></div>
          <div><dt>Tempo estimado para 100% com expansões</dt><dd>{valorDoTempo(estimativasDoGuiaPublicado.tempo)}</dd></div>
          <div><dt>Perdíveis</dt><dd>Sim</dd></div>
        </dl>
        <p><strong>PlayStation.</strong> A platina vem com os 52 troféus exigidos do jogo base. As duas expansões entram no 100%, que soma 79 troféus contando a platina.</p>
        <p><strong>Xbox.</strong> A lista coberta soma 78 conquistas e 2.000 G, incluindo as expansões.</p>
        <p><strong>Jogo base.</strong> A lista reúne objetivos de campanha, contratos, combate e Gwent. Para <em>Seguiu o Caminho</em>, mantenha <strong>Marcha da Morte!</strong> até o fim da campanha. Faça saves manuais antes de torneios e avisos de avanço da história. As cartas de Gwent ligadas a missões podem ficar para trás.</p>
        <p><strong>Expansões.</strong> <em>Hearts of Stone</em> e <em>Blood and Wine</em> vêm com a edição Remastered e acrescentam conquistas próprias à lista da Steam. <em>Colecionador de cartas</em> pede as cartas do jogo base.</p>
        <p>Os objetivos se encaixam bem nas missões se você jogar Gwent e fizer contratos ao longo da campanha. Deixar tudo para o fim concentra a coleta e as tarefas repetidas de combate. A dificuldade máxima e as oportunidades que dependem de uma missão são os pontos que mais pedem planejamento.</p>
        <a className="ligacao-inicio" href={fonteDasConquistas} target="_blank" rel="noopener noreferrer">
          Ver os requisitos na Steam (abre em outra janela)
        </a>
      </section>
    </div>
  );
}
