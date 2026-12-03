import { useEffect, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { mensagemDeErro } from './mensagem-de-erro';

type EstadoDaInicializacao = {
  disponivel: boolean;
  ativa: boolean;
  bloqueada_pelo_windows: boolean;
};

export function InicializacaoComWindows() {
  const ambienteNativo = isTauri();
  const [estado, definirEstado] = useState<EstadoDaInicializacao>();
  const [ocupada, definirOcupada] = useState(false);
  const [erroDaConsulta, definirErroDaConsulta] = useState('');
  const [erroDaAlteracao, definirErroDaAlteracao] = useState('');

  useEffect(() => {
    if (!ambienteNativo || ocupada) return;
    let vigente = true;
    let ultimaConsulta = 0;

    function consultar() {
      const consulta = ++ultimaConsulta;
      void invoke<EstadoDaInicializacao>('ler_inicializacao_windows').then(
        (atual) => {
          if (!vigente || consulta !== ultimaConsulta) return;
          definirEstado(atual);
          definirErroDaConsulta('');
        },
        (erro: unknown) => {
          if (!vigente || consulta !== ultimaConsulta) return;
          definirErroDaConsulta(mensagemDeErro(erro, 'Não foi possível consultar a inicialização no Windows.'));
        },
      );
    }

    consultar();
    window.addEventListener('focus', consultar);
    return () => {
      vigente = false;
      window.removeEventListener('focus', consultar);
    };
  }, [ambienteNativo, ocupada]);

  async function alterar(ativar: boolean) {
    definirOcupada(true);
    definirErroDaAlteracao('');
    try {
      definirEstado(await invoke<EstadoDaInicializacao>('definir_inicializacao_windows', { ativar }));
    } catch (erro: unknown) {
      definirErroDaAlteracao(mensagemDeErro(erro, 'Não foi possível alterar a inicialização no Windows.'));
    } finally {
      definirOcupada(false);
    }
  }

  const bloqueada = estado?.bloqueada_pelo_windows;
  const descricao = !ambienteNativo || estado?.disponivel === false
    ? 'Disponível na versão instalada pelo instalador do Windows.'
    : bloqueada ? 'O Windows desativou esta entrada. Você pode reativá-la em Aplicativos de Inicialização.'
      : 'Abre o aplicativo ao entrar no Windows.';
  const erro = erroDaAlteracao || erroDaConsulta;

  return (
    <>
      <label className="linha-de-preferencia preferencia-de-inicializacao">
        <span>
          <span id="titulo-inicializacao-windows">Inicializar com o Windows</span>
          <small id="descricao-inicializacao-windows">{descricao}</small>
        </span>
        <input className="interruptor-geral" type="checkbox" role="switch" checked={estado?.ativa ?? false}
          aria-labelledby="titulo-inicializacao-windows" aria-describedby="descricao-inicializacao-windows"
          disabled={!estado?.disponivel || ocupada || Boolean(erroDaConsulta) || bloqueada}
          onChange={(evento) => void alterar(evento.currentTarget.checked)} />
      </label>
      {bloqueada && (
        <button type="button" className="botao botao-secundario remover-entrada-inicializacao" disabled={ocupada}
          onClick={() => void alterar(false)}>Remover entrada de inicialização</button>
      )}
      {erro && <p role="alert" className="aviso aviso-erro">{erro}</p>}
    </>
  );
}
