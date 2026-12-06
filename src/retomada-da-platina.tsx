import { capaDoCuphead, guiaPublicadoDoCuphead } from './guia-do-cuphead';
import { useId, useState } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import type { resumirJornadas } from './dados-do-inicio';
import { caminhoDaFicha, caminhoDosGuias, type OrigemDaFicha } from './destinos-do-inicio';
import { capaDoSilentHill, guiaPublicadoDoSilentHill } from './guia-do-silent-hill';
import { guiaPublicado } from './guia-publicado';
import { imagensIncluidasDoWitcher } from './imagens-do-witcher';
import { BarraDoInicio, classeDaCapa, Icone } from './inicio';
import { useImagemDoJogoOnline, type JogoOnline } from './jogos-do-catalogo';
import type { Pacote } from './pacotes';
import './retomada-da-platina.css';

type Jornada = ReturnType<typeof resumirJornadas>['emAndamento'][number];

function capaDaPlatina(pacote: Pacote, jogos: readonly JogoOnline[]) {
  const titulo = normalizarTextoDeBusca(pacote.jogo.titulo).replace(/[^a-z0-9]+/g, ' ').trim();
  return jogos.find((jogo) => normalizarTextoDeBusca(jogo.titulo).replace(/[^a-z0-9]+/g, ' ').trim() === titulo)?.id_capa;
}

function ConteudoDaRetomada({ jornada, capa, origem }: { jornada: Jornada; capa?: string | null; origem?: OrigemDaFicha }) {
  const { pacote, etapa, objetivos } = jornada;
  const { url, indicarFalha } = useImagemDoJogoOnline({ identificador: capa,
    incluida: pacote === guiaPublicado ? imagensIncluidasDoWitcher.capa : pacote === guiaPublicadoDoSilentHill ? capaDoSilentHill : pacote === guiaPublicadoDoCuphead ? capaDoCuphead : undefined });
  const local = classeDaCapa(pacote.jogo.identificador);
  const rotulo = pacote === guiaPublicado ? 'Progresso do roteiro Steam' : 'Progresso do guia';
  return (
    <div className={`cartao-da-retomada ${local}`}>
      {(url || local) && <span className="capa-da-retomada" aria-hidden="true">
        {url && <img src={url} alt="" onError={indicarFalha} />}
      </span>}
      {(url || local) && <div className="fundo-da-retomada" aria-hidden="true">
        {url && <img src={url} alt="" />}
      </div>}
      <div className="texto-da-retomada">
        <h3 aria-live="polite">{pacote.jogo.titulo}</h3>
        {etapa && <p>{etapa.titulo}</p>}
        {objetivos.total > 0 && <div className="progresso-da-retomada">
          <small>{rotulo}</small>
          <BarraDoInicio progresso={objetivos} rotulo={`${rotulo} de ${pacote.jogo.titulo}`} />
        </div>}
      </div>
      <LinkDeRetomada href={caminhoDaFicha(pacote.jogo, { secao: 'roteiro' }, origem)} />
    </div>
  );
}

export function PainelDeRetomada({ jornadas, jogos, selecionada, aoSelecionar, origem }: {
  jornadas: readonly Jornada[]; jogos: readonly JogoOnline[]; selecionada?: string;
  aoSelecionar?: (identificador: string) => void; origem?: OrigemDaFicha;
}) {
  const id = useId();
  const [escolha, definirEscolha] = useState<string>();
  const indice = Math.max(0, jornadas.findIndex(({ pacote }) => pacote.jogo.identificador === (selecionada ?? escolha)));
  const jornada = jornadas[indice];

  function alternar(passo: number) {
    const proxima = jornadas[(indice + passo + jornadas.length) % jornadas.length].pacote.jogo.identificador;
    if (aoSelecionar) aoSelecionar(proxima);
    else definirEscolha(proxima);
  }

  return (
    <section className="painel-de-retomada" aria-labelledby={id}>
      <header className="titulo-secao-inicio">
        <h2 id={id}>Continue de onde parou</h2>
        {jornadas.length > 1 && <div className="alternar-retomada" role="group" aria-label="Platinas em andamento">
          <button type="button" aria-label="Platina anterior" onClick={() => alternar(-1)}><Icone nome="chevron" /></button>
          <button type="button" aria-label="Próxima platina" onClick={() => alternar(1)}><Icone nome="chevron" /></button>
        </div>}
      </header>
      {jornada ? <ConteudoDaRetomada jornada={jornada} capa={capaDaPlatina(jornada.pacote, jogos)} origem={origem} /> : (
        <div className="retomada-sem-jogo">
          <p>Salve seu avanço em um guia para retomar a platina aqui.</p>
          <a className="ligacao-inicio" href={caminhoDosGuias}>Explorar guias <Icone nome="avancar" /></a>
        </div>
      )}
    </section>
  );
}
