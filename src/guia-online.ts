import { invoke, isTauri } from '@tauri-apps/api/core';
import { useEffect, useState } from 'react';
import {
  compararVersoes, ehObjeto, ehVersao, encontrarEntradaDeGuiaOnline, guardarCache, lerCache,
  usarCatalogoDeGuiasOnline, type EntradaDeGuiaOnline,
} from './catalogo-dos-guias-online';

type LerConteudo<Dados> = (valor: Record<string, unknown>, anterior: Dados) => Dados | undefined;

function lerPublicacao<Dados>(valor: unknown, entrada: EntradaDeGuiaOnline, anterior: Dados, ler: LerConteudo<Dados>) {
  if (!ehObjeto(valor) || valor.versao_esquema !== 1 || valor.id !== entrada.id || !ehVersao(valor.versao)
    || compararVersoes(valor.versao, entrada.versao) < 0) return;
  const dados = ler(valor, anterior);
  return dados ? { versao: valor.versao, dados } : undefined;
}

export function usarGuiaOnline<Dados>(incluida: EntradaDeGuiaOnline, conteudoIncluido: Dados, ler: LerConteudo<Dados>): Dados {
  const catalogo = usarCatalogoDeGuiasOnline();
  const entrada = encontrarEntradaDeGuiaOnline(catalogo, incluida);
  const chave = `casa-da-platina:guia-online:${incluida.id}:1`;
  const [publicacao, definirPublicacao] = useState(() => lerPublicacao(lerCache(chave), incluida, conteudoIncluido, ler));

  useEffect(() => {
    if (!isTauri() || !entrada || (publicacao && compararVersoes(entrada.versao, publicacao.versao) <= 0)) return;
    let vigente = true;
    void invoke<unknown>('baixar_guia_oficial', { id: entrada.id, versao: entrada.versao })
      .then((valor) => {
        const recebido = lerPublicacao(valor, incluida, publicacao?.dados ?? conteudoIncluido, ler);
        if (!vigente || recebido?.versao !== entrada.versao) return;
        guardarCache(chave, valor);
        definirPublicacao(recebido);
      })
      .catch(() => undefined);
    return () => { vigente = false; };
  }, [chave, entrada, incluida, ler, publicacao, conteudoIncluido]);

  return publicacao?.dados ?? conteudoIncluido;
}
