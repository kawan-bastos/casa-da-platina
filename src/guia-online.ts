import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useState } from 'react';
import {
  compararVersoes, ehObjeto, ehVersao, encontrarEntradaDeGuiaOnline, guardarCache, lerCache,
  usarCatalogoDeGuiasOnline, type EntradaDeGuiaOnline,
} from './catalogo-dos-guias-online';

type LerConteudo<Dados> = (valor: Record<string, unknown>, anterior?: Dados) => Dados | undefined;

function lerPublicacao<Dados>(valor: unknown, id: string, esquema: 1 | 2,
  versaoMinima: string | undefined, anterior: Dados | undefined, ler: LerConteudo<Dados>) {
  if (!ehObjeto(valor) || valor.versao_esquema !== esquema || valor.id !== id || !ehVersao(valor.versao)
    || (versaoMinima && compararVersoes(valor.versao, versaoMinima) < 0)) return;
  const dados = ler(valor, anterior);
  return dados ? { versao: valor.versao, dados } : undefined;
}

export function usarGuiaOnline<Dados>(incluida: EntradaDeGuiaOnline, conteudoIncluido: Dados, ler: LerConteudo<Dados>): Dados {
  const catalogo = usarCatalogoDeGuiasOnline();
  const entrada = encontrarEntradaDeGuiaOnline(catalogo, incluida);
  const { dados } = usarPublicacaoDoGuia(incluida.id, 1, entrada, ler, incluida.versao, conteudoIncluido);
  return dados ?? conteudoIncluido;
}

export function usarPublicacaoDoGuia<Dados>(id: string, esquema: 1 | 2, entrada: EntradaDeGuiaOnline | undefined,
  ler: LerConteudo<Dados>, versaoMinima?: string, conteudoIncluido?: Dados) {
  const chave = `casa-da-platina:guia-online:${id}:${esquema}`;
  const [publicacao, definirPublicacao] = useState(() =>
    lerPublicacao(lerCache(chave), id, esquema, versaoMinima, conteudoIncluido, ler));
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    if (!entrada || (publicacao && compararVersoes(entrada.versao, publicacao.versao) <= 0)) return;
    if (!isTauri()) { definirErro(true); return; }
    let vigente = true;
    definirErro(false);
    void invoke<unknown>('baixar_guia_oficial', { id, versao: entrada.versao })
      .then((valor) => {
        if (!vigente) return;
        const recebido = lerPublicacao(valor, id, esquema, versaoMinima, publicacao?.dados ?? conteudoIncluido, ler);
        if (recebido?.versao !== entrada.versao) { definirErro(true); return; }
        guardarCache(chave, valor);
        definirPublicacao(recebido);
      })
      .catch(() => { if (vigente) definirErro(true); });
    return () => { vigente = false; };
  }, [chave, id, esquema, versaoMinima, entrada, ler, publicacao, conteudoIncluido, tentativa]);

  return { dados: publicacao?.dados, erro, recarregar: () => definirTentativa((valor) => valor + 1) };
}
