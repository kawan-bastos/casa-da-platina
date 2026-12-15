import { mkdir, readFile, writeFile } from 'node:fs/promises';

const conteudo = new URL('../conteudo/', import.meta.url);
const destino = new URL('../.tmp/pages-guias/', import.meta.url);
const ler = async (arquivo) => JSON.parse(await readFile(new URL(arquivo, conteudo), 'utf8'));

async function gravar(destino, dados) {
  await writeFile(destino, `${JSON.stringify(dados)}\n`);
}

const catalogo = await ler('catalogo-dos-guias.json');
const fontes = new Map([
  ['silent-hill-2-remake', {
    roteiro: 'roteiro-silent-hill-2.json',
    objetivos: 'conquistas-silent-hill-2.json',
    icones: 'icones-das-conquistas-do-silent-hill.json',
  }],
]);

await mkdir(destino, { recursive: true });
for (const { id, versao } of catalogo.guias) {
  const arquivos = fontes.get(id);
  if (!arquivos || !/^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(versao)) {
    throw new Error(`Entrada de publicação inválida para ${id} na versão ${versao}.`);
  }
  const dados = Object.fromEntries(await Promise.all(
    Object.entries(arquivos).map(async ([campo, arquivo]) => [campo, await ler(arquivo)]),
  ));
  const pasta = new URL(`guias/${id}/`, destino);
  await mkdir(pasta, { recursive: true });
  await gravar(new URL(`${versao}.json`, pasta), { versao_esquema: 1, id, versao, ...dados });
}

await gravar(new URL('catalogo.json', destino), catalogo);
