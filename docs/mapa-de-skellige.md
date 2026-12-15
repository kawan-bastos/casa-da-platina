# Mapa de Skellige

Montagem inicial de 15 de dezembro de 2026. **Estado atual: 721 posições**, com [ampliação, descrições, estoques e vínculos documentados separadamente](ampliacao-do-mapa-de-skellige.md). A montagem inicial de 717 e, depois, a ampliação para 721 receberam debug solicitado, sem testes. Kaer Morhen inicial também recebeu debug sem testes; a etapa atual sem compilação é a [revisão das receitas de Kaer Morhen](receitas-do-lobo-em-kaer-morhen.md). As contagens e relações iniciais abaixo são históricas onde a ampliação indicar substituição. Antes de continuar, leia [Sistema de mapas](sistema-de-mapas.md) e [Desempenho dos mapas](desempenho-dos-mapas.md). O acesso previsto é **The Witcher 3 → Mapa interativo → Skellige**, terceira região do seletor existente. Não criar outro jogo, página lateral, mapa por plataforma ou importação manual.

## Conteúdo incluído

O conjunto inicial contém **717 posições**, com nomes e descrições em português, coordenadas publicadas e conclusão manual individual. O contador atual é **Jogo base: N de 721**, após o acréscimo do baú pessoal e de três posições complementares. A tabela abaixo discrimina as 717 posições iniciais. Ele conta locais, não conquistas ou requisitos da platina; não é necessário concluir todos esses recipientes para platinar. Há pontos de DLCs gratuitos do jogo base, como contratos e equipamentos, sem conteúdo de Hearts of Stone ou Blood and Wine. O botão Mostrar Hearts of Stone não aparece em Skellige.

| Conteúdo | Posições |
| --- | ---: |
| Locais de Poder | 9 |
| Ninhos de monstros | 5 |
| Placas de viagem rápida | 55 |
| Portos e barcos | 18 + 31 |
| Contratos | 11, referentes a nove atividades |
| Missões secundárias | 50, referentes a 41 entradas |
| Adversários comuns e de missão em Gwent | 30 + 5 |
| Diagramas de escolas de bruxo | 25 |
| Caças ao tesouro e recipientes de saque | 18 + 208 |
| Esconderijos de contrabandistas e despojos de guerra | 59 + 8 |
| Tesouros guardados e escondidos | 22 + 12 |
| Comércio e serviços, incluindo bancadas e pedras de amolar | 70 |
| Entradas de cavernas e passagens | 33 |
| Locais abandonados, acampamentos, tocas e pessoas em perigo | 5 + 6 + 6 + 2 |
| Quadros de avisos | 8 |
| Encontros e descobertas | 9 + 12 |

Uma atividade pode ter mais de uma posição de início publicada pela fonte. Os contadores são de **posições**, sem deduplicar silenciosamente seus IDs ou afirmar que cada ponto é uma missão diferente. Um recipiente com quatro diagramas continua sendo um ponto, e o texto informa quais receitas conferir.

O gerador exclui **32 entradas** marcadas pela fonte como inexistentes, desativadas ou inadequadas à seleção. Inclui a exclusão dos barbantes de Octo desativados, de uma caça inexistente, de entradas/acampamentos não presentes no jogo, de um tesouro que a descrição diz exigir mods e de um comerciante cujo menu não funciona. Os campos `mod`, `hos` e `baw` também são excluídos, tanto no marcador quanto na ficha de missão. Os índices originais continuam nos IDs, inclusive quando há lacunas por exclusão.

Não foram importados os blocos de plantas, colmeias, tocos, áreas de surgimento de monstros ou imagens de interiores. O baú pessoal, antes fora da seleção, foi acrescentado como ponto no mapa externo na ampliação. Não há promessa de cobertura integral de todos os objetos e missões da edição atual. Um passageiro misterioso foi recuperado de outra revisão comunitária com conversão documentada. A fonte plana não fornece um bloco de posições de missões principais nesta seleção; a placa do Porto de Kaer Trolde é uma referência de chegada ao primeiro passo do guia, não um marcador inventado de Yennefer ou de conclusão de Sem Nome.

## Fontes e escolha da cartografia

Foram investigados os dois projetos originais solicitados:

- [Dados originais de Skellige](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-skellige.js), revisão `437241a978a13a1ca9114301d9ef887fadf4f260`.
- [Tiles originais de Skellige](https://github.com/witcher3map/witcher3map-maps/tree/df7fa74609df7587afc324e569d2574cf5b4f1ec/skellige), revisão `df7fa74609df7587afc324e569d2574cf5b4f1ec`.

O original usa latitude/longitude Mercator com limites `[-85.05, -180]..[79.30, 135]`. A versão escolhida para esta entrega é a continuação já usada no continente, que publica mais tipos de atividades e coordenadas planas revistas, acompanhadas do terreno correspondente:

- [Marcadores](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-skellige.js), [catálogo de missões](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/quests.js) e [terreno](https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/skellige).
- [Rótulos ingleses de Skellige](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/locales/en/s.js) e [rótulos gerais](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/locales/en/general.js).
- [Registro/montagem do motor comunitário](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/map.js), [montagem das imagens](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/gen_all.sh) e [numeração dos tiles](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/gen_tiles.sh). Não executar extração de arte.

Não combinar coordenadas novas com os tiles Mercator antigos nem transformar posições para aproximar uma imagem. O motor da comunidade foi consultado como referência; não foi copiado para a aplicação.

| Configuração | Valor |
| --- | --- |
| CRS | `CRS.Simple` |
| Coordenada do marcador | Mesmo `[y, x]` de `coords`, preservado em `coordenada_original` |
| Limites reais | `[0, 0]..[256, 256]` |
| Origem remota | `https://raw.githubusercontent.com/msinger/witcher3map/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/skellige/{z}/{x}/{y}.jpg` |
| Numeração | XYZ, com nomes de arquivo de y negativo; sem TMS |
| Níveis nativos | 2–6 |
| Máximo de visualização | 6, mantendo o limite atual da aplicação |
| Formatos | JPG; a árvore consultada tem 5.456 tiles e nenhum PNG em Skellige |

O terreno foi montado pela fonte com as colunas 0–15 e linhas 0–15 do mapa de Skellige do REDkit, nível 4. A árvore foi consultada como metadado, sem baixar os arquivos de imagem. No plano, a projeção para pixels é `[x × 2^z, -y × 2^z]`. Não usar `CamadaTmsPlana` nem a inversão `-linhaLeaflet - 1` neste conjunto.

Os campos históricos `x/y` do JSON são pixels de compatibilidade em 16.384 × 16.384, com y para baixo; o Leaflet usa o par original. `cartografiaDeSkellige` em `src/cartografia-do-witcher.ts` declara limites, projeção e mapas de coordenadas/ícones. A CSP permite somente o novo caminho e revisão de Skellige, além dos anteriores. Não liberar GitHub inteiro.

## Textos, ícones e comportamento

`conteudo/localizacao-mapa-skellige.json` contém **161 rótulos selecionados por ID en/br**, após a inclusão de Um passageiro misterioso na ampliação, e **20 editoriais sinalizados**. Reutiliza a tabela de nomes preparada anteriormente a partir de `content/content0/en.w3strings` e `br.w3strings`, build Steam `26940956`. Não foi reaberto ou modificado o jogo. A seleção conserva original inglês e ID; rótulos sem correspondência, como nomes comunitários de encontros/tavernas, são editoriais. Os títulos de diagramas combinam peça, escola e grau editorialmente, sem inventar um ID oficial para a frase inteira.

Exemplos de nomes selecionados: Guelrúbida, Jardim de Freya, Porto de Kaer Trolde, Presa de Yngvar e as missões localizadas. A antiga referência `Hov` continua na busca; o título usa `Hovel`, ID `1083088`, correspondente ao nome de local. Os nomes de NPCs e sinais usam IDs selecionados para evitar falas, pontuação final de diálogo ou títulos inteiros em maiúsculas.

Os marcadores usam os ícones reais do conjunto já referenciado em Pomar Branco/Velen, revisão original fixa. `armorer`/`armorerstable` são adaptados a `armourer`/`armourerstable`; Gwent de missão reutiliza Gwent, diagramas usam o ícone de descoberta, encontros usam missão e recipientes/caças usam tesouro. Isso é uma adaptação de categorias com arte existente, sem ícones desenhados ou coordenadas artificiais. Busca e detalhe recebem a mesma URL por ID utilizada no terreno.

As descrições explicam a ação e as condições sem copiar os textos narrativos da fonte. Campos de acesso antes/depois/durante missões, subsolo, mergulho, resgate e retorno de comerciantes são preservados como avisos. Vendedores itinerantes têm uma posição de referência, não presença fixa. Locais de Poder continuam com texto direto, sem Orientação e cuidados. O de Quen em Kaer Trolde destaca a necessidade da investigação com Cerys; o de Igni na cripta destaca A Pedra Solar.

A interface, capas, Centralizar, tela cheia, zoom, categorias arrastáveis, Todos e Ocultar concluídos são os componentes existentes. Sem plataforma ou spoiler no mapa. A busca e os contadores continuam completos; nenhum limite visual retira pontos deles. Contas identificadas usam a mesma chave `mapa-the-witcher-3-unico-conta-ID`, e o perfil local mantém `mapa-the-witcher-3-unico-local`. Novos IDs começam com `skellige-`, seguidos do tipo adaptado e dos índices de entrada/posição da revisão. Nenhum ID anterior ou chave foi renomeado e não há migração nova.

## Vínculos verificados ao guia

`src/mapa-do-witcher.ts` reúne os pontos com metadados de relação de Velen e Skellige, sem mudar os marcadores antigos. Os auxiliares por passo, lista e item agora consultam as duas regiões. Os componentes já existentes oferecem retorno do guia/checklist ao mapa e do cartão ao alvo exato, fora dos rótulos de checkbox.

| Ponto | Alvo |
| --- | --- |
| Placa do Porto de Kaer Trolde | `skellige`, passo 1, como referência de chegada |
| Possessão, O Senhor de Undvik, A aposta do Rei, Coroação, Octo/pregos e Quen da passagem | `skellige`, passo 2; lista geral de aliados somente nas missões da sucessão |
| Gwent comum, tavernas com cartas, Gremist e seu pré-requisito | `skellige`, passo 3; lista de regiões |
| Arminho, Gremist, Crach, Sjusta e Lugos | Passo 3, item de região e carta individual conferida |
| Terapia de choque | Passo 3, itens `gwent-terapia`, `gwent-shock-therapy` e carta Iorveth |
| Início de Gwent: à la Skellige | Passo 3, região e Emhyr como recompensa de toda a sequência |
| No coração da floresta | `skellige`, passo 4; aviso de salvar e seguir Sven para a conquista |
| Cinco ninhos, corridas e cadeias de lutas | `skellige`, passo 5; item exato nas quatro corridas, lista geral nas lutas regionais e item do campeão dos campeões |
| Demais contratos | `limpeza-base`, passo 2; seis itens já existentes quando a identidade é exata, sem inventar item para os outros contratos |
| Diagramas | `limpeza-base`, passo 3 |

As cartas são: Leshen de Arminho, Elfo misterioso de Gremist, Draug de Crach, Yaevinn de Sjusta e Vampiro: Katakan de Lugos. Emhyr — a Chama Branca é recompensa da conclusão da sequência, não de um NPC isolado. [Conferência das recompensas e pré-requisitos](https://guides4gamers.com/witcher-3-wild-hunt/quests/gwent-skellige-style/). [Terapia de choque](https://guides4gamers.com/witcher-3-wild-hunt/quests/shock-therapy/) e [passagem de Cerys](https://www.gamebanshee.com/thewitcher3/walkthrough/kingsgambit.php) foram consultadas separadamente, com redação própria.

Na montagem inicial, não foram atribuídas as posições de início de Punhos da Fúria a uma luta numerada sem identidade confirmada. A ampliação identificou Valgard e Grim em duas posições existentes, preservando o quadro como início geral; Einar e Olaf continuam sem posição individual confiável. Os vínculos de contratos e cartas da tabela acima foram ampliados conforme o documento complementar. Não há marcação automática de carta, aliado, missão ou conquista. Os checklists e suas plataformas/edições/contas preservam suas regras existentes. Os textos dos capítulos e as capas não foram redesenhados nesta etapa.

## Otimização preservada

O arquivo `src/mapa-da-regiao.tsx` e o CSS de desempenho não foram alterados para adicionar Skellige. A cartografia usa o motor aprovado: reconciliação incremental por ID, janela visível com margem de 25%, preservação de foco/seleção, objetos de ícone compartilhados, atualização no fim da navegação e sombra apenas em interação. `memo`, ausência de fade nos tiles e adiamento da grade em zoom contínuo permanecem.

Não restaurar `clearLayers()` em atualizações normais, desenhar todos os ícones fora da tela ou aplicar `drop-shadow` permanentemente a centenas de imagens. Não filtrar o catálogo pelo recorte de tela: um resultado distante precisa continuar na busca e ser montado antes de centralizar nele. A otimização anterior recebeu debug solicitado e o usuário relatou que ficou ótimo; isso não representa teste ou medição de Skellige.

## Arquivos e regeneração

- `scripts/gerar-mapa-skellige.mjs`: leitura das fontes fixadas ou de arquivos locais, extração dos blocos literais selecionados em contexto isolado, condições, exclusões e montagem do JSON.
- `scripts/conteudo-mapa-skellige.mjs`: reaproveitamento das categorias anteriores, descrições próprias e relações por identidade de missão/carta.
- `conteudo/localizacao-mapa-skellige.json`: seleção pequena de rótulos, com originais/IDs e marcação editorial.
- `conteudo/mapa-skellige.json`: dados incluídos com 721 posições (717 iniciais e quatro acréscimos documentados), categorias, origem, quantidades e exclusões; não contém arte nem depende de importação pelo jogador.
- `src/cartografia-do-witcher.ts`, `src/mapa-do-witcher.ts`, `src/interface-do-mapa-witcher.tsx`: configuração da terceira região, auxiliares de vínculo e fontes/licença.
- `public/licencas/mapa-skellige.txt` e `src-tauri/tauri.conf.json`: atribuição, cadastro do texto legal e permissão exata do terreno remoto.

Para preparar o conteúdo após uma alteração editorial, na raiz:

```powershell
node scripts/gerar-mapa-skellige.mjs .tmp/skellige/complementar.js .tmp/velen-novigrad/quests-complementar.js
```

Os dois argumentos são os arquivos `mapdata-skellige.js` e `quests.js` da revisão fixada. Sem argumentos, o gerador consulta suas URLs. `.tmp` é ignorado e pode não existir em outro checkout. A tabela pequena de localização já está incluída; o gerador não precisa do jogo instalado ou da tabela integral. A geração editorial foi executada para produzir o conteúdo desta entrega, sem executar testes, o motor comunitário ou scripts de extração de imagens. Não executar o gerador automaticamente em cada build.

## Direitos e limites da entrega

Os [créditos e termos comunitários](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/README.md) mantêm CC BY-NC-SA 4.0 para os dados adaptados e a autoria de untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores. A licença do aplicativo continua separada, assim como a do Leaflet.

Terreno, ícones e nomes pertencem à CD PROJEKT RED; essa arte não recebe a licença comunitária. [Diretrizes oficiais de fãs](https://www.cdprojektred.com/pt-br/fan-content) e [EULA do REDkit](https://store.steampowered.com/eula/2684660_eula_1) foram consultados nesta etapa. Não foi estabelecida autorização para redistribuir os tiles/ícones extraídos em outro produto ou explorar comercialmente. O EULA do REDkit trata de uso pessoal/não comercial e mods dentro do jogo; não foi interpretado como permissão para incorporar a arte em um aplicativo separado.

Continuam referências remotas fixadas, sem download, cópia, espelho ou arte no instalador. O acesso remoto também não comprova autorização. Atribuição e aviso de independência permanecem em Progresso, fontes e licença, no texto legal e nos documentos, com o crédito permanente no terreno. Não tratar esta entrega local como autorização de publicação ou distribuição de recursos do jogo.

Na entrega inicial não foram executados testes, TypeScript, build Vite, Cargo, compilação, abertura do aplicativo ou visita aos pontos dentro do jogo. Depois, o usuário pediu debug: o executável passou a conter os 717 pontos iniciais, sem testes ou abertura do aplicativo. Depois, a ampliação para 721 também recebeu debug solicitado, sem testes, com Tauri concluído em 10,89 s no perfil dev. O executável já contém Skellige ampliada e a adição posterior de Kaer Morhen inicial; não contém a revisão das receitas de Kaer Morhen. O registro atualizado está em [Ampliação de Skellige](ampliacao-do-mapa-de-skellige.md#arquivos-e-reprodução-editorial). Pendem conferência visual de alinhamento/tiles/ícones, navegação por teclado, persistência e disponibilidade por edição, a cargo do usuário. Quando ele pedir compilação, usar somente debug, sem testes ou instalador.

Para a futura conferência do usuário: selecionar Skellige, observar Jogo base 0 de 721 (ou suas marcações), buscar Gremist/Quen e um diagrama, conferir os ícones, combinar categorias/Todos/Ocultar concluídos, abrir um resultado distante, aproximar/afastar e usar tela cheia. Abrir links de corrida, carta e sucessão nos dois sentidos; marcar um ponto, reabrir e desfazer a marcação. Os contadores e pontos das outras duas regiões devem conservar suas identidades. Esse roteiro é uma orientação ao usuário, não autorização para o próximo chat executar testes.

Commits locais de implementação: `793ea4b` prepara dados, nomes, geradores e atribuição; `63911e2` integra a terceira região, cartografia, fontes e vínculos. A documentação é registrada separadamente. Nenhum commit foi enviado ou publicado.
