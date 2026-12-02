const ORIGEM_STEAM = 'https://api.steampowered.com';
const LIMITE_BYTES_RESPOSTA = 8 * 1024 * 1024;
const TEMPO_LIMITE_MS = 8_000;
const MAIOR_UINT32 = 0xffffffff;
const APPID_DO_PILOTO = 292030;
// Base do SteamID64 de perfis individuais do universo público na instância padrão.
const BASE_ID_STEAM64 = 76561197960265728n;
const RESULTADO_SEM_CORRESPONDENCIA = 42;

const mensagens = {
  perfil_invalido: 'Informe um SteamID64 ou uma URL de perfil da Comunidade Steam.',
  aplicativo_invalido: 'O AppID da Steam é inválido.',
  perfil_nao_encontrado: 'A Steam não encontrou um perfil para essa URL.',
  credencial_indisponivel: 'O servidor não está autorizado a consultar a Steam.',
  dados_indisponiveis: 'A Steam não disponibilizou esses dados. Confira se o perfil e os detalhes de jogos estão públicos.',
  definicoes_indisponiveis: 'A Steam não disponibilizou as definições de conquistas deste jogo.',
  limite_proxy: 'O serviço de integração Steam está recebendo muitas consultas. Aguarde para tentar novamente.',
  limite_requisicoes: 'A Steam limitou as consultas. Aguarde para tentar novamente.',
  servico_indisponivel: 'Não foi possível consultar a Steam agora. Tente novamente mais tarde.',
  resposta_invalida: 'A Steam enviou uma resposta que não pôde ser utilizada.',
};

export class ErroSteam extends Error {
  constructor(codigo, tentarNovamenteEmSegundos) {
    super(mensagens[codigo]);
    this.name = 'ErroSteam';
    this.codigo = codigo;
    if (tentarNovamenteEmSegundos !== undefined) {
      this.tentarNovamenteEmSegundos = tentarNovamenteEmSegundos;
    }
  }
}

function ehIdSteam64(valor) {
  if (typeof valor !== 'string' || valor.length !== 17 || /[^0-9]/.test(valor)) return false;
  const numero = BigInt(valor);
  return numero > BASE_ID_STEAM64 && numero <= BASE_ID_STEAM64 + BigInt(MAIOR_UINT32);
}

function exigirIdSteam64(valor) {
  if (!ehIdSteam64(valor)) throw new ErroSteam('perfil_invalido');
}

function ehIdAplicativo(valor) {
  return Number.isInteger(valor) && valor > 0 && valor <= MAIOR_UINT32;
}

function interpretarPerfil(entrada) {
  const texto = typeof entrada === 'string' ? entrada.trim() : '';
  if (ehIdSteam64(texto)) return { idSteam64: texto };

  const url = /^https:\/\/steamcommunity\.com\/(profiles|id)\/([a-z0-9_-]{1,64})\/?$/i.exec(texto);
  if (!url) throw new ErroSteam('perfil_invalido');
  const [, tipo, identificador] = url;
  if (tipo.toLowerCase() === 'id') return { identificadorPersonalizado: identificador };

  exigirIdSteam64(identificador);
  return { idSteam64: identificador };
}

function lerNome(valor) {
  if (valor == null) return null;
  if (typeof valor !== 'string') throw new ErroSteam('resposta_invalida');
  return valor.trim() || null;
}

function lerBiblioteca(retorno) {
  const dados = retorno?.response;
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new ErroSteam('resposta_invalida');
  }
  if (dados.game_count === undefined && dados.games === undefined) {
    throw new ErroSteam('dados_indisponiveis');
  }
  if (dados.game_count === 0 && dados.games === undefined) return [];
  if (!Array.isArray(dados.games) || dados.game_count !== dados.games.length) {
    throw new ErroSteam('resposta_invalida');
  }

  const identificadores = new Set();
  return dados.games.map((jogo) => {
    const idAplicativo = jogo?.appid;
    if (!ehIdAplicativo(idAplicativo) || identificadores.has(idAplicativo)) {
      throw new ErroSteam('resposta_invalida');
    }
    identificadores.add(idAplicativo);
    return { idAplicativo, nome: lerNome(jogo.name) };
  });
}

function lerConquistas(retorno, idSteam64) {
  const dados = retorno?.playerstats;
  if (dados?.success === false) throw new ErroSteam('dados_indisponiveis');
  if (dados?.success !== true || !Array.isArray(dados.achievements)
      || (dados.steamID !== undefined && dados.steamID !== idSteam64)) {
    throw new ErroSteam('resposta_invalida');
  }

  const identificadores = new Set();
  return dados.achievements.map((conquista) => {
    const identificador = conquista?.apiname;
    const estado = conquista?.achieved;
    if (typeof identificador !== 'string' || !identificador.trim()
        || identificadores.has(identificador) || (estado !== 0 && estado !== 1)) {
      throw new ErroSteam('resposta_invalida');
    }
    identificadores.add(identificador);
    return { identificador, concluida: estado === 1, nome: lerNome(conquista.name) };
  });
}

function lerIconeDaConquista(endereco, idAplicativo) {
  if (typeof endereco !== 'string') return null;
  const partes = /^https:\/\/(steamcdn-a\.akamaihd\.net\/steamcommunity\/public|shared\.fastly\.steamstatic\.com\/community_assets)\/images\/apps\/([0-9]+)\/([a-f0-9]{40}\.jpg)$/.exec(endereco);
  return partes?.[2] === String(idAplicativo) ? partes[3] : null;
}

function lerDefinicoes(retorno, idAplicativo) {
  const jogo = retorno?.game;
  if (!jogo || typeof jogo !== 'object' || Array.isArray(jogo)) {
    throw new ErroSteam('definicoes_indisponiveis');
  }
  const estatisticas = jogo.availableGameStats;
  if (estatisticas == null) {
    if (typeof jogo.gameName === 'string' && jogo.gameName.trim()) return [];
    throw new ErroSteam('definicoes_indisponiveis');
  }
  if (typeof estatisticas !== 'object' || Array.isArray(estatisticas)) throw new ErroSteam('resposta_invalida');
  const conquistas = estatisticas.achievements ?? [];
  if (!Array.isArray(conquistas) || conquistas.length > 1000) throw new ErroSteam('resposta_invalida');
  const identificadores = new Set();
  return conquistas.map((conquista) => {
    const identificador = conquista?.name;
    if (typeof identificador !== 'string' || !/^[!-~]{1,128}$/.test(identificador)
        || identificadores.has(identificador) || (conquista.hidden !== 0 && conquista.hidden !== 1)) {
      throw new ErroSteam('resposta_invalida');
    }
    identificadores.add(identificador);
    const titulo = lerNome(conquista.displayName);
    const descricao = lerNome(conquista.description);
    if ((titulo?.length ?? 0) > 256 || (descricao?.length ?? 0) > 2048) throw new ErroSteam('resposta_invalida');
    return { identificador, titulo, descricao, oculta: conquista.hidden === 1, icone: lerIconeDaConquista(conquista.icon, idAplicativo) };
  });
}

function lerAtualizacoes(retorno, idAplicativo) {
  const noticias = retorno?.appnews;
  if (noticias?.appid !== idAplicativo || !Array.isArray(noticias.newsitems)) {
    throw new ErroSteam('resposta_invalida');
  }
  return noticias.newsitems.flatMap((noticia) => {
    if (noticia?.appid !== idAplicativo || noticia.feedname !== 'steam_community_announcements'
        || noticia.feed_type !== 1 || typeof noticia.gid !== 'string' || !/^\d{1,20}$/.test(noticia.gid)
        || !Number.isSafeInteger(noticia.date) || noticia.date < Date.UTC(2026, 8, 29) / 1000
        || noticia.date > Date.now() / 1000) return [];
    const titulo = typeof noticia.title === 'string' ? noticia.title.trim() : '';
    const versao = /^(?:patch|hotfix|update|atualização)\s+((?:[5-9]|[1-9]\d)\.\d{1,3}[a-z]?)(?=\s|[!–—:]|$)/i.exec(titulo)?.[1]?.toLowerCase();
    if (!versao || typeof noticia.contents !== 'string') return [];

    const paragrafos = noticia.contents
      .replace(/\[(?:img|previewyoutube|video)\b[^\]]*\][\s\S]*?\[\/(?:img|previewyoutube|video)\]/gi, '')
      .split(/\[\/(?:p|h[1-6])\]|\[\*\]|\r?\n/gi)
      .map((parte) => parte.replace(/\[[^\]]+\]|<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const abertura = [titulo, ...paragrafos.slice(0, 2)].join(' ');
    if (!/remastered|remasterizad[ao]/i.test(abertura)) return [];
    const mencionaConsole = /\b(?:switch|playstation|ps[45]|xbox|consoles?)\b/i.test(abertura);
    const incluiPc = /\b(?:pc|steam|windows|all platforms|todas as plataformas)\b/i.test(abertura);
    if (mencionaConsole && !incluiPc) return [];

    const detalhe = paragrafos.find((parte) => /^(?:fixed|added|improved|implemented|corrected|corrigimos|adicionamos|melhoramos)\b/i.test(parte))
      ?? paragrafos.find((parte) => /\b(?:patch|hotfix|update)\b/i.test(parte));
    return [{
      identificador: noticia.gid, versao, publicada_em: new Date(noticia.date * 1000).toISOString().slice(0, 10),
      trecho: detalhe && detalhe.length > 145 ? detalhe.slice(0, 145).trimEnd() + '…' : detalhe ?? null,
    }];
  });
}

function lerEspera(cabecalho) {
  if (!cabecalho) return undefined;
  if (/^[0-9]+$/.test(cabecalho)) {
    const segundos = Number(cabecalho);
    return Number.isSafeInteger(segundos) ? segundos : undefined;
  }
  if (!/[a-z]{3}/i.test(cabecalho)) return undefined;
  const data = Date.parse(cabecalho);
  return Number.isFinite(data) ? Math.max(0, Math.ceil((data - Date.now()) / 1000)) : undefined;
}

function erroHttp(resposta) {
  const { status } = resposta;
  if (status === 401) return new ErroSteam('credencial_indisponivel');
  if (status === 400 || status === 403) return new ErroSteam('dados_indisponiveis');
  if (status === 429 || status === 503) {
    const codigo = status === 429 ? 'limite_requisicoes' : 'servico_indisponivel';
    return new ErroSteam(codigo, lerEspera(resposta.headers.get('retry-after')));
  }
  if (status === 408 || status >= 500) return new ErroSteam('servico_indisponivel');
  return new ErroSteam('resposta_invalida');
}

async function lerJson(resposta, sinal) {
  if (!resposta.body) throw new ErroSteam('resposta_invalida');
  const decodificador = new TextDecoder('utf-8', { fatal: true });
  let tamanho = 0;
  let texto = '';

  try {
    for await (const trecho of resposta.body) {
      tamanho += trecho.byteLength;
      if (tamanho > LIMITE_BYTES_RESPOSTA) throw new ErroSteam('resposta_invalida');
      texto += decodificador.decode(trecho, { stream: true });
    }
    return JSON.parse(texto + decodificador.decode());
  } catch {
    const codigo = sinal.aborted ? 'servico_indisponivel' : 'resposta_invalida';
    throw new ErroSteam(codigo);
  }
}

export function criarProvedorSteam({ chave, requisitar = fetch, controlar = (_consulta, executar) => executar() }) {
  if (typeof chave !== 'string' || !chave.length || chave.length > 256 || /[^!-~]/.test(chave)) {
    throw new ErroSteam('credencial_indisponivel');
  }

  async function consultar(caminho, parametros, publica = false) {
    const endereco = new URL(caminho, ORIGEM_STEAM);
    endereco.search = new URLSearchParams(parametros).toString();
    const sinal = AbortSignal.timeout(TEMPO_LIMITE_MS);
    let resposta;
    try {
      resposta = await requisitar(endereco, {
        method: 'GET',
        headers: publica ? { accept: 'application/json' } : { accept: 'application/json', 'x-webapi-key': chave },
        redirect: 'error',
        signal: sinal,
      });
    } catch {
      throw new ErroSteam('servico_indisponivel');
    }
    if (!resposta.ok) {
      await resposta.body?.cancel().catch(() => {});
      throw erroHttp(resposta);
    }
    return lerJson(resposta, sinal);
  }

  return {
    async resolverPerfil(entrada) {
      const perfil = interpretarPerfil(entrada);
      if (perfil.idSteam64) return perfil;

      const nome = perfil.identificadorPersonalizado;
      return controlar({ operacao: 'perfil', perfil: nome }, async () => {
        const retorno = await consultar('/ISteamUser/ResolveVanityURL/v1/', { vanityurl: nome, url_type: '1' });
        const dados = retorno?.response;
        if (dados?.success === RESULTADO_SEM_CORRESPONDENCIA) throw new ErroSteam('perfil_nao_encontrado');
        if (dados?.success !== 1 || !ehIdSteam64(dados.steamid)) {
          throw new ErroSteam('resposta_invalida');
        }
        return { idSteam64: dados.steamid };
      });
    },

    async listarBiblioteca(idSteam64) {
      exigirIdSteam64(idSteam64);
      return controlar({ operacao: 'biblioteca', perfil: idSteam64 }, async () => {
        const retorno = await consultar('/IPlayerService/GetOwnedGames/v1/', {
          input_json: JSON.stringify({
            steamid: JSON.rawJSON(idSteam64),
            include_appinfo: true,
            include_played_free_games: true,
          }),
        });
        return lerBiblioteca(retorno);
      });
    },

    async listarConquistas(idSteam64, idAplicativo) {
      exigirIdSteam64(idSteam64);
      if (!ehIdAplicativo(idAplicativo)) throw new ErroSteam('aplicativo_invalido');
      return controlar({ operacao: 'conquistas', perfil: idSteam64, idAplicativo }, async () => {
        const retorno = await consultar('/ISteamUserStats/GetPlayerAchievements/v1/', {
          steamid: idSteam64,
          appid: String(idAplicativo),
          l: 'pt-BR',
        });
        return lerConquistas(retorno, idSteam64);
      });
    },

    async listarDefinicoes(idAplicativo) {
      if (idAplicativo !== APPID_DO_PILOTO) throw new ErroSteam('aplicativo_invalido');
      return controlar({ operacao: 'definicoes', idAplicativo }, async () => {
        try {
          const retorno = await consultar('/ISteamUserStats/GetSchemaForGame/v2/', {
            appid: String(idAplicativo), l: 'brazilian',
          });
          return lerDefinicoes(retorno, idAplicativo);
        } catch (erro) {
          if (erro.codigo === 'dados_indisponiveis') throw new ErroSteam('definicoes_indisponiveis');
          throw erro;
        }
      });
    },

    async listarAtualizacoes(idAplicativo) {
      if (idAplicativo !== APPID_DO_PILOTO) throw new ErroSteam('aplicativo_invalido');
      return controlar({ operacao: 'atualizacoes', idAplicativo }, async () => {
        const retorno = await consultar('/ISteamNews/GetNewsForApp/v2/', {
          appid: String(idAplicativo), count: '80', maxlength: '0', feeds: 'steam_community_announcements',
        }, true);
        return lerAtualizacoes(retorno, idAplicativo);
      });
    },
  };
}
