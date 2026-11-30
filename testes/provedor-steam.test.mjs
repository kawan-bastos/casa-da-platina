import assert from 'node:assert/strict';
import { test as testar } from 'node:test';
import { criarProvedorSteam, ErroSteam } from '../proxy-steam/provedor-steam.mjs';

const CHAVE_SIMULADA = 'chave-simulada-para-testes';
const ID_STEAM64 = '76561202255233023';
const ID_APLICATIVO = 440;
const URL_PERSONALIZADA = 'https://steamcommunity.com/id/perfil-de-teste_01/';

function simularSteam(responder) {
  const chamadas = [];
  const provedor = criarProvedorSteam({
    chave: CHAVE_SIMULADA,
    async requisitar(endereco, opcoes) {
      chamadas.push({ endereco, opcoes });
      return responder(endereco, opcoes);
    },
  });
  return { provedor, chamadas };
}

testar('extrai o SteamID64 digitado ou presente na URL numérica sem consultar a Steam', async () => {
  const { provedor, chamadas } = simularSteam();

  assert.deepEqual(await provedor.resolverPerfil(`  ${ID_STEAM64}  `), { idSteam64: ID_STEAM64 });
  assert.deepEqual(await provedor.resolverPerfil(`https://steamcommunity.com/profiles/${ID_STEAM64}/`), {
    idSteam64: ID_STEAM64,
  });
  assert.equal(chamadas.length, 0);
});

testar('rejeita perfis e AppIDs inválidos antes de fazer requisições', async () => {
  const { provedor, chamadas } = simularSteam();
  const entradasInvalidas = [
    Number(ID_STEAM64), '', '123', '76561197960265728', '76561202255233024',
    'https://steamcommunity.com/friends/perfil',
    'https://steamcommunity.com.id-falso.test/id/perfil',
    'https://steamcommunity.com@exemplo.test/id/perfil',
    'https://usuario@steamcommunity.com/id/perfil',
    'https://steamcommunity.com:443/id/perfil',
    'http://steamcommunity.com/id/perfil',
    'https://steamcommunity.com/id/perfil/amigos',
    'https://steamcommunity.com/id/perfil?outro=valor',
    'https://steamcommunity.com/id/perfil#perfil',
    'https://steamcommunity.com/id/%2Fperfil',
  ];
  for (const entrada of entradasInvalidas) {
    await assert.rejects(provedor.resolverPerfil(entrada), { codigo: 'perfil_invalido' });
  }

  await assert.rejects(provedor.listarBiblioteca(`${ID_STEAM64}\n`), { codigo: 'perfil_invalido' });
  await assert.rejects(provedor.listarConquistas('123', ID_APLICATIVO), { codigo: 'perfil_invalido' });
  for (const aplicativo of [0, -1, 3.2, '440', 0x1_0000_0000]) {
    await assert.rejects(provedor.listarConquistas(ID_STEAM64, aplicativo), { codigo: 'aplicativo_invalido' });
  }
  assert.equal(chamadas.length, 0);
});

testar('resolve a URL personalizada no host público e envia a chave somente no cabeçalho', async () => {
  const { provedor, chamadas } = simularSteam(() => Response.json({
    response: { success: 1, steamid: ID_STEAM64, message: 'campo descartado' },
  }));

  assert.deepEqual(await provedor.resolverPerfil(URL_PERSONALIZADA), { idSteam64: ID_STEAM64 });
  assert.equal(chamadas.length, 1);
  const [{ endereco, opcoes }] = chamadas;
  assert.equal(endereco.origin, 'https://api.steampowered.com');
  assert.equal(endereco.pathname, '/ISteamUser/ResolveVanityURL/v1/');
  assert.deepEqual(Object.fromEntries(endereco.searchParams), { vanityurl: 'perfil-de-teste_01', url_type: '1' });
  assert.equal(opcoes.headers['x-webapi-key'], CHAVE_SIMULADA);
  assert.equal(opcoes.method, 'GET');
  assert.equal(opcoes.redirect, 'error');
  assert.ok(opcoes.signal instanceof AbortSignal);
});

testar('distingue URL sem correspondência de uma resposta de perfil inválida', async () => {
  const { provedor: semPerfil } = simularSteam(() => Response.json({ response: { success: 42 } }));
  await assert.rejects(semPerfil.resolverPerfil(URL_PERSONALIZADA), { codigo: 'perfil_nao_encontrado' });

  const { provedor: idInvalido } = simularSteam(() => Response.json({
    response: { success: 1, steamid: Number(ID_STEAM64) },
  }));
  await assert.rejects(idInvalido.resolverPerfil(URL_PERSONALIZADA), { codigo: 'resposta_invalida' });
});

testar('consulta a biblioteca sem arredondar o SteamID64 e seleciona AppID e nome', async () => {
  const { provedor, chamadas } = simularSteam(() => Response.json({
    response: {
      game_count: 2,
      games: [
        { appid: ID_APLICATIVO, name: 'Jogo de teste', img_icon_url: 'ícone', playtime_forever: 25 },
        { appid: 0xffffffff },
      ],
    },
  }));

  assert.deepEqual(await provedor.listarBiblioteca(ID_STEAM64), [
    { idAplicativo: ID_APLICATIVO, nome: 'Jogo de teste' },
    { idAplicativo: 0xffffffff, nome: null },
  ]);
  assert.equal(chamadas.length, 1);
  const [{ endereco }] = chamadas;
  assert.equal(endereco.pathname, '/IPlayerService/GetOwnedGames/v1/');
  assert.deepEqual(Object.fromEntries(endereco.searchParams), {
    input_json: `{"steamid":${ID_STEAM64},"include_appinfo":true,"include_played_free_games":true}`,
  });
});

testar('distingue contagem zero de biblioteca indisponível ou incompleta', async () => {
  const { provedor } = simularSteam(() => Response.json({ response: { game_count: 0 } }));
  assert.deepEqual(await provedor.listarBiblioteca(ID_STEAM64), []);

  const { provedor: indisponivel } = simularSteam(() => Response.json({ response: {} }));
  await assert.rejects(indisponivel.listarBiblioteca(ID_STEAM64), { codigo: 'dados_indisponiveis' });

  for (const biblioteca of [
    { game_count: 1 },
    { game_count: 2, games: [{ appid: ID_APLICATIVO }] },
    { game_count: 2, games: [{ appid: ID_APLICATIVO }, { appid: ID_APLICATIVO }] },
    { game_count: 1, games: [{ appid: '440' }] },
  ]) {
    const { provedor: incompleto } = simularSteam(() => Response.json({ response: biblioteca }));
    await assert.rejects(incompleto.listarBiblioteca(ID_STEAM64), { codigo: 'resposta_invalida' });
  }
});

testar('devolve somente identificador, estado e nome das conquistas recebidas para um AppID', async () => {
  const { provedor, chamadas } = simularSteam(() => Response.json({
    playerstats: {
      success: true,
      steamID: ID_STEAM64,
      achievements: [
        { apiname: 'CONQUISTA_1', achieved: 1, name: 'Primeira conquista', unlocktime: 123, description: 'descrição' },
        { apiname: 'CONQUISTA_2', achieved: 0 },
      ],
      gameName: 'Jogo de teste',
    },
  }));

  assert.deepEqual(await provedor.listarConquistas(ID_STEAM64, ID_APLICATIVO), [
    { identificador: 'CONQUISTA_1', concluida: true, nome: 'Primeira conquista' },
    { identificador: 'CONQUISTA_2', concluida: false, nome: null },
  ]);
  assert.equal(chamadas.length, 1);
  const [{ endereco }] = chamadas;
  assert.equal(endereco.pathname, '/ISteamUserStats/GetPlayerAchievements/v1/');
  assert.deepEqual(Object.fromEntries(endereco.searchParams), {
    steamid: ID_STEAM64, appid: String(ID_APLICATIVO), l: 'pt-BR',
  });
});

testar('distingue conquistas vazias de dados restritos e estados de conclusão desconhecidos', async () => {
  const { provedor: vazio } = simularSteam(() => Response.json({ playerstats: { success: true, achievements: [] } }));
  assert.deepEqual(await vazio.listarConquistas(ID_STEAM64, ID_APLICATIVO), []);

  const { provedor: restrito } = simularSteam(() => Response.json({
    playerstats: { success: false, error: 'mensagem bruta da Steam' },
  }));
  await assert.rejects(restrito.listarConquistas(ID_STEAM64, ID_APLICATIVO), {
    codigo: 'dados_indisponiveis',
    message: /perfil e os detalhes de jogos estão públicos/,
  });

  for (const dados of [
    {},
    { steamID: '76561197960265729', achievements: [] },
    { achievements: [{ apiname: 'CONQUISTA' }] },
    { achievements: [{ apiname: 'CONQUISTA', achieved: 2 }] },
    { achievements: [{ apiname: 'DUPLICADA', achieved: 1 }, { apiname: 'DUPLICADA', achieved: 0 }] },
  ]) {
    const { provedor } = simularSteam(() => Response.json({ playerstats: { success: true, ...dados } }));
    await assert.rejects(provedor.listarConquistas(ID_STEAM64, ID_APLICATIVO), { codigo: 'resposta_invalida' });
  }
});

testar('converte falhas de configuração, acesso, rede e servidor em erros sem conteúdo sensível', async () => {
  for (const chave of [undefined, '', 'chave\nconfigurada']) {
    assert.throws(() => criarProvedorSteam({ chave }), { codigo: 'credencial_indisponivel' });
  }
  for (const [status, codigo] of [
    [400, 'dados_indisponiveis'], [401, 'credencial_indisponivel'], [403, 'dados_indisponiveis'],
    [408, 'servico_indisponivel'], [500, 'servico_indisponivel'],
  ]) {
    const { provedor, chamadas } = simularSteam(() => new Response(CHAVE_SIMULADA, { status }));
    await assert.rejects(provedor.listarBiblioteca(ID_STEAM64), (erro) => {
      assert.ok(erro instanceof ErroSteam);
      assert.equal(erro.codigo, codigo);
      assert.ok(!erro.message.includes(CHAVE_SIMULADA));
      return true;
    });
    assert.equal(chamadas.length, 1);
  }
  const { provedor } = simularSteam(() => { throw new Error(CHAVE_SIMULADA); });
  await assert.rejects(provedor.listarBiblioteca(ID_STEAM64), (erro) => {
    assert.equal(erro.codigo, 'servico_indisponivel');
    assert.equal(erro.cause, undefined);
    assert.ok(!erro.message.includes(CHAVE_SIMULADA));
    return true;
  });
});

testar('propaga o prazo de nova tentativa, sem repetir a chamada à Steam', async (contexto) => {
  contexto.mock.method(Date, 'now', () => Date.UTC(2026, 10, 30, 12));
  const casos = [
    [429, 'limite_requisicoes', '90', 90],
    [503, 'servico_indisponivel', new Date(Date.now() + 30_000).toUTCString(), 30],
    [429, 'limite_requisicoes', '-1', undefined],
  ];

  for (const [status, codigo, cabecalho, segundos] of casos) {
    const { provedor, chamadas } = simularSteam(() => new Response(null, {
      status, headers: { 'Retry-After': cabecalho },
    }));
    await assert.rejects(provedor.listarBiblioteca(ID_STEAM64), (erro) => {
      assert.equal(erro.codigo, codigo);
      assert.equal(erro.tentarNovamenteEmSegundos, segundos);
      return true;
    });
    assert.equal(chamadas.length, 1);
  }
});

testar('informa indisponibilidade quando o prazo termina durante a leitura', async (contexto) => {
  const prazo = new AbortController();
  contexto.mock.method(AbortSignal, 'timeout', (milissegundos) => {
    assert.equal(milissegundos, 8_000);
    return prazo.signal;
  });
  const { provedor } = simularSteam((_endereco, { signal: sinal }) => new Response(new ReadableStream({
    start(controlador) {
      sinal.addEventListener('abort', () => controlador.error(sinal.reason), { once: true });
      queueMicrotask(() => prazo.abort());
    },
  })));

  await assert.rejects(provedor.listarBiblioteca(ID_STEAM64), { codigo: 'servico_indisponivel' });
});

testar('rejeita JSON truncado e interrompe a leitura de corpos acima de 8 MiB', async () => {
  const { provedor: truncado } = simularSteam(() => new Response('{"response":'));
  await assert.rejects(truncado.listarBiblioteca(ID_STEAM64), { codigo: 'resposta_invalida' });

  let cancelado = false;
  const corpo = new ReadableStream({
    start(controlador) {
      const trecho = new Uint8Array(4 * 1024 * 1024);
      controlador.enqueue(trecho);
      controlador.enqueue(trecho);
      controlador.enqueue(Uint8Array.of(32));
    },
    cancel() { cancelado = true; },
  });
  const { provedor: grande } = simularSteam(() => new Response(corpo));
  await assert.rejects(grande.listarBiblioteca(ID_STEAM64), { codigo: 'resposta_invalida' });
  assert.equal(cancelado, true);
});
