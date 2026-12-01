import { criarServidorIgdb, portaDoCatalogo } from './servidor-igdb.mjs';

const cliente = process.env.CASA_DA_PLATINA_IGDB_CLIENTE?.trim();
const segredo = process.env.CASA_DA_PLATINA_IGDB_SEGREDO?.trim();
const exibirCapas = process.env.CASA_DA_PLATINA_IGDB_EXIBIR_CAPAS === '1';

if (!cliente || !segredo) {
  console.error('Configure o Client ID e o Client Secret da IGDB no ambiente do serviço local.');
  process.exitCode = 1;
} else {
  const servidor = criarServidorIgdb({ cliente, segredo, exibirCapas });
  servidor.on('error', () => {
    console.error(`Não foi possível iniciar o serviço local do Catálogo na porta ${portaDoCatalogo}.`);
    process.exitCode = 1;
  });
  servidor.listen(portaDoCatalogo, '127.0.0.1', () => {
    console.log(`Serviço do Catálogo disponível em 127.0.0.1:${portaDoCatalogo}.`);
  });
}
