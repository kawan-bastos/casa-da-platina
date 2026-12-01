import type { Pacote } from './pacotes';

export function normalizarTextoDeBusca(texto: string) {
  return texto.trim().normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
}

type ResultadoDaBusca =
  | { tipo: 'Jogo' | 'Guia'; titulo: string; jogo: Pacote['jogo'] }
  | { tipo: 'Conquista'; titulo: string; jogo: Pacote['jogo']; identificador: string };

export function buscarNoInicio(pacotes: Pacote[], texto: string): ResultadoDaBusca[] {
  const consulta = normalizarTextoDeBusca(texto);
  if (!consulta) return [];
  const resultados: ResultadoDaBusca[] = [];
  for (const { jogo, guia } of pacotes) {
    if (normalizarTextoDeBusca(jogo.titulo).includes(consulta)) {
      resultados.push({ tipo: 'Jogo', titulo: jogo.titulo, jogo });
    }
    if (guia && normalizarTextoDeBusca(`guia de platina ${jogo.titulo}`).includes(consulta)) {
      resultados.push({ tipo: 'Guia', titulo: jogo.titulo, jogo });
    }
    for (const conquista of guia?.conquistas ?? []) {
      if (normalizarTextoDeBusca(conquista.titulo).includes(consulta)) {
        resultados.push({ tipo: 'Conquista', titulo: conquista.titulo, jogo, identificador: conquista.identificador });
      }
    }
  }
  return resultados;
}
