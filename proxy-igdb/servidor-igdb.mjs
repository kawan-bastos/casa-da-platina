import { createServer } from 'node:http';
import { criarProvedorIgdb, ErroIgdb } from './provedor-igdb.mjs';

export const portaDoCatalogo = 47831;
const limiteDoCorpo = 1024;
const rotas = new Map([
  ['/v1/catalogo', { operacao: 'listar', campos: ['termo', 'plataforma', 'pagina'] }],
  ['/v1/busca', { operacao: 'buscar', campos: ['termo'] }],
  ['/v1/jogo', { operacao: 'jogo', campos: ['identificador'] }],
  ['/v1/capa', { operacao: 'capa', campos: ['identificador'], imagem: true }],
  ['/v1/arte', { operacao: 'arte', campos: ['identificador'], imagem: true }],
]);

async function lerCorpo(requisicao, { campos, imagem }) {
  const tipo = requisicao.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
  if (tipo !== 'application/json') throw new ErroIgdb('formato_invalido', 415);
  if (Number(requisicao.headers['content-length']) > limiteDoCorpo) throw new ErroIgdb('corpo_grande', 413);
  const trechos = [];
  let tamanho = 0;
  for await (const trecho of requisicao.iterator({ destroyOnReturn: false })) {
    tamanho += trecho.length;
    if (tamanho > limiteDoCorpo) throw new ErroIgdb('corpo_grande', 413);
    trechos.push(trecho);
  }
  try {
    const corpo = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(trechos, tamanho)));
    if (corpo && typeof corpo === 'object' && !Array.isArray(corpo)
      && campos.every((campo) => Object.hasOwn(corpo, campo))
      && Object.keys(corpo).every((campo) => campos.includes(campo) || (imagem && campo === 'variante'))) {
      return !imagem && campos.length === 1 ? corpo[campos[0]] : corpo;
    }
  } catch {
    throw new ErroIgdb('dados_invalidos', 400);
  }
  throw new ErroIgdb('dados_invalidos', 400);
}

function responder(resposta, estado, dados, imagem = false) {
  const corpo = imagem ? dados : JSON.stringify(dados);
  resposta.writeHead(estado, {
    'Content-Type': imagem ? 'image/jpeg' : 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(corpo),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  resposta.end(corpo);
}

export function criarServidorIgdb(opcoes) {
  const provedor = criarProvedorIgdb(opcoes);
  let ocupadas = 0;
  return createServer({ requestTimeout: 8_000, headersTimeout: 5_000 }, async (requisicao, resposta) => {
    let reservada = false;
    try {
      if (requisicao.headers.host !== `127.0.0.1:${requisicao.socket.localPort}`
          || requisicao.headers.origin !== undefined || requisicao.headers['sec-fetch-site'] !== undefined) {
        throw new ErroIgdb('origem_invalida', 403);
      }
      const rota = rotas.get(requisicao.url);
      if (!rota) throw new ErroIgdb('rota_invalida', 404);
      if (requisicao.method !== 'POST') throw new ErroIgdb('metodo_invalido', 405);
      if (ocupadas >= 8) throw new ErroIgdb('limite_requisicoes', 429);
      ocupadas += 1;
      reservada = true;
      const valor = await lerCorpo(requisicao, rota);
      const dados = await provedor[rota.operacao](valor);
      if (!resposta.destroyed) responder(resposta, 200, dados, rota.imagem);
    } catch (erro) {
      if (!resposta.destroyed) {
        const falha = erro instanceof ErroIgdb ? erro : new ErroIgdb('servico_indisponivel', 503);
        if (!requisicao.readableEnded) resposta.setHeader('Connection', 'close');
        responder(resposta, falha.estado, { codigo: falha.codigo });
      }
    } finally {
      if (reservada) ocupadas -= 1;
    }
  });
}
