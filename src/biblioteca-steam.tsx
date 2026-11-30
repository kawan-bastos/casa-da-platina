import { useMemo, useState } from 'react';
import { caminhoDosJogos } from './catalogo';
import type { Pacote } from './pacotes';
import type { ImportacaoSteam, JogoSteam } from './steam';

const ordemDeNomes = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
const formatoDeData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const tamanhoDaPagina = 30;

export function dataSteam(segundos: number) {
  return formatoDeData.format(segundos * 1000);
}

function nomeDoJogo(jogo: JogoSteam) {
  return jogo.nome ?? `Aplicativo Steam ${jogo.id_aplicativo}`;
}

export function BibliotecaImportada({ importacao, pacotes }: { importacao: ImportacaoSteam; pacotes: Pacote[] }) {
  const [busca, definirBusca] = useState('');
  const [limite, definirLimite] = useState(tamanhoDaPagina);
  const jogos = useMemo(() => [...importacao.biblioteca.jogos].sort((primeiro, segundo) => (
    ordemDeNomes.compare(nomeDoJogo(primeiro), nomeDoJogo(segundo))
  )), [importacao.biblioteca.jogos]);

  const consulta = busca.trim().toLocaleLowerCase('pt-BR');
  const jogosVisiveis = jogos.filter((jogo) => (
    nomeDoJogo(jogo).toLocaleLowerCase('pt-BR').includes(consulta) || String(jogo.id_aplicativo).includes(consulta)
  ));
  const pacotesPorAppId = new Map<number, Pacote[]>();
  for (const pacote of pacotes) {
    const id = pacote.jogo.id_aplicativo_steam;
    if (id === undefined) continue;
    const anteriores = pacotesPorAppId.get(id);
    if (anteriores) anteriores.push(pacote);
    else pacotesPorAppId.set(id, [pacote]);
  }
  const conquistasPorAppId = new Map(importacao.conquistas_por_jogo.map((jogo) => [jogo.id_aplicativo, jogo]));

  return (
    <section className="painel biblioteca-steam" aria-labelledby="titulo-biblioteca-steam">
      <h2 id="titulo-biblioteca-steam">Biblioteca importada</h2>
      {jogos.length > 0 ? (
        <>
          {jogos.length > tamanhoDaPagina && (
            <label className="campo busca-steam">
              Buscar na biblioteca Steam
              <input type="search" value={busca} onChange={(evento) => {
                definirBusca(evento.currentTarget.value);
                definirLimite(tamanhoDaPagina);
              }} />
            </label>
          )}
          <p className="total-biblioteca-steam" role="status">
            {busca ? `${jogosVisiveis.length} de ` : ''}{jogos.length} {jogos.length === 1 ? 'jogo' : 'jogos'}
          </p>
          <ul className="jogos-steam">
            {jogosVisiveis.slice(0, limite).map((jogo) => {
              const instalados = pacotesPorAppId.get(jogo.id_aplicativo) ?? [];
              const resultado = conquistasPorAppId.get(jogo.id_aplicativo);
              const concluidas = resultado?.conquistas.filter((conquista) => conquista.concluida).length ?? 0;
              return (
                <li key={jogo.id_aplicativo} className="jogo-steam">
                  <h3>{nomeDoJogo(jogo)}</h3>
                  {instalados.length > 0 ? (
                    <ul className="pacotes-steam" aria-label="Pacotes correspondentes">
                      {instalados.map((pacote) => (
                        <li key={pacote.jogo.identificador}>
                          <a href={`${caminhoDosJogos}${pacote.jogo.identificador}`}>{pacote.jogo.titulo} no catálogo</a>
                        </li>
                      ))}
                    </ul>
                  ) : <p>Sem pacote correspondente instalado.</p>}
                  {resultado ? (
                    <details>
                      <summary>
                        {resultado.conquistas.length > 0
                          ? `${concluidas} de ${resultado.conquistas.length} conquistas Steam`
                          : 'Nenhuma conquista Steam retornada'}
                      </summary>
                      <p>Última consulta em {dataSteam(resultado.atualizadas_em)}.</p>
                      {resultado.conquistas.length > 0 && (
                        <ul className="conquistas-steam">
                          {resultado.conquistas.map((conquista) => (
                            <li key={conquista.identificador}>
                              <span>{conquista.nome ?? conquista.identificador}</span>
                              <span>{conquista.concluida ? 'Desbloqueada' : 'Bloqueada'}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </details>
                  ) : instalados.length > 0 && <p>Conquistas Steam ainda indisponíveis.</p>}
                </li>
              );
            })}
          </ul>
          {jogosVisiveis.length > limite && (
            <button className="botao botao-secundario" type="button" onClick={() => definirLimite(limite + tamanhoDaPagina)}>
              Mostrar mais jogos
            </button>
          )}
        </>
      ) : <p>A Steam retornou uma biblioteca vazia.</p>}
    </section>
  );
}
