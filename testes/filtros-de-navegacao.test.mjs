import assert from 'node:assert/strict';
import test from 'node:test';
import { filtrosValidosDosGuias, lerFiltrosLembrados, salvarFiltrosLembrados } from '../src/filtros-de-navegacao.ts';

function simularArmazenamento(teste) {
  const descritor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const dados = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (chave) => dados.get(chave) ?? null,
      setItem: (chave, valor) => dados.set(chave, valor),
      removeItem: (chave) => dados.delete(chave),
    },
  });
  teste.after(() => {
    if (descritor) Object.defineProperty(globalThis, 'localStorage', descritor);
    else delete globalThis.localStorage;
  });
  return dados;
}

test('guarda as preferências de cada lista sem busca ou página e apaga ao desligar', (teste) => {
  const dados = simularArmazenamento(teste);
  assert.equal(lerFiltrosLembrados(), null);
  const filtros = {
    plataformaDoCatalogo: 167,
    guias: {
      plataforma: 'playstation 4', dificuldade: 'leve', tempo: 'medio', semPerdiveis: true,
      situacao: 'concluido', ordem: 'decrescente', porPagina: 12,
    },
  };
  const guias = filtrosValidosDosGuias({ ...filtros.guias, busca: 'Hades', pagina: 3 });
  salvarFiltrosLembrados({ ...filtros, guias });
  assert.deepEqual(JSON.parse([...dados.values()][0]), filtros);
  assert.deepEqual(lerFiltrosLembrados(), filtros);
  salvarFiltrosLembrados(null);
  assert.equal(dados.size, 0);
  assert.equal(lerFiltrosLembrados(), null);
});

test('descarta campos inválidos e recupera campos válidos do mesmo registro', (teste) => {
  const dados = simularArmazenamento(teste);
  const chave = 'casa-da-platina:filtros-lembrados';
  dados.set(chave, JSON.stringify({ plataformaDoCatalogo: 999, guias: {
    plataforma: 48, dificuldade: 'leve', tempo: 'inválido', semPerdiveis: 'sim',
    situacao: 'nao-iniciado', ordem: 'aleatoria', porPagina: 500, busca: 'Hades', pagina: 3,
  } }));
  assert.deepEqual(lerFiltrosLembrados(), {
    plataformaDoCatalogo: null,
    guias: { ...filtrosValidosDosGuias(), dificuldade: 'leve' },
  });
  dados.set(chave, 'registro corrompido');
  assert.equal(lerFiltrosLembrados(), null);
});
