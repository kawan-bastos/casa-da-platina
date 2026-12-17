# Receitas do Lobo em Kaer Morhen

O build release da candidata v0.12.0 inclui estas descrições e receitas, além do mapa atual de Toussaint. Nenhum teste ou ensaio visual foi executado; a compilação não confirma a experiência no aplicativo. O registro está em [Verificações de versão](verificacoes-de-versao.md#candidata-v0120-beta-para-windows). As notas abaixo preservam o histórico de cada revisão.

Continuidade em 15 de dezembro de 2026: após esta revisão, o usuário pediu debug sem testes. Vite preparou 164 módulos em 1,83 s e Tauri concluiu em `dev [unoptimized + debuginfo]` em 7,95 s, sem abertura do aplicativo. Naquela continuidade, o executável debug continha os textos e o checklist descritos aqui, mas ainda não [Toussaint](mapa-de-toussaint.md), acrescentada depois. As declarações de ausência de build abaixo registram as entregas editoriais originais, anteriores à candidata atual.

Revisão de 15 de dezembro de 2026, **sem testes e sem compilação**, por pedido do usuário. Complementa [Mapa de Kaer Morhen](mapa-de-kaer-morhen.md), o [sistema de mapas](sistema-de-mapas.md) e o [padrão editorial](padrao-dos-guias.md). A região mantém **64 marcadores**, dos quais nove representam os diagramas desta entrega. Não foram acrescentados interiores, plantas, colmeias, tocos ou coordenadas.

## Conteúdo e fonte única

`conteudo/receitas-lobo-kaer-morhen.json` reúne as nove orientações específicas e os 12 itens individuais. A identidade vem dos campos `id`, `school`, `upgrade` e `items` de [mapdata-kaer_morhen.js](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-kaer_morhen.js), revisão `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`. O novo arquivo contém rótulos descritivos, procedência e redação própria; não contém coordenadas nem copia outro conjunto cartográfico.

| ID na fonte | Marcador preservado | Receita(s) |
| --- | --- | --- |
| `wolvenArmorDiags` | `kaer-morhen-diagrama-9-1` | Armadura, botas, manoplas e calças básicas; quatro itens no mesmo corpo |
| `wolvenSteelSwordDiag` | `kaer-morhen-diagrama-5-1` | Espada de aço básica |
| `wolvenSilverSwordDiag` | `kaer-morhen-diagrama-4-1` | Espada de prata básica |
| `enhancedWolvenGauntletsDiag` | `kaer-morhen-diagrama-2-1` | Manoplas aprimoradas |
| `enhancedWolvenSteelSwordDiag` | `kaer-morhen-diagrama-6-1` | Espada de aço aprimorada |
| `enhancedWolvenTrousersDiag` | `kaer-morhen-diagrama-7-1` | Calças aprimoradas |
| `superiorWolvenGauntletsDiag` | `kaer-morhen-diagrama-3-1` | Manoplas superiores |
| `superiorWolvenBootsDiag` | `kaer-morhen-diagrama-1-1` | Botas superiores |
| `superiorWolvenTrousersDiag` | `kaer-morhen-diagrama-8-1` | Calças superiores |

São **seis receitas básicas, três aprimoradas e três superiores**. Não chamar essa lista de coleção completa da escola: outras melhorias ficam em outras regiões. O conjunto básico corresponde a seis peças; as quatro receitas de armadura não criam quatro marcadores. A coleta é opcional e não altera os requisitos da platina ou da conquista de equipar um conjunto de bruxo. Obter a receita, fabricar a peça, equipá-la e desbloquear uma conquista são ações distintas.

As nove descrições agora explicam o acesso a partir dos locais de referência e o objeto a examinar. Distinguem o corpo e o baú da Torre de vigia em ruínas, o corpo sob a torre de sinalização e seu portal com dois cristais, os baús de caverna, as estalagmites removidas com Aard, o altar do elemental e o recipiente junto à ilhota. A orientação das botas distingue seu baú do saco de Tor’haerne. As calças aprimoradas ficam junto à água da ilhota a nordeste da Cabana do lago; não foram deslocadas para a caverna próxima com base em relatos isolados.

## Checklist, vínculos e apresentação

A lista se chama **Receitas do Lobo em Kaer Morhen · coleta opcional**, ID `kaer-morhen-receitas-lobo`. Cada item começa com `kaer-morhen-receita-lobo-`, seguido da peça/grau em português. Os sufixos são `armadura-basica`, `botas-basicas`, `manoplas-basicas`, `calcas-basicas`, `espada-aco-basica`, `espada-prata-basica`, `manoplas-aprimoradas`, `espada-aco-aprimorada`, `calcas-aprimoradas`, `manoplas-superiores`, `botas-superiores` e `calcas-superiores`. Não mudar esses IDs em futuras revisões editoriais.

`src/guia-do-witcher.ts` monta a lista pelo mesmo JSON, com título da receita, local do recipiente e confirmação na fabricação. Ela usa `dlc: null` e marcação manual no grupo **Jogo base** do Checklist. Nos **Colecionáveis deste capítulo** de Preparação para a Ilha da Neblina e de Limpeza do jogo base, os mesmos itens aparecem em **Básicas**, **Aprimoradas** e **Superiores**, abaixo dos itens ilustrados quando houver. Cada receita continua abrindo a sua entrada original no Checklist.

O passo `antes-ilha/5` aponta para a coleção no fim do capítulo e esclarece as quatro receitas do corpo. `limpeza-base/3` mantém a orientação de equipamento e passa a oferecer o link direto à lista regional. Nenhum passo foi renumerado, removido ou acrescido nesta revisão. As conquistas continuam sem marcação manual.

`scripts/conteudo-mapa-kaer-morhen.mjs` procura a orientação pelo `id` da fonte e entrega ao gerador os itens exatos em `guia.itens`, além da lista e do passo `limpeza-base/3`. Cada receita retorna ao seu marcador pelos auxiliares existentes; o corpo retorna ao mesmo ponto em seus quatro itens. Os links de mapa no checklist continuam fora do rótulo do checkbox e não marcam itens ao navegar. Não alterar o motor para implementar essas relações.

A lista começa sem marcações próprias. Uma conclusão antiga de marcador, inclusive a do corpo com quatro receitas, **não é convertida em receitas concluídas**: o aplicativo não conhece o inventário do jogo. O jogador confere a fabricação e marca cada item. O checklist conserva a separação existente por jogo, plataforma/edição e conta; o mapa conserva o perfil único entre plataformas e sua separação por conta. Não houve migração, limpeza de progresso ou sincronização com Steam.

## Fontes e direitos

O catálogo de identidades usa a mesma revisão comunitária e a mesma atribuição de untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores sob CC BY-NC-SA 4.0. A [atribuição incluída](../public/licencas/mapa-kaer-morhen.txt) foi ampliada. A licença dos dados continua separada da GPL do aplicativo, dos nomes e da arte da CD PROJEKT RED.

As referências factuais foram consultadas para escrever orientações próprias, sem importar imagens, coordenadas ou roteiros:

- [Caça básica, Guides4Gamers](https://guides4gamers.com/witcher-3-wild-hunt/quests/scavenger-hunt-wolf-school-gear/): identidade das seis peças e acesso ao corpo pelo portal.
- [Parte 2](https://guides4gamers.com/witcher-3-wild-hunt/quests/scavenger-hunt-wolf-school-gear-upgrade-diagrams-part-2/) e [Parte 4](https://guides4gamers.com/witcher-3-wild-hunt/quests/scavenger-hunt-wolf-school-gear-upgrade-diagrams-part-4/), Guides4Gamers: três receitas regionais em cada grau.
- [Aprimorados, Gamepressure](https://www.gamepressure.com/thewitcher3/enhanced-wolf-school-gear/z38137): acesso ao baú da caverna com Eskel.
- [Parte 4, Gamer Guides, Nathan Garvin](https://www.gamerguides.com/the-witcher-3-wild-hunt/guide/witcher-school-gear/wolf/witcher-3-scavenger-hunt-wolf-school-gear-part-4): caverna da Trilha dos ecos, Aard e baú junto ao altar na mina. O resumo dessa página diverge na direção da ilhota; não foi usado para deslocar o ponto nem substituir as descrições específicas abaixo.
- [Botas superiores, Gamer Guides](https://www.gamerguides.com/the-witcher-3-wild-hunt/database/witcher-gear/witcher-gear-diagrams-3/diagram-superior-wolven-boots): acesso ao baú atrás das estalagmites.
- [Catálogo de locais, MMO4EVER](https://mmo4ever.com/witcher/quests/wolven-wolf-school-gear/): baú nos andaimes e recipiente raso junto às pedras da ilha.
- [Equipamento do Lobo, VGKAMI](https://vgkami.com/how-get-wolf-school-gear-the-witcher-3/): reconhecimento dos corpos das espadas básicas e dos andaimes.
- [A espada de Berengar, GameBanshee](https://www.gamebanshee.com/thewitcher3/walkthrough/berengarsblade.php): diferença entre o baú das botas e o saco de Tor’haerne.

Nenhum tile, ícone, captura ou vídeo foi acrescentado. A cartografia, os ícones e a CSP são os mesmos da entrega inicial. Permanecem as limitações de autorização da arte descritas em [Kaer Morhen](mapa-de-kaer-morhen.md#direitos-e-referências). Descrever uma caverna existente não incorpora um mapa de interior. Interiores, plantas, colmeias e tocos continuam para outra etapa.

## Manutenção e estado da entrega

Para alterar um caminho, local ou item, editar primeiro `conteudo/receitas-lobo-kaer-morhen.json`. Para mudar a relação com um ponto, conferir seu ID e conteúdo na fonte fixa; não calcular correspondência pela distância. Manter a relação dos quatro itens com o único corpo. O gerador registra a revisão editorial em `fonte.alteracoes` do mapa final.

Regeneração editorial, a partir da raiz:

```powershell
node scripts/gerar-mapa-kaer-morhen.mjs .tmp/kaer-morhen/dados-fonte.js .tmp/velen-novigrad/quests-complementar.js
```

Os argumentos são `mapdata-kaer_morhen.js` e `quests.js` da revisão fixa. Sem argumentos, o gerador consulta as URLs correspondentes. `.tmp` é ignorada e pode não existir em outro checkout. O JSON final continua incluído no aplicativo; não exigir importação ou geração pelo jogador e não executar o gerador em cada build. Nesta revisão ele foi executado para preparar o conteúdo, sem alterar as coordenadas/IDs dos 64 pontos, a exclusão anterior ou a projeção.

O motor visual, a otimização, o CSS, a busca com ícones, filtros, zoom, tela cheia, capas e chaves de persistência não foram alterados. Não houve testes, TypeScript, Vite, Cargo, compilação, abertura do aplicativo, visita ao jogo ou medição de desempenho. A pesquisa e a geração editorial não substituem essas conferências.

O debug solicitado antes desta revisão continha Kaer Morhen inicial, com 64 pontos: Vite 163 módulos/2,18 s e Tauri dev/12,26 s. Foi substituído pelo debug posterior descrito no início deste documento, que já inclui as receitas, sem testes. Não recompilar sem pedido do usuário; quando ele pedir, usar somente debug conforme [Desenvolvimento](desenvolvimento.md#compilação-debug-solicitada-pelo-usuário).

Para a conferência futura do usuário: abrir os nove diagramas, comparar suas receitas com os 12 itens da lista, seguir os links nos dois sentidos e conferir que os quatro itens do conjunto básico levam ao mesmo corpo. Conferir que uma marcação antiga do mapa não marca receitas, que as duas apresentações da coleção usam os mesmos itens e que o progresso permanece separado nos perfis. Este roteiro não autoriza executar testes por iniciativa própria. Sem push ou publicação.

## Commits locais

- `a62e8fe` — detalha os nove diagramas, reúne as 12 identidades em JSON, gera os vínculos e preserva a atribuição.
- `756d039` — integra a lista manual e os acessos pelos capítulos existentes, sem renumerar passos.

A documentação é registrada em commit separado. Nenhum desses registros implica teste ou compilação da revisão.
