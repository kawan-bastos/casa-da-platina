# Inventário e linha de base da v0.7.0

O ponto de partida é a v0.6.0, no commit `48baaa9`. A entrada do aplicativo abre o Catálogo de jogos. Nesta versão, a navegação principal também oferece Steam, Backup e Armazenamento. Os detalhes de cada jogo reúnem os fluxos de mapa, roteiro e progresso.

Este inventário registra a interface da época. A instalação manual atual fica em **Catálogo de Jogos → Todos os jogos → Pacotes locais**. [Fluxo atual de pacotes locais](desenvolvimento.md#instalar-remover-e-reinstalar-pacotes)

## Cobertura da interface

| Superfície na v0.6.0 | Fluxos e estados para revisar | Situação da referência visual |
| --- | --- | --- |
| Início (nova entrada para a v0.7.0) | Abrir o catálogo e os conteúdos disponíveis, retomar um roteiro salvo e consultar o progresso local. Conferir carregamento, perfil sem pacotes, erro de leitura e acesso sem internet. | Recebida. `Dashboard Casa da Platina em Destaque.png`. |
| Guias de Platina (`#/?conteudo=guia`) | Buscar guias, combinar plataforma, perdíveis e situação, ordenar e paginar. Abrir os detalhes, iniciar ou retomar um roteiro e voltar à mesma listagem. Conferir catálogo vazio, filtros sem resultados, falha de leitura e acesso offline. | Recebida. Ilustração de Guias de Platina. |
| Catálogo de jogos (`#/`) | Buscar por título, combinar filtros de plataforma e conteúdo, limpar filtros, abrir um jogo e instalar pacote JSON. Conferir catálogo vazio, busca sem resultados, falha de leitura, pacote inválido ou duplicado e reabertura offline. | Pendente. |
| Detalhes do jogo (`#/jogos/<identificador>`) | Consultar descrição, plataformas, notas, referências e metadados do pacote. Atualizar ou remover conteúdo, voltar ao catálogo e abrir um favorito antigo de jogo removido. Conferir erro, progresso preservado após atualização ou reinstalação e ausência de conteúdo. | Pendente. |
| Modo Platina, dentro dos detalhes | Iniciar e retomar roteiro, alternar etapas, salvar etapa atual, marcar conquistas e itens de checklist, consultar alertas e alternar os três modos de spoiler. Conferir progresso de jogo base e DLC, falha de leitura ou gravação e persistência offline. | Pendente. |
| Mapas interativos, dentro dos detalhes | Abrir e fechar mapa, trocar região, ajustar zoom, enquadrar, filtrar camadas, buscar marcadores, abrir detalhes e marcar vínculos com o roteiro. Conferir carregamento, pacote sem mapa, nenhum marcador, carta indisponível, nova tentativa e imagem local offline. | Pendente. |
| Integração Steam (`#/steam`) | Vincular perfil público, filtrar biblioteca, abrir jogo instalado, atualizar a importação, ativar ou pausar atualizações automáticas e desvincular. Conferir perfil privado, importação vazia, proxy indisponível, limite de consultas e uso offline dos dados já importados. | Pendente. |
| Backup e recuperação (`#/backup`) | Exportar e abrir backup, revisar a prévia, cancelar ou confirmar a substituição do progresso e abrir a cópia de recuperação. Conferir arquivo inválido, pacotes ausentes ou em outra versão e falha de gravação. | Pendente. |
| Armazenamento (`#/armazenamento`) | Consultar os tamanhos do catálogo e dos pacotes, abrir detalhes, remover um pacote e verificar a atualização dos totais. Conferir lista vazia, erro de leitura, nova tentativa e funcionamento offline. | Pendente. |

Os diálogos principais são a confirmação de remoção (nos detalhes e no Armazenamento), a confirmação de desvinculação da Steam e a confirmação de restauração do backup. Há seletores nativos do Windows para instalar ou atualizar um pacote, abrir um backup e exportá-lo. Em cada revisão, confira se o diálogo tem nome acessível, se o foco inicial é previsível, se `Tab` e `Shift+Tab` mantêm o foco dentro da confirmação e se `Esc` devolve o foco ao acionador, quando ele continua disponível.

A imagem do Início fornece a hierarquia do destaque, dos atalhos, da retomada e do painel de progresso. A Biblioteca Steam é uma seção da Integração Steam, e checklists e progresso manual ficam no Modo Platina. A ordem de revisão segue uma tela por vez, com sua referência e a aprovação da entrega anterior.

## Revisão do Início

A captura da primeira proposta mostrava títulos grandes e ícones repetidos no conteúdo. A revisão aproxima as proporções da ilustração, preserva os ícones de navegação e dos quatro atalhos e dá destaque ao troféu platina no painel de progresso. Capas maiores ajudam a identificar os guias e a retomada. Em janelas estreitas, os painéis passam para baixo do conteúdo principal e a navegação passa para o topo.

As duas capas retratam Arquipélago do Âmbar e Estação dos Ventos, jogos fictícios dos pacotes de exemplo. Junto com o troféu, somam cerca de 299 kB de arquivos locais compactados e dispensam serviços, dependências ou licenças de imagens de jogos comerciais. Pacotes com outros identificadores ganham cartões tipográficos. Os exemplos aparecem ao instalar seus pacotes.

O resumo usa conquistas e checklists marcados pelo jogador nos pacotes instalados. Um guia conta como concluído quando tem objetivos e todos os seus itens e conquistas estão marcados. As barras nas próximas conquistas contam somente itens de checklists vinculados, com a unidade indicada junto à barra. O Início utiliza os títulos públicos das conquistas na busca e deixa as revelações dos pacotes sob o controle de spoilers no guia.

O destaque usa arte panorâmica com uma camada escura sobre a área do título. Os cartões exibem as imagens disponíveis para o jogo. Em **Continue de onde parou** e nos cartões com guia, o percentual representa as conquistas e os itens de checklist marcados no guia.

### Verificação do Início no Windows

- A compilação de produção em perfil isolado abriu com o catálogo vazio e exibiu a ação de instalar um pacote. Com os dois pacotes de exemplo e as etapas salvas no perfil de teste, a tela mostrou dois jogos instalados e em progresso, os guias e suas conquistas pendentes.
- Pelo teclado, `Ctrl+K` moveu o foco para a busca, `Enter` permitiu acessar o resultado **Luz da Enseada** e **Continuar guia** abriu **Atravessar o canal**, a etapa salva. Com a rede externa da WebView2 bloqueada e o estado offline simulado, a busca e a carta local da **Ilha da Enseada** continuaram disponíveis.
- No tamanho de 1.340 × 792 e na área de conteúdo emulada de 620 × 540, a tela ficou sem rolagem horizontal. Em 620 × 540, a navegação passou para o topo e os painéis foram movidos para baixo. Com a preferência por movimento reduzido emulada, a tela não apresentou animações.
- Passaram 36 testes de Node.js, 70 testes de Rust, a formatação Rust, a checagem TypeScript e a compilação Tauri de produção sem instalador. A comparação de consumo com a v0.6.0 fica para a verificação final.

## Revisão de Guias de Platina

O atalho de guias abre uma listagem dedicada no endereço já usado pela configuração de guias do Catálogo. A navegação lateral e a busca geral do Início reaparecem aqui. A busca da seção encontra títulos e plataformas dos guias instalados, e **Meus guias** filtra a lista pela situação do progresso manual. O retorno dos detalhes preserva busca, filtros, ordem e tamanho da página durante a sessão.

A ilustração orientou a posição da busca, do resumo, dos filtros e da paginação. Os cartões reusam as capas locais do Arquipélago do Âmbar e da Estação dos Ventos, e os demais usam títulos e descrições. A lista emprega plataformas declaradas e alertas de perdíveis presentes no pacote. A ordenação é alfabética e os cartões oferecem acesso ao roteiro e aos detalhes. Favoritos, estimativas de tempo, dificuldade, gênero e datas de publicação ainda não fazem parte do catálogo.

### Verificação de Guias de Platina no Windows

- Em perfil isolado, a tela mostrou o primeiro acesso sem guias e devolveu o foco para **Instalar pacote** ao cancelar o seletor com `Esc`. O catálogo ignorou um pacote instalado sem roteiro na contagem de guias.
- Com os dois guias de exemplo, **Concluídos** mostrou somente a Estação dos Ventos. A busca por **ambar pc** encontrou apenas o Arquipélago do Âmbar. **Continuar guia** abriu **Atravessar o canal** e a volta preservou a busca. A ordenação **Título Z–A** inverteu os cartões e a busca permaneceu disponível com o estado offline da WebView2 simulado.
- Após simular um registro inválido no perfil descartável, **Guias indisponíveis** informou a falha. Ao retirar o registro e acionar **Tentar novamente**, a primeira página exibiu 6 de 8 guias de teste. A segunda exibiu os dois restantes. Alterar o tamanho da página por teclado voltou à primeira com os oito guias. Os filtros de PlayStation e perdíveis combinados mostraram o estado sem resultados.
- A lista usou três colunas na janela de 1.340 × 792 e uma na área emulada de 620 × 540, sem rolagem horizontal. Com a preferência emulada de movimento reduzido, a tela permaneceu estática.
- Passaram 37 testes de Node.js, 70 testes de Rust, a formatação Rust, a checagem TypeScript e a compilação Tauri de produção sem instalador.

## Catálogo automático e jornada da v0.7.0

A revisão da v0.7.0 organizou o Início, o Catálogo e os Guias de Platina em torno da página do jogo. Na configuração atual, o Catálogo reúne os jogos incluídos, guias publicados disponíveis e pacotes locais. A busca filtra por título e plataforma.

| Tela | Critério de aceitação |
| --- | --- |
| Início | Mostrar a seleção editorial, destacar guias e retomar o progresso salvo. |
| Catálogo de jogos | Permitir a busca por título e plataforma e abrir a ficha correspondente. |
| Página do jogo | Abrir a mesma edição a partir do Início, do Catálogo e dos Guias. Exibir as definições Steam de The Witcher 3 para PC quando disponíveis. |
| Guias de Platina | Listar guias publicados e abrir o roteiro na ficha do jogo. |
| Dados locais | Preservar pacotes instalados, marcações, etapas, preferências e backups. |

A associação de um pacote instalado com a ficha de The Witcher 3 exige AppID `292030`, edição Remastered, Windows e um único pacote compatível. As chaves locais continuam identificando o progresso e o backup. [Regras dos pacotes](../src-tauri/src/pacotes.rs) · [Progresso local](../src-tauri/src/progresso_local.rs) · [Backup](../src-tauri/src/backup_local.rs)

## Piloto do Catálogo com The Witcher 3

**Avaliação em 1 de dezembro de 2026.** The Witcher 3 valida a busca, a seleção da edição, as conquistas e uma seção de guia dentro do aplicativo.

### Edição e identificadores

| Fonte | Identificador | Como usar |
| --- | --- | --- |
| Steam | AppID `292030`, The Witcher 3: Wild Hunt — Remastered no PC | A loja e a Comunidade Steam usam esse AppID. A CD PROJEKT RED confirma a atualização para Remastered na Steam e a inclusão das duas expansões. Usar o AppID para consultar conquistas mesmo quando a busca partir do título original, sem depender da instalação do jogo. [Loja Steam](https://store.steampowered.com/app/292030/) · [Conquistas públicas](https://steamcommunity.com/achievements/292030) · [Comunicado de lançamento](https://www.thewitcher.com/us/en/news/52054/the-witcher-3-the-wild-hunt-remastered-is-available-now) |

### Conquistas Steam

- `ISteamUserStats/GetSchemaForGame/v2` recebe AppID e chave da aplicação, com idioma opcional. É o caminho documentado para as definições sem SteamID do jogador. As definições ficam separadas da marcação manual e dos desbloqueios importados. [Métodos Steamworks](https://partner.steamgames.com/doc/webapi/isteamuserstats#GetSchemaForGame) · [Hosts e tipos de chave](https://partner.steamgames.com/doc/webapi_overview#addresses)
- Abra The Witcher 3 Remastered pelo Início ou pelo Catálogo com a edição Steam para PC confirmada. A seção **Conquistas Steam** consulta as definições pelo proxy configurado em `CASA_DA_PLATINA_STEAM_URL_PROXY`, sem exigir vínculo de perfil. A aba oferece busca por nome ou descrição e os filtros **Todas**, **Marcadas** e **Pendentes**. **Sem spoilers** vem ativado e agrupa as conquistas ocultas sob um cadeado. A busca da aba também respeita essa opção. A busca geral do Início e dos Guias encontra os títulos públicos após o primeiro carregamento.
- Os ícones vêm das referências oficiais retornadas pela Steam. O aplicativo carrega os JPEGs à medida que aparecem na tela e usa o troféu da interface quando o ícone está indisponível. Com **Sem spoilers** ativo, os ícones das conquistas ocultas ficam fora da lista. [Conquistas na Comunidade Steam](https://steamcommunity.com/achievements/292030)
- Cada marcação manual usa o AppID e uma representação hexadecimal do identificador Steam original em `progresso.sqlite`. As definições permanecem em memória durante a sessão. Depois de abrir a lista, é possível marcar offline. Ao reiniciar, a lista precisa de conexão para carregar e exibir as marcações salvas. A importação do perfil continua usando `GetPlayerAchievements/v1` e `steam.sqlite`. [Contrato do proxy](../proxy-steam/README.md#contrato-http) · [Termos da Steam Web API](https://steamcommunity.com/dev/apiterms)
- A prévia Windows, em perfil isolado e com respostas simuladas, confirmou marcação pelo teclado e offline, persistência após fechar e reabrir, busca sem revelar spoilers, recuperação após falha e preservação do progresso quando a lista vem vazia. Portal 2 abriu sem a seção de conquistas do piloto.

### Sondagens ao vivo

Requisições à Steam feitas com `fetch` do Node.js, por HTTPS, sem chave ou SteamID de jogador.

| Consulta | Resultado observado |
| --- | --- |
| `GET https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?appid=292030&l=brazilian` | HTTP `400` sem chave. A documentação exige chave e o processo de teste estava sem `CASA_DA_PLATINA_STEAM_CHAVE`. A resposta com a chave registrada para a aplicação permanece pendente. |
| `GET https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=292030` | HTTP `200`. A resposta trouxe 78 entradas agregadas com `name` e `percent` na amostra inspecionada. Esse retorno serve para confirmar estatísticas públicas e deixa títulos localizados, descrições e desbloqueios individuais para as respectivas fontes. |

### Validação autenticada local

A chamada autenticada à Steam respondeu HTTP `200` com 78 conquistas em `game.availableGameStats.achievements`. Como o retorno veio sem `gameName`, a leitura do aplicativo descartava a lista. Com a correção, o proxy retornou 78 títulos, 52 descrições e 26 conquistas ocultas. [Método GetSchemaForGame](https://partner.steamgames.com/doc/webapi/ISteamUserStats#GetSchemaForGame)

Na compilação Windows ligada aos serviços locais autenticados, The Witcher 3 abriu pelo Início e pela busca com filtro de Windows. A lista mostrou 52 conquistas com o modo sem revelações e incluiu **Passou no Teste**. A busca geral encontrou a conquista e focou sua linha. A marcação manual e um item do guia persistiram separadamente após recarregar a janela. Portal 2 exibiu **Guia ainda indisponível**. O perfil estava sem pacotes instalados e sem conta Steam vinculada. A consulta de capas permaneceu desativada nessa rodada.

O serviço HTTPS da versão do jogador ainda precisa ser definido e testado em um perfil limpo.

### Guia curto e comportamento local

O guia incluído na compilação cobre a **Carta de Gwent de Zoltan Chivay** na edição Remastered 5.02 para PC. O checklist tem dois itens para conferir a coleção e confirmar a carta. A localização em Velen foi conferida nas notas oficiais do patch 5.02. A reprodução em um jogo salvo no qual a carta esteja ausente permanece pendente. [Notas oficiais da versão 5.02](https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel)

O texto e o checklist são próprios da Casa da Platina. A seção identifica o guia como independente, informa a versão e oferece acesso às notas oficiais. O arquivo de conteúdo contém texto e identificadores de progresso. [Arquivo do guia](../conteudo/the-witcher-3-remastered.json) · [Diretrizes de conteúdo de fãs, seção 2](https://www.cdprojektred.com/pt-br/fan-content)

A página canônica do piloto é `#/jogos/steam/292030`. A seleção e a busca do catálogo apontam para ela quando a correspondência do AppID e da edição é confirmada. O Início e a lista de Guias abrem o roteiro na própria página. A navegação direta e a retomada pelo Início funcionam offline com os metadados mínimos incluídos no app.

O progresso do roteiro publicado usa uma identidade local própria em `progresso.sqlite`. O pacote instalado compatível fica acessível pela página do jogo e mantém a identidade usada nos links anteriores, no progresso e no backup. As conquistas Steam continuam com marcações manuais e importação separadas do roteiro. [Catálogo local](../src-tauri/src/catalogo_local.rs) · [Progresso local](../src-tauri/src/progresso_local.rs) · [Cache da Steam](../src-tauri/src/steam_local.rs)

Em uma prévia Windows com catálogo e Steam simulados, o Início, o Catálogo, a busca e os Guias abriram o mesmo jogo. O roteiro de um pacote instalado compatível continuou acessível. Após fechar a prévia, desligar os dois simuladores e reabrir o aplicativo, o Início retomou a etapa e as marcações salvas. Foi possível marcar o item restante e abrir a página pelo catálogo local sem capa e sem definições remotas.

## Linha de base no Windows

Medição em 1 de dezembro de 2026, em Windows 11 Enterprise x64, versão 25H2 (build 26200.9278), com AMD Ryzen 7 5700 (16 processadores lógicos), 15,9 GiB de memória física detectada e WebView2 158.0.4370.45. Compilação Tauri de produção otimizada com Rust 1.100.1 MSVC, Node.js 24.22.3 e pnpm 10.34.9, sem empacotamento NSIS. A configuração de teste manteve a janela em 1.000 × 680 e trocou o identificador e o título para isolar os dados. O perfil continha somente o pacote fictício Arquipélago do Âmbar, sem marcações e sem perfil Steam vinculado. O Vite ficou desligado. A Steam estava aberta em segundo plano.

### Procedimento

1. Gere o executável da versão a comparar com `pnpm.cmd tauri build --no-bundle --config $configuracaoDeTeste -- --locked --offline`, usando um identificador Tauri de teste. Abra a janela, instale [Arquipélago do Âmbar](../exemplos/pacotes/arquipelago-do-ambar.json), feche a janela e reutilize o perfil do aplicativo e da WebView2 nas repetições.
2. Use a depuração da WebView2 em loopback para ler os tempos da página. Faça uma abertura de aquecimento, seguida de cinco inícios de processo com pausa de dois segundos. Meça desde a solicitação de início do executável até a primeira pintura de conteúdo registrada pela WebView2. Registre também quando a lista do catálogo aparece no DOM, consultada em intervalos de aproximadamente 25 ms. Essa segunda medida inclui o atraso de observação.
3. Deixe o Catálogo visível por cinco segundos sem interação. Colete dois instantâneos da árvore de processos do aplicativo (executável e descendentes WebView2), com cerca de 30 segundos entre eles. Divida a variação acumulada de tempo de CPU pelo intervalo e pelos 16 processadores lógicos. No último instantâneo, some a memória residente e os bytes privados. A soma de memória residente pode contar páginas compartilhadas mais de uma vez.
4. Em uma nova sessão, abra os detalhes do Arquipélago do Âmbar, acione **Abrir mapa**, troque de **Ilha da Enseada** para **Ilha do Pontal** e use **Voltar ao catálogo**. Meça desde o evento de acionamento até o quadro após a carta terminar de carregar, ou após a lista reaparecer no caso do catálogo.

### Resultados

| Medida | Resultado na v0.6.0 |
| --- | --- |
| Início do processo até a primeira pintura de conteúdo | Mediana de **679 ms**. Amostras de 648, 721, 672, 702 e 679 ms. |
| Início do processo até a primeira observação da lista do Catálogo | Mediana de **707 ms**. Amostras de 659, 741, 707, 727 e 705 ms. |
| CPU em repouso no Catálogo | **0,062%** da capacidade total em 31,32 s, com o executável e seis processos WebView2. |
| Memória em repouso no Catálogo | **198,2 MiB** de bytes privados e **398,2 MiB** de memória residente somada. |
| Abrir mapa até a carta da Ilha da Enseada | **509 ms**. |
| Trocar para a Ilha do Pontal | **44 ms**. |
| Voltar dos detalhes ao Catálogo | **10 ms**. |

Os tempos dos fluxos interativos vêm de uma amostra por ação em uma sessão. A primeira abertura do mapa inclui o carregamento do Leaflet e da carta local. As medições de início usam o perfil e os caches já aquecidos. A execução com um jogo aberto e a comparação entre versões ficam para a verificação da v0.7.0. Na comparação, registre a prontidão da nova tela Início e o tempo para acessar o Catálogo separadamente, pois o Catálogo era a entrada da v0.6.0.

## Verificações da linha de base

- `node --test .\testes\*.test.mjs` passou com 33 testes.
- `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` passou.
- `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` passou com 69 testes. Dois pontos de entrada de subprocessos ficaram fora da execução direta e foram acionados pelos testes de interrupção.
- A compilação Tauri de produção com o identificador de teste passou. Na janela nativa, o Catálogo vazio recebeu o pacote de exemplo pelo seletor do Windows. O jogo apareceu no Catálogo, as duas regiões do mapa carregaram e o retorno ao Catálogo funcionou. A troca de região usou as setas e `Enter` com o seletor aberto.
- A matriz de teclado, contraste, janelas menores e estados offline foi repetida na revisão abaixo.

## Revisão no Windows da v0.7.0

Para distribuição, defina a origem HTTPS do proxy Steam com `CASA_DA_PLATINA_STEAM_URL_PROXY` na compilação. Para desenvolvimento, a variável no processo do aplicativo permite testar outro proxy. A chave Steam fica no servidor. [Configuração do proxy Steam](../proxy-steam/README.md)

- Gerado um instalador NSIS x64 com versão `0.7.0`, identidade isolada e endereços locais. O 7-Zip confirmou a integridade da extração e a licença do Leaflet extraída tem o mesmo SHA-256 da licença no projeto. A revisão usou o executável extraído e iniciou o processo sem as variáveis dos serviços.
- Em perfil sem pacotes ou conta vinculada, os simuladores forneceram os jogos iniciais. A revisão passou por paginação, busca, resposta vazia, falha do provedor, edição do piloto e Portal 2. Depois de perder a conexão, a página do jogo voltou a mostrar a capa ao reconectar. Após reiniciar com os serviços desligados, o Início retomou o guia e o checklist. A marcação Steam permanecia no perfil, e a lista informou que precisa de conexão para carregar.
- `Tab` e `Enter` ativaram **Ir para o conteúdo** e levaram o foco visível à busca. `Ctrl+K` focou o mesmo campo a partir da navegação. A paginação focou os cartões do Catálogo, e um resultado de conquista levou o foco à linha correspondente. Na saída do Armazenamento, o Início voltou a ocupar a área de conteúdo.
- Início, Guias e página do piloto foram testados em larguras de 1.000, 620 e 380 px na WebView2, com movimento reduzido, sem rolagem horizontal. Nas amostras da página do jogo, as razões de contraste foram **15,89:1** para o título das conquistas, **9,24:1** para a descrição, **12,43:1** para o contorno de foco e **9,69:1** para o texto do botão de abrir o guia. [Referência de contraste da WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- Passaram 46 testes Node.js, 72 testes Rust e a compilação TypeScript, Vite e Tauri. Dois pontos de entrada de subprocessos Rust são chamados pelos testes de interrupção.

### Comparação de desempenho

Foram realizadas cinco aberturas após um aquecimento, com janela configurada em 1.000 × 680 e o pacote Arquipélago do Âmbar no perfil de medição. A v0.7.0 abriu no Início e carregou seis jogos com simuladores locais. A v0.6.0 abriu diretamente no Catálogo local. A lista inicial e o acesso ao Catálogo foram medidos separadamente para refletir essa diferença.

| Medida | v0.6.0 | Revisão v0.7.0 |
| --- | ---: | ---: |
| Primeira pintura de conteúdo, mediana | 679 ms | 575 ms |
| Primeira lista observada, mediana | 707 ms no Catálogo local | 807 ms no Início com simulador |
| Acesso ao Catálogo a partir do Início já carregado, mediana | — | 22 ms |
| CPU em repouso na árvore do app, percentual do total da máquina | 0,062% | 0,009% |
| Memória residente da árvore do app | 398,2 MiB | 389,6 MiB |
| Memória privada da árvore do app | 198,2 MiB | 276,9 MiB |

A amostra da revisão usou 31,26 segundos em repouso no Catálogo. A memória privada ficou 78,7 MiB acima da linha de base. A comparação observa telas com conteúdos e serviços diferentes e serve como referência para repetir a medição com dados reais.

Em uma amostra adicional com o processo de The Witcher 3 aberto (DirectX 12), a primeira pintura ocorreu em **673 ms**, a lista do Início apareceu em **879 ms** e o acesso ao Catálogo levou **34 ms**. Durante 31,60 segundos de repouso no Catálogo, a árvore do app usou **0,019%** da CPU total, **390,8 MiB** residentes e **266,8 MiB** privados. Os números registram o consumo da Casa da Platina com o jogo aberto em paralelo.

### Verificação da entrega local

- O build de produção gerou o instalador NSIS x64 com a versão `0.7.0` e os endereços locais do Catálogo e da Steam. O teste de extração confirmou a integridade do pacote, a versão do executável e as licenças do Leaflet e do Paper Shaders.
- No executável extraído, o Início abriu na primeira execução do perfil de interface. O Catálogo carregou pelo serviço local e encontrou **Portal 2** pela busca. O guia de Gwent abriu com a WebView2 offline. Em 460 px, Configurações e o painel de notificações couberam na janela, e `Esc` devolveu o foco ao sino.
- Passaram 53 testes Node.js, 72 testes Rust, a formatação Rust e a compilação TypeScript, Vite e Tauri. Dois pontos de entrada Rust são executados como subprocessos pelos testes de interrupção. A Steam foi coberta pelos testes automatizados. O serviço local da Steam estava desligado durante esta verificação da janela.

### Pendências para distribuição

Para distribuir os recursos Steam online, configure uma origem HTTPS para o proxy e confira a primeira abertura em um perfil Windows limpo. O [roadmap](roadmap.md#distribuição-no-windows) acompanha essa etapa.

### Validação com dados reais

#### Preparar o proxy Steam local

A operação `GetSchemaForGame` usa uma chave de usuário da Steam Web API. Use uma chave autorizada para a aplicação. [Registro de chave Steam](https://steamcommunity.com/dev/apikey) · [Método GetSchemaForGame](https://partner.steamgames.com/doc/webapi/ISteamUserStats#GetSchemaForGame)

No terminal da Steam, inicie o serviço em `127.0.0.1:8787`.

```powershell
$chave = Read-Host 'Chave da Steam Web API da aplicação' -AsSecureString
try {
    $env:CASA_DA_PLATINA_STEAM_CHAVE = [pscredential]::new('steam', $chave).GetNetworkCredential().Password
    node .\proxy-steam\iniciar.mjs
} finally {
    Remove-Item Env:CASA_DA_PLATINA_STEAM_CHAVE -ErrorAction SilentlyContinue
    $chave.Dispose()
}
```

#### Conferir o proxy e abrir um perfil limpo

Em outro terminal, consulte as definições de The Witcher 3 pelo AppID.

```powershell
$steam = 'http://127.0.0.1:8787'
$definicoes = Invoke-RestMethod "$steam/v1/definicoes-conquistas" -Method Post -ContentType 'application/json' `
    -Body '{"idAplicativo":292030}'
if (!($definicoes.dados | Where-Object { $_.titulo })) {
    throw 'A Steam precisa retornar definições com título para o piloto.'
}
@($definicoes.dados).Count
```

Prepare as dependências conforme o README. Use um identificador de teste exclusivo para abrir a janela sem importar pacotes ou progresso de outro perfil. Use o mesmo arquivo de configuração ao reabrir para conferir a persistência.

```powershell
pnpm.cmd install --frozen-lockfile
$configuracao = Join-Path $env:TEMP "casa-da-platina-validacao-$PID.json"
@{ productName = 'Casa da Platina Revisao'; version = '0.7.0'; identifier = "com.casadaplatina.teste.validacao$PID" } |
    ConvertTo-Json | Set-Content -LiteralPath $configuracao -Encoding ASCII
$env:CASA_DA_PLATINA_STEAM_URL_PROXY = $steam
pnpm.cmd tauri dev --config $configuracao
```

1. Abra **Início** e confirme que os jogos aparecem sem digitar uma busca. Abra The Witcher 3 pelo destaque, pelo Catálogo e pela busca. Confira que os três caminhos abrem a página `#/jogos/steam/292030`.
2. Em **Conquistas Steam**, confira títulos e descrições reais, marque uma conquista visível e busque pelo título no Início. Em **Guias em destaque**, abra a seção de Gwent, salve a etapa e marque um item do checklist.
3. Feche o aplicativo e encerre o proxy com `Ctrl+C`. Reabra com o mesmo arquivo de configuração e confira o guia e o checklist no Início. Reinicie o proxy para conferir a lista de conquistas Steam.

#### Rodar os testes e compilar a revisão

```powershell
node --test .\testes\*.test.mjs
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo test --manifest-path src-tauri/Cargo.toml --locked
pnpm.cmd tauri build --config $configuracao -- --locked
```

O instalador usa o endereço do proxy Steam definido no terminal da compilação. Para conferir a distribuição, compile com a origem HTTPS do proxy e repita a primeira abertura em outro perfil Windows.

#### Histórico do piloto

| Commit | Mudança |
| --- | --- |
| `23ea74b` | Define o catálogo automático como escopo da v0.7.0 |
| `3099b97` | Preenche o Início e o Catálogo com jogos automaticamente |
| `1d44578` | Ajusta o Início com arte de fundo, capas e progresso |
| `55e4507` | Mostra conquistas Steam no piloto de The Witcher 3 |
| `ccd843d` | Publica a primeira seção do guia de The Witcher 3 |
| `23d1d53` | Prepara a revisão da v0.7.0 para o Windows |
