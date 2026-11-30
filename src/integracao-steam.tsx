import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BibliotecaImportada, dataSteam } from './biblioteca-steam';
import { Confirmacao } from './confirmacao';
import type { Pacote } from './pacotes';
import { atualizarSteam, desvincularSteam, lerErroSteam, lerSteam, vincularSteam, type ErroSteam, type ResultadoSteam, type SituacaoSteam } from './steam';
import './integracao-steam.css';

export const caminhoDaSteam = '#/steam';

type Estado = { tipo: 'carregando' } | { tipo: 'erro'; mensagem: string } | { tipo: 'pronto'; situacao: SituacaoSteam };
type Acao = 'vincular' | 'atualizar' | 'desvincular';
type Aviso = { tipo: 'sucesso' | 'erro'; mensagem: string };

export function IntegracaoSteam({ pacotes }: { pacotes: Pacote[] }) {
  const [estado, definirEstado] = useState<Estado>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [perfil, definirPerfil] = useState('');
  const [autorizado, definirAutorizado] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);
  const [acao, definirAcao] = useState<Acao | null>(null);
  const [confirmando, definirConfirmando] = useState(false);
  const [pausaAte, definirPausaAte] = useState(0);
  const emAndamento = useRef(false);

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
    if (!pausaAte) return;
    let temporizador: number;
    function aguardar() {
      const restante = pausaAte - Date.now();
      if (restante <= 0) definirPausaAte(0);
      else temporizador = window.setTimeout(aguardar, Math.min(restante, 2_147_483_647));
    }
    aguardar();
    return () => { window.clearTimeout(temporizador); };
  }, [pausaAte]);

  function avisarFalha(erro: ErroSteam, complemento = '') {
    const segundos = erro.tentar_novamente_em_segundos ?? 0;
    if (segundos > 0) definirPausaAte(Date.now() + segundos * 1000);
    definirAviso({ tipo: 'erro', mensagem: `${complemento}${erro.mensagem}` });
  }

  async function consultar(tipo: 'vincular' | 'atualizar') {
    if (estado.tipo !== 'pronto' || emAndamento.current || !estado.situacao.proxy_configurado || Date.now() < pausaAte) return;
    emAndamento.current = true;
    definirAcao(tipo);
    definirAviso(null);
    try {
      const resultado: ResultadoSteam = tipo === 'vincular' ? await vincularSteam(perfil.trim()) : await atualizarSteam();
      definirEstado({ tipo: 'pronto', situacao: { ...estado.situacao, importacao: resultado.importacao } });
      definirPerfil('');
      definirAutorizado(false);
      if (resultado.falhas_de_conquistas.length > 0) {
        const falhas = resultado.falhas_de_conquistas.map(({ erro }) => erro);
        const comPausa = falhas.find(({ tentar_novamente_em_segundos }) => tentar_novamente_em_segundos);
        avisarFalha(comPausa ?? falhas[0], 'Biblioteca atualizada. Algumas conquistas não puderam ser atualizadas. ');
      } else {
        definirAviso({ tipo: 'sucesso', mensagem: tipo === 'vincular' ? 'Perfil vinculado e biblioteca importada.' : 'Dados da Steam atualizados.' });
      }
    } catch (erro: unknown) {
      avisarFalha(lerErroSteam(erro, 'Não foi possível consultar a Steam.'), estado.situacao.importacao ? 'Os dados salvos continuam disponíveis. ' : '');
    } finally {
      emAndamento.current = false;
      definirAcao(null);
    }
  }

  function enviarPerfil(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (autorizado && perfil.trim()) void consultar('vincular');
  }

  async function confirmarDesvinculacao() {
    if (estado.tipo !== 'pronto' || emAndamento.current) return;
    emAndamento.current = true;
    definirAcao('desvincular');
    definirAviso(null);
    try {
      await desvincularSteam();
      definirEstado({ tipo: 'pronto', situacao: { ...estado.situacao, importacao: null } });
      definirAviso({ tipo: 'sucesso', mensagem: 'Perfil desvinculado. Os dados importados foram apagados deste computador.' });
    } catch (erro: unknown) {
      avisarFalha(lerErroSteam(erro, 'Não foi possível desvincular o perfil Steam.'));
    } finally {
      emAndamento.current = false;
      definirConfirmando(false);
      definirAcao(null);
    }
  }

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
  const consultaBloqueada = acao !== null || !configurado || pausaAte > 0;

  return (
    <div className="integracao-steam">
      <p className="estado-abertura descricao-steam">Integração experimental com dados públicos do seu perfil.</p>
      {aviso && <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</p>}
      <section className="painel painel-steam" aria-labelledby="titulo-perfil-steam">
        <h2 id="titulo-perfil-steam">{importacao ? 'Perfil vinculado' : 'Vincular perfil'}</h2>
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
          aoCancelar={() => definirConfirmando(false)} aoConfirmar={() => void confirmarDesvinculacao()} />
      )}
    </div>
  );
}
