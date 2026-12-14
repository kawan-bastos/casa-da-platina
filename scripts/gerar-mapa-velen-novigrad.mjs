// Adapta os dados comunitários; não baixa terreno, ícones ou outros recursos do jogo.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { categoriasDeVelen, tituloDeVelen, descricaoDeVelen, vinculoDeVelen } from './textos-velen-novigrad.mjs';
import complemento from '../conteudo/complemento-mapa-velen-novigrad.json' with { type: 'json' };
import localizacao from '../conteudo/localizacao-do-mapa-witcher.json' with { type: 'json' };
import dadosDeHeartsOfStone from '../conteudo/mapa-hearts-of-stone.json' with { type: 'json' };

const revisao = '437241a978a13a1ca9114301d9ef887fadf4f260';
const caminho = 'assets/scripts/custom/mapdata-velen.js';
const raiz = `https://raw.githubusercontent.com/witcher3map/witcher3map/${revisao}/`;
const origem = `https://github.com/witcher3map/witcher3map/blob/${revisao}/${caminho}`;
async function lerFonte(arquivo, argumento) {
  if (argumento) return readFile(argumento, 'utf8');
  const resposta = await fetch(raiz + arquivo);
  if (!resposta.ok) throw new Error(`Não foi possível obter a fonte: ${arquivo}`);
  return resposta.text();
}
const texto = await lerFonte(caminho, process.argv[2]);
const locais = JSON.parse(await lerFonte('assets/locales/en/v.json', process.argv[3]));
const gerais = JSON.parse(await lerFonte('assets/locales/en/general.json', process.argv[4]));
const contexto = { window: {}, L: { latLng: (...coordenadas) => coordenadas },
  $: { t: (chave, opcoes) => chave + (opcoes ? JSON.stringify(opcoes) : '') } };
// O contexto da tabela não recebe rede, arquivos ou funções do aplicativo.
runInNewContext(texto, contexto, { timeout: 1000 });
function nomeOriginal(chave) {
  const tabela = chave.startsWith('v:') ? locais : gerais;
  const caminho = chave.replace(/^v:/, '').split('.');
  let valor = tabela;
  for (const parte of caminho) valor = valor?.[parte];
  return typeof valor === 'string' ? valor.replace(/&amp;/g, '&').replace(/&#(?:39|x27);/g, "'") : '';
}
const marcadores = [];
const contadores = new Map();
for (const [tipo, entradas] of Object.entries(contexto.window.mapdata_velen)) {
  if (!entradas.length) continue;
  const categoria = categoriasDeVelen[tipo];
  if (!categoria) throw new Error(`Categoria sem adaptação: ${tipo}`);
  for (const [indice, entrada] of entradas.entries()) for (const [indiceDaCoordenada, coordenada] of entrada.coords.entries()) {
    const numero = (contadores.get(tipo) ?? 0) + 1;
    contadores.set(tipo, numero);
    const referencia = `${tipo}[${indice}]`;
    const titulo = referencia === 'pid[3]' ? 'Pessoa em perigo · comerciante de Arginas' : tituloDeVelen(tipo, entrada);
    const sufixo = entrada.coords.length > 1 || !entrada.popupTitle && tipo !== 'signpost' && tipo !== 'poi' ? ` · ${numero}` : '';
    if (titulo.includes('undefined')) throw new Error(`Nome sem tradução: ${entrada.popupTitle ?? entrada.label}`);
    const original = nomeOriginal(entrada.popupTitle ?? entrada.label);
    marcadores.push({ identificador: `velen-${categoria[2]}-${indice + 1}-${indiceDaCoordenada + 1}`,
      titulo: titulo + sufixo,
      texto: descricaoDeVelen(tipo, entrada, referencia), camada: categoria[0],
      x: coordenada[1] * 64, y: (256 - coordenada[0]) * 64,
      coordenada_original: coordenada, referencia_original: `${tipo}[${indice}].coords[${indiceDaCoordenada}]`,
      titulo_original: original, termos_busca: [original, tituloDeVelen(tipo, entrada, false) + sufixo].filter(Boolean).join(' '),
      ...(vinculoDeVelen(entrada, referencia) ? { guia: vinculoDeVelen(entrada, referencia) } : {}), conquistas: [], itens: [], spoiler: null });
  }
}
const camadas = [...new Map(Object.values(categoriasDeVelen).map(([identificador, titulo]) => [identificador, { identificador, titulo }])).values()];
camadas.push({ identificador: 'contratos', titulo: 'Contratos' }, { identificador: 'missoes', titulo: 'Missões' });
camadas.push(...dadosDeHeartsOfStone.camadas);
marcadores.push(...complemento.marcadores);
marcadores.push(...dadosDeHeartsOfStone.marcadores);
const resultado = {
  fonte: { nome: 'Witcher 3 Map', autoria: 'untamed0, mcarver e colaboradores', revisao, endereco: origem,
    licenca: 'CC BY-NC-SA 4.0', endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', consulta: '2026-12-14',
    alteracoes: '599 posições anteriores preservadas e ampliadas com os pontos explícitos de Hearts of Stone; coordenadas planas originais, nomes selecionados conferidos nos arquivos pt-BR do jogo, descrições e vínculos editoriais. IDs anteriores mantidos; mods e Blood and Wine fora desta seleção.' },
  fontes_complementares: [complemento.fonte, localizacao.fonte, dadosDeHeartsOfStone.fonte, dadosDeHeartsOfStone.localizacao],
  identificador: 'velen-novigrad', titulo: 'Velen e Novigrad', camadas,
  regioes: [{ identificador: 'velen-novigrad', titulo: 'Velen e Novigrad', imagem: '', largura: 14336, altura: 16384, marcadores }],
};
await writeFile('conteudo/mapa-velen-novigrad.json', JSON.stringify(resultado, null, 2) + '\n');
console.log(`${marcadores.length} pontos de Velen e Novigrad adaptados da revisão fixada.`);
