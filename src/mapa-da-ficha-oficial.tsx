import { useMemo } from 'react';
import type { IconeDoMapa } from './cartografia-do-witcher';
import { caminhoDaFichaOficial, type OrigemDaFicha } from './destinos-do-inicio';
import type { ConquistaDaFicha, DadosDaFichaOficial } from './formato-do-guia-oficial';
import type { MapaPublicado } from './mapa-online';
import { CreditosDoMapa, MapasDoJogo } from './mapas-do-jogo';
import type { MarcadorVisivel } from './marcadores-do-mapa';
import type { Guia } from './pacotes';
import { identificadorDoProgressoDoGuiaOficial } from './progresso-do-guia-oficial';
import { SeletorDeSpoilers } from './seletor-de-spoilers';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';

const semConquistas = new Set<string>();

export function MapaDaFichaOficial({ id, edicao, mapa, dados, listas, conquistas, etapaAtual, origem, marcador }: {
  id: string; edicao: string; mapa: MapaPublicado; dados: DadosDaFichaOficial;
  listas: DadosDaFichaOficial['listas']; conquistas: ConquistaDaFicha[]; etapaAtual: string | null;
  origem?: OrigemDaFicha; marcador?: string;
}) {
  const chave = 'mapa-' + identificadorDoProgressoDoGuiaOficial(id, edicao);
  const controle = useProgressoDoJogo(chave, true);
  const guia = useMemo<Guia>(() => ({
    etapas: dados.capitulos.map(({ id, titulo, local }) => ({
      identificador: id, titulo, texto: local, dlc: null, conquistas: [], listas: [], pre_requisitos: [], alertas: [], spoiler: null,
    })),
    conquistas: [], listas: [],
  }), [dados.capitulos]);
  const { icones, iconesDasCamadas, capitulosPorPonto } = useMemo(() => {
    const icones = new Map<string, IconeDoMapa>();
    const capitulosPorPonto = new Map<string, string>();
    const iconesDasCamadas = new Map(mapa.camadas.flatMap(({ identificador, icone }) =>
      icone ? [[identificador, icone] as const] : []));
    for (const { marcadores } of mapa.regioes) for (const ponto of marcadores) {
      const endereco = ponto.icone ?? iconesDasCamadas.get(ponto.camada);
      if (endereco) icones.set(ponto.identificador, { endereco, largura: 28, altura: 28 });
      if (ponto.capitulo) capitulosPorPonto.set(ponto.identificador, ponto.capitulo);
    }
    return { icones, iconesDasCamadas, capitulosPorPonto };
  }, [mapa]);
  const progresso = controle.estado.estado === 'pronto' ? controle.estado.progresso : undefined;
  const concluidos = new Set(progresso?.itens_concluidos);

  function vinculos(ponto: MarcadorVisivel) {
    const capitulo = dados.capitulos.find(({ id }) => id === capitulosPorPonto.get(ponto.identificador));
    const metas = conquistas.filter(({ id }) => ponto.conquistas.includes(id));
    const itens = listas.flatMap(({ itens }) => itens).filter(({ id }) => ponto.itens.includes(id));
    if (!capitulo && !metas.length && !itens.length) return null;
    return <nav className="vinculos-guia-publicado" aria-label="Vínculos com o guia">
      {capitulo && <a href={caminhoDaFichaOficial(id, { secao: 'guia', parte: 'roteiro', alvo: 'guia-etapa-' + capitulo.id }, origem)}>
        Ver no roteiro · {capitulo.titulo}
      </a>}
      {metas.map((meta) => <a key={meta.id} href={caminhoDaFichaOficial(id, {
        secao: 'guia', parte: meta.expansao ? 'expansoes' : 'jogo-base', expansao: meta.expansao, alvo: 'guia-conquista-' + meta.id,
      }, origem)}>{meta.titulo}</a>)}
      {itens.map((item) => <a key={item.id} href={caminhoDaFichaOficial(id, {
        secao: 'guia', parte: 'checklist', alvo: 'guia-item-' + item.id,
      }, origem)}>{item.texto} · checklist</a>)}
    </nav>;
  }

  return <div className="mapa-da-ficha">
    <MapasDoJogo pacote={chave} mapas={[mapa]} guia={guia} controle={controle} conquistasSteam={semConquistas}
      integrado abrirAoEntrar focarAoAbrir={false} imagensOnline icones={icones.size ? icones : undefined}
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
