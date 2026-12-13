import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test as testar } from 'node:test';
import { mapasDoWitcher, identificadorDoProgressoDoMapa, passoDoMarcadorDoWitcher, marcadorDoPassoDoWitcher } from '../src/mapa-do-witcher.ts';
import { guiasDoWitcher } from '../src/guia-do-witcher.ts';
import { criarConsultaDeSpoilers } from '../src/spoilers.ts';
import { revelarMarcadores } from '../src/marcadores-do-mapa.ts';
import { aplicarAlteracaoAoProgresso } from '../src/progresso.ts';
import { cartografiaDePomarBranco, posicaoDoPontoNoTerreno, tileTmsDoPonto, zoomMinimoDoTerreno } from '../src/cartografia-do-witcher.ts';
import { identificadorDoMapaUnico, origensDoMapaUnico, unificarProgressoDoMapa, marcoDaUnificacaoDoMapa } from '../src/progresso-do-mapa-witcher.ts';

const mapa = mapasDoWitcher[0];
const regiao = mapa.regioes[0];

testar('inclui só Pomar Branco com posições Mercator, categorias e IDs individuais sem colisões', () => {
  assert.equal(mapasDoWitcher.length, 1);
  assert.equal(regiao.identificador, 'pomar-branco');
  assert.equal(regiao.marcadores.length, 58);
  assert.equal(new Set(regiao.marcadores.map(({ identificador }) => identificador)).size, 58);
  const categorias = new Set(mapa.camadas.map(({ identificador }) => identificador));
  for (const ponto of regiao.marcadores) {
    assert.ok(categorias.has(ponto.camada));
    assert.ok(ponto.x > 0 && ponto.x < regiao.largura);
    assert.ok(ponto.y > 0 && ponto.y < regiao.altura);
    assert.deepEqual(ponto.conquistas, []);
    assert.deepEqual(ponto.itens, []);
    const [latitude, longitude] = ponto.coordenada_original;
    assert.ok(Math.abs(ponto.x - (longitude + 180) / 360 * 4096) < 0.001);
    assert.ok(Math.abs(ponto.y + Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360)) / (2 * Math.PI) * 4096) < 0.001);
  }
  const poderes = regiao.marcadores.filter(({ camada }) => camada === 'locais-de-poder');
  assert.equal(poderes.length, 6);
  for (const sinal of ['Quen', 'Yrden', 'Axii', 'Igni', 'Aard']) assert.ok(poderes.some(({ titulo }) => titulo.includes(sinal)));
  assert.equal(regiao.marcadores.filter(({ titulo }) => titulo.startsWith('Pedra de amolar')).length, 3);
});

testar('mantém os 58 pontos disponíveis independentemente de spoilers ou etapa salva do guia', () => {
  const consultar = (modo_spoilers, etapa_atual) => criarConsultaDeSpoilers(guiasDoWitcher.steam.etapas, { modo_spoilers, etapa_atual });
  const visiveis = revelarMarcadores(regiao.marcadores, consultar('sem_spoilers', 'pomar-branco'));
  assert.equal(visiveis.length, 58);
  assert.equal(revelarMarcadores(regiao.marcadores, consultar('sem_spoilers', null)).length, 58);
  assert.equal(revelarMarcadores(regiao.marcadores, consultar('baseado_no_progresso', 'pomar-branco')).length, 58);
  assert.equal(revelarMarcadores(regiao.marcadores, consultar('completo', null)).length, 58);
});

testar('preserva as chaves legadas usadas para recuperar o progresso anterior', () => {
  const chaves = [identificadorDoProgressoDoMapa('steam', 'ps5'), identificadorDoProgressoDoMapa('steam', 'ps5', 1),
    identificadorDoProgressoDoMapa('steam', 'ps5', 2), identificadorDoProgressoDoMapa('xbox', 'ps5'),
    identificadorDoProgressoDoMapa('playstation', 'ps5'), identificadorDoProgressoDoMapa('playstation', 'ps4')];
  assert.equal(new Set(chaves).size, 6);
  assert.ok(chaves.every((chave) => /^mapa-the-witcher-3-[a-z0-9-]+$/.test(chave)));
});

testar('oferece descrições diretas para todos os pontos sem instruções genéricas de orientação', () => {
  for (const ponto of regiao.marcadores) {
    assert.ok(ponto.texto.length > 35 && ponto.texto.length < 300, ponto.identificador);
    assert.doesNotMatch(ponto.texto, /Referência de orientação|visitar as seis pedras/);
  }
  assert.match(regiao.marcadores.find(p => p.identificador === 'pomar-elsa-1').texto, /antes de deixar/);
  assert.match(regiao.marcadores.find(p => p.identificador === 'pomar-poder-1').texto, /ponto de habilidade/);
});

testar('limita o afastamento conforme a proporção da área e preserva o teto de ampliação', () => {
  assert.equal(zoomMinimoDoTerreno(2, 4, 6), 3.25);
  assert.equal(zoomMinimoDoTerreno(3, 3.5, 6), 3);
  assert.equal(zoomMinimoDoTerreno(7, 8, 6), 6);
});

const vazio = () => ({ etapa_atual: null, modo_spoilers: 'sem_spoilers', conquistas_concluidas: [], itens_concluidos: [] });
function bancoSimulado(entradas) {
  const registros = new Map(entradas);
  return { registros, ler: async (chave) => structuredClone(registros.get(chave) ?? vazio()),
    atualizar: async (chave, alteracao) => { registros.set(chave, aplicarAlteracaoAoProgresso(registros.get(chave) ?? vazio(), alteracao)); } };
}

testar('reúne marcações locais das plataformas uma vez, sem apagar origens nem ressuscitar pontos desmarcados', async () => {
  const origens = origensDoMapaUnico();
  const banco = bancoSimulado([[origens[0], { ...vazio(), itens_concluidos: ['pomar-poder-1'] }],
    [origens[2], { ...vazio(), itens_concluidos: ['pomar-poder-1', 'pomar-poder-2', 'item-de-outro-jogo'] }]]);
  const primeiro = await unificarProgressoDoMapa(undefined, banco.ler, banco.atualizar);
  assert.deepEqual(primeiro.itens_concluidos, ['pomar-poder-1', 'pomar-poder-2', marcoDaUnificacaoDoMapa]);
  assert.deepEqual((await banco.ler(origens[0])).itens_concluidos, ['pomar-poder-1']);
  await banco.atualizar(identificadorDoMapaUnico(), { tipo: 'item_de_lista', identificador: 'pomar-poder-1', concluido: false });
  const segundo = await unificarProgressoDoMapa(undefined, banco.ler, banco.atualizar);
  assert.ok(!segundo.itens_concluidos.includes('pomar-poder-1'));
  assert.deepEqual(segundo.conquistas_concluidas, []);
});

testar('mantém contas isoladas do perfil local e retoma uma migração interrompida', async () => {
  assert.notEqual(identificadorDoMapaUnico(1), identificadorDoMapaUnico(2));
  assert.notEqual(identificadorDoMapaUnico(), identificadorDoMapaUnico(1));
  const origem = origensDoMapaUnico(1)[0];
  const banco = bancoSimulado([[origem, { ...vazio(), itens_concluidos: ['pomar-poder-1', 'pomar-poder-2'] }],
    [origensDoMapaUnico()[0], { ...vazio(), itens_concluidos: ['pomar-poder-3'] }]]);
  let gravacoes = 0;
  await assert.rejects(unificarProgressoDoMapa(1, banco.ler, async (...argumentos) => {
    if (++gravacoes === 2) throw new Error('Falha de gravação simulada');
    await banco.atualizar(...argumentos);
  }));
  assert.ok(!(await banco.ler(identificadorDoMapaUnico(1))).itens_concluidos.includes(marcoDaUnificacaoDoMapa));
  const salvo = await unificarProgressoDoMapa(1, banco.ler, banco.atualizar);
  assert.deepEqual(salvo.itens_concluidos, ['pomar-poder-1', 'pomar-poder-2', marcoDaUnificacaoDoMapa]);
  assert.deepEqual((await unificarProgressoDoMapa(2, banco.ler, banco.atualizar)).itens_concluidos, [marcoDaUnificacaoDoMapa]);
});

testar('marca um ponto sem completar irmãos, checklists ou conquistas', () => {
  const inicial = { etapa_atual: null, modo_spoilers: 'sem_spoilers', conquistas_concluidas: [], itens_concluidos: [] };
  const ponto = regiao.marcadores.find(({ camada }) => camada === 'locais-de-poder');
  const salvo = aplicarAlteracaoAoProgresso(inicial, { tipo: 'item_de_lista', identificador: ponto.identificador, concluido: true });
  assert.deepEqual(salvo.itens_concluidos, [ponto.identificador]);
  assert.deepEqual(salvo.conquistas_concluidas, []);
  assert.deepEqual(aplicarAlteracaoAoProgresso(salvo, { tipo: 'item_de_lista', identificador: ponto.identificador, concluido: false }), inicial);
});

testar('preserva vínculos e licença e remove a carta esquemática do pacote', () => {
  for (const numero of [2, 3, 5, 6]) {
    const ponto = regiao.marcadores.find(({ identificador }) => identificador === marcadorDoPassoDoWitcher(numero));
    assert.ok(ponto);
    assert.equal(passoDoMarcadorDoWitcher(ponto.camada, ponto.titulo), numero);
  }
  assert.equal(existsSync(new URL('../public/mapas/pomar-branco.svg', import.meta.url)), false);
  assert.match(readFileSync(new URL('../public/licencas/mapa-pomar-branco.txt', import.meta.url), 'utf8'), /Attribution-NonCommercial-ShareAlike 4.0/);
});

testar('usa todas as coordenadas originais e os ícones por tipo sem alterar os IDs salvos', () => {
  for (const ponto of regiao.marcadores) {
    assert.deepEqual(cartografiaDePomarBranco.coordenadas.get(ponto.identificador), ponto.coordenada_original);
    const icone = cartografiaDePomarBranco.icones.get(ponto.identificador);
    assert.match(icone.endereco, /^https:\/\/raw\.githubusercontent\.com\/witcher3map\/witcher3map\/[0-9a-f]{40}\/assets\/images\/icons\/[a-z]+\.png$/);
    assert.ok(icone.largura > 0 && icone.altura > 0);
  }
  assert.match(cartografiaDePomarBranco.icones.get('pomar-placa-1').endereco, /fasttravel\.png$/);
  assert.match(cartografiaDePomarBranco.icones.get('pomar-poder-1').endereco, /pop\.png$/);
  assert.match(cartografiaDePomarBranco.tiles, /\/white_orchard\/\{z\}\/\{x\}\/\{y\}\.png$/);
});

testar('alinha marcadores ao terreno Mercator e à numeração TMS em vários níveis de zoom', () => {
  const ponte = [-67.136, -72.202];
  assert.deepEqual(tileTmsDoPonto(...ponte, 3), { x: 2, y: 1 });
  assert.deepEqual(tileTmsDoPonto(...ponte, 4), { x: 4, y: 3 });
  assert.deepEqual(tileTmsDoPonto(...ponte, 5), { x: 9, y: 7 });
  for (const ponto of regiao.marcadores) {
    const posicao = posicaoDoPontoNoTerreno(...ponto.coordenada_original, 4);
    assert.ok(Math.abs(posicao.x - ponto.x) < 0.001);
    assert.ok(Math.abs(posicao.y - 2048 - ponto.y) < 0.001);
    for (const zoom of [2, 3, 5, 6]) {
      const ampliada = posicaoDoPontoNoTerreno(...ponto.coordenada_original, zoom);
      assert.ok(Math.abs(ampliada.x - posicao.x * 2 ** (zoom - 4)) < 1e-8);
      assert.ok(Math.abs(ampliada.y - posicao.y * 2 ** (zoom - 4)) < 1e-8);
    }
  }
});
