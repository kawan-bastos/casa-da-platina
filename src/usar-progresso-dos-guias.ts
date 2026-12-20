import { useEffect, useState } from 'react';
import { mensagemDeErro } from './mensagem-de-erro';
import { lerProgressoDosJogos, type ProgressoDoJogo } from './progresso';

type Leitura =
  | { tipo: 'pronto'; progressos: ProgressoDoJogo[] }
  | { tipo: 'erro'; mensagem: string };

const semGuias: Leitura = { tipo: 'pronto', progressos: [] };

export function useLeituraDoProgresso(identificadores: string[]) {
  const [tentativa, definirTentativa] = useState(0);
  const [leitura, definirLeitura] = useState<{ identificadores: string[]; tentativa: number; estado: Leitura } | null>(null);

  useEffect(() => {
    if (identificadores.length === 0) return;
    let vigente = true;
    lerProgressoDosJogos(identificadores).then(
      (progressos) => { if (vigente) definirLeitura({ identificadores, tentativa, estado: { tipo: 'pronto', progressos } }); },
      (erro: unknown) => {
        if (vigente) definirLeitura({
          identificadores, tentativa, estado: { tipo: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível carregar o progresso local.') },
        });
      },
    );
    return () => { vigente = false; };
  }, [identificadores, tentativa]);

  return {
    estado: identificadores.length === 0 ? semGuias
      : leitura?.identificadores === identificadores && leitura.tentativa === tentativa ? leitura.estado : null,
    recarregar: () => definirTentativa((atual) => atual + 1),
  };
}
