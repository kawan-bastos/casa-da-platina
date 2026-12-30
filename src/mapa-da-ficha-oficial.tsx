import { useMemo } from 'react';
import type { CartografiaDoMapa, IconeDoMapa } from './cartografia-do-witcher';
import { alvoDoPassoDoGuiaOficial, caminhoDaFichaOficial, type OrigemDaFicha } from './destinos-do-inicio';
import type { ConquistaDaFicha, DadosDaFichaOficial } from './formato-do-guia-oficial';
import { camadasDaCartografiaOficial, passosDoPontoOficial, type MapaPublicado, type PontoPublicado } from './mapa-online';
import { midiaDoMapaOficial } from './mapas-oficiais-incluidos';
import { CreditosDoMapa, MapasDoJogo } from './mapas-do-jogo';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import type { Guia } from './pacotes';
import { identificadorDoProgressoDoGuiaOficial } from './progresso-do-guia-oficial';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { useProgressoDoJogo, type ProgressoEmMemoria } from './usar-progresso-do-jogo';

const semConquistas = new Set<string>();

export function MapaDaFichaOficial({ id, edicao, mapa, dados, listas, conquistas, etapaAtual, origem, marcador,
  metasConcluidas, itensDoGuia, memoria }: {
  memoria?: ProgressoEmMemoria;
  id: string; edicao: string; mapa: MapaPublicado; dados: DadosDaFichaOficial;
  listas: DadosDaFichaOficial['listas']; conquistas: ConquistaDaFicha[]; etapaAtual: string | null;
  origem?: OrigemDaFicha; marcador?: string;
  metasConcluidas: ReadonlySet<string>; itensDoGuia?: readonly string[];
}) {
  const chave = 'mapa-' + identificadorDoProgressoDoGuiaOficial(id, edicao);
  const controle = useProgressoDoJogo(chave, true, undefined, memoria);
  const guia = useMemo<Guia>(() => ({
    etapas: dados.capitulos.map(({ id, titulo, local }) => ({
      identificador: id, titulo, texto: local, dlc: null, conquistas: [], listas: [], pre_requisitos: [], alertas: [], spoiler: null,
    })),
    conquistas: [], listas: [],
  }), [dados.capitulos]);
  const { icones, iconesDasCamadas, pontosPorId, cartografias, mapaComImagens } = useMemo(() => {
    const icones = new Map<string, IconeDoMapa>();
    const pontosPorId = new Map<string, PontoPublicado>();
    const iconesDasCamadas = new Map(mapa.camadas.flatMap(({ identificador, icone }) =>
      icone ? [[identificador, midiaDoMapaOficial(icone)] as const] : []));
    for (const { marcadores } of mapa.regioes) for (const ponto of marcadores) {
      const endereco = ponto.icone ? midiaDoMapaOficial(ponto.icone) : iconesDasCamadas.get(ponto.camada);
      if (endereco) icones.set(ponto.identificador, { endereco, largura: 28, altura: 28 });
      pontosPorId.set(ponto.identificador, ponto);
    }
    const cartografias = new Map<string, CartografiaDoMapa>();
    for (const { identificador, terreno, marcadores } of mapa.regioes) {
      if (!terreno) continue;
      const camadaDaFonte = camadasDaCartografiaOficial[terreno.fonte];
      cartografias.set(identificador, {
        projecao: 'plana', numeracao: 'xyz',
        tiles: `https://aether-auto.github.io/er-guide/tiles/${camadaDaFonte}/{z}/{x}/{y}.webp`,
        credito: '© FromSoftware / Bandai Namco · Fextralife · ER 100%',
        visaoGeral: terreno.visaoGeral,
        enquadramento: terreno.enquadramento,
        limiteSul: terreno.limites.sul, limiteOeste: terreno.limites.oeste,
        limiteNorte: terreno.limites.norte, limiteLeste: terreno.limites.leste,
        zoomMinimo: terreno.zoomMinimo, zoomMaximo: terreno.zoomMaximo,
        zoomDosMarcadores: new Map(marcadores.flatMap(({ identificador, zoomDeAparicao }) =>
          zoomDeAparicao === undefined ? [] : [[identificador, zoomDeAparicao] as const])),
        coordenadas: new Map(marcadores.map(({ identificador, x, y }) => [identificador, [-y, x] as const])),
        icones,
      });
    }
    const mapaComImagens = { ...mapa, regioes: mapa.regioes.map((regiao) => ({ ...regiao, imagem: midiaDoMapaOficial(regiao.imagem) })) };
    return { icones, iconesDasCamadas, pontosPorId, cartografias, mapaComImagens };
  }, [mapa]);
  const progresso = controle.estado.estado === 'pronto' ? controle.estado.progresso : undefined;
  const concluidos = new Set(progresso?.itens_concluidos);

  function vinculos(ponto: MarcadorVisivel) {
    const marcadorPublicado = pontosPorId.get(ponto.identificador);
    const passos = marcadorPublicado ? passosDoPontoOficial(marcadorPublicado) : [];
    const destinos = passos.flatMap((vinculo) => {
      const capitulo = dados.capitulos.find(({ id }) => id === vinculo.capitulo);
      if (!capitulo) return [];
      const passo = capitulo.passos.find(({ id }) => id && id === vinculo.passo);
      const alvo = passo?.id ? alvoDoPassoDoGuiaOficial(capitulo.id, passo.id) : `guia-etapa-${capitulo.id}`;
      return [{ alvo, titulo: passo?.titulo ?? capitulo.titulo }];
    });
    const [principal, ...outrosPassos] = destinos;
    const acessosNoMapa = (marcadorPublicado?.destinosNoMapa ?? []).flatMap((identificador) => {
      const destino = pontosPorId.get(identificador);
      return destino ? [destino] : [];
    });
    const metas = conquistas.filter(({ id }) => ponto.conquistas.includes(id));
    const itens = listas.flatMap(({ itens }) => itens).filter(({ id }) => ponto.itens.includes(id));
    if (!principal && !acessosNoMapa.length && !metas.length && !itens.length) return null;
    const roteiro = (alvo: string) => caminhoDaFichaOficial(id, { secao: 'guia', parte: 'roteiro', alvo }, origem);
    return <nav className="vinculos-guia-publicado" aria-label="Vínculos com o guia">
      {acessosNoMapa.map(({ identificador, titulo }) => <a key={identificador}
        href={caminhoDaFichaOficial(id, { secao: 'mapa', marcador: identificador }, origem)}>Ver no mapa · {titulo}</a>)}
      {principal && <a href={roteiro(principal.alvo)}>Ver no roteiro · {principal.titulo}</a>}
      {outrosPassos.length > 0 && <details className="orientacao-do-local" key={ponto.identificador}>
        <summary>Outros passos neste local</summary>
        <ul className="vinculos-guia-publicado">{outrosPassos.map(({ alvo, titulo }) =>
          <li key={alvo}><a href={roteiro(alvo)}>{titulo}</a></li>)}</ul>
      </details>}
      {metas.map((meta) => <a key={meta.id} href={caminhoDaFichaOficial(id, {
        secao: 'guia', parte: meta.expansao ? 'expansoes' : 'jogo-base', expansao: meta.expansao, alvo: 'guia-conquista-' + meta.id,
      }, origem)}>{meta.titulo}{metasConcluidas.has(meta.id) && ' · Desbloqueado'}</a>)}
      {itens.map((item) => <a key={item.id} href={caminhoDaFichaOficial(id, {
        secao: 'guia', parte: 'checklist', alvo: 'guia-item-' + item.id,
      }, origem)}>{item.texto.split(' · ', 1)[0]} · {itensDoGuia?.includes(item.id) ? 'Concluído no checklist' : 'Checklist'}</a>)}
    </nav>;
  }

  return <div className="mapa-da-ficha">
    <MapasDoJogo pacote={chave} mapas={[mapaComImagens]} guia={guia} controle={controle} conquistasSteam={semConquistas}
      integrado abrirAoEntrar focarAoAbrir={false} imagensOnline cartografias={cartografias} icones={icones.size ? icones : undefined}
      iconesDasCamadas={iconesDasCamadas}
      etapaAtual={etapaAtual} marcadorInicial={marcador} conclusaoIndividual renderizarVinculos={vinculos}
      informacaoDaRegiao={(regiao) => <p className="progresso-do-mapa" role="status">
        {progresso ? <><strong>{regiao.marcadores.filter(({ identificador }) => concluidos.has(identificador)).length}</strong>
          {' de '}{regiao.marcadores.length} pontos concluídos</>
          : controle.estado.estado === 'erro' ? 'Progresso indisponível.' : 'Carregando progresso…'}
      </p>}
      opcoesDaRegiao={(regiao) => progresso && regiao.marcadores.some(({ spoiler }) => spoiler) && <SeletorDeSpoilers
        modo={progresso.modo_spoilers} gravando={controle.gravando}
        aoAlterar={(modo) => void controle.salvar({ tipo: 'modo_spoilers', modo }, 'mapa')} />} />
    {mapa.credito && <CreditosDoMapa><p>{mapa.credito}</p></CreditosDoMapa>}
  </div>;
}
