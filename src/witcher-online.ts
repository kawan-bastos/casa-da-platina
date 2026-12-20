import { useMemo } from 'react';
import conteudo from '../conteudo/guia-the-witcher-3.json' with { type: 'json' };
import iconesIncluidos from '../conteudo/icones-das-conquistas-do-witcher.json' with { type: 'json' };
import { ehObjeto, type EntradaDeGuiaOnline } from './catalogo-dos-guias-online';
import { prepararCapitulosDoWitcher, type CapituloDoPacote } from './capitulos-do-witcher';
import { lerGuiaIncluidoEmCache, usarGuiaOnline } from './guia-online';
import { estimativasDoGuiaPublicado, guiaPublicado, plataformasDoGuiaPublicado } from './guia-publicado';
import { dadosIncluidosDoRoteiroDoWitcher, prepararRoteiroDoWitcher, type DadosDoRoteiroDoWitcher } from './guia-do-witcher';
import { ehMidiaDeGuiaOficial } from './midias-dos-guias-oficiais';
import { urlDoIconeDaConquista } from './url-do-icone-da-conquista';
import { ehTexto, ehVideoDoGuia, temTextos } from './validacao-do-guia-online';
import { idDoPilotoSteam } from './vinculos-com-a-steam';

export type CapturaDoWitcher = {
  arquivo: string; descricao: string; legenda: string; credito: string; fonte: string; largura: number; altura: number;
};

type DadosDoWitcher = Omit<typeof conteudo, 'capitulos' | 'capturas'> & {
  capitulos: Record<string, CapituloDoPacote>;
  capturas: Record<string, CapturaDoWitcher>;
  icones: Readonly<Partial<Record<string, { desbloqueado: string; pendente: string }>>>;
  dadosDoRoteiro: DadosDoRoteiroDoWitcher;
};

const incluidos: DadosDoWitcher = { ...conteudo, icones: iconesIncluidos, dadosDoRoteiro: dadosIncluidosDoRoteiroDoWitcher };
const resumoDoWitcher: EntradaDeGuiaOnline = {
  id: 'the-witcher-3',
  versao: '1.0.0',
  titulo: guiaPublicado.jogo.titulo,
  plataformas: plataformasDoGuiaPublicado,
  estimativas: estimativasDoGuiaPublicado,
  semPerdiveis: false,
};

const plataformas = ['steam', 'xbox', 'playstation'] as const;
const camposEditaveisDoRoteiro = new Set(['titulo', 'texto', 'local']);
const esquemasIncluidos = new Set(Object.values(incluidos.capitulos)
  .flatMap(({ passos }) => passos.flatMap(({ imagem }) => imagem ? [imagem.arquivo] : [])));

function ehReferencia(valor: unknown) {
  if (typeof valor !== 'string' || !valor.startsWith('https://')) return false;
  try {
    const url = new URL(valor);
    return url.hostname.includes('.') && !url.username && !url.password && !url.port;
  } catch { return false; }
}

function preparacaoValida(preparacao: unknown) {
  if (!ehObjeto(preparacao)) return false;
  const { aviso, metas, progresso, mapa, campanha, saves } = preparacao;
  if (!ehTexto(aviso) || !ehObjeto(metas) || !ehObjeto(progresso) || !ehObjeto(campanha)
    || !temTextos(mapa) || !ehTexto(saves)) return false;
  const { plataformas: instrucoes, conquistas, trofeus, jornada } = progresso;
  return ehObjeto(instrucoes) && plataformas.every((id) => temTextos(metas[id]) && ehTexto(instrucoes[id]))
    && [conquistas, trofeus, jornada, campanha.inicio, campanha.dificuldade, campanha.conclusao, campanha.expansoes].every(ehTexto);
}

function fonteValida(fonte: unknown) {
  return ehObjeto(fonte) && ehReferencia(fonte.url) && ehTexto(fonte.titulo);
}

function capturasValidas(capturas: Record<string, unknown>) {
  return Object.entries(incluidos.capturas).every(([id, incluida]) => {
    const captura = capturas[id];
    return ehObjeto(captura) && (captura.arquivo === incluida.arquivo || ehMidiaDeGuiaOficial(captura.arquivo))
      && [captura.descricao, captura.legenda, captura.credito].every(ehTexto) && ehReferencia(captura.fonte)
      && [captura.largura, captura.altura].every((valor) => typeof valor === 'number' && Number.isSafeInteger(valor) && valor > 0);
  });
}

function capituloValido(valor: unknown, incluido: CapituloDoPacote) {
  if (!ehObjeto(valor)) return false;
  const { objetivo, mapa, percurso, passos, consulta } = valor;
  if (!ehTexto(objetivo) || (mapa !== undefined && !ehTexto(mapa)) || !temTextos(percurso)
    || !ehObjeto(consulta) || !ehReferencia(consulta.url) || !ehTexto(consulta.rotulo) || !ehTexto(consulta.autor)
    || !Array.isArray(passos) || passos.length !== incluido.passos.length) return false;
  return passos.every((passo, indice) => {
    const original = incluido.passos[indice];
    if (!ehObjeto(passo) || passo.id !== original.id || passo.conquista !== original.conquista
      || passo.checklist !== original.checklist || !ehTexto(passo.titulo) || !ehTexto(passo.onde) || !temTextos(passo.como)
      || (passo.antes !== undefined && !ehTexto(passo.antes))
      || (passo.conferir !== undefined && !ehTexto(passo.conferir))) return false;
    const { captura, imagem, video } = passo;
    return (captura === undefined || (typeof captura === 'string' && Object.hasOwn(incluidos.capturas, captura)))
      && (imagem === undefined || (ehObjeto(imagem) && typeof imagem.arquivo === 'string' && esquemasIncluidos.has(imagem.arquivo)
        && ehTexto(imagem.descricao) && ehTexto(imagem.legenda)))
      && (video === undefined || (ehObjeto(video) && ehVideoDoGuia(video) && (video.resumo === undefined || ehTexto(video.resumo))));
  });
}

// Os dados locais e o mapa usam as mesmas chaves de etapa, objetivos, itens e vínculos.
function estruturaCompativel(valor: unknown, original: unknown, camposEditaveis?: ReadonlySet<string>, campo = ''): boolean {
  if (Array.isArray(original)) {
    return Array.isArray(valor) && valor.length === original.length
      && original.every((item, indice) => estruturaCompativel(valor[indice], item, camposEditaveis, campo));
  }
  if (ehObjeto(original)) {
    return ehObjeto(valor) && Object.keys(valor).length === Object.keys(original).length
      && Object.entries(original).every(([chave, item]) => estruturaCompativel(valor[chave], item, camposEditaveis, chave));
  }
  if (typeof original === 'string' && (!camposEditaveis || camposEditaveis.has(campo))) return ehTexto(valor);
  return valor === original;
}

function roteiroValido(valor: unknown) {
  if (!ehObjeto(valor)) return false;
  const { roteiro, variantes, receitasDoLobo, receitasDeGraoMestre, zoltan, cartas, imagensDasCartas } = valor;
  const base = dadosIncluidosDoRoteiroDoWitcher;
  if (!estruturaCompativel({ roteiro, variantes, receitasDoLobo, receitasDeGraoMestre, zoltan }, {
    roteiro: base.roteiro, variantes: base.variantes, receitasDoLobo: base.receitasDoLobo,
    receitasDeGraoMestre: base.receitasDeGraoMestre, zoltan: base.zoltan,
  }, camposEditaveisDoRoteiro)) return false;

  if (!Array.isArray(cartas) || cartas.length !== base.cartas.length || !base.cartas.every(([chave, , faccao, grupo, origem], indice) => {
    const recebida: unknown = cartas[indice];
    return Array.isArray(recebida) && recebida.length === 5 && recebida[0] === chave && ehTexto(recebida[1])
      && recebida[2] === faccao && recebida[3] === grupo && ehTexto(recebida[4])
      && (recebida[4] === 'Baralho inicial') === (origem === 'Baralho inicial');
  })) return false;

  if (!ehObjeto(imagensDasCartas) || imagensDasCartas.raiz !== base.imagensDasCartas.raiz || !ehObjeto(imagensDasCartas.cartas)) return false;
  return Object.values(imagensDasCartas.cartas).every((arquivo) =>
    typeof arquivo === 'string' && /^[a-z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(arquivo));
}

function iconeValido(valor: unknown) {
  return typeof valor === 'string' && urlDoIconeDaConquista(valor, idDoPilotoSteam) !== null;
}

function lerDadosDoWitcher(valor: Record<string, unknown>): DadosDoWitcher | undefined {
  const { preparacao, capitulos, capturas, orientacoes, fontes, icones, iconesDaPlatina, dadosDoRoteiro } = valor;
  if (!preparacaoValida(preparacao) || !ehObjeto(capitulos) || !ehObjeto(capturas) || !capturasValidas(capturas)
    || !estruturaCompativel(orientacoes, incluidos.orientacoes) || !roteiroValido(dadosDoRoteiro)) return;
  if (!Object.entries(incluidos.capitulos).every(([id, capitulo]) => capituloValido(capitulos[id], capitulo))
    || Object.keys(capitulos).length !== Object.keys(incluidos.capitulos).length) return;
  if (!ehObjeto(fontes) || !ehObjeto(fontes.catalogos) || !Array.isArray(fontes.referencias)
    || !fontes.referencias.length || !fontes.referencias.every(fonteValida)) return;
  const { catalogos } = fontes;
  if (!Object.keys(incluidos.fontes.catalogos).every((id) => ehReferencia(catalogos[id]))) return;
  if (!ehObjeto(icones) || !ehObjeto(iconesDaPlatina) || !iconeValido(iconesDaPlatina.ps4) || !iconeValido(iconesDaPlatina.ps5)
    || !Object.keys(incluidos.icones).every((id) => {
      const par = icones[id];
      return ehObjeto(par) && iconeValido(par.pendente) && iconeValido(par.desbloqueado);
    })) return;
  return valor as DadosDoWitcher;
}

export function lerEtapasDoWitcherEmCache() {
  const { roteiro, zoltan } = lerGuiaIncluidoEmCache(resumoDoWitcher, incluidos, lerDadosDoWitcher).dadosDoRoteiro;
  return [...roteiro.etapas, zoltan.etapa];
}

export function usarDadosDoWitcher() {
  const dados = usarGuiaOnline<DadosDoWitcher>(resumoDoWitcher, incluidos, lerDadosDoWitcher);
  return useMemo(() => ({
    ...dados,
    capitulos: prepararCapitulosDoWitcher(dados.capitulos),
    ...prepararRoteiroDoWitcher(dados.dadosDoRoteiro),
  }), [dados]);
}
