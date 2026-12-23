# Aceitação da integração com a Casa da Platina Studio

A Casa da Platina está tecnicamente preparada para receber guias produzidos pelo Studio no formato de ficha oficial genérica. O publicador montou os cinco guias do catálogo e aceitou um guia fictício novo. O executável debug abriu o guia fictício pelo catálogo simulado, com os mesmos leitores usados nas fichas oficiais. O Studio pode iniciar o editor com a [revisão do contrato indicada no manual](integracao-com-o-studio.md#preparar-a-cópia-do-contrato).

A referência de análise foi a tag `v0.15.1`. A aceitação prática usou o código da integração compilado em debug com a versão do aplicativo ainda em `0.15.1`. O executável público original da tag e uma publicação real no GitHub Pages ficam fora do alcance desta aceitação.

## Resultados

| Área | Evidência |
| --- | --- |
| Importação e reexportação | A Short Hike e Elden Ring passaram por leitura, serialização e nova leitura. Os objetos de ficha e mapa foram comparados integralmente, incluindo IDs, ordem dos arrays e campos de exemplo desconhecidos. O publicador preservou campos adicionais na ficha e na entrada de catálogo. A operação representa o ciclo de dados que o futuro editor precisará executar. |
| Guias novos e existentes | O script do Pages rodou sobre uma cópia temporária de `conteudo/` e produziu os pacotes dos cinco jogos. A Short Hike e Elden Ring passaram pelo mesmo leitor de ficha do aplicativo. The Witcher 3, Cuphead e Silent Hill 2 Remake mantiveram o esquema oficial legado e exibiram a preparação a partir dos dados incluídos no debug. |
| Validação e revisão | Campo inválido, ID repetido, alvo inexistente, âncora ambígua, lista indisponível na edição e vínculo quebrado com o mapa foram recusados. As regras de galeria e Steam foram exigidas no publicador, mantendo a leitura de A Short Hike antigo. Alterar o conteúdo sem incrementar a revisão foi recusado. Alterar AppID ou o ID de item foi recusado na conferência com a revisão anterior. |
| Progresso e edições | O debug salvou capítulo e item do checklist de A Short Hike pelo IPC nativo no SQLite do ensaio. A chave Xbox permaneceu sem o item. Em Elden Ring, o capítulo salvo no PS4 permaneceu ausente no PS5. Os testes verificaram as quatro edições, o troféu de platina e o mapeamento Steam com desbloqueios simulados. O debug também iniciou e encerrou a jornada de console do guia fictício. |
| Atualização e falha | A revisão simulada `1.0.7` de A Short Hike assumiu o roteiro. A `1.0.8` inválida foi solicitada e descartada. A revisão válida continuou em cache. Ao recarregar a interface com as consultas simuladas indisponíveis, a ficha exibiu o conteúdo válido e recuperou a etapa e o item do SQLite. |
| Navegação | No debug, o aviso precedeu o passo, Enter abriu o passo focado, o cartão do Jogo base permaneceu recolhido ao entrar na seção e o alvo do checklist abriu a entrada esperada. Um marcador do atlas de Elden Ring abriu e expandiu o passo vinculado. |

[Suíte do contrato e do publicador](../testes/contrato-dos-guias.test.mjs) · [Leitor e regras editoriais](contrato-dos-guias.md#níveis-de-validação)

## Execução e isolamento

- `node --test .\testes\contrato-dos-guias.test.mjs` passou com **10 de 10** testes. O teste do publicador usou arquivos temporários e uma revisão Git como referência somente de leitura.
- `node --test .\testes\*.test.mjs` teve **94 aprovados e uma falha preexistente**. A última asserção de um teste de Cuphead ainda procura a declaração Rust `JOGOS: [u32; 3]` com `ID_CUPHEAD`. A implementação da tag de referência já usa o rastreamento por aplicativo. Essa falha não impediu abrir o guia no debug.
- `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline --no-fail-fast` teve **77 aprovados, duas falhas preexistentes e dois auxiliares ignorados**. As falhas de `persistencia_do_progresso.rs` esperam a representação anterior à gravação de `atividade_em`. Uma espera que o campo esteja ausente no JSON e a outra espera que a última atividade suma após desmarcar. As suítes de atualização, recuperação, mapas, pacotes locais e cache Steam por AppID e conta passaram. Os arquivos Rust e as asserções dessas falhas são os mesmos da tag de referência.
- `pnpm exec tsc --noEmit` e a compilação debug com `--debug --no-bundle --locked --offline` passaram. O Vite apontou avisos de atributos de importação de JSON em The Witcher 3 e do tamanho do bundle. A conferência `cargo fmt --check` apontou formatação já divergente em arquivos Rust da tag. O ensaio preservou esses arquivos.
- A configuração temporária do Tauri usou o identificador `com.casadaplatina.aceitacao-studio`. O perfil do WebView2 e os artefatos do ensaio ficaram isolados. O bundle temporário recebeu uma interceptação para os comandos de download de catálogo, guia e mapa. As operações de progresso e jornada continuaram usando os comandos nativos. O ensaio encerrou o processo debug ao terminar.

## Correção da etapa 4

O publicador aceitava uma entrada que anunciava famílias de plataforma diferentes das edições da ficha. Agora exige uma ocorrência de cada família representada. A regra é aplicada na publicação. O leitor continua aceitando os catálogos e pacotes anteriores. Os testes chamam o leitor e as funções de progresso existentes diretamente, com as extensões TypeScript explícitas nos imports necessários.

## Limites e repasse ao Studio

O ensaio comprovou o fluxo local de dados e a recuperação da ficha em cache com respostas simuladas. Ficam pendentes a publicação real, a verificação de conectividade e mídias externas, os percursos em gameplay e a troca entre contas Steam reais. A separação de desbloqueios por conta foi coberta por testes de cache com perfis sintéticos. As marcações locais do guia genérico continuam por jogo e edição.

O Studio deve copiar a revisão do contrato indicada no [manual de integração](integracao-com-o-studio.md), usar A Short Hike como referência de campos legados e Elden Ring como referência de edições e mapas. O editor deve manter os JSONs originais como base de edição, preservar IDs e campos desconhecidos, validar com a entrada de catálogo e o mapa correspondente e comparar atualizações com a revisão anterior. Os testes desta etapa exercitam o contrato que o editor vai consumir. O ciclo com a interface do Studio será verificado quando o editor existir.

A revisão editorial continua responsável por aprovar fontes, mídias, rotas e a entrada no catálogo antes da publicação. O debug do ensaio foi preparado apenas para essas verificações. A versão do aplicativo permaneceu em `0.15.1`.
