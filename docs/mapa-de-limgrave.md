# Mapa de Limgrave em Elden Ring

## Cobertura da primeira edição

O mapa `1.1.0` mostra a cartografia 2D do jogo com 19 locais da rota da platina. O recorte inclui Limgrave Oeste e Leste, a Colina da Tormenta, o Castelo Tempesvéu e a entrada da Torre Divina. O Poço do Rio Siofra, a rota de Nokron e a Ponte do Sacrifício indicam por onde sair da região. A Península das Lágrimas e os interiores subterrâneos ficam para outras etapas. [Dados dos marcadores](../conteudo/mapa-elden-ring.json)

| Locais | Passos relacionados |
| --- | --- |
| Primeiro Passo, Igreja de Elleh, Frente do Portão e fragmento oeste | Acordo de Melina e liberação de Torrent |
| Túnel de Limgrave, Cabana da Colina da Tormenta e Terceira Igreja de Marika | Preparação de arma, frascos e cinzas |
| Graça Túnel do Castelo, arena de Margit, portão principal e arena de Godrick | Convite à Mesa-Redonda, perdível de Margit e travessia de Tempesvéu |
| Ponte da Torre de Limgrave e Torre Divina | Restauração da Grande Runa de Godrick |
| Ponte do Sacrifício, Poço do Rio Siofra e Graça oeste do Forte Haight | Início da rota de Morne, acesso aos pilares de Siofra e ponto de partida para a cratera de Nokron |
| Forte Haight, Ruínas do Posto e Cabana do Mestre da Guerra | Metade esquerda do Medalhão de Dectus, diálogo com Sellen e alternativa de Bernahl para o Cetro do Devorador |

## Cartografia, referências e créditos

O aplicativo carrega blocos de 256 px da cartografia de superfície de FromSoftware e Bandai Namco, servidos pelo guia comunitário ER 100% a partir do Fextralife. O recorte de Limgrave usa o mesmo visualizador Leaflet empregado em The Witcher 3, com projeção plana e numeração XYZ. O terreno é carregado na origem, junto com a atribuição. A licença MIT do código do ER 100% é distinta dos direitos das imagens do jogo. A disponibilidade da origem foi conferida na página pública. [Mapa hospedeiro](https://aether-auto.github.io/er-guide/#/region/limgrave) · [Proveniência dos blocos](https://github.com/aether-auto/er-guide/blob/main/public/tiles/README.md) · [Fextralife](https://eldenring.wiki.fextralife.com/Interactive_Map)

Os pares `x` e `y` passaram a usar o plano da cartografia de superfície. `x` vai para leste e `y` para sul, com origem no canto superior esquerdo do plano de 256 × 256 no zoom zero. Os IDs das marcações e dos passos foram preservados. O ponto para Nokron marca a Graça oeste do Forte Haight, com instruções para localizar a cratera após Radahn. Os quatro símbolos de categoria e as descrições são da Casa da Platina. O MapGenie foi indicado como referência, mas sua abertura ficou bloqueada durante a consulta. [Coordenadas de locais](https://github.com/aether-auto/er-guide/blob/main/data/map-extras.json) · [Coordenadas do fragmento](https://github.com/aether-auto/er-guide/blob/main/data/items.json) · [Localização da cratera](https://progameguides.com/elden-ring/elden-ring-where-does-the-falling-star-land-after-defeating-general-radahn/) · [MapGenie](https://mapgenie.io/elden-ring/maps/the-lands-between)

## Integração com o guia

- O catálogo registra o mapa `1.1.0` separadamente do guia `1.0.1`. A ficha oferece **Mapa interativo** como quarta aba. A próxima compilação a partir destes fontes já incluirá os marcadores e os símbolos. O terreno precisa de conexão com a origem remota. O catálogo da Casa da Platina pode carregar revisões futuras em aplicativos que já leem o terreno plano da ficha genérica. [Catálogo](../conteudo/catalogo-dos-guias.json) · [Mapas incluídos](../src/mapas-oficiais-incluidos.ts) · [Publicação da ficha genérica](publicar-guias-no-github-pages.md#adicionar-um-mapa-à-ficha-genérica)
- No roteiro, **Ver locais deste passo no mapa** leva ao ponto selecionado. **Locais deste capítulo no mapa** reúne os locais dos passos. O cartão de cada marcador oferece **Ver no roteiro** para abrir o passo correspondente. Os grupos de conquistas e as linhas de checklist recebem links a partir das relações registradas no próprio marcador. [Vínculos no roteiro](../src/interface-do-guia-oficial.tsx) · [Cartões do mapa](../src/mapa-da-ficha-oficial.tsx)
- **Graças**, **Chefes**, **Coletas e preparação** e **Locais e acessos** usam o filtro e a busca da aba compartilhada. A marcação de ponto fica separada por jogo e edição. Os vínculos exibem um desbloqueio ou uma coleta quando a ficha já tem essa informação. Marcar um ponto visitado afeta o contador do mapa. [Estado da ficha e do mapa](../src/mapa-da-ficha-oficial.tsx)
- Em ampliações, mantenha os identificadores dos pontos e dos passos. Cada recorte declara seus limites no mesmo plano da fonte. Ao trocar o plano, confira de novo as coordenadas e incremente a versão do mapa. [Formato do mapa](../src/mapa-online.ts)

## Estado da conferência

As posições foram cruzadas com a referência da mesma cartografia. Ficam pendentes no aplicativo a navegação de ida e volta, o foco no cartão e no passo, a leitura em janela estreita, os filtros e a persistência ao alternar edições. O alinhamento com os locais dentro do jogo também aguarda conferência. A entrega foi feita em commits locais, sem compilação, testes, abertura do aplicativo, push ou publicação. [Verificações de versão](verificacoes-de-versao.md#cartografia-2d-de-limgrave--20-de-dezembro-de-2026)
