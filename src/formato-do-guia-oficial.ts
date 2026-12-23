import shortHikeIncluido from '../conteudo/guia-a-short-hike.json' with { type: 'json' };
import { cobreConquistasDaEdicao, validarFichaOficial, type DadosDaFichaOficial } from './contrato-dos-guias/ficha.ts';

export {
  gruposDeFontesDaFicha, type CapituloDaFicha, type ConquistaDaFicha, type DadosDaFichaOficial,
  type EdicaoDaFicha, type FonteDaFicha, type PlataformaDaFicha, type ValidacaoDoGuia,
} from './contrato-dos-guias/ficha.ts';

export function lerFichaOficial(valor: Record<string, unknown>, anterior?: DadosDaFichaOficial): DadosDaFichaOficial | undefined {
  const resultado = validarFichaOficial(valor, anterior);
  if (resultado.valido) return usarVinculoSteamDeAShortHikeLegado(valor.id, resultado.dados);
}

// Versões do guia publicadas antes do cadastro Steam continuam compatíveis.
function usarVinculoSteamDeAShortHikeLegado(id: unknown, dados: DadosDaFichaOficial) {
  if (id !== 'a-short-hike') return dados;
  const antiga = dados.edicoes.find((edicao) => edicao.id === 'steam-pc' && edicao.plataforma === 'steam' && !edicao.steam);
  const steam = shortHikeIncluido.ficha.edicoes.find((edicao) => edicao.id === antiga?.id)?.steam;
  if (!antiga || !steam || !cobreConquistasDaEdicao(dados, antiga, steam)) return dados;
  return { ...dados, edicoes: dados.edicoes.map((edicao) => edicao === antiga ? { ...edicao, steam } : edicao) };
}
