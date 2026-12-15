# Ampliação do mapa de Skellige

Atualização de continuidade: depois da entrega descrita abaixo, o usuário pediu debug sem testes. A ampliação de 721 posições foi incorporada ao executável, com Vite em 1,76 s e Tauri em 10,89 s no perfil `dev [unoptimized + debuginfo]`. A adição posterior de [Kaer Morhen](mapa-de-kaer-morhen.md) também recebeu debug sem testes; a [revisão de receitas](receitas-do-lobo-em-kaer-morhen.md), acrescentada depois, não foi compilada ou testada. As menções de ausência de compilação abaixo descrevem o momento da entrega da ampliação.

Entrega de 15 de dezembro de 2026. Complementa [a montagem inicial](mapa-de-skellige.md), seguindo o [sistema de mapas](sistema-de-mapas.md) e a [otimização existente](desempenho-dos-mapas.md). **Sem testes e sem compilação**, por pedido do usuário. O conteúdo atual tem **721 posições: 717 anteriores, um baú pessoal e três posições complementares publicadas**. O acesso continua em **The Witcher 3 → Mapa interativo → Skellige**.

## Escopo e posições acrescentadas

A ampliação prioriza orientações úteis, estoques de Gwent e vínculos exatos. Não promete uma catalogação completa da edição atual. Interiores, plantas, colmeias, tocos e áreas de surgimento de monstros continuam fora. O baú pessoal é apenas uma posição no mapa externo, com indicação do quarto; não introduz uma imagem, navegação ou planta de interior.

| Ponto e identificador | Fonte e coordenada publicada | Coordenada plana usada `[y, x]` |
| --- | --- | --- |
| Baú pessoal do Porto de Kaer Trolde · `skellige-bau-pessoal-1-1` | msinger, `stash[0].coords[0]`, já plana | `[148.871, 125.902]` |
| Um passageiro misterioso · `skellige-missao-passageiro-misterioso` | root-BB, `sidequests[3].coords[0]`, Mercator `[-28.439, 101.557]` | `[130.641, 223.968]` |
| Digno de confiança, reencontro na estrada · `skellige-missao-digno-de-confianca-estrada` | root-BB, `sidequests[38].coords[0]`, Mercator `[-14.859, -32.629]` | `[141.063, 128.547]` |
| Digno de confiança, retorno em Fyresdal · `skellige-missao-digno-de-confianca-fyresdal` | root-BB, `sidequests[39].coords[0]`, Mercator `[-55.764, -15.535]` | `[103.766, 140.703]` |

Os 717 IDs e pares de coordenadas anteriores são mantidos. Não se deslocam pontos para encaixar uma imagem. As três posições de root-BB não constavam da seleção atual de msinger; foram recuperadas com o procedimento de conversão que a própria continuação publica em [convert_coord_skel.py](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/coord_transform/convert_coord_skel.py). Para latitude `lat` e longitude `lng`, em graus:

```text
y = 152 + log(tan(π/4 + lat×π/360)) × 128/π − 0,25
x = 152 + lng × 128/180 − 0,25
```

O arredondamento de três casas é o da conversão publicada, sem ajustes visuais. `coordenada_fonte` conserva o par Mercator; `coordenada_original` contém o par plano efetivamente entregue ao motor. A referência, a revisão e a URL de origem acompanham o complemento. Os campos de compatibilidade continuam `x = planoX × 64` e `y = (256 − planoY) × 64`.

A fonte antiga agrupa Um passageiro misterioso em `sidequests`. A descrição explica sua função na campanha e a dependência da ordem das pistas; não importa a classificação incorreta do catálogo de missões da continuação nem promete que a atividade sempre estará disponível. O vínculo é com o primeiro passo de Skellige, como orientação de investigação. Os dois reencontros de Digno de confiança explicam a espera e a decisão necessárias; não há item individual de checklist para essa missão e nenhum foi inventado.

O contador passa a **Jogo base: N de 721**. Ele conta posições, não missões distintas ou requisitos da platina. O baú serve para guardar equipamentos; a marcação manual significa apenas que o jogador localizou esse serviço. Há 718 posições da seleção de msinger e três complementares. O registro de 32 entradas excluídas permanece. Não há conteúdo de Hearts of Stone ou Blood and Wine nesta região.

## Descrições e vínculos ao guia

`scripts/descricoes-mapa-skellige.mjs` reúne a redação própria específica de oito contratos e doze missões. Os contratos indicam contratante, investigação, decisão ou combate e retorno. As missões incluem O último desejo, A pele de lobo, Carne à venda, Donzela de ferro, Mestre da Arena, Estranho numa terra estranha, A Caverna dos Sonhos, A torre vinda do nada, A execração, Digno de confiança, Possessão e Coroação. Os avisos de prazo, salvamento e escolhas precedem a ação correspondente. O texto já existente de No coração da floresta conserva o aviso de Sven para Espírito do bosque.

Os nove contratos/atividades da fonte agora têm item individual em `contratos-base`. Foram acrescentados `contrato-woodland-spirit`, `contrato-missing-miners` e `contrato-most-wanted`; os seis itens antigos mantêm seus IDs e recebem nomes em português e local de início. Mineradores Desaparecidos e Mais Procurado de Skellige estão identificados como conteúdo gratuito adicional. Não se alterou a definição de conquistas/troféus nem se afirmou que esses itens adicionais são obrigatórios para a platina. As 11 posições de contrato continuam representando nove atividades.

Nas lutas, as três posições existentes da missão Punhos da Fúria têm funções distintas:

| Posição existente | Papel e vínculo |
| --- | --- |
| `skellige-missao-41-1` | Quadro de avisos do Porto de Kaer Trolde; lista geral `lutas-base`, sem atribuir vitória individual ao quadro. |
| `skellige-missao-41-2` | Valgard diante da Taverna Novo Porto; item `luta-skellige-1`. |
| `skellige-missao-41-3` | Grim a oeste de Arinbjorn; item `luta-skellige-3`. |

O passo do capítulo e o checklist identificam também Einar em Harviken/Faroe e Olaf na arena a nordeste do Porto Urialla/An Skellig. As três lutas iniciais aceitam qualquer ordem; a final depende das três vitórias. **Não foram criados marcadores de Einar e Olaf:** as fontes comunitárias selecionadas não forneceram pares com identidade comprovada. Saber a vila ou descrever a arena não autoriza estimar uma coordenada.

Os IDs antigos das lutas foram preservados. Antes, os textos diziam apenas primeira/segunda/terceira luta; uma marcação histórica pode refletir a ordem pessoal do jogador, que o aplicativo não conhece. Quem já marcou esses itens deve conferir se correspondem aos nomes agora exibidos. Não houve limpeza ou remapeamento automático desse progresso.

## Cartas vendidas nas tavernas

O [catálogo comunitário de cartas](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/cards.js) relaciona 20 cópias a cinco taverneiros. A relação usa os IDs de origem e as chaves das cópias, sem deduzi-las pela proximidade do marcador. A tabela abaixo conserva as chaves antigas em inglês para manutenção; a interface usa os nomes portugueses já existentes.

| Vendedor na fonte | Chaves das quatro cartas |
| --- | --- |
| `arinbjornInnkeep` | `Arachas (1 de 3)`, `Fiend`, `Crone: Whispess`, `Thaler` |
| `uriallaHarborInnkeep` | `Arachas (2 de 3)`, `Werewolf`, `Elven Skirmisher (3 de 3)`, `Scorch (3 de 3)` |
| `svorlagInnkeep` | `Arachas (3 de 3)`, `Vampire: Ekimmara`, `Foglet`, `Ice Giant` |
| `harvikenInnkeep` | `Vampire: Fleder`, `Ghoul (3 de 3)`, `Harpy`, `Nekker (2 de 3)` |
| `jonas`, Taverna Novo Porto | `Botchling`, `Earth Elemental`, `Eredin: Commander of the Red Riders`, `Scorch (2 de 3)` |

Os cinco cartões de taverna enumeram o estoque e levam aos quatro itens exatos do checklist. A origem dessas 20 cartas foi esclarecida em `conteudo/cartas-de-gwent.json`, preservando chaves, facções, grupos e cópias. O capítulo de Skellige exibe essas 20 cartas e Leshen, de Arminho, junto às seis que já apresentava: **27 cartões**, com os componentes existentes. Leshen já existia na coleção; sua inclusão aqui não cria outra cópia.

Os auxiliares compartilhados de passo/lista/item continuam oferecendo navegação nos dois sentidos. Comprar cartas e disputar a partida com um taverneiro são atividades distintas. Nenhum link marca uma carta ou um mapa automaticamente.

## Motor, interface, progresso e capas

Não foram alterados `src/mapa-da-regiao.tsx`, o CSS, a cartografia, os limites de zoom, o recorte de ícones por área visível ou a CSP. Permanecem CRS.Simple, terreno XYZ com y negativo, limites 256 × 256, JPG nativos 2–6 e máximo visual 6. A mesma busca, categorias, Todos em alternância, Ocultar concluídos, Centralizar, tela cheia e cartão sobre o terreno são reutilizados. Os novos pontos usam os ícones existentes de missão e baú; resultados da busca e detalhe continuam com o mesmo ícone do terreno.

Não recriar todos os marcadores em filtros ou movimento. Preservar atualização incremental por ID, margem de 25%, seleção/foco, ícones compartilhados, sincronização no fim da navegação e efeitos apenas em interação. Não limitar o catálogo de busca ou os contadores ao que está visível.

As chaves `mapa-the-witcher-3-unico-local` e `mapa-the-witcher-3-unico-conta-ID` permanecem. Os pontos novos começam desmarcados. O mapa segue único entre plataformas, enquanto os checklists continuam com suas próprias regras de jogo, plataforma, edição e conta. Conclusão de mapa, checklist e desbloqueios Steam são independentes; a aplicação não detecta visitas ou compras no jogo. As capas do cabeçalho do mapa e do Guia de Platina, o indicador circular e os botões Iniciar/Desistir da platina foram preservados.

## Fontes, atribuição e limites

- Seleção plana, baú e missões: [msinger/witcher3map](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-skellige.js), revisão `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`; catálogo `files/scripts/quests.js` da mesma revisão.
- Três posições complementares: [root-BB/witcher3map](https://github.com/root-BB/witcher3map/blob/b023eb7e882915308dfd4e20cb75249005902d5a/files/scripts/mapdata-skellige.js), revisão `b023eb7e882915308dfd4e20cb75249005902d5a`. Dados/adaptações comunitárias sob CC BY-NC-SA 4.0, com untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores creditados. A adaptação da conversão mantém a referência ao procedimento publicado.
- Localização: 161 rótulos selecionados por ID en/br e 20 editoriais. Foi acrescentado apenas Um passageiro misterioso, ID `1054662`, da tabela local já preparada do build Steam `26940956`. Não se incluíram arquivos de idioma integrais ou diálogos.
- Conferência editorial, com redação própria: [Um passageiro misterioso](https://guides4gamers.com/witcher-3-wild-hunt/quests/a-mysterious-passenger/), [Digno de confiança](https://guides4gamers.com/witcher-3-wild-hunt/quests/worthy-of-trust/), [lutas de Skellige](https://guides4gamers.com/witcher-3-wild-hunt/quests/fists-of-fury-skellige/) e [baú pessoal](https://witcher.fandom.com/wiki/Stash).
- Contratos: [Dragão](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-dragon/), [Lá Vem o Noivo](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-here-comes-the-groom/), [Filho Desaparecido](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-missing-son/), [Muire D'yaeblen](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-muire-dyaeblen/), [Mineradores Desaparecidos](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-missing-miners/), [Mais Procurado de Skellige](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-skelliges-most-wanted/), [Fera Estranha](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-strange-beast/) e [O Fantasma de Eldberg](https://guides4gamers.com/witcher-3-wild-hunt/quests/contract-the-phantom-of-eldberg/).
- Missões: [O último desejo](https://guides4gamers.com/witcher-3-wild-hunt/quests/the-last-wish/), [A pele de lobo](https://guides4gamers.com/witcher-3-wild-hunt/quests/in-wolfs-clothing/), [Carne à venda](https://guides4gamers.com/witcher-3-wild-hunt/quests/flesh-for-sale/), [Donzela de ferro](https://guides4gamers.com/witcher-3-wild-hunt/quests/iron-maiden/), [Mestre da Arena](https://guides4gamers.com/witcher-3-wild-hunt/quests/master-of-the-arena/), [Estranho numa terra estranha](https://guides4gamers.com/witcher-3-wild-hunt/quests/stranger-in-a-strange-land/), [A Caverna dos Sonhos](https://guides4gamers.com/witcher-3-wild-hunt/quests/the-cave-of-dreams/), [A torre vinda do nada](https://guides4gamers.com/witcher-3-wild-hunt/quests/the-tower-outta-nowheres/) e [A execração](https://guides4gamers.com/witcher-3-wild-hunt/quests/the-nithing/). A investigação da sucessão já registrada na montagem inicial continua aplicável.

Os [termos do Guides4Gamers](https://guides4gamers.com/terms/) não foram tratados como licença de importação de seu conjunto cartográfico. Nenhuma coordenada, mapa, imagem ou roteiro daquele site foi incorporado; a consulta de fatos para redação própria permanece separada dos dados comunitários licenciados. Coordenadas de outras ferramentas com licença ou transformação não estabelecida também não foram usadas para preencher as lacunas.

A licença comunitária dos dados continua separada da GPL do aplicativo e da arte da CD PROJEKT RED. Nenhum tile, ícone ou interior foi incluído no instalador. Permanecem as referências remotas fixadas e a limitação de autorização de redistribuição da arte descrita em [Skellige](mapa-de-skellige.md#direitos-e-limites-da-entrega). Acesso remoto e crédito não equivalem a permissão comercial/offline. [Atribuição incluída](../public/licencas/mapa-skellige.txt); a área recolhida de fontes do aplicativo também identifica o complemento e o catálogo de cartas.

## Arquivos e reprodução editorial

Os dados finais são incluídos em `conteudo/mapa-skellige.json`; o jogador não instala pacotes nem importa arquivos. `conteudo/complemento-mapa-skellige.json` conserva a seleção complementar, a projeção e a procedência. `scripts/conteudo-mapa-skellige.mjs` reúne as categorias e as relações por identidade. O arquivo separado de descrições concentra a redação e os estoques. O roteiro, as origens de cartas e a coleção do capítulo usam os componentes anteriores.

Para preparar novamente os dados depois de uma alteração editorial:

```powershell
node scripts/gerar-complemento-skellige.mjs .tmp/skellige/root-bb.js
node scripts/gerar-mapa-skellige.mjs .tmp/skellige/complementar.js .tmp/velen-novigrad/quests-complementar.js
```

Os caminhos locais são, respectivamente, `mapdata-skellige.js` de root-BB, `mapdata-skellige.js` de msinger e `quests.js` de msinger, nas revisões acima. `.tmp` é ignorada e pode não existir em outro checkout. Sem argumentos, cada gerador consulta sua fonte fixa. O complemento já está incluído; não é preciso refazê-lo para alterar apenas uma descrição nativa. Não executar esses comandos em cada build. Não executar ferramentas de extração de imagens ou depender do jogo instalado.

Nesta entrega, só houve pesquisa, edição e geração editorial do JSON. **Não foram executados testes, TypeScript, Vite, Cargo, compilação, abertura do aplicativo, ensaio visual ou visita aos locais no jogo.** Alinhamento, aparência, controles, navegação e persistência ficam para a conferência do usuário. Não apresentar preservação do motor como medição de desempenho desta versão.

O debug pedido antes desta ampliação já contém os **717 pontos iniciais** de Skellige: Vite preparou 161 módulos em 2,51 s e Tauri terminou em `dev [unoptimized + debuginfo]` em 5,91 s, sem testes. Houve antes uma tentativa bloqueada pelo executável em uso; a cópia foi preservada e apenas Tauri foi repetido. A ampliação para 721 está no código e **não está nesse executável**. Não recompilar sem novo pedido; quando solicitado, usar debug, sem testes, instalador ou release.

Para a futura conferência do usuário: selecionar Skellige, buscar o baú e os dois reencontros, abrir as cinco tavernas e seus itens de carta nos dois sentidos, conferir Valgard/Grim e contratos, comparar as marcações antigas e observar o contador 721. Esse roteiro não autoriza o próximo chat a testar por iniciativa própria.

## Histórico local desta ampliação

- `8f08fc1` — amplia os dados para 721 posições, descrições, estoques, relações de checklist, geradores e atribuição.
- `e2895d0` — integra as 27 cartas ao capítulo, identifica as lutas no passo e apresenta as fontes complementares na área legal existente.

A documentação é registrada em commit separado. Nenhum commit foi enviado ou publicado.
