import { useEffect, useRef, type ReactNode } from 'react';
import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import { ChecklistDoGuia } from './checklist-do-guia';
import { CartaoDeConquistaDoPasso, IconeDaConquista } from './conquistas-steam';
import { alvoDoPassoDoGuiaOficial, caminhoDaFichaOficial, type DestinoDoJogo, type OrigemDaFicha } from './destinos-do-inicio';
import {
  PreparacaoDoGuia, AvisoDoGuia, CapituloDoRoteiro, ColecionaveisDoCapitulo, ContinuarRoteiro, EstruturaDoGuia,
  focarAoReabrirGuia, focarNoGuia, focoEmSeletorDoGuia, FontesDoGuia, GrupoRecolhivelDoCapitulo, IndiceDoGuia, NavegacaoDosCapitulos,
  ObjetivosDoGuia, PassoDoGuia, SecaoDaEstruturaDoGuia, SeletorDePlataformaDoGuia, VideoDoPasso,
} from './estrutura-do-guia';
import { lerFichaOficial, type ConquistaDaFicha, type DadosDaFichaOficial, type EdicaoDaFicha } from './formato-do-guia-oficial';
import { tituloDasFontesDoGuia, type ParteDoGuia } from './guia-publicado';
import { IconeDoLocalNoMapa } from './icone-do-local-no-mapa';
import { Icone } from './inicio';
import { passosDoPontoOficial, type MapaPublicado, type PontoPublicado } from './mapa-online';
import { midiaDoMapaOficial } from './mapas-oficiais-incluidos';
import type { Conquista, ListaDeVerificacao } from './pacotes';
import { idDoGuiaDeAShortHike } from './progresso-do-guia-oficial';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import type { ControleDoProgresso } from './usar-progresso-do-jogo';

type Secao = { parte: ParteDoGuia; expansao?: string; titulo: string; icone: 'informacao' | 'lista' | 'trofeu' | 'livro' };
const preparo: Secao = { parte: 'preparacao', titulo: 'Antes de começar', icone: 'informacao' };
const idDaSecao = ({ parte, expansao }: Secao) => expansao ? `oficial-expansao-${expansao}` : `oficial-${parte}`;
const fontesIncluidasDeAShortHike = new Map(
  lerFichaOficial(shortHikeIncluido)?.fontes?.map((fonte) => [fonte.endereco, fonte] as const),
);

const passosDeAShortHike = new Map<string, readonly string[]>([
  ['feather-finder', ['Procure penas nas trilhas baixas', 'Passe pelo lago e complete a reserva']],
  ['hawk-peak', ['Siga os marcadores vermelhos e recupere as penas', 'Chegue ao ponto mais alto e atenda o celular']],
  ['feathers-forever', ['Complete as penas douradas e prateadas']],
  ['the-fish-are-biting-today', ['Venda um peixe de cada espécie ao capitão']],
  ['remember-this-day-forever', ['Mantenha um rali de 30 no Beachstickball']],
  ['not-a-scratch', ['Alugue o barco e faça o primeiro percurso', 'Cruze as boias em menos de 45 segundos']],
  ['parkour-master', ['Vença os três percursos de parkour']],
  ['photo-friends', ['Empreste seis penas à raposa e pose para a foto']],
  ['crispy', ['Coma uma torrada no horário de atendimento']],
  ['the-end', ['Volte ao chalé e tire uma soneca']],
]);

const coletasDeAShortHike = new Map([
  ['green-thumb', {
    titulo: 'Regue os 27 brotos',
    onde: 'Lagoa acima de Meteor Lake e pontos do checklist Brotos',
    antes: 'O balde cheio impede escalar e bater as asas. Ao regar perto de paredes altas, leve água de cima para baixo.',
    como: 'Equipe o balde perto da lagoa e entre na água para enchê-lo.\nPare perto de cada broto da lista e use o balde. Volte à água a cada uso.',
    conferir: 'Cada broto regado vira uma flor elástica. Confira Green Thumb depois do 27º.',
  }],
  ['only-you-can-prevent-campfires', {
    titulo: 'Apague quatro fogueiras',
    onde: 'Lagoa acima de Meteor Lake e pontos do checklist Fogueiras',
    antes: 'Deixe a fogueira do abrigo nevado para quando estiver pronto para sair. Use o calor para recuperar suas penas primeiro.',
    como: 'Encha o balde na lagoa acima de Meteor Lake.\nDespeje a água sobre cada fogueira do checklist e reabasteça o balde após cada uso.',
    conferir: 'Cada fogueira perde a chama. Confira o desbloqueio depois da quarta.',
  }],
]);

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

function PreparacaoOficial({ id, dados, edicao, conquistas, temChecklist, roteiro, retomada, editorial }: {
  id: string; dados: DadosDaFichaOficial; edicao?: EdicaoDaFicha; conquistas: readonly Conquista[];
  temChecklist: boolean; roteiro?: string; retomada?: string; editorial?: boolean;
}) {
  const { preparacao, capitulos } = dados;
  const shortHike = !editorial && id === idDoGuiaDeAShortHike;
  const plano = preparacao.plano ?? (shortHike ? shortHikeIncluido.ficha.preparacao.plano
    : capitulos.slice(0, 3).map(({ titulo, local }) => ({ titulo, paragrafos: [local] })));
  const blocos = preparacao.blocos.map((bloco) => shortHike && !preparacao.plano && bloco.titulo === 'Como acompanhar'
    ? { ...bloco, grupo: 'acompanhamento' as const, paragrafos: bloco.paragrafos.slice(1) }
    : bloco);

  return <PreparacaoDoGuia aviso={preparacao.aviso} plataforma={edicao?.plataforma} conquistas={conquistas}
    idDaPlatina={edicao?.platina} decisoes={blocos.filter(({ grupo }) => !grupo)} plano={plano} editorial={editorial}
    acompanhamento={blocos.filter(({ grupo, paragrafos }) => grupo === 'acompanhamento' && paragrafos.length > 0)}
    steamIntegrada={Boolean(edicao?.steam)} temChecklist={temChecklist} roteiro={roteiro} retomada={retomada} />;
}

function FontesDoGuiaOficial({ id, dados, editorial }: { id: string; dados: DadosDaFichaOficial; editorial?: boolean }) {
  const shortHike = !editorial && id === idDoGuiaDeAShortHike ? shortHikeIncluido.ficha : undefined;
  const referencias = dados.fontes?.map((fonte) => {
    const incluida = shortHike && fontesIncluidasDeAShortHike.get(fonte.endereco);
    return { ...incluida, ...fonte };
  });
  return <FontesDoGuia publica referencias={referencias}
    validacao={dados.validacao ?? shortHike?.validacao}
    creditos={dados.creditosDeMidia ?? shortHike?.creditosDeMidia} />;
}

export function GuiaOficial({ id, dados, edicao, escolher, progresso, destino, origem, conquistas, listas, marcadas, sincronizadas,
  mostrarContagem, integracao, mapa, editorial }: {
  id: string; dados: DadosDaFichaOficial; edicao?: EdicaoDaFicha; escolher: (id: string) => void;
  editorial?: boolean;
  progresso: ControleDoProgresso; destino?: DestinoDoJogo; origem?: OrigemDaFicha;
  conquistas: ConquistaDaFicha[]; listas: DadosDaFichaOficial['listas']; marcadas: ReadonlySet<string>;
  sincronizadas?: ReadonlySet<string>; mostrarContagem: boolean; integracao?: ReactNode;
  mapa?: MapaPublicado;
}) {
  const { capitulos } = dados;
  const avancado = progresso.estado.estado === 'pronto' ? progresso.estado.progresso : undefined;
  const caminho = (parte: ParteDoGuia, alvo?: string, expansao?: string) =>
    caminhoDaFichaOficial(id, { secao: 'guia', parte, alvo, expansao }, origem);
  const caminhoDoCapitulo = (capitulo: string) => caminho('roteiro', `guia-etapa-${capitulo}`);
  const etapaSalva = avancado?.etapa_atual;
  const expandidas = new Map(dados.expansoes.map(({ id, titulo }) => [id, titulo]));
  const secoes: Secao[] = [preparo, { parte: 'roteiro', titulo: 'Roteiro', icone: 'lista' },
    { parte: 'jogo-base', titulo: 'Jogo base', icone: 'trofeu' }];
  for (const [id, titulo] of expandidas) {
    if (conquistas.some((meta) => meta.expansao === id)) secoes.push({ parte: 'expansoes', expansao: id, titulo, icone: 'trofeu' });
  }
  if (listas.length) secoes.push({ parte: 'checklist', titulo: 'Checklist', icone: 'lista' });
  secoes.push({ parte: 'fontes', titulo: tituloDasFontesDoGuia, icone: 'livro' });
  const { parte, alvo, expansao } = destino?.secao === 'guia' ? destino
    : { parte: destino?.secao === 'roteiro' ? 'roteiro' : destino?.secao === 'checklists' ? 'checklist' : undefined,
      alvo: destino?.secao === 'roteiro' && destino.etapa ? `guia-etapa-${destino.etapa}` : undefined, expansao: undefined };
  const secao = secoes.find((item) => item.parte === parte && item.expansao === expansao) ?? preparo;
  const capituloSolicitado = alvo?.startsWith('guia-etapa-') ? capitulos.find(({ id }) => alvo === `guia-etapa-${id}`)
    ?? capitulos.find(({ id, passos }) => passos.some((passo) => passo.id && alvo === alvoDoPassoDoGuiaOficial(id, passo.id))) : undefined;
  const capitulo = capituloSolicitado ?? capitulos.find(({ id }) => id === avancado?.etapa_atual) ?? capitulos[0];
  const posicao = capitulos.indexOf(capitulo);
  const idDoCapitulo = capitulo && `guia-etapa-${capitulo.id}`;
  const foco = alvo ?? (secao.parte === 'roteiro' && destino?.secao === 'roteiro' && capitulo ? idDoCapitulo : idDaSecao(secao));
  const idDaSecaoAtual = idDaSecao(secao);
  useEffect(() => {
    if (focoEmSeletorDoGuia()) return;
    focarNoGuia(document.getElementById(foco) ? foco : idDaSecaoAtual);
  }, [foco, idDaSecaoAtual]);

  const porMeta = new Map(conquistas.map((meta) => [meta.id, meta]));
  const objetivos = conquistas.map((meta): Conquista & Pick<ConquistaDaFicha, 'gamerscore' | 'grau'> => ({
    identificador: meta.id, titulo: meta.titulo, texto: meta.descricao, dlc: expandidas.get(meta.expansao ?? '') ?? null,
    listas: meta.listas ?? [], spoiler: meta.oculta ? { revelar_na_etapa: meta.capitulo, texto: meta.descricao } : null,
    gamerscore: edicao?.plataforma === 'xbox' ? meta.gamerscore : undefined,
    grau: edicao?.plataforma === 'playstation' ? meta.grau : undefined,
  }));
  const verificacoes: ListaDeVerificacao[] = listas.map(({ id, titulo, itens }) => ({
    identificador: id, titulo, dlc: null, itens: itens.map((item) => ({ identificador: item.id, texto: item.texto, spoiler: null })),
  }));
  const listasDoCapitulo = verificacoes.filter((lista) => capitulo?.listas?.includes(lista.identificador));
  const itensDoChecklist = new Map(verificacoes.flatMap(({ itens }) => itens.map((item) => [item.identificador, item] as const)));
  const coletas = new Set(listas.filter((lista) => lista.colecionaveis).map((lista) => lista.id));
  const metasDoCapitulo = conquistas.filter((meta) => meta.capitulo === capitulo?.id);
  const rotulo = edicao?.plataforma === 'playstation' ? 'troféus' : 'conquistas';
  const icone = (meta: ConquistaDaFicha) => <IconeDaConquista publica arquivo={meta.icone ?? null} pendente={!marcadas.has(meta.id)} />;
  const cartao = (meta: ConquistaDaFicha) => <CartaoDeConquistaDoPasso
    href={caminho(meta.expansao ? 'expansoes' : 'jogo-base', `guia-conquista-${meta.id}`, meta.expansao)}
    titulo={meta.titulo} descricao={meta.descricao} icone={icone(meta)} concluida={marcadas.has(meta.id)} />;
  const pontos = mapa?.regioes.flatMap(({ marcadores }) => marcadores) ?? [];
  const iconesDasCamadas = new Map(mapa?.camadas.map(({ identificador, icone }) => [identificador, icone] as const));
  function linksDoMapa(inclui: (ponto: PontoPublicado) => boolean, titulo?: string) {
    const vinculados = pontos.filter(inclui);
    if (!vinculados.length) return null;
    const links = <ul className={titulo ? undefined : 'vinculos-guia-publicado'} aria-label="Locais no mapa">
      {vinculados.map((ponto) => {
        const icone = ponto.icone ?? iconesDasCamadas.get(ponto.camada);
        return <li key={ponto.identificador}>
          {titulo && <IconeDoLocalNoMapa icone={icone ? { endereco: midiaDoMapaOficial(icone), largura: 28, altura: 28 } : undefined} />}
          <a href={caminhoDaFichaOficial(id, { secao: 'mapa', marcador: ponto.identificador }, origem)}>
            {!titulo && 'Ver no mapa · '}{ponto.titulo}
          </a>
        </li>;
      })}
    </ul>;
    return titulo ? <GrupoRecolhivelDoCapitulo titulo={titulo} quantidade={vinculados.length}
      classe="locais-do-guia-no-mapa">{links}</GrupoRecolhivelDoCapitulo> : links;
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
    plataformas={edicao && <SeletorDePlataformaDoGuia nome="edicao-guia-oficial" selecionada={edicao.id} aoEscolher={escolher}
      opcoes={dados.edicoes.map(({ id, rotulo, plataforma }) => ({ valor: id, rotulo, simbolo: plataforma }))} />}
    progresso={{ plataforma: edicao?.plataforma, edicao: edicao?.id, conquistas: objetivos,
      concluidas: mostrarContagem ? marcadas : undefined, idDaPlatina: edicao?.platina }}
    integracao={integracao}
    indice={<IndiceDoGuia idTitulo="indice-guia-oficial" entradas={secoes.map((item) => ({
      titulo: item.titulo, destino: caminho(item.parte, undefined, item.expansao), alvo: idDaSecao(item), ativa: item === secao,
    }))} />}>
    {progresso.estado.estado === 'carregando' && <p role="status">Carregando progresso local…</p>}
    {progresso.estado.estado === 'erro' && <div className="aviso aviso-erro" role="alert">
      <p>{progresso.estado.mensagem}</p><button className="botao botao-secundario" type="button" onClick={progresso.recarregar}>Tentar novamente</button>
    </div>}
    {progresso.aviso && <p role="alert">{progresso.aviso.mensagem}</p>}
    <SecaoDaEstruturaDoGuia id={idDaSecao(secao)} titulo={secao.titulo} icone={secao.icone}
      apresentacao={secao.parte === 'checklist' || secao.parte === 'roteiro' || secao.parte === 'preparacao' || secao.parte === 'fontes'
        ? secao.parte : undefined}>
      {secao.parte === 'preparacao' && <PreparacaoOficial id={id} dados={dados} edicao={edicao} editorial={editorial}
        conquistas={objetivos} temChecklist={listas.length > 0}
        roteiro={capitulos[0] && caminhoDoCapitulo(capitulos[0].id)} retomada={etapaSalva ? caminhoDoCapitulo(etapaSalva) : undefined} />}
      {secao.parte === 'roteiro' && !capitulo && <p role="status">Nenhum capítulo cadastrado.</p>}
      {secao.parte === 'roteiro' && capitulo && <>
        <NavegacaoDosCapitulos capitulo={capitulo.id} caminho={caminhoDoCapitulo}>
          {capitulos.map(({ id, titulo, expansao }) => <option key={id} value={id}>
            {expansao ? `${expandidas.get(expansao)} · ${titulo}` : titulo}
          </option>)}
        </NavegacaoDosCapitulos>
        <CapituloDoRoteiro key={capitulo.id} id={idDoCapitulo} titulo={capitulo.titulo} local={capitulo.local}
          salvo={etapaSalva === capitulo.id} gravando={progresso.gravando}
          retomada={etapaSalva && etapaSalva !== capitulo.id ? caminhoDoCapitulo(etapaSalva) : undefined}
          aoSalvar={avancado && (() => progresso.salvar({ tipo: 'etapa_atual', identificador: capitulo.id }, 'roteiro'))}>
          {capitulo.aviso && <AvisoDoGuia titulo="Antes de avançar">{capitulo.aviso}</AvisoDoGuia>}
          {!capitulo.passos.length && <p role="status">Passos em elaboração.</p>}
          <ol className="passos-do-capitulo">{capitulo.passos.map(({ id, titulo, onde, aviso, instrucoes, conferir, foto, video, itens }, i) => {
            const metas = id ? metasDoCapitulo.filter((meta) => meta.passos?.at(-1) === id) : [];
            const itensVinculados = itens?.flatMap((id) => itensDoChecklist.get(id) ?? []) ?? [];
            return <PassoDoGuia key={id ?? i} id={id && alvoDoPassoDoGuiaOficial(capitulo.id, id)}
              titulo={titulo} onde={onde} antes={aviso} como={instrucoes.join('\n')} conferir={conferir}
              midia={foto && <FotoDoPasso {...foto} />} video={video && <VideoDoPasso publica {...video} />}>
              {metas.length > 0 && <ul className="cartoes-das-metas">{metas.map((meta) => <li key={meta.id}>{cartao(meta)}</li>)}</ul>}
              {itensVinculados.length > 0 && <ul className="vinculos-guia-publicado" aria-label="Itens relacionados do checklist">
                {itensVinculados.map(({ identificador, texto }) => <li key={identificador}>
                  <a href={caminho('checklist', `guia-item-${identificador}`)}>{texto.split(' · ', 1)[0]}</a>
                </li>)}
              </ul>}
              {id && linksDoMapa((ponto) => passosDoPontoOficial(ponto).some((vinculo) => vinculo.capitulo === capitulo.id
                && vinculo.passo === id), 'Ver locais deste passo no mapa')}
            </PassoDoGuia>;
          })}</ol>
          <div className="fecho-do-capitulo">
            {metasDoCapitulo.length > 0 && <GrupoRecolhivelDoCapitulo titulo={`${edicao?.plataforma === 'playstation' ? 'Troféus' : 'Conquistas'} deste capítulo`}
              quantidade={metasDoCapitulo.length} classe="conquistas-do-capitulo">
              <ul className="cartoes-das-metas">{metasDoCapitulo.map((meta) => <li key={meta.id}>{cartao(meta)}</li>)}</ul>
            </GrupoRecolhivelDoCapitulo>}
            <ColecionaveisDoCapitulo listas={listasDoCapitulo.filter((lista) => coletas.has(lista.identificador))}
              destino={(lista, item) => caminho('checklist', item ? `guia-item-${item.identificador}` : `guia-lista-${lista.identificador}`)} />
            {linksDoMapa((ponto) => passosDoPontoOficial(ponto).some((vinculo) => vinculo.capitulo === capitulo.id), 'Locais deste capítulo no mapa')}
          </div>
          <ContinuarRoteiro anterior={capitulos[posicao - 1]} seguinte={capitulos[posicao + 1]} caminho={caminhoDoCapitulo} />
        </CapituloDoRoteiro>
      </>}
      {(secao.parte === 'jogo-base' || secao.parte === 'expansoes') && <ObjetivosDoGuia key={`${edicao?.id}-${idDaSecao(secao)}`}
        objetivos={objetivos.filter((meta) => secao.expansao ? porMeta.get(meta.identificador)?.expansao === secao.expansao : meta.dlc === null)}
        rotulo={rotulo} concluidas={marcadas} sincronizadas={sincronizadas ?? new Set()} alvo={alvo} icone={(meta) => icone(porMeta.get(meta.identificador)!)}
        progressoDisponivel={mostrarContagem}
        controles={avancado && <SeletorDeSpoilers modo={avancado.modo_spoilers} gravando={progresso.gravando}
          aoAlterar={(modo) => void progresso.salvar({ tipo: 'modo_spoilers', modo }, 'roteiro')} />}
        instrucoes={(meta) => !meta.spoiler || marcadas.has(meta.identificador) || alvo === `guia-conquista-${meta.identificador}`
          || avancado?.modo_spoilers === 'completo'
          || (avancado?.modo_spoilers === 'baseado_no_progresso' && capitulos.findIndex(({ id }) => id === avancado.etapa_atual)
            >= capitulos.findIndex(({ id }) => id === meta.spoiler?.revelar_na_etapa)) ? meta.texto : null}
        passos={({ identificador }) => {
          if (identificador === edicao?.platina) return [];
          const coleta = !editorial && id === idDoGuiaDeAShortHike ? coletasDeAShortHike.get(identificador) : undefined;
          if (coleta) return [coleta];
          const meta = porMeta.get(identificador);
          const relacionado = capitulos.find(({ id }) => id === meta?.capitulo);
          if (!relacionado) return [];
          const titulos = !editorial && id === idDoGuiaDeAShortHike ? passosDeAShortHike.get(identificador) : undefined;
          const passos = meta?.passos ? relacionado.passos.filter(({ id }) => id && meta.passos?.includes(id))
            : titulos ? relacionado.passos.filter(({ titulo }) => titulos.includes(titulo))
            : dados.conquistas.filter(({ capitulo }) => capitulo === relacionado.id).length === 1 ? relacionado.passos : [];
          return passos.map(({ titulo, onde, instrucoes, aviso, conferir }, indice) => ({
            titulo, onde, como: instrucoes.join('\n'), antes: aviso ?? (indice === 0 ? relacionado.aviso : undefined), conferir,
          }));
        }}
        detalhes={(meta) => {
          const objetivo = porMeta.get(meta.identificador)!;
          const primeiro = objetivo.passos?.[0];
          const destino = primeiro ? alvoDoPassoDoGuiaOficial(objetivo.capitulo, primeiro) : `guia-etapa-${objetivo.capitulo}`;
          return <>{objetivo.capitulo && <a href={caminho('roteiro', destino)} onClick={(evento) => focarAoReabrirGuia(evento, destino)}>Ver no roteiro</a>}
            {links(meta.listas)}{linksDoMapa((ponto) => ponto.conquistas.includes(meta.identificador), 'Locais relacionados a este objetivo no mapa')}</>;
        }} />}
      {secao.parte === 'checklist' && <ChecklistDoGuia key={edicao?.id}
        grupos={verificacoes.map((lista) => ({
          lista, id: `guia-lista-${lista.identificador}`,
          referencias: capitulos.filter((entrada) => entrada.listas?.includes(lista.identificador)).map(({ titulo, local }) => `${titulo} ${local}`),
        }))}
        renderizarComplementoDoItem={(item) => linksDoMapa((ponto) => ponto.itens.includes(item.identificador))}
        idDoItem={(id) => `guia-item-${id}`} controles={{
          itens: new Set(avancado?.itens_concluidos), gravando: !avancado || progresso.gravando,
          aoSalvar: (alteracao) => progresso.salvar(alteracao, 'roteiro'),
        }} />}
      {secao.parte === 'fontes' && <FontesDoGuiaOficial id={id} dados={dados} editorial={editorial} />}
    </SecaoDaEstruturaDoGuia>
  </EstruturaDoGuia>;
}
