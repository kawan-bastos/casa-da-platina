const jogosIgdb = 'https://api.igdb.com/v4/games';
const tokenTwitch = 'https://id.twitch.tv/oauth2/token';
const imagensIgdb = 'https://images.igdb.com/igdb/image/upload/t_cover_big/';
const campos = 'fields name,slug,version_title,platforms.name,cover.image_id,'
  + 'external_games.uid,external_games.platform,external_games.url,external_games.external_game_source.name,websites.url;';
const slugDoPiloto = 'the-witcher-3-wild-hunt-remastered';
const pcWindows = 6;
const aplicativoSteamDoPiloto = 292030;
const nomesDoPiloto = /^(?:the )?witcher 3(?: wild hunt)?(?: remastered)?$|^wild hunt$/i;

export class ErroIgdb extends Error {
  constructor(codigo, estado) {
    super(codigo);
    this.codigo = codigo;
    this.estado = estado;
  }
}

export function idDeCapaValido(valor) {
  return typeof valor === 'string' && /^[a-z0-9]{1,40}$/.test(valor);
}

function lerTexto(valor, limite) {
  return typeof valor === 'string' ? valor.trim().slice(0, limite) : '';
}

function referenciaSteamDoPiloto(referencia) {
  if (!referencia || (referencia.platform != null && referencia.platform !== pcWindows)) return false;
  if (lerTexto(referencia.external_game_source?.name, 40).toLowerCase() === 'steam'
      && referencia.uid === String(aplicativoSteamDoPiloto)) return true;
  try {
    const endereco = new URL(referencia.url);
    return endereco.origin === 'https://store.steampowered.com'
      && !endereco.username && !endereco.password
      && /^\/app\/292030(?:\/|$)/.test(endereco.pathname);
  } catch {
    return false;
  }
}

function apresentarJogo(jogo, exibirCapas) {
  const titulo = lerTexto(jogo?.name, 240);
  if (!titulo || !Number.isSafeInteger(jogo.id) || jogo.id <= 0 || jogo.id > 0xffffffff) {
    throw new ErroIgdb('resposta_invalida', 502);
  }
  const plataformas = Array.isArray(jogo.platforms) ? jogo.platforms : [];
  const remastered = jogo.slug === slugDoPiloto;
  const referencias = Array.isArray(jogo.external_games) ? jogo.external_games : [];
  const sites = Array.isArray(jogo.websites) ? jogo.websites : [];
  const steam = remastered && plataformas.some((plataforma) => plataforma?.id === pcWindows)
    && (referencias.some(referenciaSteamDoPiloto) || sites.some(referenciaSteamDoPiloto)) ? aplicativoSteamDoPiloto : null;

  return {
    identificador: jogo.id,
    titulo,
    edicao: lerTexto(jogo.version_title, 100) || (remastered ? 'Remastered' : null),
    plataformas: [...new Set(plataformas.map((plataforma) => lerTexto(plataforma?.name, 100)).filter(Boolean))].slice(0, 24),
    id_capa: exibirCapas && idDeCapaValido(jogo.cover?.image_id) ? jogo.cover.image_id : null,
    id_aplicativo_steam: steam,
  };
}

async function lerResposta(resposta, limite) {
  const trechos = [];
  let tamanho = 0;
  if (!resposta.body) throw new ErroIgdb('resposta_invalida', 502);
  for await (const trecho of resposta.body) {
    tamanho += trecho.length;
    if (tamanho > limite) throw new ErroIgdb('resposta_invalida', 502);
    trechos.push(trecho);
  }
  return Buffer.concat(trechos, tamanho);
}

export function criarProvedorIgdb({ cliente, segredo, exibirCapas = false, requisitar = fetch }) {
  let token;
  let autenticacao;
  let emAndamento = 0;
  let consultas = [];

  async function enviar(endereco, opcoes, ler, codigoDaCredencial = 'credencial_indisponivel') {
    try {
      const resposta = await requisitar(endereco, { ...opcoes, signal: AbortSignal.timeout(6_000), redirect: 'error' });
      if (!resposta.ok) {
        await resposta.body?.cancel();
        if (resposta.status === 401 || resposta.status === 403) throw new ErroIgdb(codigoDaCredencial, 503);
        if (resposta.status === 429) throw new ErroIgdb('limite_requisicoes', 429);
        throw new ErroIgdb('servico_indisponivel', 503);
      }
      return await ler(resposta);
    } catch (erro) {
      if (erro instanceof ErroIgdb) throw erro;
      if (erro instanceof SyntaxError) throw new ErroIgdb('resposta_invalida', 502);
      throw new ErroIgdb('servico_indisponivel', 503);
    }
  }

  function obterToken() {
    if (!cliente || !segredo) throw new ErroIgdb('credencial_indisponivel', 503);
    if (token && token.validade > Date.now()) return token.valor;
    if (!autenticacao) {
      const corpo = new URLSearchParams({ client_id: cliente, client_secret: segredo, grant_type: 'client_credentials' });
      autenticacao = enviar(tokenTwitch, { method: 'POST', body: corpo }, async (resposta) => {
        const dados = JSON.parse(await lerResposta(resposta, 16_384));
        if (typeof dados?.access_token !== 'string' || !/^[a-z0-9]+$/i.test(dados.access_token)
            || !Number.isSafeInteger(dados.expires_in) || dados.expires_in <= 0) {
          throw new ErroIgdb('resposta_invalida', 502);
        }
        token = { valor: dados.access_token, validade: Date.now() + Math.max(0, dados.expires_in - 60) * 1000 };
        return token.valor;
      }, 'credencial_indisponivel').finally(() => { autenticacao = undefined; });
    }
    return autenticacao;
  }

  async function consultarJogos(consulta, limite, slugEsperado) {
    if (emAndamento >= 4) throw new ErroIgdb('limite_requisicoes', 429);
    emAndamento += 1;
    let autorizacao;
    try {
      autorizacao = await obterToken();
      const agora = performance.now();
      consultas = consultas.filter((instante) => agora - instante < 1000);
      if (consultas.length >= 4) throw new ErroIgdb('limite_requisicoes', 429);
      consultas.push(agora);
      const resposta = await enviar(jogosIgdb, {
        method: 'POST',
        headers: { 'Client-ID': cliente, Authorization: `Bearer ${autorizacao}`, Accept: 'application/json' },
        body: `${campos} ${consulta} limit ${limite};`,
      }, async (resposta) => JSON.parse(await lerResposta(resposta, 512 * 1024)));
      if (!Array.isArray(resposta) || resposta.length > limite
          || (slugEsperado && resposta.some((jogo) => jogo?.slug !== slugEsperado))) {
        throw new ErroIgdb('resposta_invalida', 502);
      }
      return resposta.map((jogo) => apresentarJogo(jogo, exibirCapas));
    } catch (erro) {
      if (autorizacao && erro.codigo === 'credencial_indisponivel' && token?.valor === autorizacao) token = undefined;
      throw erro;
    } finally {
      emAndamento -= 1;
    }
  }

  return {
    buscar(termo) {
      const texto = typeof termo === 'string' && termo.length <= 120
        ? termo.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() : '';
      if ([...texto].length < 2) throw new ErroIgdb('busca_invalida', 400);
      if (nomesDoPiloto.test(texto)) return consultarJogos(`where slug = "${slugDoPiloto}";`, 1, slugDoPiloto);
      return consultarJogos(`search "${texto}";`, 12);
    },
    async jogo(identificador) {
      if (!Number.isSafeInteger(identificador) || identificador <= 0 || identificador > 0xffffffff) {
        throw new ErroIgdb('jogo_invalido', 400);
      }
      const [jogo] = await consultarJogos(`where id = ${identificador};`, 1);
      if (!jogo) throw new ErroIgdb('jogo_nao_encontrado', 404);
      if (jogo.identificador !== identificador) throw new ErroIgdb('resposta_invalida', 502);
      return jogo;
    },
    capa(identificador) {
      if (!exibirCapas || !idDeCapaValido(identificador)) throw new ErroIgdb('capa_indisponivel', 404);
      return enviar(`${imagensIgdb}${identificador}.jpg`, { headers: { Accept: 'image/jpeg' } }, async (resposta) => {
        const dados = await lerResposta(resposta, 512 * 1024);
        if (resposta.headers.get('content-type')?.split(';')[0] !== 'image/jpeg'
            || dados[0] !== 0xff || dados[1] !== 0xd8 || dados[2] !== 0xff) {
          throw new ErroIgdb('resposta_invalida', 502);
        }
        return dados;
      }, 'capa_indisponivel');
    },
  };
}
