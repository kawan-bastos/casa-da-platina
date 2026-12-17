import { useEffect, useMemo, useState } from 'react';
import { mensagemDeErro } from './mensagem-de-erro';
import type { Pacote } from './pacotes';
import { aplicarAlteracaoAoProgresso, lerProgressoDosJogos, type AlteracaoProgresso, type ProgressoDoJogo } from './progresso';

type Leitura =
  | { tipo: 'pronto'; progressos: ProgressoDoJogo[] }
  | { tipo: 'erro'; mensagem: string };

const semGuias: Leitura = { tipo: 'pronto', progressos: [] };

export function useProgressoDosGuias(guias: readonly Pacote[]) {
  const identificadores = useMemo(() => guias.map(({ jogo }) => jogo.identificador), [guias]);
  return useLeituraDoProgresso(identificadores);
}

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

  function registrarAlteracaoConfirmada(identificadorDoJogo: string, alteracao: AlteracaoProgresso) {
    definirLeitura((atual) => {
      if (atual?.estado.tipo !== 'pronto') return atual;
      const indice = atual.identificadores.indexOf(identificadorDoJogo);
      if (indice < 0) return atual;
      const progressos = atual.estado.progressos.map((progresso, posicao) =>
        posicao === indice ? aplicarAlteracaoAoProgresso(progresso, alteracao) : progresso);
      return { ...atual, estado: { tipo: 'pronto', progressos } };
    });
  }

  return {
    estado: identificadores.length === 0 ? semGuias
      : leitura?.identificadores === identificadores && leitura.tentativa === tentativa ? leitura.estado : null,
    recarregar: () => definirTentativa((atual) => atual + 1),
    registrarAlteracaoConfirmada,
  };
}
