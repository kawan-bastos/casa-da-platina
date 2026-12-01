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
