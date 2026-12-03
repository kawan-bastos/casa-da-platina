import { useState } from 'react';
import { InicializacaoComWindows } from './inicializacao-windows';
import { lerPaginaDeAbertura, paginasDeAbertura, salvarPaginaDeAbertura } from './preferencias-gerais';

export function ConfiguracoesGerais({ lembrarTamanho, aoMudarLembranca }: {
  lembrarTamanho: boolean;
  aoMudarLembranca: (lembrar: boolean) => void;
}) {
  const [pagina, definirPagina] = useState(lerPaginaDeAbertura);
  const [erroAoSalvar, definirErroAoSalvar] = useState(false);
  const [erroDoTamanho, definirErroDoTamanho] = useState(false);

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
      </section>
    </>
  );
}
