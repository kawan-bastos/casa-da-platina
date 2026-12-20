# Sistema de mapas: referência para continuidade

Estado atualizado em 15 de dezembro de 2026. Leia este arquivo antes de modificar os mapas ou retomar o trabalho em outro chat. Ele consolida as decisões do usuário e o funcionamento do código atual. A candidata v0.12.0 compilou o estado atual das cinco regiões, incluindo as receitas de Kaer Morhen e Toussaint. TypeScript, frontend e setup NSIS foram gerados; testes, ensaio de desempenho e conferência no aplicativo não foram feitos. O build não confirma alinhamento, navegação ou persistência visual. As fontes e configurações específicas estão em [Mapa de Pomar Branco](mapa-de-pomar-branco.md), [Velen e Novigrad, etapa base](mapa-de-velen-e-novigrad.md), [Hearts of Stone, incluindo a cartografia atual do continente](mapa-de-hearts-of-stone.md) e [Skellige](mapa-de-skellige.md), com sua [ampliação](ampliacao-do-mapa-de-skellige.md), e [Kaer Morhen](mapa-de-kaer-morhen.md), além de [Toussaint](mapa-de-toussaint.md); os ensaios anteriores estão em [Verificações de versão](verificacoes-de-versao.md).

A correção de lentidão do continente está em [Desempenho dos mapas](desempenho-dos-mapas.md): atualização incremental por ID, ícones limitados à área visível com margem, catálogo completo para busca e contadores e redução de efeitos gráficos por ícone. Não restaurar `clearLayers()` a cada mudança dos resultados. Depois do pedido explícito, recebeu debug sem testes; o usuário relatou que ficou ótimo. Skellige reutiliza esse motor sem alterá-lo. Skellige com 721 pontos recebeu depois debug solicitado sem testes. Kaer Morhen, com 64 pontos, reutiliza o mesmo motor; a revisão de [descrições e checklist das 12 receitas](receitas-do-lobo-em-kaer-morhen.md) e a quinta região, [Toussaint](mapa-de-toussaint.md), também receberam debug solicitado sem testes. A revisão de [30 receitas individuais e descrições](receitas-e-descricoes-de-toussaint.md) mantém os 433 pontos e o motor/CSS. Todas essas alterações estão incluídas no build release da candidata v0.12.0, sem testes ou medição de desempenho; consulte [Verificações de versão](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

## Orientações atuais do usuário

- Não executar testes automatizados, abrir o aplicativo para testar ou realizar ensaios de interface por iniciativa própria. O usuário assumiu essa parte. Os roteiros de conferência nos documentos são para ele; não autorizam sua execução pelo próximo chat.
- Compilar somente quando solicitado. O pedido de 15 de dezembro autorizou o build release/NSIS da candidata v0.12.0, sem testes. Em pedidos futuros, gerar **debug**, sem testes e sem instalador, a menos que o usuário peça outra coisa. Não trocar por release por iniciativa própria.
- Escrever código, comentários, interface, documentação e commits em português. Criar commits locais por alteração lógica; não fazer push nem publicar.
- Preservar a identidade do aplicativo. A referência visual fornecida orienta a aba do mapa e seus cabeçalhos; não autoriza redesenhar as outras telas.

O [procedimento de compilação debug](desenvolvimento.md#compilação-debug-solicitada-pelo-usuário) registra os comandos utilizados, o perfil isolado e o caminho do executável. O build release autorizado para a candidata está em [Verificações de versão](verificacoes-de-versao.md#candidata-v0120-beta-para-windows); não substitui os ensaios que cabem ao usuário.

## Resultado esperado e acesso

O pacote de mapas pelo Pages reúne os 1.976 pontos das cinco regiões do Witcher. A versão do mapa é independente da versão do guia. As projeções, os endereços dos tiles e os arquivos dos ícones continuam nas fontes atuais. A ficha genérica também abre a aba **Mapa interativo** para jogos cadastrados com um pacote de imagem por região. [Publicação dos mapas](publicar-guias-no-github-pages.md#publicar-uma-revisão-do-mapa-de-the-witcher-3)

Elden Ring usa a ficha genérica com cartografia 2D em blocos. A aba reúne 12.811 marcadores na superfície, no subterrâneo, na capital em cinzas e no Reino das Sombras. A superfície preenche a altura do painel ao abrir. Nas outras cartas, **Centralizar** encaixa a área cartografada na janela e o zoom mínimo permite mais um passo de afastamento. `zoomDeAparicao` determina quando um marcador aparece no painel. A busca na carta inclui também os pontos que o zoom ainda não mostra. `capitulo`, `passo` e `passosRelacionados` ligam os marcadores ao roteiro. `destinosNoMapa` liga entradas e chegadas, incluindo o acesso à DLC pelo Casulo do Empíreo. O ponto selecionado continua visível mesmo com sua categoria desativada. [Atlas de Elden Ring](atlas-de-elden-ring.md)

### Guia readaptado ao mapa atual · 15 de dezembro de 2026

O commit local `1041f94` aproxima o roteiro das cinco regiões existentes. `CapituloDoWitcher.mapa` contém orientação contextual opcional, exibida junto ao percurso. Os 12 capítulos após a preparação explicam como usar as relações regionais e os prazos, incluindo compras de Gwent, contratos e receitas. O capítulo de preparação continua focado em dificuldade, tutorial e saves, sem atribuir ao tutorial pontos do mapa da campanha.

`marcadoresDoCapituloDoWitcher` reúne os mesmos pontos editoriais já usados pelos passos. Em Pomar Branco usa a classificação existente por camada/título; nas outras regiões usa `guia.capitulo`. O guia apresenta o resultado em **Locais deste capítulo no mapa**, reutilizando `GrupoRecolhivelDoCapitulo`, os ícones da cartografia e os links com ID para a quarta aba. Nenhuma coordenada foi acrescentada ou inferida.

Nos objetivos de Jogo base e expansões, os locais vêm dos passos que citam a conquista e das listas relacionadas, deduplicados por ID. Isso é apoio de localização, não uma lista adicional de requisitos para a conquista. Um ponto pode representar o início de uma atividade ou um acesso na superfície. No checklist, cada vínculo passa a exibir **Ver no mapa · nome do local**, fora do rótulo da caixa.

**Antes de começar** explica busca, categorias, tela cheia, retorno pelo cartão, independência entre mapa/checklists/desbloqueios, terreno e ícones remotos, condições de campanha e limites de cobertura. Também esclarece o início da jornada em todas as plataformas. Foram mantidos os componentes compartilhados de mídia e progresso, os IDs dos passos e o motor otimizado. O mapa permanece único por perfil, e os checklists seguem separados por plataforma/edição/conta.

Esta revisão está incluída no build release da candidata v0.12.0. Não foram executados testes nem aberto o aplicativo; conferência visual e navegação continuam reservadas ao usuário. A validação em gameplay de The Witcher 3 e Cuphead foi informada em cerca de 50%, ainda incompleta, sem discriminar edições ou expansões. Essa estimativa não confirma todos os pontos ou estes novos acessos. Consulte o registro da [readaptação](verificacoes-de-versao.md#readaptação-do-guia-ao-mapa-atual-sem-testes-ou-compilação--15-de-dezembro-de-2026) e do [build da candidata](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

Abra a página de **The Witcher 3 → Mapa interativo**, quarta aba depois de **Guia de Platina**. Não existe mais uma entrada de Mapas Interativos na barra lateral nem uma página separada para o mapa incluído. Endereços antigos são encaminhados para a aba do jogo; a origem antiga de retorno aponta para o catálogo, evitando um ciclo de redirecionamento.

Pomar Branco deve mostrar o terreno real: estradas, rios, vegetação e assentamentos, com os ícones reconhecíveis da fonte comunitária. Não reconstruir a região como uma grade, um SVG aproximado ou círculos coloridos. Não inventar coordenadas nem deslocar pontos para evitar sobreposição. A captura de referência enviada pelo usuário orienta a composição; ela não serve para extrair novas posições de marcadores.

A implementação inclui Pomar Branco, com 58 pontos, Velen e Novigrad, com **700 posições**, incluindo Oxenfurt e Hearts of Stone no mesmo terreno, **Skellige, com 721 posições**, **Kaer Morhen, com 64 posições**, e **Toussaint, com 433 posições de Blood and Wine**. Foram preservados os 599 pontos anteriores do continente (469 iniciais + 130 de contratos, missões e Gwent) e as 101 posições da expansão. Não criar uma divisão geográfica inventada nem outra região só para Hearts of Stone. O aplicativo inclui uma cópia das cinco regiões. O progresso fica no dispositivo e o pacote atualiza posições, descrições, categorias e referências dos pontos. O terreno e os ícones continuam nas fontes atuais. Não afirmar que todos os baús, NPCs ou missões da edição atual estão cobertos. O build da candidata v0.12.0 pertence à etapa anterior à leitura do Pages. [Verificações](verificacoes-de-versao.md#candidata-v0120-beta-para-windows)

## Layout do Mapa interativo na ficha

| Área | Comportamento esperado |
| --- | --- |
| Cabeçalho do jogo | As fichas com mapa reutilizam a capa, o título, a arte panorâmica, a ação da platina e a navegação da ficha do jogo. |
| Cabeçalho do mapa | Título **Mapa interativo** com os contadores de pontos da região. No Witcher, cada grupo da região tem seu contador. |
| Barra do mapa | **Região**, **Buscar local** e **Tela cheia** ficam alinhados dentro do painel. A barra quebra em linhas quando o espaço é menor. |
| Filtros | **Filtros do mapa** começa recolhido. Reúne as categorias, **Todos**, **Ocultar concluídos** e as opções específicas da região. **Mostrar Hearts of Stone** aparece nas regiões que contêm a expansão. Os mapas genéricos com pontos sujeitos a spoilers mantêm o controle de spoilers nesse painel. |
| Navegação pelas categorias | Arrastar com o botão esquerdo, deslizar no toque ou navegar pelo teclado. Arrastar não pode ligar/desligar categorias involuntariamente. |
| Terreno | Ocupar a largura e a altura disponíveis abaixo das barras, inclusive por trás do cartão de detalhes. Evitar um pequeno quadrado central cercado por grandes margens vazias. |
| Detalhes | Cartão sobre o mapa à direita. Abaixo de 38 rem de largura útil, o cartão fica abaixo do terreno. Selecionar um ponto pelos marcadores ou pela busca leva o foco ao título do cartão. O cartão preserva ícone, região, links e marcação individual. Ao fechar, o foco volta à busca. |
| Resultados | A lista contextual da busca aparece acima do terreno, mesmo em janela estreita. Quando os filtros zerarem os resultados, mostre a mensagem de estado vazio. |
| Controles | **Centralizar** no canto inferior esquerdo, zoom no canto inferior direito e tela cheia na barra. O enquadramento do ponto usa a largura do cartão quando ele está sobre o mapa. |
| Créditos | Canto inferior direito, em branco sobre fundo preto translúcido. Preservar CD PROJEKT RED e Witcher 3 Map. |
| Informações legais | **Fontes e licença do mapa** começa recolhido e preserva as atribuições existentes. |

O mapa de The Witcher 3 e os mapas publicados na ficha genérica entram pelo mesmo modo integrado de [MapasDoJogo](../src/mapas-do-jogo.tsx). Os mapas instalados exibidos como conteúdo recolhível da página de um jogo continuam usando o modo de pacote desse componente. A revisão foi conferida por leitura de código. A apresentação em janela ampla e estreita, a abertura de um ponto por link e a saída de tela cheia ficam pendentes de conferência no aplicativo.

No aplicativo instalado, o botão de tela cheia usa o modo de tela cheia da janela do Tauri. Ao sair, o mapa restaura o modo de janela anterior. No navegador, o botão usa a API de tela cheia. Se o host recusar a expansão, o painel ocupa a área da janela. O terreno ocupa a altura disponível depois que os controles, os filtros e os resultados são distribuídos. A barra com **Sair da tela cheia** fica fixa no topo durante a rolagem. Filtros, resultados e detalhes em janelas estreitas têm rolagem própria quando necessário. As dimensões da moldura passam pelo contêiner de proteção até a área do Leaflet, e o observador espera dimensões positivas antes de ajustar o enquadramento.

Os contadores separam os grupos da região selecionada: **Jogo base: N de 599** e **Hearts of Stone: M de 101** em Velen e Novigrad; somente **Jogo base: N de 58** em Pomar Branco. São contadores de pontos concluídos manualmente, sem indicar a platina. Busca, categorias, Ocultar concluídos e Mostrar Hearts of Stone não mudam seus denominadores ou conclusões. As duas opções são botões nativos com `aria-pressed`, destaque ciano ativo e foco visível; não checkboxes na aba integrada. O botão da expansão começa ativo, aparece somente onde há HoS e filtra terreno, busca e detalhe. Ocultar concluídos começa inativo e fica desabilitado até carregar o progresso. Os contadores continuam visíveis ao ocultar a expansão. O estado dura a sessão, sem nova chave de persistência. Novos links do guia para HoS voltam a exibi-la; o terreno ampliado permanece ao ocultar os pontos.

**Todos** alterna entre ativar e desativar as categorias disponíveis da região: todas ativas → nenhuma; nenhuma ou seleção parcial → todas. `alternarTodasAsCamadas` preserva o estado de categorias exclusivas das outras regiões. O destaque e `aria-pressed` são calculados com `every` sobre as categorias disponíveis; não usar `camadasOcultas.size === 0`. Todos mantém busca e os dois filtros de opções, encerra o cartão selecionado e reinicia a paginação. Os botões respondem a Enter/Espaço, preservando o bloqueio de clique após arrastar categorias. Mapas não integrados conservam sua apresentação anterior.

`ePontoDeHeartsOfStone` deriva os IDs do metadado explícito `expansao` do conteúdo incluído. `ConteudoDoMapa` calcula os grupos sobre a região completa e fornece `filtrarMarcador` / `opcoesDaRegiao` opcionais ao componente compartilhado. A filtragem é aplicada antes de acrescentar o ponto aos resultados usados pelo terreno, busca e cartão, preservando as regras existentes de categoria e conclusão. Consumidores que não fornecem essas opções mantêm seu comportamento anterior. Não classificar a expansão por palavras do título, coordenadas ou categoria.

Skellige acrescenta **Jogo base: N de 721**, sem contador ou botão de HoS. Seu catálogo mantém 32 entradas excluídas registradas, 161 rótulos selecionados por ID en/br e 20 editoriais. A ampliação acrescenta o baú pessoal e três posições de root-BB convertidas pelo procedimento publicado de msinger, sem deslocar os 717 pontos anteriores. Os estoques de cinco tavernas levam a 20 cópias exatas de cartas; contratos, Valgard e Grim recebem relações individuais. Einar e Olaf continuam sem novos marcadores por falta de coordenadas confiáveis. Consulte a [procedência e manutenção](ampliacao-do-mapa-de-skellige.md). `mapa-skellige.json`, `localizacao-mapa-skellige.json`, `gerar-mapa-skellige.mjs` e `conteudo-mapa-skellige.mjs` separam conteúdo, nomes e preparação editorial. Os novos IDs usam `skellige-`; não há migração ou alteração das chaves anteriores. `pontosComVinculos` reúne as relações de Velen/Skellige/Kaer Morhen/Toussaint para os auxiliares por passo, lista e item, preservando os links anteriores e a independência das conclusões.

Kaer Morhen acrescenta **Jogo base: N de 64**, sem HoS. São cinco missões, Trilha dos ecos, nove pontos de diagramas do Lobo, Lambert, Igni, serviços condicionados à batalha e exploração. Há 24 rótulos por ID en/br e quatro editoriais; uma entrada inexistente foi excluída. O checklist `kaer-morhen-atividades` tem seis atividades opcionais e vínculos nos dois sentidos. A lista `kaer-morhen-receitas-lobo` acompanha 12 receitas em nove posições: seis básicas, três aprimoradas e três superiores. `receitas-lobo-kaer-morhen.json` é a fonte única das descrições específicas e itens; o corpo com quatro receitas continua sendo um marcador. Nenhuma conclusão antiga de mapa é convertida em receitas marcadas. Consulte [relação e manutenção](receitas-do-lobo-em-kaer-morhen.md). Os prazos contraditórios de Lambert/Berengar foram tratados com procedência registrada. Não inventar contratos, interiores ou marcadores principais para preencher lacunas. [Conteúdo, cartografia e manutenção](mapa-de-kaer-morhen.md).

Os resultados da busca usam o **mesmo ícone de cada marcador no terreno**, pela URL de `cartografia.icones.get(ID)`, com proporção preservada. `IconeDoResultado` apresenta `?` quando a imagem falha e mantém o botão utilizável; o nome acessível é o título do local. Não substituir os tipos específicos por círculos coloridos no Witcher. Estes continuam apenas no caminho genérico dos pacotes sem cartografia.

Locais de Poder não devem apresentar **Orientação e cuidados**. Os textos devem dizer o que fazer e a recompensa/condição relevante, sem repetir referências aproximadas a placas em cada cartão. Não reduzir a ponto de apagar avisos necessários de Gwent, contratos ou colecionáveis. O componente permite orientação expansível para textos longos de outros tipos; atualmente o limite é 300 caracteres e Locais de Poder ficam excluídos desse controle.

## Arquitetura e arquivos responsáveis

**Toussaint** é a quinta região, com **433 posições de Blood and Wine**. Usa a mesma revisão plana de msinger, limites 144 × 144, XYZ com y negativo, nativos 2–6, máximo visual 6 e 14 PNGs entre os 1.735 tiles catalogados. `cartografiaDeToussaint` reutiliza `CamadaComFormatosMistos`; não aplicar Mercator/TMS, transformação de Skellige ou limites de outra região. Não houve mudança no motor/CSS. [Montagem, exclusões, relações e manutenção](mapa-de-toussaint.md).

O contador de Toussaint é **Blood and Wine: N de 433**. `ePontoDeBloodAndWine`, como o auxiliar de HoS, deriva os IDs do campo explícito `expansao`. Ambas são excluídas do grupo Jogo base; grupos vazios não aparecem. Não existe novo botão BaW porque a região inteira pertence à expansão. O filtro HoS continua somente no continente. As 19 cartas adicionais têm relações individuais com cópias antigas, sem renumerar; os 14 pontos das 30 receitas preservam os cinco itens agregados por escola e acrescentam a lista manual `toussaint-receitas-grao-mestre`, com links individuais. A coleção também aparece no capítulo `baw-limpeza`; o passo 4 explica a conferência. Não concluir a escola, a receita ou o ponto automaticamente; marcações antigas não preenchem os 30 itens novos. O novo passo 7 de `baw-limpeza` recebe os contratos e atividades locais, preservando as seis âncoras anteriores. Aerondight, mutações, vinhedos e Corvo Bianco levam às relações existentes. Inícios de aviso não foram deslocados para destinos finais. Novos IDs `toussaint-` e mesmas chaves de perfil; não migrar ou modificar progresso anterior.

```text
FichaDoPiloto
  ├─ TopoDaFichaDoGuia: capa, título, plataformas e ação da platina
  └─ MapaDoWitcher: perfil, dados, progresso e vínculos editoriais
       └─ MapasDoJogo (integrado + conclusaoIndividual)
            ├─ barras, filtros, busca, tela cheia e cartão
            └─ ProtecaoDoMapa → MapaDaRegiao: Leaflet, tiles e ícones
```

| Arquivo | Responsabilidade |
| --- | --- |
| [ficha-do-piloto.tsx](../src/ficha-do-piloto.tsx) | Quarta aba, cabeçalho, capa, indicador de platina e integração com a navegação da ficha. |
| [destinos-do-inicio.ts](../src/destinos-do-inicio.ts) | Endereços da ficha, seção mapa, marcador selecionado e origens de retorno. |
| [interface-do-mapa-witcher.tsx](../src/interface-do-mapa-witcher.tsx) | Perfil atual, contador, controle de progresso, links do cartão e fontes/licença. |
| [mapas-do-jogo.tsx](../src/mapas-do-jogo.tsx) | Componente compartilhado, apresentação integrada opcional, busca, categorias, detalhes, marcação e tela cheia. |
| [mapa-da-regiao.tsx](../src/mapa-da-regiao.tsx) | Ciclo de vida do Leaflet, projeção, limites, redimensionamento, terreno, ícones e seleção. |
| [cartografia-do-witcher.ts](../src/cartografia-do-witcher.ts) | Revisões fixadas, URLs dos tiles/ícones, limites, posições originais, dimensões dos ícones e cálculo do zoom mínimo. |
| [mapa-do-witcher.ts](../src/mapa-do-witcher.ts) | Adapta o JSON, aplica descrições atuais, retira spoilers deste mapa e associa pontos aos passos. Também mantém a função das chaves antigas para migração. |
| [mapa-online.ts](../src/mapa-online.ts) e [mapa-witcher-online.ts](../src/mapa-witcher-online.ts) | Validação dos mapas publicados e uso do pacote completo com reserva incluída no Witcher 3. |
| [mapa-da-ficha-oficial.tsx](../src/mapa-da-ficha-oficial.tsx) | Controles, imagens, ícones e links para o guia na ficha genérica. |
| [mapa-pomar-branco.json](../conteudo/mapa-pomar-branco.json) | Camadas, 58 IDs estáveis, dados de origem, coordenadas originais e campos antigos de compatibilidade. |
| [mapa-velen-novigrad.json](../conteudo/mapa-velen-novigrad.json) | 700 posições do continente: 599 anteriores e 101 de Hearts of Stone; coordenadas planas, nomes originais e anteriores pesquisáveis, vínculos aos passos e itens. |
| [mapa-hearts-of-stone.json](../conteudo/mapa-hearts-of-stone.json), [gerador](../scripts/gerar-mapa-hearts-of-stone.mjs) e [conteúdo editorial](../scripts/conteudo-mapa-hearts-of-stone.mjs) | 101 adições explícitas da expansão, exclusão de mod/Blood and Wine, prefixos estáveis, textos e vínculos. Gerar antes do mapa principal; não duplicar a importação em execução. |
| [cartografia-velen-expandida.json](../conteudo/cartografia-velen-expandida.json) | Revisão do terreno ampliado de msinger, limites reais 288 × 256, níveis nativos e seis tiles PNG no conjunto JPG/XYZ. |
| [localizacao-mapa-hearts-of-stone.json](../conteudo/localizacao-mapa-hearts-of-stone.json) | 44 rótulos conferidos por ID en/br e três editoriais sinalizados, incluindo as 14 placas novas. |
| [complemento-mapa-velen-novigrad.json](../conteudo/complemento-mapa-velen-novigrad.json) | 130 posições complementares, origem, revisão, exclusões de expansão e relações editoriais. Consumido pelo gerador, sem importação manual pelo jogador. |
| [localizacao-do-mapa-witcher.json](../conteudo/localizacao-do-mapa-witcher.json) | Nomes selecionados por ID entre os arquivos oficiais en/br: 97 placas, 115 missões/pré-requisitos, 30 equipamentos e nomes de serviços. Não é o arquivo integral de idioma. |
| [gerar-complemento-velen-novigrad.mjs](../scripts/gerar-complemento-velen-novigrad.mjs) e [conteudo-adicional-velen-novigrad.mjs](../scripts/conteudo-adicional-velen-novigrad.mjs) | Extração dos três blocos complementares, filtro de expansão/mod, textos próprios e vínculos. Gerar antes do mapa principal ao alterar esse conteúdo. |
| [mapa-kaer-morhen.json](../conteudo/mapa-kaer-morhen.json), [localização](../conteudo/localizacao-mapa-kaer-morhen.json) e [cartografia](../conteudo/cartografia-kaer-morhen.json) | 64 posições, nomes selecionados e configuração retangular da quarta região; sem arte incluída. |
| [gerar-mapa-kaer-morhen.mjs](../scripts/gerar-mapa-kaer-morhen.mjs) e [conteúdo editorial](../scripts/conteudo-mapa-kaer-morhen.mjs) | Geração, exclusão, divergências de prazos, descrições e relações individuais. |
| [mapa-toussaint.json](../conteudo/mapa-toussaint.json), [localização](../conteudo/localizacao-mapa-toussaint.json) e [cartografia](../conteudo/cartografia-toussaint.json) | 433 posições da expansão, 156 nomes por ID en/br e 12 editoriais, limites, níveis e formatos; sem imagens incluídas. |
| [gerar-mapa-toussaint.mjs](../scripts/gerar-mapa-toussaint.mjs) e [conteúdo editorial](../scripts/conteudo-mapa-toussaint.mjs) | Seleção, nove entradas excluídas, condições incluindo `notAfter`, textos, cópias de Gwent e vínculos. Não excluir `baw` nesta região. |
| [receitas de grão-mestre](../conteudo/receitas-grao-mestre-toussaint.json) e [orientações de Toussaint](../conteudo/orientacoes-toussaint.json) | Fonte única das 30 receitas nos 14 recipientes e 49 orientações adicionais com referências por atividade; gerador e guia usam o conteúdo incluído. [Relações e manutenção](receitas-e-descricoes-de-toussaint.md). |
| [progresso-do-mapa-witcher.ts](../src/progresso-do-mapa-witcher.ts) | Chave única por perfil e migração das marcações anteriores. |
| [usar-progresso-do-jogo.ts](../src/usar-progresso-do-jogo.ts), [progresso.ts](../src/progresso.ts) | Carregamento, preparação opcional, gravação e mensagens de falha usando a persistência existente via Tauri. |
| [marcadores-do-mapa.ts](../src/marcadores-do-mapa.ts) | Regras compartilhadas de revelação/conclusão de mapas genéricos. Pomar Branco usa a alternativa de conclusão individual. |
| [protecao-do-mapa.tsx](../src/protecao-do-mapa.tsx) | Barreira de erro só da área visual, com reabertura sem desmontar a ficha inteira. |
| [mapa-integrado.css](../src/mapa-integrado.css) | Layout da aba, barras compactas, cartão sobre o terreno, filtros arrastáveis, tela cheia, créditos e alinhamento do título. |
| [mapas-do-jogo.css](../src/mapas-do-jogo.css) | Apresentação compartilhada dos mapas; não substituir tudo por regras específicas do Witcher. |
| [gerar-mapa-pomar-branco.mjs](../scripts/gerar-mapa-pomar-branco.mjs) | Regeneração editorial dos dados da revisão fixada; não é uma etapa exigida ao jogador nem deve rodar automaticamente em cada build. |
| [gerar-mapa-velen-novigrad.mjs](../scripts/gerar-mapa-velen-novigrad.mjs) e [textos-velen-novigrad.mjs](../scripts/textos-velen-novigrad.mjs) | Regeneração e textos da segunda região, preservando os IDs e o conjunto base da fonte. |

O motor compartilhado conserva Mercator/TMS em Pomar Branco, plano/TMS como compatibilidade, plano/XYZ no continente ampliado e imagem com `CRS.Simple` nos pacotes sem cartografia. `cartografiasDoWitcher` seleciona a configuração por ID de região; os componentes mantêm a alternativa de cartografia única para os demais consumidores. Não remover o caminho dos pacotes nem aplicar a ele, automaticamente, a retirada de spoilers ou a unificação de progresso específica do Witcher.

Skellige usa `cartografiaDeSkellige` no mesmo registro: plano/XYZ com y negativo, limites `[0,0]..[256,256]`, JPG nativos 2–6 e visualização máxima 6. Dados e terreno são da revisão `76f436674a51e2b5a620d09ec82416b6f3ee7ee9` da continuação de msinger. Os tiles originais Mercator foram investigados, mas não são usados com essas posições. A árvore selecionada tem 5.456 JPGs e nenhum PNG para Skellige. Não copiar sua configuração para Pomar ou Velen, nem passar pelo caminho TMS. [Montagem e fontes](mapa-de-skellige.md#fontes-e-escolha-da-cartografia).

Kaer Morhen usa `cartografiaDeKaerMorhen`: CRS.Simple/XYZ com y negativo, limites 128 × 160, níveis nativos 2–5, visual máximo 6. A árvore tem 424 JPGs e dois PNGs de borda, `2/0/-3` e `2/1/-3`, declarados sem extensão em `arquivosPng`. Reutiliza `CamadaComFormatosMistos`; não alterar o motor ou sondar JPGs inexistentes. Até a fonte original já usa posições planas nessa região: não aplicar Mercator ou a transformação de Skellige. [Montagem e procedência](mapa-de-kaer-morhen.md#fonte-cartografia-e-alinhamento).

## Montagem do terreno e alinhamento

As fontes são [witcher3map](https://github.com/witcher3map/witcher3map) e [witcher3map-maps](https://github.com/witcher3map/witcher3map-maps). A investigação anterior identificou marcadores em `assets/scripts/custom/mapdata-white_orchard.js`, textos em `assets/locales/`, tamanhos dos ícones em `shared.js` e PNGs de terreno em `white_orchard/z/x/y.png`.

| Parâmetro | Valor atual |
| --- | --- |
| Revisão dos dados/ícones | `437241a978a13a1ca9114301d9ef887fadf4f260` |
| Revisão do terreno | `df7fa74609df7587afc324e569d2574cf5b4f1ec` |
| Projeção | `CRS.EPSG3857`, não `CRS.Simple` |
| Numeração dos tiles | `tms: true`, eixo vertical invertido em relação a XYZ |
| Limites | Sul −85, oeste −180, norte 0, leste 45 |
| Tiles nativos solicitados | Níveis 2 a 5; visualização ampliável até 6 |
| Repetição do mundo | `noWrap: true`; deslocamento limitado à região |
| Posição dos marcadores | `coordenada_original` em `[latitude, longitude]`, associada ao mesmo ID do JSON |
| Âncora dos ícones | Centro: `[largura / 2, altura / 2]`, com dimensões da fonte |

Esta tabela descreve **Pomar Branco**. Com Hearts of Stone, Velen e Novigrad usam `CRS.Simple`, limites `[0, 0]` a `[288, 256]`, tiles nativos 1–5 e máximo de visualização 6. O terreno ampliado de msinger usa **XYZ com y negativo**, JPG e seis PNGs parciais. `CamadaComFormatosMistos` escolhe a extensão pelo catálogo fixado; não aplicar inversão TMS. Veja [a cartografia atual](mapa-de-hearts-of-stone.md#terreno-ampliado-diferença-essencial-para-a-próxima-continuidade).

A antiga `CamadaTmsPlana`, com `-linhaLeaflet - 1`, continua para fontes planas/TMS: o Leaflet não realiza essa inversão automaticamente no CRS infinito. O campo `numeracao` distingue os caminhos. A [montagem anterior de Velen](mapa-de-velen-e-novigrad.md#projeção-e-montagem-dos-tiles) registra a etapa de 599 pontos; seus limites e URLs não são mais os atuais do continente. Não deslocar os pontos nem combinar a numeração antiga com os tiles novos.

Os campos `x/y` continuam nos JSONs por compatibilidade, mas não são a posição usada sobre os tiles. Não misturar pixels de uma imagem, unidades do plano e latitude/longitude geográfica. Em Pomar Branco, no nível 4, o equador está em y=2048 no mundo Mercator: o topo da região não é o topo do mundo. Para um pixel Mercator, o índice TMS vertical é `2 ** zoom - 1 - floor(y / 256)`. As funções auxiliares Mercator em `cartografia-do-witcher.ts` continuam específicas desse caminho.

O enquadramento começa com `fitBounds`, seguido do zoom que preenche a área. **Centralizar** repete essa composição. Não usar a média aritmética das latitudes como substituta do centro projetado: isso já deslocou o enquadramento para o norte. O `ResizeObserver` invalida o tamanho, recalcula o limite de afastamento e preserva a aproximação relativa ao tamanho da área, inclusive em tela cheia.

O afastamento mínimo depende do espaço disponível: `min(maximo, ceil(max(paraCaber, paraPreencher - 0.75) * 4) / 4)`. Isso conserva uma visão ampla sem reduzir a região a uma miniatura. O zoom máximo continua 6; não diminuir a ampliação que o usuário aprovou. `zoomSnap` é 0,25 e `zoomDelta`, 0,5.

## Dados, progresso e vínculos

O conjunto atual tem seis Locais de Poder, Gwent, contrato, missões selecionadas, tesouros, diagramas, colecionáveis, placas e serviços. A fonte tem cinco sinais com Quen repetido; não remover o segundo Quen como se fosse duplicata. As duas missões editoriais reaproveitam posições verificadas de Willis e Tomira, sem criar novas coordenadas. Uma pedra de amolar quase duplicada foi consolidada na seleção original; detalhes e fontes estão em [Mapa de Pomar Branco](mapa-de-pomar-branco.md#conteúdo-e-fontes).

O parágrafo anterior descreve a seleção preservada de Pomar Branco. Os 599 pontos da etapa base de Velen e Novigrad incluem oito Locais de Poder, 59 de Gwent, 97 placas, 18 quadros, 24 posições associadas a 20 contratos e 92 posições de missões secundárias. A expansão acrescenta 101 pontos, incluindo dois jogadores de Gwent, Vaca, oito acampamentos, 14 placas, oito missões secundárias e nove caças ao tesouro. Quadros, contratos e missões continuam distintos. Os índices da fonte identificam os pontos: não renumerar os 469 iniciais, as 130 adições base ou os 101 novos ao corrigir títulos. IDs base começam com `velen-`, os novos com `hos-`; IDs `pomar-`, chaves de perfil e migração permanecem. Não alterar o marco de migração para importar pontos novos: são marcações normais na mesma chave. Posições alternativas de uma mesma missão são concluídas individualmente, sem propagação automática.

**Mapa único não significa progresso compartilhado entre jogadores.** Steam, Xbox e PlayStation não têm três conjuntos de pontos nesta entrega. Sem conta identificada, a chave é `mapa-the-witcher-3-unico-local`; com conta, `mapa-the-witcher-3-unico-conta-ID`. O componente remonta quando a conta muda. A preferência de plataforma continua sendo usada internamente para abrir o guia/checklist correspondente; ela não filtra terreno, pontos ou conclusão do mapa.

Na primeira leitura, o perfil local reúne as marcações válidas das antigas chaves Steam local, Xbox, PS4 e PS5. Uma conta identificada recupera somente a origem Steam daquela conta. As origens não são apagadas. Cada ID é importado uma vez e o marco `migracao-mapa-unico-v1` só é salvo ao concluir todas as gravações. Falhas podem ser retomadas; depois da migração, desmarcar um ponto não pode fazer ele reaparecer marcado na abertura seguinte. O marco não entra no contador dos 58 pontos.

`conclusaoIndividual` salva a conclusão com `tipo: 'item_de_lista'` e o ID do marcador em `itens_concluidos`. Não derivar essa conclusão de conquistas Steam, dos itens do checklist ou da abertura do cartão. A persistência não é um novo JSON avulso nem um armazenamento exclusivo no navegador: usa `useProgressoDoJogo`, `ler_progresso` e `atualizar_progresso`, acompanhando a recuperação existente do aplicativo. Falhas de gravação precisam continuar visíveis; não confirmar visualmente uma gravação rejeitada.

Os links são navegação, não sincronização de conclusão. As associações atuais levam Elsa/Bram ao passo 2, Aldert ao 3, Locais de Poder ao 5 e contrato/Tomira ao 6 de Pomar Branco. Alvos usam `guia-etapa-pomar-branco-passo-N`. Checklist inclui a carta de Zoltan, compras de Elsa e Demônio do Poço quando há correspondência. O guia e os itens relacionados oferecem retorno ao mapa com o ID selecionado. Pontos sem relação confirmada não devem receber um link genérico apresentado como objetivo específico.

Pomar Branco adapta os marcadores com `spoiler: null`. Os antigos 41 pontos eram efeito do filtro de spoilers, não diferença de PlayStation. Não restaurar esse filtro neste mapa nem apagar os controles de spoilers do roteiro, das conquistas e dos outros mapas. O aplicativo não detecta visitas ou coletas no jogo; qualquer comunicação ao jogador deve deixar a marcação como ação manual.

Velen e Novigrad seguem o mesmo comportamento integrado sem filtro de spoilers. Os vínculos iniciais com Barão, Keira, Zoltan e Passiflora foram ampliados para contratos, Gwent regional e da cidade, corridas/lutas, Triss, preparação política e o comerciante resgatável de Arginas. Novigrad recebeu os passos 7 (contratos) e 8 (cadeias de Gwent), sem renumerar os anteriores. A [tabela de relações e suas condições](mapa-de-velen-e-novigrad.md#vínculos-editoriais-desta-etapa) registra o escopo; locais sem relação conferida não recebem um passo aproximado.

`guia.itens` aponta ao item exato do checklist. A opção compartilhada `renderizarComplementoDoItem` mostra os links fora do rótulo do checkbox, evitando uma marcação involuntária ao navegar. Passos e listas podem recolher vários links em um grupo. Um link com marcador seleciona automaticamente sua região. Mapa, checklist e conquista continuam com conclusões independentes. Não aplicar a associação de Demônio do Poço aos quadros de Velen apenas porque compartilham uma categoria.

Hearts of Stone reutiliza esses vínculos. O novo `hos-cavaleiros-lista` tem oito itens, ligados a oito pontos distintos e a `hos-final`, passo 4. O passo 5 foi acrescentado para Shani/Olgierd e Mandou ver, preservando os quatro índices anteriores. Vaca leva ao passo 3 de `hos-inicio` e à cópia exata do checklist. Ofier, casamento e leilão têm relações de preparação ou item específico conforme a fonte. Não apresentar a placa da propriedade como uma memória do Mundo Pintado nem a referência do leilão como baú final. A [matriz completa](mapa-de-hearts-of-stone.md#vínculos-ao-guia-e-independência-do-progresso) diferencia esses casos.

## Capas e indicador de platina

A capa vem de `src/recursos/the-witcher-3/capa.jpg`, exportada como `imagensIncluidasDoWitcher.capa` por [imagens-do-witcher.ts](../src/imagens-do-witcher.ts). `destaque.jpg` é a arte panorâmica de fundo; são recursos distintos. Reutilizar os arquivos existentes, sem baixar outra capa ou confundir a arte horizontal com a capa vertical.

O componente compartilhado [TopoDaFichaDoGuia](../src/estrutura-da-ficha.tsx) recebe `capa` opcional, texto alternativo e ocultação da imagem em caso de erro. `FichaDoPiloto` agora passa a capa nas duas abas que usam esse topo publicado: **Guia de Platina** e **Mapa interativo**. A alteração não adicionou a capa aos cabeçalhos de todos os jogos nem redesenhou Visão geral e Conquistas.

As dimensões comuns ficam em [guia-do-piloto.css](../src/guia-do-piloto.css): 5,2 × 7 rem; até 700 px, 3,8 × 5,1 rem. A identidade ocupa o espaço flexível ao lado da capa e pode se reorganizar em telas estreitas. A aba de mapa conserva seus ajustes em `mapa-integrado.css`. Manter borda discreta, cantos arredondados e alinhamento vertical com o título.

O indicador **Platina em andamento** com arco circular permanece condicionado à jornada Steam ativa lida em `FichaDoPiloto` e, atualmente, é exibido somente na aba do mapa. A solicitação seguinte estendeu a **capa**, sem estender esse indicador ao guia. Quando há contagem real, o arco usa `marcados / total`; sem leitura, mostra um arco indeterminado, sem inventar percentual. Não substituir os botões existentes nem confundir esse indicador de conquistas com a conclusão dos 58 pontos.

As capas já estavam incluídas antes dessas alterações. O acréscimo ao cabeçalho não comprova novos direitos de redistribuição. Consulte [Conteúdo de terceiros](conteudo-de-terceiros.md#imagens-incluídas-na-beta-v0110) para origem e condição registrada dessas imagens; não estender a licença dos dados comunitários à capa.

## Correções solicitadas e precedência das decisões

| Relato/pedido | Resolução a manter |
| --- | --- |
| Grade esquemática e pontos coloridos não representam a região | Terreno e ícones reais da comunidade; nenhuma aproximação apresentada como mapa completo. |
| Tela toda escura ao abrir | Separar criação do marcador da inscrição no evento/addTo: o evento `add` do Leaflet é síncrono e não pode acessar a variável antes de inicializada. Manter a barreira de erro da área visual. |
| Mapas na lateral e tela separada | Acesso pela quarta aba da página do jogo; compatibilidade com endereços anteriores. |
| PlayStation com 41 pontos e seletores redundantes | Retirar filtro de spoilers de Pomar Branco, exibir 58 pontos e unificar mapa/progresso por perfil, migrando as chaves antigas. |
| Pedido inicial de preservar spoilers na tarefa geral | A orientação posterior remove spoilers somente deste mapa; outros conteúdos preservam seus controles. |
| Pedido inicial de zoom em cima à esquerda | A orientação final permitiu manter o zoom embaixo à direita para seguir a referência. Esta é a posição atual. |
| Créditos fora do canto desejado | Inferior direito, texto branco e fundo preto com transparência. |
| Locais nesta região redundante | Retirar lista geral; manter resultados de busca e mensagens vazias. |
| Afastamento cria um quadradinho e pontos fora da área | Limites do terreno, zoom mínimo proporcional à área e redimensionamento coerente. |
| Mapa pequeno e moldura ocupando espaço | Barras compactas e terreno preenchendo a área disponível, atrás do cartão. |
| Aviso permanente de trabalho de fã | Retirar do rodapé permanente; preservar informações legais recolhidas e créditos. |
| Símbolo ao lado de Mapa interativo | Retirar o símbolo/emoji, mantendo o título textual. |
| Título e divisor fora do eixo | Zerar a margem do título com `.mapa-integrado .barra-do-mapa > h2`; a regra genérica `.painel h2` podia reinserir margem inferior. Usar a mesma especificidade na regra móvel. |
| Orientação e cuidados nos Locais de Poder | Não mostrar esse controle; fornecer descrição direta no cartão. |
| Região como rótulo redundante | Mostrar apenas Pomar Branco após o divisor, com rótulo acessível oculto. |
| Falta de tela cheia | Botão para entrar/sair, Fullscreen API e alternativa CSS para a área da janela, com tratamento de Esc/foco. |
| Detalhes longos e sem ícone | Ícone real da categoria, descrição compacta informativa e links antes da marcação. |
| Barra horizontal aparente nos filtros | Ocultar a barra, permitir arrasto com botão esquerdo e preservar teclado/toque. |
| Enquadrar região como nome | Usar **Centralizar** na cartografia incluída; mapas antigos mantêm seu comportamento próprio. |
| Falta de estado visual da jornada | Indicador circular no mapa, condicionado aos dados existentes; iniciar/desistir continuam disponíveis. |
| Falta de capa no topo | Capa primeiro no mapa e depois também no Guia de Platina, pelo componente compartilhado. |
| Compilação release após pedido de executável | Orientação corrigida: compilar debug quando pedido, sem testes, sem abrir o app e sem gerar release por iniciativa própria. |

## Direitos, falhas e acessibilidade

As condições abaixo resumem a investigação já registrada; esta documentação não realizou uma nova auditoria jurídica. Dados e contribuições da comunidade foram adaptados sob **CC BY-NC-SA 4.0** e mantêm autoria, revisão, atribuição e compartilhamento pela mesma licença em [public/licencas/mapa-pomar-branco.txt](../public/licencas/mapa-pomar-branco.txt). O código comunitário não foi copiado como motor; o aplicativo reutiliza seu Leaflet, com licença própria preservada.

Terreno e ícones são arte da CD PROJEKT RED. O README da fonte declara uso sem permissão específica; a licença dos contribuidores não licencia a arte extraída. A implementação consulta URLs remotas de revisões fixadas, sem copiar tiles/ícones para o instalador, criar espelho ou prometer funcionamento offline. Isso não constitui autorização de redistribuição ou uso comercial. Preservar o registro das limitações e obter esclarecimento do titular antes de ampliar a distribuição desses recursos. Não suprimir a atribuição para aproximar o visual da referência.

A CSP de [tauri.conf.json](../src-tauri/tauri.conf.json) permite as origens/caminhos fixados. Se uma revisão/origem mudar, atualizar configuração, atribuição e documentação de forma coerente; não liberar qualquer origem como solução genérica. Falha de tile deve mostrar aviso e recarga. Falha de ícone recebe `?`; busca, detalhes e progresso devem continuar utilizáveis. Falha da área visual não deve derrubar a ficha inteira. Não mascarar indisponibilidade com outro desenho esquemático.

Marcadores Leaflet são acessíveis por teclado, têm nome/alt e foco com deslocamento. Busca, categorias, seletor, checkbox e links usam controles nativos. O arrasto não elimina a navegação pelo teclado. A entrada/saída de tela cheia conserva os controles e restaura o foco. Textos de tooltips são inseridos como texto, sem interpretar descrições externas como HTML.

## Continuidade e limites da validação

As descrições de compilação abaixo registram etapas históricas. Em 15 de dezembro, a otimização recebeu debug solicitado, sem testes, e o usuário aprovou a navegação. Depois disso, Skellige foi implementada e recebeu debug solicitado sem testes, com 717 pontos iniciais. A ampliação para 721 também recebeu depois debug solicitado sem testes, concluído em 10,89 s no perfil dev. Kaer Morhen foi adicionada em seguida com 64 pontos e também recebeu depois debug solicitado, sem testes, concluído em 12,26 s. A revisão posterior de descrições e checklist de 12 receitas recebeu depois debug solicitado, sem testes: Vite 164 módulos/1,83 s e Tauri dev/7,95 s. O executável atual contém essas receitas e Toussaint inicial, após debug solicitado com Vite 166 módulos/2,07 s e Tauri dev/12,82 s. Não contém a revisão posterior das 30 receitas e descrições de Toussaint, feita sem testes ou compilação. Essa distinção prevalece para o próximo chat.

Antes de editar, localize o problema na camada correta da tabela de arquivos. Preserve IDs, coordenadas, atribuição, migração e separação entre mapa/checklist/conquistas. Para outra região, investigar seus próprios dados, projeção e direitos; não presumir que toda região do projeto usa Mercator. Para outro jogo, reutilizar os componentes e fornecer dados próprios, sem espalhar condições do Witcher no motor genérico.

A adição inicial de Velen e Novigrad em 14 de dezembro recebeu depois a compilação debug solicitada, sem testes ou abertura do aplicativo. A ampliação seguinte para 599 investigou a continuação [msinger/witcher3map](https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9), conservando CC BY-NC-SA 4.0 e filtrando expansão/mod tanto nos marcadores quanto no catálogo de missões. Naquela etapa, manteve as coordenadas compatíveis e os tiles antigos; a etapa atual de Hearts of Stone passou ao terreno ampliado para abranger os novos pontos. Os nomes selecionados foram conferidos por ID nos arquivos de idioma do build Steam 26940956; nomes oficiais e arte continuam pertencendo à CD PROJEKT RED, separados da licença comunitária. Não foram incluídos arquivos `.w3strings`, diálogos ou ferramentas de terceiros.

As etapas de 599, 700 pontos e depois contadores separados/filtro receberam compilação debug após pedidos explícitos, sem testes ou abertura do aplicativo. Naquela etapa o debug incluía a separação em 599/101 e o filtro com checkboxes. Depois, o usuário também pediu debug dos botões nativos e de Todos em alternância, da otimização e de Skellige inicial, sempre sem testes ou abertura do aplicativo. Skellige ampliada recebeu depois debug solicitado; as receitas de Kaer Morhen também receberam debug solicitado e Toussaint inicial também recebeu debug solicitado; a etapa atual sem compilação é a revisão de receitas e descrições de Toussaint. A conferência dos controles, contadores, alinhamento sobre o terreno novo, ícones e persistência permanece com o usuário; não reutilizar resultados antigos como prova de funcionamento dos ajustes.

Os 92 testes e os ensaios nativos registrados anteriormente pertencem às revisões indicadas em [Verificações de versão](verificacoes-de-versao.md), antes de o usuário assumir os testes. O ajuste final de alinhamento e a capa no guia receberam depois compilação debug, sem novos testes nem abertura do aplicativo. Não apresentar builds como aprovação visual ou como validação completa dos locais no jogo. Permanecem pendentes a conferência presencial dos pontos, os nomes de Pomar Branco, o indicador ativo com conta real e o layout final estreito. Os nomes selecionados de Velen foram conferidos documentalmente, sem percorrer a campanha.

As capturas `mapa-pomar-branco.png` e `mapa-pomar-branco-430.png` são históricas da fase esquemática; `mapa-pomar-branco-terreno.png` e `aba-mapa-pomar-branco.png` mostram fases anteriores do terreno real. Nenhuma substitui a especificação atual das barras compactas, sem spoilers/plataformas e com as capas.

| Commit local | Entrega |
| --- | --- |
| `e10ca0a` | Terreno e ícones originais em substituição ao esquema. |
| `914fa78` | Correção da tela vazia e registro da etapa. |
| `c36c1f3` | Acesso ao mapa dentro da página do jogo. |
| `e5ba511` | Filtros e detalhes sobre o terreno na aba integrada. |
| `db639c9` | Mapa único e recuperação das marcações anteriores. |
| `5f807db` | Terreno ampliado, tela cheia e controles compactos. |
| `fcad1d5` | Correção da precedência CSS para alinhar o título ao seletor. |
| `e3575cd` | Capa também no cabeçalho do Guia de Platina. |
| `ca75677` | Dados base de Velen e Novigrad, gerador e atribuição. |
| `ec371b9` | Segunda região, cartografia plana/TMS, contador, busca pelos nomes originais e vínculos editoriais. |
| `d7b2a7c` | Ícones dos marcadores também nos resultados da busca, com alternativa para imagem indisponível. |
| `50ca386` | Ampliação para 599 pontos, filtro das expansões, nomes oficiais por ID e atribuição complementar. |
| `b01c32e` | Relações por item de checklist e passo, novos passos de contratos e Gwent em Novigrad. |
| `c1a4600` | Resgate e retorno do comerciante de Arginas, com posição conferida e IDs preservados. |
| `4c2ef9d` | Terreno ampliado do continente, XYZ plano com y negativo, formatos mistos e atribuição de Hearts of Stone. |
| `0694b76` | 101 pontos de Hearts of Stone, total 700, nomes selecionados, checklist dos oito acampamentos e vínculos ao guia. |
| `7d8928c` | Contadores separados de jogo base e Hearts of Stone, checkbox da expansão combinado com busca/categorias, sem alterar marcações. |
| `2cd0e98` | Botões nativos de opções na aba e Todos alternando as categorias disponíveis da região. |

As entregas esquemáticas anteriores permanecem no histórico Git e não definem o resultado desejado. Nenhuma etapa desta continuidade autoriza push, publicação, execução de testes ou recompilação sem solicitação.
