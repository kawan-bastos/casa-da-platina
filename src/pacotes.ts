import { invoke, isTauri } from '@tauri-apps/api/core';

export type TipoConteudo = 'nota' | 'referencia';

export const nomesDosConteudos: Record<TipoConteudo, string> = {
  nota: 'Notas',
  referencia: 'Referências',
};

export type Pacote = {
  versao_esquema: number;
  manifesto: {
    identificador: string;
    versao_pacote: string;
    fonte: { nome: string; autoria: string; endereco: string | null };
    licenca: { identificador: string; endereco: string | null };
  };
  jogo: { identificador: string; titulo: string; descricao: string; plataformas: string[] };
  conteudos: { identificador: string; tipo: TipoConteudo; titulo: string; texto: string }[];
};

const limiteTamanhoPacote = 1024 * 1024;

export async function listarPacotes(): Promise<Pacote[]> {
  if (!isTauri()) {
    throw new Error('Abra a versão de desktop para acessar o catálogo local.');
  }
  return invoke<Pacote[]>('listar_pacotes');
}

export async function instalarPacote(arquivo: File): Promise<Pacote> {
  if (arquivo.size > limiteTamanhoPacote) {
    throw new Error('O arquivo do pacote deve ter no máximo 1 MiB (1.048.576 bytes).');
  }

  const dados = await arquivo.arrayBuffer().catch(() => {
    throw new Error('Não foi possível ler o arquivo selecionado.');
  });
  let texto: string;
  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(dados);
  } catch {
    throw new Error('O arquivo do pacote precisa estar codificado em UTF-8.');
  }

  return invoke<Pacote>('instalar_pacote', { arquivo: texto });
}

export function removerPacote(identificador: string): Promise<void> {
  return invoke<void>('remover_pacote', { identificador });
}
