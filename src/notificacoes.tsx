import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { acompanharHistoricoDeNotificacoes, lerHistoricoDeNotificacoes, marcarNotificacoesComoLidas } from './historico-de-notificacoes';
import { Icone } from './inicio';
import { consultarNotificacoesDeConteudo } from './notificacoes-de-conteudo';
import './notificacoes.css';

const formatoDoHorario = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const intervaloDeConsulta = 5 * 60 * 1000;
const iconesDaNotificacao = { steam: 'trofeu', guia: 'livro', aplicativo: 'atualizacoes' } as const;
const filtrosDoHistorico = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'nao-lidas', rotulo: 'Não lidas' },
] as const;

export function Notificacoes() {
  const [aberto, definirAberto] = useState(false);
  const [filtro, definirFiltro] = useState<(typeof filtrosDoHistorico)[number]['valor']>('todas');
  const [erroDeLeitura, definirErroDeLeitura] = useState(false);
  const sino = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLElement>(null);
  const areaDoHistorico = useRef<HTMLDivElement>(null);
  const filtroAtivo = useRef<HTMLButtonElement>(null);
  const idPainel = useId();
  const idTitulo = useId();
  const notificacoes = useSyncExternalStore(acompanharHistoricoDeNotificacoes, lerHistoricoDeNotificacoes);
  const naoLidas = notificacoes.filter(({ lida }) => !lida);
  const visiveis = filtro === 'nao-lidas' ? naoLidas : notificacoes;
  const quantidadeNaoLida = `${naoLidas.length} ${naoLidas.length === 1 ? 'não lida' : 'não lidas'}`;

  function marcarComoLida(identificador?: string) {
    try {
      marcarNotificacoesComoLidas(identificador);
      definirErroDeLeitura(false);
      const foco = identificador === undefined ? filtroAtivo.current : areaDoHistorico.current;
      foco?.focus({ preventScroll: true });
    } catch {
      definirErroDeLeitura(true);
    }
  }

  useEffect(() => {
    function consultar() { void consultarNotificacoesDeConteudo(); }
    consultar();
    window.addEventListener('focus', consultar);
    window.addEventListener('online', consultar);
    const intervalo = window.setInterval(consultar, intervaloDeConsulta);
    return () => {
      window.removeEventListener('focus', consultar);
      window.removeEventListener('online', consultar);
      window.clearInterval(intervalo);
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    void consultarNotificacoesDeConteudo();

    function fecharAoClicarFora(evento: MouseEvent) {
      const caminho = evento.composedPath();
      if (sino.current && caminho.includes(sino.current)) return;
      if (painel.current && caminho.includes(painel.current)) return;
      definirAberto(false);
    }

    function fecharPeloTeclado(evento: KeyboardEvent) {
      if (evento.key !== 'Escape' || evento.defaultPrevented || document.querySelector('dialog:modal')) return;
      evento.preventDefault();
      definirAberto(false);
      sino.current?.focus({ preventScroll: true });
    }

    document.addEventListener('click', fecharAoClicarFora, true);
    document.addEventListener('keydown', fecharPeloTeclado);
    return () => {
      document.removeEventListener('click', fecharAoClicarFora, true);
      document.removeEventListener('keydown', fecharPeloTeclado);
    };
  }, [aberto]);

  return (
    <>
      <button ref={sino} className="botao-de-notificacoes" type="button" title="Notificações"
        data-nao-lidas={naoLidas.length > 0 || undefined}
        aria-label={`Notificações, ${quantidadeNaoLida}`} aria-expanded={aberto} aria-controls={idPainel}
        onClick={() => definirAberto((atual) => !atual)}>
        <Icone nome="sino" />
      </button>
      <section ref={painel} id={idPainel} className="painel-de-notificacoes" aria-labelledby={idTitulo} hidden={!aberto}>
        <div className="cabecalho-de-notificacoes">
          <div className="linha-de-titulo-das-notificacoes">
            <h2 id={idTitulo}>Notificações</h2>
            <button type="button" className="acao-da-notificacao" disabled={naoLidas.length === 0}
              onClick={() => marcarComoLida()}>Marcar todas como lidas</button>
          </div>
          <div className="filtros-das-notificacoes" role="group" aria-label="Filtrar notificações">
            {filtrosDoHistorico.map(({ valor, rotulo }) => (
              <button key={valor} type="button" ref={filtro === valor ? filtroAtivo : undefined}
                aria-pressed={filtro === valor} onClick={() => {
                  definirFiltro(valor);
                  if (areaDoHistorico.current) areaDoHistorico.current.scrollTop = 0;
                }}>{rotulo}</button>
            ))}
          </div>
          {erroDeLeitura && <p className="erro-de-leitura-das-notificacoes" role="alert">Não foi possível salvar as marcações de leitura.</p>}
        </div>
        <div ref={areaDoHistorico} className="historico-de-notificacoes" tabIndex={0} role="region" aria-label="Histórico de notificações">
          {visiveis.length > 0 ? (
            <ul className="lista-de-notificacoes">
              {visiveis.map(({ identificador, tipo, titulo, detalhes, criadaEm, lida, destino }) => (
                <li key={identificador} className="notificacao" data-nao-lida={!lida || undefined}>
                  <Icone nome={iconesDaNotificacao[tipo]} />
                  <div className="conteudo-da-notificacao">
                    <div className="linha-de-titulo-da-notificacao">
                      <h3>{titulo}</h3>
                      <time dateTime={new Date(criadaEm).toISOString()}>{formatoDoHorario.format(criadaEm)}</time>
                    </div>
                    <p>{detalhes}</p>
                    {(!lida || destino) && (
                      <div className="acoes-da-notificacao">
                        {!lida && <button className="acao-da-notificacao" type="button"
                          aria-label={`Marcar como lida a notificação ${titulo}`}
                          onClick={() => marcarComoLida(identificador)}>Marcar como lida</button>}
                        {destino && <a className="acao-da-notificacao" href={destino} aria-label={`Ver detalhes de ${titulo}`}
                          onClick={() => definirAberto(false)}>Ver detalhes</a>}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="notificacoes-vazias" role="status">
            {notificacoes.length === 0 ? 'Nenhuma notificação por enquanto.' : 'Você está em dia. Nenhuma notificação não lida.'}
          </p>}
        </div>
      </section>
    </>
  );
}
