import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test as testar } from 'node:test';
import { mapasDoWitcher, identificadorDoProgressoDoMapa, passoDoMarcadorDoWitcher, marcadorDoPassoDoWitcher } from '../src/mapa-do-witcher.ts';
import { guiasDoWitcher } from '../src/guia-do-witcher.ts';
import { criarConsultaDeSpoilers } from '../src/spoilers.ts';
import { revelarMarcadores } from '../src/marcadores-do-mapa.ts';
import { aplicarAlteracaoAoProgresso } from '../src/progresso.ts';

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

testar('protege descobertas antes da busca e revela pela etapa do guia selecionado', () => {
  const consultar = (modo_spoilers, etapa_atual) => criarConsultaDeSpoilers(guiasDoWitcher.steam.etapas, { modo_spoilers, etapa_atual });
  const visiveis = revelarMarcadores(regiao.marcadores, consultar('sem_spoilers', 'pomar-branco'));
  assert.ok(visiveis.length < 58);
  assert.ok(visiveis.every(({ camada }) => !['tesouros', 'colecionaveis', 'missoes', 'contratos'].includes(camada)));
  assert.equal(revelarMarcadores(regiao.marcadores, consultar('baseado_no_progresso', 'pomar-branco')).length, 58);
  assert.equal(revelarMarcadores(regiao.marcadores, consultar('completo', null)).length, 58);
});

testar('separa mapas por jogo, plataforma, edição e conta sem copiar o perfil local', () => {
  const chaves = [identificadorDoProgressoDoMapa('steam', 'ps5'), identificadorDoProgressoDoMapa('steam', 'ps5', 1),
    identificadorDoProgressoDoMapa('steam', 'ps5', 2), identificadorDoProgressoDoMapa('xbox', 'ps5'),
    identificadorDoProgressoDoMapa('playstation', 'ps5'), identificadorDoProgressoDoMapa('playstation', 'ps4')];
  assert.equal(new Set(chaves).size, 6);
  assert.ok(chaves.every((chave) => /^mapa-the-witcher-3-[a-z0-9-]+$/.test(chave)));
});

testar('marca um ponto sem completar irmãos, checklists ou conquistas', () => {
  const inicial = { etapa_atual: null, modo_spoilers: 'sem_spoilers', conquistas_concluidas: [], itens_concluidos: [] };
  const ponto = regiao.marcadores.find(({ camada }) => camada === 'locais-de-poder');
  const salvo = aplicarAlteracaoAoProgresso(inicial, { tipo: 'item_de_lista', identificador: ponto.identificador, concluido: true });
  assert.deepEqual(salvo.itens_concluidos, [ponto.identificador]);
  assert.deepEqual(salvo.conquistas_concluidas, []);
  assert.deepEqual(aplicarAlteracaoAoProgresso(salvo, { tipo: 'item_de_lista', identificador: ponto.identificador, concluido: false }), inicial);
});

testar('leva os vínculos aos passos certos e mantém carta e licença locais disponíveis', () => {
  for (const numero of [2, 3, 5, 6]) {
    const ponto = regiao.marcadores.find(({ identificador }) => identificador === marcadorDoPassoDoWitcher(numero));
    assert.ok(ponto);
    assert.equal(passoDoMarcadorDoWitcher(ponto.camada, ponto.titulo), numero);
  }
  const carta = readFileSync(new URL('../public/mapas/pomar-branco.svg', import.meta.url), 'utf8');
  assert.match(carta, /carta esquemática/);
  assert.doesNotMatch(carta, /<image|https?:\/\/.*\.(png|jpg)/);
  assert.match(readFileSync(new URL('../public/licencas/mapa-pomar-branco.txt', import.meta.url), 'utf8'), /Attribution-NonCommercial-ShareAlike 4.0/);
});
