import { ehObjeto, ehTexto } from '../validacao-do-guia-online.ts';
import { alvoDoCapituloDoGuiaOficial, alvoDoPassoDoGuiaOficial } from './ancoras.ts';
import { lerEntradaDoCatalogo, type EntradaDeGuiaOnline } from './catalogo.ts';
import { problema, type ResultadoDoContrato } from './diagnosticos.ts';
import { validarFichaOficial, type DadosDaFichaOficial } from './ficha.ts';
import { passosDoPontoOficial, validarMapaOficial, type MapaPublicado } from './mapa.ts';

export const limitesDoConteudoOficial = { guia: 1024 * 1024, mapa: 4 * 1024 * 1024, catalogo: 4 * 1024 * 1024 };

export type PublicacaoDeGuia = {
  entrada: EntradaDeGuiaOnline;
  ficha: DadosDaFichaOficial;
  mapa?: MapaPublicado;
};

export function empacotarConteudoOficial(fonte: Record<string, unknown>, id: string, versao: string) {
  return { ...fonte, versao_esquema: 2, id, versao };
}

export function serializarConteudoOficial(valor: unknown) {
  return JSON.stringify(valor) + '\n';
}

function cabeNoDownload(fonte: Record<string, unknown>, id: string, versao: string, tipo: 'guia' | 'mapa') {
  const pacote = empacotarConteudoOficial(fonte, id, versao);
  return new TextEncoder().encode(serializarConteudoOficial(pacote)).length <= limitesDoConteudoOficial[tipo];
}

function validarEnvelope(fonte: Record<string, unknown>, id: string, caminho: string) {
  if (fonte.id !== undefined && fonte.id !== id) {
    return problema(caminho + '/id', 'identidade_alterada', 'O ID da fonte precisa coincidir com o da entrada no catálogo.');
  }
  if (fonte.versao_esquema !== undefined && fonte.versao_esquema !== 2) {
    return problema(caminho + '/versao_esquema', 'versao_invalida', 'A ficha oficial genérica usa o esquema 2.');
  }
}

function validarRegrasEditoriais({ capturas, justificativaDasCapturas, edicoes, conquistas }: DadosDaFichaOficial) {
  if (!capturas || capturas.length < 4) {
    return problema('/ficha/capturas', 'regra_editorial', 'Cadastre pelo menos quatro capturas.');
  }
  const arquivos = new Set<string>();
  for (const [indice, { imagem }] of capturas.entries()) {
    const { origin, pathname } = new URL(imagem);
    const arquivo = origin === 'https://shared.fastly.steamstatic.com'
      ? pathname.replace(/\.\d+x\d+(?=\.jpe?g$)/i, '') : pathname;
    const chave = origin + arquivo;
    if (arquivos.has(chave)) {
      return problema('/ficha/capturas/' + indice + '/imagem', 'regra_editorial', 'Escolha uma captura distinta.');
    }
    arquivos.add(chave);
  }
  if ((capturas.length < 7 || justificativaDasCapturas !== undefined) && !ehTexto(justificativaDasCapturas)) {
    return problema('/ficha/justificativaDasCapturas', 'regra_editorial', 'Cadastre sete capturas ou explique a limitação.');
  }
  for (const [indice, edicao] of edicoes.entries()) {
    if (edicao.plataforma === 'steam' && !edicao.steam
      && conquistas.some((meta) => !meta.edicoes || meta.edicoes.includes(edicao.id))) {
      return problema('/ficha/edicoes/' + indice + '/steam', 'regra_editorial', 'Cadastre o AppID e as chaves Steam para a edição.');
    }
  }
}

export function validarDestinosDaFicha({ capitulos, conquistas, listas, edicoes }: DadosDaFichaOficial) {
  const alvos = new Set(capitulos.map(({ id }) => alvoDoCapituloDoGuiaOficial(id)));
  for (const [indice, capitulo] of capitulos.entries()) {
    for (const [posicao, { id }] of capitulo.passos.entries()) {
      if (!id) continue;
      const alvo = alvoDoPassoDoGuiaOficial(capitulo.id, id);
      if (alvos.has(alvo)) {
        return problema('/ficha/capitulos/' + indice + '/passos/' + posicao + '/id', 'id_duplicado', 'Âncora em conflito: ' + alvo);
      }
      alvos.add(alvo);
    }
  }
  const listasPorId = new Map(listas.map((lista) => [lista.id, lista]));
  for (const [indice, meta] of conquistas.entries()) {
    const aplicaveis = meta.edicoes ?? edicoes.map(({ id }) => id);
    for (const [posicao, id] of (meta.listas ?? []).entries()) {
      const lista = listasPorId.get(id);
      const ausente = aplicaveis.find((edicao) => lista?.edicoes && !lista.edicoes.includes(edicao));
      if (ausente) {
        return problema('/ficha/conquistas/' + indice + '/listas/' + posicao, 'referencia_invalida',
          'A lista ' + id + ' precisa aparecer na edição ' + ausente + '.');
      }
    }
  }
}

export function validarVinculosDoMapa(mapa: MapaPublicado, ficha: DadosDaFichaOficial) {
  const capitulos = new Map(ficha.capitulos.map((capitulo) => [capitulo.id, capitulo]));
  const conquistas = new Set(ficha.conquistas.map(({ id }) => id));
  const itens = new Set(ficha.listas.flatMap((lista) => lista.itens.map(({ id }) => id)));
  for (const [regiao, { marcadores }] of mapa.regioes.entries()) {
    for (const [indice, ponto] of marcadores.entries()) {
      const caminho = '/mapa/regioes/' + regiao + '/marcadores/' + indice;
      for (const { capitulo, passo } of passosDoPontoOficial(ponto)) {
        const alvo = capitulos.get(capitulo);
        if (!alvo || (passo && !alvo.passos.some(({ id }) => id === passo))) {
          return problema(caminho, 'referencia_invalida', 'Capítulo ou passo inexistente: ' + (passo ? capitulo + '/' + passo : capitulo));
        }
      }
      const conquista = ponto.conquistas.find((id) => !conquistas.has(id));
      const item = ponto.itens.find((id) => !itens.has(id));
      const revelacao = ponto.spoiler?.revelar_na_etapa;
      if (conquista) return problema(caminho + '/conquistas', 'referencia_invalida', 'Conquista inexistente: ' + conquista);
      if (item) return problema(caminho + '/itens', 'referencia_invalida', 'Item inexistente: ' + item);
      if (revelacao && !capitulos.has(revelacao)) {
        return problema(caminho + '/spoiler/revelar_na_etapa', 'referencia_invalida', 'Capítulo inexistente: ' + revelacao);
      }
    }
  }
}

export function validarPublicacaoDeGuia(entradaBruta: unknown, guia: unknown, mapa?: unknown): ResultadoDoContrato<PublicacaoDeGuia> {
  const entrada = lerEntradaDoCatalogo(entradaBruta);
  if (!entrada?.ficha || !ehObjeto(entradaBruta) || !ehObjeto(entradaBruta.ficha)) {
    return { valido: false, problema: problema('/catalogo', 'campo_invalido', 'Informe uma entrada válida com ficha.formato 1.') };
  }
  for (const campo of ['imagem', 'arte', 'colecao', 'destaque', 'fonteDaDificuldade', 'plataformasDeBusca'] as const) {
    if (entradaBruta.ficha[campo] !== undefined && entrada.ficha[campo] === undefined) {
      return { valido: false, problema: problema('/catalogo/ficha/' + campo, 'campo_invalido', 'Campo de catálogo inválido.') };
    }
  }
  if (entradaBruta.mapa !== undefined && entrada.mapa?.formato !== 2) {
    return { valido: false, problema: problema('/catalogo/mapa', 'campo_invalido', 'Use um mapa completo de formato 2 com versão própria.') };
  }

  const ficha = validarFichaOficial(guia);
  if (!ficha.valido) return ficha;
  const familias = new Set<string>(ficha.dados.edicoes.map(({ plataforma }) => plataforma));
  const anunciadas = new Set(entrada.plataformas.map((plataforma) => plataforma.trim().toLowerCase()));
  if (anunciadas.size !== entrada.plataformas.length || anunciadas.size !== familias.size
    || [...anunciadas].some((plataforma) => !familias.has(plataforma))) {
    return { valido: false, problema: problema('/catalogo/plataformas', 'referencia_invalida',
      'Anuncie uma vez cada família de plataforma das edições da ficha.') };
  }
  const erroDaFicha = validarEnvelope(guia as Record<string, unknown>, entrada.id, '')
    ?? validarRegrasEditoriais(ficha.dados) ?? validarDestinosDaFicha(ficha.dados);
  if (erroDaFicha) return { valido: false, problema: erroDaFicha };
  if (!cabeNoDownload(guia as Record<string, unknown>, entrada.id, entrada.versao, 'guia')) {
    return { valido: false, problema: problema('/ficha', 'tamanho_excedido', 'O pacote publicado deve ter até 1 MiB.') };
  }

  if (!entrada.mapa && mapa === undefined) return { valido: true, dados: { entrada, ficha: ficha.dados } };
  if (!entrada.mapa || !ehObjeto(mapa)) {
    return { valido: false, problema: problema('/catalogo/mapa', 'referencia_invalida', 'Cadastre o mapa no catálogo e forneça seu arquivo.') };
  }
  const resultado = validarMapaOficial(mapa);
  if (!resultado.valido) return resultado;
  const erroDoMapa = validarEnvelope(mapa, entrada.id, '/mapa') ?? validarVinculosDoMapa(resultado.dados, ficha.dados);
  if (erroDoMapa) return { valido: false, problema: erroDoMapa };
  if (!cabeNoDownload(mapa, entrada.id, entrada.mapa.versao, 'mapa')) {
    return { valido: false, problema: problema('/mapa', 'tamanho_excedido', 'O mapa publicado deve ter até 4 MiB.') };
  }
  return { valido: true, dados: { entrada, ficha: ficha.dados, mapa: resultado.dados } };
}
