# Mapa do Reino das Sombras em Elden Ring

O mapa `1.5.0` inclui **Reino das Sombras · DLC** no seletor **Mapa** da aba **Mapa interativo**. O território de *Shadow of the Erdtree* usa uma única vista 2D contínua. **Centralizar** encaixa a área dos marcadores na janela e permite mais um passo de afastamento. Os marcadores da expansão têm busca, filtros e marcação de visita por edição. O roteiro de platina e a lista de conquistas continuam com o escopo do jogo base. [Dados do mapa](../conteudo/mapa-elden-ring.json) · [Mapa do jogo base](mapa-de-limgrave.md)

## Como chegar

No jogo, com a expansão instalada, derrote Radahn, Flagelo Estelar, e Mohg, Lorde do Sangue. Depois, toque o braço no Casulo do Empíreo, em Mohgwyn. Na Casa da Platina, o cartão da arena de Mohg abre o marcador do casulo, que leva à primeira Graça da Planície Sepulcral na carta da DLC. O cartão de chegada tem um link de retorno. [Instruções da Bandai Namco](https://en.bandainamcoent.eu/elden-ring/news/elden-ring-how-enter-the-realm-of-shadow)

## Marcadores da expansão

| Categoria | Cobertura |
| --- | --- |
| Graças e acessos | 37 Graças e 13 acessos e locais de referência. Os links orientam os caminhos de Ensis a Altus de Scadu, da Fortaleza das Sombras a Rauh e ao Bosque Abissal, do Rio Ellac à Costa Cerúlea e do Poço do Dragão ao Pico Dentado. [Rotas da DLC](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-walkthrough/) · [Caminhos entre áreas](https://www.gamesradar.com/games/action-rpg/shadow-of-the-erdtree-unlock-map-regions-areas/) |
| Chefes | 12 marcadores, com os dez chefes de lembrança da DLC, Bayle e a saída da luta de Jori para o Bosque Abissal. A entrada do Mausoléu Sem Nome Ocidental também indica o Cavaleiro da Prisão Negra. [Chefes de lembrança](https://www.gamesradar.com/games/action-rpg/shadow-of-the-erdtree-remembrance-bosses/) · [Rota do Bosque Abissal](https://www.pushsquare.com/guides/elden-ring-how-to-reach-abyssal-woods) |
| Fragmentos do mapa | Cinco monólitos das cartas da Planície Sepulcral, Altus de Scadu, Ruínas de Rauh, Litoral Sul e Abismo. [Referências das coordenadas](https://github.com/aether-auto/er-guide/blob/main/data/items.json) |
| Fragmentos da Umbrárvore | 50 unidades em 46 posições. Os quatro marcadores com **×2** identificam as coletas duplas. As cinco unidades do Cálice têm pontos próprios. [Locais e quantidades](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-all-scadutree-fragment-locations/) |
| Cinzas Espirituais Reverenciadas | 25 unidades em 23 posições. Os dois marcadores com **×2** identificam as coletas duplas. [Locais e quantidades](https://www.pushsquare.com/guides/all-revered-spirit-ash-locations-in-elden-ring-shadow-of-the-erdtree) |

São 136 marcadores na carta da DLC e um novo ponto de acesso na carta subterrânea do jogo base. Os cartões explicam a altura e o caminho quando duas áreas se sobrepõem, como a base e a parte alta de Rauh. A Igreja do Broto orienta sobre as missões de NPC antes do uso da Árvore Seladora. Cavernas e catacumbas usam a mesma carta, com entradas ou pontos do percurso. Armas, armaduras, masmorras menores e missões secundárias têm cobertura seletiva. [Rotas e ponto de passagem para Enir-Ilim](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-walkthrough/)

## Cartografia e manutenção

A fonte `reino-das-sombras` usa o caminho `dlc/{z}/{x}/{y}.webp` do ER 100%, com blocos nativos de 0 a 6. A cartografia é de FromSoftware e Bandai Namco e os blocos são servidos pelo ER 100% a partir do Fextralife. O aplicativo carrega os blocos na origem. A configuração do Tauri permite esse caminho específico. [Proveniência dos blocos](https://github.com/aether-auto/er-guide/blob/main/public/tiles/README.md) · [Configuração do Tauri](../src-tauri/tauri.conf.json)

Os marcadores usam as coordenadas da fonte com código `dlc` e a conversão `x = lng`, `y = -lat`. Os IDs próprios da DLC começam com `dlc-`. Graças, entradas e chefes usam as categorias compartilhadas, e as três coleções têm filtros próprios. Os links entre marcadores usam `destinosNoMapa`, inclusive na travessia de Mohgwyn ao Reino das Sombras. [Locais e Graças](https://github.com/aether-auto/er-guide/blob/main/data/map-extras.json) · [Coordenadas dos itens](https://github.com/aether-auto/er-guide/blob/main/data/items.json)

## Estado da conferência

Foram conferidos por leitura as posições, os IDs, os vínculos e as quantidades das coletas. Blocos da cartografia estão disponíveis na origem. A renderização, a conferência das posições durante a partida, os links por teclado e a persistência no aplicativo ficam pendentes. [Verificações de versão](verificacoes-de-versao.md#mapa-do-reino-das-sombras-em-elden-ring--20-de-dezembro-de-2026)
