import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { ehIdentificador, ehObjeto, ehVersao } from '../src/validacao-do-guia-online.ts';
import { lerEntradaDoCatalogo } from '../src/contrato-dos-guias/catalogo.ts';
import { validarFichaOficial } from '../src/contrato-dos-guias/ficha.ts';
import { validarMapaOficial } from '../src/contrato-dos-guias/mapa.ts';
import {
  empacotarConteudoOficial, limitesDoConteudoOficial, serializarConteudoOficial, validarPublicacaoDeGuia,
} from '../src/contrato-dos-guias/publicacao.ts';
import { conferirRevisaoDeGuia } from '../src/contrato-dos-guias/revisao.ts';

const raiz = new URL('../', import.meta.url);
const conteudo = new URL('conteudo/', raiz);
const destino = new URL('.tmp/pages-guias/', raiz);
const ler = async (arquivo) => JSON.parse(await readFile(new URL(arquivo, conteudo), 'utf8'));
const guiasComFichaPropria = new Set(['cuphead', 'silent-hill-2-remake', 'the-witcher-3']);
const opcoesGit = { cwd: raiz, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 };

async function gravar(destino, dados) {
  await writeFile(destino, serializarConteudoOficial(dados));
}

function lerEntradas(catalogo) {
  if (catalogo?.versao_esquema !== 1 || !Array.isArray(catalogo.guias)) {
    throw new Error('O catálogo de guias precisa usar o esquema 1 e conter a lista guias.');
  }
  const entradas = new Map();
  for (const entrada of catalogo.guias) {
    if (!ehObjeto(entrada) || !ehIdentificador(entrada.id) || !ehVersao(entrada.versao)) {
      throw new Error('Cada entrada do catálogo precisa de um ID e uma versão válidos.');
    }
    if (entradas.has(entrada.id)) throw new Error('ID duplicado no catálogo: ' + entrada.id);
    entradas.set(entrada.id, entrada);
  }
  return entradas;
}

function lerReferencia() {
  const ref = process.env.CASA_DA_PLATINA_BASE_DOS_GUIAS;
  if (!ref || /^0+$/.test(ref)) return;
  const commit = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', ref + '^{commit}'], opcoesGit).trim();
  const ler = (nome) => JSON.parse(execFileSync('git', ['show', commit + ':conteudo/' + nome], opcoesGit));
  return { ler, entradas: lerEntradas(ler('catalogo-dos-guias.json')) };
}

function falhar(id, { caminho, codigo, mensagem }) {
  throw new Error(id + ' ' + caminho + ' [' + codigo + ']: ' + mensagem);
}

function verificarRevisao(atual, guia, mapa, referencia) {
  const id = atual.entrada.id;
  const entrada = lerEntradaDoCatalogo(referencia?.entradas.get(id));
  if (!entrada?.ficha) return;

  const guiaAnterior = referencia.ler('guia-' + id + '.json');
  const fichaAnterior = validarFichaOficial(guiaAnterior);
  if (!fichaAnterior.valido) falhar(id + ' (referência)', fichaAnterior.problema);
  const mapaAnterior = entrada.mapa?.formato === 2 ? referencia.ler('mapa-' + id + '.json') : undefined;
  const dadosDoMapa = mapaAnterior && validarMapaOficial(mapaAnterior);
  if (dadosDoMapa && !dadosDoMapa.valido) falhar(id + ' (mapa de referência)', dadosDoMapa.problema);

  const erro = conferirRevisaoDeGuia(atual, { entrada, ficha: fichaAnterior.dados, mapa: dadosDoMapa?.dados });
  if (erro) falhar(id, erro);
  // Compare o conteúdo com o envelope autoritativo para aceitar fontes importadas do Pages.
  const guiaMudou = !isDeepStrictEqual(
    empacotarConteudoOficial(guia, id, entrada.versao), empacotarConteudoOficial(guiaAnterior, id, entrada.versao),
  );
  if (guiaMudou && atual.entrada.versao === entrada.versao) {
    throw new Error(id + ': incremente a versão do guia após mudar seu conteúdo.');
  }
  if (mapaAnterior && atual.entrada.mapa?.versao === entrada.mapa?.versao && !isDeepStrictEqual(
    empacotarConteudoOficial(mapa, id, entrada.mapa.versao), empacotarConteudoOficial(mapaAnterior, id, entrada.mapa.versao),
  )) {
    throw new Error(id + ': incremente a versão do mapa após mudar seu conteúdo.');
  }
}

function receitasDoGuia({ lista: { identificador, titulo, dlc = null }, pontos }) {
  return {
    lista: { identificador, titulo, dlc },
    pontos: pontos.map(({ local, receitas }) => ({
      local, receitas: receitas.map(({ identificador, titulo }) => ({ identificador, titulo })),
    })),
  };
}

async function lerGuiaDoWitcher() {
  const [conteudoDoGuia, roteiro, variantes, cartas, imagens, lobo, graoMestre, anterior, icones] = await Promise.all([
    ler('guia-the-witcher-3.json'), ler('roteiro-the-witcher-3.json'), ler('plataformas-the-witcher-3.json'),
    ler('cartas-de-gwent.json'), ler('imagens-das-cartas-de-gwent.json'), ler('receitas-lobo-kaer-morhen.json'),
    ler('receitas-grao-mestre-toussaint.json'), ler('the-witcher-3-remastered.json'), ler('icones-das-conquistas-do-witcher.json'),
  ]);
  return {
    ...conteudoDoGuia,
    icones,
    dadosDoRoteiro: {
      roteiro, variantes, cartas,
      imagensDasCartas: { raiz: imagens.raiz, cartas: imagens.cartas },
      receitasDoLobo: receitasDoGuia(lobo),
      receitasDeGraoMestre: receitasDoGuia(graoMestre),
      zoltan: { etapa: anterior.guia.etapas[0], lista: anterior.guia.listas[0] },
    },
  };
}

async function lerGuia(id) {
  if (id === 'the-witcher-3') return lerGuiaDoWitcher();
  if (id !== 'silent-hill-2-remake') return ler(`guia-${id}.json`);
  const [roteiro, objetivos, icones] = await Promise.all([
    ler('roteiro-silent-hill-2.json'), ler('conquistas-silent-hill-2.json'), ler('icones-das-conquistas-do-silent-hill.json'),
  ]);
  return { roteiro, objetivos, icones };
}

function entradasDoObjeto(valor) {
  return valor && typeof valor === 'object' && !Array.isArray(valor) ? Object.entries(valor) : [];
}

async function lerMapaDoWitcher() {
  const [descricoes, ...fontes] = await Promise.all([
    ler('descricoes-mapa-the-witcher-3.json'),
    ...['pomar-branco', 'velen-novigrad', 'skellige', 'kaer-morhen', 'toussaint'].map((id) => ler(`mapa-${id}.json`)),
  ]);
  return {
    fontes: fontes.map(({ fonte }) => fonte),
    mapa: {
      identificador: fontes[0].identificador,
      titulo: 'The Witcher 3',
      camadas: [...new Map(fontes.flatMap(({ camadas }) => camadas.map((camada) => [camada.identificador, camada]))).values()],
      regioes: fontes.flatMap(({ regioes }) => regioes.map(({ marcadores, ...regiao }) => ({
        ...regiao,
        marcadores: marcadores.map(({ identificador, titulo, texto, camada, x, y, coordenada_original,
          referencia_original, tipo_icone, termos_busca, conquistas, itens, spoiler, guia, expansao }) => ({
          identificador, titulo, texto: descricoes.regioes[regiao.identificador]?.[identificador] ?? texto,
          camada, x, y, coordenada_original, conquistas, itens, spoiler, termos_busca, guia, expansao,
          tipo_icone: regiao.identificador === 'pomar-branco' && camada === 'missoes'
            ? 'sidequest' : tipo_icone ?? referencia_original.split('[')[0],
        })),
      }))),
    },
  };
}

async function publicarMapa(id, mapa) {
  const versao = mapa?.versao;
  if (!ehVersao(versao)) throw new Error(`Versão inválida para o mapa de ${id}.`);
  const pasta = new URL(`mapas/${id}/`, destino);
  if (mapa.formato === 2) {
    const dados = id === 'the-witcher-3' ? await lerMapaDoWitcher() : await ler(`mapa-${id}.json`);
    if (!entradasDoObjeto(dados.mapa).length) throw new Error(`Pacote de mapa inválido para ${id}.`);
    await mkdir(pasta, { recursive: true });
    await gravar(new URL(`${versao}.json`, pasta), { ...dados, versao_esquema: 2, id, versao });
    return;
  }
  if (mapa.formato !== undefined && mapa.formato !== 1) throw new Error(`Formato inválido para o mapa de ${id}.`);
  const { fonte, regioes } = await ler(`descricoes-mapa-${id}.json`);
  const entradas = entradasDoObjeto(regioes);
  if (!entradas.length || entradas.some(([regiao, pontos]) => {
    const descricoes = entradasDoObjeto(pontos);
    return !ehIdentificador(regiao) || !descricoes.length || descricoes.some(([ponto, texto]) =>
      !ehIdentificador(ponto) || typeof texto !== 'string' || !texto.trim());
  })) throw new Error(`Descrições inválidas para o mapa de ${id}.`);

  await mkdir(pasta, { recursive: true });
  await gravar(new URL(`${versao}.json`, pasta), { versao_esquema: 1, id, versao, fonte, regioes });
}

const catalogo = await ler('catalogo-dos-guias.json');
const entradas = lerEntradas(catalogo);
if (Buffer.byteLength(serializarConteudoOficial(catalogo)) > limitesDoConteudoOficial.catalogo) {
  throw new Error('O catálogo de guias publicado deve ter até 4 MiB.');
}
const referencia = lerReferencia();
for (const anterior of referencia?.entradas.values() ?? []) {
  if (anterior.ficha?.formato === 1 && entradas.get(anterior.id)?.ficha?.formato !== 1) {
    throw new Error('Preserve a entrada da ficha oficial publicada: ' + anterior.id);
  }
}

await mkdir(destino, { recursive: true });
for (const entrada of entradas.values()) {
  const { id, versao, ficha, mapa } = entrada;
  const dados = await lerGuia(id);
  const fichaPropria = ficha === undefined && guiasComFichaPropria.has(id);
  const pasta = new URL(`guias/${id}/`, destino);
  if (fichaPropria) {
    await mkdir(pasta, { recursive: true });
    await gravar(new URL(`${versao}.json`, pasta), { ...dados, versao_esquema: 1, id, versao });
    if (mapa !== undefined) await publicarMapa(id, mapa);
    continue;
  }

  const dadosDoMapa = mapa?.formato === 2 ? await ler(`mapa-${id}.json`) : undefined;
  const publicacao = validarPublicacaoDeGuia(entrada, dados, dadosDoMapa);
  if (!publicacao.valido) falhar(id, publicacao.problema);
  verificarRevisao(publicacao.dados, dados, dadosDoMapa, referencia);

  await mkdir(pasta, { recursive: true });
  await gravar(new URL(`${versao}.json`, pasta), empacotarConteudoOficial(dados, id, versao));
  if (dadosDoMapa) {
    const pastaDoMapa = new URL(`mapas/${id}/`, destino);
    await mkdir(pastaDoMapa, { recursive: true });
    await gravar(new URL(`${mapa.versao}.json`, pastaDoMapa), empacotarConteudoOficial(dadosDoMapa, id, mapa.versao));
  }
}

try {
  await cp(new URL('midias/', conteudo), new URL('midias/', destino), { recursive: true });
} catch (erro) {
  if (erro.code !== 'ENOENT') throw erro;
}
await gravar(new URL('catalogo.json', destino), catalogo);
