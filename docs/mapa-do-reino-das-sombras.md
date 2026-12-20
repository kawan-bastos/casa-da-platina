# Mapa do Reino das Sombras em Elden Ring

O mapa `1.6.0` reúne 193 marcadores em **Reino das Sombras · DLC**, no seletor **Mapa** da aba **Mapa interativo**. O território de *Shadow of the Erdtree* usa uma única vista 2D contínua. **Centralizar** encaixa a área dos marcadores na janela e o controle de zoom permite mais um passo de afastamento. Os marcadores da expansão têm busca, filtros e marcação de visita por edição. O roteiro de platina e a lista de conquistas têm o escopo do jogo base. [Dados do mapa](../conteudo/mapa-elden-ring.json) · [Mapa do jogo base](mapa-de-limgrave.md)

## Como chegar

No jogo, com a expansão instalada, derrote Radahn, Flagelo Estelar, e Mohg, Lorde do Sangue. Depois, toque o braço no Casulo do Empíreo, em Mohgwyn. Na Casa da Platina, o cartão da arena de Mohg abre o marcador do casulo, que leva à primeira Graça da Planície Sepulcral na carta da DLC. O cartão de chegada tem um link de retorno. [Instruções da Bandai Namco](https://en.bandainamcoent.eu/elden-ring/news/elden-ring-how-enter-the-realm-of-shadow)

## Marcadores da expansão

| Categoria | Cobertura |
| --- | --- |
| Graças e acessos | 41 Graças e 28 acessos e locais de referência. A cobertura inclui os quatro Mausoléus Sem Nome, as três catacumbas, as três prisões, as três forjas e a Caverna da Foz do Rio. [Rotas da DLC](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-walkthrough/) · [Entradas das masmorras](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-dungeon-locations/) |
| Chefes | 50 marcadores de combate, incluindo os dez chefes de lembrança, Bayle, Jori, Senessax, o Leão Dançante de Rauh, os três Dragões da Chama Fantasma, os dois Cavaleiros da Morte e os oito Golems da Fornalha. [Chefes de lembrança](https://www.gamesradar.com/games/action-rpg/shadow-of-the-erdtree-remembrance-bosses/) · [Chefes opcionais](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-bosses/) · [Golems e lágrimas](https://eldenring.wiki.gg/wiki/Wickerman) |
| Fragmentos do mapa | Cinco monólitos das cartas da Planície Sepulcral, Altus de Scadu, Ruínas de Rauh, Litoral Sul e Abismo. [Referências das coordenadas](https://github.com/aether-auto/er-guide/blob/main/data/items.json) |
| Fragmentos da Umbrárvore | 50 unidades em 46 posições. Os quatro marcadores com **×2** identificam as coletas duplas. As cinco unidades do Cálice têm pontos próprios. [Locais e quantidades](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-all-scadutree-fragment-locations/) |
| Cinzas Espirituais Reverenciadas | 25 unidades em 23 posições. Os dois marcadores com **×2** identificam as coletas duplas. [Locais e quantidades](https://www.pushsquare.com/guides/all-revered-spirit-ash-locations-in-elden-ring-shadow-of-the-erdtree) |

Os 57 pontos desta ampliação incluem 19 Graças, entradas e referências, e 38 marcadores de combate. A carta registra a Graça da Grande Escadaria como caminho para o Leão Dançante de Rauh, a Costa Cerúlea, Oeste, como partida para a ilha de Ranah e o Rio dos Reclusos, Jusante, como referência para o mausoléu de Rakshasa. Cavernas e catacumbas ficam na mesma carta, com links entre a entrada e a posição projetada do chefe quando há dados separados. O ponto das Sentinelas das Terras Interiores representa o trecho dos dois encontros. A cobertura de itens de equipamento, duelos e invasões é seletiva. [Grande Escadaria de Rauh](https://eip.gg/elden-ring/guides/ancient-ruins-of-rauh/) · [Ilha do mausoléu](https://www.neoseeker.com/elden-ring-shadow-of-the-erdtree/walkthrough/Cerulean_Coast) · [Mausoléu Oriental](https://eldenring.wiki.gg/wiki/Eastern_Nameless_Mausoleum)

## Cartografia e manutenção

A fonte `reino-das-sombras` usa o caminho `dlc/{z}/{x}/{y}.webp` do ER 100%, com blocos nativos de 0 a 6. A cartografia é de FromSoftware e Bandai Namco e os blocos são servidos pelo ER 100% a partir do Fextralife. O aplicativo carrega os blocos na origem. A configuração do Tauri permite esse caminho específico. [Proveniência dos blocos](https://github.com/aether-auto/er-guide/blob/main/public/tiles/README.md) · [Configuração do Tauri](../src-tauri/tauri.conf.json)

Os marcadores usam as coordenadas da fonte com código `dlc` e a conversão `x = lng`, `y = -lat`. Para os chefes opcionais, as posições vêm das recompensas da luta na fonte. Os IDs próprios da DLC começam com `dlc-`. Graças, entradas e chefes usam as categorias compartilhadas, e as três coleções têm filtros próprios. Os links entre marcadores usam `destinosNoMapa`, inclusive na travessia de Mohgwyn ao Reino das Sombras. [Locais, Graças e pedras de forja](https://github.com/aether-auto/er-guide/blob/main/data/map-extras.json) · [Coordenadas das recompensas](https://github.com/aether-auto/er-guide/blob/main/data/items.json)

## Estado da conferência

Foram conferidos por leitura as posições, os IDs e os destinos dos links. A conferência visual e durante a partida, a navegação por teclado e a persistência no aplicativo ficam pendentes. [Verificações de versão](verificacoes-de-versao.md#chefes-e-acessos-opcionais-de-shadow-of-the-erdtree--20-de-dezembro-de-2026)
