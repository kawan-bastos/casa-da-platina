import type { Etapa, Spoiler } from './pacotes';
import type { ProgressoDoJogo } from './progresso';

export type ConsultaDeSpoilers = (spoiler: Spoiler | null) => string | null;

export function criarConsultaDeSpoilers(
  etapas: readonly Pick<Etapa, 'identificador'>[],
  { modo_spoilers, etapa_atual }: Pick<ProgressoDoJogo, 'modo_spoilers' | 'etapa_atual'>,
): ConsultaDeSpoilers {
  if (modo_spoilers === 'sem_spoilers') return () => null;
  if (modo_spoilers === 'completo') return (spoiler) => spoiler?.texto ?? null;

  const ordem = new Map(etapas.map((etapa, indice) => [etapa.identificador, indice]));
  const indiceSalvo = etapa_atual === null ? undefined : ordem.get(etapa_atual);
  return (spoiler) => {
    if (!spoiler || indiceSalvo === undefined) return null;
    const indiceDaRevelacao = ordem.get(spoiler.revelar_na_etapa);
    return indiceDaRevelacao !== undefined && indiceSalvo >= indiceDaRevelacao ? spoiler.texto : null;
  };
}
