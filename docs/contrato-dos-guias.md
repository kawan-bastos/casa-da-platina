# Contrato dos guias oficiais

A Casa da Platina mantém o contrato da ficha oficial genérica. O editor e o publicador usam as mesmas regras de estrutura e referências que o leitor da ficha. O contrato é determinístico e pode ser usado offline. O aplicativo continua responsável pelas jornadas e pelo progresso.

## Arquivos e versões

| Artefato | Fonte e versão |
| --- | --- |
| Entrada editorial | Um objeto em `conteudo/catalogo-dos-guias.json`, dentro de `guias`. O catálogo tem `versao_esquema: 1`. A entrada da ficha genérica tem `ficha.formato: 1` e anuncia a revisão do guia em `versao`. |
| Guia | `conteudo/guia-<id>.json`, com o objeto `ficha`. O publicador acrescenta `versao_esquema: 2`, `id` e `versao` ao pacote em `guias/<id>/<versao>.json`. |
| Mapa opcional | `conteudo/mapa-<id>.json`, com o objeto `mapa`. A entrada anuncia `mapa.formato: 2` e `mapa.versao`. O pacote em `mapas/<id>/<versao>.json` usa `versao_esquema: 2` e a revisão do mapa. |
| Código do contrato | A revisão Git que contém [os módulos do contrato](../src/contrato-dos-guias/) identifica a cópia consumida pelo Studio. O Studio registra o commit de origem com a cópia e controla a versão de seu próprio projeto de edição. |

O catálogo é a autoridade para ID e versão dos pacotes distribuídos. Uma fonte importada do Pages pode trazer o envelope. Quando presentes, seu `id` precisa coincidir com a entrada e `versao_esquema` precisa ser `2`. Na distribuição, a revisão vem do catálogo. Use UTF-8. O limite do download é 1 MiB para guia e 4 MiB para mapa ou catálogo, medidos em bytes no JSON entregue.

Os identificadores oficiais têm até 100 caracteres, com segmentos de letras ASCII minúsculas ou dígitos separados por hífen. As versões têm três componentes numéricos de até seis dígitos, sem zeros à esquerda. Incremente a revisão do guia ou do mapa quando mudar o conteúdo correspondente. Alterações apenas de metadados do catálogo, como capa ou destaque, dispensam uma nova revisão do guia.

### Referência de compatibilidade

A análise inicial toma a tag `v0.15.1` como referência de código. A [aceitação](aceitacao-integracao-studio.md) conferiu os pacotes gerados, o leitor e a atualização no debug da integração. O número de esquema identifica a família do formato. O suporte a um campo ou recurso também depende do código do executável.

| Recurso | Referência de compatibilidade |
| --- | --- |
| Ficha genérica com roteiro, galeria, plataformas, conquistas e checklist | A Short Hike e Elden Ring. |
| Vínculo Steam por edição | A Short Hike com AppID `1055540` e Elden Ring com AppID `1245620`. |
| Passos com ID, mapa formato 2 e cartografia em blocos | Elden Ring. O histórico registra que o mapa em blocos exigiu um leitor atualizado em relação à `0.15.0`. |
| Conteúdo antigo | A Short Hike sem IDs de passos é um caso válido de leitura. O aplicativo tem adaptação para versões anteriores ao cadastro Steam. |

Mudanças aditivas podem manter o esquema quando a leitura anterior continua compatível. Antes de publicar um recurso que dependa de código novo, registre o alvo de versão do app e verifique o pacote no executável correspondente. Uma mudança incompatível exige proposta de formato novo, leitores em paralelo e decisão sobre a retenção e seleção de pacotes anteriores. Hoje, o índice oficial anuncia uma versão de cada guia e mapa.

[Histórico do mapa de Elden Ring](verificacoes-de-versao.md) · [Guia de publicação](publicar-guias-no-github-pages.md)

## Entrada do catálogo

O [tipo da entrada](../src/contrato-dos-guias/catalogo.ts) descreve o catálogo. Preencha `id`, `versao`, `titulo`, a lista de `plataformas`, `estimativas.dificuldade`, `estimativas.tempo` e `semPerdiveis`. As estimativas têm `minimo` positivo e `maximo` opcional, igual ou maior que o mínimo. Os tetos são 10 para dificuldade e 10.000 horas para tempo.

Na publicação, liste uma vez cada família de plataforma das edições cadastradas na ficha. Use os nomes **Steam**, **Xbox** e **PlayStation**. Cadastre os nomes das edições específicas em `plataformasDeBusca`.

Em `ficha` da entrada, preencha `formato: 1` e `resumo`. `imagem` aponta para a capa vertical e `arte` para o panorama. Ambas têm prioridade na ficha sobre `ficha.capa` e `ficha.arte` do guia, respectivamente. `colecao` aceita `remakes`, `novos`, `atualizados` ou `descobrir`. Use `destaque: true` para entrar na seleção do Início. `plataformasDeBusca` complementa o filtro com edições específicas. `fonteDaDificuldade` recebe `nome` e `url` HTTPS.

## Conteúdo da ficha

O [tipo DadosDaFichaOficial](../src/contrato-dos-guias/ficha.ts) define os campos. Campos opcionais são omitidos, salvo quando o próprio formato aceita `null`.

| Objeto | Campos e vínculos |
| --- | --- |
| `ficha` | `descricao`, `preparacao` e as listas `edicoes`, `expansoes`, `capitulos`, `conquistas` e `listas`. Edições e capítulos exigem pelo menos uma entrada. |
| Visão geral | `capa`, `arte`, `capturas` com imagem e descrição, `informacoes` com título e texto, `sobrePlatina` e `atualizacoes`. Cada atualização tem data no formato `AAAA-MM-DD`, título, endereço e resumo opcional. Requisitos de sistema ficam no cadastro do aplicativo por AppID. |
| Preparação | `aviso` e `blocos` de `titulo` e `paragrafos`. Um bloco com `grupo: 'acompanhamento'` vai ao painel correspondente. `plano` recebe a ordem recomendada, com os mesmos campos de título e parágrafos. |
| Edição | `id`, `rotulo` e `plataforma` igual a `steam`, `xbox` ou `playstation`. `platina` referencia uma conquista do jogo base aplicável à edição. `steam`, quando presente, exige AppID de 1 a 4.294.967.295 e as chaves oficiais de todas as conquistas da edição, incluindo expansões. |
| Expansão | `id` e `titulo`. IDs e títulos de expansão são únicos dentro da ficha. |
| Capítulo | `id`, `titulo`, `local` e `passos` em ordem. Pode ter `aviso`, `expansao` e referências em `listas`. |
| Passo | `titulo`, `onde`, `instrucoes` com pelo menos uma entrada e `conferir`. Pode ter `id`, `aviso`, `foto`, `video` e referências em `itens`. IDs de passo são únicos no capítulo. Um passo que recebe um vínculo direto precisa de ID. |
| Conquista | `id`, `titulo`, `descricao` e `capitulo`. Pode ter `expansao`, `edicoes`, `listas`, `passos`, `oculta`, `icone`, `gamerscore` inteiro positivo ou `grau` igual a `Bronze`, `Prata`, `Ouro` ou `Platina`. Os passos pertencem ao capítulo da conquista. O primeiro vínculo abre **Ver no roteiro**. |
| Lista e item | A lista tem `id`, `titulo` e pelo menos um item com `id` e `texto`. `edicoes` limita a visibilidade e `colecionaveis: true` leva a lista ao fecho do capítulo quando vinculada. IDs de item são únicos na ficha inteira. |
| Fontes e créditos | `fontes` recebe título, endereço HTTPS e, opcionalmente, `provedor` e `grupo` igual a `conquistas`, `roteiro` ou `jogo`. `validacao` documenta conferências em `fontes` e `jogo`. `creditosDeMidia` lista atribuições em texto. |

Conquistas e listas sem `edicoes` aplicam-se a todas. O roteiro tem capítulos comuns. Links de capítulo e passo para listas de uma edição só aparecem quando a edição correspondente está em uso. Uma conquista deve encontrar sua lista em cada edição em que aparece.

Imagens usam endereços HTTPS aceitos pela [política de mídias](../src/midias-dos-guias-oficiais.ts). Um vídeo informa `video` com o ID de 11 caracteres do YouTube, `titulo`, `canal`, `inicio` em segundos inteiros a partir de zero e, opcionalmente, `fim` maior que o início e `resumo`. O campo `aviso` de capítulo ou passo é textual. O formato genérico usa `oculta` para conquistas e admite desbloqueio automático pela Steam. Usa marcações booleanas no checklist e salva o capítulo atual. Alertas tipados, pré-requisitos de etapa e listas hierárquicas ficam fora desse formato.

## Mapas

O [tipo MapaPublicado](../src/contrato-dos-guias/mapa.ts) descreve o mapa. Use ao menos uma camada e uma região. Cada região tem `largura`, `altura` e `marcadores`, além da URL raster em `imagem`. Coordenadas raster têm origem no canto superior esquerdo. Regiões com terreno em blocos usam `imagem: ""` e uma fonte de cartografia cadastrada no aplicativo. Os campos legados de cartografia de The Witcher 3 pertencem ao leitor específico.

Um ponto tem `identificador`, `titulo`, `texto`, `camada`, `x`, `y`, `conquistas`, `itens` e `spoiler`. Use listas vazias quando não houver vínculos. `spoiler` é `null` ou um objeto com `revelar_na_etapa` e `texto`. `capitulo` e `passo` vincularão o marcador ao roteiro. `passosRelacionados` recebe pares adicionais com capítulo e passo. `destinosNoMapa` aponta a outros pontos do mesmo mapa. Preserve IDs de mapa, camadas, regiões e marcadores ao atualizar.

[Formato de mapa e exemplo raster](publicar-guias-no-github-pages.md#adicionar-um-mapa-à-ficha-genérica) · [Atlas de Elden Ring](atlas-de-elden-ring.md)

## Níveis de validação

| Função | Quando usar |
| --- | --- |
| `lerEntradaDoCatalogo(entrada)` | Ler os campos reconhecidos de uma entrada. Retorna uma projeção normalizada ou `undefined`. Mantenha o objeto original para editar e exportar. |
| `validarFichaOficial(fonte, dadosAnteriores?)` | Verificar campos, IDs únicos, destinos e vínculos Steam fornecidos. Se receber uma ficha anterior, confere se as identidades antigas continuam presentes. Aceita formatos válidos de guias antigos, inclusive sem galeria ou vínculo Steam. |
| `validarMapaOficial(fonte)` | Verificar mapa, camadas, regiões, coordenadas, marcadores e destinos dentro do próprio mapa. |
| `validarPublicacaoDeGuia(entrada, fonte, mapa?)` | Aplicar as mesmas regras estruturais, conferir tamanho e vínculos entre arquivos, barrar colisões de âncoras e conferir as regras editoriais de galeria e Steam. A leitura do aplicativo continua tolerante com pacotes antigos. |
| `conferirRevisaoDeGuia(atual, anterior)` | Conferir identidades e cobertura por edição contra a revisão de referência, incluindo AppID, chaves Steam, platina e identificadores do mapa. O publicador também compara o conteúdo completo e exige incremento de versão quando o pacote muda. |

Os validadores de ficha, mapa e publicação retornam `{ valido: true, dados }` ou `{ valido: false, problema }`. `problema` contém `caminho`, `codigo` e `mensagem`. Cada chamada retorna o primeiro problema e pode ser repetida após a correção. O caminho usa segmentos de campos e índices a partir de zero. `/catalogo` identifica a entrada, `/ficha` o guia e `/mapa` o mapa.

As regras editoriais automatizadas exigem pelo menos quatro capturas distintas e justificativa abaixo de sete. O publicador também exige vínculo Steam para uma edição Steam com conquistas. A revisão humana confirma o conteúdo de cada mídia, a licença de distribuição, os perdíveis e a precisão de instruções, fontes e destinos.

## Identidade, revisões e campos futuros

Preserve as chaves publicadas de jogo, plataforma, edição, capítulo, passo, conquista, lista, item e mapa. Preserve também AppID e a grafia das chaves Steam. Um item continua na lista original e um passo no capítulo original. A mudança de ordem é editorial e pode afetar a retomada ou a revelação de spoilers. Reutilizar o mesmo ID para outro objetivo altera o significado das marcações mesmo quando passa pelo validador. Mudanças desse tipo precisam de avaliação editorial e plano de compatibilidade.

Mantenha os JSONs brutos como origem da edição, inclusive objetos com campos desconhecidos. Faça alterações pontuais nos objetos originais. A ficha validada e o mapa validado preservam seus objetos, mas a leitura de catálogo retorna só os dados reconhecidos para exibição. O publicador serializa os originais e define apenas os campos do envelope. Contratos desconhecidos podem ser abertos como originais preservados, em modo de leitura, até o Studio oferecer edição segura.

O progresso da ficha genérica é indexado por guia e edição. O mapa acrescenta seu próprio prefixo. A leitura Steam distingue AppID e conta. Dados de jogador, preferências e cache ficam fora do formato editorial.

A ficha genérica é o alvo inicial. Pacotes locais e os leitores específicos de The Witcher 3, Cuphead e Silent Hill 2 Remake continuam nos formatos existentes. JSON Schema fica adiado até surgir demanda de outra ferramenta. A abertura temporária de uma ficha oficial local no próprio aplicativo é uma possibilidade futura. Ela usaria arquivos validados, progresso simulado ou em memória, rota isolada e nenhuma gravação no catálogo, nas jornadas, no rastreamento Steam ou no progresso do jogador.

[Identidade e retomada](progresso-da-platina-e-retomada.md) · [Manual para iniciar o Studio](integracao-com-o-studio.md)
