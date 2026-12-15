# Mapa de Kaer Morhen

Montagem inicial de 15 de dezembro de 2026, depois compilada em debug por pedido do usuário, sem testes. A revisão das nove descrições e do [checklist de 12 receitas individuais](receitas-do-lobo-em-kaer-morhen.md) também recebeu depois debug solicitado, sem testes: Vite 164 módulos/1,83 s e Tauri dev/7,95 s. Esse executável inclui as receitas, mas não [Toussaint](mapa-de-toussaint.md), acrescentada em seguida sem testes ou compilação. Leia primeiro [Sistema de mapas](sistema-de-mapas.md), [Desempenho dos mapas](desempenho-dos-mapas.md) e a [ampliação de Skellige](ampliacao-do-mapa-de-skellige.md). O acesso é **The Witcher 3 → Mapa interativo → Kaer Morhen**, quarta região do seletor existente. O jogador não importa JSON, instala pacote ou escolhe plataforma para o mapa. Os registros de ausência de build abaixo descrevem as respectivas entregas antes dos pedidos posteriores de compilação.

## Conteúdo incluído e alcance

São **64 posições publicadas**, com descrição em português, busca, categoria, ícone, cartão e conclusão manual. O contador é **Jogo base: N de 64**: conta locais, não conquistas ou condições da platina. O mapa não representa a disponibilidade no tutorial; a exploração ampla da região é liberada durante o retorno da campanha em Bebê feio.

| Tipo na fonte | Posições |
| --- | ---: |
| `pop`, Local de Poder de Igni | 1 |
| `gwentquest`, Lambert | 1 |
| `scavengerhunt`, diagramas da Escola do Lobo | 9 |
| `sidequest`, missões secundárias | 5 |
| `event`, Trilha dos ecos | 1 |
| `signpost`, placas de viagem rápida | 5 |
| `alchemy`, Keira; `armorer`, Zoltan | 1 + 1 |
| `armorerstable`, bancada; `grindstone`, pedras de amolar | 1 + 3 |
| `stash`, baú pessoal | 1 |
| `boat`, barcos | 2 |
| `entrance`, entradas de cavernas/passagens | 12 |
| `guarded`, tesouros guardados | 2 |
| `treasure`, recipientes de saque | 15 |
| `poi`, descobertas opcionais | 4 |

Os nove pontos de diagramas representam 12 receitas: seis peças básicas em três posições, três aprimoradas e três superiores. O corpo sob a antiga torre de sinalização reúne quatro peças de armadura em um único ponto. Não separar esse recipiente em quatro marcadores sobrepostos nem confundir coleta com fabricação. Os títulos identificam a peça e o grau; a orientação do conjunto básico explica o portal e os cristais. Os diagramas agora recebem relações com seus itens individuais da lista `kaer-morhen-receitas-lobo`, além da etapa de equipamento. Não vincular essas peças aos itens de grão-mestre de Blood and Wine.

As cinco missões são A espada de Berengar, Efeito estufa, Exterminador de monstros, Bastião e A forja do bruxo. A Trilha dos ecos é um encontro sem entrada própria no Diário. Os pontos indicam o início publicado, não todas as etapas ou a posição final da recompensa. A região não possui contratos ou adversários comuns de Gwent nesse conjunto; não preencher categorias vazias com NPCs inventados.

Foi excluída **`entrance[3]`**, em `[117.734, 67.469]`, marcada como `notInGame` pela fonte. O gerador também rejeita entradas/missões desativadas, de mods, HoS e Blood and Wine. Plantas, colmeias, tocos, áreas de surgimento de monstros e mapas de interiores ficam fora desta entrega. Entradas e recipientes subterrâneos são pontos sobre a cartografia externa, com aviso quando a fonte fornece essa informação; não são mapas internos.

As quatro descobertas são o brinco de Triss, o cemitério, o túmulo de Leo e o cão morto condicionado ao encontro com Yennefer. Os cartões distinguem lembrança, item opcional e evento condicionado; nenhum é apresentado como requisito da platina. O baú pessoal registra somente que o serviço foi localizado. Keira e Zoltan dependem do recrutamento e do momento da batalha: não tratar os ícones como comércio permanente nem exigir que existam em toda campanha/edição. A referência editorial registra que Keira não permanece como comerciante após a batalha nas versões a partir de 4.0.

## Fonte, cartografia e alinhamento

Foram lidos os [dados originais](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-kaer_morhen.js) e a continuação já usada nos outros mapas. A seleção atual vem de [mapdata-kaer_morhen.js](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-kaer_morhen.js), com [quests.js](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/quests.js), [rótulos de Kaer Morhen](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/locales/en/k.js) e [rótulos gerais](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/locales/en/general.js). Revisão fixa de msinger: `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`.

Kaer Morhen já usa posições planas no projeto original. **Não aplicar Mercator, a transformação de Skellige ou os limites de outra região.** A continuação fornece posições revisadas e mais tipos, junto ao [terreno correspondente](https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/kaer_morhen). Não importar os antigos seis pontos genéricos de tesouro ou dois portos como adições sem conferir sua identidade e possível duplicidade.

| Configuração | Valor |
| --- | --- |
| CRS | `CRS.Simple` |
| Posição do marcador | Mesmo par `[y, x]` de `coords`, em `coordenada_original` |
| Limites | Sul/oeste `0`; norte `160`; leste `128` |
| Referência remota | `https://raw.githubusercontent.com/msinger/witcher3map/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/kaer_morhen/{z}/{x}/{y}.jpg` |
| Numeração | XYZ com y negativo; sem TMS |
| Níveis nativos | 2–5 |
| Máximo visual do aplicativo | 6; não copiar automaticamente o máximo 7 do site comunitário |
| Catálogo de tiles | 426 arquivos: 424 JPG e dois PNG |
| PNGs parciais | `2/0/-3.png`, `2/1/-3.png` |
| Compatibilidade no JSON | 8.192 × 10.240; `x = planoX × 64`, `y = (160 − planoY) × 64` |

A montagem publicada em [gen_all.sh](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/gen_all.sh) usa colunas 6–9 e linhas 6–10 de `gameplay/gui_new/maps/kaer_morhen/level4` do REDkit. A numeração vem de [gen_tiles.sh](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/scripts/gen_tiles.sh). Apenas o código e a árvore de metadados foram consultados: não executar esses scripts de extração ou baixar imagens para o repositório.

`cartografia-kaer-morhen.json` guarda limites, revisão e exceções PNG. O conjunto `arquivosPng` usa caminhos **sem extensão**, conforme `CamadaComFormatosMistos` já existente. Isso evita solicitar JPGs inexistentes na borda. A CSP acrescenta somente o caminho dessa revisão de Kaer Morhen; não autoriza GitHub inteiro. Nenhuma coordenada é estimada, deslocada para separar ícones ou extraída de uma captura de tela.

## Textos e divergências tratadas

`localizacao-mapa-kaer-morhen.json` contém **24 rótulos selecionados por ID en/br** e **quatro editoriais sinalizados**. Reutiliza a tabela local preparada anteriormente dos arquivos `content/content0/en.w3strings` e `br.w3strings`, build Steam `26940956`. Não foi aberto o jogo nem incluído arquivo de idioma integral. Nomes com correspondências ambíguas foram selecionados pelos IDs de nome, evitando pontuação de falas: por exemplo, Exterminador de monstros `1026248`, Igni `1066291` e Kaer Morhen `1082176`. Trilha dos ecos, cão morto, cemitério e túmulo de Leo são rótulos editoriais.

Os textos de ação são próprios. Os ícones são os mesmos arquivos remotos utilizados nas outras regiões: `armorer`/`armorerstable` adaptam para `armourer`/`armourerstable`; Gwent usa Gwent; diagramas, descoberta; baú pessoal e saque, tesouro; encontro, missão. Busca, terreno e cartão recebem a mesma URL por ID. Não substituir por círculos nem acrescentar arte sem licença estabelecida.

O JSON registra duas divergências explicitamente:

1. **Lambert:** `gwentquest[0].before` diz `mainquest.baby`, ou seja, antes de Bebê feio, embora a posição fique em Kaer Morhen. A [referência de Velhos Amigos](https://guides4gamers.com/witcher-3-wild-hunt/quests/gwent-old-pals/) confirma a partida após Seguindo o fio ou durante Não há lugar como o lar. O prazo contraditório não é renderizado; o cartão indica a oportunidade na fortaleza, o avanço com Zoltan/Roche, salvamento e prioridade antes da Ilha da Neblina. Não prometer a permanência de Lambert nem uma recuperação de carta não conferida.
2. **Berengar:** a ficha comunitária contém `after: mainquest.baby`. O início pode ocorrer durante o retorno em Bebê feio. O cartão não exige sua conclusão; prioriza falar com Vesemir antes da ilha e terminar antes do conselho da batalha. A [referência da missão](https://witcher.fandom.com/wiki/Berengar%27s_Blade) descreve os prazos; a [conferência independente do início](https://www.gamebanshee.com/thewitcher3/walkthrough/berengarsblade.php) confirma as notas, a conversa no salão quando a interação junto a Uma não funciona e o saque do diagrama. Não afirmar que essa exploração é obrigatória para a platina.

Outras condições publicadas, como nível, lâmpada mágica, Olho de Nehaleni, momento de comércio, subsolo e mergulho, seguem no texto. A presença de um marcador não significa que o aplicativo conhece o estado da campanha.

## Relações com roteiro e checklists

| Marcador | Destino no guia |
| --- | --- |
| Placa de Kaer Morhen | `antes-ilha`, passo 5, referência de chegada à exploração |
| Cinco missões e Trilha dos ecos | `antes-ilha`, passo 5; lista `kaer-morhen-atividades` e item individual por identidade |
| Lambert | `antes-ilha`, passo 4; `gwent-lambert`, `gwent-velhos-amigos` e `gwent-cartas-neutras-e-especiais-jogo-base-triss-merigold` |
| Nove posições de diagramas | `limpeza-base`, passo 3; lista `kaer-morhen-receitas-lobo` e os 12 itens exatos, com quatro receitas no marcador do corpo; sem item de grão-mestre |
| Keira em alquimia | `final-campanha`, passo 1; aliado `aliados-passo-2` |
| Zoltan como armeiro | `final-campanha`, passo 1; aliado `aliados-passo-5` |

A lista regional tem seis itens manuais novos, com prefixo `kaer-morhen-`: espada de Berengar, Bastião, Exterminador de monstros, Efeito estufa, forja e Trilha dos ecos. Ela é **exploração opcional** e não altera requisitos ou listas de conquistas Steam/Xbox/PlayStation. O passo 5 foi acrescentado ao final de `antes-ilha`; os quatro alvos anteriores não mudaram. O passo 4 recebeu a orientação de Lambert; o capítulo apresenta a carta Triss Merigold com o cartão de coleção existente. A origem da carta foi esclarecida mantendo sua chave e ID.

`pontosComVinculos` passa a incluir a quarta região. Os auxiliares existentes oferecem ida e volta por passo, lista e item; os links do checklist continuam fora do rótulo do checkbox. O mapa não marca listas ao visitar, o checklist não marca pontos e a Steam não detecta esses itens individuais. O serviço de Keira/Zoltan serve como localização durante a batalha; não é um novo convite ou prova automática de Rapaziada.

## Arquitetura e continuidade

- `scripts/conteudo-mapa-kaer-morhen.mjs`: categorias reutilizadas, descrições e relações por identidade.
- `scripts/gerar-mapa-kaer-morhen.mjs`: seleção dos literais da fonte, condições, exclusão e registro de divergências; não executa o motor externo.
- `conteudo/mapa-kaer-morhen.json`: 64 posições incluídas, origem, revisão, quantidades e exclusão.
- `conteudo/localizacao-mapa-kaer-morhen.json`: rótulos selecionados, IDs oficiais e distinção editorial.
- `conteudo/receitas-lobo-kaer-morhen.json`: fonte única das nove orientações de acesso, dos locais e das 12 receitas individuais; consumida pelo gerador e pelo guia, conforme a revisão documentada.
- `conteudo/cartografia-kaer-morhen.json` e `src/cartografia-do-witcher.ts`: terreno e cadastro no registro existente.
- `src/mapa-do-witcher.ts` e `src/interface-do-mapa-witcher.tsx`: quarta região, auxiliares de vínculo e fontes/licença.
- `conteudo/roteiro-the-witcher-3.json`, `conteudo/cartas-de-gwent.json`, `src/capitulos-do-witcher.ts` e `src/guia-do-witcher.ts`: lista opcional, orientação e carta no capítulo.
- `public/licencas/mapa-kaer-morhen.txt` e `src-tauri/tauri.conf.json`: atribuição incluída e permissão remota exata.

O motor `src/mapa-da-regiao.tsx` e o CSS não foram modificados. Preservar reconciliação incremental por ID, recorte visual com margem de 25%, foco/seleção, ícones compartilhados, sincronização no fim da navegação e efeitos apenas em interação. Não restaurar limpeza total da camada em filtros/movimento ou limitar busca/contadores à área visível. O terreno retangular usa o mesmo cálculo de afastamento, redimensionamento e Centralizar; não criar outro motor para esta região.

A interface mantém barras compactas, filtros arrastáveis, Todos em alternância, Ocultar concluídos, busca com ícones, tela cheia, cartão sobre o terreno e créditos no canto inferior direito. Sem seleção de plataforma ou modo de spoilers no mapa. HoS só aparece no continente. As capas do mapa e do Guia de Platina, o indicador circular e as ações de iniciar/desistir da platina permanecem.

Os novos IDs começam com `kaer-morhen-`, seguidos do tipo adaptado e dos índices de entrada/posição da revisão. Não renumerar ao excluir outro ponto no futuro. As chaves `mapa-the-witcher-3-unico-local` e `mapa-the-witcher-3-unico-conta-ID` permanecem; os 58 pontos de Pomar Branco, 700 do continente e 721 de Skellige não foram alterados. O mapa é único entre plataformas e separado por perfil; o guia/checklists conserva a separação própria de plataforma, edição e conta. Não houve migração nova ou limpeza de progresso.

Para regenerar o conteúdo editorial a partir das fontes fixadas:

```powershell
node scripts/gerar-mapa-kaer-morhen.mjs .tmp/kaer-morhen/dados-fonte.js .tmp/velen-novigrad/quests-complementar.js
```

Os argumentos são `mapdata-kaer_morhen.js` e `quests.js` da revisão de msinger acima. Sem argumentos, o gerador consulta suas URLs fixas. `.tmp` é ignorada e pode não existir em outro checkout. A localização pequena e os dados finais já estão incluídos; o jogador não precisa do jogo instalado para abri-los. Não executar a geração em cada build. A geração editorial foi executada nesta entrega para preparar o JSON; isso não é teste do aplicativo.

## Direitos e referências

Os [termos comunitários](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/README.md) mantêm CC BY-NC-SA 4.0 para as contribuições adaptadas. Preservar os créditos de untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores, indicar alterações e compartilhar adaptações sob a mesma licença, sem uso comercial. A licença do aplicativo e a do Leaflet continuam separadas. O código do motor comunitário foi consultado como referência, sem incorporação à aplicação.

Terreno, ícones e nomes pertencem à CD PROJEKT RED e não passam a receber CC dos contribuidores. Foram consultadas separadamente as [diretrizes de fãs](https://www.cdprojektred.com/pt-br/fan-content) e o [EULA do REDkit](https://store.steampowered.com/eula/2684660_eula_1). O EULA trata de uso pessoal/não comercial e mods dentro do jogo; não foi interpretado como permissão para distribuir arte extraída em um produto independente. Não se estabeleceu autorização específica para redistribuição offline/comercial de tiles/ícones. URLs remotas, crédito e disponibilidade pública também não comprovam essa autorização. Não ampliar a distribuição desses recursos como se essa limitação estivesse resolvida.

Nenhum tile, ícone ou captura foi baixado, copiado para o instalador ou espelhado nesta etapa. A CSP permite apenas o caminho e a revisão da cartografia usada. A atribuição está em [mapa-kaer-morhen.txt](../public/licencas/mapa-kaer-morhen.txt), também cadastrada como recurso e acessível na área recolhida de fontes. Preservar o crédito permanente no terreno e o aviso de independência na área legal.

Além das fontes comunitárias, foram consultadas para redação própria: [Bastião](https://guides4gamers.com/witcher-3-wild-hunt/quests/the-bastion/), [Efeito estufa](https://guides4gamers.com/witcher-3-wild-hunt/quests/greenhouse-effect/), [Exterminador de monstros](https://guides4gamers.com/witcher-3-wild-hunt/quests/monster-slayer/), [A forja do bruxo](https://guides4gamers.com/witcher-3-wild-hunt/quests/the-witchers-forge/), [diagramas básicos do Lobo](https://guides4gamers.com/witcher-3-wild-hunt/quests/scavenger-hunt-wolf-school-gear/), [Trilha dos ecos](https://witcher.fandom.com/wiki/Trail_of_Echoes), [brinco de Triss](https://witcher.fandom.com/wiki/Triss%27_earring), [Keira](https://witcher.fandom.com/wiki/Keira_Metz), [serviços durante a batalha](https://witcher.fandom.com/wiki/The_Battle_of_Kaer_Morhen) e [Local de Poder](https://witcher.fandom.com/wiki/Place_of_Power). Os fatos foram parafraseados; não importar conjuntos de coordenadas, roteiros ou imagens desses sites. As posições utilizadas vêm somente da revisão comunitária licenciada.

## Estado da entrega

Na montagem inicial não foram executados **testes, TypeScript, Vite, Cargo, compilação, abertura do aplicativo, ensaio visual ou visita aos locais no jogo**. Depois, o usuário pediu debug sem testes, concluído no perfil dev em 12,26 s. A revisão de descrições/checklist ainda não foi compilada ou testada. As referências e a preparação do conteúdo não equivalem a confirmação visual de alinhamento, desempenho ou persistência. Essas conferências ficam com o usuário. Uma futura mídia adicional para o novo passo deve mostrar os documentos de início ou o uso da lâmpada; nenhuma mídia nova foi incluída sem condições de uso estabelecidas.

Registro histórico anterior à montagem inicial: o debug então existente continha a ampliação de Skellige para **721 pontos**. Vite preparou 161 módulos em 1,76 s; Tauri terminou em `dev [unoptimized + debuginfo]` em 10,89 s, sem testes ou instalador. A primeira tentativa restrita do Vite não resolveu o plugin React; a repetição com acesso às dependências existentes concluiu, sem instalar pacotes. Depois, Kaer Morhen inicial também recebeu debug solicitado, com 163 módulos preparados em 2,18 s e Tauri em 12,26 s, sem testes. O executável atual contém os 64 pontos iniciais, mas não as descrições/checklist da revisão de receitas. A situação atual está em [Receitas do Lobo](receitas-do-lobo-em-kaer-morhen.md#manutenção-e-estado-da-entrega). Não compilar novamente sem pedido; quando solicitado, usar o procedimento debug documentado, sem testes ou release.

Para a conferência futura do usuário: selecionar Kaer Morhen, observar o contador 64, buscar Lambert/Igni/Berengar, conferir os mesmos ícones no resultado e terreno, navegar até as bordas PNG com zoom afastado e usar Centralizar/tela cheia. Conferir os vínculos do checklist opcional, carta e aliados nos dois sentidos; marcar/reabrir/desmarcar um ponto e comparar os perfis. O roteiro não autoriza o próximo chat a executar testes. Nenhum push ou publicação foi realizado.

## Commits locais

- `3e68ffe` — prepara as 64 posições, os nomes selecionados, a cartografia, os textos, o gerador e a atribuição.
- `05db464` — integra a quarta região, a CSP, o passo, a carta e os vínculos ao checklist opcional e aos itens anteriores.

A documentação é registrada separadamente. Não usar esses commits como indicação de testes ou compilação.
