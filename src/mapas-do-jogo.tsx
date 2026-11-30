import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { normalizarTextoDeBusca } from './busca';
import type { Mapa, RegiaoDeMapa } from './pacotes';
import './mapas-do-jogo.css';

const MapaDaRegiao = lazy(() => import('./mapa-da-regiao'));
const coresDeCamadas = ['#7dd3fc', '#fbd180', '#b7e480', '#fcafab', '#86e2d5', '#f6efd2'];
const tamanhoDaPagina = 40;

type Propriedades = { pacote: string; mapas?: Mapa[] };

export function MapasDoJogo({ pacote, mapas }: Propriedades) {
  const [aberto, definirAberto] = useState(false);
  const [identificadorMapa, definirMapa] = useState('');
  const secao = useRef<HTMLElement>(null);
  const mapa = mapas?.find((entrada) => entrada.identificador === identificadorMapa) ?? mapas?.[0];

  useEffect(() => {
    if (aberto) secao.current?.scrollIntoView({ block: 'start' });
  }, [aberto]);

  return (
    <section ref={secao} className="painel mapas-do-jogo" aria-labelledby="titulo-mapas">
      <div className="cabecalho-mapas">
        <div>
          <h2 id="titulo-mapas">Mapas interativos</h2>
          {!mapa && <p>Este pacote não inclui um mapa. Os demais conteúdos continuam disponíveis na página do jogo.</p>}
          {mapa && (!aberto || mapas?.length === 1) && (
            <p>{mapa.titulo}{mapas && mapas.length > 1 ? ` e mais ${mapas.length - 1}` : ''}</p>
          )}
        </div>
        {mapa && (
          <button className={`botao ${aberto ? 'botao-secundario' : 'botao-principal'}`} type="button"
            aria-expanded={aberto} aria-controls={aberto ? 'mapa-aberto' : undefined} onClick={() => definirAberto(!aberto)}>
            {aberto ? 'Fechar mapa' : 'Abrir mapa'}
          </button>
        )}
      </div>
      {aberto && mapa && (
        <div className="mapa-aberto" id="mapa-aberto">
          {mapas && mapas.length > 1 && (
            <label className="campo seletor-mapa">
              Mapa
              <select value={mapa.identificador} onChange={(evento) => definirMapa(evento.currentTarget.value)}>
                {mapas.map((entrada) => <option key={entrada.identificador} value={entrada.identificador}>{entrada.titulo}</option>)}
              </select>
            </label>
          )}
          <MapaAberto key={mapa.identificador} pacote={pacote} mapa={mapa} />
        </div>
      )}
    </section>
  );
}

function MapaAberto({ pacote, mapa }: { pacote: string; mapa: Mapa }) {
  const [identificadorRegiao, definirRegiao] = useState(mapa.regioes[0].identificador);
  const [camadasOcultas, definirCamadasOcultas] = useState<ReadonlySet<string>>(() => new Set());
  const regiao = mapa.regioes.find((entrada) => entrada.identificador === identificadorRegiao) ?? mapa.regioes[0];
  const cores = useMemo(() => new Map(mapa.camadas.map((camada, indice) => (
    [camada.identificador, coresDeCamadas[indice % coresDeCamadas.length]]
  ))), [mapa.camadas]);

  function alternarCamada(identificador: string) {
    definirCamadasOcultas((atuais) => {
      const novas = new Set(atuais);
      if (!novas.delete(identificador)) novas.add(identificador);
      return novas;
    });
  }

  return (
    <>
      <label className="campo seletor-mapa">
        Região
        <select value={regiao.identificador} onChange={(evento) => definirRegiao(evento.currentTarget.value)}>
          {mapa.regioes.map((entrada) => <option key={entrada.identificador} value={entrada.identificador}>{entrada.titulo}</option>)}
        </select>
      </label>
      <NavegacaoDaRegiao key={regiao.identificador} pacote={pacote} mapa={mapa} regiao={regiao}
        cores={cores} camadasOcultas={camadasOcultas} alternarCamada={alternarCamada} />
    </>
  );
}

type PropriedadesDaNavegacao = {
  pacote: string;
  mapa: Mapa;
  regiao: RegiaoDeMapa;
  cores: ReadonlyMap<string, string>;
  camadasOcultas: ReadonlySet<string>;
  alternarCamada: (identificador: string) => void;
};

function NavegacaoDaRegiao({ pacote, mapa, regiao, cores, camadasOcultas, alternarCamada }: PropriedadesDaNavegacao) {
  const [busca, definirBusca] = useState('');
  const [selecionado, definirSelecionado] = useState<string | null>(null);
  const [limite, definirLimite] = useState(tamanhoDaPagina);
  const catalogo = useMemo(() => regiao.marcadores.filter(({ spoiler }) => !spoiler).map((marcador) => ({
    marcador,
    indice: normalizarTextoDeBusca(`${marcador.titulo} ${marcador.texto}`),
  })), [regiao]);
  const camadasDaRegiao = useMemo(() => new Set(catalogo.map(({ marcador }) => marcador.camada)), [catalogo]);
  const consulta = normalizarTextoDeBusca(busca);
  const resultados = useMemo(() => catalogo.filter(({ marcador, indice }) => (
    !camadasOcultas.has(marcador.camada) && indice.includes(consulta)
  )).map(({ marcador }) => marcador), [catalogo, camadasOcultas, consulta]);
  const detalhe = resultados.find(({ identificador }) => identificador === selecionado);

  return (
    <>
      {camadasDaRegiao.size > 0 && (
        <fieldset className="camadas-mapa">
          <legend>Camadas</legend>
          {mapa.camadas.filter(({ identificador }) => camadasDaRegiao.has(identificador)).map((camada) => (
            <label className="camada-mapa" key={camada.identificador}>
              <input type="checkbox" checked={!camadasOcultas.has(camada.identificador)} onChange={() => {
                definirLimite(tamanhoDaPagina);
                definirSelecionado(null);
                alternarCamada(camada.identificador);
              }} />
              <span className="cor-de-camada" aria-hidden="true" style={{ backgroundColor: cores.get(camada.identificador) }} />
              {camada.titulo}
            </label>
          ))}
        </fieldset>
      )}
      <div className="navegacao-regiao">
        <Suspense fallback={<p className="estado-abertura" role="status">Carregando mapa…</p>}>
          <MapaDaRegiao pacote={pacote} mapa={mapa.identificador} regiao={regiao} marcadores={resultados}
            cores={cores} selecionado={detalhe?.identificador ?? null} aoSelecionar={definirSelecionado} />
        </Suspense>
        <aside className="marcadores-mapa" aria-label="Marcadores da região">
          <label className="campo">
            Buscar nesta região
            <input type="search" value={busca} placeholder="Nome ou descrição" onChange={(evento) => {
              definirBusca(evento.currentTarget.value);
              definirLimite(tamanhoDaPagina);
              definirSelecionado(null);
            }} />
          </label>
          <p className="contagem" role="status">{resultados.length === 1 ? '1 marcador' : `${resultados.length} marcadores`}</p>
          <div className="anuncio-do-marcador" aria-live="polite">
            {detalhe && (
              <div className="detalhe-marcador">
                <div><h3>{detalhe.titulo}</h3><p>{detalhe.texto}</p></div>
                <button className="fechar-detalhe-marcador" type="button" aria-label="Fechar detalhes do marcador"
                  onClick={() => definirSelecionado(null)}>×</button>
              </div>
            )}
          </div>
          {resultados.length === 0 ? <p className="estado-abertura">Nenhum marcador disponível com esses filtros.</p> : (
            <ul className="resultados-mapa">
              {resultados.slice(0, limite).map((marcador) => (
                <li key={marcador.identificador}>
                  <button type="button" aria-pressed={marcador.identificador === selecionado}
                    onClick={() => definirSelecionado(marcador.identificador)}>
                    <span className="cor-de-camada" aria-hidden="true" style={{ backgroundColor: cores.get(marcador.camada) }} />
                    {marcador.titulo}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {resultados.length > limite && (
            <button className="botao botao-secundario" type="button" onClick={() => definirLimite(limite + tamanhoDaPagina)}>
              Mostrar mais marcadores
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
