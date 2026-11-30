import { useId } from 'react';
import type { ModoSpoilers } from './progresso';

const nomesDosModosDeSpoiler: Record<ModoSpoilers, string> = {
  sem_spoilers: 'Sem spoilers',
  baseado_no_progresso: 'Baseado no progresso',
  completo: 'Completo',
};

type Propriedades = {
  modo: ModoSpoilers;
  gravando: boolean;
  aoAlterar: (modo: ModoSpoilers) => void;
};

export function SeletorDeSpoilers({ modo, gravando, aoAlterar }: Propriedades) {
  const identificadorDescricao = useId();
  const dependeDaEtapa = modo === 'baseado_no_progresso';
  return (
    <div>
      <label className="campo">
        Modo de spoilers
        <select value={modo} disabled={gravando} aria-describedby={dependeDaEtapa ? identificadorDescricao : undefined}
          onChange={(evento) => aoAlterar(evento.currentTarget.value as ModoSpoilers)}>
          {Object.entries(nomesDosModosDeSpoiler).map(([opcao, nome]) => <option key={opcao} value={opcao}>{nome}</option>)}
        </select>
      </label>
      {dependeDaEtapa && <p className="explicacao-modo-spoilers" id={identificadorDescricao}>Revela detalhes até a etapa salva.</p>}
    </div>
  );
}
