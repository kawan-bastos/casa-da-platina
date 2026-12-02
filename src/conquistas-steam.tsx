import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { normalizarTextoDeBusca } from './busca';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { caminhoDoPiloto } from './guia-publicado';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import { lerDefinicoesConquistasSteam, lerErroSteam, type DefinicaoConquistaSteam } from './steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import './conquistas-steam.css';

export type DefinicoesCarregadas = { jogo: DadosDoJogoOnline; dados: DefinicaoConquistaSteam[] };

export const idTituloConquistasSteam = 'titulo-conquistas-steam';

type EstadoDasDefinicoes =
  | { tipo: 'carregando'; jogo: DadosDoJogoOnline }
  | { tipo: 'erro'; jogo: DadosDoJogoOnline; mensagem: string }
  | ({ tipo: 'pronto' } & DefinicoesCarregadas);

function chaveDaConquista(identificador: string) {
  const bytes = new TextEncoder().encode(identificador);
  return 'steam-' + Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function caminhoDasConquistasSteam({ conquista, origem }: { conquista?: DefinicaoConquistaSteam; origem?: 'guias' }) {
  const consulta = new URLSearchParams({ 'conquista-steam': conquista ? chaveDaConquista(conquista.identificador) : '' });
  if (origem) consulta.set('origem', origem);
  return `${caminhoDoPiloto}?${consulta}`;
}

export function useDefinicoesSteam() {
  const [estado, definirEstado] = useState<EstadoDasDefinicoes>();
  const emAndamento = useRef(false);

  const consultar = useCallback(async (jogo: DadosDoJogoOnline & { id_aplicativo_steam: 292030 }) => {
    if (emAndamento.current || !lerConexao()) return;
    emAndamento.current = true;
    definirEstado({ tipo: 'carregando', jogo });
    try {
      const dados = await lerDefinicoesConquistasSteam(jogo.id_aplicativo_steam);
      definirEstado({ tipo: 'pronto', jogo, dados });
    } catch (erro: unknown) {
      const { codigo, mensagem, tentar_novamente_em_segundos: espera } = lerErroSteam(erro, 'Não foi possível carregar as conquistas da Steam.');
      const indisponivel = codigo === 'proxy_nao_configurado' || codigo === 'proxy_invalido';
      definirEstado({ tipo: 'erro', jogo, mensagem: indisponivel ? 'As conquistas Steam estão indisponíveis agora.'
        : espera ? `${mensagem} Aguarde ${espera} s para tentar novamente.` : mensagem });
    } finally {
      emAndamento.current = false;
    }
  }, []);

  return { estado, consultar };
}

type Propriedades = {
  jogo: DadosDoJogoOnline & { id_aplicativo_steam: 292030 };
  definicoes: ReturnType<typeof useDefinicoesSteam>;
  conquistaSelecionada: string | null;
};

export function ConquistasSteam({ jogo, definicoes: { estado, consultar }, conquistaSelecionada }: Propriedades) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [revelarOcultas, definirRevelarOcultas] = useState(false);
  const [busca, definirBusca] = useState('');
  const dados = estado?.tipo === 'pronto' ? estado.dados : undefined;
  const progresso = useProgressoDoJogo(`conquistas-steam-${jogo.id_aplicativo_steam}`, Boolean(dados?.length));
  const estadoDoProgresso = progresso.estado;
  const progressoLido = estadoDoProgresso.estado === 'pronto';
  const marcadas = new Set(progressoLido ? estadoDoProgresso.progresso.conquistas_concluidas : []);
  const totalMarcadas = dados?.filter(({ identificador }) => marcadas.has(chaveDaConquista(identificador))).length ?? 0;
  const temOcultas = dados?.some(({ oculta }) => oculta);
  const termo = normalizarTextoDeBusca(busca);
  const visiveis = dados?.filter(({ oculta, titulo, descricao, identificador }) => {
    if (oculta && !revelarOcultas) return false;
    return !termo || normalizarTextoDeBusca(`${titulo ?? identificador} ${descricao ?? ''}`).includes(termo);
  });

  useEffect(() => {
    if (!estado && conectado) void consultar(jogo);
  }, [conectado, consultar, estado, jogo]);

  useEffect(() => {
    if (conquistaSelecionada !== null) titulo.current?.focus();
  }, [conquistaSelecionada]);

  useEffect(() => {
    if (!dados || !conquistaSelecionada || !/^steam-(?:[0-9a-f]{2}){1,128}$/.test(conquistaSelecionada)) return;
    const quadro = requestAnimationFrame(() => document.getElementById(conquistaSelecionada)?.focus());
    return () => cancelAnimationFrame(quadro);
  }, [conquistaSelecionada, dados]);

  return (
    <section className="painel definicoes-conquistas-steam" aria-labelledby={idTituloConquistasSteam}>
      <header className="cabecalho-conquistas-steam">
        <div>
          <h2 id={idTituloConquistasSteam} ref={titulo} tabIndex={-1}>Conquistas Steam</h2>
          <p>Marque suas conquistas. O progresso é salvo neste dispositivo.</p>
        </div>
        {progressoLido && dados && (
          <div className="resumo-conquistas-steam">
            <span role="status"><strong>{totalMarcadas} de {dados.length}</strong> marcadas</span>
            <progress value={totalMarcadas} max={dados.length} aria-label="Progresso das conquistas Steam" />
          </div>
        )}
      </header>
      {!dados && !conectado ? (
        <p role="status">Conecte-se à internet para carregar as conquistas. Suas marcações ficam salvas neste dispositivo.</p>
      ) : estado?.tipo === 'erro' ? (
        <>
          <p role="alert">{estado.mensagem}</p>
          <button className="botao botao-secundario" type="button" onClick={() => void consultar(jogo)}>Tentar novamente</button>
        </>
      ) : !dados ? <p role="status">Carregando conquistas da Steam…</p>
        : dados.length === 0 ? <p role="status">A Steam não retornou conquistas para este jogo.</p>
        : (
          <>
            <div className="controles-conquistas-steam">
              <label className="campo">
                Buscar conquistas Steam
                <input type="search" value={busca} maxLength={120} placeholder="Nome ou descrição"
                  onChange={(evento) => definirBusca(evento.currentTarget.value)} />
              </label>
              {temOcultas && (
                <label className="revelar-conquistas-steam">
                  <input type="checkbox" checked={revelarOcultas} onChange={(evento) => definirRevelarOcultas(evento.currentTarget.checked)} />
                  Revelar conquistas ocultas
                </label>
              )}
            </div>
            {progresso.estado.estado === 'carregando' && <p role="status">Carregando suas marcações…</p>}
            {progresso.estado.estado === 'erro' && (
              <>
                <p role="alert">{progresso.estado.mensagem}</p>
                <button className="botao botao-secundario" type="button" onClick={progresso.recarregar}>Recarregar marcações</button>
              </>
            )}
            {progresso.aviso?.origem === 'steam' && <p role="alert">{progresso.aviso.mensagem}</p>}
            {visiveis?.length ? (
              <ul className="lista-conquistas-steam">
                {visiveis.map(({ identificador, titulo, descricao }) => {
                  const chave = chaveDaConquista(identificador);
                  const nome = titulo ?? identificador;
                  return (
                    <li key={chave} id={chave} tabIndex={-1}>
                      <div>
                        <h3>{nome}</h3>
                        {descricao && <p>{descricao}</p>}
                      </div>
                      <label>
                        <input type="checkbox" aria-label={`Concluída — ${nome}`} checked={marcadas.has(chave)}
                          disabled={!progressoLido} aria-disabled={progresso.gravando || undefined}
                          onChange={(evento) => void progresso.salvar({
                            tipo: 'conquista', identificador: chave, concluida: evento.currentTarget.checked,
                          }, 'steam')} />
                        Concluída
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : <p role="status">{termo ? 'Nenhuma conquista encontrada.' : 'As conquistas deste jogo estão ocultas.'}</p>}
          </>
        )}
    </section>
  );
}
