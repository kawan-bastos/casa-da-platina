# Integração com a Casa da Platina Studio

Este documento orienta o desenvolvimento do editor no repositório Casa da Platina Studio. Use a ficha oficial genérica como único formato inicial de importação editável e exportação. A Casa da Platina mantém o [contrato oficial](contrato-dos-guias.md) e a política de publicação. A referência inicial de análise é a `v0.15.1`. A compatibilidade de uma exportação ainda precisa ser confirmada no executável.

## Preparar a cópia do contrato

Use o commit `d18014a84e960662dd58fd531dcadc26e9412825` como revisão inicial do código do contrato.

Copie a pasta `src/contrato-dos-guias/` e os arquivos `src/midias-dos-guias-oficiais.ts` e `src/validacao-do-guia-online.ts` da mesma revisão Git. Preserve as posições relativas dos arquivos. Registre o commit de origem da cópia no repositório do Studio. Fixe essa revisão até revisar a atualização seguinte. Esses módulos usam TypeScript e APIs padrão como `URL` e `TextEncoder`. Funcionam sem React, Tauri, acesso a disco, rede ou instalação da Casa da Platina. O publicador usa Node 24 para carregar os mesmos módulos.

O Studio pode escolher React, TypeScript, Vite e Tauri sem vincular sua tecnologia ao renderizador do aplicativo. Mantenha o formato de rascunho do Studio próprio e versionado. A exportação é a fronteira entre os projetos.

## Abrir, editar e exportar

1. **Novo projeto.** Crie um ID de jogo e inicialize uma fonte de ficha com `ficha` e uma entrada de catálogo com `ficha.formato: 1`. Reserve IDs de edição, capítulo e item uma vez. Gere IDs de passo quando um passo precisar de um destino explícito.
2. **Importar.** Aceite a fonte do repositório ou um pacote publicado com `versao_esquema: 2` e `ficha`. Obtenha a entrada correspondente do catálogo e, quando houver, o mapa. Confirme que IDs e versões do pacote publicado correspondem à entrada antes de fixar a referência. O guia sozinho não fornece título de catálogo, estimativas, coleção e seleção de destaque. Solicite ou importe esses dados. Se faltar o mapa anunciado, preserve essa situação no rascunho e sinalize a pendência antes de publicar.
3. **Guardar o original.** Salve a entrada, a ficha e o mapa brutos, com a revisão de origem. Edite esses objetos por ID e preserve campos desconhecidos mesmo dentro dos itens. Guarde a referência anterior separada do rascunho. Preserve também a ordem dos arrays e a distinção entre campo ausente e campo vazio onde o contrato permite ambos.
4. **Montar os formulários.** Comece por catálogo, visão geral, edições e expansões. Faça capítulos e passos em ordem. Vincule conquistas, itens e listas por seletores que armazenem IDs. A seção Steam precisa de AppID e chaves oficiais com capitalização preservada. Leia os campos da ficha com `validarFichaOficial` e trate erros de rascunho como orientação para completar dados.
5. **Pré-visualizar.** Navegue pelas três abas e pelo mapa opcional. Use estado simulado, com seleção de edição, jogo base recolhido, avisos antes das instruções, abertura por teclado e vínculos entre capítulos, itens, conquistas e mapa. Para títulos ou campos de mídia só disponíveis no rascunho, use arquivos locais ou uma indicação de indisponibilidade. A prévia em rede é opcional.
6. **Validar a publicação.** Use `validarPublicacaoDeGuia`. Para uma atualização, chame `conferirRevisaoDeGuia` com os dados validados do rascunho e da revisão anterior. A revisão anterior pode ser lida com os validadores estruturais mesmo se tiver sido publicada antes de uma regra editorial nova. A interface recebe um problema por chamada, com caminho, código e mensagem.
7. **Exportar.** Escreva `guia-<id>.json` com a fonte, a entrada de catálogo em um arquivo separado para revisão e, se houver, `mapa-<id>.json` e mídias autorizadas. Preserve os objetos originais editados. Use revisões independentes para guia e mapa. A Casa da Platina incorpora a entrada ao catálogo oficial e gera os pacotes do Pages depois da revisão.

Exemplo de chamada do validador no fluxo de exportação. Os objetos de saída continuam sendo os JSONs do projeto.

```ts
import { validarPublicacaoDeGuia } from './contrato-dos-guias/publicacao.ts';
import { conferirRevisaoDeGuia } from './contrato-dos-guias/revisao.ts';

const resultado = validarPublicacaoDeGuia(entradaBruta, fonteDoGuia, fonteDoMapa);
if (!resultado.valido) {
  mostrarProblema(resultado.problema);
} else {
  const problema = referencia && conferirRevisaoDeGuia(resultado.dados, referencia);
  if (problema) mostrarProblema(problema);
  else prepararSaida(entradaBruta, fonteDoGuia, fonteDoMapa);
}
```

A importação deve reconhecer os pacotes locais com `manifesto` e os pacotes oficiais específicos dos primeiros jogos, informando que pertencem a outros formatos. Abra formatos ainda desconhecidos em modo de leitura até o editor oferecer uma operação segura. Guarde a cópia original.

## Referências para desenvolver o editor

| Referência | O que cobrir |
| --- | --- |
| [A Short Hike](../conteudo/guia-a-short-hike.json) | Abrir, editar e reexportar uma ficha existente sem trocar IDs de edição, conquistas e itens. O guia tem 16 passos sem ID e vínculos Steam. Preserve títulos dos passos quando eles servirem como referência legada no app. A ausência de ID em um passo importado permanece válida. |
| [Elden Ring](../conteudo/guia-elden-ring.json) | Quatro edições com PS4 e PS5 separadas, capítulos e passos com IDs, vínculos Steam, listas de colecionáveis e alvos de conquistas no roteiro. |
| [Mapa de Elden Ring](../conteudo/mapa-elden-ring.json) | Regiões com terreno em blocos, destinos entre pontos, vínculos bidirecionais entre mapa e roteiro e relações com itens. Preserve a cartografia existente. Para um mapa novo editável no primeiro ciclo, priorize raster e os marcadores correspondentes. |
| [Catálogo](../conteudo/catalogo-dos-guias.json) | Use as entradas `a-short-hike` e `elden-ring` com os respectivos arquivos. São pares de referência do mesmo checkout. |
| [Exemplo fictício de ficha](../exemplos/guias-oficiais/guia-exemplo-de-ficha.json) | Investigar a forma de representar expansão e troféu de platina. Complete galeria e vínculos exigidos antes de usá-lo como exemplo publicável. |

O primeiro ciclo de aceitação, quando autorizado, deve comparar uma importação seguida de exportação sem edição, uma revisão aditiva e um guia genérico novo. Compare JSON como dados, com ordem de arrays preservada e sem exigir a mesma indentação. Verifique campos desconhecidos, destinos por edição e a rejeição de referências inválidas. A Casa da Platina fará a conferência final no executável, incluindo persistência e fallback. A possibilidade de uma prévia local com o renderizador do aplicativo fica para um ciclo futuro, com o estado do jogador isolado.

[Padrão editorial](padrao-dos-guias.md) · [Padrão visual](interface-dos-guias.md) · [Publicação oficial](publicar-guias-no-github-pages.md)
