import { useEffect, useRef } from 'react';
import { ChecklistDoGuia } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { caminhoDaFichaOficial, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  AvisoDoGuia, ColecionaveisDoCapitulo, EstruturaDoGuia, focarAoReabrirGuia, focarNoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia,
  ObjetivosDoGuia, PassoDoGuia, ProgressoDaPlatinaNoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import type { ConquistaDaFicha, DadosDaFichaOficial, EdicaoDaFicha } from './formato-do-guia-oficial';
import type { ParteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import type { MapaPublicado, PontoPublicado } from './mapa-online';
import type { Conquista, ListaDeVerificacao } from './pacotes';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';

type Secao = { parte: ParteDoGuia; expansao?: string; titulo: string; icone: 'informacao' | 'lista' | 'trofeu' };
const preparo: Secao = { parte: 'preparacao', titulo: 'Antes de começar', icone: 'informacao' };
const idDaSecao = ({ parte, expansao }: Secao) => expansao ? `oficial-expansao-${expansao}` : `oficial-${parte}`;

function FotoDoPasso({ imagem, descricao }: { imagem: string; descricao: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  return <figure className="imagem-do-passo captura-do-passo">
    <button type="button" className="ampliar-captura-do-passo" aria-haspopup="dialog" aria-label={`Ampliar imagem. ${descricao}`}
      onClick={() => dialogo.current?.showModal()}>
      <img src={imagem} alt="" loading="lazy" /><span><Icone nome="ampliar" /> Ampliar imagem</span>
    </button>
    <figcaption>{descricao}</figcaption>
    <dialog className="confirmacao captura-ampliada-do-passo" aria-label={descricao} ref={dialogo}>
      <img src={imagem} alt={descricao} /><form method="dialog"><button className="botao botao-secundario">Fechar imagem</button></form>
    </dialog>
  </figure>;
}

export function GuiaOficial({ id, dados, edicao, escolher, progresso, destino, origem, conquistas, listas, marcadas, sincronizadas,
  mostrarContagem, mapa }: {
  id: string; dados: DadosDaFichaOficial; edicao: EdicaoDaFicha; escolher: (id: string) => void;
  progresso: ControleDoProgresso; destino?: DestinoDoJogo; origem?: OrigemDaFicha;
  conquistas: ConquistaDaFicha[]; listas: DadosDaFichaOficial['listas']; marcadas: ReadonlySet<string>;
  sincronizadas?: ReadonlySet<string>; mostrarContagem: boolean;
  mapa?: MapaPublicado;
}) {
  const { capitulos } = dados;
  const avancado = progresso.estado.estado === 'pronto' ? progresso.estado.progresso : undefined;
  const caminho = (parte: ParteDoGuia, alvo?: string, expansao?: string) =>
    caminhoDaFichaOficial(id, { secao: 'guia', parte, alvo, expansao }, origem);
  const expandidas = new Map(dados.expansoes.map(({ id, titulo }) => [id, titulo]));
  const secoes: Secao[] = [preparo, { parte: 'roteiro', titulo: 'Roteiro', icone: 'lista' },
    { parte: 'jogo-base', titulo: 'Jogo base', icone: 'trofeu' }];
  for (const [id, titulo] of expandidas) {
    if (conquistas.some((meta) => meta.expansao === id)) secoes.push({ parte: 'expansoes', expansao: id, titulo, icone: 'trofeu' });
  }
  if (listas.length) secoes.push({ parte: 'checklist', titulo: 'Checklist', icone: 'lista' });
  const { parte, alvo, expansao } = destino?.secao === 'guia' ? destino
    : { parte: destino?.secao === 'roteiro' ? 'roteiro' : destino?.secao === 'checklists' ? 'checklist' : undefined,
      alvo: destino?.secao === 'roteiro' && destino.etapa ? `guia-etapa-${destino.etapa}` : undefined, expansao: undefined };
  const secao = secoes.find((item) => item.parte === parte && item.expansao === expansao) ?? preparo;
  const solicitada = alvo?.startsWith('guia-etapa-') ? alvo.slice('guia-etapa-'.length) : undefined;
  const capitulo = capitulos.find((item) => item.id === (solicitada ?? avancado?.etapa_atual)) ?? capitulos[0];
  const posicao = capitulos.indexOf(capitulo);
  const idDoCapitulo = `guia-etapa-${capitulo.id}`;
  const foco = alvo ?? (secao.parte === 'roteiro' && destino?.secao === 'roteiro' ? idDoCapitulo : idDaSecao(secao));
  const idDaSecaoAtual = idDaSecao(secao);
  useEffect(() => {
    if (document.activeElement?.closest('.plataformas-guia-publicado')) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecaoAtual);
  }, [foco, idDaSecaoAtual]);

  const porMeta = new Map(conquistas.map((meta) => [meta.id, meta]));
  const objetivos: Conquista[] = conquistas.map((meta) => ({
    identificador: meta.id, titulo: meta.titulo, texto: meta.descricao, dlc: expandidas.get(meta.expansao ?? '') ?? null,
    listas: meta.listas ?? [], spoiler: meta.oculta ? { revelar_na_etapa: meta.capitulo, texto: meta.descricao } : null,
  }));
  const verificacoes: ListaDeVerificacao[] = listas.map(({ id, titulo, itens }) => ({
    identificador: id, titulo, dlc: null, itens: itens.map((item) => ({ identificador: item.id, texto: item.texto, spoiler: null })),
  }));
  const listasDoCapitulo = verificacoes.filter((lista) => capitulo.listas?.includes(lista.identificador));
  const coletas = new Set(listas.filter((lista) => lista.colecionaveis).map((lista) => lista.id));
  const metasDoCapitulo = conquistas.filter((meta) => meta.capitulo === capitulo.id);
  const rotulo = edicao.plataforma === 'playstation' ? 'troféus' : 'conquistas';
  const icone = (meta: ConquistaDaFicha) => <IconeDaConquista publica arquivo={meta.icone ?? null} pendente={!marcadas.has(meta.id)} />;
  const pontos = mapa?.regioes.flatMap(({ marcadores }) => marcadores) ?? [];
  function linksDoMapa(inclui: (ponto: PontoPublicado) => boolean) {
    const vinculados = pontos.filter(inclui);
    return vinculados.length > 0 && <ul className="vinculos-guia-publicado" aria-label="Locais no mapa">
      {vinculados.map((ponto) => <li key={ponto.identificador}>
        <a href={caminhoDaFichaOficial(id, { secao: 'mapa', marcador: ponto.identificador }, origem)}>
          Ver no mapa · {ponto.titulo}
        </a>
      </li>)}
    </ul>;
  }
  function links(ids: string[]) {
    const vinculadas = verificacoes.filter((lista) => ids.includes(lista.identificador));
    return vinculadas.length > 0 && <ul className="vinculos-guia-publicado" aria-label="Checklists relacionados">
      {vinculadas.map((lista) => <li key={lista.identificador}>
        <a href={caminho('checklist', `guia-lista-${lista.identificador}`)}>{lista.titulo}</a>
      </li>)}
    </ul>;
  }

  return <EstruturaDoGuia idTitulo="titulo-guia-oficial"
    plataformas={<SeletorDePlataformaDoGuia nome="edicao-guia-oficial" selecionada={edicao.id} aoEscolher={escolher}
      opcoes={dados.edicoes.map(({ id, rotulo, plataforma }) => ({ valor: id, rotulo, simbolo: plataforma }))} />}
    progresso={avancado && mostrarContagem && objetivos.some(({ dlc }) => dlc === null) && <ProgressoDaPlatinaNoGuia
      conquistas={objetivos} concluidas={marcadas} idDaPlatina={edicao.platina ?? ''} />}
    indice={<IndiceDoGuia idTitulo="indice-guia-oficial" entradas={secoes.map((item) => ({
      titulo: item.titulo, destino: caminho(item.parte, undefined, item.expansao), alvo: idDaSecao(item), ativa: item === secao,
    }))} />}>
    {progresso.estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {progresso.estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
      <p>{progresso.estado.mensagem}</p><button className="botao botao-secundario" type="button" onClick={progresso.recarregar}>Tentar novamente</button>
    </div>}
    {progresso.aviso && <p role="alert">{progresso.aviso.mensagem}</p>}
    <SecaoDaEstruturaDoGuia id={idDaSecao(secao)} titulo={secao.titulo} icone={secao.icone}
      apresentacao={secao.parte === 'checklist' ? 'checklist' : undefined}>
      {secao.parte === 'preparacao' && <>
        <AvisoDoGuia titulo="O roteiro contém spoilers">{dados.preparacao.aviso}</AvisoDoGuia>
        <ul className="avisos-de-preparacao">{dados.preparacao.blocos.map(({ titulo, paragrafos }) => <li key={titulo}>
          <h4>{titulo}</h4>{paragrafos.map((texto) => <p key={texto}>{texto}</p>)}
        </li>)}</ul>
        <a className="botao botao-secundario abrir-roteiro-da-preparacao" href={caminho('roteiro')}>Abrir roteiro <Icone nome="avancar" /></a>
        {avancado?.etapa_atual && <a className="ligacao-inicio" href={caminho('roteiro', `guia-etapa-${avancado.etapa_atual}`)}>Retomar etapa salva</a>}
      </>}
      {secao.parte === 'roteiro' && <>
        <form className="navegacao-capitulos" onSubmit={(evento) => {
          evento.preventDefault();
          const etapa = `guia-etapa-${new FormData(evento.currentTarget).get('capitulo')}`;
          const hash = caminho('roteiro', etapa);
          if (hash === window.location.hash) focarNoGuia(etapa);
          else window.location.hash = hash;
        }}>
          <label className="campo">Escolher capítulo<select key={capitulo.id} name="capitulo" defaultValue={capitulo.id}>
            {capitulos.map(({ id, titulo, expansao }) => <option key={id} value={id}>
              {expansao ? `${expandidas.get(expansao)} · ${titulo}` : titulo}
            </option>)}
          </select></label>
          <button className="botao botao-secundario" type="submit">Abrir capítulo</button>
        </form>
        <article className="leitura-do-capitulo" aria-labelledby={idDoCapitulo} key={capitulo.id}>
          <header className="topo-do-capitulo"><h4 id={idDoCapitulo} tabIndex={-1}>{capitulo.titulo}</h4>
            {avancado && (avancado.etapa_atual === capitulo.id ? <p className="etapa-atual">Etapa salva</p>
              : <button className="botao botao-secundario" type="button" disabled={progresso.gravando} onClick={async () => {
                if (await progresso.salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro')) focarNoGuia(idDoCapitulo);
              }}>Salvar como etapa atual</button>)}
          </header>
          <p>{capitulo.local}</p>
          {capitulo.aviso && <AvisoDoGuia titulo="Antes de avançar">{capitulo.aviso}</AvisoDoGuia>}
          <ol className="passos-do-capitulo">{capitulo.passos.map(({ titulo, onde, aviso, instrucoes, conferir, foto, video }, i) => (
            <PassoDoGuia key={i} titulo={titulo} onde={onde} antes={aviso} como={instrucoes.join('\n')} conferir={conferir}
              midia={foto && <FotoDoPasso {...foto} />} video={video && <VideoDoPasso publica {...video} />} />
          ))}</ol>
          {metasDoCapitulo.length > 0 && <GrupoRecolhivelDoCapitulo titulo={`${edicao.plataforma === 'playstation' ? 'Troféus' : 'Conquistas'} deste capítulo`}
            quantidade={metasDoCapitulo.length} classe="conquistas-do-capitulo">
            <ul className="cartoes-das-metas">{metasDoCapitulo.map((meta) => <li key={meta.id}>
              <CartaoDeConquistaDoPasso href={caminho(meta.expansao ? 'expansoes' : 'jogo-base', `guia-conquista-${meta.id}`, meta.expansao)}
                titulo={meta.titulo} descricao={meta.descricao} icone={icone(meta)} concluida={marcadas.has(meta.id)} />
            </li>)}</ul>
          </GrupoRecolhivelDoCapitulo>}
          <ColecionaveisDoCapitulo listas={listasDoCapitulo.filter((lista) => coletas.has(lista.identificador))}
            destino={(lista, item) => caminho('checklist', item ? `guia-item-${item.identificador}` : `guia-lista-${lista.identificador}`)} />
          {linksDoMapa((ponto) => ponto.capitulo === capitulo.id)}
          {links(listasDoCapitulo.map(({ identificador }) => identificador).filter((id) => !coletas.has(id)))}
          <nav className="continuar-capitulo" aria-label="Continuar o roteiro">
            {[capitulos[posicao - 1], capitulos[posicao + 1]].map((vizinho, lado) => vizinho && (
              <a key={vizinho.id} className={lado ? 'capitulo-seguinte' : 'capitulo-anterior'} href={caminho('roteiro', `guia-etapa-${vizinho.id}`)}>
                <span><small>{lado ? 'Próximo capítulo' : 'Capítulo anterior'}</small><strong>{vizinho.titulo}</strong></span><Icone nome="avancar" />
              </a>
            ))}
          </nav>
        </article>
      </>}
      {(secao.parte === 'jogo-base' || secao.parte === 'expansoes') && <ObjetivosDoGuia key={idDaSecao(secao)}
        objetivos={objetivos.filter((meta) => secao.expansao ? porMeta.get(meta.identificador)?.expansao === secao.expansao : meta.dlc === null)}
        rotulo={rotulo} concluidas={marcadas} sincronizadas={sincronizadas ?? new Set()} alvo={alvo} icone={(meta) => icone(porMeta.get(meta.identificador)!)}
        controles={avancado && <SeletorDeSpoilers modo={avancado.modo_spoilers} gravando={progresso.gravando}
          aoAlterar={(modo) => void progresso.salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        descricao={(meta) => !meta.spoiler || marcadas.has(meta.identificador) || alvo === `guia-conquista-${meta.identificador}`
          || avancado?.modo_spoilers === 'completo'
          || (avancado?.modo_spoilers === 'baseado_no_progresso' && capitulos.findIndex(({ id }) => id === avancado.etapa_atual)
            >= capitulos.findIndex(({ id }) => id === meta.spoiler?.revelar_na_etapa)) ? meta.texto : null}
        detalhes={(meta) => <><a href={caminho('roteiro', `guia-etapa-${porMeta.get(meta.identificador)?.capitulo}`)}>Ver no roteiro</a>
          {links(meta.listas)}{linksDoMapa((ponto) => ponto.conquistas.includes(meta.identificador))}</>} />}
      {secao.parte === 'checklist' && <ChecklistDoGuia key={edicao.id}
        grupos={verificacoes.map((lista) => ({
          lista, id: `guia-lista-${lista.identificador}`,
          referencias: capitulos.filter((entrada) => entrada.listas?.includes(lista.identificador)).map(({ titulo, local }) => `${titulo} ${local}`),
        }))}
        renderizarComplementoDoItem={(item) => linksDoMapa((ponto) => ponto.itens.includes(item.identificador))}
        idDoItem={(id) => `guia-item-${id}`} controles={{
          itens: new Set(avancado?.itens_concluidos), gravando: !avancado || progresso.gravando,
          aoSalvar: (alteracao) => progresso.salvar(alteracao, 'roteiro'),
        }} />}
    </SecaoDaEstruturaDoGuia>
    {listas.length > 0 && <footer className="rodape-guia-publicado">
      <a className="ligacao-inicio" href={caminho('checklist')}
        onClick={(evento) => focarAoReabrirGuia(evento, 'oficial-checklist')}>Abrir checklist</a>
    </footer>}
  </EstruturaDoGuia>;
}
