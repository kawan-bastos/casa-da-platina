# Atlas de Elden Ring

O mapa `1.8.1` reúne 4.563 marcadores, incluindo 179 ligados ao roteiro da platina. A superfície das Terras Intermédias e o Reino das Sombras mantêm uma carta 2D contínua cada. As grandes áreas subterrâneas compartilham uma carta. **Leyndell, Capital em Cinzas** tem uma carta própria para o estado da capital após Maliketh. [Dados do mapa](../conteudo/mapa-elden-ring.json) · [Catálogo](../conteudo/catalogo-dos-guias.json)

| Carta | Marcadores |
| --- | ---: |
| Terras Intermédias | 3.019 |
| Subterrâneo das Terras Intermédias | 366 |
| Leyndell, Capital em Cinzas | 65 |
| Reino das Sombras · DLC | 1.113 |
| **Total** | **4.563** |

## Cobertura e navegação

Os pontos incluem Graças, masmorras e suas entradas, prisões eternas, mausoléus e caixões de duplicação, chefes, encontros noturnos, duelos, invasões, personagens e mercadores. As coletas incluem armas, escudos, armaduras, talismãs, magias, encantamentos, cinzas, pedras de forja, melhorias, chaves e fragmentos do mapa. A DLC inclui os cinco fragmentos do mapa, as 50 unidades de Fragmentos da Umbrárvore em 46 posições e as 25 Cinzas Espirituais Reverenciadas em 23 posições. [Mapa do jogo base](mapa-de-limgrave.md) · [Mapa da DLC](mapa-do-reino-das-sombras.md)

**Camadas** controla as categorias. O zoom revela os marcadores mais densos à medida que a câmera se aproxima. A busca na carta selecionada encontra os pontos mesmo quando a categoria está desativada ou o nível de zoom ainda não os mostra. Selecionar o resultado centraliza e aproxima a posição. Masmorras comuns continuam na carta em que ficam suas entradas, com os pontos internos projetados nessa mesma carta quando há dados. [Sistema de mapas](sistema-de-mapas.md)

Os marcadores mantêm IDs e coordenadas. O passo de Mohg abre o Casulo do Empíreo e o cartão do casulo liga o Palácio de Mohgwyn ao Reino das Sombras. O marcador de Maliketh leva à capital em cinzas. Nessa carta, o roteiro aponta para Gideon, Hoarah Loux, a Bênção da Térvore +2, o acesso a Radagon e à Fera Prístina e as decisões em Marika Fraturada. A carta da DLC inclui as duas lutas de dragões do Pico Dentado, o duelo de Dane da Folha Seca, as duas invasões de Queelign, a Torre de Rabbath e a Igreja da Bênção. [Rota de Igon](https://www.pcgamer.com/games/rpg/elden-ring-igon-quest/) · [Missões e encontros da DLC](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-guide/) · [Torre de Rabbath](https://www.neoseeker.com/elden-ring-shadow-of-the-erdtree/walkthrough/Scadu_Altus_-_East)

## Coordenadas e limites da cobertura

As posições do ER 100% entram no plano da carta com `x = lng` e `y = -lat`. Para os levantamentos com outros sistemas de coordenadas, o gerador calibra a projeção com Graças em comum e usa ajustes próprios por área, incluindo Farum Azula. Pontos internos podem se sobrepor em níveis diferentes. Nos registros de posição móvel, a carta indica o local documentado do encontro. Quando a arena isolada não tem posição utilizável, o ponto do acesso pode indicar o início do combate.

A versão `1.8.0` retirou 6.137 saques de inimigos comuns, 2.051 consumíveis e materiais de fabricação, e 60 pilhas de munição que apareciam na camada de armas. A cobertura depende das fontes e a conferência das posições projetadas durante a partida está pendente. [Verificações de versão](verificacoes-de-versao.md#recorte-do-mapa-de-elden-ring--20-de-dezembro-de-2026)

## Fontes e manutenção

- **ER 100%** fornece os blocos de cartografia e as coordenadas de áreas, Graças e coletas. A cartografia é de FromSoftware e Bandai Namco. Os blocos do Fextralife são carregados na origem pelas camadas `overworld`, `underground`, `ashen` e `dlc`. [Revisão dos dados](https://github.com/aether-auto/er-guide/tree/7f24d64d3631ef4d549f56b42d4c3e3817a269fa) · [Proveniência dos blocos](https://github.com/aether-auto/er-guide/blob/main/public/tiles/README.md)
- **Elden Ring Compass**, **EldenRing_MapInteractive** e o levantamento de Graças de **jw-ofs** complementam as posições com chefes, NPCs, itens, recompensas e entradas de masmorras, e servem para calibrar as projeções. [Elden Ring Compass](https://github.com/EthanShoeDev/elden-ring-compass/tree/43ea2265e0fc4afdbba4443eb3c21d2eec8c0556/packages/data/src/generated) · [CreateDDy](https://github.com/CreateDDy/EldenRing_MapInteractive/tree/d91f0369e688baf8a2b92ed6c68b7c9b0f234192/DATA) · [Licença MIT de CreateDDy](../public/licencas/mapa-elden-ring-createddy.txt) · [Levantamento de Graças](https://github.com/jw-ofs/elden-ring-map/blob/main/markers.js)
- Os nomes em português aproveitam as correspondências do jogo por ID e a revisão editorial. Pontos sem tradução identificada podem aparecer com o nome em inglês. [Referência de nomes por idioma](https://github.com/elden-ring-data/msg/tree/4bbba478e478e9018d0293e0b18cd8cf706199e9)

O gerador usa o mapa versionado como base, preserva os pontos editoriais e recria as entradas com prefixo `atlas-`. A importação de coletas inclui equipamentos, melhorias e itens-chave e descarta as listas de saque de inimigos comuns, os consumíveis e a munição. Execute-o a partir da raiz do projeto e escreva primeiro em um caminho separado para revisar as diferenças. [Gerador](../scripts/gerar-mapa-exploracao-elden-ring.mjs)

```sh
node scripts/gerar-mapa-exploracao-elden-ring.mjs pasta-er-guide pasta-atlas mapa-proposto.json
```

Na primeira pasta, coloque `map-extras.json` e `items.json` de `data/` do ER 100%. Na segunda, use `compass-<nome>.ts` para `bosses`, `markers`, `world-map-legacy-conv`, `placements`, `goods`, `weapons`, `armor`, `talismans` e `ashes-of-war` do Compass. Para o levantamento de CreateDDy, o caminho do arquivo vira nome com hífens e prefixo `cd-`, como `cd-DATA-locations-graces.json`, mantendo a extensão. São usados `locations/graces`, `locations/dungeons`, `locations/evergaols`, `locations/mausoleum`, `locations/mausoleum_coffin`, `enemies/night_boss` e `npc/merchant`. Salve os `item.msgbnd.dcx.json` de `engus` e `porbr` como `msg-engus-item.json` e `msg-porbr-item.json` também na segunda pasta.
