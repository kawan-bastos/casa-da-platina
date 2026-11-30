export function normalizarTextoDeBusca(texto: string) {
  return texto.trim().normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
}
