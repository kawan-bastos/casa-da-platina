const jogosIgdb = 'https://api.igdb.com/v4/games';
const tokenTwitch = 'https://id.twitch.tv/oauth2/token';
const imagensIgdb = 'https://images.igdb.com/igdb/image/upload/';
const campos = 'fields name,slug,version_title,platforms.name,cover.image_id,artworks.image_id,artworks.width,artworks.height,'
  + 'screenshots.image_id,screenshots.width,screenshots.height,external_games.uid,external_games.platform,external_games.url,external_games.external_game_source.name,websites.url;';
const slugDoPiloto = 'the-witcher-3-wild-hunt-remastered';
const pcWindows = 6;
const aplicativoSteamDoPiloto = 292030;
const nomesDoPiloto = /^(?:the )?witcher 3(?: wild hunt)?(?: remastered)?$|^wild hunt$/i;
const selecaoEditorial = [slugDoPiloto, 'portal-2', 'elden-ring', 'hades--1', 'baldurs-gate-iii', 'celeste',
  'hollow-knight', 'sekiro-shadows-die-twice', 'stardew-valley', 'disco-elysium', 'ghost-of-tsushima', 'control'];
const preferemCaptura = new Set(['elden-ring']);
const filtroDePlataformas = new Set([pcWindows, 48, 130, 167, 169]);
const jogosPorPagina = 12;

function normalizarTermo(termo) {
  if (typeof termo !== 'string' || termo.length > 120) throw new ErroIgdb('busca_invalida', 400);
  const texto = termo.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  if (termo.trim() && [...texto].length < 2) throw new ErroIgdb('busca_invalida', 400);
  return texto;
}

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

function proporcaoPanoramica(imagem) {
  return idDeCapaValido(imagem?.image_id) && imagem.width >= 960 && imagem.height > 0 && imagem.width >= imagem.height * 1.5;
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
  const capturaPanoramica = exibirCapas && Array.isArray(jogo.screenshots) ? jogo.screenshots.find(proporcaoPanoramica) : undefined;
  const arte = exibirCapas && Array.isArray(jogo.artworks) ? jogo.artworks.find(proporcaoPanoramica) : undefined;
  const fundo = (preferemCaptura.has(jogo.slug) && capturaPanoramica) || arte || capturaPanoramica;
  const capturas = exibirCapas && steam && Array.isArray(jogo.screenshots)
    ? [...new Set(jogo.screenshots.map((captura) => captura?.image_id).filter(idDeCapaValido))].slice(0, 4) : [];

  return {
    identificador: jogo.id,
    titulo,
    edicao: lerTexto(jogo.version_title, 100) || (remastered ? 'Remastered' : null),
    plataformas: [...new Set(plataformas.map((plataforma) => lerTexto(plataforma?.name, 100)).filter(Boolean))].slice(0, 24),
    id_capa: exibirCapas && idDeCapaValido(jogo.cover?.image_id) ? jogo.cover.image_id : null,
    id_arte: fundo?.image_id ?? null,
    ids_capturas: capturas,
    id_aplicativo_steam: steam,
    slug: typeof jogo.slug === 'string' && /^[a-z0-9][a-z0-9-]{0,199}$/.test(jogo.slug) ? jogo.slug : null,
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

  async function consultarJogos(consulta, limite) {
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
      if (!Array.isArray(resposta) || resposta.length > limite) throw new ErroIgdb('resposta_invalida', 502);
      return resposta;
    } catch (erro) {
      if (autorizacao && erro.codigo === 'credencial_indisponivel' && token?.valor === autorizacao) token = undefined;
      throw erro;
    } finally {
      emAndamento -= 1;
    }
  }

  async function buscarEdicaoDoPiloto(plataforma) {
    const filtro = plataforma ? ` & platforms = [${plataforma}]` : '';
    const registros = await consultarJogos(`where slug = "${slugDoPiloto}"${filtro};`, 1);
    if (registros.some((jogo) => jogo?.slug !== slugDoPiloto)) throw new ErroIgdb('resposta_invalida', 502);
    return registros.filter((jogo) => !plataforma
      || (Array.isArray(jogo.platforms) && jogo.platforms.some((item) => item?.id === plataforma)));
  }

  async function listar({ termo, plataforma, pagina }) {
    const texto = normalizarTermo(termo);
    if ((plataforma !== null && !filtroDePlataformas.has(plataforma))
        || !Number.isSafeInteger(pagina) || pagina < 0 || pagina > 100) {
      throw new ErroIgdb('busca_invalida', 400);
    }
    if (nomesDoPiloto.test(texto)) {
      const registros = pagina === 0 ? await buscarEdicaoDoPiloto(plataforma) : [];
      return { jogos: registros.map((jogo) => apresentarJogo(jogo, exibirCapas)), proxima_pagina: null };
    }

    const inicioSemFiltros = !texto && plataforma === null;
    const slugs = selecaoEditorial.map((slug) => `"${slug}"`).join(',');
    if (inicioSemFiltros && pagina === 0) {
      const registros = await consultarJogos(`where slug = (${slugs});`, selecaoEditorial.length);
      const porSlug = new Map(registros.map((jogo) => [jogo?.slug, jogo]));
      const jogos = selecaoEditorial.flatMap((slug) => {
        const registro = porSlug.get(slug);
        return registro ? [apresentarJogo(registro, exibirCapas)] : [];
      });
      return { jogos, proxima_pagina: 1 };
    }

    const condicoes = [];
    if (plataforma !== null) condicoes.push(`platforms = [${plataforma}]`);
    if (!texto) {
      condicoes.push(`first_release_date > 0 & first_release_date <= ${Math.floor(Date.now() / 1000)}`);
      if (inicioSemFiltros) condicoes.push(`slug != (${slugs})`);
    }
    const filtro = condicoes.length ? `where ${condicoes.join(' & ')};` : '';
    const ordem = texto ? `search "${texto}";` : 'sort id desc;';
    const deslocamento = Math.max(0, pagina - (inicioSemFiltros ? 1 : 0)) * jogosPorPagina;
    const registros = await consultarJogos(`${ordem} ${filtro} offset ${deslocamento};`, jogosPorPagina + 1);
    return {
      jogos: registros.slice(0, jogosPorPagina).map((jogo) => apresentarJogo(jogo, exibirCapas)),
      proxima_pagina: registros.length > jogosPorPagina && pagina < 100 ? pagina + 1 : null,
    };
  }

  function carregarImagem(identificador, tamanho) {
    if (!exibirCapas || !idDeCapaValido(identificador)) throw new ErroIgdb('capa_indisponivel', 404);
    return enviar(`${imagensIgdb}${tamanho}/${identificador}.jpg`, { headers: { Accept: 'image/jpeg' } }, async (resposta) => {
      const dados = await lerResposta(resposta, 512 * 1024);
      if (resposta.headers.get('content-type')?.split(';')[0] !== 'image/jpeg'
          || dados[0] !== 0xff || dados[1] !== 0xd8 || dados[2] !== 0xff) {
        throw new ErroIgdb('resposta_invalida', 502);
      }
      return dados;
    }, 'capa_indisponivel');
  }

  function carregarImagemComVariante(identificador, variante, { padrao, alternativa, economico }) {
    if (variante === 'economico') return carregarImagem(identificador, economico);
    if (variante !== 'padrao') throw new ErroIgdb('dados_invalidos', 400);
    return carregarImagem(identificador, padrao).catch((erro) => {
      if (erro.codigo === 'limite_requisicoes') throw erro;
      return carregarImagem(identificador, alternativa);
    });
  }

  return {
    listar,
    async buscar(termo) {
      const texto = normalizarTermo(termo);
      if (!texto) throw new ErroIgdb('busca_invalida', 400);
      const registros = nomesDoPiloto.test(texto)
        ? await buscarEdicaoDoPiloto(null) : await consultarJogos(`search "${texto}";`, jogosPorPagina);
      return registros.map((jogo) => apresentarJogo(jogo, exibirCapas));
    },
    async jogo(identificador) {
      if (!Number.isSafeInteger(identificador) || identificador <= 0 || identificador > 0xffffffff) {
        throw new ErroIgdb('jogo_invalido', 400);
      }
      const [jogo] = await consultarJogos(`where id = ${identificador};`, 1);
      if (!jogo) throw new ErroIgdb('jogo_nao_encontrado', 404);
      if (jogo.id !== identificador) throw new ErroIgdb('resposta_invalida', 502);
      return apresentarJogo(jogo, exibirCapas);
    },
    capa({ identificador, variante = 'padrao' }) {
      return carregarImagemComVariante(identificador, variante, {
        padrao: 't_cover_big_2x', alternativa: 't_cover_big', economico: 't_cover_small_2x',
      });
    },
    arte({ identificador, variante = 'padrao' }) {
      return carregarImagemComVariante(identificador, variante, {
        padrao: 't_1080p', alternativa: 't_720p', economico: 't_screenshot_med',
      });
    },
  };
}
