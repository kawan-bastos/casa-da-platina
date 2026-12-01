import { invoke, isTauri } from '@tauri-apps/api/core';

export type TipoConteudo = 'nota' | 'referencia';

export const nomesDosConteudos: Record<TipoConteudo, string> = {
  nota: 'Notas',
  referencia: 'Referências',
};

export type Spoiler = { revelar_na_etapa: string; texto: string };

export type TipoAlerta = 'perdivel' | 'ponto_de_nao_retorno';
export type Alerta = { identificador: string; tipo: TipoAlerta; texto: string; spoiler: Spoiler | null };

export type PreRequisito = {
  tipo: 'etapa' | 'conquista' | 'item_de_lista';
  identificador: string;
};

export type Etapa = {
  identificador: string;
  titulo: string;
  texto: string;
  dlc: string | null;
  conquistas: string[];
  listas: string[];
  pre_requisitos: PreRequisito[];
  alertas: Alerta[];
  spoiler: Spoiler | null;
};

export type Conquista = {
  identificador: string;
  titulo: string;
  texto: string;
  dlc: string | null;
  listas: string[];
  spoiler: Spoiler | null;
};

export type ItemDeLista = { identificador: string; texto: string; spoiler: Spoiler | null };

export type ListaDeVerificacao = {
  identificador: string;
  titulo: string;
  dlc: string | null;
  itens: ItemDeLista[];
};

export type Guia = { etapas: Etapa[]; conquistas: Conquista[]; listas: ListaDeVerificacao[] };

export type CamadaDeMapa = { identificador: string; titulo: string };

export type MarcadorDeMapa = {
  identificador: string;
  titulo: string;
  texto: string;
  camada: string;
  x: number;
  y: number;
  conquistas: string[];
  itens: string[];
  spoiler: Spoiler | null;
};

export type RegiaoDeMapa = {
  identificador: string;
  titulo: string;
  imagem: string;
  largura: number;
  altura: number;
  marcadores: MarcadorDeMapa[];
};

export type Mapa = {
  identificador: string;
  titulo: string;
  camadas: CamadaDeMapa[];
  regioes: RegiaoDeMapa[];
};

export type Pacote = {
  manifesto: {
    identificador: string;
    versao_pacote: string;
    fonte: { nome: string; autoria: string; endereco: string | null };
    licenca: { identificador: string; endereco: string | null };
  };
  jogo: {
    identificador: string;
    titulo: string;
    descricao: string;
    plataformas: string[];
    id_aplicativo_steam?: number;
  };
  conteudos: { identificador: string; tipo: TipoConteudo; titulo: string; texto: string }[];
} & (
  | { versao_esquema: 1; guia?: never; mapas?: never }
  | { versao_esquema: 2; guia: Guia; mapas?: never }
  | { versao_esquema: 3; guia?: Guia; mapas: Mapa[] }
);

export type ReferenciaDePacote = {
  identificador: string;
  identificador_jogo: string;
  titulo: string;
  versao_pacote: string;
};

export type PacoteNoArmazenamento = ReferenciaDePacote & { tamanho_bytes: number };

export type ArmazenamentoDePacotes = {
  pacotes: PacoteNoArmazenamento[];
  tamanho_catalogo_bytes: number;
};

const limiteTamanhoPacote = 1024 * 1024;

export async function listarPacotes(): Promise<Pacote[]> {
  if (!isTauri()) {
    throw new Error('Abra a versão de desktop para acessar o catálogo local.');
  }
  return invoke<Pacote[]>('listar_pacotes');
}

export function lerArmazenamentoDePacotes(): Promise<ArmazenamentoDePacotes> {
  return invoke<ArmazenamentoDePacotes>('ler_armazenamento_de_pacotes');
}

async function lerArquivoDoPacote(arquivo: File): Promise<string> {
  if (arquivo.size > limiteTamanhoPacote) {
    throw new Error('O arquivo do pacote deve ter no máximo 1 MiB (1.048.576 bytes).');
  }

  const dados = await arquivo.arrayBuffer().catch(() => {
    throw new Error('Não foi possível ler o arquivo selecionado.');
  });
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(dados);
  } catch {
    throw new Error('O arquivo do pacote precisa estar codificado em UTF-8.');
  }
}

export async function instalarPacote(arquivo: File): Promise<Pacote> {
  return invoke<Pacote>('instalar_pacote', { arquivo: await lerArquivoDoPacote(arquivo) });
}

export async function atualizarPacote(identificador: string, arquivo: File): Promise<Pacote> {
  return invoke<Pacote>('atualizar_pacote', { identificador, arquivo: await lerArquivoDoPacote(arquivo) });
}

export function removerPacote(identificador: string): Promise<{ catalogo_compactado: boolean }> {
  return invoke<{ catalogo_compactado: boolean }>('remover_pacote', { identificador });
}

export function lerImagemDeMapa(pacote: string, mapa: string, regiao: string): Promise<ArrayBuffer> {
  return invoke<ArrayBuffer>('ler_imagem_de_mapa', { pacote, mapa, regiao });
}
