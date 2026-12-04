import assert from 'node:assert/strict';
import test from 'node:test';
import { acompanharHistoricoDeNotificacoes, lerHistoricoDeNotificacoes, marcarNotificacoesComoLidas,
  registrarNotificacao } from '../src/historico-de-notificacoes.ts';

const chave = 'casa-da-platina:notificacoes';

function simularPerfil(teste) {
  const dados = new Map();
  const simulacoes = {
    window: new EventTarget(),
    localStorage: {
      getItem: (chave) => dados.get(chave) ?? null,
      setItem: (chave, valor) => dados.set(chave, valor),
    },
  };
  for (const [nome, simulacao] of Object.entries(simulacoes)) {
    const descritor = Object.getOwnPropertyDescriptor(globalThis, nome);
    Object.defineProperty(globalThis, nome, { configurable: true, value: simulacao });
    teste.after(() => {
      if (descritor) Object.defineProperty(globalThis, nome, descritor);
      else delete globalThis[nome];
    });
  }
  return dados;
}

const primeira = {
  identificador: 'primeira', tipo: 'steam', titulo: 'Primeira notificação', detalhes: 'Registro de teste.',
  criadaEm: Date.UTC(2026, 0, 1), lida: false, destino: '#/progresso',
};
const segunda = { ...primeira, identificador: 'segunda', criadaEm: Date.UTC(2026, 0, 2) };

test('ordena as notificações e ignora entradas inválidas e destinos externos', (teste) => {
  const dados = simularPerfil(teste);
  dados.set(chave, JSON.stringify([primeira, { ...segunda, destino: 'https://exemplo.invalid/' }, segunda,
    { ...primeira, identificador: 'invalida', criadaEm: 9e15 }, null]));
  const historico = lerHistoricoDeNotificacoes();
  assert.deepEqual(historico, [{ ...segunda, destino: undefined }, primeira]);
  assert.equal(lerHistoricoDeNotificacoes(), historico);
  dados.set(chave, 'registro corrompido');
  assert.deepEqual(lerHistoricoDeNotificacoes(), []);
});

test('marca uma ou todas no histórico mais recente e preserva as demais notificações', (teste) => {
  const dados = simularPerfil(teste);
  dados.set(chave, JSON.stringify([primeira]));
  assert.equal(lerHistoricoDeNotificacoes()[0].lida, false);
  dados.set(chave, JSON.stringify([primeira, segunda]));

  let mudancas = 0;
  const parar = acompanharHistoricoDeNotificacoes(() => { mudancas += 1; });
  try {
    marcarNotificacoesComoLidas('primeira');
    assert.deepEqual(lerHistoricoDeNotificacoes(), [segunda, { ...primeira, lida: true }]);
    assert.equal(mudancas, 1);
    marcarNotificacoesComoLidas();
    assert.deepEqual(JSON.parse(dados.get(chave)), [{ ...segunda, lida: true }, { ...primeira, lida: true }]);
    assert.equal(mudancas, 2);
    marcarNotificacoesComoLidas();
    assert.equal(mudancas, 2);
  } finally {
    parar();
  }
});

test('avisa uma vez por versão e preserva a leitura depois de adiar a atualização', (teste) => {
  simularPerfil(teste);
  const aviso = {
    ...primeira, identificador: 'atualizacao-do-aplicativo:0.9.1', tipo: 'aplicativo',
    destino: '#/configuracoes?categoria=atualizacoes',
  };
  registrarNotificacao(aviso);
  marcarNotificacoesComoLidas(aviso.identificador);
  registrarNotificacao({ ...aviso, criadaEm: segunda.criadaEm });
  assert.deepEqual(lerHistoricoDeNotificacoes(), [{ ...aviso, lida: true }]);
});
