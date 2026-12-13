import { useEffect, useRef, useState } from 'react';
import { mensagemDeErro } from './mensagem-de-erro';
import { aplicarAlteracaoAoProgresso, atualizarProgresso, lerProgresso, type AlteracaoProgresso, type ProgressoDoJogo } from './progresso';

type EstadoProgresso =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'pronto'; progresso: ProgressoDoJogo };

type OrigemDaAlteracao = 'mapa' | 'roteiro' | 'steam';

export function useProgressoDoJogo(identificadorJogo: string, carregar: boolean, preparar?: () => Promise<ProgressoDoJogo>) {
  const [estado, definirEstado] = useState<EstadoProgresso>({ estado: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [gravando, definirGravando] = useState(false);
  const gravacaoEmAndamento = useRef(false);
  const [aviso, definirAviso] = useState<{ origem: OrigemDaAlteracao; mensagem: string } | null>(null);

  useEffect(() => {
    if (!carregar) return;
    let vigente = true;
    (preparar ? preparar() : lerProgresso(identificadorJogo)).then(
      (progresso) => {
        if (vigente) definirEstado({ estado: 'pronto', progresso });
      },
      (erro: unknown) => {
        if (vigente) definirEstado({ estado: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível carregar o progresso.') });
      },
    );
    return () => { vigente = false; };
  }, [identificadorJogo, carregar, tentativa, preparar]);

  function recarregar() {
    definirEstado({ estado: 'carregando' });
    definirTentativa((atual) => atual + 1);
  }

  async function salvar(alteracao: AlteracaoProgresso, origem: OrigemDaAlteracao) {
    if (gravacaoEmAndamento.current || estado.estado !== 'pronto') return false;
    gravacaoEmAndamento.current = true;
    definirGravando(true);
    definirAviso(null);
    try {
      await atualizarProgresso(identificadorJogo, alteracao);
      definirEstado((atual) => atual.estado === 'pronto'
        ? { estado: 'pronto', progresso: aplicarAlteracaoAoProgresso(atual.progresso, alteracao) }
        : atual);
      return true;
    } catch (erro: unknown) {
      definirAviso({ origem, mensagem: mensagemDeErro(erro, 'Não foi possível salvar o progresso.') });
      return false;
    } finally {
      gravacaoEmAndamento.current = false;
      definirGravando(false);
    }
  }

  return { estado, gravando, aviso, recarregar, salvar };
}

export type ControleDoProgresso = ReturnType<typeof useProgressoDoJogo>;
