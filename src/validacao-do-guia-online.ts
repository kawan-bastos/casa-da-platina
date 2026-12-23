export function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

export function ehIdentificador(valor: unknown): valor is string {
  return typeof valor === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor) && valor.length <= 100;
}

export function ehVersao(valor: unknown): valor is string {
  return typeof valor === 'string' && /^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(valor);
}

export function compararVersoes(a: string, b: string) {
  const partes = b.split('.').map(Number);
  return a.split('.').map((parte, indice) => Number(parte) - partes[indice]).find((dif) => dif !== 0) ?? 0;
}

export function ehChaveDaConquistaSteam(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.length > 0 && valor.length <= 128 && !/[^A-Za-z0-9_-]/.test(valor);
}

export function ehTexto(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0;
}

export function temTextos(valor: unknown): valor is string[] {
  return Array.isArray(valor) && valor.length > 0 && valor.every(ehTexto);
}

export function ehLinkHttps(valor: unknown) {
  if (typeof valor !== 'string') return false;
  try { return new URL(valor).protocol === 'https:'; } catch { return false; }
}

export function ehSegundo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 0;
}

export function ehVideoDoGuia(video: unknown) {
  return ehObjeto(video) && typeof video.video === 'string' && /^[A-Za-z0-9_-]{11}$/.test(video.video)
    && ehTexto(video.titulo) && ehTexto(video.canal) && ehSegundo(video.inicio)
    && (video.fim === undefined || (ehSegundo(video.fim) && video.fim > video.inicio));
}

export function preservaIds<T>(novos: readonly T[], anteriores: readonly T[], id: (item: T) => string) {
  const ids = new Set(novos.map(id));
  return ids.size === novos.length && anteriores.every((item) => ids.has(id(item)));
}
