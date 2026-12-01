import { useEffect, useState } from 'react';
import { mensagemDeErro } from './mensagem-de-erro';
import type { Pacote } from './pacotes';
import { lerProgressoDosJogos, type ProgressoDoJogo } from './progresso';

type Leitura =
  | { tipo: 'pronto'; progressos: ProgressoDoJogo[] }
  | { tipo: 'erro'; mensagem: string };

const semGuias: Leitura = { tipo: 'pronto', progressos: [] };

export function useProgressoDosGuias(guias: readonly Pacote[]) {
  const [tentativa, definirTentativa] = useState(0);
  const [leitura, definirLeitura] = useState<{ guias: readonly Pacote[]; tentativa: number; estado: Leitura } | null>(null);

  useEffect(() => {
    if (guias.length === 0) return;
    let vigente = true;
    lerProgressoDosJogos(guias.map(({ jogo }) => jogo.identificador)).then(
      (progressos) => { if (vigente) definirLeitura({ guias, tentativa, estado: { tipo: 'pronto', progressos } }); },
      (erro: unknown) => {
        if (vigente) definirLeitura({
          guias, tentativa, estado: { tipo: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível carregar o progresso local.') },
        });
      },
    );
    return () => { vigente = false; };
  }, [guias, tentativa]);

  return {
    estado: guias.length === 0 ? semGuias : leitura?.guias === guias && leitura.tentativa === tentativa ? leitura.estado : null,
    recarregar: () => definirTentativa((atual) => atual + 1),
  };
}
