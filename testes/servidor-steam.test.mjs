import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test as testar } from 'node:test';
import { criarControleDeConsultas } from '../proxy-steam/limites-steam.mjs';
import { criarServidorSteam } from '../proxy-steam/servidor-steam.mjs';

const CHAVE_SIMULADA = 'chave-ficticia-do-teste-do-proxy';
const ID_STEAM64 = '76561202255233023';
const OUTRO_ID_STEAM64 = '76561202255233022';
const ID_APLICATIVO = 440;
const INICIO_DA_JANELA = Date.UTC(2026, 10, 30);
const ICONE_SIMULADO = 'a'.repeat(40) + '.jpg';

function respostaSteam(endereco) {
  switch (endereco.pathname) {
    case '/ISteamUser/ResolveVanityURL/v1/':
      return Response.json({ response: { success: 1, steamid: ID_STEAM64, message: 'não enviar' } });
    case '/IPlayerService/GetOwnedGames/v1/':
      return Response.json({ response: { game_count: 1, games: [{ appid: ID_APLICATIVO, name: 'Jogo de teste', playtime_forever: 85 }] } });
    case '/ISteamUserStats/GetPlayerAchievements/v1/':
      return Response.json({ playerstats: { success: true, achievements: [{ apiname: 'TESTE', achieved: 1, unlocktime: 42 }] } });
    case '/ISteamUserStats/GetSchemaForGame/v2/':
      assert.deepEqual(Object.fromEntries(endereco.searchParams), { appid: '292030', l: 'brazilian' });
      return Response.json({ game: { availableGameStats: { achievements: [
        { name: 'Teste.Um', displayName: 'Nome público', description: 'Descrição pública', hidden: 0, achieved: 1,
          icon: `https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/292030/${ICONE_SIMULADO}` },
        { name: 'TESTE.UM', displayName: 'Nome oculto', hidden: 1, icon: 'https://exemplo.test/fonte' },
      ] } } });
    default:
      assert.fail('O provedor tentou usar uma rota inesperada.');
  }
}

async function abrirProxy(contexto, { limites, enderecoProxyConfiavel, responder = respostaSteam, exporPerfilLegado = true } = {}) {
  const chamadas = [];
  const servidor = criarServidorSteam({
    chave: CHAVE_SIMULADA,
    limites,
    enderecoProxyConfiavel,
    exporPerfilLegado,
    async requisitar(endereco, opcoes) {
      chamadas.push({ endereco, opcoes });
      return responder(endereco);
    },
  });
  contexto.after(async () => {
    const fechado = once(servidor, 'close');
    servidor.close();
    servidor.closeAllConnections();
    await fechado;
  });
  servidor.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const origem = `http://127.0.0.1:${servidor.address().port}`;

  function enviar(rota, dados, { metodo = 'POST', cabecalhos, corpo = JSON.stringify(dados), ...opcoes } = {}) {
    return fetch(`${origem}${rota}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...cabecalhos },
      body: corpo,
      ...opcoes,
    });
  }
  return { enviar, chamadas };
}

async function verificarErro(resposta, estado, codigo) {
  assert.equal(resposta.status, estado);
  const corpo = await resposta.json();
  assert.deepEqual(Object.keys(corpo), ['erro']);
  assert.deepEqual(Object.keys(corpo.erro), ['codigo', 'mensagem']);
  assert.equal(corpo.erro.codigo, codigo);
  assert.equal(typeof corpo.erro.mensagem, 'string');
  assert.ok(!corpo.erro.mensagem.includes(CHAVE_SIMULADA));
}

testar('mantém as rotas de perfil desativadas por padrão', async (contexto) => {
  const { enviar, chamadas } = await abrirProxy(contexto, { exporPerfilLegado: false });
  for (const rota of ['/v1/perfil', '/v1/biblioteca', '/v1/conquistas']) {
    await verificarErro(await enviar(rota, {}), 404, 'rota_invalida');
  }
  assert.equal(chamadas.length, 0);
  assert.equal((await enviar('/v1/definicoes-conquistas', { idAplicativo: 292030 })).status, 200);
});

testar('preserva o contrato legado e consulta definições sem dados do perfil quando habilitado em teste', async (contexto) => {
  const { enviar, chamadas } = await abrirProxy(contexto);
  const operacoes = [
    ['/v1/perfil', { perfil: 'https://steamcommunity.com/id/perfil-de-teste' }, { idSteam64: ID_STEAM64 }],
    ['/v1/biblioteca', { idSteam64: ID_STEAM64 }, [{ idAplicativo: ID_APLICATIVO, nome: 'Jogo de teste' }]],
    ['/v1/conquistas', { idSteam64: ID_STEAM64, idAplicativo: ID_APLICATIVO }, [{ identificador: 'TESTE', concluida: true, nome: null }]],
    ['/v1/definicoes-conquistas', { idAplicativo: 292030 }, [
      { identificador: 'Teste.Um', titulo: 'Nome público', descricao: 'Descrição pública', oculta: false, icone: ICONE_SIMULADO },
      { identificador: 'TESTE.UM', titulo: 'Nome oculto', descricao: null, oculta: true, icone: null },
    ]],
  ];
  for (const [rota, entrada, dados] of operacoes) {
    const resposta = await enviar(rota, entrada);
    assert.equal(resposta.status, 200);
    assert.equal(resposta.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await resposta.json(), { dados });
  }
  assert.equal(chamadas.length, operacoes.length);
  for (const { endereco, opcoes } of chamadas) {
    assert.equal(endereco.origin, 'https://api.steampowered.com');
    assert.ok(!endereco.href.includes(CHAVE_SIMULADA));
    assert.equal(opcoes.headers['x-webapi-key'], CHAVE_SIMULADA);
  }
});

testar('aproveita imagens da Steam apenas para o AppID consultado, sem aceitar outros caminhos', async (contexto) => {
  const caminho = 'https://shared.fastly.steamstatic.com/community_assets/images/apps/';
  const urls = [
    `${caminho}292030/${ICONE_SIMULADO}`,
    `${caminho}620/${ICONE_SIMULADO}`,
    `${caminho}292030/${ICONE_SIMULADO}?redirecionar=1`,
    `${caminho}292030/../${ICONE_SIMULADO}`,
    undefined,
  ];
  const { enviar } = await abrirProxy(contexto, { responder: () => Response.json({
    game: { availableGameStats: { achievements: urls.map((icon, indice) => ({ name: String(indice), hidden: 0, icon })) } },
  }) });
  const resposta = await enviar('/v1/definicoes-conquistas', { idAplicativo: 292030 });
  assert.equal(resposta.status, 200);
  assert.deepEqual((await resposta.json()).dados.map(({ icone }) => icone), [ICONE_SIMULADO, null, null, null, null]);
});

testar('rejeita caminhos, métodos, formatos e identificadores fora do contrato', async (contexto) => {
  const { enviar, chamadas } = await abrirProxy(contexto);
  await verificarErro(await enviar('/ISteamUser/GetPlayerSummaries/v2/', {}), 404, 'rota_invalida');
  await verificarErro(await enviar('/v1/biblioteca?key=outro', {}), 404, 'rota_invalida');
  const metodo = await enviar('/v1/perfil', undefined, { metodo: 'GET' });
  assert.equal(metodo.headers.get('allow'), 'POST');
  await verificarErro(metodo, 405, 'metodo_invalido');
  await verificarErro(await enviar('/v1/perfil', { perfil: ID_STEAM64 }, {
    cabecalhos: { 'Content-Type': 'text/plain' },
  }), 415, 'formato_invalido');
  for (const corpo of ['{"perfil":', 'null', '[]', '{}', '{"perfil":"exemplo","key":"outro"}']) {
    await verificarErro(await enviar('/v1/perfil', undefined, { corpo }), 400, 'dados_invalidos');
  }
  await verificarErro(await enviar('/v1/perfil', { perfil: 'https://exemplo.test/id/perfil' }), 400, 'perfil_invalido');
  await verificarErro(await enviar('/v1/conquistas', { idSteam64: ID_STEAM64, idAplicativo: -1 }), 400, 'aplicativo_invalido');
  await verificarErro(await enviar('/v1/definicoes-conquistas', { idAplicativo: 620 }), 400, 'aplicativo_invalido');
  await verificarErro(await enviar('/v1/definicoes-conquistas', { idAplicativo: 292030, idSteam64: ID_STEAM64 }), 400, 'dados_invalidos');
  assert.equal(chamadas.length, 0);
});

testar('distingue lista vazia, definições indisponíveis e resposta com identificadores duplicados', async (contexto) => {
  const conquista = { name: 'TESTE', displayName: 'Teste', hidden: 0 };
  const respostas = [
    Response.json({ game: { gameName: 'Jogo de teste' } }),
    new Response(null, { status: 400 }),
    Response.json({ game: {} }),
    Response.json({ game: { gameName: 'Jogo de teste', availableGameStats: { achievements: [conquista, conquista] } } }),
  ];
  const { enviar } = await abrirProxy(contexto, { responder: () => respostas.shift() });
  const consultar = () => enviar('/v1/definicoes-conquistas', { idAplicativo: 292030 });
  const vazia = await consultar();
  assert.equal(vazia.status, 200);
  assert.deepEqual(await vazia.json(), { dados: [] });
  await verificarErro(await consultar(), 422, 'definicoes_indisponiveis');
  await verificarErro(await consultar(), 422, 'definicoes_indisponiveis');
  await verificarErro(await consultar(), 502, 'resposta_invalida');
});

testar('consulta as notas públicas do piloto e exclui anúncios de outra edição ou só de console', async (contexto) => {
  const data = Date.UTC(2026, 10, 26) / 1000;
  const nota = {
    gid: '32234567891234', appid: 292030, feedname: 'steam_community_announcements', feed_type: 1,
    title: 'Patch 5.02 for Remastered on PC', date: data,
    contents: '[p]Patch 5.02 is live on Steam.[/p][list][*][p]Fixed [b]a loading issue[/b].[/p][/list]',
  };
  const { enviar, chamadas } = await abrirProxy(contexto, { responder: (url) => {
    assert.equal(url.pathname, '/ISteamNews/GetNewsForApp/v2/');
    assert.equal(url.searchParams.get('appid'), '292030');
    return Response.json({ appnews: { appid: 292030, newsitems: [
      { ...nota, title: 'Patch 5.02 for Remastered on Nintendo Switch', contents: '[p]Available on Switch only.[/p]' },
      { ...nota, feed_type: 0 },
      { ...nota, title: 'Patch 4.04 for Wild Hunt' },
      nota,
    ] } });
  } });
  const resposta = await enviar('/v1/atualizacoes', { idAplicativo: 292030 });
  assert.equal(resposta.status, 200);
  assert.equal(chamadas[0].opcoes.headers['x-webapi-key'], undefined);
  assert.deepEqual((await resposta.json()).dados, [
    { identificador: nota.gid, versao: '5.02', publicada_em: '2026-11-26', trecho: 'Fixed a loading issue.' },
  ]);
  await verificarErro(await enviar('/v1/atualizacoes', { idAplicativo: 620 }), 400, 'aplicativo_invalido');
});

testar('rejeita corpos grandes com ou sem tamanho declarado', async (contexto) => {
  const { enviar, chamadas } = await abrirProxy(contexto);
  await verificarErro(await enviar('/v1/perfil', { perfil: 'x'.repeat(2_048) }), 413, 'corpo_grande');
  const corpo = new ReadableStream({
    start(controlador) {
      controlador.enqueue(new Uint8Array(2_048));
      controlador.enqueue(Uint8Array.of(32));
      controlador.close();
    },
  });
  await verificarErro(await enviar('/v1/perfil', undefined, { corpo, duplex: 'half' }), 413, 'corpo_grande');
  assert.equal(chamadas.length, 0);
});

testar('ignora o endereço encaminhado por um cliente direto e renova a janela por origem', async (contexto) => {
  let instante = INICIO_DA_JANELA;
  const { enviar, chamadas } = await abrirProxy(contexto, { limites: { porOrigem: 1, agora: () => instante } });
  const consultar = (ip) => enviar('/v1/perfil', { perfil: ID_STEAM64 }, { cabecalhos: { 'X-Forwarded-For': ip } });
  assert.equal((await consultar('192.0.2.1')).status, 200);
  const recusada = await consultar('192.0.2.2');
  assert.equal(recusada.headers.get('retry-after'), '60');
  await verificarErro(recusada, 429, 'limite_proxy');
  instante += 60_000;
  assert.equal((await consultar('192.0.2.3')).status, 200);
  assert.equal(chamadas.length, 0);
});

testar('aceita um único IP encaminhado pelo proxy reverso configurado e normaliza IPv6', async (contexto) => {
  const { enviar } = await abrirProxy(contexto, {
    limites: { porOrigem: 1, agora: () => INICIO_DA_JANELA },
    enderecoProxyConfiavel: '127.0.0.1',
  });
  const consultar = (ip) => enviar('/v1/perfil', { perfil: ID_STEAM64 }, { cabecalhos: { 'X-Forwarded-For': ip } });
  assert.equal((await consultar('192.0.2.10')).status, 200);
  await verificarErro(await consultar('::ffff:c000:20a'), 429, 'limite_proxy');
  assert.equal((await consultar('192.0.2.11')).status, 200);
  assert.equal((await consultar('192.0.2.12, 192.0.2.13')).status, 200);
  await verificarErro(await consultar('192.0.2.14, 192.0.2.15'), 429, 'limite_proxy');
});

testar('compartilha o limite por perfil entre biblioteca e conquistas', async (contexto) => {
  const { enviar, chamadas } = await abrirProxy(contexto, { limites: { porPerfil: 1, agora: () => INICIO_DA_JANELA } });
  const biblioteca = await enviar('/v1/biblioteca', { idSteam64: ID_STEAM64 });
  assert.equal(biblioteca.status, 200);
  await biblioteca.json();
  await verificarErro(await enviar('/v1/conquistas', { idSteam64: ID_STEAM64, idAplicativo: ID_APLICATIVO }), 429, 'limite_proxy');
  assert.equal((await enviar('/v1/biblioteca', { idSteam64: OUTRO_ID_STEAM64 })).status, 200);
  assert.equal(chamadas.length, 2);
});

testar('cobra a cota diária apenas das consultas enviadas e renova a cota no dia seguinte', async (contexto) => {
  let instante = INICIO_DA_JANELA;
  const { enviar, chamadas } = await abrirProxy(contexto, { limites: { cotaDiaria: 1, agora: () => instante } });
  await verificarErro(await enviar('/v1/biblioteca', { idSteam64: '123' }), 400, 'perfil_invalido');
  assert.equal((await enviar('/v1/perfil', { perfil: ID_STEAM64 })).status, 200);
  assert.equal((await enviar('/v1/biblioteca', { idSteam64: ID_STEAM64 })).status, 200);
  const recusada = await enviar('/v1/biblioteca', { idSteam64: OUTRO_ID_STEAM64 });
  assert.equal(recusada.headers.get('retry-after'), '86400');
  await verificarErro(recusada, 429, 'limite_proxy');
  assert.equal(chamadas.length, 1);
  instante += 86_400_000;
  assert.equal((await enviar('/v1/biblioteca', { idSteam64: OUTRO_ID_STEAM64 })).status, 200);
  assert.equal(chamadas.length, 2);
});

testar('compartilha uma consulta idêntica em andamento e limita as demais', async () => {
  const controle = criarControleDeConsultas({ concorrencia: 1, cotaDiaria: 2, agora: () => INICIO_DA_JANELA });
  const pendencia = Promise.withResolvers();
  const consulta = { operacao: 'biblioteca', perfil: ID_STEAM64 };
  const primeira = controle.consultar(consulta, () => pendencia.promise);
  const segunda = controle.consultar(consulta, () => assert.fail('Repetiu a consulta simultânea.'));
  assert.equal(primeira, segunda);
  assert.throws(() => controle.consultar({ ...consulta, perfil: OUTRO_ID_STEAM64 }, () => {}), {
    codigo: 'limite_proxy', tentarNovamenteEmSegundos: 1,
  });
  pendencia.resolve('resultado');
  assert.deepEqual(await Promise.all([primeira, segunda]), ['resultado', 'resultado']);
  assert.equal(await controle.consultar(consulta, () => 'nova consulta'), 'nova consulta');
});

testar('respeita Retry-After da Steam e bloqueia novas consultas durante a espera', async (contexto) => {
  let instante = INICIO_DA_JANELA;
  let limitado = true;
  const { enviar, chamadas } = await abrirProxy(contexto, {
    limites: { agora: () => instante },
    responder: (endereco) => limitado
      ? new Response(CHAVE_SIMULADA, { status: 429, headers: { 'Retry-After': '20' } })
      : respostaSteam(endereco),
  });
  const consultar = () => enviar('/v1/biblioteca', { idSteam64: ID_STEAM64 });
  const primeira = await consultar();
  assert.equal(primeira.headers.get('retry-after'), '20');
  await verificarErro(primeira, 429, 'limite_requisicoes');
  instante += 19_000;
  limitado = false;
  const bloqueada = await consultar();
  assert.equal(bloqueada.headers.get('retry-after'), '1');
  await verificarErro(bloqueada, 429, 'limite_requisicoes');
  assert.equal(chamadas.length, 1);
  instante += 1_000;
  assert.equal((await consultar()).status, 200);
  assert.equal(chamadas.length, 2);
});

testar('aumenta a espera após falhas seguidas e evita repetir uma chave recusada', async (contexto) => {
  let instante = INICIO_DA_JANELA;
  let estado = 500;
  const { enviar, chamadas } = await abrirProxy(contexto, {
    limites: { agora: () => instante },
    responder: () => new Response(CHAVE_SIMULADA, { status: estado }),
  });
  const consultar = () => enviar('/v1/biblioteca', { idSteam64: ID_STEAM64 });
  for (const [respostaSteam, espera, codigo, total] of [
    [500, 2, 'servico_indisponivel', 1], [500, 4, 'servico_indisponivel', 2], [401, 300, 'credencial_indisponivel', 3],
  ]) {
    estado = respostaSteam;
    const falha = await consultar();
    assert.equal(falha.headers.get('retry-after'), String(espera));
    await verificarErro(falha, 503, codigo);
    await verificarErro(await consultar(), 503, codigo);
    assert.equal(chamadas.length, total);
    instante += espera * 1000;
  }
});

testar('informa quando a Steam não disponibiliza dados e continua atendendo outros perfis', async (contexto) => {
  let indisponivel = true;
  const { enviar, chamadas } = await abrirProxy(contexto, {
    responder: (endereco) => indisponivel ? Response.json({ response: {} }) : respostaSteam(endereco),
  });
  await verificarErro(await enviar('/v1/biblioteca', { idSteam64: ID_STEAM64 }), 422, 'dados_indisponiveis');
  indisponivel = false;
  assert.equal((await enviar('/v1/biblioteca', { idSteam64: OUTRO_ID_STEAM64 })).status, 200);
  assert.equal(chamadas.length, 2);
});
