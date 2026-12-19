# Casa da Platina

## Guias de jogos

Ao criar, adaptar ou revisar um guia, leia [o padrão editorial](docs/padrao-dos-guias.md), [o padrão de interface](docs/interface-dos-guias.md) e a entrada do jogo no [índice dos guias](docs/indice-dos-guias.md) antes de editar.

- Use The Witcher 3 como referência de interface e profundidade editorial. Abra as imagens de exemplo no padrão de interface e compare o cartão, as três abas, o Jogo base recolhido e um passo expandido.
- Monte o guia com os componentes compartilhados em `src/estrutura-do-guia.tsx`, as abas de `src/estrutura-da-ficha.tsx` e os cartões de conquista da ficha. Ao precisar de uma variação reutilizável, adapte o componente compartilhado e preserve seu comportamento em The Witcher 3.
- Escreva o roteiro em capítulos e passos que alguém jogando pela primeira vez consiga executar. Informe onde ir, quem procurar, o que fazer, quando salvar, como evitar perdíveis e como confirmar o resultado. Inclua imagens e vídeos conforme o padrão.
- Use ícones oficiais, cartões de conquistas e colecionáveis ao fim dos capítulos, galeria em alta resolução e player incorporado no passo, iniciado no trecho relevante. Deixe o Jogo base recolhido e sem marcação manual; os desbloqueios lidos na Steam aparecem na ficha e no guia.
- Cadastre sete capturas distintas do jogo na Visão geral de todo guia novo. Se houver material adequado para apenas quatro a seis capturas, informe o motivo em `ficha.justificativaDasCapturas` e registre a limitação no índice dos guias. Quatro capturas é o mínimo para publicar.
- Cadastre o jogo no catálogo e na coleção editorial apropriada. Inclua no painel inicial e nos Guias em destaque quando o jogo estiver na seleção editorial. Reuse o botão **Iniciar platina** para os jogos Steam cobertos e a arte compacta no topo do guia.
- No Início, mantenha o carrossel automático com setas no canto superior direito e mostre as plataformas cobertas pelo guia. A contagem de platinas Steam em andamento acompanha **Iniciar platina** e **Desistir da platina**, independentemente da etapa e do checklist salvos.
- Verifique no aplicativo que os avisos precedem as decisões, que os passos podem ser abertos por teclado, que os links chegam ao objetivo correto e que o progresso continua separado por plataforma, jogo e conta. Registre as diferenças e as pendências no índice.
