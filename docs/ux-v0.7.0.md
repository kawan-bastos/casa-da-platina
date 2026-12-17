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

No catálogo automático, o destaque usa a arte panorâmica da edição como fundo, com uma camada escura sobre a área do título. Os cartões preferem a capa e exibem a arte panorâmica quando a capa estiver ausente. O serviço só envia imagens quando `CASA_DA_PLATINA_IGDB_EXIBIR_CAPAS` está habilitada para uso autorizado. Em **Continue de onde parou** e nos cartões com guia, o percentual representa as conquistas e os itens de checklist marcados no guia. Jogos sem guia disponível exibem essa situação. A prévia Windows usa respostas simuladas e imagens públicas da Steam fora dos arquivos do aplicativo. [Arte e tamanhos da IGDB](https://api-docs.igdb.com/#images)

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

**Escopo revisado em 1 de dezembro de 2026.** O aplicativo Windows abre em **Início**. Em um perfil limpo com internet, jogos reais já aparecem para explorar. O serviço do Catálogo atende o aplicativo com credenciais da aplicação. O jogador pode navegar, buscar e abrir um jogo sem conta no provedor, configuração de chaves ou importação de arquivos.

| Tela | Critério de aceitação |
| --- | --- |
| Início | Mostrar jogos do catálogo automaticamente e destacar guias publicados pela Casa da Platina. Usar **Jogos populares** somente depois de verificar uma métrica adequada e atual. Com uma seleção editorial de jogos reais, usar **Jogos selecionados**. Manter os atalhos e a retomada com o progresso disponível. |
| Catálogo de jogos | Abrir com uma primeira lista e carregar mais jogos durante a navegação. Aplicar busca por título e filtros de plataforma à mesma listagem. Informar carregamento, falta de conexão, falha do serviço e busca sem resultados com linguagem voltada ao jogador. Usar **Fontes** na página do jogo para a atribuição em local fixo e visível, conforme os termos aplicáveis. |
| Página do jogo | Abrir o mesmo endereço e a mesma edição pelo Início, pela lista, pela busca ou por um guia em destaque. Exibir a plataforma e validar a referência externa antes de associar conquistas ou guias. Mostrar as definições Steam de The Witcher 3 para PC sem vínculo de perfil. Usar os títulos disponíveis na busca que já encontra conquistas, respeitando o controle de spoilers. As definições, as marcações manuais e os desbloqueios importados têm fontes e estados próprios. |
| Guias de Platina | Listar e destacar guias publicados, vinculados a um jogo existente. Abrir o guia pela página desse jogo. Mostrar **Guia em criação** quando houver trabalho em andamento registrado e **Guia ainda indisponível** nos demais casos. Validar uma seção interna de The Witcher 3 e um segundo jogo sem guia publicado. Um link com indicação de abertura externa dá acesso à fonte enquanto a seção interna estiver pendente. |
| Dados locais | Abrir offline os pacotes, guias disponíveis no dispositivo e o progresso salvo, conforme os dados existentes. Informar o que depende da conexão. Preservar marcações, etapas, preferências de spoilers, backups e importações Steam. Manter instalação, atualização e remoção de pacotes no fluxo de manutenção. |

### Identidade, serviço e popularidade

O protótipo (`68e0669`) oferece busca, leitura de detalhes e capas opcionais por um serviço local. A tela Início ainda lê somente pacotes instalados. O Catálogo abre a busca online em uma seção separada e tem dois caminhos de detalhes. O cliente Rust aponta para `127.0.0.1:47831`. Esses componentes podem ser reaproveitados no próximo marco com uma primeira lista automática, navegação por páginas e um único fluxo de busca e filtros. [Serviço de desenvolvimento](../proxy-igdb/servidor-igdb.mjs) · [Cliente nativo](../src-tauri/src/catalogo_online.rs) · [Navegação atual](../src/principal.tsx)

Usar a família de rotas `#/jogos/<identificador>` para a página comum. Resolver identificadores dos pacotes e dos links do protótipo para essa página por vínculos verificados de edição e plataforma. Manter o identificador local existente de cada jogo associado como chave de progresso e backup. Usar um identificador estável para cada nova edição e conservar o vínculo com o ID do provedor. Se dois registros forem ambíguos, preservar os dados de ambos até confirmar a associação. O fluxo de aceite deve abrir links antigos e conferir as marcações e preferências depois de reabrir o app e restaurar um backup compatível. [Regras dos pacotes](../src-tauri/src/pacotes.rs) · [Progresso local](../src-tauri/src/progresso_local.rs) · [Backup](../src-tauri/src/backup_local.rs)

O loopback atende ao desenvolvimento. Para a versão do jogador, configurar no build o endereço HTTPS de um serviço acessível com credenciais mantidas do lado do serviço. A primeira abertura deve funcionar em outra máquina ou perfil sem configuração de integração. O ambiente de teste pode usar o serviço local com respostas simuladas ou com credenciais autorizadas. A publicação de um serviço externo depende de autorização.

A FAQ da IGDB admite cache local. O acordo da Twitch exige caminho claro até a fonte, atualização dos dados e retirada nos casos previstos. Para o piloto, manter dados do provedor em memória com prazo limitado, exibir somente capas com uso autorizado e conservar o progresso salvo localmente. Antes de persistir metadados ou imagens para uso offline, conferir os prazos e as regras aplicáveis ao serviço e à distribuição. [Autenticação e limites da IGDB](https://api-docs.igdb.com/#getting-started) · [FAQ da IGDB](https://api-docs.igdb.com/#faq) · [Termos da Twitch](https://legal.twitch.com/legal/developer-agreement)

O PopScore da IGDB documenta visitas às páginas dos jogos e pico de jogadores da Steam em 24 horas, entre outros sinais. Para a primeira seleção multiplataforma, usar visitas às páginas da IGDB se a resposta autenticada confirmar o tipo da métrica, a data de cálculo e a correspondência entre `game_id` e as edições exibidas. Atribuir a métrica em **Fontes** e informar sua base ao lado do título da seção. Se a origem, a data ou a cobertura forem insuficientes, usar **Jogos selecionados** para uma seleção editorial de títulos reais que o catálogo possa resolver. [PopScore e endpoints de popularidade](https://api-docs.igdb.com/#popscore)

### Marcos e aceite no Windows

1. **Escopo e viabilidade.** Registrar os critérios, conferir as fontes, o provedor, as chaves de identidade e os bloqueios. Revisar antes de implementar a primeira lista.
2. **Catálogo automático.** Partir de perfil limpo, sem pacotes instalados. Abrir Início, conferir jogos visíveis, navegar e carregar mais jogos no Catálogo, filtrar por plataforma e buscar The Witcher 3. Verificar que cada caminho abre a mesma página da edição validada.
3. **Conquistas e guias.** Integrar as definições Steam e publicar o guia em mudanças separadas para revisão. Abrir The Witcher 3 sem perfil Steam e checar a busca e a marcação manual. Abrir o guia pelo jogo e o destaque pelo Início. Usar Portal 2 como segundo jogo, com **Guia ainda indisponível**. Simular indisponibilidade de rede, reiniciar e retomar o progresso salvo e o conteúdo que estiver no dispositivo.
4. **Acabamento e verificação.** Aplicar as referências aprovadas de Início e Guias com grafite, prata e ciano reservado a ações e estados. Revisar as demais telas afetadas pela jornada e seguir a aprovação das referências para as abas restantes. Conferir foco, teclado, contraste, janela menor, movimento reduzido, estados de rede e tempos comparáveis com a linha de base. Rodar os testes e compilar para Windows. As ferramentas para criar, revisar e publicar mais guias ficam na v0.8.0.

Cada mudança fica em um commit local para revisão. A próxima começa após a aprovação da anterior.

### Primeira lista, busca e página do jogo

Início e Catálogo usam a mesma primeira resposta do serviço. **Jogos selecionados** é uma seleção editorial de jogos reais consultados por slug. O Catálogo traz a seleção inicialmente e **Carregar mais jogos** acrescenta páginas do provedor, sem repetir os títulos da seleção. Título e plataforma consultam a mesma listagem. A seção **Disponíveis neste dispositivo** conserva a entrada para jogos instalados, inclusive offline. A instalação de pacotes permanece em **Armazenamento**.

Os resultados usam `#/jogos/igdb/<id>`. Os links `#/catalogo/igdb/<id>` do protótipo redirecionam para a página atual. Nesta etapa, quando os metadados da edição estão disponíveis na sessão, a associação com um pacote instalado exige AppID `292030`, edição Remastered, Windows e um único pacote que corresponde a esses dados. Os links locais sem associação confirmada continuam disponíveis com seus próprios identificadores e progresso.

O endereço é definido durante a compilação pela variável `CASA_DA_PLATINA_CATALOGO_URL`. Em desenvolvimento o padrão é `http://127.0.0.1:47831`. Uma revisão local compilada pode indicar o endereço do simulador. A compilação para distribuição depende de um endereço HTTPS acessível e da configuração privada do serviço. O cliente aceita somente uma origem HTTP de loopback ou uma origem HTTPS validada e consulta rotas fixas. As credenciais ficam no serviço.

Na revisão nativa com respostas simuladas e perfil sem pacotes, seis jogos apareceram automaticamente. O destaque, a navegação e a busca abriram o mesmo endereço de The Witcher 3. A revisão navegou por mais duas páginas, aplicou filtros de plataforma, verificou o foco após carregar jogos e conferiu os estados vazio, de falha e offline. Início e Catálogo ficaram sem rolagem horizontal na janela de 1.340 × 792 e na largura emulada de 620. Com um pacote de teste compatível, a página exibiu o guia salvo sem duplicar o título no Catálogo. Após reabrir sem conexão, o link local manteve as marcações, a etapa e a preferência de spoilers. [Validação com os provedores reais](#validação-autenticada-local)

## Piloto do Catálogo com The Witcher 3

**Avaliação em 1 de dezembro de 2026.** The Witcher 3 valida a descoberta automática, a busca, a seleção da edição, as conquistas e uma seção de guia dentro do aplicativo.

### Edição e identificadores

| Fonte | Identificador | Como usar |
| --- | --- | --- |
| IGDB | `415005`, The Witcher 3: Wild Hunt Remastered | A consulta autenticada retornou esse ID, o slug `the-witcher-3-wild-hunt-remastered`, a plataforma Windows e a referência Steam `292030`. O ID `1942` corresponde ao jogo de 2015. [Registro público de Remastered](https://www.igdb.com/games/the-witcher-3-wild-hunt-remastered) · [Exemplo oficial do ID 1942](https://api-docs.igdb.com/#expander) |
| Steam | AppID `292030`, The Witcher 3: Wild Hunt — Remastered no PC | A loja e a Comunidade Steam usam esse AppID. A CD PROJEKT RED confirma a atualização para Remastered na Steam e a inclusão das duas expansões. Usar o AppID para consultar conquistas mesmo quando a busca partir do título original, sem depender da instalação do jogo. [Loja Steam](https://store.steampowered.com/app/292030/) · [Conquistas públicas](https://steamcommunity.com/achievements/292030) · [Comunicado de lançamento](https://www.thewitcher.com/us/en/news/52054/the-witcher-3-the-wild-hunt-remastered-is-available-now) |
| Portal 2 | IGDB `72` e AppID `620` na loja Steam | A consulta autenticada retornou o jogo com o slug `portal-2` e a plataforma Windows. Portal 2 serve para verificar a navegação e o estado sem guia publicado. [Loja Steam](https://store.steampowered.com/app/620/Portal_2/) · [Registro público na IGDB](https://www.igdb.com/games/portal-2) |

A busca deve reconhecer **The Witcher 3: Wild Hunt** e preferir o resultado Remastered para PC quando a resposta confirmar a associação com o AppID. Confirmar a associação por metadados de referência externa do provedor ou pelo endereço oficial da loja, com plataforma compatível. O título semelhante, por si só, é insuficiente para unir uma expansão, o jogo original, uma edição completa ou um registro de console ao piloto. [Campos de Game e External Game](https://api-docs.igdb.com/#external-game)

### Catálogo IGDB e credenciais

- Para uso local não comercial, a documentação da IGDB orienta registrar uma aplicação **Confidential** no portal de desenvolvedores da Twitch, com 2FA na conta do operador. O processo local do serviço usa o Client ID e o Client Secret para pedir um token de aplicação pelo fluxo `client_credentials`. A busca usa `POST /v4/games` com `Client-ID` e `Authorization: Bearer`. O jogador usa o Catálogo sem conta Twitch. [Requisitos da IGDB](https://api-docs.igdb.com/#getting-started) · [OAuth da Twitch](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#client-credentials-grant-flow)
- Reusar os padrões do proxy Node.js e da comunicação nativa para uma operação de busca restrita em execução local. Solicitar nome, slug, tipo de jogo, edição quando informada, plataformas e `cover.image_id`. Habilitar a capa fornecida pelo provedor conforme os direitos aplicáveis àquele uso, com estado sem capa quando o campo ou a autorização estiverem ausentes. A IGDB documenta a entrega pelo seu domínio de imagens, recomenda o proxy para aplicações com WebView e fixa 4 requisições por segundo e até 8 em aberto. Proteger o token e o segredo no processo local do serviço e manter a atribuição à IGDB visível junto aos dados. [Solicitações e limites](https://api-docs.igdb.com/#requests) · [Proxy](https://api-docs.igdb.com/#cors-proxy) · [Imagens](https://api-docs.igdb.com/#images)
- A FAQ da IGDB admite cache local, enquanto os termos gerais da Twitch condicionam armazenamento, atualização, atribuição e exclusão de dados. A proposta inicial é manter metadados e capas de terceiros em memória, com prazo limitado à sessão e às regras aplicáveis. A persistência desses dados depende de confirmar a permissão aplicável à operação e separar sua retenção da do progresso do jogador. [FAQ da IGDB](https://api-docs.igdb.com/#faq) · [Contrato de desenvolvedor da Twitch, seções VI, VII, IX e Anexo 1](https://legal.twitch.com/en/legal/developer-agreement/)

#### Testar o serviço no Windows

O [roteiro de validação com dados reais](#validação-com-dados-reais) reúne os comandos para iniciar o serviço do Catálogo e testar a seleção, a busca e os detalhes. O serviço local escuta em `127.0.0.1:47831` e usa o token somente em memória.

Na revisão com IGDB simulada, o executável Windows abriu a edição Remastered para PC e preservou a consulta ao voltar. A janela também mostrou carregamento, ausência de resultados, falha do provedor e modo offline, com acesso ao jogo instalado durante a desconexão simulada. Na primeira consulta autenticada, os seis jogos da seleção apareceram, e a busca sem filtro retornou The Witcher 3 e Portal 2. O filtro Windows excluiu esses registros multiplataforma. O serviço agora usa a sintaxe de inclusão em listas da API para filtrar plataformas. [Filtros da IGDB](https://api-docs.igdb.com/#filters)

A prévia local dos detalhes usa a arte publicada pela CD PROJEKT RED no anúncio da edição Remastered. Ela é fornecida pelo simulador de revisão e fica fora dos arquivos do aplicativo. O painel preserva as proporções de imagens verticais e horizontais. A galeria oficial reúne as capturas de tela e os papéis de parede da edição. [Anúncio oficial da edição](https://www.thewitcher.com/us/en/news/52017/announcing-the-witcher-3-wild-hunt-remastered) · [Galeria oficial](https://www.thewitcher.com/br/pt-br/witcher3) · [Termos do centro de imprensa](https://regulations.cdprojektred.com/en/press_regulations)

### Conquistas Steam

- `ISteamUserStats/GetSchemaForGame/v2` recebe AppID e chave da aplicação, com idioma opcional. É o caminho documentado para as definições sem SteamID do jogador. As definições ficam separadas da marcação manual e dos desbloqueios importados. [Métodos Steamworks](https://partner.steamgames.com/doc/webapi/isteamuserstats#GetSchemaForGame) · [Hosts e tipos de chave](https://partner.steamgames.com/doc/webapi_overview#addresses)
- Abra The Witcher 3 Remastered pelo Início ou pelo Catálogo com a edição Steam para PC confirmada. A seção **Conquistas Steam** consulta as definições pelo proxy configurado em `CASA_DA_PLATINA_STEAM_URL_PROXY`, sem exigir vínculo de perfil. A aba oferece busca por nome ou descrição e os filtros **Todas**, **Marcadas** e **Pendentes**. **Sem spoilers** vem ativado e agrupa as conquistas ocultas sob um cadeado. A busca da aba também respeita essa opção. A busca geral do Início e dos Guias encontra os títulos públicos após o primeiro carregamento.
- Os ícones vêm das referências oficiais retornadas pela Steam. O aplicativo carrega os JPEGs à medida que aparecem na tela e usa o troféu da interface quando o ícone está indisponível. Com **Sem spoilers** ativo, os ícones das conquistas ocultas ficam fora da lista. [Conquistas na Comunidade Steam](https://steamcommunity.com/achievements/292030)
- Cada marcação manual usa o AppID e uma representação hexadecimal do identificador Steam original em `progresso.sqlite`. As definições permanecem em memória durante a sessão. Depois de abrir a lista, é possível marcar offline. Ao reiniciar, a lista precisa de conexão para carregar e exibir as marcações salvas. A importação do perfil continua usando `GetPlayerAchievements/v1` e `steam.sqlite`. [Contrato do proxy](../proxy-steam/README.md#contrato-http) · [Termos da Steam Web API](https://steamcommunity.com/dev/apiterms)
- A prévia Windows, em perfil isolado e com respostas simuladas, confirmou marcação pelo teclado e offline, persistência após fechar e reabrir, busca sem revelar spoilers, recuperação após falha e preservação do progresso quando a lista vem vazia. Portal 2 abriu sem a seção de conquistas do piloto.

### Sondagens ao vivo

Requisições feitas com `fetch` do Node.js, por HTTPS e sem chave, token ou SteamID de jogador. As variáveis de credenciais da IGDB e da Steam estavam ausentes no processo, no usuário e no sistema. Os sites públicos da IGDB, da Steam e da CD PROJEKT RED forneceram referências para identificar os jogos, sem validar a associação devolvida pela API autenticada.

| Consulta | Resultado observado |
| --- | --- |
| `POST https://api.igdb.com/v4/games`, busca por `The Witcher 3` | HTTP `401`. Faltam o Client ID e o segredo de uma aplicação Twitch confidencial para obter o token e verificar a resposta autenticada. |
| `POST /v4/games`, lista inicial e filtro pelos slugs de Remastered e Portal 2 | HTTP `401` nas duas chamadas. A primeira página real, seus identificadores e as referências de plataforma e loja dependem das credenciais da aplicação. |
| `POST /v4/popularity_types` e `POST /v4/popularity_primitives` | HTTP `401` em ambos. O contrato documenta o sinal, e a classificação real fica pendente de confirmação do tipo e da série com dados autenticados. |
| `GET https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?appid=292030&l=brazilian` | HTTP `400` sem chave. A documentação exige chave e o processo de teste estava sem `CASA_DA_PLATINA_STEAM_CHAVE`. A resposta com a chave registrada para a aplicação permanece pendente. |
| `GET https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=292030` | HTTP `200`. A resposta trouxe 78 entradas agregadas com `name` e `percent` na amostra inspecionada. Esse retorno serve para confirmar estatísticas públicas e deixa títulos localizados, descrições e desbloqueios individuais para as respectivas fontes. |

### Validação autenticada local

No reteste autenticado do Catálogo, a seleção trouxe os seis jogos, e a busca com filtro **PC (Windows)** encontrou The Witcher 3 Remastered (IGDB `415005`, Steam `292030`) e Portal 2 (IGDB `72`).

A chamada autenticada à Steam respondeu HTTP `200` com 78 conquistas em `game.availableGameStats.achievements`. Como o retorno veio sem `gameName`, a leitura do aplicativo descartava a lista. Com a correção, o proxy retornou 78 títulos, 52 descrições e 26 conquistas ocultas. [Método GetSchemaForGame](https://partner.steamgames.com/doc/webapi/ISteamUserStats#GetSchemaForGame)

Na compilação Windows ligada aos serviços locais autenticados, The Witcher 3 abriu pelo Início e pela busca com filtro de Windows. A lista mostrou 52 conquistas com o modo sem revelações e incluiu **Passou no Teste**. A busca geral encontrou a conquista e focou sua linha. A marcação manual e um item do guia persistiram separadamente após recarregar a janela. Portal 2 exibiu **Guia ainda indisponível**. O perfil estava sem pacotes instalados e sem conta Steam vinculada. A consulta de capas permaneceu desativada nessa rodada.

O serviço HTTPS da versão do jogador ainda precisa ser definido e testado em um perfil limpo.

### Guia curto e comportamento local

O guia incluído na compilação cobre a **Carta de Gwent de Zoltan Chivay** na edição Remastered 5.02 para PC. O checklist tem dois itens para conferir a coleção e confirmar a carta. A localização em Velen foi conferida nas notas oficiais do patch 5.02. A reprodução em um jogo salvo no qual a carta esteja ausente permanece pendente. [Notas oficiais da versão 5.02](https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel)

O texto e o checklist são próprios da Casa da Platina. A seção identifica o guia como independente, informa a versão e oferece acesso às notas oficiais. O arquivo de conteúdo contém texto e identificadores de progresso. As capas online continuam sujeitas à configuração de uso do serviço de catálogo. [Arquivo do guia](../conteudo/the-witcher-3-remastered.json) · [Diretrizes de conteúdo de fãs, seção 2](https://www.cdprojektred.com/pt-br/fan-content)

A página canônica do piloto é `#/jogos/steam/292030`. A seleção e a busca do catálogo apontam para ela quando a correspondência do AppID e da edição é confirmada. Os links anteriores da IGDB vão para o mesmo endereço após resolverem a edição. O Início e a lista de Guias abrem o roteiro na própria página. A navegação direta e a retomada pelo Início funcionam offline com os metadados mínimos incluídos no app. Portal 2 exibe **Guia ainda indisponível**.

O progresso do roteiro publicado usa uma identidade local própria em `progresso.sqlite`. O pacote instalado compatível fica acessível pela página do jogo e mantém a identidade usada nos links anteriores, no progresso e no backup. As conquistas Steam continuam com marcações manuais e importação separadas do roteiro. [Catálogo local](../src-tauri/src/catalogo_local.rs) · [Progresso local](../src-tauri/src/progresso_local.rs) · [Cache da Steam](../src-tauri/src/steam_local.rs)

Em uma prévia Windows com catálogo e Steam simulados, o Início, o Catálogo, a busca e os Guias abriram o mesmo jogo. O link anterior da IGDB e o roteiro de um pacote instalado compatível continuaram acessíveis. Após fechar a prévia, desligar os dois simuladores e reabrir o aplicativo, o Início retomou a etapa e as marcações salvas. Foi possível marcar o item restante e abrir a página pelo catálogo local sem capa e sem definições remotas.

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

Os endereços dos serviços são definidos na compilação pelas variáveis `CASA_DA_PLATINA_CATALOGO_URL` e `CASA_DA_PLATINA_STEAM_URL_PROXY`. A variável Steam no processo do aplicativo continua disponível para testar outro proxy. A chave Steam e as credenciais da IGDB ficam nos respectivos serviços. [Configuração do proxy Steam](../proxy-steam/README.md) · [Autenticação da IGDB](https://api-docs.igdb.com/#authentication)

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

O Catálogo e as conquistas passaram na validação autenticada local. A entrega local usa a versão `0.7.0` nos arquivos de compilação. Para distribuir o instalador, ainda faltam as duas origens HTTPS que o executável do jogador usará e a verificação em um perfil limpo ligado a esses serviços. O [roadmap](roadmap.md#distribuição-no-windows) acompanha essa etapa.

### Validação com dados reais

O Início preenche a seleção editorial com jogos retornados pelo serviço da IGDB. O mesmo catálogo carrega páginas adicionais e busca por título ou plataforma. A associação do piloto usa a edição Remastered para Windows e a referência Steam `292030`. O guia incluído na compilação abre nessa página e salva seu checklist separadamente das conquistas Steam. Após reiniciar offline, o guia, os pacotes instalados e o progresso local continuam disponíveis. O catálogo online, as capas e a lista de conquistas precisam carregar em uma sessão conectada.

#### Preparar os serviços locais

Execute os comandos em terminais separados, na raiz do projeto. A IGDB usa o Client ID e o Client Secret de uma aplicação Twitch do tipo **Confidential**. A operação `GetSchemaForGame` usa uma chave de usuário da Steam Web API associada à aplicação. Os segredos são inseridos nos prompts protegidos dos serviços. Para revisar capas, habilite `CASA_DA_PLATINA_IGDB_EXIBIR_CAPAS` somente se o uso estiver autorizado. [Credenciais da IGDB](https://api-docs.igdb.com/#account-creation) · [Registro de chave Steam](https://steamcommunity.com/dev/apikey) · [Método GetSchemaForGame](https://partner.steamgames.com/doc/webapi/ISteamUserStats#GetSchemaForGame)

1. Na Twitch, tenha a autenticação em dois fatores ativa. No console de desenvolvedores, registre a Casa da Platina, selecione **Confidential** e adicione `https://localhost` em **OAuth Redirect URLs**. O endereço serve para preencher o cadastro. Para consultar a IGDB, o serviço usa o Client ID e o Client Secret diretamente. Abra **Manage**, anote o Client ID e use **New Secret** para gerar o segredo da nova aplicação. [Console da Twitch](https://dev.twitch.tv/console/apps) · [Credenciais da IGDB](https://api-docs.igdb.com/#account-creation)
2. Na Steam, entre na página de registro da Web API e solicite uma chave de usuário associada à Casa da Platina. A Valve pede um domínio para associar à chave. [Registro na Comunidade Steam](https://steamcommunity.com/dev/apikey) · [Tipos de chave Steam](https://partner.steamgames.com/doc/webapi_overview/auth#user-keys)

Se houver um simulador nas portas `47831` ou `8787`, encerre-o pelo terminal em que foi iniciado.

No terminal do Catálogo, inicie o serviço em `127.0.0.1:47831`.

```powershell
$segredo = Read-Host 'Client Secret da aplicação Twitch' -AsSecureString
try {
    $env:CASA_DA_PLATINA_IGDB_CLIENTE = Read-Host 'Client ID da aplicação Twitch'
    $env:CASA_DA_PLATINA_IGDB_SEGREDO = [pscredential]::new('igdb', $segredo).GetNetworkCredential().Password
    node .\proxy-igdb\iniciar.mjs
} finally {
    Remove-Item Env:CASA_DA_PLATINA_IGDB_CLIENTE, Env:CASA_DA_PLATINA_IGDB_SEGREDO -ErrorAction SilentlyContinue
    $segredo.Dispose()
}
```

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

#### Conferir os serviços e abrir um perfil limpo

Em um terceiro terminal, confira as respostas dos serviços. O resultado esperado é uma seleção inicial com jogos, a mesma edição de The Witcher 3 no Início e na busca, e uma lista Steam com títulos. A verificação usa apenas AppID, sem vínculo de perfil.

```powershell
$catalogo = 'http://127.0.0.1:47831'
$steam = 'http://127.0.0.1:8787'
$inicio = Invoke-RestMethod "$catalogo/v1/catalogo" -Method Post -ContentType 'application/json' `
    -Body '{"termo":"","plataforma":null,"pagina":0}'
$busca = Invoke-RestMethod "$catalogo/v1/catalogo" -Method Post -ContentType 'application/json' `
    -Body '{"termo":"The Witcher 3","plataforma":6,"pagina":0}'
$selecaoDoPiloto = @($inicio.jogos | Where-Object { $_.slug -eq 'the-witcher-3-wild-hunt-remastered' })
$piloto = @($busca.jogos | Where-Object { $_.slug -eq 'the-witcher-3-wild-hunt-remastered' })
if ($selecaoDoPiloto.Count -ne 1 -or $piloto.Count -ne 1 -or
    $piloto[0].id_aplicativo_steam -ne 292030 -or $selecaoDoPiloto[0].id_aplicativo_steam -ne 292030 -or
    $selecaoDoPiloto[0].identificador -ne $piloto[0].identificador) {
    throw 'O Início e a busca precisam identificar a mesma edição Remastered na Steam para Windows.'
}
$definicoes = Invoke-RestMethod "$steam/v1/definicoes-conquistas" -Method Post -ContentType 'application/json' `
    -Body '{"idAplicativo":292030}'
if (!($definicoes.dados | Where-Object { $_.titulo })) {
    throw 'A Steam precisa retornar definições com título para o piloto.'
}
[pscustomobject]@{
    JogosNoInicio = @($inicio.jogos).Count
    IdIGDBDoPiloto = $piloto[0].identificador
    AppIDSteam = $piloto[0].id_aplicativo_steam
    Conquistas = @($definicoes.dados).Count
}
```

Prepare as dependências conforme o README. Use um identificador de teste exclusivo para abrir a janela sem importar pacotes ou progresso de outro perfil. Use o mesmo arquivo de configuração ao reabrir para conferir a persistência.

```powershell
pnpm.cmd install --frozen-lockfile
$configuracao = Join-Path $env:TEMP "casa-da-platina-validacao-$PID.json"
@{ productName = 'Casa da Platina Revisao'; version = '0.7.0'; identifier = "com.casadaplatina.teste.validacao$PID" } |
    ConvertTo-Json | Set-Content -LiteralPath $configuracao -Encoding ASCII
$env:CASA_DA_PLATINA_CATALOGO_URL = $catalogo
$env:CASA_DA_PLATINA_STEAM_URL_PROXY = $steam
pnpm.cmd tauri dev --config $configuracao
```

1. Abra **Início** e confirme que os jogos aparecem sem digitar uma busca. Abra The Witcher 3 pelo destaque, pelo Catálogo e pela busca. Confira que os três caminhos abrem a página `#/jogos/steam/292030`.
2. Em **Conquistas Steam**, confira títulos e descrições reais, marque uma conquista visível e busque pelo título no Início. Em **Guias em destaque**, abra a seção de Gwent, salve a etapa e marque um item do checklist.
3. Abra Portal 2 pelo Catálogo e confirme **Guia ainda indisponível**. Feche o aplicativo, encerre os dois serviços com `Ctrl+C` e abra novamente com o mesmo arquivo de configuração. O Início deve retomar o guia e o checklist. Ao restaurar os serviços, confira a marcação Steam depois que a lista recarregar.

#### Rodar os testes e compilar a revisão

```powershell
node --test .\testes\*.test.mjs
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo test --manifest-path src-tauri/Cargo.toml --locked
pnpm.cmd tauri build --config $configuracao -- --locked
```

O instalador local usa os endereços definidos no terminal da compilação. Para testar a distribuição, compile com as origens HTTPS autorizadas e repita a primeira abertura em outro perfil Windows sem serviços locais nem configuração no processo do jogador.

#### Histórico do piloto

| Commit | Mudança |
| --- | --- |
| `23ea74b` | Define o catálogo automático como escopo da v0.7.0 |
| `3099b97` | Preenche o Início e o Catálogo com jogos automaticamente |
| `1d44578` | Ajusta o Início com arte de fundo, capas e progresso |
| `55e4507` | Mostra conquistas Steam no piloto de The Witcher 3 |
| `ccd843d` | Publica a primeira seção do guia de The Witcher 3 |
| `23d1d53` | Prepara a revisão da v0.7.0 para o Windows |
