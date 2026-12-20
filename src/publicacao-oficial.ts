import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useMemo, useState } from 'react';
import { compararVersoes, ehObjeto, ehVersao, guardarCache, lerCache } from './catalogo-dos-guias-online';

export type LerConteudo<Dados> = (valor: Record<string, unknown>, anterior?: Dados) => Dados | undefined;

type Publicacao<Dados> = { versao: string; dados: Dados };

type Opcoes<Dados> = {
  tipo: 'guia' | 'mapa';
  id: string;
  esquema: 1 | 2;
  entrada?: { versao: string };
  ler: LerConteudo<Dados>;
  versaoMinima?: string;
  conteudoIncluido?: Dados;
};

function lerPublicacao<Dados>(valor: unknown, id: string, esquema: 1 | 2,
  versaoMinima: string | undefined, anterior: Dados | undefined, ler: LerConteudo<Dados>): Publicacao<Dados> | undefined {
  if (!ehObjeto(valor) || valor.versao_esquema !== esquema || valor.id !== id || !ehVersao(valor.versao)
    || (versaoMinima && compararVersoes(valor.versao, versaoMinima) < 0)) return;
  const dados = ler(valor, anterior);
  return dados === undefined ? undefined : { versao: valor.versao, dados };
}

function chaveDaPublicacao(tipo: Opcoes<unknown>['tipo'], id: string, esquema: 1 | 2) {
  return `casa-da-platina:${tipo}-online:${id}:${esquema}`;
}

export function lerPublicacaoEmCache<Dados>({ tipo, id, esquema, versaoMinima, conteudoIncluido, ler }: Opcoes<Dados>) {
  return lerPublicacao(lerCache(chaveDaPublicacao(tipo, id, esquema)), id, esquema, versaoMinima, conteudoIncluido, ler);
}

export function usarPublicacaoOficial<Dados>({ tipo, id, esquema, entrada, ler, versaoMinima, conteudoIncluido }: Opcoes<Dados>) {
  const chave = chaveDaPublicacao(tipo, id, esquema);
  const comando = tipo === 'guia' ? 'baixar_guia_oficial' : 'baixar_mapa_oficial';
  const guardada = useMemo(() => lerPublicacaoEmCache({ tipo, id, esquema, versaoMinima, conteudoIncluido, ler }),
    [tipo, id, esquema, versaoMinima, conteudoIncluido, ler]);
  const [recebida, definirRecebida] = useState<{ chave: string; publicacao: Publicacao<Dados> }>();
  const [chaveComErro, definirChaveComErro] = useState<string>();
  const [tentativa, definirTentativa] = useState(0);
  const publicacao = recebida?.chave === chave && (!versaoMinima || compararVersoes(recebida.publicacao.versao, versaoMinima) >= 0)
    ? recebida.publicacao : guardada;

  useEffect(() => {
    if (!entrada || (versaoMinima && compararVersoes(entrada.versao, versaoMinima) < 0)
      || (publicacao && compararVersoes(entrada.versao, publicacao.versao) <= 0)) return;
    if (!isTauri()) { definirChaveComErro(chave); return; }
    let vigente = true;
    definirChaveComErro(undefined);
    void invoke<unknown>(comando, { id, versao: entrada.versao })
      .then((valor) => {
        if (!vigente) return;
        const nova = lerPublicacao(valor, id, esquema, versaoMinima, publicacao?.dados ?? conteudoIncluido, ler);
        if (!nova || nova.versao !== entrada.versao) { definirChaveComErro(chave); return; }
        guardarCache(chave, valor);
        definirRecebida({ chave, publicacao: nova });
      })
      .catch(() => { if (vigente) definirChaveComErro(chave); });
    return () => { vigente = false; };
  }, [chave, comando, id, esquema, versaoMinima, entrada, ler, publicacao, conteudoIncluido, tentativa]);

  return { dados: publicacao?.dados, erro: chaveComErro === chave, recarregar: () => definirTentativa((valor) => valor + 1) };
}
