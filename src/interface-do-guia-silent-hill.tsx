import { useEffect, useId, useRef } from 'react';
import { ChecklistDoGuia, type GrupoDoChecklist } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  AvisoDoGuia, ColecionaveisDoCapitulo, EstruturaDoGuia, focarAoReabrirGuia, focarNoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, ObjetivosDoGuia, PassoDoGuia,
  ProgressoDaPlatinaNoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import {
  edicoesDoSilentHill, fontesDoSilentHill, idDaPlatinaDoSilentHill, idSteamDoSilentHill, jogoDoSilentHill, podeOcultarConquistaDoSilentHill,
  type DadosDoSilentHill, type MidiaDoPasso, type PlataformaDoSilentHill,
} from './guia-do-silent-hill';
import type { ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import type { Conquista, Guia } from './pacotes';
import { SituacaoDaPlatinaSteam } from './rastreamento-steam';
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
const idDoVideo = '2SJtURpWQ68';
const categoriasDeColeta = [
  ['memorandos', 'Memorandos'], ['fotos', 'Fotos estranhas'], ['vislumbres', 'Vislumbres do passado'],
] as const;

function gruposDoChecklist(guia: Guia, caminhoDoCapitulo: (id: string) => string): GrupoDoChecklist[] {
  const listas = guia.listas.map((lista) => {
    const id = lista.identificador;
    const etapa = guia.etapas.find((entrada) => entrada.listas.includes(id));
    const categoria = categoriasDeColeta.find(([tipo]) => id.startsWith(`${tipo}-`));
    return {
      categoria: categoria?.[0],
      grupo: {
        lista, id: `guia-lista-${id}`,
        titulo: categoria ? lista.titulo.slice(categoria[1].length + ' · '.length) : lista.titulo,
        referencias: etapa ? [etapa.titulo] : undefined,
        rodape: etapa && <div className="vinculos-guia-publicado"><a href={caminhoDoCapitulo(etapa.identificador)}>Voltar ao capítulo</a></div>,
      },
    };
  });
  const coletas = categoriasDeColeta.flatMap(([tipo, titulo]) => {
    const grupos = listas.filter(({ categoria }) => categoria === tipo).map(({ grupo }) => grupo);
    return grupos.length ? [{ titulo, grupos }] : [];
  });
  return [...coletas, ...listas.filter(({ categoria }) => !categoria).map(({ grupo }) => grupo)];
}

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

export function GuiaDoSilentHill({ destino, origem, plataforma, controle, aoEscolher, avisoDaEscolha, desbloqueios, icones,
  roteiro, guia }: {
  destino?: DestinoDoJogo; origem?: OrigemDaFicha; plataforma: PlataformaDoSilentHill;
  controle: ControleDoProgresso; aoEscolher: (valor: PlataformaDoSilentHill) => void; avisoDaEscolha: boolean;
  desbloqueios: ReadonlySet<string>; icones: ReadonlyMap<string, string>;
  roteiro: DadosDoSilentHill['roteiro']; guia: Guia;
}) {
  const { estado, aviso, gravando, salvar, recarregar } = controle;
  const progresso = estado.estado === 'pronto' ? estado.progresso : undefined;
  const { etapas: capitulos, preparacao } = roteiro;
  const roteiroPrincipal = capitulos.filter(({ id }) => !eObjetivoParalelo(id));
  const objetivosParalelos = capitulos.filter(({ id }) => eObjetivoParalelo(id));
  const consultarSpoiler = progresso && criarConsultaDeSpoilers(guia.etapas, progresso);
  const { parte, alvo } = destino?.secao === 'guia' ? destino : {};
  const secao = secoes.find((item) => item.parte === parte)
    ?? (destino?.secao === 'checklists' ? secoes[3] : destino?.secao === 'roteiro' ? secoes[1] : secoes[0]);
  const etapaSolicitada = secao.parte === 'roteiro'
    ? (alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length) : destino?.secao === 'roteiro' ? destino.etapa : undefined)
    : undefined;
  const idDaEtapaSalva = progresso?.etapa_atual;
  const capitulo = capitulos.find(({ id }) => id === (etapaSolicitada ?? idDaEtapaSalva)) ?? capitulos[0];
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

    <SecaoDaEstruturaDoGuia id={idDaSecao(secao.parte)} titulo={secao.titulo} icone={secao.icone}
      apresentacao={secao.parte === 'checklist' ? 'checklist' : undefined}>
      {secao.parte === 'preparacao' && <>
        <AvisoDoGuia titulo="O roteiro contém spoilers">{preparacao.aviso}</AvisoDoGuia>
        <ul className="avisos-de-preparacao">
          <li><h4>{plataforma === 'playstation' ? 'Platina do jogo base' : 'Meta de 100%'}</h4>
            <p>{edicoesDoSilentHill[plataforma]} · {preparacao.edicoes} {preparacao.metas[plataforma]} {preparacao.listaDasEdicoes}</p>
            <p>{preparacao.finais}</p>
          </li>
          <li><h4>Progresso no aplicativo</h4>
            <p>No cabeçalho, escolha a plataforma e clique em <strong>Iniciar platina</strong> para registrar essa jornada. Na Steam, o aplicativo também acompanha os desbloqueios da conta selecionada; Xbox e PlayStation guardam o início localmente, sem conexão com a Steam.</p>
            <p>O progresso do roteiro e do checklist fica separado por plataforma. <strong>Desistir da platina</strong> encerra o acompanhamento selecionado e mantém a etapa salva e as marcações do checklist. Você pode retomar pelo link da etapa salva.</p>
            <p>{preparacao.mapa}</p>
          </li>
          <li><h4>Primeira campanha · exploração e coleta</h4>
            {preparacao.primeiraCampanha.map((texto) => <p key={texto}>{texto}</p>)}
          </li>
          <li><h4>Segunda campanha · Novo Jogo+</h4>
            {preparacao.novoJogo.map((texto) => <p key={texto}>{texto}</p>)}
          </li>
        </ul>
        <a className="botao botao-secundario abrir-roteiro-da-preparacao" href={caminho('roteiro')}>Abrir roteiro <Icone nome="avancar" /></a>
        {idDaEtapaSalva && <a className="ligacao-inicio" href={caminho('roteiro', `guia-etapa-${idDaEtapaSalva}`)}>Retomar etapa salva</a>}
      </>}

      {secao.parte === 'roteiro' && <>
        <AvisoDoGuia titulo="Perdíveis na campanha">{preparacao.avisoDoRoteiro}</AvisoDoGuia>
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
            {capitulo.passos.map(({ titulo, onde, conferir, imagem, video: videoDoPasso }, indice, passos) => {
              const como = capitulo.acoes[indice].replace(/(?<=[.!?]) (?=\p{Lu})/gu, '\n');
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
          {capitulo.referencia && <ConsultaExterna endereco={capitulo.referencia}>Ver imagens e referências de localização · PowerPyx</ConsultaExterna>}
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

      {secao.parte === 'checklist' && <ChecklistDoGuia key={plataforma}
        grupos={gruposDoChecklist(guia, (id) => caminho('roteiro', `guia-etapa-${id}`))}
        idDoItem={(id) => `guia-item-${id}`} controles={{
          itens: new Set(progresso?.itens_concluidos), gravando: !progresso || gravando,
          aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'),
        }} />}
    </SecaoDaEstruturaDoGuia>
    <footer className="rodape-guia-publicado">
      {plataforma === 'steam' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoSilentHill} />}
      <a className="ligacao-inicio" href={caminho('checklist')} onClick={(evento) => focarAoReabrirGuia(evento, idDaSecao('checklist'))}>Abrir checklist</a>
    </footer>
  </EstruturaDoGuia>;
}
