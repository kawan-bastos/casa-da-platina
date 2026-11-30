import type { MarcadorDeMapa } from './pacotes';
import type { ConsultaDeSpoilers } from './spoilers';

export type MarcadorRevelado = Omit<MarcadorDeMapa, 'spoiler'> & { textoDoSpoiler: string | null };
export type MarcadorVisivel = MarcadorRevelado & { concluido: boolean };
export type MarcacoesDoMapa = { conquistas: ReadonlySet<string>; itens: ReadonlySet<string> };

export function revelarMarcadores(marcadores: readonly MarcadorDeMapa[], consultar: ConsultaDeSpoilers): MarcadorRevelado[] {
  const revelados: MarcadorRevelado[] = [];
  for (const { spoiler, ...marcador } of marcadores) {
    const textoDoSpoiler = consultar(spoiler);
    if (spoiler && textoDoSpoiler === null) continue;
    revelados.push({ ...marcador, textoDoSpoiler });
  }
  return revelados;
}

export function marcadorConcluido(marcador: Pick<MarcadorDeMapa, 'conquistas' | 'itens'>, marcacoes: MarcacoesDoMapa) {
  return (marcador.conquistas.length > 0 || marcador.itens.length > 0)
    && marcador.conquistas.every((identificador) => marcacoes.conquistas.has(identificador))
    && marcador.itens.every((identificador) => marcacoes.itens.has(identificador));
}
