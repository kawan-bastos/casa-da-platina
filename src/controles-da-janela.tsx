import { useCallback, useEffect, useRef, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Icone } from './inicio';
import { useTamanhoDaJanela } from './tamanho-da-janela';
import './controles-da-janela.css';

const janela = isTauri() ? getCurrentWindow() : null;

export function ControlesDaJanela({ lembrarTamanho, minimizarAoFechar }: {
  lembrarTamanho: boolean;
  minimizarAoFechar: boolean;
}) {
  const [estado, definirEstado] = useState({ maximizada: false, telaCheia: false });
  const [erro, definirErro] = useState(false);
  const ultimaConsulta = useRef(0);
  const erroAoLembrarTamanho = useTamanhoDaJanela(janela, lembrarTamanho);

  const consultarEstado = useCallback(async () => {
    if (!janela) return;
    const consulta = ++ultimaConsulta.current;
    const [maximizada, telaCheia] = await Promise.all([janela.isMaximized(), janela.isFullscreen()]);
    if (consulta === ultimaConsulta.current) definirEstado({ maximizada, telaCheia });
  }, []);

  const executar = useCallback(async (acao: () => Promise<void>) => {
    definirErro(false);
    try {
      await acao();
      await consultarEstado();
    } catch {
      definirErro(true);
    }
  }, [consultarEstado]);

  useEffect(() => {
    if (!janela) return;
    const janelaAtual = janela;
    function atualizar() { void consultarEstado().catch(() => definirErro(true)); }
    function alternarTelaCheia(evento: KeyboardEvent) {
      if (evento.key !== 'F11' || evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
      evento.preventDefault();
      if (!evento.repeat) void executar(async () => janelaAtual.setFullscreen(!await janelaAtual.isFullscreen()));
    }
    atualizar();
    window.addEventListener('resize', atualizar);
    window.addEventListener('keydown', alternarTelaCheia);
    return () => {
      ultimaConsulta.current += 1;
      window.removeEventListener('resize', atualizar);
      window.removeEventListener('keydown', alternarTelaCheia);
    };
  }, [consultarEstado, executar]);

  const rotulo = estado.telaCheia ? 'Sair da tela cheia' : estado.maximizada ? 'Restaurar janela' : 'Maximizar janela';
  const simbolo = estado.telaCheia || estado.maximizada ? 'restaurarJanela' : 'maximizarJanela';
  const rotuloAoFechar = minimizarAoFechar ? 'Recolher para a área de notificação' : 'Fechar janela';

  return (
    <>
      <span className="arrastar-janela" data-tauri-drag-region={janela && !estado.telaCheia ? true : undefined} aria-hidden="true" />
      <button className="botao-de-notificacoes" type="button" title="Notificações" aria-label="Notificações" disabled>
        <Icone nome="sino" />
      </button>
      {janela && <div className="controles-da-janela" role="group" aria-label="Controles da janela">
        <button type="button" title="Minimizar janela" aria-label="Minimizar janela"
          onClick={() => void executar(() => janela.minimize())}><Icone nome="minimizarJanela" /></button>
        <button type="button" title={estado.telaCheia ? `${rotulo} (F11)` : rotulo} aria-label={rotulo}
          onClick={() => void executar(async () => {
            if (await janela.isFullscreen()) await janela.setFullscreen(false);
            else await janela.toggleMaximize();
          })}><Icone nome={simbolo} /></button>
        <button className="fechar-janela" type="button" title={rotuloAoFechar} aria-label={rotuloAoFechar}
          onClick={() => void executar(() => minimizarAoFechar ? invoke('recolher_para_area_de_notificacao') : janela.close())}>
          <Icone nome="fecharJanela" />
        </button>
      </div>}
      {(erro || erroAoLembrarTamanho) && (
        <p className="erro-controles-da-janela" role="status">
          {erro ? 'Não foi possível controlar a janela.' : 'Não foi possível lembrar o tamanho da janela.'}
        </p>
      )}
    </>
  );
}
