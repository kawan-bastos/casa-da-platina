import { useEffect, useId, useRef } from 'react';
import { ChecklistDoGuia, type GrupoDoChecklist } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { ConsultaExterna } from './consulta-externa';
import { caminhoDaFicha, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  AvisoDoGuia, ColecionaveisDoCapitulo, EstruturaDoGuia, focarAoReabrirGuia, focarNoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, ObjetivosDoGuia,
  PassoDoGuia, ProgressoDaPlatinaNoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import { dlcDoCuphead, edicoesDoCuphead, idDaPlatinaDoCuphead, idSteamDoCuphead, jogoDoCuphead,
  type DadosDoCuphead, type PlataformaDoCuphead } from './guia-do-cuphead';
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
  { parte: 'expansoes', titulo: dlcDoCuphead, icone: 'trofeu' },
  { parte: 'checklist', titulo: 'Checklist', icone: 'lista' },
  { parte: 'fontes', titulo: 'Fontes e validação', icone: 'livro' },
] as const;
const opcoes = [
  { valor: 'steam', rotulo: 'Steam', simbolo: 'steam' }, { valor: 'xbox', rotulo: 'Xbox', simbolo: 'xbox' },
  { valor: 'playstation', rotulo: 'PlayStation', simbolo: 'playstation' },
] as const;
const idDaSecao = (parte: ParteDoGuia) => `cuphead-${parte}`;
const tituloDoGuia = 'titulo-guia-cuphead';

function gruposDoChecklist(guia: Guia, caminhoDoCapitulo: (id: string) => string): GrupoDoChecklist[] {
  return [null, dlcDoCuphead].map((dlc) => ({
    titulo: dlc ?? 'Jogo base',
    grupos: guia.listas.filter((lista) => lista.dlc === dlc).map((lista) => {
      const etapas = guia.etapas.filter(({ listas }) => listas.includes(lista.identificador));
      const etapa = etapas[0];
      return {
        lista, id: `guia-lista-${lista.identificador}`, referencias: etapas.map(({ titulo }) => titulo),
        introducao: lista.identificador.startsWith('moedas') && (
          <p className="nota-do-checklist">Marque as moedas da fase depois de concluí-la.</p>
        ),
        rodape: etapa && <div className="vinculos-guia-publicado"><a href={caminhoDoCapitulo(etapa.identificador)}>Voltar ao capítulo</a></div>,
      };
    }),
  })).filter(({ grupos }) => grupos.length > 0);
}
function ImagemInstrutiva({ arquivo, descricao }: { arquivo: string; descricao: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const src = `${import.meta.env.BASE_URL}guias/cuphead/${arquivo}`;
  return <figure className="imagem-do-passo captura-do-passo">
    <button type="button" className="ampliar-captura-do-passo" aria-haspopup="dialog"
      aria-label={`Ampliar imagem. ${descricao}`} onClick={() => ref.current?.showModal()}>
      <img src={src} alt={descricao} loading="lazy" /><span><Icone nome="ampliar" /> Ampliar esquema</span>
    </button>
    <figcaption>{descricao} Ilustração Casa da Platina.</figcaption>
    <dialog ref={ref} className="confirmacao captura-ampliada-do-passo" aria-labelledby={id}>
      <h2 id={id}>Esquema de apoio</h2><img src={src} alt={descricao} />
      <form method="dialog"><button className="botao botao-secundario">Fechar imagem</button></form>
    </dialog>
  </figure>;
}
export function GuiaDoCuphead({ destino, origem, plataforma, aoEscolher, avisoDaEscolha, controle, desbloqueios, icones,
  dados, guia, ocultas }: {
  destino?: DestinoDoJogo; origem?: OrigemDaFicha; plataforma: PlataformaDoCuphead;
  aoEscolher: (plataforma: PlataformaDoCuphead) => void; avisoDaEscolha: boolean;
  controle: ControleDoProgresso; desbloqueios: ReadonlySet<string>; icones: ReadonlyMap<string, string>;
  dados: DadosDoCuphead; guia: Guia; ocultas: ReadonlySet<string>;
}) {
  const { estado, salvar, gravando, aviso, recarregar } = controle;
  const { capitulos, preparacao, descricoesDasImagens, fontes, videos } = dados;
  const progresso = estado.estado === 'pronto' ? estado.progresso : undefined;
  const consulta = progresso && criarConsultaDeSpoilers(guia.etapas, progresso);
  const alvo = destino?.secao === 'guia' ? destino.alvo : undefined;
  const parte = destino?.secao === 'checklists' ? 'checklist' : destino?.secao === 'roteiro' ? 'roteiro'
    : destino?.secao === 'guia' ? destino.parte : undefined;
  const secao = secoes.find((s) => s.parte === parte) ?? secoes[0];
  const etapaPedida = alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length)
    : destino?.secao === 'roteiro' ? destino.etapa : undefined;
  const capitulo = capitulos.find(({ id }) => id === (etapaPedida ?? progresso?.etapa_atual)) ?? capitulos[0];
  const etapa = guia.etapas.find(({ identificador }) => identificador === capitulo.id)!;
  const idDoCapitulo = `guia-etapa-${capitulo.id}`;
  const foco = alvo ?? (secao.parte === 'roteiro' ? idDoCapitulo : parte ? idDaSecao(secao.parte) : tituloDoGuia);
  const marcadas = new Set([...progresso?.conquistas_concluidas ?? [], ...desbloqueios]);
  useEffect(() => {
    if (document.activeElement?.closest('.plataformas-guia-publicado')) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecao(secao.parte));
  }, [foco, secao.parte, plataforma]);
  const caminho = (parte: ParteDoGuia, alvo?: string) => caminhoDaFicha(jogoDoCuphead, { secao: 'guia', parte, alvo }, origem);
  const lista = (id: string) => guia.listas.find(({ identificador }) => identificador === id)!;
  function links(ids: string[]) {
    return ids.length > 0 && <ul className="vinculos-guia-publicado" aria-label="Checklists relacionados">
      {ids.map((id) => <li key={id}><a href={caminho('checklist', `guia-lista-${id}`)}>{lista(id).titulo}</a></li>)}
    </ul>;
  }
  const iconeDaMeta = (meta: Conquista) => <IconeDaConquista arquivo={icones.get(meta.identificador) ?? null} idAplicativo={idSteamDoCuphead} />;
  const indice = capitulos.indexOf(capitulo);
  const listasDoCapitulo = guia.listas.filter(({ identificador }) => etapa.listas.includes(identificador));
  return <EstruturaDoGuia idTitulo={tituloDoGuia}
    plataformas={<SeletorDePlataformaDoGuia nome="plataforma-guia-cuphead" opcoes={opcoes} selecionada={plataforma} aoEscolher={aoEscolher} />}
    progresso={progresso && <ProgressoDaPlatinaNoGuia key={plataforma}
      conquistas={guia.conquistas} concluidas={marcadas} idDaPlatina={idDaPlatinaDoCuphead} />}
    indice={<IndiceDoGuia idTitulo="indice-guia-cuphead" entradas={secoes.map((s) => ({ titulo: s.titulo,
      destino: caminho(s.parte), alvo: idDaSecao(s.parte), ativa: s === secao }))} />}>
    {avisoDaEscolha && <p role="alert">Não foi possível guardar a plataforma escolhida.</p>}
    {estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert"><p>{estado.mensagem}</p>
      <button className="botao botao-secundario" onClick={recarregar}>Tentar novamente</button></div>}
    {aviso?.origem === 'roteiro' && <p role="alert">{aviso.mensagem}</p>}
    <SecaoDaEstruturaDoGuia id={idDaSecao(secao.parte)} titulo={secao.titulo} icone={secao.icone}
      apresentacao={secao.parte === 'checklist' ? 'checklist' : undefined}>
      {secao.parte === 'preparacao' && <>
        <AvisoDoGuia titulo="O roteiro contém spoilers">{preparacao.aviso}</AvisoDoGuia>
        <ul className="avisos-de-preparacao">
          <li><h4>Seu objetivo e sua edição</h4>
            <p>{edicoesDoCuphead[plataforma]}. {preparacao.metas[plataforma]}</p>
            <p>{preparacao.localizacao}</p>
          </li>
          {preparacao.orientacoes.map(({ titulo, paragrafos }) => <li key={titulo}>
            <h4>{titulo}</h4>{paragrafos.map((texto) => <p key={texto}>{texto}</p>)}
          </li>)}
        </ul>
        <a className="botao botao-secundario abrir-roteiro-da-preparacao" href={caminho('roteiro', 'guia-etapa-fundamentos')}>Começar pelo tutorial <Icone nome="avancar" /></a>
        {progresso?.etapa_atual && <a className="ligacao-inicio" href={caminho('roteiro', `guia-etapa-${progresso.etapa_atual}`)}>Retomar etapa salva</a>}
      </>}
      {secao.parte === 'roteiro' && <>
        <p>{dados.introducaoDoRoteiro}</p>
        <form className="navegacao-capitulos" aria-label="Capítulos do roteiro" onSubmit={(e) => {
          e.preventDefault(); const id = new FormData(e.currentTarget).get('capitulo');
          const hash = caminho('roteiro', `guia-etapa-${id}`);
          if (hash === window.location.hash) focarNoGuia(`guia-etapa-${id}`); else window.location.hash = hash;
        }}>
          <label className="campo">Escolher capítulo<select key={capitulo.id} name="capitulo" defaultValue={capitulo.id}>
            {capitulos.map(({ id, titulo }) => <option value={id} key={id}>{titulo}</option>)}
          </select></label><button className="botao botao-secundario">Abrir capítulo</button>
        </form>
        <article className="leitura-do-capitulo" key={capitulo.id} aria-labelledby={idDoCapitulo}>
          <header className="topo-do-capitulo"><h4 id={idDoCapitulo} tabIndex={-1}>{capitulo.titulo}</h4>
            {progresso && (progresso.etapa_atual === capitulo.id ? <p className="etapa-atual">Etapa salva</p>
              : <button type="button" className="botao botao-secundario" disabled={gravando} onClick={async () => {
                if (await salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro')) focarNoGuia(idDoCapitulo);
              }}>Salvar como etapa atual</button>)}
          </header><p>{capitulo.local}</p>
          <AvisoDoGuia titulo="Antes de avançar">{capitulo.alerta}</AvisoDoGuia>
          <ol className="passos-do-capitulo">{capitulo.passos.map((p) => {
            const video = videos[p.titulo] ?? p.video;
            return <PassoDoGuia key={p.titulo} titulo={p.titulo} onde={p.onde} antes={p.antes} como={p.como} conferir={p.conferir}
              midia={p.imagem && <ImagemInstrutiva arquivo={p.imagem} descricao={descricoesDasImagens[p.imagem]} />}
              video={video && <VideoDoPasso {...video} resumo="O vídeo pode antecipar áreas posteriores se continuar depois do trecho." />} />;
          })}</ol>
          <p><ConsultaExterna endereco={fontes.roteiro}>Consultar demonstrações e estratégias por fase · Neoseeker</ConsultaExterna></p>
          <GrupoRecolhivelDoCapitulo key={etapa.identificador} classe="conquistas-do-capitulo"
            titulo={plataforma === 'playstation' ? 'Troféus deste capítulo' : 'Conquistas deste capítulo'} quantidade={etapa.conquistas.length}>
            <ul className="cartoes-das-metas" aria-label="Objetivos deste capítulo">
              {guia.conquistas.filter(({ identificador }) => etapa.conquistas.includes(identificador)).map((meta) => <li key={meta.identificador}>
                <CartaoDeConquistaDoPasso href={caminho(meta.dlc ? 'expansoes' : 'jogo-base', `guia-conquista-${meta.identificador}`)}
                  titulo={meta.titulo} descricao={meta.texto} concluida={marcadas.has(meta.identificador)} icone={iconeDaMeta(meta)} />
              </li>)}
            </ul>
          </GrupoRecolhivelDoCapitulo>
          <ColecionaveisDoCapitulo listas={listasDoCapitulo.filter(({ identificador }) => identificador.startsWith('moedas'))}
            destino={(l, item) => caminho('checklist', item ? `guia-item-${item.identificador}` : `guia-lista-${l.identificador}`)} />
          {links(etapa.listas.filter((id) => !id.startsWith('moedas')))}
          <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
            {[capitulos[indice - 1], capitulos[indice + 1]].map((vizinho, lado) => vizinho &&
              <a key={vizinho.id} className={lado ? 'capitulo-seguinte' : 'capitulo-anterior'} href={caminho('roteiro', `guia-etapa-${vizinho.id}`)}>
                <span><small>{lado ? 'Próximo capítulo' : 'Capítulo anterior'}</small><strong>{vizinho.titulo}</strong></span><Icone nome="avancar" />
              </a>)}
          </nav>
        </article>
      </>}
      {(secao.parte === 'jogo-base' || secao.parte === 'expansoes') && <ObjetivosDoGuia key={`${plataforma}-${secao.parte}`}
        objetivos={guia.conquistas.filter(({ dlc }) => secao.parte === 'jogo-base' ? !dlc : Boolean(dlc))}
        rotulo={plataforma === 'playstation' ? 'troféus' : 'conquistas'} concluidas={marcadas} sincronizadas={desbloqueios}
        alvo={alvo} icone={iconeDaMeta} controles={progresso && <SeletorDeSpoilers modo={progresso.modo_spoilers} gravando={gravando}
          aoAlterar={(modo) => void salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        descricao={(meta) => {
          if (!ocultas.has(meta.identificador) || marcadas.has(meta.identificador)
            || alvo === `guia-conquista-${meta.identificador}`) return meta.texto;
          const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(meta.identificador));
          return etapa ? consulta?.({ revelar_na_etapa: etapa.identificador, texto: meta.texto }) ?? null : null;
        }} detalhes={(meta) => {
          const etapa = guia.etapas.find(({ conquistas }) => conquistas.includes(meta.identificador));
          return <>{etapa && <a href={caminho('roteiro', `guia-etapa-${etapa.identificador}`)}>Ver no roteiro</a>}{links(meta.listas)}</>;
        }} />}
      {secao.parte === 'checklist' && <ChecklistDoGuia key={plataforma}
        grupos={gruposDoChecklist(guia, (id) => caminho('roteiro', `guia-etapa-${id}`))}
        idDoItem={(id) => `guia-item-${id}`} controles={{
          itens: new Set(progresso?.itens_concluidos), gravando: !progresso || gravando,
          aoSalvar: (alteracao) => salvar(alteracao, 'roteiro'),
        }} />}
      {secao.parte === 'fontes' && <>
        <p>{dados.notasDasFontes[0]}</p>
        <ul>{Object.entries(fontes).map(([nome, endereco]) => <li key={nome}><ConsultaExterna endereco={endereco}>{nome}</ConsultaExterna></li>)}</ul>
        {dados.notasDasFontes.slice(1).map((texto) => <p key={texto}>{texto}</p>)}
      </>}
    </SecaoDaEstruturaDoGuia>
    <footer className="rodape-guia-publicado">
      {plataforma === 'steam' && <SituacaoDaPlatinaSteam idAplicativo={idSteamDoCuphead} />}
      <a className="ligacao-inicio" href={caminho('checklist')} onClick={(e) => focarAoReabrirGuia(e, idDaSecao('checklist'))}>Abrir checklist</a>
    </footer>
  </EstruturaDoGuia>;
}
