import { useEffect, useId, useRef } from 'react';
import type { ComponentProps } from 'react';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  AvisoDoGuia, ColecionaveisDoCapitulo, EstruturaDoGuia, focarAoReabrirGuia, focarNoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, ObjetivosDoGuia, PassoDoGuia,
  ProgressoDaPlatinaNoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import {
  capitulosDoSilentHill, capturasDoSilentHill, edicoesDoSilentHill, fontesDoSilentHill, guiasDoSilentHill,
  idDaPlatinaDoSilentHill, idSteamDoSilentHill, jogoDoSilentHill, podeOcultarConquistaDoSilentHill, type PlataformaDoSilentHill,
} from './guia-do-silent-hill';
import type { ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import type { Conquista } from './pacotes';
import { passosDoSilentHill } from './passos-do-silent-hill';
import { SituacaoDaPlatinaSteam } from './rastreamento-steam';
import { ListasDeVerificacao } from './roteiro-de-platina';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { criarConsultaDeSpoilers } from './spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';

const secoes = [
  { parte: 'preparacao', titulo: 'Antes de começar', icone: 'informacao' },
  { parte: 'roteiro', titulo: 'Roteiro', icone: 'lista' },
  { parte: 'jogo-base', titulo: 'Jogo base', icone: 'trofeu' },
  { parte: 'checklist', titulo: 'Checklist', icone: 'lista' },
] as const;
const opcoes = [
  { valor: 'steam', rotulo: 'Steam', simbolo: 'steam' },
  { valor: 'xbox', rotulo: 'Xbox', simbolo: 'xbox' },
  { valor: 'playstation', rotulo: 'PlayStation', simbolo: 'playstation' },
] as const;
const idDaSecao = (parte: ParteDoGuia) => `silent-hill-${parte}`;
const tituloDoGuia = 'titulo-guia-silent-hill';
const eObjetivoParalelo = (id: string) => id === 'combate' || id === 'armas';
const roteiroPrincipal = capitulosDoSilentHill.filter(({ id }) => !eObjetivoParalelo(id));
const objetivosParalelos = capitulosDoSilentHill.filter(({ id }) => eObjetivoParalelo(id));
const idDoVideo = '2SJtURpWQ68';

const referenciasVisuais: Readonly<Partial<Record<string, string>>> = {
  'wood-side': 'https://www.powerpyx.com/silent-hill-2-remake-wood-side-apartments-collectible-locations/',
  brookhaven: 'https://www.powerpyx.com/silent-hill-2-remake-brookhaven-hospital-collectible-locations/',
  'brookhaven-escuro': 'https://www.powerpyx.com/silent-hill-2-remake-brookhaven-hospital-otherworld-collectible-locations/',
  labirinto: 'https://www.powerpyx.com/silent-hill-2-remake-labyrinth-collectible-locations/',
  hotel: 'https://www.powerpyx.com/silent-hill-2-remake-lakeview-hotel-collectible-locations/',
};
type MidiaDoPasso = ({ arquivo: string } | { url: string }) & { descricao: string; legenda: string };
const imagensDosPassos: Readonly<Partial<Record<string, MidiaDoPasso>>> = {
  'mirante-2': { ...capturasDoSilentHill[1], legenda: 'Mirante inicial. Use o carro como referência para localizar a trilha. Captura oficial de KONAMI na Steam.' },
  'wood-side-2': { arquivo: 'cofre-206.png', descricao: 'Gire o cofre à direita até 15, à esquerda até 11 e à direita até 13.', legenda: 'Esquema do cofre do 206 na dificuldade Leve.' },
  'blue-creek-2': { arquivo: 'relogio-212.png', descricao: 'Ponteiro das horas no 9, dos minutos no 2 e dos segundos no 3.', legenda: 'Esquema dos ponteiros no relógio do 212.' },
  'hotel-escuro-3': { arquivo: 'nove-marcas.png', descricao: 'Nove marcas vermelhas agrupadas em três fileiras de três.', legenda: 'Esquema do ponto de save antes dos dois Pyramid Heads.' },
};

const videosDosPassos: Readonly<Partial<Record<string, ComponentProps<typeof VideoDoPasso>>>> = {
  'mirante-1': { video: 'BohWHK6hx-0', inicio: 0, titulo: 'A saída pelo lado oposto do mirante', canal: 'PowerPyx' },
  'wood-side-1': { video: 'Dokpr3kmZyI', inicio: 0, titulo: 'Os 11 balões do apartamento 207', canal: 'PowerPyx' },
  'vale-oeste-0': { video: 'NGrO3wJLabs', inicio: 0, titulo: 'A caixa de pizza em Pete’s Bowl-O-Rama', canal: 'PowerPyx' },
  'brookhaven-escuro-1': { video: 'qFmeWDLAUBQ', inicio: 643, fim: 678, titulo: 'O cadeado de combinação da caixa', canal: 'ZaFrostPet' },
  'brookhaven-escuro-2': { video: 'qFmeWDLAUBQ', inicio: 921, titulo: 'O código do gerador e o cadeado direito', canal: 'ZaFrostPet' },
  'vale-retorno-1': { video: 'ncPQrnf8ez8', inicio: 0, titulo: 'A parede atrás da cama do quarto 106', canal: 'PowerPyx' },
};

function ImagemDoPasso({ imagem }: { imagem: MidiaDoPasso }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId();
  const url = 'url' in imagem ? imagem.url : `${import.meta.env.BASE_URL}guias/silent-hill-2/${imagem.arquivo}`;
  return <figure className="imagem-do-passo captura-do-passo">
    <button className="ampliar-captura-do-passo" type="button" aria-haspopup="dialog"
      aria-label={`Ampliar imagem. ${imagem.descricao}`} onClick={() => dialogo.current?.showModal()}>
      <img src={url}  loading="lazy" alt="" />
      <span><Icone nome="ampliar" /> Ampliar imagem</span>
    </button>
    <figcaption>{imagem.legenda}</figcaption>
    <dialog className="confirmacao captura-ampliada-do-passo" ref={dialogo} aria-labelledby={titulo}>
      <h2 id={titulo}>{imagem.legenda}</h2>
      <img src={url} alt={imagem.descricao} />
      <form className="acoes-confirmacao" method="dialog">
        <button className="botao botao-secundario" type="submit" autoFocus>Fechar imagem</button>
      </form>
    </dialog>
  </figure>;
}

export function GuiaDoSilentHill({ destino, origem, plataforma, controle, aoEscolher, avisoDaEscolha, desbloqueios, icones }: {
  destino?: DestinoDoJogo; origem?: OrigemDaFicha; plataforma: PlataformaDoSilentHill;
  controle: ControleDoProgresso; aoEscolher: (valor: PlataformaDoSilentHill) => void; avisoDaEscolha: boolean;
  desbloqueios: ReadonlySet<string>; icones: ReadonlyMap<string, string>;
}) {
  const { estado, aviso, gravando, salvar, recarregar } = controle;
  const progresso = estado.estado === 'pronto' ? estado.progresso : undefined;
  const guia = guiasDoSilentHill[plataforma];
  const consultarSpoiler = progresso && criarConsultaDeSpoilers(guia.etapas, progresso);
  const { parte, alvo } = destino?.secao === 'guia' ? destino : {};
  const secao = secoes.find((item) => item.parte === parte)
    ?? (destino?.secao === 'checklists' ? secoes[3] : destino?.secao === 'roteiro' ? secoes[1] : secoes[0]);
  const etapaSolicitada = secao.parte === 'roteiro'
    ? (alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length) : destino?.secao === 'roteiro' ? destino.etapa : undefined)
    : undefined;
  const idDaEtapaSalva = progresso?.etapa_atual;
  const capitulo = capitulosDoSilentHill.find(({ id }) => id === (etapaSolicitada ?? idDaEtapaSalva)) ?? capitulosDoSilentHill[0];
  const etapa = guia.etapas.find(({ identificador }) => identificador === capitulo.id)!;
  const indiceDoCapitulo = roteiroPrincipal.indexOf(capitulo);
  const retomando = destino?.secao === 'roteiro' && !etapaSolicitada && estado.estado === 'carregando';
  const idDoCapitulo = `guia-etapa-${capitulo.id}`;
  const entradaDoGuia = !parte && secao.parte === 'preparacao';
  const focoDaSecao = secao.parte === 'roteiro' && (etapaSolicitada || destino?.secao === 'roteiro')
    ? idDoCapitulo : idDaSecao(secao.parte);
  const foco = alvo ?? (entradaDoGuia ? tituloDoGuia : focoDaSecao);
  const marcadas = new Set([...progresso?.conquistas_concluidas ?? [], ...desbloqueios]);

  useEffect(() => {
    if (retomando || document.activeElement?.closest('.plataformas-guia-publicado')) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecao(secao.parte));
  }, [foco, retomando, secao.parte]);

  function caminho(parte: ParteDoGuia, alvo?: string) {
    return caminhoDaFicha(jogoDoSilentHill, { secao: 'guia', parte, alvo }, origem);
  }

  function linkDeChecklist(identificadores: string[]) {
    if (!identificadores.length) return null;
    return <ul className="vinculos-guia-publicado" aria-label="Checklists relacionados">
      {identificadores.map((id) => <li key={id}><a href={caminho('checklist', `guia-lista-${id}`)}>
        {guia.listas.find(({ identificador }) => identificador === id)?.titulo}
      </a></li>)}
    </ul>;
  }

  function iconeDaMeta({ identificador }: Conquista) {
    const arquivo = icones.get(identificador) ?? null;
    return <IconeDaConquista key={arquivo} arquivo={arquivo} idAplicativo={idSteamDoSilentHill} />;
  }

  function cartao(conquista: Conquista) {
    const id = conquista.identificador;
    return <CartaoDeConquistaDoPasso href={caminho('jogo-base', `guia-conquista-${id}`)} titulo={conquista.titulo}
      descricao={conquista.texto} concluida={marcadas.has(id)} icone={iconeDaMeta(conquista)} />;
  }

  const listasDeColeta = guia.listas.filter(({ identificador }) => etapa.listas.includes(identificador)
    && /^(memorandos|fotos|vislumbres|ritual|dog|ufo)-/.test(identificador));
  const idsDeColeta = new Set(listasDeColeta.map(({ identificador }) => identificador));
  const segundosDoVideo = capitulo.segundos;

  return <EstruturaDoGuia idTitulo={tituloDoGuia}
    plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-silent-hill" opcoes={opcoes}
      selecionada={plataforma} aoEscolher={aoEscolher} />}
    progresso={progresso && <ProgressoDaPlatinaNoGuia key={plataforma}
      conquistas={guia.conquistas} concluidas={marcadas} idDaPlatina={idDaPlatinaDoSilentHill} />}
    indice={<IndiceDoGuia idTitulo="indice-guia-silent-hill" entradas={secoes.map((item) => ({
      titulo: item.titulo, destino: caminho(item.parte), alvo: idDaSecao(item.parte), ativa: item === secao,
    }))} />}>
    {avisoDaEscolha && <p role="alert">Não foi possível guardar a plataforma escolhida.</p>}
    {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
      <p>{estado.mensagem}</p><button type="button" className="botao botao-secundario" onClick={recarregar}>Tentar novamente</button>
    </div>}
    {aviso?.origem === 'roteiro' && <p role="alert">{aviso.mensagem}</p>}

    <SecaoDaEstruturaDoGuia id={idDaSecao(secao.parte)} titulo={secao.titulo} icone={secao.icone}>
      {secao.parte === 'preparacao' && <>
        <AvisoDoGuia titulo="O roteiro contém spoilers">
          Os passos revelam encontros, soluções de enigmas e condições dos finais. Você pode consultar a aba Conquistas com spoilers ocultos.
        </AvisoDoGuia>
        <ul className="avisos-de-preparacao">
          <li><h4>{plataforma === 'playstation' ? 'Platina do jogo base' : 'Meta de 100%'}</h4>
            <p>{edicoesDoSilentHill[plataforma]} · Standard e Deluxe. {plataforma === 'playstation'
              ? 'Os 43 troféus do jogo base desbloqueiam a platina, o 44º troféu.'
              : plataforma === 'xbox' ? 'São 43 conquistas e 1.000 G em uma lista compartilhada entre console e PC via Play Anywhere.'
                : 'São 43 conquistas na versão Windows da Steam.'} As duas edições da plataforma usam a mesma lista.</p>
            <p>Seis finais da campanha contam para os objetivos. Bliss e Stillness são opcionais.</p>
          </li>
          <li><h4>Progresso no aplicativo</h4>
            <p>No cabeçalho, escolha a plataforma e clique em <strong>Iniciar platina</strong> para registrar essa jornada. Na Steam, o aplicativo também acompanha os desbloqueios da conta selecionada; Xbox e PlayStation guardam o início localmente, sem conexão com a Steam.</p>
            <p>O progresso do roteiro e do checklist fica separado por plataforma. <strong>Desistir da platina</strong> encerra o acompanhamento selecionado e mantém a etapa salva e as marcações do checklist. Você pode retomar pelo link da etapa salva.</p>
            <p>Silent Hill 2 não tem mapa interativo nesta ficha. Use os mapas encontrados no jogo e as referências de localização dos capítulos quando disponíveis.</p>
          </li>
          <li><h4>Primeira campanha · exploração e coleta</h4>
            <p>No menu Novo Jogo, ajuste combate e enigmas para Leve. São opções separadas. Os códigos deste roteiro usam a dificuldade Leve de enigmas.</p>
            <p>Recolha os 68 memorandos, 26 fotos e 26 vislumbres na mesma campanha. Memorandos e fotos ficam no inventário.
              Vislumbres são objetos e marcas do cenário que você examina. Para conferir os vislumbres depois, marque cada um no checklist assim que interagir.</p>
            <p>Use as marcas vermelhas para salvar. Alterne entre os espaços manuais e mantenha arquivos separados antes do espelho do quarto 202, antes do quarto 312 e nas nove marcas vermelhas.
              Algumas saídas trancam a área anterior. Confira a lista do capítulo antes de passar pelos pontos de retorno sinalizados.</p>
            <p>Faça as mortes com armas de fogo nesta campanha e prepare Maria desde o encontro no píer. Os finais normais dependem de escolhas ao longo da história, além das ações perto do último chefe.</p>
          </li>
          <li><h4>Segunda campanha · Novo Jogo+</h4>
            <p>Após ver um final, selecione Novo Jogo+ no menu principal. Pegue a motosserra no rancho e desligue o rádio no inventário assim que o receber.
              Use a motosserra para matar os inimigos e confira o tempo na tela de save para terminar em menos de dez horas. Os checklists dos finais mostram onde desviar da rota principal.</p>
            <p>As coleções recomeçam em Novo Jogo+. Se decidir refazer os memorandos nessa modalidade, a Carta Críptica do boliche substitui o memorando de Achados e Perdidos.</p>
          </li>
        </ul>
        <a className="botao botao-secundario abrir-roteiro-da-preparacao" href={caminho('roteiro')}>Abrir roteiro <Icone nome="avancar" /></a>
        {idDaEtapaSalva && <a className="ligacao-inicio" href={caminho('roteiro', `guia-etapa-${idDaEtapaSalva}`)}>Retomar etapa salva</a>}
      </>}

      {secao.parte === 'roteiro' && <>
        <AvisoDoGuia titulo="Perdíveis na campanha">Faça um save manual em outro espaço antes dos pontos de retorno e confira os checklists antes de trocar de área.</AvisoDoGuia>
        <form className="navegacao-capitulos" aria-label="Capítulos do roteiro" onSubmit={(evento) => {
          evento.preventDefault();
          const id = new FormData(evento.currentTarget).get('capitulo');
          const destino = caminho('roteiro', `guia-etapa-${id}`);
          if (destino === window.location.hash) focarNoGuia(`guia-etapa-${id}`);
          else window.location.hash = destino;
        }}>
          <label className="campo">Escolher capítulo <select key={capitulo.id} name="capitulo" defaultValue={capitulo.id}>
            <optgroup label="Capítulos na ordem de jogo">
              {roteiroPrincipal.map(({ id, titulo }, indice) => <option value={id} key={id}>{indice + 1}. {titulo}</option>)}
            </optgroup>
            <optgroup label="Objetivos ao longo da primeira campanha">
              {objetivosParalelos.map(({ id, titulo }) => <option value={id} key={id}>{titulo}</option>)}
            </optgroup>
          </select></label>
          <button type="submit" className="botao botao-secundario">Abrir capítulo</button>
        </form>
        <article className="leitura-do-capitulo" key={capitulo.id} aria-labelledby={idDoCapitulo}>
          <header className="topo-do-capitulo">
            <h4 id={idDoCapitulo} tabIndex={-1}>{capitulo.titulo}</h4>
            {progresso && (idDaEtapaSalva === capitulo.id
              ? <p className="etapa-atual">Etapa salva</p>
              : <button className="botao botao-secundario" type="button" disabled={gravando} onClick={async () => {
                if (await salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro')) focarNoGuia(idDoCapitulo);
              }}>Salvar como etapa atual</button>)}
          </header>
          <p>{capitulo.local}</p>
          <AvisoDoGuia titulo="Antes de avançar">{capitulo.alerta}</AvisoDoGuia>
          <ol className="passos-do-capitulo">
            {passosDoSilentHill.get(capitulo.id)?.map(({ titulo, onde, como, conferir }, indice, passos) => {
              const chave = `${capitulo.id}-${indice}`;
              const imagem = imagensDosPassos[chave];
              const videoDoPasso = videosDosPassos[chave];
              const video = videoDoPasso
                ? <VideoDoPasso {...videoDoPasso} />
                : indice === 0 && segundosDoVideo !== null
                  ? <VideoDoPasso video={idDoVideo} inicio={segundosDoVideo} titulo="Vídeo · início da área"
                    canal="PowerPyx" resumo="Há spoilers se continuar para as próximas áreas." />
                  : undefined;
              return <PassoDoGuia key={titulo} titulo={titulo} onde={onde} como={como} conferir={conferir} video={video}
                midia={imagem && <ImagemDoPasso imagem={imagem} />}>
                {indice === 0 && capitulo.id.startsWith('finais') && <p><ConsultaExterna endereco={fontesDoSilentHill.finais}>Demonstrações dos finais · Silent Hill Memories</ConsultaExterna></p>}
                {indice === passos.length - 1 && linkDeChecklist(etapa.listas)}
              </PassoDoGuia>;
            })}
          </ol>
          {referenciasVisuais[capitulo.id] && <ConsultaExterna endereco={referenciasVisuais[capitulo.id]!}>Ver imagens e referências de localização · PowerPyx</ConsultaExterna>}
          <p className="confirmacao-do-passo"><strong>Ao encerrar o capítulo</strong> {capitulo.conferencia}</p>
          <GrupoRecolhivelDoCapitulo key={etapa.identificador} classe="conquistas-do-capitulo"
            titulo={plataforma === 'playstation' ? 'Troféus deste capítulo' : 'Conquistas deste capítulo'} quantidade={etapa.conquistas.length}>
            <ul className="cartoes-das-metas" aria-label="Objetivos deste capítulo">
              {guia.conquistas.filter(({ identificador }) => etapa.conquistas.includes(identificador)).map((conquista) =>
                <li key={conquista.identificador}>{cartao(conquista)}</li>)}
            </ul>
          </GrupoRecolhivelDoCapitulo>
          <ColecionaveisDoCapitulo listas={listasDeColeta}
            destino={(lista, item) => caminho('checklist', item ? `guia-item-${item.identificador}` : `guia-lista-${lista.identificador}`)} />
          {linkDeChecklist(etapa.listas.filter((id) => !idsDeColeta.has(id)))}
          {indiceDoCapitulo >= 0 && <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
            {[roteiroPrincipal[indiceDoCapitulo - 1], roteiroPrincipal[indiceDoCapitulo + 1]].map((vizinho, lado) => vizinho &&
              <a key={vizinho.id} href={caminho('roteiro', `guia-etapa-${vizinho.id}`)} className={lado ? 'capitulo-seguinte' : 'capitulo-anterior'}>
                <span><small>{lado ? 'Próximo capítulo' : 'Capítulo anterior'}</small><strong>{vizinho.titulo}</strong></span><Icone nome="avancar" />
              </a>)}
          </nav>}
        </article>
      </>}

      {secao.parte === 'jogo-base' && <ObjetivosDoGuia key={plataforma} objetivos={guia.conquistas}
        rotulo={plataforma === 'playstation' ? 'troféus' : 'conquistas'} concluidas={marcadas}
        sincronizadas={desbloqueios} alvo={alvo} icone={iconeDaMeta}
        controles={progresso && <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
          aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        descricao={(objetivo) => {
          const relacionada = guia.etapas.find(({ conquistas }) => conquistas.includes(objetivo.identificador));
          if (!podeOcultarConquistaDoSilentHill(objetivo.identificador) || marcadas.has(objetivo.identificador)
            || alvo === `guia-conquista-${objetivo.identificador}`) return objetivo.texto;
          return relacionada ? consultarSpoiler?.({ revelar_na_etapa: relacionada.identificador, texto: objetivo.texto }) ?? null : null;
        }}
        detalhes={(objetivo) => {
          const relacionada = guia.etapas.find(({ conquistas }) => conquistas.includes(objetivo.identificador));
          return <>
            {relacionada && <a href={caminho('roteiro', `guia-etapa-${relacionada.identificador}`)}>Ver no roteiro</a>}
            {linkDeChecklist(objetivo.listas)}
          </>;
        }} />}

      {secao.parte === 'checklist' && <>
        <p>As marcações valem para {edicoesDoSilentHill[plataforma]}. Conte apenas os itens da campanha que você está acompanhando.</p>
        <div className="capitulos-guia-publicado">
          {guia.listas.map((lista) => {
            const id = `guia-lista-${lista.identificador}`;
            const etapa = guia.etapas.find(({ listas }) => listas.includes(lista.identificador));
            return <details key={lista.identificador}>
              <summary id={id} tabIndex={0}>{lista.titulo}</summary>
              <div className="conteudo-capitulo-publicado">
                <ListasDeVerificacao listas={[lista]} idDoItem={(id) => `guia-item-${id}`} controles={{
                  itens: new Set(progresso?.itens_concluidos), gravando: !progresso || gravando,
                  aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'), textoDoSpoiler: () => null,
                }} />
                {etapa && <a href={caminho('roteiro', `guia-etapa-${etapa.identificador}`)}>Voltar ao capítulo</a>}
              </div>
            </details>;
          })}
        </div>
      </>}
    </SecaoDaEstruturaDoGuia>
    <footer className="rodape-guia-publicado">
      {plataforma === 'steam' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoSilentHill} />}
      <a className="ligacao-inicio" href={caminho('checklist')} onClick={(evento) => focarAoReabrirGuia(evento, idDaSecao('checklist'))}>Abrir checklist</a>
    </footer>
  </EstruturaDoGuia>;
}
