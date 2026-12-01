import { normalizarTextoDeBusca } from './busca';
import { nomesDosConteudos, type Pacote, type TipoConteudo } from './pacotes';

type FiltroConteudo = '' | 'com-conteudo' | 'sem-conteudo' | 'guia' | 'mapas' | 'checklists' | TipoConteudo;

export type Filtros = { titulo: string; plataforma: string; conteudo: FiltroConteudo };

export const filtrosIniciais: Filtros = { titulo: '', plataforma: '', conteudo: '' };
export const caminhoDosJogos = '#/jogos/';

const ordemAlfabetica = new Intl.Collator('pt-BR', { sensitivity: 'base' });

function chaveDaPlataforma(plataforma: string) {
  return plataforma.trim().toLocaleLowerCase('pt-BR');
}

export function temPlataforma(pacote: Pacote, chave: string) {
  return pacote.jogo.plataformas.some((plataforma) => chaveDaPlataforma(plataforma) === chave);
}

function correspondeAoConteudo(pacote: Pacote, filtro: FiltroConteudo) {
  switch (filtro) {
    case '':
      return true;
    case 'com-conteudo':
      return Boolean(pacote.guia || pacote.mapas) || pacote.conteudos.length > 0;
    case 'sem-conteudo':
      return !pacote.guia && !pacote.mapas && pacote.conteudos.length === 0;
    case 'guia':
      return Boolean(pacote.guia);
    case 'mapas':
      return Boolean(pacote.mapas);
    case 'checklists':
      return Boolean(pacote.guia?.listas.length);
    default:
      return pacote.conteudos.some(({ tipo }) => tipo === filtro);
  }
}

type Propriedades = {
  pacotes: Pacote[];
  filtros: Filtros;
  aoFiltrar: (filtros: Filtros) => void;
  aoSelecionarArquivo: () => void;
  instalando: boolean;
  buscaCompartilhada?: boolean;
};

export function Catalogo({ pacotes, filtros, aoFiltrar, aoSelecionarArquivo, instalando, buscaCompartilhada }: Propriedades) {
  if (pacotes.length === 0) {
    return (
      <section className="estado-vazio" aria-labelledby="titulo-catalogo-vazio">
        <span className="icone-pacote" aria-hidden="true" />
        <h2 id="titulo-catalogo-vazio">Nenhum jogo instalado</h2>
        <p>Selecione um pacote de jogo em JSON para adicionar ao catálogo.</p>
        <button className="botao botao-principal" type="button" onClick={aoSelecionarArquivo} disabled={instalando}>
          {instalando ? 'Instalando pacote…' : 'Instalar pacote'}
        </button>
      </section>
    );
  }

  const plataformas = new Map<string, string>();
  for (const { jogo } of pacotes) {
    for (const plataforma of jogo.plataformas) {
      const chave = chaveDaPlataforma(plataforma);
      if (!plataformas.has(chave)) plataformas.set(chave, plataforma.trim());
    }
  }
  const opcoesDePlataforma = [...plataformas].sort(([, primeira], [, segunda]) =>
    ordemAlfabetica.compare(primeira, segunda),
  );
  const tituloBuscado = normalizarTextoDeBusca(filtros.titulo);
  const encontrados = pacotes.filter((pacote) => (
    normalizarTextoDeBusca(pacote.jogo.titulo).includes(tituloBuscado)
    && (!filtros.plataforma || temPlataforma(pacote, filtros.plataforma))
    && correspondeAoConteudo(pacote, filtros.conteudo)
  )).sort((primeiro, segundo) => ordemAlfabetica.compare(primeiro.jogo.titulo, segundo.jogo.titulo));

  return (
    <>
      <div className="filtros" role="search" aria-label="Filtros de jogos instalados">
        {!buscaCompartilhada && <label className="campo campo-busca">
          Buscar por título
          <input
            type="search"
            placeholder="Digite o nome de um jogo"
            value={filtros.titulo}
            onChange={(evento) => aoFiltrar({ ...filtros, titulo: evento.currentTarget.value })}
          />
        </label>}
        <label className="campo">
          Plataforma
          <select
            value={filtros.plataforma}
            onChange={(evento) => aoFiltrar({ ...filtros, plataforma: evento.currentTarget.value })}
          >
            <option value="">Todas as plataformas</option>
            {opcoesDePlataforma.map(([chave, nome]) => <option key={chave} value={chave}>{nome}</option>)}
          </select>
        </label>
        <label className="campo">
          Conteúdo
          <select
            value={filtros.conteudo}
            onChange={(evento) => aoFiltrar({ ...filtros, conteudo: evento.currentTarget.value as FiltroConteudo })}
          >
            <option value="">Todos os jogos</option>
            <option value="com-conteudo">Com conteúdo adicional</option>
            <option value="sem-conteudo">Sem conteúdo adicional</option>
            <option value="guia">Guia de platina</option>
            <option value="mapas">Mapa interativo</option>
            <option value="checklists">Checklists</option>
            <option value="nota">Notas</option>
            <option value="referencia">Referências</option>
          </select>
        </label>
      </div>

      <p className="contagem" aria-live="polite">
        {encontrados.length === 1 ? '1 jogo encontrado' : `${encontrados.length} jogos encontrados`}
      </p>
      {encontrados.length === 0 ? (
        <section className="estado-vazio" aria-labelledby="titulo-sem-resultados">
          <h2 id="titulo-sem-resultados">Nenhum jogo corresponde aos filtros</h2>
          <button className="botao botao-secundario" type="button" onClick={() => aoFiltrar(filtrosIniciais)}>
            Limpar filtros
          </button>
        </section>
      ) : (
        <ul className="lista-jogos">
          {encontrados.map(({ jogo, conteudos, guia, mapas }) => {
            const tipos = [...new Set(conteudos.map(({ tipo }) => tipo))];
            const nomes = tipos.map((tipo) => nomesDosConteudos[tipo]);
            if (mapas) nomes.unshift('Mapa interativo');
            if (guia) nomes.unshift('Guia de platina');
            return (
              <li key={jogo.identificador}>
                <a
                  className="cartao-jogo"
                  href={`${caminhoDosJogos}${jogo.identificador}`}
                  aria-labelledby={`cartao-${jogo.identificador}`}
                >
                    {buscaCompartilhada
                      ? <h3 id={`cartao-${jogo.identificador}`}>{jogo.titulo}<span aria-hidden="true">↗</span></h3>
                      : <h2 id={`cartao-${jogo.identificador}`}>{jogo.titulo}<span aria-hidden="true">↗</span></h2>}
                  <p className="descricao-cartao">{jogo.descricao}</p>
                  <ul className="plataformas" aria-label="Plataformas">
                    {jogo.plataformas.map((plataforma) => <li key={plataforma}>{plataforma.trim()}</li>)}
                  </ul>
                  <p className="tipos-conteudo">
                    {nomes.length ? nomes.join(' · ') : 'Sem conteúdo adicional'}
                  </p>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
