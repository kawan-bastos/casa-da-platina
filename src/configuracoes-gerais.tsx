import { useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { InicializacaoComWindows } from './inicializacao-windows';
import { lerPaginaDeAbertura, paginasDeAbertura, salvarPaginaDeAbertura } from './preferencias-gerais';

export function ConfiguracoesGerais({ lembrarTamanho, aoMudarLembranca, minimizarAoFechar, aoMudarMinimizacao,
  lembrarFiltros, aoMudarLembrancaDosFiltros, erroAoLembrarFiltros }: {
  lembrarTamanho: boolean;
  aoMudarLembranca: (lembrar: boolean) => void;
  minimizarAoFechar: boolean;
  aoMudarMinimizacao: (minimizar: boolean) => void;
  lembrarFiltros: boolean;
  aoMudarLembrancaDosFiltros: (lembrar: boolean) => void;
  erroAoLembrarFiltros: boolean;
}) {
  const [pagina, definirPagina] = useState(lerPaginaDeAbertura);
  const [erroAoSalvar, definirErroAoSalvar] = useState(false);
  const [erroDoTamanho, definirErroDoTamanho] = useState(false);
  const [erroDaMinimizacao, definirErroDaMinimizacao] = useState(false);
  const [erroAoSair, definirErroAoSair] = useState(false);
  const aplicativoNativo = isTauri();

  function escolherPagina(identificador: string) {
    const selecionada = paginasDeAbertura.find((opcao) => opcao.identificador === identificador);
    if (!selecionada) return;
    try {
      salvarPaginaDeAbertura(selecionada.identificador);
      definirPagina(selecionada);
      definirErroAoSalvar(false);
    } catch {
      definirErroAoSalvar(true);
    }
  }

  function mudarLembranca(lembrar: boolean) {
    try {
      aoMudarLembranca(lembrar);
      definirErroDoTamanho(false);
    } catch {
      definirErroDoTamanho(true);
    }
  }

  function mudarMinimizacao(minimizar: boolean) {
    try {
      aoMudarMinimizacao(minimizar);
      definirErroDaMinimizacao(false);
    } catch {
      definirErroDaMinimizacao(true);
    }
  }

  async function sairDoAplicativo() {
    definirErroAoSair(false);
    try {
      await getCurrentWindow().close();
    } catch {
      definirErroAoSair(true);
    }
  }

  return (
    <>
      <section className="grupo-de-preferencias-gerais" aria-labelledby="titulo-ao-abrir">
        <h3 id="titulo-ao-abrir">Ao abrir o aplicativo</h3>
        <label className="preferencia-geral">
          <span>Página de abertura</span>
          <select value={pagina.identificador} onChange={(evento) => escolherPagina(evento.currentTarget.value)}>
            {paginasDeAbertura.map(({ identificador, titulo }) => (
              <option key={identificador} value={identificador}>{titulo}</option>
            ))}
          </select>
        </label>
        {erroAoSalvar && <p role="alert" className="aviso aviso-erro">Não foi possível salvar a página de abertura neste dispositivo.</p>}
        <InicializacaoComWindows />
      </section>
      <section className="grupo-de-preferencias-gerais" aria-labelledby="titulo-comportamento-da-janela">
        <h3 id="titulo-comportamento-da-janela">Comportamento da janela</h3>
        <label className="preferencia-geral">
          <span>Lembrar tamanho da janela</span>
          <input className="interruptor-geral" type="checkbox" role="switch" checked={lembrarTamanho}
            onChange={(evento) => mudarLembranca(evento.currentTarget.checked)} />
        </label>
        {erroDoTamanho && <p role="alert" className="aviso aviso-erro">Não foi possível salvar a preferência de tamanho.</p>}
        <label className="preferencia-geral">
          <span>
            <span id="rotulo-minimizar-ao-fechar">Minimizar ao fechar</span>
            <small id="descricao-minimizar-ao-fechar">
              {aplicativoNativo ? 'Ao fechar, o app continua em segundo plano na área de notificação do Windows.' : 'Disponível no aplicativo para Windows.'}
            </small>
          </span>
          <input className="interruptor-geral" type="checkbox" role="switch"
            aria-labelledby="rotulo-minimizar-ao-fechar" aria-describedby="descricao-minimizar-ao-fechar"
            checked={minimizarAoFechar} disabled={!aplicativoNativo}
            onChange={(evento) => mudarMinimizacao(evento.currentTarget.checked)} />
        </label>
        {erroDaMinimizacao && <p role="alert" className="aviso aviso-erro">Não foi possível salvar a preferência de fechamento.</p>}
        {aplicativoNativo && (
          <button className="botao botao-secundario botao-sair-do-aplicativo" type="button" onClick={() => void sairDoAplicativo()}>
            Sair do aplicativo
          </button>
        )}
        {erroAoSair && <p role="alert" className="aviso aviso-erro">Não foi possível fechar o aplicativo.</p>}
      </section>
      <section className="grupo-de-preferencias-gerais" aria-labelledby="titulo-navegacao-geral">
        <h3 id="titulo-navegacao-geral">Navegação</h3>
        <label className="preferencia-geral">
          <span>
            <span id="rotulo-lembrar-filtros">Lembrar filtros</span>
            <small id="descricao-lembrar-filtros">Guarda os filtros do Catálogo e dos Guias ao fechar o aplicativo.</small>
          </span>
          <input className="interruptor-geral" type="checkbox" role="switch"
            aria-labelledby="rotulo-lembrar-filtros" aria-describedby="descricao-lembrar-filtros"
            checked={lembrarFiltros} onChange={(evento) => aoMudarLembrancaDosFiltros(evento.currentTarget.checked)} />
        </label>
        {erroAoLembrarFiltros && <p className="aviso aviso-erro" role="alert">Não foi possível guardar os filtros neste dispositivo.</p>}
        <label className="preferencia-geral">
          <span>Idioma</span>
          <select defaultValue="pt-BR">
            <option value="pt-BR">Português (Brasil)</option>
          </select>
        </label>
      </section>
    </>
  );
}
