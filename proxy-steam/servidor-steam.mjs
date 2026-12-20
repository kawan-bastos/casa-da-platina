import { createServer } from 'node:http';
import { isIP, SocketAddress } from 'node:net';
import { criarControleDeConsultas } from './limites-steam.mjs';
import { criarProvedorSteam, ErroSteam } from './provedor-steam.mjs';

const LIMITE_CORPO_BYTES = 2_048;

const rotasDePerfilLegado = new Map([
  ['/v1/perfil', { campos: ['perfil'], consultar: (provedor, corpo) => provedor.resolverPerfil(corpo.perfil) }],
  ['/v1/biblioteca', { campos: ['idSteam64'], consultar: (provedor, corpo) => provedor.listarBiblioteca(corpo.idSteam64) }],
  ['/v1/conquistas', {
    campos: ['idSteam64', 'idAplicativo'],
    consultar: (provedor, corpo) => provedor.listarConquistas(corpo.idSteam64, corpo.idAplicativo),
  }],
]);

const rotasPublicas = new Map([
  ['/v1/definicoes-conquistas', { campos: ['idAplicativo'], consultar: (provedor, corpo) => provedor.listarDefinicoes(corpo.idAplicativo) }],
  ['/v1/atualizacoes', { campos: ['idAplicativo'], consultar: (provedor, corpo) => provedor.listarAtualizacoes(corpo.idAplicativo) }],
]);

const estadosDosErrosSteam = {
  perfil_invalido: 400,
  aplicativo_invalido: 400,
  perfil_nao_encontrado: 404,
  dados_indisponiveis: 422,
  definicoes_indisponiveis: 422,
  limite_proxy: 429,
  limite_requisicoes: 429,
  resposta_invalida: 502,
  credencial_indisponivel: 503,
  servico_indisponivel: 503,
};

const errosDaRequisicao = {
  rota_invalida: { estado: 404, mensagem: 'Essa operação Steam não está disponível.' },
  metodo_invalido: { estado: 405, mensagem: 'Envie uma requisição POST.' },
  dados_invalidos: { estado: 400, mensagem: 'Envie um objeto JSON com os campos da operação.' },
  corpo_grande: { estado: 413, mensagem: 'O corpo da requisição é grande demais.' },
  formato_invalido: { estado: 415, mensagem: 'Envie dados no formato application/json.' },
  falha_interna: { estado: 500, mensagem: 'Não foi possível concluir a operação Steam.' },
};

class ErroDaRequisicao extends Error {
  constructor(codigo) {
    const { estado, mensagem } = errosDaRequisicao[codigo];
    super(mensagem);
    this.codigo = codigo;
    this.estado = estado;
  }
}

function normalizarIp(endereco) {
  const familia = isIP(endereco);
  if (familia === 4) return endereco;
  if (familia !== 6 || endereco.includes('%')) return null;
  const normalizado = new SocketAddress({ address: endereco, family: 'ipv6' }).address;
  return normalizado.startsWith('::ffff:') ? normalizado.slice(7) : normalizado;
}

function lerOrigem(requisicao, proxyConfiavel) {
  const endereco = normalizarIp(requisicao.socket.remoteAddress);
  if (endereco && endereco === proxyConfiavel) {
    const encaminhado = normalizarIp(requisicao.headers['x-forwarded-for']);
    if (encaminhado) return encaminhado;
  }
  return endereco ?? 'desconhecido';
}

async function lerCorpo(requisicao, campos) {
  const tipo = requisicao.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
  if (tipo !== 'application/json') throw new ErroDaRequisicao('formato_invalido');
  if (Number(requisicao.headers['content-length']) > LIMITE_CORPO_BYTES) {
    throw new ErroDaRequisicao('corpo_grande');
  }

  let tamanho = 0;
  const trechos = [];
  for await (const trecho of requisicao.iterator({ destroyOnReturn: false })) {
    tamanho += trecho.length;
    if (tamanho > LIMITE_CORPO_BYTES) throw new ErroDaRequisicao('corpo_grande');
    trechos.push(trecho);
  }

  let corpo;
  try {
    const texto = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(trechos, tamanho));
    corpo = JSON.parse(texto);
  } catch {
    throw new ErroDaRequisicao('dados_invalidos');
  }
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)
      || Object.keys(corpo).length !== campos.length || !campos.every((campo) => Object.hasOwn(corpo, campo))) {
    throw new ErroDaRequisicao('dados_invalidos');
  }
  return corpo;
}

function responder(resposta, estado, corpo, cabecalhos = {}) {
  const json = JSON.stringify(corpo);
  resposta.writeHead(estado, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(json),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...cabecalhos,
  });
  resposta.end(json);
}

function responderErro(requisicao, resposta, erro) {
  if (resposta.destroyed) return;
  const conhecido = erro instanceof ErroDaRequisicao || erro instanceof ErroSteam;
  const falha = conhecido ? erro : new ErroDaRequisicao('falha_interna');
  const estado = falha.estado ?? estadosDosErrosSteam[falha.codigo];
  const cabecalhos = {};
  if (!requisicao.readableEnded) cabecalhos.Connection = 'close';
  if (estado === 405) cabecalhos.Allow = 'POST';
  if (falha.tentarNovamenteEmSegundos !== undefined) cabecalhos['Retry-After'] = String(falha.tentarNovamenteEmSegundos);
  responder(resposta, estado, { erro: { codigo: falha.codigo, mensagem: falha.message } }, cabecalhos);
}

export function criarServidorSteam({ chave, limites, enderecoProxyConfiavel, requisitar, exporPerfilLegado = false }) {
  const proxyConfiavel = normalizarIp(enderecoProxyConfiavel);
  if (enderecoProxyConfiavel !== undefined && !proxyConfiavel) {
    throw new Error('Configure um único endereço IP para o proxy reverso confiável.');
  }
  const controle = criarControleDeConsultas(limites);
  const provedor = criarProvedorSteam({ chave, requisitar, controlar: controle.consultar });

  const servidor = createServer({
    maxHeaderSize: 8_192,
    headersTimeout: 5_000,
    requestTimeout: 10_000,
    connectionsCheckingInterval: 1_000,
    keepAliveTimeout: 5_000,
  }, async (requisicao, resposta) => {
    try {
      controle.limitarOrigem(lerOrigem(requisicao, proxyConfiavel));
      const rota = rotasPublicas.get(requisicao.url) ?? (exporPerfilLegado ? rotasDePerfilLegado.get(requisicao.url) : undefined);
      if (!rota) throw new ErroDaRequisicao('rota_invalida');
      if (requisicao.method !== 'POST') throw new ErroDaRequisicao('metodo_invalido');

      const corpo = await lerCorpo(requisicao, rota.campos);
      const dados = await rota.consultar(provedor, corpo);
      if (!resposta.destroyed) responder(resposta, 200, { dados });
    } catch (erro) {
      responderErro(requisicao, resposta, erro);
    }
  });
  servidor.maxConnections = 128;
  servidor.setTimeout(15_000);
  return servidor;
}
