# Hearts of Stone no mapa de Velen e Novigrad

Implementação de 14 de dezembro de 2026. Leia também [Sistema de mapas](sistema-de-mapas.md), [a etapa do jogo base](mapa-de-velen-e-novigrad.md), [padrão editorial](padrao-dos-guias.md) e [padrão de interface](interface-dos-guias.md).

O acesso continua em **The Witcher 3 → Mapa interativo → Velen e Novigrad**. Hearts of Stone amplia esse continente, sem criar outra região, outra aba ou mapa por plataforma. Os dados chegam com o aplicativo e não exigem importação. Terreno e ícones continuam exigindo internet. A composição compacta, capas, Centralizar, tela cheia, categorias arrastáveis, busca com ícones e ausência de seletor de spoilers/plataformas permanecem.

Correção posterior de navegação: [Desempenho dos mapas](desempenho-dos-mapas.md) registra os gargalos encontrados e a atualização incremental com recorte visual. Os 700 pontos, o terreno, os contadores e o progresso não foram alterados. O build da candidata v0.12.0 inclui essa correção, sem testes ou medição de desempenho. A conferência visual ainda está pendente. [Registro do build](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

## Conteúdo desta entrega

Foram acrescentadas **101 posições explícitas de Hearts of Stone** às 599 anteriores, totalizando **700 pontos em Velen e Novigrad**. Pomar Branco continua com 58. Após o pedido de separação, a interface apresenta **Jogo base: N de 599** e **Hearts of Stone: M de 101**, em linhas compactas, sem somar os dois como progresso da platina. Pomar Branco apresenta somente Jogo base: N de 58. Cada contador usa todos os pontos de seu grupo na região, independentemente de filtros, busca ou Ocultar concluídos.

| Tipo da fonte | Posições novas | Categoria da interface |
| --- | --- | --- |
| Locais abandonados | 6 | Locais abandonados |
| Acampamentos dos cavaleiros caídos | 8 | Acampamentos de bandidos |
| Encantador de Runas | 1 | Comércio e serviços |
| Barcos | 2 | Barcos |
| Entradas | 5 | Entradas e cavernas |
| Continuação de Sem rastros | 1 | Missões |
| Tesouros guardados | 4 | Tesouros |
| Shani e Olgierd, jogadores de Gwent | 2 | Gwent |
| Herbalistas | 3 | Comércio e serviços |
| Ninhos | 6 | Ninhos de monstros |
| Pessoa em perigo | 1 | Pessoas em perigo |
| Objetos de missão e carta Vaca | 5 | Colecionáveis e descobertas; Vaca em Gwent |
| Comerciantes | 4 | Comércio e serviços |
| Missões secundárias | 8 | Missões |
| Placas | 14 | Viagem rápida |
| Recipientes de saque | 22 | Tesouros |
| Caças ao tesouro | 9 | Tesouros |
| **Total novo** | **101** | |

Os cartões identificam **Hearts of Stone** e as condições relevantes da missão, interior, subsolo ou mergulho. Buscar `Hearts of Stone` ou `HoS` encontra as adições, respeitando categorias, Ocultar concluídos e **Mostrar Hearts of Stone**. Essas duas opções agora são botões nativos de alternância, com `aria-pressed`, destaque ciano quando ativos e foco visível. Mostrar Hearts of Stone aparece somente em regiões com pontos da expansão e começa ativo; desativá-lo retira os 101 pontos do terreno, dos resultados e do cartão selecionado, sem alterar contadores, conclusões ou terreno. Ocultar concluídos começa inativo e aguarda o progresso carregar para ser habilitado. Ambos funcionam por clique, Enter ou Espaço. O estado dura a sessão, sem nova preferência persistida.

**Todos** alterna as categorias da região: se todas estão ativas, desmarca todas; se alguma está desmarcada, ativa todas. Seu `aria-pressed` e destaque consideram somente as categorias disponíveis na região, não o tamanho global de `camadasOcultas`. As preferências das categorias exclusivas de outras regiões são preservadas. Ao alternar, a seleção do cartão é encerrada e o limite da busca volta à primeira página. O botão não altera busca, Ocultar concluídos ou Mostrar Hearts of Stone. O gesto de arrastar a faixa continua impedindo cliques involuntários. Um novo endereço do guia para um ponto da expansão volta a ativar Mostrar Hearts of Stone para permitir o acesso. Pomar Branco não mostra esse controle. Não há filtro por plataforma.

O filtro Barcos segue o comportamento dos demais. Busca e mapa usam o mesmo `tipo_icone`/URL; a carta Vaca usa o ícone de Gwent. O Encantador de Runas reutiliza o ícone de ferreiro do conjunto existente. `boat.png` tem 30 × 28 pixels, conferidos no cabeçalho do PNG remoto; nenhuma imagem foi salva no projeto.

A seleção usa atributos explícitos do marcador ou da ficha da missão. Não classificar conteúdo como expansão só por estar no nordeste, pelo nível ou pelo nome. `sidequest.en_m` é marcado como mod e foi excluído, mesmo tendo `hos: true`. Blood and Wine também continua fora desta seleção. Nem todo monstro, árvore, evento ou saque não marcado pela fonte é incorporado; não anunciar o mapa como inventário integral de todas as edições.

Os pontos de saque registram recipientes, não missões concluídas. Um ponto de caça ao tesouro pode ser o início ou contato da missão: **Um legado negro** usa a referência do leilão, com texto que explica a desmontagem da estatueta e o percurso posterior; não o apresentar como baú final. Os objetos de Iris não foram convertidos em oito memórias: a fonte não fornece esse conjunto de coordenadas. A placa da propriedade é uma referência de chegada ao passo do guia, sem afirmar que ali ocorre uma memória.

## Fontes e nomes em português

- [Dados da continuação comunitária](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-velen.js) e [catálogo de missões](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/quests.js), revisão fixa `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`.
- [README, autoria e CC BY-NC-SA 4.0](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/README.md): untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores.
- [Tabela original de Hearts of Stone](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-hos_velen.js): investigada, mas suas posições por tipo repetem as da seleção base dessa revisão; ela não fornece as 101 adições. Não atribuir a essa tabela os novos dados.
- [Ofier e seus diagramas](https://guides4gamers.com/witcher-3-wild-hunt/quests/from-ofiers-distant-shores/), [corrida do mercador](https://guides4gamers.com/witcher-3-wild-hunt/quests/races-swift-as-the-western-winds/), [Um legado negro](https://guides4gamers.com/witcher-3-wild-hunt/quests/a-dark-legacy/) e [casamento](https://guides4gamers.com/witcher-3-wild-hunt/quests/dead-mans-party/): consulta editorial, com textos próprios, sem copiar roteiros ou capturas.
- [Carta Olgierd e Shani](https://witcher.fandom.com/wiki/Olgierd_von_Everec_(gwent_card)) e [checklist de cartas](https://gwentcards.github.io/): conferência das recompensas de Gwent. A prioridade de Olgierd antes de Cenas de um casamento vem também dos campos `notBefore`/`before` da posição comunitária.

`conteudo/localizacao-mapa-hearts-of-stone.json` conserva **47 rótulos selecionados**: 44 conferidos por ID en/br e três adaptações editoriais explicitamente sinalizadas. Reutiliza a tabela pareada extraída anteriormente de `content/content0/en.w3strings` e `br.w3strings`, build Steam **26940956**. Inclui as 14 placas, nomes de missões, pré-requisitos e objetos necessários à seleção. Os rótulos dos cavaleiros caídos, de Dulla e do chapéu são diferenciados dos nomes oficiais conferidos; não inventar um ID para eles. Shani usa `1104501`, Vaca `1134845`, Encantador de Runas `1135584` e Abre-te sésamo! `1104514`. Não usar uma fala com interrogação como nome de Shani.

Originais em inglês continuam em `titulo_original`/`termos_busca`. Rótulos genéricos repetidos recebem numeração para distinguir os pontos na busca. Os oito acampamentos seguem a ordem da entrada comunitária, sem reordenar coordenadas para combinar com outro vídeo ou uma rota inventada. As instruções são editoriais; nomes do jogo não recebem a licença CC dos contribuidores. Não foram incluídos diálogos, arquivos de idioma ou ferramentas de terceiros.

## Terreno ampliado: diferença essencial para a próxima continuidade

O terreno antigo de Velen tinha limites `[0, 0]` a `[256, 224]`. A fonte da expansão contém pontos ao norte de 256 e a leste de 224. Apenas acrescentar os marcadores deixaria parte deles fora do terreno e dos limites de deslocamento. A implementação troca **somente a cartografia de Velen e Novigrad** pelo [terreno ampliado publicado por msinger](https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/velen), extraído do REDkit. Pomar Branco e os mapas de pacotes mantêm seus caminhos anteriores.

| Propriedade | Valor atual do continente |
| --- | --- |
| CRS | `CRS.Simple`, plano |
| Posição do marcador | O mesmo par original `[y, x]`; sem transformação ou deslocamento |
| Limites de terreno | `[0, 0]` a `[288, 256]` |
| URL | `.../msinger/witcher3map/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/velen/{z}/{x}/{y}.jpg` |
| Numeração | **XYZ, com y negativo**, sem inversão TMS |
| Níveis nativos | 1 a 5 |
| Ampliação de visualização | Até 6, preservada; Leaflet amplia o último nível nativo |
| Formatos | JPG; seis tiles parciais em PNG, conforme catálogo fixado |

As fontes técnicas são [map.js](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/map.js), [gen_all.sh](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/gen_all.sh) e [gen_tiles.sh](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/gen_tiles.sh). A montagem usa as colunas 6–13 e linhas 5–13 dos mapas de Novigrad do REDkit; os tiles finais usam a origem ao sul. O registro de mapa da fonte acrescenta margem de 32 unidades além da imagem. O aplicativo delimita a imagem real, sem essa margem, para não solicitar tiles inexistentes nem expor espaço vazio adicional. Não executar os scripts de extração de arte para gerar uma cópia no instalador.

Em coordenadas planas, `[y, x]` projeta para `[x × 2^z, -y × 2^z]`. O novo repositório já usa essa linha negativa no nome do arquivo. **Não passar esta cartografia por `CamadaTmsPlana`** e não aplicar `-linhaLeaflet - 1` a ela. Essa classe permanece como compatibilidade com fontes planas TMS; Pomar Branco continua Mercator/TMS. `CartografiaDoMapa.numeracao` distingue os casos. `CamadaComFormatosMistos` usa o catálogo de seis PNGs, com JPG para os demais, sem tentar duas URLs por tile. Coordenadas do catálogo usam o nível nativo, inclusive ao visualizar no zoom 6.

`conteudo/cartografia-velen-expandida.json` guarda limites, níveis, revisão e os seis caminhos PNG: `1/0/-3`, `1/1/-3`, `2/0/-5`, `2/1/-5`, `2/2/-5`, `2/3/-5`. A árvore consultada contém 1.538 tiles; os arquivos de imagem não foram incluídos no repositório. A CSP em `src-tauri/tauri.conf.json` substitui o caminho antigo de Velen por esse caminho exato e revisão, sem liberar todo GitHub. Os ícones continuam na revisão original já permitida.

Os campos históricos `x/y`, largura e altura do JSON são de compatibilidade; a cartografia é desenhada por `coordenada_original` e seus limites. Não recalcular os 599 pontos anteriores para caber no novo terreno nem usar esses pixels históricos como novas coordenadas. O enquadramento, limite de afastamento, Centralizar e redimensionamento continuam no motor compartilhado. O alinhamento visual sobre a nova imagem permanece para conferência pelo usuário, sem alegar ensaio nesta entrega.

## Vínculos ao guia e independência do progresso

| Ponto ou atividade | Destino |
| --- | --- |
| Entrada dos esgotos durante a missão inicial | `hos-inicio`, passo 1 |
| Brunwich, cripta e chapéu do engolidor de fogo | `hos-inicio`, passo 2; checklist do casamento como referência de preparação |
| Carta Vaca | `hos-inicio`, passo 3; item exato da coleção de cartas neutras de Hearts of Stone |
| Colecionador ávido e Um legado negro | `hos-inicio`, passo 4; pintura/estatueta no checklist do leilão |
| Placa da propriedade dos Von Everec | `hos-final`, passo 1; referência de chegada, sem marcar memórias |
| Moinho Superior, diagramas ofieris e seu esconderijo | `hos-final`, passo 3; checklist de Ofier, item de diagramas quando específico |
| Corrida do mercador ofieri | `hos-final`, passo 3; item da sela |
| Oito acampamentos | `hos-final`, passo 4; novo checklist de oito itens, um por acampamento |
| Shani e Olgierd | `hos-final`, novo passo 5; itens exatos das cartas Olgierd von Everec e Sapo |

Os passos anteriores de Hearts of Stone mantêm sua numeração. O passo 4 conserva a limpeza e passa a vincular Rosa selvagem sem espinhos e o checklist dos acampamentos. A orientação de Gwent e Mandou ver foi deslocada para o novo passo 5, com nomes dos dois jogadores e aviso de disponibilidade. A coleção ao fim de `hos-final` apresenta as duas cartas; suas origens em `cartas-de-gwent.json` foram esclarecidas sem mudar chaves de progresso.

`hos-cavaleiros-lista` tem itens `hos-cavaleiros-1` a `hos-cavaleiros-8`. Os IDs dos marcadores têm forma `hos-TIPO-INDICE-POSICAO`, com prefixos em português e índices da revisão fixada. `guia.itens` relaciona ponto e item. Não usar o mesmo ID para checkbox e marcador, nem sincronizar conclusões entre os dois. Os links ficam fora dos rótulos dos checkboxes, reutilizando o complemento compartilhado. Outros pontos sem relação editorial comprovada não receberam links aproximados.

Os 599 IDs anteriores, as coordenadas originais e as chaves `mapa-the-witcher-3-unico-local` / `mapa-the-witcher-3-unico-conta-ID` foram preservados. Não há nova migração. Um ponto é marcado manualmente como `item_de_lista` com seu próprio ID, no mesmo perfil do mapa. Contas diferentes continuam isoladas. Guia, checklist e conquistas conservam suas regras por plataforma/edição. O aplicativo não detecta instalação do DLC, posse das cartas, visitas, saques ou conclusão de acampamentos no jogo. A leitura Steam não marca os 101 pontos.

`ePontoDeHeartsOfStone`, em `src/mapa-do-witcher.ts`, identifica os IDs pelo metadado explícito `expansao: 'Hearts of Stone'` do conjunto incluído. Não classificar por título, categoria, região, coordenada ou posição na lista. `ConteudoDoMapa` separa os grupos para os contadores e controla Mostrar Hearts of Stone. O componente compartilhado `MapasDoJogo` recebe `filtrarMarcador` e `opcoesDaRegiao` opcionais: o primeiro atua no conjunto de resultados usado pelo terreno, busca e detalhe; o segundo encaixa o botão na faixa de opções existente. Sem essas propriedades, outros mapas mantêm o comportamento anterior; mapas não integrados conservam seu checkbox de conclusão. `alternarTodasAsCamadas` recebe os IDs das categorias disponíveis e atualiza o conjunto de ocultas sem descartar categorias externas à região. O filtro combina com a busca e Ocultar concluídos; contadores não são derivados dos resultados filtrados. A composição conserva o terreno ampliado mesmo ao ocultar HoS, sem reconstruir a instância Leaflet ou alterar zoom/coordenadas.

## Arquivos e regeneração editorial

- `scripts/gerar-mapa-hearts-of-stone.mjs`: extrai somente os blocos de dados escolhidos e lê o catálogo de missões em contexto isolado. Não incorpora o motor externo.
- `scripts/conteudo-mapa-hearts-of-stone.mjs`: categorias, prefixos, textos próprios e relações ao guia.
- `conteudo/localizacao-mapa-hearts-of-stone.json`: nomes selecionados e origem dos textos.
- `conteudo/mapa-hearts-of-stone.json`: resultado intermediário com os 101 pontos, fonte e exclusão do mod.
- `scripts/gerar-mapa-velen-novigrad.mjs`: concatena a seleção original, o complemento base e Hearts of Stone em `conteudo/mapa-velen-novigrad.json`, consumido pelo aplicativo.
- `conteudo/cartografia-velen-expandida.json`, `src/cartografia-do-witcher.ts`, `src/mapa-da-regiao.tsx`: terreno, numeração e formato dos tiles.
- `conteudo/roteiro-the-witcher-3.json`, `src/capitulos-do-witcher.ts`, `src/guia-do-witcher.ts`: novo checklist, passo de Gwent e cartas do capítulo.
- `public/licencas/mapa-hearts-of-stone.txt`, cadastrado também em `bundle.resources`: atribuição desta etapa e limites separados da licença dos dados.

Ao alterar esta seleção, gerar primeiro `gerar-mapa-hearts-of-stone.mjs` e depois `gerar-mapa-velen-novigrad.mjs`. O primeiro consulta a revisão fixa ou recebe dois arquivos locais como argumentos, nesta ordem: `files/scripts/mapdata-velen.js` e `files/scripts/quests.js`. O segundo mantém seus três argumentos anteriores: tabela original, `v.json`, `general.json`. Se alterar também o complemento do jogo base, regenerá-lo antes de reunir tudo. O jogador não executa geradores, não instala ferramentas e não precisa ter o jogo instalado para abrir o mapa. Não trocar revisões ou renumerar IDs publicados sem preservar sua identidade.

## Direitos, alcance e pendências

Dados comunitários adaptados mantêm CC BY-NC-SA 4.0 e seus créditos. O aplicativo continua usando seu próprio motor Leaflet, sem incorporar código do motor externo. Nomes, terreno e ícones são da CD PROJEKT RED; a licença comunitária não concede direitos sobre essa arte. As [diretrizes oficiais](https://www.cdprojektred.com/pt-br/fan-content) foram consultadas novamente nesta etapa. A disponibilidade no REDkit ou em um repositório não comprova autorização para distribuir extrações no instalador. O terreno novo usa referências remotas, sem cópia ou espelho; essa solução técnica também não é apresentada como autorização para distribuição pública ou comercial. Preservar a atribuição, o aviso de independência em Fontes e licença e as condições não comerciais registradas.

O [EULA específico do REDkit](https://store.steampowered.com/eula/2684660_eula_1) foi consultado separadamente: concede uso pessoal e não comercial da ferramenta e trata de mods usados como parte de The Witcher 3, sem uso independente. Não foi interpretado como uma licença para incorporar tiles extraídos em outro aplicativo. A permissão específica para essa distribuição continua sem comprovação; consultar imagens remotas não resolve essa condição jurídica. Não anunciar o carregamento como uma autorização de uso concedida pelo titular.

Na entrega inicial de Hearts of Stone não foram executados testes ou compilação. Depois, por pedido explícito, a interface e o executável debug foram compilados com sucesso, sem testes ou abertura do aplicativo; Tauri terminou em `dev [unoptimized + debuginfo]`, em 14,36 s. Esse debug contém os 700 pontos e o contador combinado anterior.

Depois, a separação dos contadores e o filtro de expansão também receberam debug solicitado: Vite concluiu e Tauri terminou em `dev [unoptimized + debuginfo]`, em 8,91 s, sem testes ou abertura da janela. O executável existente contém esses ajustes ainda na apresentação com checkboxes.

**Na revisão dos botões de alternância e do novo comportamento de Todos não foram executados testes, TypeScript, build Vite, Cargo, compilação, instalador ou abertura do aplicativo.** A candidata v0.12.0 compilou posteriormente essa apresentação, sem executar testes ou conferir a janela. Nenhum push ou publicação foi feito. O registro atual está em [Verificações de versão](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

Para a futura conferência do usuário, depois de uma compilação debug solicitada: abrir a região e conferir os dois contadores, com denominadores 599/101; desativar Mostrar Hearts of Stone e conferir que Vaca, os jogadores e os acampamentos da expansão saem da busca e do terreno sem mudar os contadores; ativar novamente para exibi-los. Combinar com categorias e Ocultar concluídos, conferir o estado vazio e abrir um link de HoS do guia após ocultar a expansão. Pomar Branco deve conservar 58 pontos e não mostrar o botão de HoS. Comparar os ícones da busca e do terreno; conferir alinhamento em diferentes níveis e nas bordas norte/leste; usar tela cheia; marcar um ponto de cada grupo, conferir que somente seu contador muda, recarregar e desfazer as marcações usadas no ensaio. Checklist e conquistas devem permanecer independentes. Repetir em outro perfil somente se desejar conferir o isolamento. Esses passos são para o usuário; não autorizam testes ou recompilação por iniciativa do próximo chat.

Ficam pendentes a conferência visual e por teclado, a campanha presencial, a disponibilidade por versão e os caminhos de interiores/Mundo Pintado/Gaunter. A seleção não posiciona todas as missões principais ou memórias em locais aproximados. As capas e as demais telas do aplicativo não foram redesenhadas.

Commits locais da implementação: `4c2ef9d` amplia a cartografia e registra os materiais; `0694b76` inclui os 101 pontos, geradores, nomes e vínculos ao guia. Não representam uma compilação ou validação visual. A atualização dos documentos é registrada separadamente.

O ajuste posterior `7d8928c` separa os contadores e acrescenta Mostrar Hearts of Stone, sem mudar dados, terreno ou persistência. Recebeu depois a compilação debug solicitada, sem testes. Para a próxima conferência do usuário, incluir os botões por teclado e três estados de Todos (todas ativas → nenhuma; nenhuma → todas; seleção parcial → todas), nas duas regiões, com o filtro de expansão ativo e inativo. Não executar esse roteiro por iniciativa própria.

O commit `2cd0e98` transforma as duas opções em botões e implementa a alternância de Todos. Na revisão original essa alteração não foi compilada nem testada; a compilação da candidata v0.12.0 veio depois e não substitui a conferência do usuário.
