import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { validarFichaOficial } from '../src/contrato-dos-guias/ficha.ts';
import { validarMapaOficial } from '../src/contrato-dos-guias/mapa.ts';
import {
  empacotarConteudoOficial, serializarConteudoOficial, validarPublicacaoDeGuia,
} from '../src/contrato-dos-guias/publicacao.ts';
import { conferirRevisaoDeGuia } from '../src/contrato-dos-guias/revisao.ts';
import { lerFichaOficial } from '../src/formato-do-guia-oficial.ts';
import {
  conquistasDaEdicaoOficial, conquistasSteamDaFichaOficial, identificadorDoProgressoDoGuiaOficial, listasDaEdicaoOficial,
} from '../src/progresso-do-guia-oficial.ts';

const raiz = new URL('../', import.meta.url);
const ler = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));
const lerDoProjeto = (arquivo) => ler(new URL(arquivo, raiz));
const catalogo = lerDoProjeto('conteudo/catalogo-dos-guias.json');

function guia(id) {
  const entrada = structuredClone(catalogo.guias.find((item) => item.id === id));
  const fonte = lerDoProjeto('conteudo/guia-' + id + '.json');
  const mapa = entrada.mapa && lerDoProjeto('conteudo/mapa-' + id + '.json');
  return { entrada, fonte, mapa };
}

function pronto({ entrada, fonte, mapa }) {
  const resultado = validarPublicacaoDeGuia(entrada, fonte, mapa);
  assert.equal(resultado.valido, true, JSON.stringify(resultado.problema));
  return resultado.dados;
}

function problemaDe(resultado, codigo, caminho) {
  assert.equal(resultado.valido, false, 'O validador aceitou dados inválidos.');
  assert.equal(resultado.problema.codigo, codigo);
  assert.ok(resultado.problema.caminho.startsWith(caminho), resultado.problema.caminho);
}

for (const id of ['a-short-hike', 'elden-ring']) {
  test('reexporta ' + id + ' sem perder campos, IDs ou ordem e entrega o pacote ao leitor', () => {
    const { entrada, fonte, mapa } = guia(id);
    fonte.metadadoDoEditor = { idioma: 'pt-BR' };
    fonte.ficha.capitulos[0].passos[0].notaDeRevisao = { revisores: ['autoria', 'edição'] };
    if (mapa) mapa.mapa.regioes[0].marcadores[0].proveniencia = { referencia: 'registro original' };
    const original = structuredClone({ entrada, fonte, mapa });

    pronto({ entrada, fonte, mapa });
    const pacote = empacotarConteudoOficial(fonte, entrada.id, entrada.versao);
    const json = JSON.parse(serializarConteudoOficial(pacote));
    assert.deepEqual(json, { ...original.fonte, id, versao: entrada.versao, versao_esquema: 2 });
    assert.deepEqual(lerFichaOficial(json), original.fonte.ficha);
    assert.deepEqual({ entrada, fonte, mapa }, original);
    if (mapa) {
      const pacoteDoMapa = empacotarConteudoOficial(mapa, id, entrada.mapa.versao);
      const lido = validarMapaOficial(JSON.parse(serializarConteudoOficial(pacoteDoMapa)));
      assert.deepEqual(lido.dados, original.mapa.mapa);
    }
  });
}

test('o leitor continua abrindo A Short Hike sem vínculo Steam, galeria ou IDs de passos', () => {
  const { entrada, fonte } = guia('a-short-hike');
  delete fonte.ficha.edicoes[0].steam;
  delete fonte.ficha.capturas;
  assert.ok(fonte.ficha.capitulos.every(({ passos }) => passos.every(({ id }) => id === undefined)));
  assert.equal(validarFichaOficial(fonte).valido, true);
  const lida = lerFichaOficial(empacotarConteudoOficial(fonte, entrada.id, entrada.versao));
  assert.equal(lida.edicoes[0].steam.appId, 1055540);
  problemaDe(validarPublicacaoDeGuia(entrada, fonte), 'regra_editorial', '/ficha/capturas');
});

test('separa validação de galeria e Steam do formato aceito pelo leitor', () => {
  const { entrada, fonte } = guia('a-short-hike');
  fonte.ficha.capturas.length = 4;
  problemaDe(validarPublicacaoDeGuia(entrada, fonte), 'regra_editorial', '/ficha/justificativaDasCapturas');
  fonte.ficha.justificativaDasCapturas = 'Limitação fictícia para conferir as regras de publicação.';
  pronto({ entrada, fonte });
  const ultima = fonte.ficha.capturas.at(-1);
  ultima.imagem = fonte.ficha.capturas[0].imagem + '?teste=outra-query';
  problemaDe(validarPublicacaoDeGuia(entrada, fonte), 'regra_editorial', '/ficha/capturas/3');
  ultima.imagem = guia('a-short-hike').fonte.ficha.capturas[3].imagem;
  delete fonte.ficha.edicoes[0].steam;
  assert.equal(validarFichaOficial(fonte).valido, true);
  problemaDe(validarPublicacaoDeGuia(entrada, fonte), 'regra_editorial', '/ficha/edicoes/0/steam');
});

test('leitor e publicação recusam campo inválido, ID repetido e vínculo inexistente', () => {
  const casos = [
    [(ficha) => { ficha.capitulos[0].passos[0].instrucoes = []; }, 'campo_invalido', '/ficha/capitulos/0/passos/0/instrucoes'],
    [(ficha) => { ficha.edicoes[1].id = ficha.edicoes[0].id; }, 'id_duplicado', '/ficha/edicoes/1/id'],
    [(ficha) => { ficha.conquistas[0].capitulo = 'alvo-ausente'; }, 'referencia_invalida', '/ficha/conquistas/0/capitulo'],
    [(ficha) => { delete ficha.edicoes[0].steam.conquistas[ficha.conquistas[0].id]; },
      'referencia_invalida', '/ficha/edicoes/0/steam/conquistas'],
  ];
  for (const [invalidar, codigo, caminho] of casos) {
    const { entrada, fonte } = guia('a-short-hike');
    invalidar(fonte.ficha);
    assert.equal(lerFichaOficial(fonte), undefined);
    problemaDe(validarPublicacaoDeGuia(entrada, fonte), codigo, caminho);
  }
});

test('o catálogo anuncia exatamente as famílias de plataforma representadas na ficha', () => {
  const { entrada, fonte } = guia('a-short-hike');
  for (const plataformas of [['Steam', 'PlayStation'], ['Steam', 'PlayStation', 'Xbox', 'Switch'],
    ['Steam', 'PlayStation', 'steam']]) {
    problemaDe(validarPublicacaoDeGuia({ ...entrada, plataformas }, fonte), 'referencia_invalida', '/catalogo/plataformas');
  }
});

test('detecta lista indisponível na edição, âncora ambígua e vínculo de mapa quebrado', () => {
  const { entrada, fonte, mapa } = guia('elden-ring');
  const meta = fonte.ficha.conquistas.find((item) => item.listas?.length && !item.edicoes);
  fonte.ficha.listas.find((item) => item.id === meta.listas[0]).edicoes = ['steam-pc'];
  problemaDe(validarPublicacaoDeGuia(entrada, fonte, mapa), 'referencia_invalida', '/ficha/conquistas');

  const colisao = guia('elden-ring');
  const capitulo = colisao.fonte.ficha.capitulos[0];
  colisao.fonte.ficha.capitulos.push({ ...structuredClone(capitulo), id: capitulo.id + '-passo-' + capitulo.passos[0].id });
  problemaDe(validarPublicacaoDeGuia(colisao.entrada, colisao.fonte, colisao.mapa), 'id_duplicado', '/ficha/capitulos/0/passos/0/id');

  const quebrado = guia('elden-ring');
  quebrado.mapa.mapa.regioes[0].marcadores[0].capitulo = 'alvo-ausente';
  assert.equal(validarMapaOficial(quebrado.mapa).valido, true);
  problemaDe(validarPublicacaoDeGuia(quebrado.entrada, quebrado.fonte, quebrado.mapa), 'referencia_invalida', '/mapa/regioes/0/marcadores/0');
});

test('uma revisão aditiva preserva as chaves e a aplicação da platina, checklist e Steam por edição', () => {
  const original = guia('elden-ring');
  const antes = pronto(original);
  const revisao = structuredClone(original);
  revisao.entrada.versao = '1.0.3';
  revisao.fonte.ficha.capitulos[0].passos[0].instrucoes.push('Confirme o ponto de referência de teste.');
  revisao.fonte.ficha.listas[0].itens.push({ id: 'item-novo-de-teste', texto: 'Consulte a referência de teste.' });
  const depois = pronto(revisao);
  assert.equal(conferirRevisaoDeGuia(depois, antes), undefined);

  const edicoes = depois.ficha.edicoes.map(({ id }) => id);
  const chaves = edicoes.map((id) => identificadorDoProgressoDoGuiaOficial(depois.entrada.id, id));
  assert.equal(new Set(chaves).size, 4);
  assert.ok(!chaves.includes(identificadorDoProgressoDoGuiaOficial('a-short-hike', 'steam-pc')));
  for (const edicao of depois.ficha.edicoes) {
    const metas = conquistasDaEdicaoOficial(depois.ficha, edicao.id);
    assert.equal(metas.length, 42);
    assert.equal(metas.some(({ grau }) => grau === 'Platina'), edicao.plataforma === 'playstation');
    assert.ok(listasDaEdicaoOficial(depois.ficha, edicao.id).flatMap(({ itens }) => itens)
      .some(({ id }) => id === antes.ficha.listas[0].itens[0].id));
  }

  const steam = depois.ficha.edicoes.find((edicao) => edicao.plataforma === 'steam').steam;
  const [id, chave] = Object.entries(steam.conquistas)[0];
  const definicoes = Object.values(steam.conquistas).map((identificador) => ({ identificador }));
  assert.deepEqual(conquistasSteamDaFichaOficial(steam, { definicoes, desbloqueios: { [chave]: null } }), new Set([id]));
  assert.deepEqual(conquistasSteamDaFichaOficial(steam, { definicoes, desbloqueios: {} }), new Set());
  assert.equal(conquistasSteamDaFichaOficial(steam, { definicoes: [], desbloqueios: { [chave]: null } }), undefined);
});

test('rejeita mudanças de identidade publicadas que ainda seriam válidas estruturalmente', () => {
  const anterior = pronto(guia('a-short-hike'));
  const novo = guia('a-short-hike');
  novo.fonte.ficha.edicoes[0].steam.appId += 1;
  assert.match(conferirRevisaoDeGuia(pronto(novo), anterior).caminho, /appId$/);
  novo.fonte.ficha.edicoes[0].steam.appId -= 1;
  const itens = novo.fonte.ficha.listas[0].itens;
  itens[0].id += '-renomeado';
  assert.equal(conferirRevisaoDeGuia(pronto(novo), anterior).codigo, 'identidade_alterada');
  assert.equal(lerFichaOficial(novo.fonte, anterior.ficha), undefined);
});

test('o publicador entrega os cinco guias e preserva dados extras de uma revisão isolada', (t) => {
  const pasta = mkdtempSync(join(tmpdir(), 'casa-da-platina-studio-'));
  t.after(() => rmSync(pasta, { recursive: true, force: true }));
  for (const caminho of ['conteudo', 'scripts/publicar-catalogo-dos-guias.mjs', 'src/contrato-dos-guias',
    'src/midias-dos-guias-oficiais.ts', 'src/validacao-do-guia-online.ts', 'package.json']) {
    cpSync(new URL(caminho, raiz), join(pasta, caminho), { recursive: true });
  }
  const repositorio = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { cwd: raiz, encoding: 'utf8' }).trim();
  const referencia = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: raiz, encoding: 'utf8' }).trim();
  const executar = () => spawnSync(process.execPath, ['scripts/publicar-catalogo-dos-guias.mjs'], {
    cwd: pasta, encoding: 'utf8', env: {
      ...process.env, GIT_DIR: repositorio, CASA_DA_PLATINA_BASE_DOS_GUIAS: referencia,
    },
  });
  const gravar = (arquivo, valor) => writeFileSync(join(pasta, 'conteudo', arquivo), serializarConteudoOficial(valor));

  const inicial = executar();
  assert.equal(inicial.status, 0, inicial.stderr);
  const destino = join(pasta, '.tmp', 'pages-guias');
  for (const { id, versao, ficha } of catalogo.guias) {
    const publicado = ler(join(destino, 'guias', id, versao + '.json'));
    assert.equal(publicado.id, id);
    assert.equal(publicado.versao_esquema, ficha ? 2 : 1);
    if (ficha) assert.ok(lerFichaOficial(publicado));
  }
  const versaoDoMapa = catalogo.guias.find(({ id }) => id === 'elden-ring').mapa.versao;
  assert.ok(validarMapaOficial(ler(join(destino, 'mapas/elden-ring', versaoDoMapa + '.json'))).valido);

  const { entrada, fonte } = guia('a-short-hike');
  fonte.ficha.metadadoFuturo = { preservar: ['um', 'dois'] };
  gravar('guia-a-short-hike.json', fonte);
  assert.match(executar().stderr, /incremente a versão do guia/);
  const novoCatalogo = structuredClone(catalogo);
  const novaEntrada = novoCatalogo.guias.find(({ id }) => id === entrada.id);
  const [maior, menor, revisao] = entrada.versao.split('.').map(Number);
  novaEntrada.versao = maior + '.' + menor + '.' + (revisao + 1);
  novaEntrada.metadadoFuturo = { manter: true };
  gravar('catalogo-dos-guias.json', novoCatalogo);

  // A saída de um guia novo pode entrar na mesma publicação sem registro em código.
  const novaFonte = lerDoProjeto('exemplos/guias-oficiais/guia-exemplo-de-ficha.json');
  novaFonte.ficha.edicoes.shift();
  novaFonte.ficha.capturas = fonte.ficha.capturas;
  const novo = { ...novaEntrada, id: 'travessia-do-vale', versao: '1.0.0', titulo: 'Travessia do Vale', plataformas: ['PlayStation'] };
  novoCatalogo.guias.push(novo);
  gravar('catalogo-dos-guias.json', novoCatalogo);
  gravar('guia-travessia-do-vale.json', novaFonte);

  const revisado = executar();
  assert.equal(revisado.status, 0, revisado.stderr);
  const pacoteAtualizado = join(destino, 'guias/a-short-hike', novaEntrada.versao + '.json');
  assert.deepEqual(ler(pacoteAtualizado).ficha, fonte.ficha);
  assert.deepEqual(ler(join(destino, 'catalogo.json')), novoCatalogo);
  assert.deepEqual(lerFichaOficial(ler(join(destino, 'guias/travessia-do-vale/1.0.0.json'))), novaFonte.ficha);
  fonte.ficha.capitulos[0].passos[0].instrucoes = [];
  gravar('guia-a-short-hike.json', fonte);
  const invalido = executar();
  assert.equal(invalido.status, 1);
  assert.match(invalido.stderr, /a-short-hike \/ficha\/capitulos\/0\/passos\/0\/instrucoes/);
  assert.notDeepEqual(ler(pacoteAtualizado).ficha, fonte.ficha);
});
