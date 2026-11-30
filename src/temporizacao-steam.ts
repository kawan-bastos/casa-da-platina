export const intervaloDaAtualizacaoAutomatica = 30 * 60 * 1000;

const maiorAtrasoDoTemporizador = 2_147_483_647;

export function agendarSteam(prazo: number, executar: () => void) {
  let temporizador: ReturnType<typeof setTimeout>;

  function aguardar() {
    const atraso = Math.max(0, Math.min(prazo - Date.now(), maiorAtrasoDoTemporizador));
    temporizador = setTimeout(() => {
      if (Date.now() >= prazo) executar();
      else aguardar();
    }, atraso);
  }

  aguardar();
  return () => clearTimeout(temporizador);
}
