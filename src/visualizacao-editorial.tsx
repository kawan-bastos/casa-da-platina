import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { ControlesDaJanela } from './controles-da-janela';
import type { ProblemaDoContrato } from './contrato-dos-guias/diagnosticos';
import { caminhoDaFichaOficial, destinoDoJogo, idDaFichaOficial } from './destinos-do-inicio';
import { FichaComEdicao } from './ficha-do-guia-oficial';
import { BarraDeNavegacao } from './inicio';
import { diagnosticoEditorial, lerRascunhoEditorial, type RascunhoEditorial } from './rascunho-editorial';
import './visualizacao-editorial.css';

function comunicar(erro?: ProblemaDoContrato) {
  void invoke('comunicar_visualizacao', { erro: erro ?? null });
}

function ErroEditorial({ erro }: { erro: ProblemaDoContrato }) {
  useEffect(() => comunicar(erro), [erro]);
  return <section className="estado-vazio" role="alert">
    <h1>Não foi possível abrir a visualização</h1>
    <p>{erro.mensagem}</p>
    <code>{erro.caminho}</code>
  </section>;
}

class LimiteDaFicha extends Component<{ children: ReactNode }, { erro?: ProblemaDoContrato }> {
  state: { erro?: ProblemaDoContrato } = {};

  static getDerivedStateFromError() {
    return { erro: diagnosticoEditorial(undefined) };
  }

  render() {
    return this.state.erro ? <ErroEditorial erro={this.state.erro} /> : this.props.children;
  }
}

function FichaEditorial({ rascunho }: { rascunho: RascunhoEditorial }) {
  const { entrada, dados, mapa } = rascunho;
  const titulo = useRef<HTMLHeadingElement>(null);
  const [caminho, definirCaminho] = useState(() => caminhoDaFichaOficial(entrada.id));
  useEffect(() => {
    function navegar() {
      const destino = window.location.hash;
      if (idDaFichaOficial(destino) === entrada.id) definirCaminho(destino);
      else window.history.replaceState(null, '', caminhoDaFichaOficial(entrada.id));
    }
    window.history.replaceState(null, '', caminhoDaFichaOficial(entrada.id));
    window.addEventListener('hashchange', navegar);
    comunicar();
    return () => window.removeEventListener('hashchange', navegar);
  }, [entrada.id]);

  return <FichaComEdicao id={entrada.id} entrada={entrada} dados={dados} editorial={{ mapa }}
    titulo={titulo} destino={destinoDoJogo(caminho)} caminhoDeVolta="" />;
}

export function VisualizacaoEditorial() {
  const [rascunho, definirRascunho] = useState<RascunhoEditorial>();
  const [erro, definirErro] = useState<ProblemaDoContrato>();
  useEffect(() => {
    void lerRascunhoEditorial().then(definirRascunho, (falha: unknown) => definirErro(diagnosticoEditorial(falha)));
  }, []);

  return <div className="estrutura-inicio visualizacao-editorial">
    <BarraDeNavegacao>
      <span>Visualização editorial</span>
      <button className="botao botao-secundario" type="button" onClick={() => void getCurrentWindow().close()}>
        Sair da prévia
      </button>
      <ControlesDaJanela lembrarTamanho={false} minimizarAoFechar={false} mostrarNotificacoes={false} />
    </BarraDeNavegacao>
    <main className="pagina-inicio pagina-ficha">
      {erro ? <ErroEditorial erro={erro} /> : rascunho
        ? <LimiteDaFicha><FichaEditorial rascunho={rascunho} /></LimiteDaFicha>
        : <p role="status">Abrindo rascunho…</p>}
    </main>
  </div>;
}
