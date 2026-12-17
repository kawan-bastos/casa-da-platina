import { useId, useState } from 'react';
import { LinkDeRetomada } from './botao-de-retomada';
import { normalizarTextoDeBusca } from './busca';
import { caminhoDosGuias, type OrigemDaFicha } from './destinos-do-inicio';
import { BarraDoInicio, classeDaCapa, Icone } from './inicio';
import { useImagemDoJogoOnline, type JogoOnline } from './jogos-do-catalogo';
import type { Retomada } from './usar-retomadas-dos-guias';
import './retomada-da-platina.css';

function capaDaPlatina(nome: string, jogos: readonly JogoOnline[]) {
  const titulo = normalizarTextoDeBusca(nome).replace(/[^a-z0-9]+/g, ' ').trim();
  return jogos.find((jogo) => normalizarTextoDeBusca(jogo.titulo).replace(/[^a-z0-9]+/g, ' ').trim() === titulo)?.id_capa;
}

function ConteudoDaRetomada({ jornada, capa, origem }: { jornada: Retomada; capa?: string | null; origem?: OrigemDaFicha }) {
  const { id, titulo, etapa, progresso, unidade, caminho, destino } = jornada;
  const { url, indicarFalha } = useImagemDoJogoOnline({ identificador: capa, incluida: jornada.capa });
  const local = classeDaCapa(id);
  const rotulo = `Progresso de ${unidade}`;
  return (
    <div className={`cartao-da-retomada ${local}`}>
      {(url || local) && <span className="capa-da-retomada" aria-hidden="true">
        {url && <img src={url} alt="" onError={indicarFalha} />}
      </span>}
      {(url || local) && <div className="fundo-da-retomada" aria-hidden="true">
        {url && <img src={url} alt="" />}
      </div>}
      <div className="texto-da-retomada">
        <h3 aria-live="polite">{titulo}</h3>
        {etapa && <p>{etapa.titulo}</p>}
        {Boolean(progresso?.total) && progresso && <div className="progresso-da-retomada">
          <small>{rotulo}</small>
          <BarraDoInicio progresso={progresso} rotulo={`${rotulo} de ${titulo}`} />
        </div>}
      </div>
      <LinkDeRetomada href={caminho(destino, origem)} />
    </div>
  );
}

export function PainelDeRetomada({ jornadas, jogos, selecionada, aoSelecionar, origem }: {
  jornadas: readonly Retomada[]; jogos: readonly JogoOnline[]; selecionada?: string;
  aoSelecionar?: (identificador: string) => void; origem?: OrigemDaFicha;
}) {
  const id = useId();
  const [escolha, definirEscolha] = useState<{ id: string; principal: Retomada }>();
  const manual = escolha?.principal.id === jornadas[0]?.id && escolha?.principal.atividadeEm === jornadas[0]?.atividadeEm
    ? escolha?.id : undefined;
  const indice = Math.max(0, jornadas.findIndex(({ id }) => id === (selecionada ?? manual)));
  const jornada = jornadas[indice];

  function alternar(passo: number) {
    const proxima = jornadas[(indice + passo + jornadas.length) % jornadas.length].id;
    if (aoSelecionar) aoSelecionar(proxima);
    else definirEscolha({ id: proxima, principal: jornadas[0] });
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
      {jornada ? <ConteudoDaRetomada jornada={jornada} capa={capaDaPlatina(jornada.titulo, jogos)} origem={origem} /> : (
        <div className="retomada-sem-jogo">
          <p>Inicie uma platina ou salve seu avanço em um guia para retomá-lo aqui.</p>
          <a className="ligacao-inicio" href={caminhoDosGuias}>Explorar guias <Icone nome="avancar" /></a>
        </div>
      )}
    </section>
  );
}
