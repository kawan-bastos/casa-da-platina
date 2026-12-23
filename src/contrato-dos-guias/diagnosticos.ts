export type ProblemaDoContrato = {
  caminho: string;
  codigo: 'campo_invalido' | 'referencia_invalida' | 'id_duplicado' | 'identidade_alterada'
    | 'regra_editorial' | 'versao_invalida' | 'tamanho_excedido';
  mensagem: string;
};

export type ResultadoDoContrato<Dados> =
  | { valido: true; dados: Dados }
  | { valido: false; problema: ProblemaDoContrato };

export function problema(caminho: string, codigo: ProblemaDoContrato['codigo'], mensagem: string): ProblemaDoContrato {
  return { caminho, codigo, mensagem };
}

export function colecaoDeIds<T extends { id: string }>(atuais: readonly T[], caminho: string,
  anteriores: readonly T[] = [], chave: (item: T) => string = ({ id }) => id) {
  const ids = new Set<string>();
  for (const [indice, item] of atuais.entries()) {
    const id = chave(item);
    if (ids.has(id)) return problema(caminho + '/' + indice + '/id', 'id_duplicado', 'Identificador repetido: ' + id);
    ids.add(id);
  }
  const ausente = anteriores.find((item) => !ids.has(chave(item)));
  if (ausente) return problema(caminho, 'identidade_alterada', 'Preserve o identificador publicado: ' + chave(ausente));
}
