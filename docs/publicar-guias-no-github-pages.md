# Catálogo oficial no GitHub Pages

O GitHub Pages publica um catálogo e um pacote JSON por jogo a partir do repositório do aplicativo. Silent Hill 2 Remake e Cuphead usam as fichas dos pilotos. A Short Hike foi o primeiro jogo distribuído pela ficha genérica. The Witcher 3 usa sua ficha atual para ler o guia completo. O aplicativo monta o guia a partir dos dados e guarda o progresso no armazenamento local.

[Contrato dos guias oficiais](contrato-dos-guias.md) · [Integração com a Casa da Platina Studio](integracao-com-o-studio.md)

## Primeira publicação

1. Na configuração **Settings → Pages** do repositório, selecione **GitHub Actions** como origem. A configuração precisa de acesso administrativo ou de manutenção. [Configurar a origem do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Quando a alteração chegar à `main`, o fluxo **Publicar catálogo dos guias** reúne o índice e os pacotes no artefato de publicação. O job **publicar** começa após o job **preparar** concluir o upload e usa o nome do artefato gerado naquela tentativa. O fluxo também pode ser iniciado manualmente na `main`, pela aba **Actions**.
3. O aplicativo com o leitor consulta `https://kawan-bastos.github.io/casa-da-platina/catalogo.json`. Os pacotes ficam em `guias/<id>/<versao>.json`, como `guias/cuphead/1.0.0.json`.

## Revisar uma exportação do Studio

1. Confira a fonte `guia-<id>.json` e a entrada exportada. Coloque a fonte em `conteudo/` e incorpore a entrada em `conteudo/catalogo-dos-guias.json`. O mapa, quando exportado, fica em `conteudo/mapa-<id>.json`. Coloque mídias autorizadas em `conteudo/midias/<id>/` e registre as fontes e pendências no índice.
2. Para uma revisão, preserve os IDs da entrada original, das edições e dos registros de progresso. Incremente `versao` se o conteúdo do guia mudou e `mapa.versao` se o mapa mudou. Alterações restritas ao catálogo podem manter essas versões.
3. Na preparação do Pages, o script aplica o [validador de publicação](../src/contrato-dos-guias/publicacao.ts) à ficha genérica, ao catálogo e ao mapa. Em um push para a `main`, compara a revisão com o commit anterior ao push. Para uma publicação manual de conteúdo alterado, informe no campo **referencia** o commit editorial aprovado usado como base. Sem referência, a preparação valida o conjunto atual, sem comparação histórica.

O publicador usa os JSONs de origem para manter os campos adicionais. Além da estrutura aceita pelo leitor, a publicação verifica as regras editoriais de galeria e Steam, o tamanho e os vínculos entre arquivos. A comparação de revisões bloqueia a troca de identidades publicadas e a reutilização do número de versão para conteúdo alterado. O fluxo empacota as versões apontadas pelo catálogo. A retenção de versões antigas no Pages depende de uma decisão de distribuição.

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

## Atualizar o piloto de The Witcher 3

O pacote `1.0.0` inclui **Antes de começar**, os 13 capítulos do jogo base, de **Hearts of Stone** e de **Blood and Wine**, os checklists de Gwent e de receitas, os objetivos por plataforma, as referências de mídia e as fontes. Edite a fonte correspondente e incremente a versão da entrada `the-witcher-3` no [catálogo](../conteudo/catalogo-dos-guias.json) no mesmo commit. O [script de publicação](../scripts/publicar-catalogo-dos-guias.mjs) reúne os arquivos, acrescenta `versao_esquema: 1` e publica em `guias/the-witcher-3/<versao>.json`.

- A [preparação, os capítulos, as mídias e as fontes](../conteudo/guia-the-witcher-3.json) ficam no JSON do guia.
- A [ordem dos capítulos, as metas e os checklists](../conteudo/roteiro-the-witcher-3.json), os [nomes e metadados por plataforma](../conteudo/plataformas-the-witcher-3.json) e a [coleção de Gwent](../conteudo/cartas-de-gwent.json) mantêm suas fontes próprias. As receitas entram no pacote com os textos e IDs dos itens que aparecem no checklist.

A ficha lê o pacote compatível e guarda uma cópia separada do progresso. O guia usa o JSON incluído no aplicativo quando precisa recorrer à cópia local. Preserve a ordem e os IDs dos capítulos e passos e as chaves das conquistas e dos checklists ao revisar o pacote. O leitor confere esses vínculos antes de aceitar a versão. Os pontos, o terreno e o progresso do mapa continuam no aplicativo, assim como a integração que lê os desbloqueios Steam.

Depois de publicar a `1.0.0`, abra o guia num executável que inclua o leitor do Witcher. Confira os avisos, as duas expansões, as listas por plataforma e os vínculos entre os passos e o mapa. Salve uma etapa, marque um item e confirme que os dois permanecem após uma revisão pelo Pages. Confira também a abertura sem conexão. [Registro do piloto](indice-dos-guias.md#the-witcher-3-wild-hunt)

### Publicar uma revisão do mapa de The Witcher 3

O pacote inicial do mapa completo é `2.0.0`. O [script de publicação](../scripts/publicar-catalogo-dos-guias.mjs) reúne as cinco regiões do Witcher e aplica as [descrições de Pomar Branco](../conteudo/descricoes-mapa-the-witcher-3.json). Ao revisar pontos, categorias, textos ou vínculos, edite a fonte correspondente e incremente `mapa.versao` na entrada `the-witcher-3` do [catálogo](../conteudo/catalogo-dos-guias.json). O guia tem uma versão própria. O pacote sai em `mapas/the-witcher-3/<versao>.json` com `versao_esquema: 2`.

Preserve os IDs de região e ponto para manter os vínculos e as marcações. O app mantém a cópia incluída para uso quando precisa recorrer ao conteúdo local. O terreno em tiles e os ícones do Witcher usam as referências atuais. [Escopo e conferência](mapa-de-pomar-branco.md#piloto-de-descrições-pelo-github-pages)

### Adicionar um mapa à ficha genérica

Acrescente `"mapa": { "formato": 2, "versao": "1.0.0" }` à entrada do jogo no catálogo e crie `conteudo/mapa-<id>.json`. O app abre a aba **Mapa interativo** e usa a mesma versão do pacote para os links do guia. Os arquivos raster podem ficar em `conteudo/midias/<id>/` ou em uma origem de mídias oficiais já suportada pelo aplicativo.

```json
{
  "mapa": {
    "identificador": "ilha",
    "titulo": "Mapa da ilha",
    "credito": "Arte e dados de exemplo",
    "camadas": [{ "identificador": "coletas", "titulo": "Coletas" }],
    "regioes": [{
      "identificador": "enseada",
      "titulo": "Enseada",
      "imagem": "https://kawan-bastos.github.io/casa-da-platina/midias/exemplo/enseada.webp",
      "largura": 1024,
      "altura": 768,
      "marcadores": [{
        "identificador": "diario-na-ponte",
        "titulo": "Diário na ponte",
        "texto": "Procure o diário no começo da ponte.",
        "camada": "coletas",
        "x": 212,
        "y": 310,
        "capitulo": "primeiros-passos",
        "passo": "procure-o-diario",
        "conquistas": [],
        "itens": ["recolher-diario"],
        "spoiler": null
      }]
    }]
  }
}
```

As coordenadas têm origem no canto superior esquerdo da imagem. O campo opcional `icone` aceita um endereço de mídia oficial na camada ou no ponto. Os campos `capitulo`, `conquistas` e `itens` usam IDs do guia publicado e habilitam links de ida e volta. Com `capitulo` e `passo`, a relação também aparece dentro do passo e o retorno abre o ponto exato do roteiro. Com um capítulo principal, `passosRelacionados` aceita uma lista adicional de pares `{ "capitulo": "...", "passo": "..." }`. O mesmo marcador passa a aparecer nesses passos e seus links ficam no cartão do ponto. Use um ID único para cada ponto no jogo e mantenha-o nas revisões. A marcação de ponto fica separada das conquistas e do checklist, por jogo e edição.

Elden Ring inclui os dados e os símbolos nos fontes do aplicativo. As cartas usam `imagem` vazia e `terreno`, com as fontes `terras-intermedias`, `subterraneo`, `capital-em-cinzas` e `reino-das-sombras`, limites e faixa de zoom. Com `visaoGeral: true`, o terreno preenche a altura do painel ao abrir. `enquadramento` define um retângulo contido em `limites` e faz a visão inicial caber na janela, com um passo de afastamento adicional. O campo `zoomDeAparicao` deixa pontos mais densos visíveis ao aproximar a câmera. `destinosNoMapa` recebe IDs de outros marcadores do mesmo pacote e abre a carta correspondente. Os blocos são carregados dos caminhos de origem cadastrados no Tauri. O pacote de mapa com seus metadados deve caber no limite de 4 MiB usado na leitura pelo aplicativo. [Atlas de Elden Ring](atlas-de-elden-ring.md) · [Formato do mapa](../src/mapa-online.ts)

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
    "imagem": "https://kawan-bastos.github.io/casa-da-platina/midias/exemplo-de-ficha/capa.webp",
    "arte": "https://kawan-bastos.github.io/casa-da-platina/midias/exemplo-de-ficha/panorama.webp",
    "colecao": "descobrir"
  }
}
```

- **Catálogo.** A ficha aparece em **Guias de Platina** e em **Catálogo de Jogos → Todos os jogos**. `colecao` seleciona uma coleção editorial entre `novos`, `atualizados`, `remakes` e `descobrir`. O filtro lê as famílias de `plataformas`. `ficha.plataformasDeBusca` pode acrescentar as edições específicas ao filtro de **Guias de Platina**. `destaque: true` inclui o jogo no carrossel e em **Guias em destaque** no Início.
- **Pacote.** A preparação, os capítulos, os passos, as conquistas e os checklists são dados. O campo opcional `expansao` vincula capítulos e conquistas a uma expansão. Uma conquista ou lista com `edicoes` aparece apenas nas edições listadas. Cada edição traz seu próprio identificador e pode apontar para o troféu de platina.
- **Vínculos de passos.** Cadastre `id` no passo e use `passos` na conquista para referenciar os IDs de seu próprio capítulo. O primeiro vínculo é o destino de **Ver no roteiro**. Cadastre `itens` no passo para abrir diretamente as entradas correspondentes do checklist. Preserve os IDs nas atualizações. `grau` e `gamerscore` na conquista aparecem no Jogo base conforme a plataforma. [Exemplo de Elden Ring](../conteudo/guia-elden-ring.json)
- **Antes de começar.** Use `ficha.preparacao.aviso` para o aviso de spoilers. Em `blocos`, cada objeto tem `titulo` e `paragrafos`. Os blocos aparecem em **Decisões antes de jogar** por padrão. Use `"grupo": "acompanhamento"` para enviar orientações ao painel recolhido **Como acompanhar no app**. Em `plano`, use objetos com `titulo` e `paragrafos`, na ordem sugerida para jogar. Pacotes anteriores continuam aceitos. Sem `plano`, o aplicativo apresenta os primeiros capítulos cadastrados ou a ordem incluída para A Short Hike. [Exemplo de A Short Hike](../conteudo/guia-a-short-hike.json) · [Padrão da preparação](interface-dos-guias.md#antes-de-começar)
- **Galeria.** Em `ficha.capturas` do pacote, inclua sete objetos com `imagem` (URL HTTPS de uma origem aceita pelo aplicativo) e `descricao` (descrição da cena). O script recusa galerias com menos de quatro imagens, itens repetidos e listas de quatro a seis sem uma justificativa em `ficha.justificativaDasCapturas`. A justificativa documenta a limitação editorial. O leitor do aplicativo continua aceitando os pacotes antigos já publicados. [Padrão editorial das capturas](padrao-dos-guias.md#imagens-e-vídeos) · [Galeria de A Short Hike](../conteudo/guia-a-short-hike.json)
- **Fontes e validação.** Em `ficha.fontes`, cada item usa `titulo` e `endereco` HTTPS. Use `grupo` com `conquistas`, `roteiro` ou `jogo`, e `provedor` para identificar a origem. `ficha.validacao` aceita `fontes` e `jogo` com o registro de cada conferência. `ficha.creditosDeMidia` é uma lista de atribuições. Os novos campos são opcionais em pacotes antigos. [Padrão da aba](interface-dos-guias.md#fontes-e-validação)
- **Progresso.** Mantenha fixos o ID do jogo e os IDs das edições, etapas, conquistas, listas e itens. O cache do pacote e o progresso local usam armazenamentos separados. Edições Steam com conquistas precisam do [cadastro de rastreamento](#cadastrar-o-rastreamento-local-da-steam).

O exemplo fica fora do catálogo publicado. Ao usá-lo como modelo, preencha a galeria com capturas reais do jogo. Depois que a ficha genérica estiver no executável, publique o pacote do jogo e abra sua entrada pelo catálogo. Para verificar uma atualização do pacote, salve uma etapa, marque um item e incremente a versão depois de alterar uma frase. O mesmo executável deve exibir a nova frase com os registros e a edição selecionada.

Se o guia também tiver uma cópia cadastrada em [fichas oficiais incluídas](../src/fichas-oficiais-incluidas.ts), o aplicativo pode abrir sua ficha antes da publicação. Elden Ring usa esse caminho para a prévia com o catálogo e o pacote da própria revisão. O Pages distribui atualizações sobre os mesmos identificadores quando elas forem publicadas. [Prévia de Elden Ring](guia-de-elden-ring.md#integração-e-prévia)

### Cadastrar o rastreamento local da Steam

Em `ficha.edicoes`, cadastre `steam.appId` e `steam.conquistas` em cada edição Steam com conquistas. Exemplo abreviado de A Short Hike com um vínculo. [Pacote com os 12 vínculos](../conteudo/guia-a-short-hike.json)

```json
{
  "id": "steam-pc",
  "plataforma": "steam",
  "rotulo": "Steam · PC",
  "steam": {
    "appId": 1055540,
    "conquistas": {
      "feather-finder": "TenFeathers"
    }
  }
}
```

- Use o AppID numérico da edição Steam. Em `steam.conquistas`, use os IDs de `ficha.conquistas` como chaves e os identificadores oficiais usados pelo cliente Steam como valores, com maiúsculas e minúsculas preservadas.
- Inclua todos os objetivos aplicáveis à edição, também os das expansões. Conquistas sem `edicoes` se aplicam a todas as edições. Cada identificador Steam precisa ser único dentro da edição.
- O script de publicação exige o cadastro completo para edições Steam com conquistas. Omita `steam` nas edições sem conquistas Steam e nas demais plataformas. Pacotes antigos sem o campo ainda abrem no aplicativo.
- Cadastre os vínculos no pacote e incremente sua versão no catálogo. Um executável que já suporta o cadastro recebe novos guias e vínculos pelas atualizações de conteúdo.

No aplicativo, selecione a edição Steam e use **Iniciar platina** para ativar a leitura do cache da conta. [Progresso e comportamento do rastreamento](progresso-da-platina-e-retomada.md#steam-na-ficha-genérica)

### Publicar a capa e a arte panorâmica

Na entrada de cada jogo em `conteudo/catalogo-dos-guias.json`, indique dois arquivos distintos.

| Campo | Imagem | Onde aparece |
| --- | --- | --- |
| `ficha.imagem` | Capa vertical, como `library_600x900.jpg` | Ao lado do texto do carrossel, em **Guias em destaque**, em **Meu progresso** e nos espaços de capa da ficha |
| `ficha.arte` | Arte panorâmica, como `library_hero.jpg` | Fundo do carrossel e da ficha, cartões largos de **Guias de Platina** e **Catálogo de Jogos** |

Entradas antigas com apenas `ficha.imagem` continuam válidas. As áreas largas usam o fundo padrão ou o ícone da interface enquanto `ficha.arte` estiver ausente. Dentro da ficha, cada campo do catálogo tem prioridade sobre seu equivalente no pacote. Se o campo estiver ausente ou tiver uma URL inválida, a capa pode recorrer à `ficha.capa` do pacote, e o panorama à `ficha.arte` do pacote.

Executáveis anteriores ao suporte a `ficha.arte` precisam de uma atualização do app para exibir o panorama do catálogo. Executáveis que já leem os dois campos nos cartões e no carrossel também precisam desta revisão para dar prioridade às imagens do catálogo dentro da ficha e eliminar o uso da capa como fundo de reserva.

Com esse leitor instalado, altere apenas a URL do campo desejado e publique o catálogo pelo GitHub Pages. O app aplica a alteração na próxima consulta da tela, inclusive ao reabrir o aplicativo. Uma troca só de imagem dispensa nova versão do pacote e novo setup. Ao substituir um arquivo no Pages, use um novo nome no endereço publicado para que o cache da imagem anterior possa expirar independentemente.

Use endereços HTTPS de origens permitidas, como a Steam e o Exophase, ou publique arquivos raster autorizados em `conteudo/midias/<id>/`. O Pages serve essa pasta em `/casa-da-platina/midias/<id>/`. Galeria, ícones e imagens do roteiro também usam endereços HTTPS. Para vídeos, indique o ID do YouTube e o intervalo em segundos.

### Primeira publicação confirmada com A Short Hike

O pacote `1.0.0` e a entrada `a-short-hike` no catálogo foram publicados pelo GitHub Pages. Em 16 de dezembro de 2026, o autor abriu a ficha pelo mesmo debug usado nos pilotos. Assim ficou confirmada a inclusão de um jogo novo por atualização de conteúdo, sem recompilar um executável que já tenha a ficha genérica. [Catálogo publicado](https://kawan-bastos.github.io/casa-da-platina/catalogo.json) · [Pacote publicado](https://kawan-bastos.github.io/casa-da-platina/guias/a-short-hike/1.0.0.json) · [Registro no índice](indice-dos-guias.md#a-short-hike)

A capa vertical do cartão foi corrigida depois por republicação do catálogo. A barra de progresso e o alinhamento dos cartões foram alterações posteriores na interface e receberam novos debugs. O procedimento de atualizar a versão do pacote e confirmar a persistência da etapa e do checklist continua pendente para A Short Hike. [Verificações de versão](verificacoes-de-versao.md#publicação-de-a-short-hike-pela-ficha-genérica--16-de-dezembro-de-2026)
