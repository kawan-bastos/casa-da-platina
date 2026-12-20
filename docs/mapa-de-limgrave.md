# Mapa de Limgrave em Elden Ring

## Cobertura da primeira edição

O mapa `1.0.0` reúne 19 locais relacionados à rota da platina. O recorte inclui a superfície de Limgrave, os acessos da Colina da Tormenta e do Castelo Tempesvéu e a entrada da Torre Divina. O Poço do Rio Siofra, a cratera de Nokron e a Ponte do Sacrifício indicam por onde sair da região. Os interiores subterrâneos e a Península das Lágrimas ficam para outras etapas. [Dados dos marcadores](../conteudo/mapa-elden-ring.json)

| Locais | Passos relacionados |
| --- | --- |
| Primeiro Passo, Igreja de Elleh, Frente do Portão e fragmento oeste | Acordo de Melina e liberação de Torrent |
| Túnel de Limgrave, Cabana da Colina da Tormenta e Terceira Igreja de Marika | Preparação de arma, frascos e cinzas |
| Graça Túnel do Castelo, arena de Margit, portão principal e arena de Godrick | Convite à Mesa-Redonda, perdível de Margit e travessia de Tempesvéu |
| Ponte da Torre de Limgrave e Torre Divina | Restauração da Grande Runa de Godrick |
| Ponte do Sacrifício, Poço do Rio Siofra e cratera de Nokron | Início da rota de Morne, acesso aos pilares de Siofra e descida a Nokron |
| Forte Haight, Ruínas do Posto e Cabana do Mestre da Guerra | Metade esquerda do Medalhão de Dectus, diálogo com Sellen e alternativa de Bernahl para o Cetro do Devorador |

## Cartografia, referências e créditos

A imagem de 1.440 × 900 px e os quatro símbolos de categoria são ilustrações originais da Casa da Platina. O esquema orienta por norte, caminhos principais e posição relativa dos pontos. Os pares `x` e `y` são posições em pixels nessa ilustração, com origem no canto superior esquerdo. Distâncias, relevo, traçado de caminhos e contornos são esquemáticos. Use os marcos descritos nos cartões e no roteiro para encontrar a entrada ou a arena no jogo. [Imagem do mapa](../conteudo/midias/elden-ring/limgrave-esquema-v1.png)

O mapa do Fextralife foi consultado visualmente para observar a divisão entre superfície e subsolo, as camadas de locais e a distribuição regional. A abertura do MapGenie foi bloqueada na consulta. Os pontos foram selecionados pelo roteiro da Casa da Platina e as orientações foram cruzadas com fontes independentes. O pacote contém descrições próprias e arte própria. A consulta permaneceu sem autorização confirmada para incluir o terreno ou os ícones de terceiros. [Fextralife](https://eldenring.wiki.fextralife.com/Interactive_Map) · [MapGenie](https://mapgenie.io/elden-ring/maps/the-lands-between) · [Limgrave, PowerPyx](https://www.powerpyx.com/elden-ring-limgrave-walkthrough/) · [Tempesvéu, PowerPyx](https://www.powerpyx.com/elden-ring-stormveil-castle-walkthrough/) · [Percurso em português, Games Ever](https://gamesever.com.br/elden-ring-detonado-completo-guia-de-platina/) · [Mapa regional, Gamer Guides](https://www.gamerguides.com/elden-ring/maps/elden-ring-map/limgrave)

## Integração com o guia

- O catálogo registra o mapa `1.0.0` separadamente do guia `1.0.1`. A ficha oferece **Mapa interativo** como quarta aba. A primeira versão do mapa, a cartografia e os símbolos estão incluídos nos fontes do aplicativo. Um novo debug poderá abrir essa versão sem depender de uma publicação no GitHub Pages. Quando o catálogo publicado oferecer uma revisão mais nova, a mesma ficha poderá carregá-la. [Catálogo](../conteudo/catalogo-dos-guias.json) · [Mapas incluídos](../src/mapas-oficiais-incluidos.ts) · [Publicação da ficha genérica](publicar-guias-no-github-pages.md#adicionar-um-mapa-à-ficha-genérica)
- No roteiro, **Ver locais deste passo no mapa** leva ao ponto selecionado. **Locais deste capítulo no mapa** reúne os locais dos passos. O cartão de cada marcador oferece **Ver no roteiro** para abrir o passo correspondente. Os grupos de conquistas e as linhas de checklist recebem links a partir das relações registradas no próprio marcador. [Vínculos no roteiro](../src/interface-do-guia-oficial.tsx) · [Cartões do mapa](../src/mapa-da-ficha-oficial.tsx)
- **Graças**, **Chefes**, **Coletas e preparação** e **Locais e acessos** usam o filtro e a busca da aba compartilhada. A marcação de ponto fica separada por jogo e edição. Os vínculos exibem um desbloqueio ou uma coleta quando a ficha já tem essa informação. Marcar um ponto visitado afeta o contador do mapa. [Estado da ficha e do mapa](../src/mapa-da-ficha-oficial.tsx)
- Em ampliações, mantenha os identificadores dos pontos e dos passos. Se a imagem do terreno mudar, use um nome de arquivo com nova versão e revise as coordenadas em pixels na nova arte. Cadastre cada nova região com a imagem e as dimensões correspondentes. [Formato do mapa](../src/mapa-online.ts)

## Estado da conferência

A leitura dos dados relacionou os 19 pontos aos passos do guia, incluindo os destinos de conquistas e checklist cadastrados. Ficam pendentes no aplicativo a navegação de ida e volta, o foco no cartão e no passo, a leitura em janela estreita, os filtros e a persistência ao alternar edições. O alinhamento com as referências dentro do jogo também aguarda conferência. A entrega foi feita em commits locais, sem compilação, testes, abertura do aplicativo, push ou publicação. [Verificações de versão](verificacoes-de-versao.md#mapa-de-limgrave-em-elden-ring--20-de-dezembro-de-2026)
