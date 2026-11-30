import assert from 'node:assert/strict';
import { test as testar } from 'node:test';
import { criarConsultaDeSpoilers } from '../src/spoilers.ts';

const etapas = [
  { identificador: 'travessia' },
  { identificador: 'registros' },
  { identificador: 'antena' },
];
const spoilerDosRegistros = { revelar_na_etapa: 'registros', texto: 'Detalhe dos registros.' };
const spoilerDaAntena = { revelar_na_etapa: 'antena', texto: 'Detalhe da antena.' };

testar('oculta os spoilers no modo sem spoilers mesmo ao chegar à última etapa', () => {
  const consultar = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'sem_spoilers', etapa_atual: 'antena' });
  assert.equal(consultar(spoilerDosRegistros), null);
  assert.equal(consultar(spoilerDaAntena), null);
});

testar('revela cada spoiler a partir da etapa salva indicada no pacote', () => {
  const consultarNaTravessia = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'baseado_no_progresso', etapa_atual: 'travessia' });
  assert.equal(consultarNaTravessia(spoilerDosRegistros), null);

  const consultarNosRegistros = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'baseado_no_progresso', etapa_atual: 'registros' });
  assert.equal(consultarNosRegistros(spoilerDosRegistros), spoilerDosRegistros.texto);
  assert.equal(consultarNosRegistros(spoilerDaAntena), null);

  const consultarNaAntena = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'baseado_no_progresso', etapa_atual: 'antena' });
  assert.equal(consultarNaAntena(spoilerDosRegistros), spoilerDosRegistros.texto);
  assert.equal(consultarNaAntena(spoilerDaAntena), spoilerDaAntena.texto);
});

testar('mantém os spoilers ocultos quando falta uma etapa válida no progresso ou no pacote', () => {
  for (const etapa of [null, 'etapa-removida']) {
    const consultar = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'baseado_no_progresso', etapa_atual: etapa });
    assert.equal(consultar(spoilerDosRegistros), null);
  }

  const consultar = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'baseado_no_progresso', etapa_atual: 'antena' });
  assert.equal(consultar({ revelar_na_etapa: 'etapa-removida', texto: 'Detalhe.' }), null);
});

testar('exibe todos os detalhes no modo completo antes de salvar uma etapa', () => {
  const consultar = criarConsultaDeSpoilers(etapas, { modo_spoilers: 'completo', etapa_atual: null });
  assert.equal(consultar(spoilerDosRegistros), spoilerDosRegistros.texto);
  assert.equal(consultar(spoilerDaAntena), spoilerDaAntena.texto);
  assert.equal(consultar(null), null);
});
