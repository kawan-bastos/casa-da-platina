import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { BibliotecaImportada, dataSteam } from './biblioteca-steam';
import { Confirmacao } from './confirmacao';
import type { Pacote } from './pacotes';
import { atualizarSteam, definirAtualizacaoAutomaticaSteam, desvincularSteam, lerErroSteam, lerSteam, vincularSteam, type ErroSteam, type SituacaoSteam } from './steam';
import { agendarSteam, intervaloDaAtualizacaoAutomatica } from './temporizacao-steam';
import './integracao-steam.css';

export const caminhoDaSteam = '#/steam';

type Estado = { tipo: 'carregando' } | { tipo: 'erro'; mensagem: string } | { tipo: 'pronto'; situacao: SituacaoSteam };
type Consulta = 'vincular' | 'atualizar' | 'automatica';
type Acao = Exclude<Consulta, 'automatica'> | 'desvincular' | 'preferencia';
type Aviso = { tipo: 'sucesso' | 'erro'; mensagem: string };

export function acompanharConexao(notificar: () => void) {
  window.addEventListener('online', notificar);
  window.addEventListener('offline', notificar);
  return () => {
    window.removeEventListener('online', notificar);
    window.removeEventListener('offline', notificar);
  };
}

export function lerConexao() {
  return navigator.onLine;
}

export function IntegracaoSteam({ visivel, pacotes }: { visivel: boolean; pacotes: Pacote[] }) {
  const conectado = useSyncExternalStore(acompanharConexao, lerConexao);
  const [estado, definirEstado] = useState<Estado>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [perfil, definirPerfil] = useState('');
  const [autorizado, definirAutorizado] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);
  const [acao, definirAcao] = useState<Acao | null>(null);
  const [confirmando, definirConfirmando] = useState(false);
  const [pausaAte, definirPausaAte] = useState(0);
  const [proximaAutomatica, definirProximaAutomatica] = useState(0);
  const [atualizandoAutomaticamente, definirAtualizandoAutomaticamente] = useState(false);
  const emAndamento = useRef(false);
  const consultaAutomatica = useRef(false);
  const geracaoDasConsultas = useRef(0);

  useEffect(() => {
    let vigente = true;
    lerSteam().then(
      (situacao) => { if (vigente) definirEstado({ tipo: 'pronto', situacao }); },
      (erro: unknown) => {
        if (vigente) definirEstado({ tipo: 'erro', mensagem: lerErroSteam(erro, 'Não foi possível abrir os dados locais da Steam.').mensagem });
      },
    );
    return () => { vigente = false; };
  }, [tentativa]);

  useEffect(() => {
    if (pausaAte) return agendarSteam(pausaAte, () => definirPausaAte(0));
  }, [pausaAte]);

  useEffect(() => {
    if (!visivel) definirConfirmando(false);
  }, [visivel]);

  const avisarFalha = useCallback((erro: ErroSteam, complemento = '') => {
    const segundos = erro.tentar_novamente_em_segundos ?? 0;
    if (segundos > 0) definirPausaAte((atual) => Math.max(atual, Date.now() + segundos * 1000));
    definirAviso({ tipo: 'erro', mensagem: `${complemento}${erro.mensagem}` });
  }, []);

  const consultar = useCallback(async (tipo: Consulta, perfilInformado = '') => {
    if (estado.tipo !== 'pronto' || emAndamento.current || consultaAutomatica.current
        || !estado.situacao.proxy_configurado || !lerConexao() || Date.now() < pausaAte) return;
    const automatica = tipo === 'automatica';
    const geracao = geracaoDasConsultas.current;
    if (automatica) {
      if (!estado.situacao.importacao?.atualizacao_automatica) return;
      consultaAutomatica.current = true;
      definirAtualizandoAutomaticamente(true);
    } else {
      emAndamento.current = true;
      definirAcao(tipo);
    }
    definirAviso(null);
    try {
      const resultado = tipo === 'vincular' ? await vincularSteam(perfilInformado) : await atualizarSteam(automatica);
      if (geracao !== geracaoDasConsultas.current) return;
      definirEstado({ tipo: 'pronto', situacao: { ...estado.situacao, importacao: resultado.importacao } });
      if (tipo === 'vincular') {
        definirPerfil('');
        definirAutorizado(false);
      }
      if (resultado.falhas_de_conquistas.length > 0) {
        const falhas = resultado.falhas_de_conquistas.map(({ erro }) => erro);
        const comPausa = falhas.find(({ tentar_novamente_em_segundos }) => tentar_novamente_em_segundos);
        const resumo = automatica ? 'Algumas conquistas não puderam ser atualizadas. ' : 'Biblioteca atualizada. Algumas conquistas não puderam ser atualizadas. ';
        avisarFalha(comPausa ?? falhas[0], resumo);
      } else if (!automatica) {
        definirAviso({ tipo: 'sucesso', mensagem: tipo === 'vincular' ? 'Perfil vinculado e biblioteca importada.' : 'Dados da Steam atualizados.' });
      }
    } catch (erro: unknown) {
      if (geracao === geracaoDasConsultas.current) {
        const falha = lerErroSteam(erro, 'Não foi possível consultar a Steam.');
        if (['atualizacao_automatica_desativada', 'perfil_nao_vinculado', 'vinculo_alterado'].includes(falha.codigo)) {
          const situacao = await lerSteam().catch(() => null);
          if (situacao && geracao === geracaoDasConsultas.current) definirEstado({ tipo: 'pronto', situacao });
        }
        if (geracao === geracaoDasConsultas.current) {
          const manteveCache = estado.situacao.importacao && falha.codigo !== 'vinculo_alterado' && falha.codigo !== 'perfil_nao_vinculado';
          avisarFalha(falha, manteveCache ? 'Os dados salvos continuam disponíveis. ' : '');
        }
      }
    } finally {
      if (geracao === geracaoDasConsultas.current) definirProximaAutomatica(Date.now() + intervaloDaAtualizacaoAutomatica);
      if (automatica) {
        consultaAutomatica.current = false;
        definirAtualizandoAutomaticamente(false);
      } else {
        emAndamento.current = false;
        definirAcao(null);
      }
    }
  }, [avisarFalha, estado, pausaAte]);

  const automaticaAtiva = estado.tipo === 'pronto' && estado.situacao.proxy_configurado && estado.situacao.importacao?.atualizacao_automatica;
  useEffect(() => {
    if (!conectado || !automaticaAtiva || acao || atualizandoAutomaticamente) return;
    return agendarSteam(Math.max(proximaAutomatica, pausaAte), () => void consultar('automatica'));
  }, [acao, automaticaAtiva, atualizandoAutomaticamente, conectado, consultar, pausaAte, proximaAutomatica]);

  function enviarPerfil(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (autorizado && perfil.trim()) void consultar('vincular', perfil.trim());
  }

  async function alterarVinculo(tipo: 'desvincular' | 'preferencia', ativada = false) {
    if (estado.tipo !== 'pronto' || emAndamento.current || !estado.situacao.importacao) return;
    const idSteam64 = estado.situacao.importacao.id_steam64;
    emAndamento.current = true;
    geracaoDasConsultas.current += 1;
    definirAcao(tipo);
    definirAviso(null);
    try {
      if (tipo === 'desvincular') {
        await desvincularSteam();
        definirEstado({ tipo: 'pronto', situacao: { ...estado.situacao, importacao: null } });
        definirAviso({ tipo: 'sucesso', mensagem: 'Perfil desvinculado. Os dados importados foram apagados deste computador.' });
      } else {
        const importacao = await definirAtualizacaoAutomaticaSteam(idSteam64, ativada);
        definirEstado({ tipo: 'pronto', situacao: { ...estado.situacao, importacao } });
        if (ativada) definirProximaAutomatica(0);
      }
    } catch (erro: unknown) {
      const padrao = tipo === 'desvincular' ? 'Não foi possível desvincular o perfil Steam.' : 'Não foi possível salvar a preferência da Steam.';
      avisarFalha(lerErroSteam(erro, padrao));
    } finally {
      emAndamento.current = false;
      definirConfirmando(false);
      definirAcao(null);
    }
  }

  if (!visivel) return null;
  if (estado.tipo === 'carregando') return <p className="estado-abertura" role="status">Carregando integração Steam…</p>;
  if (estado.tipo === 'erro') return (
    <section className="estado-vazio">
      <h2>Dados locais da Steam indisponíveis</h2>
      <p role="alert">{estado.mensagem}</p>
      <button className="botao botao-secundario" type="button" onClick={() => {
        definirEstado({ tipo: 'carregando' });
        definirTentativa((atual) => atual + 1);
      }}>Tentar novamente</button>
    </section>
  );

  const { importacao, proxy_configurado: configurado } = estado.situacao;
  const consultaBloqueada = acao !== null || atualizandoAutomaticamente || !configurado || !conectado || pausaAte > 0;

  return (
    <div className="integracao-steam">
      <p className="estado-abertura descricao-steam">Integração experimental com dados públicos do seu perfil.</p>
      {aviso && <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</p>}
      <section className="painel painel-steam" aria-labelledby="titulo-perfil-steam">
        <h2 id="titulo-perfil-steam">{importacao ? 'Perfil vinculado' : 'Vincular perfil'}</h2>
        {!conectado && <p role="status">
          Sem conexão de rede. Vincular ou atualizar o perfil exige internet.
          {importacao && ' A biblioteca e as conquistas salvas continuam disponíveis.'}
        </p>}
        {!configurado && <p>O proxy Steam ainda não está configurado nesta instalação.</p>}
        {importacao ? (
          <>
            <dl className="metadados metadados-steam">
              <div><dt>SteamID64</dt><dd>{importacao.id_steam64}</dd></div>
              <div><dt>Última atualização da biblioteca</dt><dd>{dataSteam(importacao.biblioteca.atualizada_em)}</dd></div>
            </dl>
            <div className="acoes-steam">
              <button className="botao botao-principal" type="button" disabled={consultaBloqueada} onClick={() => void consultar('atualizar')}>
                {acao === 'atualizar' ? 'Atualizando…' : 'Atualizar dados da Steam'}
              </button>
              <button className="botao botao-remocao" type="button" disabled={acao !== null} onClick={() => definirConfirmando(true)}>
                Desvincular perfil
              </button>
            </div>
            <label className="consentimento-steam">
              <input type="checkbox" checked={importacao.atualizacao_automatica} aria-describedby="descricao-automatica-steam"
                disabled={acao !== null}
                onChange={(evento) => void alterarVinculo('preferencia', evento.currentTarget.checked)} />
              Atualizar conquistas automaticamente
            </label>
            <p id="descricao-automatica-steam">Com o aplicativo aberto, conexão de rede e proxy configurado, consulte conquistas dos jogos da biblioteca com pacote instalado.</p>
            {atualizandoAutomaticamente && <p role="status">Atualizando conquistas em segundo plano…</p>}
          </>
        ) : (
          <form className="formulario-steam" onSubmit={enviarPerfil}>
            <p id="privacidade-steam">Informe o seu perfil público. O aplicativo consulta a biblioteca e as conquistas pelo proxy da integração e salva os dados neste computador.</p>
            <label className="campo">
              SteamID64 ou URL do perfil
              <input value={perfil} onChange={(evento) => definirPerfil(evento.currentTarget.value)} required
                autoComplete="off" spellCheck={false} maxLength={128} disabled={!configurado || acao !== null}
                aria-describedby="privacidade-steam" placeholder="https://steamcommunity.com/id/seu-perfil" />
            </label>
            <label className="consentimento-steam">
              <input checked={autorizado} onChange={(evento) => definirAutorizado(evento.currentTarget.checked)} type="checkbox" required disabled={!configurado || acao !== null} />
              Autorizo a consulta dos dados públicos do meu perfil.
            </label>
            <button className="botao botao-principal" type="submit" disabled={consultaBloqueada || !autorizado || !perfil.trim()}>
              {acao === 'vincular' ? 'Importando…' : 'Vincular e importar'}
            </button>
          </form>
        )}
        {pausaAte > 0 && <p>Aguarde o fim do intervalo para consultar a Steam novamente.</p>}
      </section>

      {importacao && <BibliotecaImportada importacao={importacao} pacotes={pacotes} />}
      {confirmando && (
        <Confirmacao titulo="Desvincular perfil Steam?"
          descricao="Os dados importados da Steam serão apagados deste computador. Seu progresso manual e seus checklists serão mantidos."
          textoAcao={acao === 'desvincular' ? 'Desvinculando…' : 'Desvincular'} ocupado={acao === 'desvincular'}
          aoCancelar={() => definirConfirmando(false)} aoConfirmar={() => void alterarVinculo('desvincular')} />
      )}
    </div>
  );
}
