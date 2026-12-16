import { useMemo } from 'react';
import { usarCatalogoDeGuiasOnline } from './catalogo-dos-guias-online';
import { cartografiasDoMapaPublicado, cartografiasDoWitcher } from './cartografia-do-witcher';
import { mapasDoWitcher, vinculosDoMapaDoWitcher } from './mapa-do-witcher';
import { lerMapaCompleto, usarMapaOficial } from './mapa-online';

function lerMapaDoWitcher(valor: Record<string, unknown>) {
  const mapa = lerMapaCompleto(valor, true);
  const incluido = mapasDoWitcher[0];
  if (!mapa || mapa.identificador !== incluido.identificador || mapa.regioes.length !== incluido.regioes.length) return;
  for (const regiao of incluido.regioes) {
    const recebida = mapa.regioes.find(({ identificador }) => identificador === regiao.identificador);
    if (!recebida) return;
    const pontos = new Set(recebida.marcadores.map(({ identificador }) => identificador));
    if (!regiao.marcadores.every(({ identificador }) => pontos.has(identificador))) return;
  }
  return mapa;
}

export function usarMapaDoWitcher() {
  const id = 'the-witcher-3';
  const entrada = usarCatalogoDeGuiasOnline().find((jogo) => jogo.id === id)?.mapa;
  const { dados } = usarMapaOficial(id, entrada, lerMapaDoWitcher);
  return useMemo(() => ({
    mapas: dados ? [dados] : mapasDoWitcher,
    cartografias: dados ? cartografiasDoMapaPublicado(dados) : cartografiasDoWitcher,
    ...vinculosDoMapaDoWitcher(dados),
  }), [dados]);
}
