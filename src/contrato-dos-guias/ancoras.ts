export function alvoDoCapituloDoGuiaOficial(capitulo: string) {
  return 'guia-etapa-' + capitulo;
}

export function alvoDoPassoDoGuiaOficial(capitulo: string, passo: string) {
  return alvoDoCapituloDoGuiaOficial(capitulo) + '-passo-' + passo;
}
