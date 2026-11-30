import assert from 'node:assert/strict';
import { test as testar } from 'node:test';
import { agendarSteam, intervaloDaAtualizacaoAutomatica } from '../src/temporizacao-steam.ts';

testar('aguarda tanto o intervalo automático quanto a pausa informada pelo proxy', (contexto) => {
  contexto.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 0 });
  const pausaAte = intervaloDaAtualizacaoAutomatica + 15_000;
  let consultas = 0;
  agendarSteam(Math.max(intervaloDaAtualizacaoAutomatica, pausaAte), () => { consultas += 1; });
  contexto.mock.timers.tick(intervaloDaAtualizacaoAutomatica);
  assert.equal(consultas, 0);
  contexto.mock.timers.tick(15_000);
  assert.equal(consultas, 1);
});

testar('cancela uma consulta agendada e respeita atrasos acima do limite de um temporizador', (contexto) => {
  contexto.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 0 });
  let consultas = 0;
  const cancelar = agendarSteam(500, () => { consultas += 1; });
  cancelar();
  const limite = 2_147_483_647;
  agendarSteam(limite + 500, () => { consultas += 1; });
  contexto.mock.timers.tick(limite);
  assert.equal(consultas, 0);
  contexto.mock.timers.tick(500);
  assert.equal(consultas, 1);
});
