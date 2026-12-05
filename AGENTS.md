# Casa da Platina

## Guias de jogos

Ao criar, adaptar ou revisar um guia, leia [o padrão editorial](docs/padrao-dos-guias.md), [o padrão de interface](docs/interface-dos-guias.md) e a entrada do jogo no [índice dos guias](docs/indice-dos-guias.md) antes de editar.

- Use The Witcher 3 como referência de interface e profundidade editorial. Compare o cartão no catálogo, a ficha do jogo e o Guia de Platina.
- Monte o guia com os componentes compartilhados em `src/estrutura-do-guia.tsx`, as abas de `src/estrutura-da-ficha.tsx` e os cartões de conquista da ficha. Ao precisar de uma variação reutilizável, adapte o componente compartilhado e preserve seu comportamento em The Witcher 3.
- Escreva o roteiro em capítulos e passos que alguém jogando pela primeira vez consiga executar. Informe onde ir, quem procurar, o que fazer, quando salvar, como evitar perdíveis e como confirmar o resultado. Inclua imagens e vídeos conforme o padrão.
- Verifique no aplicativo que os avisos precedem as decisões, que os passos podem ser abertos por teclado, que os links chegam ao objetivo correto e que o progresso continua separado por plataforma. Registre as diferenças inevitáveis e as pendências do jogo no índice.
