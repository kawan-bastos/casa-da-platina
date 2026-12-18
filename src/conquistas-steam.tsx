import { useCallback, useEffect, useRef, useState, type MouseEventHandler, type ReactNode } from 'react';
import { normalizarTextoDeBusca } from './busca';
import type { OrigemDaFicha } from './destinos-do-inicio';
import { caminhoDoPiloto } from './guia-publicado';
import { Icone } from './inicio';
import type { DadosDoJogoOnline } from './jogos-do-catalogo';
import { useRastreamentoSteam } from './rastreamento-steam';
import { lerDefinicoesConquistasSteam, lerErroSteam, type DefinicaoConquistaSteam } from './steam';
import { conquistaDesbloqueadaNaSteam } from './vinculos-com-a-steam';
import './conquistas-steam.css';
import { urlDoIconeDaConquista } from './url-do-icone-da-conquista';

export type DefinicoesCarregadas = { jogo: DadosDoJogoOnline; dados: DefinicaoConquistaSteam[] };

const idTituloConquistasSteam = 'titulo-conquistas-steam';
const conquistaDeGwent = 'CARD_COLLECTOR';
const ordemDosDestaques = new Map([['PASSED_THE_TRIAL', 0], [conquistaDeGwent, 1]]);
const filtros = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'alcancadas', rotulo: 'Alcançadas' },
  { valor: 'pendentes', rotulo: 'Pendentes' },
] as const;
export type FiltroDeConquistas = (typeof filtros)[number]['valor'];

type EstadoDasDefinicoes =
  | { tipo: 'carregando'; jogo: DadosDoJogoOnline }
  | { tipo: 'erro'; jogo: DadosDoJogoOnline; mensagem: string }
  | ({ tipo: 'pronto' } & DefinicoesCarregadas);

export function chaveDaConquista(identificador: string) {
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

  const consultar = useCallback(async (jogo: DadosDoJogoOnline & { id_aplicativo_steam: number }) => {
    if (emAndamento.current) return;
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
  jogo: DadosDoJogoOnline & { id_aplicativo_steam: number };
  definicoes?: ReturnType<typeof useDefinicoesSteam>;
  dadosIncluidos?: readonly DefinicaoConquistaSteam[];
  tituloDaSecao?: string;
  caminhoParaConquistas?: (conquista?: DefinicaoConquistaSteam) => string;
  aoAbrirLista?: () => void;
  progressoDeConsole?: ReadonlySet<string>;
  conquistaSelecionada: string | null;
  resumida: boolean;
  origem?: OrigemDaFicha;
};

export function BuscaDeConquistasDaFicha({ rotulo, valor, aoBuscar, placeholder = 'Buscar conquistas…' }: {
  rotulo: string; valor: string; aoBuscar: (valor: string) => void; placeholder?: string;
}) {
  return <div className="busca-conquistas-steam">
    <Icone nome="busca" />
    <input type="search" aria-label={rotulo} value={valor} maxLength={120} placeholder={placeholder}
      onChange={(evento) => aoBuscar(evento.currentTarget.value)} />
  </div>;
}

export function ControlesDeConquistasDaFicha({ filtro, aoFiltrar, podeFiltrar = true, spoilers }: {
  filtro: FiltroDeConquistas; aoFiltrar: (valor: FiltroDeConquistas) => void; podeFiltrar?: boolean;
  spoilers?: { ocultar: boolean; aoAlternar: (ocultar: boolean) => void };
}) {
  return <div className="controles-conquistas-steam">
    <div className="filtros-conquistas-steam" role="group" aria-label="Situação das conquistas">
      {filtros.map(({ valor, rotulo }) => <button type="button" key={valor} aria-pressed={filtro === valor}
        onClick={() => aoFiltrar(valor)} disabled={valor !== 'todas' && !podeFiltrar}>{rotulo}</button>)}
    </div>
    {spoilers && <label>
      <input type="checkbox" checked={spoilers.ocultar} onChange={(evento) => spoilers.aoAlternar(evento.currentTarget.checked)} />
      Sem spoilers
    </label>}
  </div>;
}

export function IconeDaConquista({ arquivo, idAplicativo = 0, publica = false, pendente = false }: {
  arquivo: string | null; idAplicativo?: number; publica?: boolean; pendente?: boolean;
}) {
  const [falhou, definirFalha] = useState(false);
  const url = publica ? arquivo : urlDoIconeDaConquista(arquivo, idAplicativo);
  useEffect(() => definirFalha(false), [url]);
  return (
    <span className={`icone-ficha-atalho icone-conquista-steam${pendente ? ' icone-conquista-pendente' : ''}`}>
      {url && !falhou ? (
        <img src={url}
          alt="" width={56} height={56} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onError={() => definirFalha(true)} />
      ) : <Icone nome="trofeu" />}
    </span>
  );
}

export function ListaDeConquistasDaFicha({ children }: { children: ReactNode }) {
  return <ul className="lista-conquistas-steam">{children}</ul>;
}

export function CartaoDeConquistaDoPasso({ href, titulo, descricao, icone, concluida, onClick }: {
  href: string; titulo: string; descricao: string; icone: ReactNode; concluida?: boolean; onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return <a className="cartao-conquista-do-passo" href={href} onClick={onClick}>
    {icone}<span><strong className={concluida ? 'objetivo-do-guia-concluido' : undefined}>{titulo}</strong>
      <span>{descricao}</span>{concluida && <small>Concluída</small>}</span>
  </a>;
}

export function CartaoDeConquistaDaFicha({ id, titulo, descricao, icone, recolhivel, children }: {
  id: string; titulo: string; descricao?: string | null; icone: ReactNode;
  recolhivel?: { situacao?: string; metadados?: ReactNode }; children?: ReactNode;
}) {
  if (recolhivel) {
    return <li className="cartao-conquista-recolhivel">
      <details>
        <summary id={id} className="cabecalho-conquista-recolhivel">
          {icone}
          <strong>{titulo}</strong>
          <span className="informacoes-conquista-recolhivel">
            {recolhivel.metadados}
            {recolhivel.situacao && <small>{recolhivel.situacao}</small>}
            <Icone nome="chevron" />
          </span>
        </summary>
        {children}
      </details>
    </li>;
  }
  return (
    <li id={id} tabIndex={-1}>
      {icone}
      <div>
        <h3>{titulo}</h3>
        {descricao && <p>{descricao}</p>}
        {children}
      </div>
    </li>
  );
}

export function ConquistasSteam({ jogo, definicoes, dadosIncluidos, conquistaSelecionada, resumida, origem,
  tituloDaSecao = 'Conquistas', caminhoParaConquistas, aoAbrirLista, progressoDeConsole }: Propriedades) {
  const rastreamento = useRastreamentoSteam(jogo.id_aplicativo_steam);
  const { estado, consultar } = definicoes ?? {};
  const caminho = caminhoParaConquistas ?? ((conquista?: DefinicaoConquistaSteam) => caminhoDasConquistasSteam({ conquista, origem }));
  const titulo = useRef<HTMLHeadingElement>(null);
  const [semSpoilers, definirSemSpoilers] = useState(true);
  const [filtro, definirFiltro] = useState<FiltroDeConquistas>('todas');
  const [busca, definirBusca] = useState('');
  const dados = dadosIncluidos ?? (rastreamento.estado?.definicoes.length ? rastreamento.estado.definicoes : estado?.tipo === 'pronto' ? estado.dados : undefined);
  const desbloqueios = progressoDeConsole ? undefined : rastreamento.estado?.desbloqueios;
  const podeFiltrar = Boolean(desbloqueios || progressoDeConsole?.size);
  const filtroAplicado = podeFiltrar ? filtro : 'todas';
  const estaDesbloqueada = (identificador: string) => progressoDeConsole?.has(identificador) ?? conquistaDesbloqueadaNaSteam(desbloqueios, identificador);
  const temOcultas = dados?.some(({ oculta }) => oculta);
  const termo = normalizarTextoDeBusca(busca);
  const correspondentes = dados?.filter(({ identificador }) => resumida || filtroAplicado === 'todas'
    || estaDesbloqueada(identificador) === (filtroAplicado === 'alcancadas'));
  const visiveis = correspondentes?.filter(({ oculta, titulo, descricao, identificador }) => {
    if (oculta && (resumida || semSpoilers)) return false;
    return !termo || normalizarTextoDeBusca(`${titulo ?? identificador} ${descricao ?? ''}`).includes(termo);
  });
  const ordenadas = !termo && visiveis ? [...visiveis].sort(
    (primeira, segunda) => (ordemDosDestaques.get(primeira.identificador) ?? 2) - (ordemDosDestaques.get(segunda.identificador) ?? 2),
  ) : visiveis;
  const protegidas = !resumida && semSpoilers && !termo ? correspondentes?.filter(({ oculta }) => oculta).length ?? 0 : 0;

  useEffect(() => {
    if (!dadosIncluidos && !estado) void consultar?.(jogo);
  }, [consultar, dadosIncluidos, estado, jogo]);

  useEffect(() => {
    if (conquistaSelecionada !== null) titulo.current?.focus();
    if (conquistaSelecionada) definirSemSpoilers(false);
  }, [conquistaSelecionada]);

  useEffect(() => {
    if (!dados || !conquistaSelecionada || !/^steam-(?:[0-9a-f]{2}){1,128}$/.test(conquistaSelecionada)) return;
    const quadro = requestAnimationFrame(() => document.getElementById(conquistaSelecionada)?.focus());
    return () => cancelAnimationFrame(quadro);
  }, [conquistaSelecionada, dados, semSpoilers]);

  return (
    <section className={resumida ? 'definicoes-conquistas-steam previa-conquistas-steam' : 'definicoes-conquistas-steam conquistas-steam-completas'}
      aria-labelledby={idTituloConquistasSteam}>
      <header className="cabecalho-conquistas-steam">
        <h2 id={idTituloConquistasSteam} ref={titulo} tabIndex={-1}><Icone nome="trofeu" /> {tituloDaSecao}</h2>
        {Boolean(dados?.length) && <BuscaDeConquistasDaFicha rotulo={`Buscar em ${tituloDaSecao}`} valor={busca} aoBuscar={definirBusca} />}
      </header>
      {!progressoDeConsole && rastreamento.ativo && rastreamento.progresso && (
        <p role="status">{rastreamento.progresso.marcados} de {rastreamento.progresso.total} desbloqueadas</p>
      )}
      {!dados && estado?.tipo === 'erro' ? (
        <>
          <p role="alert">{estado.mensagem}</p>
          <button className="botao botao-secundario" type="button" onClick={() => void consultar?.(jogo)}>Tentar novamente</button>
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
                      <a className="ficha-atalho" href={caminho(conquista)} onClick={aoAbrirLista}>
                        <IconeDaConquista key={conquista.icone} arquivo={conquista.icone} idAplicativo={jogo.id_aplicativo_steam} />
                        <strong>{conquista.titulo ?? conquista.identificador}</strong>
                        <Icone nome="avancar" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : <p role="status">{termo ? 'Nenhuma conquista encontrada.' : 'As conquistas deste jogo estão ocultas.'}</p>}
              {Boolean(visiveis && visiveis.length > 2) && (
                <a className="ligacao-inicio ver-todas-conquistas" href={caminho()} onClick={aoAbrirLista}>
                  {termo ? 'Ver todos os resultados' : 'Ver todas as conquistas'} <Icone nome="avancar" />
                </a>
              )}
            </>
          ) : <>
            <ControlesDeConquistasDaFicha filtro={filtroAplicado} aoFiltrar={definirFiltro} podeFiltrar={podeFiltrar}
              spoilers={temOcultas ? { ocultar: semSpoilers, aoAlternar: definirSemSpoilers } : undefined} />
            {Boolean(ordenadas?.length || protegidas) ? (
              <ListaDeConquistasDaFicha>
                {ordenadas?.map(({ identificador, titulo, descricao, icone }) => {
                  const chave = chaveDaConquista(identificador);
                  const nome = titulo ?? identificador;
                  return (
                    <CartaoDeConquistaDaFicha key={chave} id={chave} titulo={nome} descricao={descricao}
                      icone={<IconeDaConquista key={icone} arquivo={icone} idAplicativo={jogo.id_aplicativo_steam} />}>
                      {estaDesbloqueada(identificador) && (
                        <small>{progressoDeConsole ? 'Concluída' : 'Desbloqueada na Steam'}</small>
                      )}
                    </CartaoDeConquistaDaFicha>
                  );
                })}
                {protegidas > 0 && (
                  <li className="conquistas-protegidas">
                    <span className="icone-ficha-atalho"><Icone nome="cadeado" /></span>
                    <h3>{protegidas === 1 ? '1 conquista oculta' : `${protegidas} conquistas ocultas`}</h3>
                    <span>Detalhes ocultos</span>
                  </li>
                )}
              </ListaDeConquistasDaFicha>
            ) : <p role="status">{termo ? 'Nenhuma conquista encontrada.'
              : filtroAplicado === 'alcancadas' ? 'Nenhuma conquista alcançada.'
                : 'Nenhuma conquista pendente.'}</p>}
          </>
        )}
    </section>
  );
}
