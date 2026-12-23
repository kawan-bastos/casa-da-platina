import { compararVersoes, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { lerMapaCompleto, type MapaIncluido, type MapaPublicado } from './contrato-dos-guias/mapa';
import { usarPublicacaoOficial } from './publicacao-oficial';

export {
  camadasDaCartografiaOficial, lerMapaCompleto, passosDoPontoOficial,
  type LimitesDoTerreno, type MapaIncluido, type MapaPublicado, type PontoPublicado, type VinculoDoMapaDoWitcher,
} from './contrato-dos-guias/mapa';

const lerMapaComImagem = (valor: Record<string, unknown>) => lerMapaCompleto(valor);

export function usarMapaOficial(id: string, entrada: EntradaDeGuiaOnline['mapa'],
  ler: (valor: Record<string, unknown>) => MapaPublicado | undefined = lerMapaComImagem, incluido?: MapaIncluido) {
  const atualizacao = entrada?.formato === 2 && (!incluido || compararVersoes(entrada.versao, incluido.versao) > 0)
    ? entrada : undefined;
  const publicacao = usarPublicacaoOficial({
    tipo: 'mapa', id, esquema: 2, entrada: atualizacao, ler,
    versaoMinima: incluido?.versao, conteudoIncluido: incluido?.dados,
  });
  return { ...publicacao, dados: publicacao.dados ?? incluido?.dados };
}
