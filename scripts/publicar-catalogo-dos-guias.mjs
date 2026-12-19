import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { ehMidiaDeGuiaOficial } from '../src/midias-dos-guias-oficiais.ts';
import { ehChaveDaConquistaSteam } from '../src/vinculos-com-a-steam.ts';

const conteudo = new URL('../conteudo/', import.meta.url);
const destino = new URL('../.tmp/pages-guias/', import.meta.url);
const ler = async (arquivo) => JSON.parse(await readFile(new URL(arquivo, conteudo), 'utf8'));
const idValido = (valor) => typeof valor === 'string' && valor.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor);
const versaoValida = (valor) => typeof valor === 'string' && /^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(valor);

async function gravar(destino, dados) {
  await writeFile(destino, `${JSON.stringify(dados)}\n`);
}

const catalogo = await ler('catalogo-dos-guias.json');
const guiasComFichaPropria = new Set(['cuphead', 'silent-hill-2-remake', 'the-witcher-3']);

function validarGaleria(id, { capturas, justificativaDasCapturas }) {
  if (!Array.isArray(capturas) || capturas.length < 4) {
    throw new Error(`A ficha de ${id} precisa de pelo menos quatro capturas em ficha.capturas.`);
  }
  const enderecos = new Set();
  for (const captura of capturas) {
    if (!ehMidiaDeGuiaOficial(captura?.imagem) || typeof captura.descricao !== 'string' || !captura.descricao.trim()) {
      throw new Error(`Cada captura de ${id} deve ter um endereço de imagem aceito pelo app e uma descrição.`);
    }
    const { origin, pathname } = new URL(captura.imagem);
    const arquivo = origin === 'https://shared.fastly.steamstatic.com'
      ? pathname.replace(/\.\d+x\d+(?=\.jpe?g$)/i, '')
      : pathname;
    enderecos.add(origin + arquivo);
  }
  if (enderecos.size !== capturas.length) {
    throw new Error(`A galeria de ${id} contém capturas repetidas.`);
  }
  if (capturas.length < 7 && (typeof justificativaDasCapturas !== 'string' || !justificativaDasCapturas.trim())) {
    throw new Error(`Cadastre sete capturas para ${id} ou explique a limitação em ficha.justificativaDasCapturas.`);
  }
}

function validarVinculosSteam(id, { edicoes, conquistas }) {
  if (!Array.isArray(edicoes) || !Array.isArray(conquistas)) {
    throw new Error(`Cadastre ficha.edicoes e ficha.conquistas no guia de ${id}.`);
  }
  for (const edicao of edicoes) {
    const local = `${id} (${edicao.id})`;
    const { steam } = edicao;
    if (edicao.plataforma !== 'steam') {
      if (steam !== undefined) throw new Error(`O cadastro Steam de ${local} exige uma edição Steam.`);
      continue;
    }
    const metas = conquistas.filter((meta) => !meta.edicoes || meta.edicoes.includes(edicao.id));
    if (!metas.length && steam === undefined) continue;
    if (!Number.isInteger(steam?.appId) || steam.appId <= 0 || steam.appId > 0xffff_ffff) {
      throw new Error(`Cadastre um AppID Steam válido em ${local}.`);
    }
    const chaves = steam.conquistas;
    if (!chaves || typeof chaves !== 'object' || Array.isArray(chaves)) {
      throw new Error(`Cadastre steam.conquistas em ${local}.`);
    }
    const usadas = new Set();
    for (const { id: meta } of metas) {
      const chave = chaves[meta];
      if (!Object.hasOwn(chaves, meta) || !ehChaveDaConquistaSteam(chave)) {
        throw new Error(`Cadastre a chave oficial Steam de ${meta} em ${local}.`);
      }
      if (usadas.has(chave)) throw new Error(`A chave Steam ${chave} de ${meta} está repetida em ${local}.`);
      usadas.add(chave);
    }
    if (!usadas.size || usadas.size !== Object.keys(chaves).length) {
      throw new Error(`O mapa de conquistas Steam em ${local} deve conter exatamente as conquistas da edição.`);
    }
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
  if (!versaoValida(versao)) throw new Error(`Versão inválida para o mapa de ${id}.`);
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
    return !idValido(regiao) || !descricoes.length || descricoes.some(([ponto, texto]) =>
      !idValido(ponto) || typeof texto !== 'string' || !texto.trim());
  })) throw new Error(`Descrições inválidas para o mapa de ${id}.`);

  await mkdir(pasta, { recursive: true });
  await gravar(new URL(`${versao}.json`, pasta), { versao_esquema: 1, id, versao, fonte, regioes });
}

await mkdir(destino, { recursive: true });
for (const { id, versao, ficha, mapa } of catalogo.guias) {
  if (!idValido(id) || !versaoValida(versao)) {
    throw new Error(`Entrada de publicação inválida para ${id} na versão ${versao}.`);
  }
  const dados = await lerGuia(id);
  const esquema = ficha === undefined && guiasComFichaPropria.has(id) ? 1 : 2;
  if (esquema === 2) {
    if (ficha?.formato !== 1 || typeof ficha.resumo !== 'string' || !ficha.resumo.trim()
      || !dados.ficha || typeof dados.ficha !== 'object' || Array.isArray(dados.ficha)) {
      throw new Error(`A entrada de ${id} deve declarar o formato, o resumo e um pacote com a ficha do jogo.`);
    }
    validarGaleria(id, dados.ficha);
    validarVinculosSteam(id, dados.ficha);
  }
  const pasta = new URL(`guias/${id}/`, destino);
  await mkdir(pasta, { recursive: true });
  await gravar(new URL(`${versao}.json`, pasta), { ...dados, versao_esquema: esquema, id, versao });
  if (mapa !== undefined) await publicarMapa(id, mapa);
}

try {
  await cp(new URL('midias/', conteudo), new URL('midias/', destino), { recursive: true });
} catch (erro) {
  if (erro.code !== 'ENOENT') throw erro;
}
await gravar(new URL('catalogo.json', destino), catalogo);
