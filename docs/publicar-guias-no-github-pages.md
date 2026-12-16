# Catálogo oficial no GitHub Pages

O GitHub Pages publica um catálogo e um pacote JSON por jogo a partir do repositório do aplicativo. Silent Hill 2 Remake e Cuphead usam as fichas dos pilotos. A Short Hike foi o primeiro jogo distribuído pela ficha genérica. O aplicativo monta o guia a partir dos dados e guarda o progresso no armazenamento local.

## Primeira publicação

1. Na configuração **Settings → Pages** do repositório, selecione **GitHub Actions** como origem. A configuração precisa de acesso administrativo ou de manutenção. [Configurar a origem do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Quando a alteração chegar à `main`, o fluxo **Publicar catálogo dos guias** reúne o índice e os pacotes no artefato de publicação. O job **publicar** começa após o job **preparar** concluir o upload e usa o nome do artefato gerado naquela tentativa. O fluxo também pode ser iniciado manualmente na `main`, pela aba **Actions**.
3. O aplicativo com o leitor consulta `https://kawan-bastos.github.io/casa-da-platina/catalogo.json`. Os pacotes ficam em `guias/<id>/<versao>.json`, como `guias/cuphead/1.0.0.json`.

## Quando avaliar a migração de pacotes para o Cloudflare R2

Mantenha os pacotes no GitHub Pages enquanto houver folga para os próximos lançamentos. Use o tamanho do artefato **preparado para publicação**, incluindo o catálogo, os pacotes de guias e mapas e as mídias servidas pelo Pages. Some o volume previsto para os próximos lotes. Imagens e tiles hospedados em outra origem só entram nessa conta se forem copiados para o Pages.

Planeje a migração antes de um lote comprometer a folga até o limite de **1 GB** do site publicado. Reavalie também se o tráfego mensal se aproximar do limite flexível de **100 GB**. Uma decisão de hospedar imagens ou tiles junto com os pacotes justifica refazer a estimativa antes de publicar. [Limites do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

Comece pelos arquivos maiores. O catálogo pode continuar no Pages e indicar a URL HTTPS de cada pacote movido para o R2. O leitor precisa receber suporte a esses endereços em uma versão do aplicativo antes da troca. Mantenha os arquivos do Pages disponíveis para versões anteriores durante a transição. Preserve os IDs dos jogos, capítulos, passos, conquistas, listas, itens, regiões e pontos, bem como as chaves de progresso. Antes de trocar a origem no catálogo, confirme o download, os links, a preservação das marcações e o uso do cache ou da cópia incluída quando disponível. Estime armazenamento e operações de leitura e gravação com a tabela vigente do R2. [Preços do Cloudflare R2](https://developers.cloudflare.com/r2/pricing/)

## Atualizar o Silent Hill 2

Edite o [roteiro e os checklists](../conteudo/roteiro-silent-hill-2.json), as [conquistas](../conteudo/conquistas-silent-hill-2.json) ou os [ícones](../conteudo/icones-das-conquistas-do-silent-hill.json), conforme a revisão. Incremente a versão no [catálogo](../conteudo/catalogo-dos-guias.json) no mesmo commit. O fluxo gera o pacote para a versão cadastrada e publica o índice. Os vídeos continuam incorporados do YouTube. Os três esquemas do piloto continuam incluídos no aplicativo.

Preserve os IDs existentes de capítulos, listas, itens e conquistas. Os IDs de itens ficam explícitos no JSON para que a ordem e o texto possam mudar sem transferir uma marcação para outro item. Os IDs de lista derivam da categoria e do capítulo. Para inserir um item, atribua um ID novo e preserve os demais.

O instalador inclui uma cópia de referência. Ao abrir a ficha, uma revisão recebida do Pages passa a ser usada após a validação e é guardada em um cache separado do progresso. Em caso de indisponibilidade, a ficha usa o último pacote compatível guardado ou o conteúdo incluído. O AppID da Steam, as chaves de progresso de cada plataforma e as rotas existentes vinculam as mesmas jornadas aos dados do guia.

## Atualizar o Cuphead

Edite o [pacote do Cuphead](../conteudo/guia-cuphead.json) e incremente a versão da entrada `cuphead` no [catálogo](../conteudo/catalogo-dos-guias.json) no mesmo commit. O pacote carrega o jogo base e **The Delicious Last Course**. A seção e o resumo de progresso da expansão seguem a cobertura de cada objetivo. Os IDs de capítulos, conquistas, listas e itens são explícitos e devem permanecer ligados aos mesmos objetivos. Os esquemas locais continuam incluídos no aplicativo.

O leitor consulta o catálogo compartilhado, valida e guarda o pacote de cada jogo em uma chave de cache própria. **Guias de Platina** usa o índice remoto nos cartões dos dois pilotos. Uma versão do aplicativo com a integração do Cuphead é necessária para baixar o primeiro pacote desse jogo. As revisões seguintes podem ser publicadas pelo mesmo fluxo de conteúdo.

## Adicionar um jogo pela ficha genérica

A ficha genérica usa o endereço `#/jogos/guia/<id>`. Para publicar um jogo nesse formato, crie `conteudo/guia-<id>.json` com o objeto `ficha` e adicione a entrada ao catálogo. O identificador do arquivo precisa ser o mesmo da entrada. O fluxo de publicação acrescenta o identificador, a versão do catálogo e `versao_esquema: 2` ao arquivo entregue pelo Pages. [Exemplo fictício com jogo base e expansão](../exemplos/guias-oficiais/guia-exemplo-de-ficha.json)

O exemplo pode ser cadastrado com a seguinte entrada no catálogo.

```json
{
  "id": "exemplo-de-ficha",
  "versao": "1.0.0",
  "titulo": "Travessia do Vale",
  "plataformas": ["Steam", "PlayStation"],
  "estimativas": {
    "dificuldade": { "minimo": 2 },
    "tempo": { "minimo": 3, "maximo": 5 }
  },
  "semPerdiveis": true,
  "ficha": {
    "formato": 1,
    "resumo": "Roteiro do jogo base e da expansão A Ilha.",
    "colecao": "descobrir",
    "plataformasIgdb": [6, 167]
  }
}
```

- **Catálogo.** A ficha aparece em **Guias de Platina** e em **Catálogo de Jogos → Todos os jogos**. `colecao` seleciona uma coleção editorial entre `novos`, `atualizados`, `remakes` e `descobrir`. Use `idIgdb` se o mesmo jogo já aparece no catálogo externo e `plataformasIgdb` para o filtro de plataformas do catálogo geral. Com `imagem` e `destaque: true`, a entrada também pode aparecer no Início.
- **Pacote.** A preparação, os capítulos, os passos, as conquistas e os checklists são dados. O campo opcional `expansao` vincula capítulos e conquistas a uma expansão. Uma conquista ou lista com `edicoes` aparece apenas nas edições listadas. Cada edição traz seu próprio identificador e pode apontar para o troféu de platina.
- **Mídias.** Use imagens de origem permitida na Steam ou no Exophase ou inclua arquivos raster autorizados em `conteudo/midias/<id>/`. Eles são servidos pelo Pages em `/casa-da-platina/midias/<id>/`. Galeria, capas, ícones e imagens do roteiro usam endereços HTTPS. Para vídeos, indique o ID do YouTube e o intervalo em segundos.
- **Progresso.** Mantenha fixos o ID do jogo, os IDs das edições e os IDs das etapas, conquistas, listas e itens. O cache do pacote e o progresso local usam armazenamentos separados. A ficha genérica inicia jornadas locais por edição. Os pilotos anteriores continuam em suas rotas e a leitura automática da Steam continua disponível nos jogos que já têm essa integração.

O exemplo fica fora do catálogo publicado. Depois que a ficha genérica estiver no executável, publique o pacote do jogo e abra sua entrada pelo catálogo. Para verificar uma atualização do pacote, salve uma etapa, marque um item e incremente a versão depois de alterar uma frase. O mesmo executável deve exibir a nova frase com os registros e a edição selecionada.

### Primeira publicação confirmada com A Short Hike

O pacote `1.0.0` e a entrada `a-short-hike` no catálogo foram publicados pelo GitHub Pages. Em 16 de dezembro de 2026, o autor abriu a ficha pelo mesmo debug usado nos pilotos. Assim ficou confirmada a inclusão de um jogo novo por atualização de conteúdo, sem recompilar um executável que já tenha a ficha genérica. [Catálogo publicado](https://kawan-bastos.github.io/casa-da-platina/catalogo.json) · [Pacote publicado](https://kawan-bastos.github.io/casa-da-platina/guias/a-short-hike/1.0.0.json) · [Registro no índice](indice-dos-guias.md#a-short-hike)

A capa vertical do cartão foi corrigida depois por republicação do catálogo. A barra de progresso e o alinhamento dos cartões foram alterações posteriores na interface e receberam novos debugs. O procedimento de atualizar a versão do pacote e confirmar a persistência da etapa e do checklist continua pendente para A Short Hike. [Verificações de versão](verificacoes-de-versao.md#publicação-de-a-short-hike-pela-ficha-genérica--16-de-dezembro-de-2026)
