import { invoke } from '@tauri-apps/api/core';
import { ehEstimativa, type EntradaDeGuiaOnline } from './contrato-dos-guias/catalogo';
import { problema, type ProblemaDoContrato } from './contrato-dos-guias/diagnosticos';
import { validarFichaDeRascunho, type DadosDaFichaOficial } from './contrato-dos-guias/ficha';
import { validarMapaDeRascunho, type MapaPublicado } from './contrato-dos-guias/mapa';
import { validarDestinosDaFicha, validarVinculosDoMapa } from './contrato-dos-guias/publicacao';
import { ehMidiaDeGuiaOficial } from './midias-dos-guias-oficiais';
import { ehIdentificador, ehObjeto, ehTexto } from './validacao-do-guia-online';

type Objeto = Record<string, unknown>;
type Pedido = {
  catalogo?: unknown; ficha?: unknown; mapa?: unknown;
  dimensoes: Record<string, [number, number]>;
};

export type EntradaDaFicha = Pick<EntradaDeGuiaOnline, 'id' | 'titulo' | 'plataformas' | 'ficha'> &
  Partial<Pick<EntradaDeGuiaOnline, 'estimativas' | 'semPerdiveis'>>;

export type RascunhoEditorial = {
  entrada: EntradaDaFicha;
  dados: DadosDaFichaOficial;
  mapa?: MapaPublicado;
};

function invalido(caminho: string, mensagem = 'Valor fora do formato esperado.'): never {
  throw problema(caminho, 'campo_invalido', mensagem);
}

function objeto(valor: unknown, caminho: string) {
  if (!ehObjeto(valor)) invalido(caminho, 'Informe um objeto.');
  return valor;
}

function preencherTexto(item: Objeto, campo: string, texto = 'Em elaboração') {
  if (item[campo] === undefined || (typeof item[campo] === 'string' && !item[campo].trim())) item[campo] = texto;
}

function percorrer(valor: unknown, acao: (item: Objeto) => void) {
  if (Array.isArray(valor)) for (const item of valor) if (ehObjeto(item)) acao(item);
}

function prepararFicha(valor: unknown) {
  const ficha = objeto(valor, '/ficha');
  preencherTexto(ficha, 'descricao', 'Descrição em elaboração.');
  for (const campo of ['sobrePlatina', 'creditosDeMidia']) {
    if (Array.isArray(ficha[campo]) && !ficha[campo].length) delete ficha[campo];
  }
  for (const campo of ['edicoes', 'expansoes', 'capitulos', 'conquistas', 'listas']) {
    if (ficha[campo] === undefined) ficha[campo] = [];
  }
  const preparacao = objeto(ficha.preparacao === undefined ? {} : ficha.preparacao, '/ficha/preparacao');
  ficha.preparacao = preparacao;
  preencherTexto(preparacao, 'aviso', 'Orientações em elaboração.');
  if (preparacao.blocos === undefined) preparacao.blocos = [];
  if (Array.isArray(preparacao.plano) && !preparacao.plano.length) delete preparacao.plano;
  for (const blocos of [preparacao.blocos, preparacao.plano]) {
    percorrer(blocos, (bloco) => {
      preencherTexto(bloco, 'titulo');
      if (bloco.paragrafos === undefined || (Array.isArray(bloco.paragrafos) && !bloco.paragrafos.length)) {
        bloco.paragrafos = ['Em elaboração'];
      }
    });
  }
  percorrer(ficha.edicoes, (edicao) => {
    if (ehTexto(edicao.plataforma)) preencherTexto(edicao, 'rotulo', edicao.plataforma);
  });
  percorrer(ficha.expansoes, (expansao) => {
    if (ehIdentificador(expansao.id)) preencherTexto(expansao, 'titulo', 'Expansão · ' + expansao.id);
  });
  percorrer(ficha.informacoes, (item) => {
    preencherTexto(item, 'titulo', 'Informação');
    preencherTexto(item, 'texto');
  });
  percorrer(ficha.capturas, (foto) => preencherTexto(foto, 'descricao', 'Captura do jogo'));
  percorrer(ficha.conquistas, (meta) => {
    preencherTexto(meta, 'titulo');
    preencherTexto(meta, 'descricao');
  });
  percorrer(ficha.listas, (lista) => {
    preencherTexto(lista, 'titulo');
    if (lista.itens === undefined) lista.itens = [];
    percorrer(lista.itens, (item) => preencherTexto(item, 'texto'));
  });
  percorrer(ficha.capitulos, (capitulo) => {
    preencherTexto(capitulo, 'titulo');
    preencherTexto(capitulo, 'local');
    if (capitulo.passos === undefined) capitulo.passos = [];
    percorrer(capitulo.passos, (passo) => {
      preencherTexto(passo, 'titulo');
      preencherTexto(passo, 'onde');
      preencherTexto(passo, 'conferir');
      if (passo.instrucoes === undefined || (Array.isArray(passo.instrucoes) && !passo.instrucoes.length)) {
        passo.instrucoes = ['Instruções em elaboração.'];
      }
      if (ehObjeto(passo.foto)) preencherTexto(passo.foto, 'descricao', 'Imagem do passo');
      if (ehObjeto(passo.video)) {
        preencherTexto(passo.video, 'titulo', 'Vídeo do passo');
        preencherTexto(passo.video, 'canal', 'Canal pendente');
        if (passo.video.inicio === undefined) passo.video.inicio = 0;
      }
    });
  });
  return ficha;
}

function prepararEntrada(valor: unknown, dados: DadosDaFichaOficial, midia: (valor: unknown) => boolean): EntradaDaFicha {
  const catalogo = objeto(valor, '/catalogo');
  const { id = 'rascunho', titulo, plataformas, estimativas, semPerdiveis } = catalogo;
  if (!ehIdentificador(id)) invalido('/catalogo/id');
  if (titulo !== undefined && typeof titulo !== 'string') invalido('/catalogo/titulo');
  if (semPerdiveis !== undefined && typeof semPerdiveis !== 'boolean') invalido('/catalogo/semPerdiveis');
  const familias = [...new Set(dados.edicoes.map(({ plataforma }) => plataforma))];
  if (plataformas !== undefined && (!Array.isArray(plataformas) || !plataformas.every(ehTexto))) {
    invalido('/catalogo/plataformas');
  }
  const resumo = objeto(catalogo.ficha === undefined ? {} : catalogo.ficha, '/catalogo/ficha');
  if (resumo.formato !== undefined && resumo.formato !== 1) invalido('/catalogo/ficha/formato');
  for (const campo of ['imagem', 'arte']) {
    if (resumo[campo] !== undefined && !midia(resumo[campo])) invalido('/catalogo/ficha/' + campo, 'Imagem inválida ou ausente.');
  }
  const entrada: EntradaDaFicha = {
    id, titulo: ehTexto(titulo) ? titulo : 'Jogo sem título',
    plataformas: Array.isArray(plataformas) && plataformas.length ? plataformas : familias,
    semPerdiveis,
    ficha: { formato: 1, resumo: '', imagem: resumo.imagem as string | undefined, arte: resumo.arte as string | undefined },
  };
  if (estimativas !== undefined) {
    const { dificuldade, tempo } = objeto(estimativas, '/catalogo/estimativas');
    if (dificuldade !== undefined && !ehEstimativa(dificuldade, 10)) invalido('/catalogo/estimativas/dificuldade');
    if (tempo !== undefined && !ehEstimativa(tempo, 10_000)) invalido('/catalogo/estimativas/tempo');
    if (ehEstimativa(dificuldade, 10) && ehEstimativa(tempo, 10_000)) entrada.estimativas = { dificuldade, tempo };
  }
  return entrada;
}

function conferirLimites(valor: unknown, caminho: string, profundidade = 0) {
  if (profundidade > 16 || (typeof valor === 'string' && valor.length > 32_768)
    || (Array.isArray(valor) && valor.length > 10_000)) {
    throw problema(caminho, 'tamanho_excedido', 'Texto, lista ou profundidade acima do limite.');
  }
  if (ehObjeto(valor) || Array.isArray(valor)) {
    for (const [chave, item] of Object.entries(valor)) {
      if (chave.length > 32768 || ['__proto__', 'prototype', 'constructor'].includes(chave)) invalido(caminho);
      conferirLimites(item, caminho + '/' + chave, profundidade + 1);
    }
  }
}

function validarPedido({ catalogo = {}, ficha = {}, mapa, dimensoes }: Pedido) {
  const usadas = new Set<string>();
  function midia(valor: unknown) {
    if (ehMidiaDeGuiaOficial(valor)) return true;
    if (typeof valor !== 'string' || !valor.startsWith('local:')) return false;
    const id = valor.slice(6);
    if (!Object.hasOwn(dimensoes, id)) return false;
    usadas.add(id);
    return true;
  }
  conferirLimites(catalogo, '/catalogo');
  conferirLimites(ficha, '/ficha');
  conferirLimites(mapa, '/mapa');
  const resultado = validarFichaDeRascunho({ ficha: prepararFicha(ficha) }, midia);
  if (!resultado.valido) throw resultado.problema;
  const dados = resultado.dados;
  const erro = validarDestinosDaFicha(dados);
  if (erro) throw erro;
  const entrada = prepararEntrada(catalogo, dados, midia);
  const rascunho: RascunhoEditorial = { entrada, dados };
  if (mapa !== undefined) {
    const resultado = validarMapaDeRascunho({ mapa }, midia);
    if (!resultado.valido) throw resultado.problema;
    const erro = validarVinculosDoMapa(resultado.dados, dados);
    if (erro) throw erro;
    for (const [indice, regiao] of resultado.dados.regioes.entries()) {
      const caminho = '/mapa/regioes/' + indice;
      if (regiao.largura > 32768 || regiao.altura > 32768) invalido(caminho, 'Região acima do limite.');
      if (regiao.imagem.startsWith('local:')) {
        const [largura, altura] = dimensoes[regiao.imagem.slice(6)];
        if (largura !== regiao.largura || altura !== regiao.altura) {
          invalido(caminho + '/imagem', 'O PNG deve ter as dimensões da região.');
        }
      }
    }
    rascunho.mapa = resultado.dados;
  }
  return { rascunho, usadas };
}

function substituirMidias({ entrada, dados, mapa }: RascunhoEditorial, urls: Map<string, string>) {
  const url = (valor: string) => urls.get(valor) ?? valor;
  const opcional = (valor?: string) => valor && url(valor);
  if (entrada.ficha) {
    entrada.ficha.arte = opcional(entrada.ficha.arte);
    entrada.ficha.imagem = opcional(entrada.ficha.imagem);
  }
  dados.arte = opcional(dados.arte);
  dados.capa = opcional(dados.capa);
  for (const foto of dados.capturas ?? []) foto.imagem = url(foto.imagem);
  for (const meta of dados.conquistas) meta.icone = opcional(meta.icone);
  for (const capitulo of dados.capitulos) {
    for (const passo of capitulo.passos) if (passo.foto) passo.foto.imagem = url(passo.foto.imagem);
  }
  for (const camada of mapa?.camadas ?? []) camada.icone = opcional(camada.icone);
  for (const regiao of mapa?.regioes ?? []) {
    regiao.imagem = url(regiao.imagem);
    for (const ponto of regiao.marcadores) ponto.icone = opcional(ponto.icone);
  }
}

export async function lerRascunhoEditorial() {
  const { rascunho, usadas } = validarPedido(await invoke<Pedido>('ler_rascunho'));
  const urls = new Map<string, string>();
  const liberar = () => {
    for (const url of urls.values()) URL.revokeObjectURL(url);
    urls.clear();
  };
  try {
    for (const id of usadas) {
      const bytes = await invoke<ArrayBuffer>('ler_png_editorial', { id });
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      urls.set('local:' + id, url);
    }
    substituirMidias(rascunho, urls);
    window.addEventListener('pagehide', liberar, { once: true });
    return rascunho;
  } catch {
    liberar();
    throw problema('/midias', 'campo_invalido', 'Não foi possível carregar as imagens locais.');
  }
}

export function diagnosticoEditorial(falha: unknown): ProblemaDoContrato {
  if (ehObjeto(falha) && ehTexto(falha.caminho) && ehTexto(falha.codigo) && ehTexto(falha.mensagem)) {
    return falha as ProblemaDoContrato;
  }
  return problema('/', 'campo_invalido', 'Não foi possível abrir o rascunho.');
}
