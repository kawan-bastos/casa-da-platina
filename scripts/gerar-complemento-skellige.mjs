// Prepara apenas três posições publicadas que não constam da seleção atual de msinger.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import localizacao from '../conteudo/localizacao-mapa-skellige.json' with { type: 'json' };

const revisao = 'b023eb7e882915308dfd4e20cb75249005902d5a';
const caminho = 'files/scripts/mapdata-skellige.js';
const origem = `https://github.com/root-BB/witcher3map/blob/${revisao}/${caminho}`;
const resposta = process.argv[2] ? null : await fetch(`https://raw.githubusercontent.com/root-BB/witcher3map/${revisao}/${caminho}`);
if (resposta && !resposta.ok) throw new Error('Não foi possível obter o complemento de Skellige.');
const texto = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await resposta.text();
const blocos = [...texto.matchAll(/^\t(\w+): \[/gm)];
const inicio = blocos.findIndex((bloco) => bloco[1] === 'sidequests');
const entradas = runInNewContext('({' + texto.slice(blocos[inicio].index, blocos[inicio + 1].index) + '})', {
  $: { t: (chave) => chave },
}, { timeout: 1000 }).sidequests;

function converterCoordenada([latitude, longitude]) {
  // Mesma projeção e deslocamentos publicados por msinger em convert_coord_skel.py; sem ajuste visual.
  const mercator = Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360));
  return [152 + mercator * 128 / Math.PI - 0.25, 152 + longitude * 128 / 180 - 0.25]
    .map((numero) => Number(numero.toFixed(3)));
}
const selecao = [
  { chave: 'passenger', identificador: 'skellige-missao-passageiro-misterioso',
    titulo: localizacao.textos['mainquest.passenger.label'].texto,
    texto: 'Quando esta pista aparecer no Diário, procure Donar em Larvik e pergunte sobre o passageiro da embarcação de Ciri. A atividade depende da ordem da campanha; se Geralt já conhece o destino da criatura, ela pode não ser oferecida.',
    guia: { capitulo: 'skellige', passo: 1, listas: [] } },
  { chave: 'worthy2', identificador: 'skellige-missao-digno-de-confianca-estrada', titulo: 'Digno de confiança · reencontro na estrada',
    texto: 'Depois de emprestar 150 coroas no Porto de Kaer Trolde, espere até o dia seguinte e procure o homem na estrada ao sul. Salve antes de confrontá-lo. Dar uma segunda chance permite reencontrá-lo em Fyresdal.' },
  { chave: 'worthy3', identificador: 'skellige-missao-digno-de-confianca-fyresdal', titulo: 'Digno de confiança · retorno em Fyresdal',
    texto: 'Se deu uma segunda chance ao devedor na estrada, espere mais um dia e procure-o em Fyresdal. Converse para receber o pagamento e conferir o encerramento; ele não aparece aqui se foi morto antes.' },
];
const marcadores = selecao.map(({ chave, ...conteudo }) => {
  const indice = entradas.findIndex((entrada) => entrada.label.includes(`sidequests.label.${chave}`));
  if (indice < 0) throw new Error(`Entrada complementar ausente: ${chave}`);
  const coordenadaFonte = entradas[indice].coords[0];
  const coordenada = converterCoordenada(coordenadaFonte);
  return { ...conteudo, camada: 'missoes', x: coordenada[1] * 64, y: (256 - coordenada[0]) * 64,
    coordenada_original: coordenada, coordenada_fonte: coordenadaFonte, referencia_original: `sidequests[${indice}].coords[0]`,
    origem_complementar: origem, tipo_icone: 'sidequest', termos_busca: chave === 'passenger' ? 'A Mysterious Passenger Donar Larvik' : 'Worthy of Trust devedor empréstimo',
    conquistas: [], itens: [], spoiler: null };
});
await writeFile('conteudo/complemento-mapa-skellige.json', JSON.stringify({ fonte: {
  nome: 'Witcher 3 Map · complemento de Skellige', autoria: 'untamed0, BaHTsIzBEdEvi (root-BB), mcarver, Gerignak e colaboradores',
  revisao, endereco: origem, licenca: 'CC BY-NC-SA 4.0', consulta: '2026-12-15',
  transformacao: 'https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/coord_transform/convert_coord_skel.py',
  alteracoes: 'Seleção de Um passageiro misterioso e dos dois reencontros de Digno de confiança; conversão Mercator para o plano pelo procedimento publicado, coordenada da fonte preservada, textos próprios e IDs independentes. Sem dados de mods ou imagens.'
}, marcadores }, null, 2) + '\n');
console.log(`${marcadores.length} posições complementares de Skellige preparadas.`);
