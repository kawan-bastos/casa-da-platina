import { useState } from 'react';
import type { EfeitosVisuais } from './preferencias-de-desempenho';

export function ConfiguracoesDesempenho({ efeitosVisuais, aoMudarEfeitos, rolagemAutomatica, aoMudarRolagem }: {
  efeitosVisuais: EfeitosVisuais;
  aoMudarEfeitos: (efeitos: EfeitosVisuais) => void;
  rolagemAutomatica: boolean;
  aoMudarRolagem: (ativa: boolean) => void;
}) {
  const [erroAoSalvar, definirErroAoSalvar] = useState(false);
  const [erroDaRolagem, definirErroDaRolagem] = useState(false);

  function mudarEfeitos(valor: string) {
    if (valor !== 'padrao' && valor !== 'reduzido') return;
    try {
      aoMudarEfeitos(valor);
      definirErroAoSalvar(false);
    } catch {
      definirErroAoSalvar(true);
    }
  }

  function mudarRolagem(ativa: boolean) {
    try {
      aoMudarRolagem(ativa);
      definirErroDaRolagem(false);
    } catch {
      definirErroDaRolagem(true);
    }
  }

  return (
    <section className="grupo-de-preferencias" aria-labelledby="titulo-efeitos-e-movimento">
      <h3 id="titulo-efeitos-e-movimento">Efeitos e movimento</h3>
      <label className="linha-de-preferencia">
        <span>
          <span id="rotulo-efeitos-visuais">Efeitos visuais</span>
          <small id="descricao-efeitos-visuais">O modo reduzido usa efeitos estáticos para diminuir o trabalho gráfico.</small>
        </span>
        <select aria-labelledby="rotulo-efeitos-visuais" aria-describedby="descricao-efeitos-visuais"
          value={efeitosVisuais} onChange={(evento) => mudarEfeitos(evento.currentTarget.value)}>
          <option value="padrao">Padrão</option>
          <option value="reduzido">Reduzido</option>
        </select>
      </label>
      {erroAoSalvar && <p className="aviso aviso-erro" role="alert">Não foi possível salvar os efeitos visuais neste dispositivo.</p>}
      <label className="linha-de-preferencia">
        <span>
          <span id="rotulo-rolagem-automatica">Rolagem automática no Catálogo</span>
          <small id="descricao-rolagem-automatica">As fileiras ficam paradas quando os efeitos estão no modo Reduzido ou o Windows pede menos movimento.</small>
        </span>
        <input className="interruptor-geral" type="checkbox" role="switch" aria-labelledby="rotulo-rolagem-automatica"
          aria-describedby="descricao-rolagem-automatica" checked={rolagemAutomatica}
          onChange={(evento) => mudarRolagem(evento.currentTarget.checked)} />
      </label>
      {erroDaRolagem && <p className="aviso aviso-erro" role="alert">Não foi possível salvar a preferência de rolagem neste dispositivo.</p>}
    </section>
  );
}
