import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test as testar } from 'node:test';
import { marcadorConcluido, revelarMarcadores } from '../src/marcadores-do-mapa.ts';
import { criarConsultaDeSpoilers } from '../src/spoilers.ts';

const exemplo = JSON.parse(readFileSync(new URL('../exemplos/pacotes/arquipelago-do-ambar.json', import.meta.url), 'utf8'));
const marcadores = exemplo.mapas[0].regioes[1].marcadores.map((marcador) => ({
  ...marcador, spoiler: marcador.spoiler ?? null,
}));

function revelar(modo_spoilers, etapa_atual) {
  const consultar = criarConsultaDeSpoilers(exemplo.guia.etapas, { modo_spoilers, etapa_atual });
  return revelarMarcadores(marcadores, consultar);
}

testar('retira o ponto inteiro antes da contagem, da busca, das camadas e dos detalhes', () => {
  for (const [modo, etapa] of [
    ['sem_spoilers', 'atravessar-o-canal'],
    ['baseado_no_progresso', null],
    ['baseado_no_progresso', 'vistoriar-a-enseada'],
  ]) {
    const visiveis = revelar(modo, etapa);
    assert.deepEqual(visiveis.map(({ identificador }) => identificador), ['boia-do-canal']);
    assert.deepEqual(visiveis.map(({ camada }) => camada), ['navegacao']);
    assert.equal(visiveis[0].textoDoSpoiler, null);
  }
});

testar('disponibiliza o marcador e o texto autorizado pela etapa salva ou no modo completo', () => {
  for (const [modo, etapa] of [['baseado_no_progresso', 'atravessar-o-canal'], ['completo', null]]) {
    const visiveis = revelar(modo, etapa);
    const refugio = visiveis.find(({ identificador }) => identificador === 'refugio-dos-cartografos');
    assert.equal(visiveis.length, 2);
    assert.equal(refugio.camada, 'exploracao');
    assert.equal(refugio.textoDoSpoiler, marcadores[1].spoiler.texto);
  }
});

testar('conclui o marcador quando todos os vínculos estão marcados no tipo correspondente', () => {
  const vinculos = { conquistas: ['registro'], itens: ['registro', 'segundo'] };
  const progresso = { conquistas: new Set(['registro']), itens: new Set(['segundo']) };
  assert.equal(marcadorConcluido(vinculos, progresso), false);
  progresso.itens.add('registro');
  assert.equal(marcadorConcluido(vinculos, progresso), true);
  progresso.conquistas.delete('registro');
  assert.equal(marcadorConcluido(vinculos, progresso), false);
});

testar('distingue itens, conquistas e pontos sem progresso vinculado', () => {
  const progresso = { conquistas: new Set(['luz-da-enseada']), itens: new Set(['diario-da-rota']) };
  const [cais, farol, mirante] = exemplo.mapas[0].regioes[0].marcadores;
  assert.equal(marcadorConcluido({ conquistas: [], ...cais }, progresso), true);
  assert.equal(marcadorConcluido({ itens: [], ...farol }, progresso), true);
  assert.equal(marcadorConcluido({ conquistas: [], itens: [], ...mirante }, progresso), false);
});
