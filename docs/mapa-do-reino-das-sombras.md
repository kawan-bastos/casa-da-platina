# Mapa do Reino das Sombras em Elden Ring

O mapa `1.8.1` reúne 1.113 marcadores em **Reino das Sombras · DLC**, no seletor **Mapa** da aba **Mapa interativo**. *Shadow of the Erdtree* usa uma única carta 2D contínua. **Centralizar** encaixa o enquadramento da carta na janela e o controle de zoom permite mais um passo de afastamento. Os marcadores têm busca, filtros e marcação de visita por edição. O roteiro de platina e a lista de conquistas têm o escopo do jogo base. [Atlas de Elden Ring](atlas-de-elden-ring.md) · [Dados do mapa](../conteudo/mapa-elden-ring.json)

## Como chegar

No jogo, com a expansão instalada, derrote Radahn, Flagelo Estelar, e Mohg, Lorde do Sangue. Depois, toque o braço no Casulo do Empíreo, em Mohgwyn. Na Casa da Platina, o passo de Mohg mostra o Casulo do Empíreo em **Ver locais deste passo no mapa**. O cartão da arena de Mohg também abre o casulo, que leva à primeira Graça da Planície Sepulcral na carta da DLC. O cartão de chegada tem um link de retorno. [Instruções da Bandai Namco](https://en.bandainamcoent.eu/elden-ring/news/elden-ring-how-enter-the-realm-of-shadow)

## Marcadores da expansão

| Categoria | Cobertura |
| --- | --- |
| Graças e acessos | 115 Graças e 54 marcadores de acesso ou referência. As camadas de masmorras e mausoléus complementam as entradas dos quatro Mausoléus Sem Nome, das três catacumbas, das três prisões, das três forjas e da Caverna da Foz do Rio. [Rotas da DLC](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-walkthrough/) · [Entradas das masmorras](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-dungeon-locations/) |
| Chefes | 60 marcadores de combate. Incluem os dez chefes de lembrança, Bayle, Jori, Senessax, o Leão Dançante de Rauh, os três Dragões da Chama Fantasma, os dois Cavaleiros da Morte, os oito Golems da Fornalha, duelos e invasões. [Chefes de lembrança](https://www.gamesradar.com/games/action-rpg/shadow-of-the-erdtree-remembrance-bosses/) · [Chefes opcionais](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-bosses/) · [Golems e lágrimas](https://eldenring.wiki.gg/wiki/Wickerman) |
| Fragmentos do mapa | Cinco monólitos das cartas da Planície Sepulcral, Altus de Scadu, Ruínas de Rauh, Litoral Sul e Abismo. [Referências das coordenadas](https://github.com/aether-auto/er-guide/blob/main/data/items.json) |
| Fragmentos da Umbrárvore | 50 unidades em 46 posições. Os quatro marcadores com **×2** identificam as coletas duplas. As cinco unidades do Cálice têm pontos próprios. [Locais e quantidades](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-all-scadutree-fragment-locations/) |
| Cinzas Espirituais Reverenciadas | 25 unidades em 23 posições. Os dois marcadores com **×2** identificam as coletas duplas. [Locais e quantidades](https://www.pushsquare.com/guides/all-revered-spirit-ash-locations-in-elden-ring-shadow-of-the-erdtree) |

A carta marca a luta contra um Dragão do Pico Dentado e, adiante, a luta contra a dupla. Registra o duelo com Dane da Folha Seca nas Ruínas de Moorth, as invasões de Queelign em Belurat e na Igreja da Cruzada, a Torre de Rabbath e a Igreja da Bênção. Cavernas, forjas, prisões e catacumbas permanecem na carta da DLC. Entradas e posições projetadas de chefes podem ter marcadores próprios. As camadas incluem equipamentos, magias e coletas de melhorias. [Rota do Pico Dentado](https://www.pcgamer.com/games/rpg/elden-ring-igon-quest/) · [Missões e áreas da DLC](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-guide/) · [Torre de Rabbath](https://www.neoseeker.com/elden-ring-shadow-of-the-erdtree/walkthrough/Scadu_Altus_-_East)

## Cartografia e manutenção

A fonte `reino-das-sombras` usa o caminho `dlc/{z}/{x}/{y}.webp` do ER 100%, com blocos nativos de 0 a 6. A cartografia é de FromSoftware e Bandai Namco e os blocos são servidos pelo ER 100% a partir do Fextralife. O aplicativo carrega os blocos na origem. A configuração do Tauri permite esse caminho específico. [Proveniência dos blocos](https://github.com/aether-auto/er-guide/blob/main/public/tiles/README.md) · [Configuração do Tauri](../src-tauri/tauri.conf.json)

Os marcadores do ER 100% usam a fonte com código `dlc` e a conversão `x = lng`, `y = -lat`. O atlas complementa as posições com outros levantamentos calibrados pelas Graças. Os IDs editoriais da DLC começam com `dlc-` e os pontos importados com `atlas-`. Os links usam `destinosNoMapa`, inclusive na travessia de Mohgwyn ao Reino das Sombras. [Fontes e projeções](atlas-de-elden-ring.md#fontes-e-manutenção)

## Estado da conferência

A leitura dos dados confirmou o total de pontos e a preservação dos IDs, coordenadas e destinos dos links dos marcadores mantidos. Ficam pendentes a conferência visual e durante a partida, a navegação por teclado e a persistência no aplicativo. [Verificações de versão](verificacoes-de-versao.md#vínculos-do-guia-e-do-mapa-de-elden-ring--20-de-dezembro-de-2026)
