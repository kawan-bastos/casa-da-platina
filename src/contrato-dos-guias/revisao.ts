import { compararVersoes } from '../validacao-do-guia-online.ts';
import { colecaoDeIds, problema } from './diagnosticos.ts';
import { conferirIdentidadesDaFicha, type DadosDaFichaOficial } from './ficha.ts';
import type { MapaPublicado } from './mapa.ts';
import type { PublicacaoDeGuia } from './publicacao.ts';

function conferirEdicoes(atuais: DadosDaFichaOficial, anteriores: DadosDaFichaOficial) {
  const edicoes = new Map(anteriores.edicoes.map((edicao) => [edicao.id, edicao]));
  for (const [indice, edicao] of atuais.edicoes.entries()) {
    const anterior = edicoes.get(edicao.id);
    if (!anterior) continue;
    const caminho = '/ficha/edicoes/' + indice;
    if (anterior.platina && anterior.platina !== edicao.platina) {
      return problema(caminho + '/platina', 'identidade_alterada', 'Preserve a meta de platina publicada para ' + edicao.id + '.');
    }
    if (!anterior.steam) continue;
    if (anterior.steam.appId !== edicao.steam?.appId) {
      return problema(caminho + '/steam/appId', 'identidade_alterada', 'Preserve o AppID publicado para ' + edicao.id + '.');
    }
    const vinculoAlterado = Object.entries(anterior.steam.conquistas).find(([id, chave]) => edicao.steam?.conquistas[id] !== chave);
    if (vinculoAlterado) {
      return problema(caminho + '/steam/conquistas', 'identidade_alterada', 'Preserve a chave Steam publicada de ' + vinculoAlterado[0] + '.');
    }
  }
}

function conferirCobertura(atuais: DadosDaFichaOficial, anteriores: DadosDaFichaOficial) {
  const edicoesPublicadas = anteriores.edicoes.map(({ id }) => id);
  for (const campo of ['conquistas', 'listas'] as const) {
    const publicados = new Map(anteriores[campo].map((item) => [item.id, item]));
    for (const [indice, item] of atuais[campo].entries()) {
      const anterior = publicados.get(item.id);
      if (!anterior || !item.edicoes) continue;
      const ausente = (anterior.edicoes ?? edicoesPublicadas).find((id) => !item.edicoes?.includes(id));
      if (ausente) {
        return problema('/ficha/' + campo + '/' + indice + '/edicoes', 'identidade_alterada',
          'Preserve ' + item.id + ' na edição publicada ' + ausente + '.');
      }
    }
  }
}

function conferirMapa(atual: MapaPublicado | undefined, anterior: MapaPublicado) {
  if (atual?.identificador !== anterior.identificador) {
    return problema('/mapa/identificador', 'identidade_alterada', 'Preserve o identificador do mapa publicado.');
  }
  const ids = (itens: readonly { identificador: string }[]) => itens.map(({ identificador }) => ({ id: identificador }));
  return colecaoDeIds(ids(atual.camadas), '/mapa/camadas', ids(anterior.camadas))
    ?? colecaoDeIds(ids(atual.regioes), '/mapa/regioes', ids(anterior.regioes))
    ?? colecaoDeIds(ids(atual.regioes.flatMap(({ marcadores }) => marcadores)), '/mapa/regioes',
      ids(anterior.regioes.flatMap(({ marcadores }) => marcadores)));
}

export function conferirRevisaoDeGuia(atual: PublicacaoDeGuia, anterior: PublicacaoDeGuia) {
  if (atual.entrada.id !== anterior.entrada.id) {
    return problema('/catalogo/id', 'identidade_alterada', 'Preserve o ID publicado do guia.');
  }
  if (compararVersoes(atual.entrada.versao, anterior.entrada.versao) < 0) {
    return problema('/catalogo/versao', 'versao_invalida', 'A revisão do guia não pode voltar.');
  }
  if (atual.entrada.mapa && anterior.entrada.mapa && compararVersoes(atual.entrada.mapa.versao, anterior.entrada.mapa.versao) < 0) {
    return problema('/catalogo/mapa/versao', 'versao_invalida', 'A revisão do mapa não pode voltar.');
  }
  return conferirIdentidadesDaFicha(atual.ficha, anterior.ficha)
    ?? conferirEdicoes(atual.ficha, anterior.ficha)
    ?? conferirCobertura(atual.ficha, anterior.ficha)
    ?? (anterior.mapa && conferirMapa(atual.mapa, anterior.mapa));
}
