# Catálogo oficial no GitHub Pages

O piloto distribui o guia de Silent Hill 2 Remake pelo mesmo repositório do aplicativo. O Pages publica o catálogo e o pacote JSON. O aplicativo abre a ficha existente, monta o guia a partir dos dados e guarda o progresso no armazenamento local.

## Primeira publicação

1. Na configuração **Settings → Pages** do repositório, selecione **GitHub Actions** como origem. A configuração precisa de acesso administrativo ou de manutenção. [Configurar a origem do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Quando a alteração chegar à `main`, o fluxo **Publicar catálogo dos guias** prepara e envia o índice e o pacote na mesma publicação. Também pode ser disparado manualmente na `main`, pela aba **Actions**.
3. O aplicativo com o leitor consulta `https://kawan-bastos.github.io/casa-da-platina/catalogo.json`. O índice aponta, por jogo e versão, para `guias/silent-hill-2-remake/1.0.0.json`.

## Atualizar o Silent Hill 2

Edite o [roteiro e os checklists](../conteudo/roteiro-silent-hill-2.json), as [conquistas](../conteudo/conquistas-silent-hill-2.json) ou os [ícones](../conteudo/icones-das-conquistas-do-silent-hill.json), conforme a revisão. Incremente a versão no [catálogo](../conteudo/catalogo-dos-guias.json) no mesmo commit. O fluxo gera o pacote para a versão cadastrada e publica o índice. Os vídeos continuam incorporados do YouTube. Os três esquemas do piloto continuam incluídos no aplicativo.

Preserve os IDs existentes de capítulos, listas, itens e conquistas. Os IDs de itens ficam explícitos no JSON para que a ordem e o texto possam mudar sem transferir uma marcação para outro item. Os IDs de lista derivam da categoria e do capítulo. Para inserir um item, atribua um ID novo e preserve os demais.

O instalador inclui uma cópia de referência. Ao abrir a ficha, uma revisão recebida do Pages passa a ser usada após a validação e é guardada em um cache separado do progresso. Em caso de indisponibilidade, a ficha usa o último pacote compatível guardado ou o conteúdo incluído. O AppID da Steam, as chaves de progresso de cada plataforma e as rotas existentes vinculam as mesmas jornadas aos dados do guia.

O catálogo remoto atualiza o cartão do Silent Hill 2 em **Guias de Platina**. A ficha e os destaques continuam com o cadastro existente. O piloto prepara o fluxo de publicação para esse jogo; o suporte a outros guias depende de adaptar seus dados e ligar cada ficha ao leitor.
