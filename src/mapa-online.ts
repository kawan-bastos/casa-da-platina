import catalogoIncluido from '../conteudo/catalogo-dos-guias.json' with { type: 'json' };
import { ehIdentificador, ehObjeto, usarCatalogoDeGuiasOnline } from './catalogo-dos-guias-online';
import { usarPublicacaoOficial } from './publicacao-oficial';
import { ehTexto } from './validacao-do-guia-online';

export type DescricoesDoMapa = ReadonlyMap<string, ReadonlyMap<string, string>>;

function lerDescricoesDoMapa({ regioes }: Record<string, unknown>): DescricoesDoMapa | undefined {
  if (!ehObjeto(regioes)) return;
  const descricoes = new Map<string, ReadonlyMap<string, string>>();
  for (const [regiao, pontos] of Object.entries(regioes)) {
    if (!ehIdentificador(regiao) || !ehObjeto(pontos)) return;
    const descricoesDaRegiao = new Map<string, string>();
    for (const [id, texto] of Object.entries(pontos)) {
      if (!ehIdentificador(id) || !ehTexto(texto)) return;
      descricoesDaRegiao.set(id, texto);
    }
    if (!descricoesDaRegiao.size) return;
    descricoes.set(regiao, descricoesDaRegiao);
  }
  return descricoes.size ? descricoes : undefined;
}

export function usarDescricoesDoMapaOnline(id: string): DescricoesDoMapa | undefined {
  const entrada = usarCatalogoDeGuiasOnline().find((guia) => guia.id === id)?.mapa;
  const versaoMinima = catalogoIncluido.guias.find((guia) => guia.id === id)?.mapa?.versao;
  const { dados } = usarPublicacaoOficial({ tipo: 'mapa', id, esquema: 1, entrada, ler: lerDescricoesDoMapa, versaoMinima });
  return dados;
}
