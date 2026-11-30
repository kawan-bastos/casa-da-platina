export function mensagemDeErro(erro: unknown, mensagemPadrao: string) {
  if (typeof erro === 'string') return erro;
  if (erro instanceof Error) return erro.message;
  return mensagemPadrao;
}
