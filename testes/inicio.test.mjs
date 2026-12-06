import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test as testar } from 'node:test';
import { buscarNoInicio } from '../src/busca.ts';
import { jogosLocaisReais, percentualDoProgresso, resumirJornadas, resumirProgressoDoGuia } from '../src/dados-do-inicio.ts';

const arquipelago = JSON.parse(readFileSync(new URL('../exemplos/pacotes/arquipelago-do-ambar.json', import.meta.url), 'utf8'));
// Exercita o painel com um checklist vinculado à conquista.
arquipelago.guia.conquistas[0].listas = ['preparativos-da-rota'];
const semMarcacoes = { etapa_atual: null, modo_spoilers: 'sem_spoilers', conquistas_concluidas: [], itens_concluidos: [] };

testar('conta uma platina por jogo e exclui pacotes de demonstração do painel', () => {
  const guiaLocal = {
    ...arquipelago,
    jogo: { ...arquipelago.jogo, identificador: 'witcher-pacote', id_aplicativo_steam: 292030 },
    manifesto: { ...arquipelago.manifesto, identificador: 'witcher-local' },
  };
  const guiaPublicado = { ...guiaLocal, jogo: { ...guiaLocal.jogo, identificador: 'witcher-publicado' } };
  const silentHill = { ...guiaLocal, jogo: { ...guiaLocal.jogo, identificador: 'silent-hill-2', id_aplicativo_steam: 2124490 } };
  const progressoSalvo = { ...semMarcacoes, etapa_atual: 'atravessar-o-canal' };
  const pacotes = [arquipelago, guiaLocal, guiaPublicado];
  assert.deepEqual(jogosLocaisReais(pacotes), [guiaLocal, guiaPublicado]);
  const resumo = resumirJornadas([...jogosLocaisReais(pacotes), silentHill],
    [progressoSalvo, progressoSalvo, semMarcacoes],
    new Map([[292030, { ativa: true, progresso: { marcados: 4, total: 78 } }]]));
  assert.equal(resumo.emAndamento.length, 1);
  assert.deepEqual(resumo.emAndamento[0].objetivos, { marcados: 4, total: 78 });
  const inativas = resumirJornadas([guiaPublicado, silentHill],
    [{ ...progressoSalvo, itens_concluidos: ['diario-da-rota'] }, semMarcacoes],
    new Map([[292030, { ativa: false }], [2124490, { ativa: false }]]));
  assert.equal(inativas.emAndamento.length, 0);
  assert.equal(inativas.porJogo.get('witcher-publicado').marcados, 1);
  assert.equal(resumirJornadas([silentHill], [semMarcacoes],
    new Map([[2124490, { ativa: true }]])).emAndamento.length, 1);
});

testar('busca jogos, guias e conquistas locais sem exigir acentos', () => {
  assert.deepEqual(buscarNoInicio([arquipelago], ' ambar ').map(({ tipo }) => tipo), ['Jogo', 'Guia']);
  assert.deepEqual(buscarNoInicio([arquipelago], 'luz da enseada').map(({ tipo, identificador }) => [tipo, identificador]), [
    ['Conquista', 'luz-da-enseada'],
  ]);
  assert.deepEqual(buscarNoInicio([arquipelago], '  '), []);
  assert.deepEqual(buscarNoInicio([arquipelago], 'travessia secreta'), []);
});

testar('ignora marcações e etapas de versões anteriores ausentes do guia atual', () => {
  const resumo = resumirJornadas([arquipelago], [{
    ...semMarcacoes, etapa_atual: 'etapa-retirada', conquistas_concluidas: ['conquista-retirada'], itens_concluidos: ['item-retirado'],
  }]);
  assert.equal(resumo.guiasConcluidos, 0);
  assert.deepEqual(resumo.emAndamento, []);
  assert.deepEqual(resumo.pendentes, []);
  assert.deepEqual(resumo.porJogo.get(arquipelago.jogo.identificador), { marcados: 0, total: 3 });
});

testar('mantém conquistas e checklists independentes e reconhece o fim do guia', () => {
  const emCurso = resumirJornadas([arquipelago], [{
    ...semMarcacoes, etapa_atual: 'atravessar-o-canal', itens_concluidos: ['diario-da-rota'],
  }]);
  assert.equal(emCurso.guiasConcluidos, 0);
  assert.equal(percentualDoProgresso(emCurso.emAndamento[0].objetivos), 33);
  assert.equal(emCurso.emAndamento[0].etapa.titulo, 'Atravessar o canal');
  assert.equal(emCurso.pendentes[0].conquista.titulo, 'Luz da Enseada');
  assert.equal(emCurso.pendentes[0].itensMarcados, 1);

  const concluido = resumirJornadas([arquipelago], [{
    ...semMarcacoes, etapa_atual: 'atravessar-o-canal',
    itens_concluidos: ['diario-da-rota', 'boia-de-sinalizacao'], conquistas_concluidas: ['luz-da-enseada'],
  }]);
  assert.equal(concluido.guiasConcluidos, 1);
  assert.deepEqual(concluido.emAndamento, []);
  assert.deepEqual(concluido.pendentes, []);
  assert.equal(percentualDoProgresso(concluido.porJogo.get(arquipelago.jogo.identificador)), 100);
});

testar('deixa a barra ausente sem objetivos e reserva 100% para a conclusão', () => {
  assert.equal(percentualDoProgresso({ marcados: 0, total: 0 }), null);
  assert.equal(percentualDoProgresso({ marcados: 199, total: 200 }), 99);
});

testar('classifica o guia pelo progresso manual válido, mesmo sem etapa salva', () => {
  const { guia } = arquipelago;
  assert.equal(resumirProgressoDoGuia(guia, semMarcacoes).situacao, 'nao-iniciado');
  assert.equal(resumirProgressoDoGuia(guia, {
    ...semMarcacoes, itens_concluidos: ['diario-da-rota'],
  }).situacao, 'em-andamento');
  assert.equal(resumirProgressoDoGuia(guia, {
    ...semMarcacoes, conquistas_concluidas: ['luz-da-enseada'], itens_concluidos: ['diario-da-rota', 'boia-de-sinalizacao'],
  }).situacao, 'concluido');
});

 testar('conta jornadas de console sem Steam e não conclui console com os desbloqueios Steam', () => {
  const jogo = { ...arquipelago, jogo: { ...arquipelago.jogo, id_aplicativo_steam: 268910 } };
  const resumir = (estado) => resumirJornadas([jogo, jogo], [semMarcacoes, semMarcacoes], new Map([[268910, estado]]));
  assert.equal(resumir({ ativa: true, localAtiva: true }).emAndamento.length, 1);
  assert.equal(resumir({ ativa: true, localAtiva: true, progresso: { marcados: 42, total: 42 } }).guiasConcluidos, 0);
  assert.equal(resumir({ ativa: false, localAtiva: false }).emAndamento.length, 0);
  assert.equal(resumir({ ativa: true, localAtiva: false }).emAndamento.length, 1);
});
