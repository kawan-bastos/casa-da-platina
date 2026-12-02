import { useEffect, useRef, useState } from 'react';
import { mensagemDeErro } from './mensagem-de-erro';
import { atualizarProgresso, lerProgresso, type AlteracaoProgresso, type ProgressoDoJogo } from './progresso';

type EstadoProgresso =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string }
  | { estado: 'pronto'; progresso: ProgressoDoJogo };

type OrigemDaAlteracao = 'mapa' | 'roteiro' | 'steam';

function atualizarMarcacao(marcados: string[], identificador: string, concluido: boolean) {
  if (!concluido) return marcados.filter((marcado) => marcado !== identificador);
  return marcados.includes(identificador) ? marcados : [...marcados, identificador];
}

function aplicarAlteracao(progresso: ProgressoDoJogo, alteracao: AlteracaoProgresso): ProgressoDoJogo {
  switch (alteracao.tipo) {
    case 'etapa_atual':
      return { ...progresso, etapa_atual: alteracao.identificador };
    case 'conquista':
      return {
        ...progresso,
        conquistas_concluidas: atualizarMarcacao(progresso.conquistas_concluidas, alteracao.identificador, alteracao.concluida),
      };
    case 'item_de_lista':
      return {
        ...progresso,
        itens_concluidos: atualizarMarcacao(progresso.itens_concluidos, alteracao.identificador, alteracao.concluido),
      };
    case 'modo_spoilers':
      return { ...progresso, modo_spoilers: alteracao.modo };
  }
}

export function useProgressoDoJogo(identificadorJogo: string, carregar: boolean) {
  const [estado, definirEstado] = useState<EstadoProgresso>({ estado: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [gravando, definirGravando] = useState(false);
  const gravacaoEmAndamento = useRef(false);
  const [aviso, definirAviso] = useState<{ origem: OrigemDaAlteracao; mensagem: string } | null>(null);

  useEffect(() => {
    if (!carregar) return;
    let vigente = true;
    lerProgresso(identificadorJogo).then(
      (progresso) => {
        if (vigente) definirEstado({ estado: 'pronto', progresso });
      },
      (erro: unknown) => {
        if (vigente) definirEstado({ estado: 'erro', mensagem: mensagemDeErro(erro, 'Não foi possível carregar o progresso.') });
      },
    );
    return () => { vigente = false; };
  }, [identificadorJogo, carregar, tentativa]);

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
        ? { estado: 'pronto', progresso: aplicarAlteracao(atual.progresso, alteracao) }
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
