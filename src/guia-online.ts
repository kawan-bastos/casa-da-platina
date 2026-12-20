import {
  encontrarEntradaDeGuiaOnline, usarCatalogoDeGuiasOnline, type EntradaDeGuiaOnline,
} from './catalogo-dos-guias-online';
import { lerPublicacaoEmCache, usarPublicacaoOficial, type LerConteudo } from './publicacao-oficial';

export function lerGuiaIncluidoEmCache<Dados>(incluida: EntradaDeGuiaOnline, conteudoIncluido: Dados, ler: LerConteudo<Dados>) {
  return lerPublicacaoEmCache({
    tipo: 'guia', id: incluida.id, esquema: 1, versaoMinima: incluida.versao, conteudoIncluido, ler,
  })?.dados ?? conteudoIncluido;
}

export function usarGuiaOnline<Dados>(incluida: EntradaDeGuiaOnline, conteudoIncluido: Dados, ler: LerConteudo<Dados>): Dados {
  const catalogo = usarCatalogoDeGuiasOnline();
  const entrada = encontrarEntradaDeGuiaOnline(catalogo, incluida);
  const { dados } = usarPublicacaoDoGuia(incluida.id, 1, entrada, ler, incluida.versao, conteudoIncluido);
  return dados ?? conteudoIncluido;
}

export function usarPublicacaoDoGuia<Dados>(id: string, esquema: 1 | 2, entrada: EntradaDeGuiaOnline | undefined,
  ler: LerConteudo<Dados>, versaoMinima?: string, conteudoIncluido?: Dados) {
  return usarPublicacaoOficial({ tipo: 'guia', id, esquema, entrada, ler, versaoMinima, conteudoIncluido });
}
