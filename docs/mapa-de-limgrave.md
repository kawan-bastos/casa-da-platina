# Mapa das Terras Intermédias em Elden Ring

## Cobertura da superfície e dos pontos

O mapa `1.2.0` reúne toda a superfície do jogo base em uma vista 2D contínua. É possível navegar de Limgrave à Península das Lágrimas, Liurnia, Caelid e às demais regiões da superfície arrastando o terreno ou usando o zoom. A cobertura editorial atual é de 19 pontos em Limgrave, incluindo Tempesvéu, a Torre Divina e as entradas para áreas vizinhas. Os interiores subterrâneos e o Reino das Sombras ficam fora desta vista. [Dados do mapa](../conteudo/mapa-elden-ring.json)

| Locais | Passos relacionados |
| --- | --- |
| Primeiro Passo, Igreja de Elleh, Frente do Portão e fragmento oeste | Acordo de Melina e liberação de Torrent |
| Túnel de Limgrave, Cabana da Colina da Tormenta e Terceira Igreja de Marika | Preparação de arma, frascos e cinzas |
| Graça Túnel do Castelo, arena de Margit, portão principal e arena de Godrick | Convite à Mesa-Redonda, perdível de Margit e travessia de Tempesvéu |
| Ponte da Torre de Limgrave e Torre Divina | Restauração da Grande Runa de Godrick |
| Ponte do Sacrifício, Poço do Rio Siofra e Graça oeste do Forte Haight | Início da rota de Morne, acesso aos pilares de Siofra e ponto de partida para a cratera de Nokron |
| Forte Haight, Ruínas do Posto e Cabana do Mestre da Guerra | Metade esquerda do Medalhão de Dectus, diálogo com Sellen e alternativa de Bernahl para o Cetro do Devorador |

## Cartografia, referências e créditos

O aplicativo carrega blocos de 256 px da cartografia de superfície de FromSoftware e Bandai Namco, servidos pelo guia comunitário ER 100% a partir do Fextralife. O mapa usa o mesmo visualizador Leaflet empregado em The Witcher 3, com projeção plana e numeração XYZ. O terreno é carregado na origem, junto com a atribuição. A licença MIT do código do ER 100% é distinta dos direitos das imagens do jogo. A disponibilidade da origem foi conferida na página pública. [Mapa hospedeiro](https://aether-auto.github.io/er-guide/#/region/limgrave) · [Proveniência dos blocos](https://github.com/aether-auto/er-guide/blob/main/public/tiles/README.md) · [Fextralife](https://eldenring.wiki.fextralife.com/Interactive_Map)

Os pares `x` e `y` usam o plano original da superfície. `x` vai para leste e `y` para sul, com origem no canto superior esquerdo do plano de 256 × 256 no zoom zero. A expansão usa toda essa extensão e preserva as coordenadas e os IDs das marcações e dos passos existentes. O ponto para Nokron marca a Graça oeste do Forte Haight, com instruções para localizar a cratera após Radahn. Os quatro símbolos de categoria e as descrições são da Casa da Platina. [Coordenadas de locais](https://github.com/aether-auto/er-guide/blob/main/data/map-extras.json) · [Coordenadas do fragmento](https://github.com/aether-auto/er-guide/blob/main/data/items.json) · [Localização da cratera](https://progameguides.com/elden-ring/elden-ring-where-does-the-falling-star-land-after-defeating-general-radahn/)

## Integração com o guia

- O catálogo registra o mapa `1.2.0` separadamente do guia `1.0.1`. A quarta aba **Mapa interativo** abre as Terras Intermédias com a superfície inteira enquadrada e sem seletor de região. **Centralizar** volta à visão geral. Ao abrir um ponto pelo roteiro ou pela busca, o mapa aproxima até a área correspondente. O terreno precisa de conexão com a origem remota. [Catálogo](../conteudo/catalogo-dos-guias.json) · [Mapas incluídos](../src/mapas-oficiais-incluidos.ts) · [Visualizador](../src/mapa-da-regiao.tsx)
- No roteiro, **Ver locais deste passo no mapa** leva ao ponto selecionado. **Locais deste capítulo no mapa** reúne os locais dos passos. O cartão de cada marcador oferece **Ver no roteiro** para abrir o passo correspondente. Os grupos de conquistas e as linhas de checklist recebem links a partir das relações registradas no próprio marcador. [Vínculos no roteiro](../src/interface-do-guia-oficial.tsx) · [Cartões do mapa](../src/mapa-da-ficha-oficial.tsx)
- **Graças**, **Chefes**, **Coletas e preparação** e **Locais e acessos** usam o filtro e a busca da aba compartilhada. A marcação de ponto fica separada por jogo e edição. Os vínculos exibem um desbloqueio ou uma coleta quando a ficha já tem essa informação. Marcar um ponto visitado afeta o contador do mapa. [Estado da ficha e do mapa](../src/mapa-da-ficha-oficial.tsx)
- Acrescente os pontos das outras áreas da superfície ao mesmo mapa. Os IDs dos marcadores e dos passos são as referências de navegação e progresso. A posição de cada ponto usa o mesmo plano da fonte. [Formato do mapa](../src/mapa-online.ts)

## Estado da conferência

Os 19 marcadores foram preservados no mesmo plano. Ficam pendentes no aplicativo o enquadramento inicial e após redimensionamento, **Centralizar**, os links, os filtros e a persistência ao alternar edições. A entrega foi feita em commits locais, sem compilação, testes, abertura do aplicativo, push ou publicação. [Verificações de versão](verificacoes-de-versao.md#mapa-contínuo-de-elden-ring--20-de-dezembro-de-2026)
