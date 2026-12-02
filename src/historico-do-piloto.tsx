import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { fonteDoGuia } from './guia-publicado';
import { Icone } from './inicio';
import { acompanharConexao, lerConexao } from './integracao-steam';
import { lerAtualizacoesSteam, type AtualizacaoSteam } from './steam';

type Atualizacao = { versao: string; publicadaEm: string; resumo: string; fonte: string; trechoOriginal?: boolean };

const verificadas: readonly Atualizacao[] = [
  { versao: '5.02', publicadaEm: '2026-11-26',
    resumo: 'Corrige a aparição da carta do Zoltan em Velen e o prêmio do torneio de Gwent. No PC, melhora a iluminação e o desempenho com traçado de raios.',
    fonte: fonteDoGuia },
  { versao: '5.01', publicadaEm: '2026-10-08',
    resumo: 'Corrige a aplicação automática de óleos, animações de esquiva e ajustes de resolução dinâmica no PC.',
    fonte: 'https://www.thewitcher.com/us/en/news/52085/patch-5-01-for-the-witcher-3-wild-hunt-remastered-is-live' },
  { versao: '5.00c', publicadaEm: '2026-10-01',
    resumo: 'Corrige falhas ao salvar e carregar com caracteres especiais na pasta Documentos. Ajusta a dublagem e reverte uma alteração do HairWorks.',
    fonte: 'https://www.thewitcher.com/dk/en/news/52073/hotfix-5-00c-out-now-for-the-witcher-3-wild-hunt-remastered-on-pc' },
];

const dataEmPortugues = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
const compararVersao = new Intl.Collator('pt-BR', { numeric: true });
const chaveDoHistorico = 'casa-da-platina:292030:historico-de-atualizacoes';

function converterAtualizacao(dado: AtualizacaoSteam): Atualizacao | undefined {
  if (!dado || typeof dado.identificador !== 'string' || !/^\d{1,20}$/.test(dado.identificador)
      || typeof dado.versao !== 'string' || !/^(?:[5-9]|[1-9]\d)\.\d{1,3}[a-z]?$/.test(dado.versao)
      || typeof dado.publicada_em !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dado.publicada_em)
      || !Number.isFinite(Date.parse(dado.publicada_em)) || (dado.trecho != null && typeof dado.trecho !== 'string')) return;
  return {
    versao: dado.versao, publicadaEm: dado.publicada_em, trechoOriginal: Boolean(dado.trecho),
    resumo: dado.trecho || 'Resumo indisponível. Consulte as notas oficiais.',
    fonte: `https://store.steampowered.com/news/externalpost/steam_community_announcements/${dado.identificador}`,
  };
}

function lerNotasSalvas(): AtualizacaoSteam[] {
  try {
    const notas: unknown = JSON.parse(localStorage.getItem(chaveDoHistorico) ?? '[]');
    return Array.isArray(notas) ? notas : [];
  } catch {
    return [];
  }
}

function reunirNotas(anteriores: readonly AtualizacaoSteam[], novas: readonly AtualizacaoSteam[] = []) {
  const porVersao = new Map<string, AtualizacaoSteam>();
  for (const nota of [...anteriores, ...novas]) {
    if (!converterAtualizacao(nota) || verificadas.some(({ versao }) => versao === nota.versao)) continue;
    const anterior = porVersao.get(nota.versao);
    if (!anterior || nota.publicada_em >= anterior.publicada_em) porVersao.set(nota.versao, nota);
  }
  return [...porVersao.values()];
}

export function HistoricoDoPiloto({ idAplicativo }: { idAplicativo: number }) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const [notas, definirNotas] = useState(() => reunirNotas(lerNotasSalvas()));
  const [situacao, definirSituacao] = useState<'atualizando' | 'pronto' | 'erro'>('atualizando');
  const notasAtuais = useRef(notas);
  const emAndamento = useRef(false);
  const historico = [...verificadas, ...notas.map(converterAtualizacao).filter((nota) => nota !== undefined)]
    .sort((a, b) => b.publicadaEm.localeCompare(a.publicadaEm) || compararVersao.compare(b.versao, a.versao));

  const atualizar = useCallback(async () => {
    if (emAndamento.current || !lerConexao()) return;
    emAndamento.current = true;
    definirSituacao('atualizando');
    try {
      const dados = await lerAtualizacoesSteam(idAplicativo);
      const reunidas = reunirNotas(notasAtuais.current, dados);
      notasAtuais.current = reunidas;
      definirNotas(reunidas);
      try {
        localStorage.setItem(chaveDoHistorico, JSON.stringify(reunidas));
      } catch {
        // As notas continuam disponíveis nesta janela quando o armazenamento local está indisponível.
      }
      definirSituacao('pronto');
    } catch {
      definirSituacao('erro');
    } finally {
      emAndamento.current = false;
    }
  }, [idAplicativo]);

  useEffect(() => {
    if (!conectado) return;
    void atualizar();
    const intervalo = window.setInterval(() => {
      if (document.visibilityState === 'visible') void atualizar();
    }, 15 * 60_000);
    return () => window.clearInterval(intervalo);
  }, [atualizar, conectado]);

  return (
    <section className="secao-visao-jogo historico-visao-jogo" aria-labelledby="titulo-historico-jogo">
      <header>
        <h2 id="titulo-historico-jogo"><Icone nome="resumo" /> Histórico de atualizações</h2>
        <button className="botao botao-secundario" type="button" disabled={!conectado}
          aria-disabled={situacao === 'atualizando' || undefined} onClick={() => void atualizar()}>Buscar atualizações</button>
      </header>
      <p role="status" className="situacao-do-historico">
        {!conectado ? 'Sem conexão. Exibindo as notas disponíveis.'
          : situacao === 'atualizando' ? 'Consultando as notas oficiais…'
            : situacao === 'erro' ? 'Não foi possível atualizar agora. As notas anteriores continuam disponíveis.'
              : 'Notas oficiais da edição Remastered para PC (Steam).'}
      </p>
      <ol>
        {historico.map(({ versao, publicadaEm, resumo, fonte, trechoOriginal }) => (
          <li key={versao}>
            <div>
              <h3>Versão {versao}</h3>
              <time dateTime={publicadaEm}>{dataEmPortugues.format(new Date(publicadaEm))}</time>
            </div>
            <p>{trechoOriginal && <small>Trecho das notas oficiais · </small>}{resumo}</p>
            <a className="ligacao-inicio" href={fonte} target="_blank" rel="noopener noreferrer"
              aria-label={`Ler notas completas da versão ${versao} (abre em outra janela)`}>Ler notas completas <Icone nome="avancar" /></a>
          </li>
        ))}
      </ol>
    </section>
  );
}
