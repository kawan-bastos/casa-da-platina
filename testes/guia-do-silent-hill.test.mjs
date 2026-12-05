import assert from 'node:assert/strict';
import { test as testar } from 'node:test';
import {
  capitulosDoSilentHill, caminhoDoSilentHill, guiasDoSilentHill, idsDeProgressoDoSilentHill, idSteamDoSilentHill,
  plataformaDoSilentHillSalva,
} from '../src/guia-do-silent-hill.ts';
testar('usa o AppID canônico do remake na rota da ficha', () => {
  assert.equal(caminhoDoSilentHill, `#/jogos/steam/${idSteamDoSilentHill}`);
});

testar('cobre as listas do jogo base com platina exclusiva no PS5', () => {
  assert.deepEqual(Object.values(guiasDoSilentHill).map(({ conquistas }) => conquistas.length), [43, 43, 44]);
  for (const [plataforma, guia] of Object.entries(guiasDoSilentHill)) {
    const ids = guia.conquistas.map(({ identificador }) => identificador);
    assert.equal(ids.length, new Set(ids).size);
    assert.equal(ids.includes('you-made-me-happy'), plataforma === 'playstation');
    assert.deepEqual(new Set(guia.etapas.flatMap(({ conquistas }) => conquistas)), new Set(ids));
    assert.deepEqual(new Set(guia.etapas.flatMap(({ listas }) => listas)), new Set(guia.listas.map(({ identificador }) => identificador)));
    assert.ok(guia.conquistas.every(({ dlc }) => dlc === null));
  }
});

testar('mantém 120 colecionáveis individuais e ligados às conquistas da coleta', () => {
  const categorias = [['archivist', 'memorandos', 68], ['pieces-unarranged', 'fotos', 26], ['echoes', 'vislumbres', 26]];
  for (const guia of Object.values(guiasDoSilentHill)) {
    const todos = guia.listas.flatMap(({ itens }) => itens.map(({ identificador }) => identificador));
    assert.equal(new Set(todos).size, todos.length);
    for (const [conquista, prefixo, quantidade] of categorias) {
      const listas = guia.listas.filter(({ identificador }) => identificador.startsWith(`${prefixo}-`));
      assert.equal(listas.flatMap(({ itens }) => itens).length, quantidade);
      assert.deepEqual(guia.conquistas.find(({ identificador }) => identificador === conquista).listas,
        listas.map(({ identificador }) => identificador));
    }
  }
  for (const { local, alerta, acoes, conferencia } of capitulosDoSilentHill) {
    assert.ok(local && alerta && acoes.length >= 3 && conferencia);
  }
});

testar('recupera a seleção e mantém chaves distintas por plataforma', () => {
  assert.equal(new Set(Object.values(idsDeProgressoDoSilentHill)).size, 3);
  for (const plataforma of ['steam', 'xbox', 'playstation']) {
    assert.equal(plataformaDoSilentHillSalva({ getItem: () => plataforma }), plataforma);
  }
  assert.equal(plataformaDoSilentHillSalva({ getItem: () => 'ps4' }), 'steam');
});
