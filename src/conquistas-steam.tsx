import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { normalizarTextoDeBusca } from './busca';
import type { OrigemDaFicha } from './destinos-do-inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { caminhoDoPiloto } from './guia-publicado';
import { Icone } from './inicio';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import { identificadorDoProgressoSteam } from './progresso';
import { useRastreamentoSteam } from './rastreamento-steam';
import { lerDefinicoesConquistasSteam, lerErroSteam, type DefinicaoConquistaSteam } from './steam';
import { useProgressoDoJogo } from './usar-progresso-do-jogo';
import { conquistaDesbloqueadaNaSteam } from './vinculos-com-a-steam';
import './conquistas-steam.css';

export type DefinicoesCarregadas = { jogo: DadosDoJogoOnline; dados: DefinicaoConquistaSteam[] };

const idTituloConquistasSteam = 'titulo-conquistas-steam';
const conquistaDeGwent = 'CARD_COLLECTOR';
const ordemDosDestaques = new Map([['PASSED_THE_TRIAL', 0], [conquistaDeGwent, 1]]);
const filtros = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'marcadas', rotulo: 'Marcadas' },
  { valor: 'pendentes', rotulo: 'Pendentes' },
] as const;
type Filtro = (typeof filtros)[number]['valor'];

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

function IconeDaConquista({ arquivo, idAplicativo }: { arquivo: string | null; idAplicativo: number }) {
  const [falhou, definirFalha] = useState(false);
  return (
    <span className="icone-ficha-atalho icone-conquista-steam">
      {arquivo && !falhou ? (
        <img src={`https://shared.fastly.steamstatic.com/community_assets/images/apps/${idAplicativo}/${arquivo}`}
          alt="" width={56} height={56} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onError={() => definirFalha(true)} />
      ) : <Icone nome="trofeu" />}
    </span>
  );
}

export function ConquistasSteam({ jogo, definicoes: { estado, consultar }, conquistaSelecionada, marcacoes, resumida, origem }: Propriedades) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const rastreamento = useRastreamentoSteam();
  const titulo = useRef<HTMLHeadingElement>(null);
  const filtroSelecionado = useRef<HTMLButtonElement>(null);
  const [semSpoilers, definirSemSpoilers] = useState(true);
  const [filtro, definirFiltro] = useState<Filtro>('todas');
  const [busca, definirBusca] = useState('');
  const dados = rastreamento.ativo ? rastreamento.estado?.definicoes : estado?.tipo === 'pronto' ? estado.dados : undefined;
  const desbloqueios = rastreamento.estado?.desbloqueios;
  const { progresso, marcadas } = marcacoes;
  const progressoLido = progresso.estado.estado === 'pronto';
  const podeFiltrar = rastreamento.ativo ? Boolean(desbloqueios) : progressoLido;
  const filtroAplicado = podeFiltrar ? filtro : 'todas';
  const estaDesbloqueada = (identificador: string) => conquistaDesbloqueadaNaSteam(desbloqueios, identificador);
  const temOcultas = dados?.some(({ oculta }) => oculta);
  const termo = normalizarTextoDeBusca(busca);
  const correspondentes = dados?.filter(({ identificador }) => resumida || filtroAplicado === 'todas'
    || (rastreamento.ativo ? estaDesbloqueada(identificador) : marcadas.has(chaveDaConquista(identificador))) === (filtroAplicado === 'marcadas'));
  const visiveis = correspondentes?.filter(({ oculta, titulo, descricao, identificador }) => {
    if (oculta && (resumida || semSpoilers)) return false;
    return !termo || normalizarTextoDeBusca(`${titulo ?? identificador} ${descricao ?? ''}`).includes(termo);
  });
  const ordenadas = !termo && visiveis ? [...visiveis].sort(
    (primeira, segunda) => (ordemDosDestaques.get(primeira.identificador) ?? 2) - (ordemDosDestaques.get(segunda.identificador) ?? 2),
  ) : visiveis;
  const protegidas = !resumida && semSpoilers && !termo ? correspondentes?.filter(({ oculta }) => oculta).length ?? 0 : 0;

  async function marcarConquista(identificador: string, campo: HTMLInputElement) {
    const salvou = await progresso.salvar({ tipo: 'conquista', identificador, concluida: campo.checked }, 'steam');
    if (salvou && filtro !== 'todas' && (document.activeElement === campo || document.activeElement === document.body)) {
      filtroSelecionado.current?.focus();
    }
  }

  useEffect(() => {
    if (rastreamento.estado?.situacao === 'inativo' && !estado && conectado) void consultar(jogo);
  }, [conectado, consultar, estado, jogo, rastreamento.estado?.situacao]);

  useEffect(() => {
    if (conquistaSelecionada !== null) titulo.current?.focus();
  }, [conquistaSelecionada]);

  useEffect(() => {
    if (!dados || !conquistaSelecionada || !/^steam-(?:[0-9a-f]{2}){1,128}$/.test(conquistaSelecionada)) return;
    const quadro = requestAnimationFrame(() => document.getElementById(conquistaSelecionada)?.focus());
    return () => cancelAnimationFrame(quadro);
  }, [conquistaSelecionada, dados]);

  return (
    <section className={resumida ? 'definicoes-conquistas-steam previa-conquistas-steam' : 'definicoes-conquistas-steam conquistas-steam-completas'}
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
      {rastreamento.ativo && rastreamento.progresso && (
        <p role="status">{rastreamento.progresso.marcados} de {rastreamento.progresso.total} desbloqueadas</p>
      )}
      {!rastreamento.ativo && !resumida && progressoLido && Boolean(dados?.length) && (
        <p className="total-conquistas-janela-estreita" role="status">{marcacoes.totalMarcadas} de {dados?.length} marcadas</p>
      )}
      {rastreamento.ativo && !dados?.length ? (
        <p role="status">Aguardando a lista de conquistas da instalação da Steam.</p>
      ) : !dados && !conectado ? (
        <p role="status">Conecte-se à internet para carregar as conquistas. Suas marcações ficam salvas neste dispositivo.</p>
      ) : !rastreamento.ativo && estado?.tipo === 'erro' ? (
        <>
          <p role="alert">{estado.mensagem}</p>
          <button className="botao botao-secundario" type="button" onClick={() => void consultar(jogo)}>Tentar novamente</button>
        </>
      ) : !dados ? <p role="status">Carregando conquistas da Steam…</p>
        : dados.length === 0 ? <p role="status">A Steam não retornou conquistas para este jogo.</p>
        : (
          resumida ? (
            <>
              {ordenadas?.length ? (
                <ul className="lista-previa-steam">
                  {ordenadas.slice(0, 2).map((conquista) => (
                    <li key={conquista.identificador}>
                      <a className="ficha-atalho" href={caminhoDasConquistasSteam({ conquista, origem })}>
                        <IconeDaConquista key={conquista.icone} arquivo={conquista.icone} idAplicativo={jogo.id_aplicativo_steam} />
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
            <div className="controles-conquistas-steam">
              <div className="filtros-conquistas-steam" role="group" aria-label="Situação das conquistas">
                {filtros.map(({ valor, rotulo }) => (
                  <button type="button" key={valor} aria-pressed={filtroAplicado === valor} onClick={() => definirFiltro(valor)}
                    ref={filtroAplicado === valor ? filtroSelecionado : undefined} disabled={valor !== 'todas' && !podeFiltrar}>
                    {rastreamento.ativo && valor === 'marcadas' ? 'Desbloqueadas' : rotulo}
                  </button>
                ))}
              </div>
              {temOcultas && (
                <label>
                  <input type="checkbox" checked={semSpoilers} onChange={(evento) => definirSemSpoilers(evento.currentTarget.checked)} />
                  Sem spoilers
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
            {Boolean(ordenadas?.length || protegidas) ? (
              <ul className="lista-conquistas-steam">
                {ordenadas?.map(({ identificador, titulo, descricao, icone }) => {
                  const chave = chaveDaConquista(identificador);
                  const nome = titulo ?? identificador;
                  const marcada = marcadas.has(chave);
                  return (
                    <li key={chave} id={chave} tabIndex={-1}>
                      <IconeDaConquista key={icone} arquivo={icone} idAplicativo={jogo.id_aplicativo_steam} />
                      <div>
                        <h3>{nome}</h3>
                        {descricao && <p>{descricao}</p>}
                        {rastreamento.ativo && desbloqueios && (
                          <small>{estaDesbloqueada(identificador) ? 'Desbloqueada na Steam' : 'Pendente na Steam'}</small>
                        )}
                      </div>
                      <label>
                        <input type="checkbox" aria-label={`Marcação manual de ${nome}`} checked={marcada}
                          disabled={!progressoLido} aria-disabled={progresso.gravando || undefined}
                          onChange={(evento) => void marcarConquista(chave, evento.currentTarget)} />
                        {progressoLido ? (marcada ? 'Marcada manualmente' : rastreamento.ativo ? 'Marcar manualmente' : 'Pendente') : 'Marcação indisponível'}
                      </label>
                    </li>
                  );
                })}
                {protegidas > 0 && (
                  <li className="conquistas-protegidas">
                    <span className="icone-ficha-atalho"><Icone nome="cadeado" /></span>
                    <h3>{protegidas === 1 ? '1 conquista oculta' : `${protegidas} conquistas ocultas`}</h3>
                    <span>Detalhes ocultos</span>
                  </li>
                )}
              </ul>
            ) : <p role="status">{termo ? 'Nenhuma conquista encontrada.'
              : filtroAplicado === 'marcadas' ? (rastreamento.ativo ? 'Nenhuma conquista desbloqueada.' : 'Nenhuma conquista marcada.')
                : 'Nenhuma conquista pendente.'}</p>}
          </>
        )}
    </section>
  );
}
