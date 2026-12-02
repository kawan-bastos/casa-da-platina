import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { normalizarTextoDeBusca } from './busca';
import type { OrigemDaFicha } from './destinos-do-inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { caminhoDoPiloto } from './guia-publicado';
import { Icone } from './inicio';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import { identificadorDoProgressoSteam } from './progresso';
import { lerDefinicoesConquistasSteam, lerErroSteam, type DefinicaoConquistaSteam } from './steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import './conquistas-steam.css';

export type DefinicoesCarregadas = { jogo: DadosDoJogoOnline; dados: DefinicaoConquistaSteam[] };

const idTituloConquistasSteam = 'titulo-conquistas-steam';
const conquistaDeGwent = 'CARD_COLLECTOR';
const ordemDaPrevia = new Map([['PASSED_THE_TRIAL', 0], [conquistaDeGwent, 1]]);

type EstadoDasDefinicoes =
  | { tipo: 'carregando'; jogo: DadosDoJogoOnline }
  | { tipo: 'erro'; jogo: DadosDoJogoOnline; mensagem: string }
  | ({ tipo: 'pronto' } & DefinicoesCarregadas);

function chaveDaConquista(identificador: string) {
  const bytes = new TextEncoder().encode(identificador);
  return 'steam-' + Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function caminhoDasConquistasSteam({ conquista, origem }: { conquista?: DefinicaoConquistaSteam; origem?: OrigemDaFicha }) {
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

export function useMarcacoesSteam(idAplicativo: number, dados?: DefinicaoConquistaSteam[]) {
  const progresso = useProgressoDoJogo(identificadorDoProgressoSteam(idAplicativo), Boolean(dados?.length));
  const estado = progresso.estado;
  const marcadas = new Set(estado.estado === 'pronto' ? estado.progresso.conquistas_concluidas : []);
  const totalMarcadas = dados?.filter(({ identificador }) => marcadas.has(chaveDaConquista(identificador))).length ?? 0;
  return { progresso, marcadas, totalMarcadas };
}

type Propriedades = {
  jogo: DadosDoJogoOnline & { id_aplicativo_steam: 292030 };
  definicoes: ReturnType<typeof useDefinicoesSteam>;
  conquistaSelecionada: string | null;
  marcacoes: ReturnType<typeof useMarcacoesSteam>;
  resumida: boolean;
  origem?: OrigemDaFicha;
};

export function ConquistasSteam({ jogo, definicoes: { estado, consultar }, conquistaSelecionada, marcacoes, resumida, origem }: Propriedades) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [revelarOcultas, definirRevelarOcultas] = useState(false);
  const [busca, definirBusca] = useState('');
  const dados = estado?.tipo === 'pronto' ? estado.dados : undefined;
  const { progresso, marcadas } = marcacoes;
  const progressoLido = progresso.estado.estado === 'pronto';
  const temOcultas = dados?.some(({ oculta }) => oculta);
  const termo = normalizarTextoDeBusca(busca);
  const visiveis = dados?.filter(({ oculta, titulo, descricao, identificador }) => {
    if (oculta && (resumida || !revelarOcultas)) return false;
    return !termo || normalizarTextoDeBusca(`${titulo ?? identificador} ${descricao ?? ''}`).includes(termo);
  });
  const previa = resumida && !termo && visiveis ? [...visiveis].sort(
    (primeira, segunda) => (ordemDaPrevia.get(primeira.identificador) ?? 2) - (ordemDaPrevia.get(segunda.identificador) ?? 2),
  ) : visiveis;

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
    <section className={resumida ? 'definicoes-conquistas-steam previa-conquistas-steam' : 'painel definicoes-conquistas-steam'}
      aria-labelledby={idTituloConquistasSteam}>
      <header className="cabecalho-conquistas-steam">
        <h2 id={idTituloConquistasSteam} ref={titulo} tabIndex={-1}><Icone nome="trofeu" /> Conquistas Steam</h2>
        {Boolean(dados?.length) && (
          <div className="busca-conquistas-steam">
            <Icone nome="busca" />
            <input type="search" aria-label="Buscar conquistas Steam" value={busca} maxLength={120} placeholder="Buscar conquistas…"
              onChange={(evento) => definirBusca(evento.currentTarget.value)} />
          </div>
        )}
      </header>
      {!resumida && (
        <>
          <p>As marcações são salvas neste dispositivo.</p>
          {progressoLido && Boolean(dados?.length) && (
            <p className="total-conquistas-janela-estreita" role="status">{marcacoes.totalMarcadas} de {dados?.length} marcadas</p>
          )}
        </>
      )}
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
          resumida ? (
            <>
              {previa?.length ? (
                <ul className="lista-previa-steam">
                  {previa.slice(0, 2).map((conquista) => (
                    <li key={conquista.identificador}>
                      <a className="ficha-atalho" href={caminhoDasConquistasSteam({ conquista, origem })}>
                        <span className="icone-ficha-atalho">
                          <Icone nome={conquista.identificador === conquistaDeGwent ? 'cartas' : 'trofeu'} />
                        </span>
                        <strong>{conquista.titulo ?? conquista.identificador}</strong>
                        <Icone nome="avancar" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : <p role="status">{termo ? 'Nenhuma conquista encontrada.' : 'As conquistas deste jogo estão ocultas.'}</p>}
              {Boolean(visiveis && visiveis.length > 2) && (
                <a className="ligacao-inicio ver-todas-conquistas" href={caminhoDasConquistasSteam({ origem })}>
                  {termo ? 'Ver todos os resultados' : 'Ver todas as conquistas'} <Icone nome="avancar" />
                </a>
              )}
            </>
          ) : <>
            {temOcultas && (
              <label className="revelar-conquistas-steam">
                <input type="checkbox" checked={revelarOcultas} onChange={(evento) => definirRevelarOcultas(evento.currentTarget.checked)} />
                Revelar conquistas ocultas
              </label>
            )}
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
