# Inventário e linha de base da v0.7.0

O ponto de partida é a v0.6.0, no commit `48baaa9`. A entrada do aplicativo abre o Catálogo de jogos. Nesta versão, a navegação principal também oferece Steam, Backup e Armazenamento. Os detalhes de cada jogo reúnem os fluxos de mapa, roteiro e progresso.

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

## Piloto do Catálogo com The Witcher 3

**Avaliação em 1 de dezembro de 2026.** Uma busca no Catálogo do Windows deve levar à página do jogo, às definições de conquistas da Steam e a uma pequena seção de guia dentro do aplicativo, sem importação manual de pacotes.

### Edição e identificadores

| Fonte | Identificador | Como usar |
| --- | --- | --- |
| IGDB | `1942`, The Witcher 3: Wild Hunt (2015) | A documentação da API usa esse ID para o jogo original. O registro público de Remastered (2026) tem o slug `the-witcher-3-wild-hunt-remastered`. O seu ID numérico e a associação com a Steam ainda dependem da consulta autenticada. [Exemplo oficial do ID 1942](https://api-docs.igdb.com/#expander) · [Registro público de Remastered](https://www.igdb.com/games/the-witcher-3-wild-hunt-remastered) |
| Steam | AppID `292030`, The Witcher 3: Wild Hunt — Remastered no PC | A loja e a Comunidade Steam usam esse AppID. A CD PROJEKT RED confirma a atualização para Remastered na Steam e a inclusão das duas expansões. Usar o AppID para consultar conquistas mesmo quando a busca partir do título original, sem depender da instalação do jogo. [Loja Steam](https://store.steampowered.com/app/292030/) · [Conquistas públicas](https://steamcommunity.com/achievements/292030) · [Comunicado de lançamento](https://www.thewitcher.com/us/en/news/52054/the-witcher-3-the-wild-hunt-remastered-is-available-now) |

A busca deve reconhecer **The Witcher 3: Wild Hunt** e preferir o resultado Remastered para PC quando a resposta confirmar a associação com o AppID. Confirmar a associação por metadados de referência externa do provedor ou pelo endereço oficial da loja, com plataforma compatível. O título semelhante, por si só, é insuficiente para unir uma expansão, o jogo original, uma edição completa ou um registro de console ao piloto. [Campos de Game e External Game](https://api-docs.igdb.com/#external-game)

### Catálogo IGDB e credenciais

- Para uso local não comercial, a documentação da IGDB orienta registrar uma aplicação **Confidential** no portal de desenvolvedores da Twitch, com 2FA na conta do operador. O processo local do serviço usa o Client ID e o Client Secret para pedir um token de aplicação pelo fluxo `client_credentials`. A busca usa `POST /v4/games` com `Client-ID` e `Authorization: Bearer`. O jogador usa o Catálogo sem conta Twitch. [Requisitos da IGDB](https://api-docs.igdb.com/#getting-started) · [OAuth da Twitch](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#client-credentials-grant-flow)
- Reusar os padrões do proxy Node.js e da comunicação nativa para uma operação de busca restrita em execução local. Solicitar nome, slug, tipo de jogo, edição quando informada, plataformas e `cover.image_id`. Habilitar a capa fornecida pelo provedor conforme os direitos aplicáveis àquele uso, com estado sem capa quando o campo ou a autorização estiverem ausentes. A IGDB documenta a entrega pelo seu domínio de imagens, recomenda o proxy para aplicações com WebView e fixa 4 requisições por segundo e até 8 em aberto. Proteger o token e o segredo no processo local do serviço e manter a atribuição à IGDB visível junto aos dados. [Solicitações e limites](https://api-docs.igdb.com/#requests) · [Proxy](https://api-docs.igdb.com/#cors-proxy) · [Imagens](https://api-docs.igdb.com/#images)
- A FAQ da IGDB admite cache local, enquanto os termos gerais da Twitch condicionam armazenamento, atualização, atribuição e exclusão de dados. A proposta inicial é manter metadados e capas de terceiros em memória, com prazo limitado à sessão e às regras aplicáveis. A persistência desses dados depende de confirmar a permissão aplicável à operação e separar sua retenção da do progresso do jogador. [FAQ da IGDB](https://api-docs.igdb.com/#faq) · [Contrato de desenvolvedor da Twitch, seções VI, VII, IX e Anexo 1](https://legal.twitch.com/en/legal/developer-agreement/)

#### Testar a busca no Windows

Na raiz do projeto, abra um PowerShell para o serviço local. Informe as credenciais da aplicação Twitch pelos prompts. O serviço escuta em `127.0.0.1:47831` e utiliza o token somente em memória.

```powershell
$env:CASA_DA_PLATINA_IGDB_CLIENTE = Read-Host 'Client ID da aplicação Twitch'
$segredoIgdb = Read-Host 'Client Secret da aplicação Twitch' -AsSecureString
$env:CASA_DA_PLATINA_IGDB_SEGREDO = [pscredential]::new('igdb', $segredoIgdb).GetNetworkCredential().Password
try {
    node .\proxy-igdb\iniciar.mjs
} finally {
    Remove-Item Env:CASA_DA_PLATINA_IGDB_CLIENTE, Env:CASA_DA_PLATINA_IGDB_SEGREDO -ErrorAction SilentlyContinue
    $segredoIgdb.Dispose()
}
```

Para testar capas autorizadas para seu uso, defina `$env:CASA_DA_PLATINA_IGDB_EXIBIR_CAPAS = '1'` no terminal do serviço antes de iniciá-lo. Por padrão a página abre com os metadados do jogo.

Em outro PowerShell, na raiz do projeto, execute `pnpm.cmd tauri dev`. Abra **Catálogo de jogos**, digite `The Witcher 3` e pressione Enter ou use **Buscar na IGDB**. As buscas pelo nome do piloto consultam o registro de slug `the-witcher-3-wild-hunt-remastered`. A página mostra Steam e AppID `292030` quando o registro informa Windows e uma referência compatível. Use **Voltar ao catálogo** para retornar à busca. Os resultados e as imagens ficam em memória, e a seção **Jogos instalados** continua disponível quando a busca online está indisponível.

Na revisão com IGDB simulada, o executável Windows abriu a edição Remastered para PC e preservou a consulta ao voltar. A janela também mostrou carregamento, ausência de resultados, falha do provedor e modo offline, com acesso ao jogo instalado durante a desconexão simulada. A consulta direta a `/v4/games` retornou HTTP `401` sem credenciais. A seleção do registro real, a associação com a Steam e a capa do catálogo dependem de uma consulta autenticada e, no caso da capa, da autorização de uso aplicável.

A prévia local dos detalhes usa a arte publicada pela CD PROJEKT RED no anúncio da edição Remastered. Ela é fornecida pelo simulador de revisão e fica fora dos arquivos do aplicativo. O painel preserva as proporções de imagens verticais e horizontais. A galeria oficial reúne as capturas de tela e os papéis de parede da edição. [Anúncio oficial da edição](https://www.thewitcher.com/us/en/news/52017/announcing-the-witcher-3-wild-hunt-remastered) · [Galeria oficial](https://www.thewitcher.com/br/pt-br/witcher3) · [Termos do centro de imprensa](https://regulations.cdprojektred.com/en/press_regulations)

### Conquistas Steam

- `ISteamUserStats/GetSchemaForGame/v2` recebe AppID e chave da aplicação, com idioma opcional. É o caminho documentado para as definições sem SteamID do jogador. A validação autenticada deve confirmar se a chave disponível no host público retorna títulos, descrições e identificadores estáveis do AppID `292030`, inclusive como trata definições ocultas. As definições ficam separadas da marcação manual e dos desbloqueios importados. [Métodos Steamworks](https://partner.steamgames.com/doc/webapi/isteamuserstats#GetSchemaForGame) · [Hosts e tipos de chave](https://partner.steamgames.com/doc/webapi_overview#addresses)
- O proxy atual usa `GetPlayerAchievements/v1` para o estado de um perfil, com SteamID64 e AppID. Essa operação permanece vinculada à importação opcional. A consulta de definições pode usar uma operação própria, com AppID validado e chave mantida na configuração privada do proxy. Preservar o identificador Steam original para conciliar dados. Para gravar marcações pelo modelo atual, usar uma chave estável e sem colisões que satisfaça o validador local, separada dos identificadores do roteiro. [Proxy atual](../proxy-steam/README.md#contrato-http) · [Termos da Steam Web API](https://steamcommunity.com/dev/apiterms) · [Validação de identificadores](../src-tauri/src/pacotes.rs)

### Sondagens ao vivo

Requisições feitas com `fetch` do Node.js, por HTTPS e sem chave, token ou SteamID de jogador.

| Consulta | Resultado observado |
| --- | --- |
| `POST https://api.igdb.com/v4/games`, busca por `The Witcher 3` | HTTP `401`. Faltam o Client ID e o segredo de uma aplicação Twitch confidencial para obter o token e verificar a resposta autenticada. |
| `GET https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?appid=292030&l=brazilian` | HTTP `400` sem chave. A documentação exige chave e o processo de teste estava sem `CASA_DA_PLATINA_STEAM_CHAVE`. A resposta com a chave registrada para a aplicação permanece pendente. |
| `GET https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=292030` | HTTP `200`. A resposta trouxe 78 entradas agregadas com `name` e `percent` na amostra inspecionada. Esse retorno serve para confirmar estatísticas públicas e deixa títulos localizados, descrições e desbloqueios individuais para as respectivas fontes. |

### Guia curto e comportamento local

O primeiro checklist proposto cobre **Conferir a carta de Gwent de Zoltan Chivay**, no Remastered 5.02 para PC. A nota oficial em português vincula essa carta à Árvore do Enforcado, em Velen, e descreve a correção na versão 5.02. O teste dentro do jogo fica pendente para confirmar o fluxo em um save compatível. [Notas oficiais da versão 5.02](https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel) · [Publicação para o AppID 292030](https://store.steampowered.com/news/app/292030/view/680768104678031438)

A redação pode ser própria e curta. Confira se a carta já aparece na sua coleção. Se estiver faltando na edição indicada, procure junto à Árvore do Enforcado em Velen. Marque o item na Casa da Platina ao confirmar a carta na coleção. O piloto cobre essa carta, com fonte e versão à vista. As diretrizes do estúdio restringem a incorporação de conteúdo de fãs em produtos de terceiros. Usar a nota como referência para os fatos, com atribuição e aviso de independência, e manter cartas ilustradas, mapas, imagens extraídas e textos de terceiros fora do pacote do guia. [Diretrizes de conteúdo de fãs, seção 2](https://www.cdprojektred.com/pt-br/fan-content)

Entregar o texto próprio com o aplicativo e validar internamente o roteiro antes de exibi-lo na página do jogo. Reusar os modelos de roteiro, checklist e spoilers, com uma identidade local estável entre buscas e atualizações. Conservar os pacotes do usuário em `catalogo.sqlite`, as marcações, etapas e preferências em `progresso.sqlite` e a importação opcional do perfil em `steam.sqlite`. Resolver o vínculo com um pacote já instalado pelo AppID validado, preservando os IDs e dados locais. Verificar no Windows o primeiro acesso, a falta de conexão ou falha do serviço, a lista vazia, a persistência das marcações e o acesso offline ao guia entregue com o app. [Catálogo local](../src-tauri/src/catalogo_local.rs) · [Progresso local](../src-tauri/src/progresso_local.rs) · [Cache da Steam](../src-tauri/src/steam_local.rs)

O Catálogo deve manter os resultados e guias locais acessíveis quando a busca externa estiver indisponível. Mostrar estados distintos para consulta em andamento, resposta vazia, falta de conexão e falha do provedor. Na validação do fluxo, conferir que o jogador reabre o guia e suas marcações após reiniciar offline, inclusive se a capa e as definições remotas ainda estiverem indisponíveis.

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

## Verificações executadas nesta etapa

- `node --test .\testes\*.test.mjs` passou com 33 testes.
- `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` passou.
- `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` passou com 69 testes. Dois pontos de entrada de subprocessos ficaram fora da execução direta e foram acionados pelos testes de interrupção.
- A compilação Tauri de produção com o identificador de teste passou. Na janela nativa, o Catálogo vazio recebeu o pacote de exemplo pelo seletor do Windows. O jogo apareceu no Catálogo, as duas regiões do mapa carregaram e o retorno ao Catálogo funcionou. A troca de região usou as setas e `Enter` com o seletor aberto.
- A matriz de teclado, contraste, janelas menores e estados offline será executada nas revisões de cada tela e repetida na verificação final.
