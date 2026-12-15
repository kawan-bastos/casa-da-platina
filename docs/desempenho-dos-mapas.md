# Desempenho dos mapas · Velen e Novigrad

Atualização de continuidade, 15 de dezembro de 2026: após pedido explícito, o debug foi compilado sem testes; Tauri terminou em `dev [unoptimized + debuginfo]` em 20,74 s. O usuário relatou que ficou ótimo. Esse retorno não é uma medição de CPU/FPS nem um ensaio pelo agente. A adição posterior de [Skellige](mapa-de-skellige.md) reutiliza este motor sem alterar `mapa-da-regiao.tsx` ou seu CSS. Os 717 pontos iniciais receberam depois debug solicitado, sem testes. A [ampliação para 721](ampliacao-do-mapa-de-skellige.md) mantém o mesmo motor e recebeu depois debug solicitado sem testes; não houve medição de desempenho. A quarta região, [Kaer Morhen, com 64 pontos](mapa-de-kaer-morhen.md), foi acrescentada sem alterar o motor ou CSS e não recebeu testes, compilação ou ensaio de desempenho. Os registros de ausência de build abaixo descrevem a entrega inicial da otimização.

Correção de 14 de dezembro de 2026. Leia junto com [Sistema de mapas](sistema-de-mapas.md) e [Hearts of Stone](mapa-de-hearts-of-stone.md). O usuário relatou lentidão e travamentos ao navegar pelo continente. A investigação foi feita por leitura do código e da implementação instalada do Leaflet 1.9.4, sem testes, abertura do aplicativo, medição em execução ou compilação. Os problemas abaixo são custos concretos encontrados no código; não representam uma medição de quanto cada um contribuía para o travamento observado.

## Gargalos encontrados

Em `src/mapa-da-regiao.tsx`, o efeito dos marcadores executava `clearLayers()`, limpava o índice e criava novamente todos os ícones, elementos, tooltips e eventos quando os resultados mudavam. Isso acontecia ao carregar/salvar progresso e ao buscar ou filtrar categorias. A conclusão de um único ponto podia reconstruir os 700 marcadores de Velen e Novigrad.

Todos os ícones filtrados eram acrescentados ao mapa, incluindo os que estavam longe da área visível. O Leaflet conservava seus elementos e seus ouvintes de zoom. `preferCanvas: true` não resolvia esse custo: a opção atua em formas vetoriais (`Path`), enquanto os ícones são elementos `Marker` com imagens. A distinção está na [referência oficial da versão 1.9.4](https://leafletjs.com/reference-1.9.4.html#map-prefercanvas).

Além disso, cada ícone recebia permanentemente um filtro CSS `drop-shadow`, mesmo fora de interação. A composição de centenas de imagens com filtros acrescentava trabalho gráfico à navegação. O terreno conservava o fade padrão do Leaflet e podia atualizar a grade em níveis intermediários de um gesto de zoom contínuo.

## Funcionamento depois da correção

- **Atualização incremental por ID:** a instância mantém os pontos existentes em `pontos`. A sincronização acrescenta os que faltam, remove somente os que saem do conjunto desenhado e altera opacidade, título, posição ou destaque apenas quando necessário. Salvar conclusão não desmonta os demais pontos. A reconstrução completa continua permitida ao trocar a instância/região ou clicar explicitamente em **Tentar novamente**.
- **Área visível com margem:** nas cartografias, somente os pontos dentro dos limites visíveis ampliados em 25% de cada lado são montados. O selecionado e o marcador com foco são preservados mesmo fora desse recorte. Essa margem antecipa pequenos deslocamentos; não muda coordenadas ou limites da região. Em uma visão ampla, todos os pontos que cabem nela ainda podem ser desenhados: não há corte arbitrário por quantidade.
- **Catálogo completo:** o recorte acontece apenas no motor visual, depois dos filtros. Busca, paginação, detalhes, contadores 599/101, links do guia e progresso continuam usando o conjunto completo. Selecionar um resultado distante monta o ícone antes de deslocar o mapa até ele. Pontos visíveis continuam acessíveis por teclado; a busca permite alcançar os demais sem percorrer centenas de ícones fora da tela.
- **Eventos sem laço contínuo:** `moveend`, `zoomend` e `resize` agendam uma única sincronização no próximo quadro. Eventos seguidos compartilham esse agendamento; não há atualização por pixel de arrasto nem animação permanente nova. O efeito cancela o quadro pendente e retira os ouvintes ao mudar as entradas ou desmontar.
- **Reutilização dos ícones:** os objetos `Icon` são compartilhados por URL e dimensões dentro da instância. Cada ponto mantém seu próprio elemento, título e seleção. Falhas guardam o ID e usam `?`, evitando novas tentativas toda vez que o ponto sai e volta à área visível. **Tentar novamente** limpa essas falhas e repete o carregamento.
- **Menos composição gráfica:** a sombra CSS fica somente no ícone sob o ponteiro, focado ou selecionado. A cartografia desliga o fade dos tiles e usa `updateWhenZooming: false`, mantendo o carregamento ao fim do deslocamento que já existia. O zoom máximo, a resolução nativa, os seis PNGs parciais e a numeração XYZ/TMS não mudam. As [opções oficiais da grade](https://leafletjs.com/reference-1.9.4.html#gridlayer-updatewhenzooming) explicam o adiamento durante zoom contínuo.
- **Renderizações independentes:** `memo` evita renderizar o componente Leaflet quando suas propriedades não mudam, por exemplo durante a troca de estado de gravação do cartão. Um callback de seleção atualizado não recria os pontos. Salvar progresso deixa de recentralizar automaticamente o ponto já selecionado.

O caminho genérico de pacotes sem cartografia conserva todos os seus círculos desenhados, com atualização incremental. Pomar Branco recebe a mesma otimização de ícones, sem trocar sua projeção Mercator/TMS. Velen e Novigrad continuam no terreno ampliado plano/XYZ. A mensagem de carregamento agora usa o nome da região, em vez de anunciar Pomar Branco no continente.

## Regras para próximas alterações

Não restaurar a limpeza integral da camada como mecanismo normal de atualização. Não confundir recorte visual com filtragem de conteúdo: um ponto fora da tela precisa continuar nos resultados e nos contadores. Não remover ícones com foco apenas porque o usuário moveu o terreno. Novos resultados selecionados precisam ser criados antes de `panInside`. O CSS não deve aplicar novamente filtros gráficos permanentemente a todos os ícones.

Não usar `preferCanvas` como promessa de que imagens `Marker` foram convertidas em Canvas. Não introduzir agrupamento que mova coordenadas, troque os ícones oficiais por círculos ou esconda conteúdo sem relação com os filtros. A margem é uma regra de renderização, sem alterar os IDs, as coordenadas originais ou a persistência. Nenhum dado de jogo, expansão, guia, checklist, capa, licença ou atribuição foi alterado nesta correção.

O terreno e os ícones continuam remotos. A espera por rede ou pelo servidor da fonte pode continuar existindo; não foi medida nesta entrega. Não afirmar uma redução percentual de CPU, um FPS ou a eliminação de todo travamento sem observação em execução.

## Conferência reservada ao usuário

Sem testes automatizados, TypeScript, build Vite, Cargo, executável, instalador ou abertura do aplicativo nesta entrega. O executável anterior não contém esta correção. Compilar somente após novo pedido explícito, em debug e sem testes.

Quando desejar conferir: navegar pelo continente em diferentes ampliações; buscar um ponto distante e abri-lo; concluir/desfazer um ponto; combinar Todos, categorias, Ocultar concluídos e Mostrar Hearts of Stone; usar Centralizar e tela cheia; navegar por teclado; repetir em Pomar Branco. Conferir que a conclusão não muda a posição atual da câmera, os contadores permanecem independentes e os pontos reaparecem ao retornar àquela parte do terreno. Essas orientações são para o usuário, não autorização para ensaios pelo próximo chat.
