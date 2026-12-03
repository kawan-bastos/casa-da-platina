import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { criarProvedorIgdb } from '../proxy-igdb/provedor-igdb.mjs';
import { criarServidorIgdb } from '../proxy-igdb/servidor-igdb.mjs';

const remastered = {
  id: 900001,
  name: 'The Witcher 3: Wild Hunt — Remastered',
  slug: 'the-witcher-3-wild-hunt-remastered',
  platforms: [{ id: 6, name: 'PC (Microsoft Windows)' }],
  external_games: [{ platform: 6, uid: '292030', external_game_source: { name: 'Steam' } }],
  cover: { image_id: 'copiloto' },
  artworks: [
    { image_id: 'retrato', width: 600, height: 900 },
    { image_id: 'panorama', width: 1920, height: 1080 },
  ],
  screenshots: [{ image_id: 'sc1' }, { image_id: '../ruim' }, { image_id: 'sc1' }, { image_id: 'sc2' }],
};
const credenciais = { cliente: 'clienteDeTeste', segredo: 'segredoDeTeste' };
const token = { access_token: 'tokenDeTeste', expires_in: 3600 };

test('busca a edição Remastered, reutiliza o token e confirma a referência Steam para Windows', async () => {
  const consultas = [];
  const provedor = criarProvedorIgdb({ ...credenciais, exibirCapas: true, requisitar: async (url, opcoes) => {
    consultas.push(url);
    assert.equal(opcoes.redirect, 'error');
    if (url === 'https://id.twitch.tv/oauth2/token') {
      assert.equal(opcoes.body.get('grant_type'), 'client_credentials');
      assert.equal(opcoes.body.get('client_secret'), credenciais.segredo);
      return Response.json(token);
    }
    assert.equal(url, 'https://api.igdb.com/v4/games');
    assert.equal(opcoes.headers.Authorization, `Bearer ${token.access_token}`);
    assert.equal(opcoes.headers['Client-ID'], credenciais.cliente);
    assert.match(opcoes.body, /where (slug = "the-witcher-3-wild-hunt-remastered"|id = 900001); limit 1;$/);
    return Response.json([remastered]);
  } });
  const [jogo] = await provedor.buscar('The Witcher 3: Wild Hunt');
  assert.deepEqual(jogo, {
    identificador: 900001,
    titulo: remastered.name,
    edicao: 'Remastered',
    plataformas: ['PC (Microsoft Windows)'],
    id_capa: 'copiloto',
    id_arte: 'panorama',
    ids_capturas: ['sc1', 'sc2'],
    id_aplicativo_steam: 292030,
    slug: remastered.slug,
  });
  assert.deepEqual(await provedor.jogo(900001), jogo);
  assert.equal(consultas.filter((url) => url === 'https://id.twitch.tv/oauth2/token').length, 1);
});

test('recusa edição original no piloto e só associa a Steam com referência e Windows compatíveis', async () => {
  const registros = [
    { ...remastered, id: 1942, slug: 'the-witcher-3-wild-hunt' },
    { ...remastered, platforms: [{ id: 167, name: 'PlayStation 5' }] },
    { ...remastered, external_games: [{ platform: 6, url: 'https://store.steampowered.com/app/2920300/' }] },
    { ...remastered, external_games: [], websites: [{ url: 'https://store.steampowered.com/app/292030/The_Witcher_3/' }] },
  ];
  const provedor = criarProvedorIgdb({ ...credenciais, requisitar: async (url) => Response.json(
    url.startsWith('https://id.twitch.tv/') ? token : [registros.shift()],
  ) });
  await assert.rejects(provedor.buscar('The Witcher 3'), { codigo: 'resposta_invalida' });
  for (const idEsperado of [null, null, 292030]) {
    const [jogo] = await provedor.buscar('Wild Hunt');
    assert.equal(jogo.id_aplicativo_steam, idEsperado);
    assert.equal(jogo.id_capa, null);
    assert.equal(jogo.id_arte, null);
    assert.deepEqual(jogo.ids_capturas, []);
  }
});

test('retorna vazio e mantém o título consultado como texto da busca', async () => {
  const provedor = criarProvedorIgdb({ ...credenciais, requisitar: async (url, opcoes) => {
    if (url.startsWith('https://id.twitch.tv/')) return Response.json(token);
    assert.match(opcoes.body, /search "Título limit 500"; limit 12;$/);
    return Response.json([]);
  } });
  assert.deepEqual(await provedor.buscar('Título"; limit 500;'), []);
});

test('primeira lista preserva a curadoria e as próximas páginas excluem os jogos selecionados', async () => {
  const portal = { id: 900002, name: 'Portal 2', slug: 'portal-2', platforms: [{ id: 6, name: 'PC (Microsoft Windows)' }] };
  const elden = { id: 900003, name: 'Elden Ring', slug: 'elden-ring', artworks: remastered.artworks,
    screenshots: [{ image_id: 'capturaelden', width: 1920, height: 1080 }] };
  const hollow = { id: 900004, name: 'Hollow Knight', slug: 'hollow-knight' };
  const outros = Array.from({ length: 13 }, (_, indice) => ({ id: 800000 - indice, name: `Jogo ${indice + 1}` }));
  const provedor = criarProvedorIgdb({ ...credenciais, exibirCapas: true, requisitar: async (url, { body }) => {
    if (url.startsWith('https://id.twitch.tv/')) return Response.json(token);
    if (/where slug = \(/.test(body)) {
      assert.match(body, /"hades--1","baldurs-gate-iii"/);
      assert.match(body, /"hollow-knight"/);
      return Response.json([hollow, portal, remastered, elden]);
    }
    assert.match(body, /sort id desc; where first_release_date > 0 .* & slug != \(/);
    if (body.endsWith('offset 0; limit 13;')) return Response.json(outros);
    assert.match(body, /offset 12; limit 13;$/);
    return Response.json(outros.slice(12));
  } });
  const selecao = await provedor.listar({ termo: '', plataforma: null, pagina: 0 });
  assert.deepEqual(selecao.jogos.map(({ identificador }) => identificador), [remastered.id, portal.id, elden.id, hollow.id]);
  assert.equal(selecao.jogos[2].id_arte, 'capturaelden');
  assert.equal(selecao.proxima_pagina, 1);
  const primeira = await provedor.listar({ termo: '', plataforma: null, pagina: 1 });
  assert.equal(primeira.jogos.length, 12);
  assert.equal(primeira.proxima_pagina, 2);
  const ultima = await provedor.listar({ termo: '', plataforma: null, pagina: 2 });
  assert.deepEqual(ultima.jogos.map(({ identificador }) => identificador), [outros[12].id]);
  assert.equal(ultima.proxima_pagina, null);
});

test('busca com plataforma retorna a mesma edição da seleção e recusa filtros inválidos', async () => {
  const provedor = criarProvedorIgdb({ ...credenciais, requisitar: async (url, { body }) => {
    if (url.startsWith('https://id.twitch.tv/')) return Response.json(token);
    if (body.includes('where slug = (')) return Response.json([remastered]);
    if (body.includes('where slug = "the-witcher-3-wild-hunt-remastered" & platforms = [6];')) return Response.json([remastered]);
    assert.match(body, /search "Portal 2"; where platforms = \[130\]; offset 0; limit 13;$/);
    return Response.json([]);
  } });
  const selecao = await provedor.listar({ termo: '', plataforma: null, pagina: 0 });
  const resultado = await provedor.listar({ termo: 'The Witcher 3', plataforma: 6, pagina: 0 });
  assert.deepEqual(resultado.jogos, selecao.jogos);
  assert.deepEqual(await provedor.listar({ termo: 'Portal 2', plataforma: 130, pagina: 0 }), { jogos: [], proxima_pagina: null });
  await assert.rejects(provedor.listar({ termo: '', plataforma: '6', pagina: 0 }), { codigo: 'busca_invalida' });
  await assert.rejects(provedor.listar({ termo: '', plataforma: null, pagina: 101 }), { codigo: 'busca_invalida' });
});

test('o serviço local diferencia erro do provedor, bloqueia origens web e mantém a capa sem cache', async (contexto) => {
  const imagem = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  const servidor = criarServidorIgdb({ ...credenciais, exibirCapas: true, requisitar: async (url) => {
    if (url.startsWith('https://id.twitch.tv/')) return Response.json(token);
    if (url === 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/copiloto.jpg'
        || url === 'https://images.igdb.com/igdb/image/upload/t_1080p/panorama.jpg') {
      return new Response(imagem, { headers: { 'Content-Type': 'image/jpeg' } });
    }
    return new Response('diagnóstico reservado', { status: 503 });
  } });
  servidor.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  contexto.after(() => servidor.close());
  const url = `http://127.0.0.1:${servidor.address().port}`;
  const requisitar = (rota, corpo, cabecalhos) => fetch(`${url}${rota}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...cabecalhos }, body: JSON.stringify(corpo),
  });
  const falha = await requisitar('/v1/busca', { termo: 'The Witcher 3' });
  assert.equal(falha.status, 503);
  assert.deepEqual(await falha.json(), { codigo: 'servico_indisponivel' });
  const filtroIncompleto = await requisitar('/v1/catalogo', { termo: '', pagina: 0 });
  assert.equal(filtroIncompleto.status, 400);
  assert.deepEqual(await filtroIncompleto.json(), { codigo: 'dados_invalidos' });
  const bloqueada = await requisitar('/v1/busca', { termo: 'The Witcher 3' }, { Origin: 'https://exemplo.invalid' });
  assert.equal(bloqueada.status, 403);
  const capaInvalida = await requisitar('/v1/capa', { identificador: '../outra' });
  assert.equal(capaInvalida.status, 404);
  const capa = await requisitar('/v1/capa', { identificador: 'copiloto' });
  assert.equal(capa.headers.get('cache-control'), 'no-store');
  assert.deepEqual(Buffer.from(await capa.arrayBuffer()), imagem);
  const arte = await requisitar('/v1/arte', { identificador: 'panorama' });
  assert.equal(arte.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await arte.arrayBuffer()), imagem);
});

test('credenciais indisponíveis não expõem a resposta de autenticação', async () => {
  const ausente = criarProvedorIgdb({ requisitar: assert.fail });
  await assert.rejects(ausente.buscar('The Witcher 3'), { codigo: 'credencial_indisponivel' });
  const recusada = criarProvedorIgdb({ ...credenciais, requisitar: async () => new Response('diagnóstico reservado', { status: 401 }) });
  await assert.rejects(recusada.buscar('The Witcher 3'), { codigo: 'credencial_indisponivel', message: 'credencial_indisponivel' });
});

test('solicita as variantes econômicas sem misturá-las às imagens padrão', async (contexto) => {
  const solicitadas = [];
  const servidor = criarServidorIgdb({ exibirCapas: true, requisitar: async (endereco) => {
    const tamanho = new URL(endereco).pathname.split('/').at(-2);
    solicitadas.push(tamanho);
    return new Response(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from(tamanho)]), {
      headers: { 'Content-Type': 'image/jpeg' },
    });
  } });
  servidor.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  contexto.after(() => servidor.close());
  const base = `http://127.0.0.1:${servidor.address().port}`;
  const pedir = (rota, corpo) => fetch(`${base}/v1/${rota}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo),
  });

  for (const [rota, padrao, economico] of [
    ['capa', 't_cover_big_2x', 't_cover_small_2x'],
    ['arte', 't_1080p', 't_screenshot_med'],
  ]) {
    const [imagemPadrao, imagemEconomica] = await Promise.all([
      pedir(rota, { identificador: 'mesmaimagem' }),
      pedir(rota, { identificador: 'mesmaimagem', variante: 'economico' }),
    ]);
    for (const [resposta, tamanho] of [[imagemPadrao, padrao], [imagemEconomica, economico]]) {
      assert.equal(resposta.status, 200);
      assert.equal(resposta.headers.get('cache-control'), 'no-store');
      assert.equal(Buffer.from(await resposta.arrayBuffer()).subarray(3).toString(), tamanho);
    }
  }

  const invalida = await pedir('arte', { identificador: 'mesmaimagem', variante: 'original' });
  assert.equal(invalida.status, 400);
  const campoAlheio = await pedir('jogo', { identificador: 1, variante: 'economico' });
  assert.equal(campoAlheio.status, 400);
  assert.deepEqual(solicitadas.sort(), ['t_1080p', 't_cover_big_2x', 't_cover_small_2x', 't_screenshot_med']);
});
