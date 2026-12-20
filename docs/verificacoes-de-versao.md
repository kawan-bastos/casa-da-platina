# Verificações de versão

## Compatibilidade do mapa de Elden Ring no instalador Windows · 20 de dezembro de 2026

A release pública `v0.15.0` foi compilada antes da integração da cartografia de Elden Ring. Ela mostra a aba **Mapa interativo** quando lê o catálogo remoto, mas o leitor exige que cada região do mapa genérico tenha a URL de uma imagem única. O atlas publicado usa `terreno` e blocos de cartografia. Na abertura do pacote, essa diferença gera o aviso **Não foi possível abrir o pacote do mapa**.

O GitHub Pages respondeu HTTP 200 para o mapa `1.8.1`. Em conferência isolada com o próprio JSON publicado, o leitor da tag `v0.15.0` rejeitou o arquivo e o leitor atual aceitou as quatro cartas e os 4.563 marcadores. A `v0.15.1` foi preparada sobre a revisão que já inclui suporte a blocos e uma cópia local do mapa. O executável instalado precisa ser atualizado. [Pacote publicado](https://kawan-bastos.github.io/casa-da-platina/mapas/elden-ring/1.8.1.json) · [Preparar os arquivos da release](atualizacoes-do-aplicativo.md#preparar-os-arquivos-da-release)

O empacotamento Windows x64 da revisão `a7b3233` gerou o instalador `Casa-da-Platina_0.15.1_x64-setup.exe`, o `.sig` e o `latest.json`. O empacotador verificou a assinatura e o manifesto. A chave pública corresponde à da `v0.15.0`, e o pacote do aplicativo contém o atlas. Uma amostra de bloco de cada carta respondeu HTTP 200. A instalação, a conferência visual e a publicação seguem pendentes.

## Vínculos do guia e do mapa de Elden Ring · 20 de dezembro de 2026

O guia `1.0.2` explica o uso do mapa em **Antes de começar** e liga o passo de Mohg ao Casulo do Empíreo. No mapa `1.8.1`, os passos de Gideon, Hoarah Loux, Radagon, Fera Prístina e dos finais abrem a carta da capital em cinzas. O checklist da Bênção da Térvore +2 aponta ao local de coleta. O passo da Chama Frenética liga o bueiro e as Graças do esgoto na capital em cinzas a Marika Fraturada. [Rota da capital em cinzas](https://www.powerpyx.com/elden-ring-leyndell-ashen-capital-walkthrough/) · [Entrada do esgoto após Maliketh](https://eip.gg/elden-ring/guides/leyndell-ashen-capital-walkthrough/) · [Acesso à DLC](https://en.bandainamcoent.eu/elden-ring/news/elden-ring-how-enter-the-realm-of-shadow)

A leitura dos 17 capítulos, 73 passos e 4.563 marcadores confirmou 179 pontos ligados ao roteiro, os 30 lendários no mapa e todos os destinos de passos, conquistas, checklist e travessia. O passo de iniciar nova jornada fica no menu da Mesa-Redonda. IDs e coordenadas dos marcadores foram preservados. A verificação no aplicativo e em jogo fica pendente. Entrega local sem compilar, executar testes ou fazer push. [Guia e integração](guia-de-elden-ring.md#integração-e-prévia)

## Recorte do mapa de Elden Ring · 20 de dezembro de 2026

O mapa `1.8.0` tem 3.450 marcadores no jogo base e 1.113 em Shadow of the Erdtree. A geração retirou 6.137 saques de inimigos, 2.051 consumíveis e materiais de fabricação, e 60 pilhas de munição classificadas como armas. Os 168 marcadores ligados ao roteiro e os destinos de travessia continuam disponíveis. A comparação dos dados confirmou que cada ponto mantido conserva o ID, as coordenadas e o conteúdo do cartão.

A conferência visual e durante a partida fica pendente. Entrega em commits locais, sem compilar, executar testes ou fazer push. [Cobertura atual](atlas-de-elden-ring.md)

## Atlas de Elden Ring · 20 de dezembro de 2026

O mapa `1.7.0` reúne 9.415 pontos no jogo base e 3.396 em Shadow of the Erdtree. A leitura dos arquivos confirmou 12.811 IDs únicos, a preservação dos 362 marcadores existentes e a resolução dos destinos de travessia. O pacote compacto com metadados ocupa 4.090.634 bytes, abaixo do limite de 4 MiB. Três blocos de Leyndell em cinzas responderam na origem.

Ficam pendentes a conferência de posição em jogo, a navegação por teclado, a câmera, a busca e os filtros com o volume final de marcadores e a persistência no aplicativo. Entrega em commits locais, sem compilar, executar testes, abrir o aplicativo ou fazer push. [Cobertura, fontes e limites](atlas-de-elden-ring.md)

## Chefes e acessos opcionais de Shadow of the Erdtree · 20 de dezembro de 2026

O mapa `1.6.0` tem 193 marcadores na carta da DLC e 362 no total. A ampliação acrescentou 19 Graças, entradas e referências, e 38 pontos de combate. A leitura dos dados confirmou os IDs únicos, as coordenadas preservadas e os destinos dos links. Ficam pendentes o alinhamento das posições em jogo e a abertura dos cartões de entrada e combate no aplicativo. Entrega local sem compilação, testes, abertura do aplicativo, push ou publicação. [Cobertura, cartografia e fontes](mapa-do-reino-das-sombras.md)

## Mapa do Reino das Sombras em Elden Ring · 20 de dezembro de 2026

O mapa `1.5.0` soma 305 pontos, com 136 marcadores na carta do Reino das Sombras e um novo acesso pelo Casulo do Empíreo no subterrâneo. A leitura dos dados confirmou os destinos dos links, os IDs e coordenadas preservados, os cinco fragmentos do mapa, as 50 unidades de Fragmentos da Umbrárvore e as 25 Cinzas Espirituais Reverenciadas. Blocos públicos da DLC estavam disponíveis na origem. Ficam pendentes a renderização da terceira carta, o alinhamento no jogo, a alternância por links e seletor, os filtros e a persistência das marcações. Entrega local sem compilação, testes, abertura do aplicativo, push ou publicação. [Cobertura, cartografia e fontes](mapa-do-reino-das-sombras.md)

## Câmera do subterrâneo de Elden Ring · 20 de dezembro de 2026

O mapa `1.4.1` amplia os limites de arrasto do subterrâneo e abre com zoom suficiente para encaixar a área dos pontos na janela. **Centralizar** recupera essa vista. O menor zoom permite mais um passo de afastamento. Superfície, coordenadas e marcadores foram preservados. Pendente conferir em janela e tela cheia o acesso à parte sul, o limite de afastamento e o botão **Centralizar**. Entrega local sem compilação, testes, abertura do aplicativo, push ou publicação. [Configuração da câmera](mapa-de-limgrave.md#integração-com-o-guia)

## Mapa subterrâneo de Elden Ring · 20 de dezembro de 2026

O mapa `1.4.0` tem 168 pontos. Foram acrescentados 52 na carta subterrânea e quatro projeções do esgoto de Leyndell na superfície. A leitura dos dados confirmou a preservação dos IDs e coordenadas dos 112 pontos anteriores, os limites de cada carta e os destinos de marcadores, passos, conquistas e checklist. Blocos públicos da carta subterrânea estavam disponíveis na fonte consultada. Ficam pendentes no aplicativo o alinhamento, os links entre cartas, as transições por seletor, o zoom, o foco por teclado e a persistência por edição. Entrega local sem compilação, testes, abertura do aplicativo, push ou publicação. [Carta subterrânea, cobertura e fontes](mapa-de-limgrave.md)

## Mapa do roteiro de Elden Ring · 20 de dezembro de 2026

O mapa `1.3.0` soma 112 pontos em uma única área. A leitura dos dados confirmou as coordenadas e os IDs preservados dos 19 pontos anteriores, os vínculos para 72 passos e os 30 colecionáveis lendários. O zoom mínimo passou a usar a altura do painel, inclusive no retorno por **Centralizar**. Ficam pendentes o enquadramento em janela e tela cheia, o alinhamento no terreno, a navegação do mapa ao roteiro e a persistência ao alternar edições. Entrega local sem compilação, testes, abertura do aplicativo, push ou publicação. [Mapa, fontes e cobertura](mapa-de-limgrave.md)

## Mapa contínuo de Elden Ring · 20 de dezembro de 2026

O mapa `1.2.0` usa a extensão inteira da superfície das Terras Intermédias em uma vista contínua. A leitura dos dados confirmou a preservação dos 19 marcadores de Limgrave e de seus destinos no guia. Ficam pendentes a conferência da visão inicial em janela larga e estreita, a aproximação ao abrir um marcador e o retorno por **Centralizar**. Entrega local sem compilação, testes, push ou publicação. [Mapa e cobertura](mapa-de-limgrave.md)

## Cartografia 2D de Limgrave · 20 de dezembro de 2026

O mapa `1.1.0` usa blocos da cartografia 2D do jogo, com 19 marcadores vinculados aos passos existentes. A disponibilidade dos blocos foi conferida no mapa público que os serve. A leitura dos dados confirmou o recorte e os vínculos do roteiro. A navegação, a renderização e a persistência na Casa da Platina aguardam conferência. Entrega local sem compilação, testes, push ou publicação. [Cartografia, fontes e cobertura](mapa-de-limgrave.md)

## Mapa de Limgrave em Elden Ring · 20 de dezembro de 2026

A cartografia esquemática da primeira edição e os 19 marcadores foram incluídos no catálogo local. Os IDs foram conferidos por leitura dos arquivos, junto com os destinos de capítulo, passo, conquista e checklist. A aba usa o mapa integrado já existente. Conferência no aplicativo, navegação por teclado, persistência e alinhamento durante a partida seguem pendentes. Entrega em commits locais, sem compilação, testes, push ou publicação. [Mapa, fontes e decisões](mapa-de-limgrave.md)

## Guia de Elden Ring · 20 de dezembro de 2026

- As listas foram comparadas com a Steam, o Xbox e as duas edições PlayStation. Os IDs oficiais da Steam e os arquivos de ícone vieram do esquema local do AppID `1245620`. As sete capturas foram selecionadas a partir da galeria Steam. [Cobertura e fontes](guia-de-elden-ring.md)
- A revisão `1.0.1` percorreu os 17 capítulos, os 73 passos, os 30 lendários e as condições dos três finais. A conferência local incluiu 42 objetivos em cada edição, 1.000 G no Xbox, os graus das duas listas PlayStation e os destinos de capítulos, passos e itens. O pacote registra Margit como perdível antes de Morgott e detalha atalhos e desvios em várias regiões. [Roteiro e decisões](guia-de-elden-ring.md#roteiro-e-decisões)
- A revisão do código acompanhou a inclusão no catálogo, o carregamento do pacote local e os vínculos entre conquistas, passos e itens. A ficha usa a mesma integração de **Iniciar platina** e de retomada dos guias oficiais. [Ficha](../src/ficha-do-guia-oficial.tsx) · [Roteiro](../src/interface-do-guia-oficial.tsx)
- Foi corrigida a contagem de progresso da ficha genérica e de suas retomadas quando ainda faltam dados de desbloqueio. Na próxima conferência visual, compare uma edição de console, Steam ainda sem leitura e Steam sincronizada com zero desbloqueios. [Ficha](../src/ficha-do-guia-oficial.tsx) · [Retomada](../src/usar-retomadas-dos-guias.ts)
- Ficam pendentes a conferência visual do cartão, das abas, da galeria ampliada e dos passos em janela estreita, a verificação de foco e de destinos, o player incorporado e a persistência após alternar edição e conta Steam. A campanha jogada também aguarda conferência, incluindo Seta de Gransax, Fortissax e os três finais.
- Por solicitação do autor, a entrega ficou em commits locais, sem compilação, testes, ensaio no aplicativo, push ou publicação.

## Remoção da aba Armazenamento · 17 de dezembro de 2026

As Configurações perderam a aba **Armazenamento**, seu ícone e seus estilos exclusivos. Os endereços antigos `#/armazenamento` e `#/configuracoes?categoria=armazenamento` abrem **Pacotes locais** no Catálogo de Jogos.

O caminho para instalar ou reinstalar um JSON é **Catálogo de Jogos → Todos os jogos → Pacotes locais → Instalar pacote**. A página reaproveita a lista de jogos instalados e seus filtros. **Atualizar pacote** e **Remover pacote** ficam na página do jogo. A instalação usa o catálogo SQLite e a reinstalação recupera as marcações quando os identificadores coincidem. [Instalação e recuperação de pacotes](desenvolvimento.md#instalar-remover-e-reinstalar-pacotes)

A alteração foi registrada inicialmente nos commits locais `7f9610b` e `5c74fad`. Na compilação debug solicitada em seguida, o Vite preparou 184 módulos em 2,15 s e emitiu o aviso de tamanho do JavaScript principal. O Tauri concluiu em 5,64 s no perfil `dev [unoptimized + debuginfo]` e gerou `src-tauri/target/debug/casa-da-platina.exe` com a identidade isolada `com.casadaplatina.ensaio-pomar`.

A sandbox bloqueou o acesso a `../dist` na primeira tentativa. Com acesso local, o Windows negou a substituição do executável anterior. A compilação foi concluída após preservá-lo como `src-tauri/target/debug/casa-da-platina-antes-da-remocao-do-armazenamento.exe`. Sem testes, abertura do aplicativo, instalador ou push. [Procedimento de compilação debug](desenvolvimento.md#compilação-debug-solicitada-pelo-usuário)

## Remoção da aba Desempenho · 17 de dezembro de 2026

A aba **Desempenho** saiu das configurações junto com seu ícone, seus controles e os estilos exclusivos do modo reduzido. Um endereço antigo com `?categoria=desempenho` abre **Geral** pelo tratamento existente de categorias desconhecidas. Os três valores antigos do `localStorage` deixaram de ser lidos ou gravados. Podem permanecer no perfil de quem usou uma versão anterior, sem efeito na interface e sem migração do progresso.

- **Efeitos visuais.** O carrossel do Início continua automático com setas e respeita a preferência de movimento do sistema, assim como o brilho do perfil, a arte da retomada e a borda de **Meu progresso**. A pausa do WebView2 ao minimizar continua no fluxo nativo. [Comportamento da janela](desempenho-da-janela.md)
- **Rolagem do Catálogo.** A fileira **Jogos para descobrir** usa rolagem horizontal manual e exibe a barra quando os cartões excedem a largura da área. A animação que percorria a fileira e os eventos usados para pausá-la foram removidos.

A remoção inicial foi registrada sem testes ou compilação. Em seguida, a pedido do usuário, o Vite compilou 184 módulos em 2,14 s e emitiu o aviso de tamanho do JavaScript principal. O Tauri concluiu em 30,79 s no perfil `dev [unoptimized + debuginfo]` e gerou `src-tauri/target/debug/casa-da-platina.exe` com o perfil isolado `com.casadaplatina.ensaio-pomar`. O sandbox bloqueou o acesso do Tauri a `../dist` na primeira tentativa. A compilação foi concluída ao repetir com acesso local. Sem testes, abertura do aplicativo ou instalador. [Procedimento de compilação debug](desenvolvimento.md#compilação-debug-solicitada-pelo-usuário)

## Notas da versão após atualizar · 17 de dezembro de 2026

O aviso inicial oferece a atualização. Depois que o instalador NSIS substitui uma versão anterior, a nova instalação exibe **O que mudou** na primeira abertura. O empacotamento inclui `docs/notas-da-atualizacao-vX.Y.Z.txt`, e no debug **Baixar e instalar** simula a conclusão com notas de exemplo. A alteração aguarda compilação e conferência no aplicativo, inclusive na atualização manual sobre a versão anterior. [Como preparar as notas](atualizacoes-do-aplicativo.md#preparar-os-arquivos-da-release)

## Compilação debug do pop-up de atualização · 17 de dezembro de 2026

O Vite compilou a interface com 187 módulos em 2,49 s e manteve o aviso de tamanho do JavaScript principal. O Tauri compilou o executável `src-tauri/target/debug/casa-da-platina.exe` no perfil `dev [unoptimized + debuginfo]` em 30,13 s, com a identidade isolada `com.casadaplatina.ensaio-pomar`. A prévia é ativada na abertura do debug. A conferência visual segue pendente. Não houve testes, abertura do aplicativo, geração de instalador ou publicação. [Comando para abrir a prévia](atualizacoes-do-aplicativo.md#conferir-o-pop-up-no-debug)

## Preparação do canal público de atualização · 16 de dezembro de 2026

O empacotamento foi preparado para gerar o instalador NSIS com o canal configurado, a assinatura e o `latest.json`. A estreia do canal foi reservada para a v0.13.0, prevista como release normal do GitHub após as demais mudanças da versão. O workflow manual prepara os arquivos para publicação posterior. Nesta etapa não houve compilação, testes, assinatura de artefatos ou publicação. A configuração do par de produção e a execução do fluxo seguem pendentes. [Canal de atualizações do aplicativo](atualizacoes-do-aplicativo.md)

A verificação de abertura ganhou um pop-up para quando o Tauri encontrar uma versão superior. O sino continua registrando o aviso por versão. O usuário pode adiar naquela sessão ou iniciar o download e acompanhar o andamento nas configurações. A alteração de interface foi registrada sem compilação ou testes e aguarda conferência com duas versões assinadas. [Fluxo da notificação ao abrir](atualizacoes-do-aplicativo.md)

A prévia optativa do pop-up foi acrescentada ao debug do Windows. Ela mostra uma versão fictícia pela interface real, com ações limitadas a fechar o aviso. A prévia foi preparada sem compilação, testes ou publicação e aguarda conferência após o próximo build debug. [Conferir o pop-up no debug](atualizacoes-do-aplicativo.md#conferir-o-pop-up-no-debug)

## Notificações de atualização de guia e mapa

O autor abriu o debug com o perfil de ensaio `com.casadaplatina.ensaio-pomar` antes de publicar as revisões no GitHub Pages. Depois da publicação, confirmou os dois avisos no sino no mesmo executável.

| Conteúdo publicado | Aviso confirmado |
| --- | --- |
| Guia de [A Short Hike](indice-dos-guias.md#a-short-hike) `1.0.2`, com uma frase revisada em **Antes de começar** | Guia atualizado |
| Mapa de [The Witcher 3](indice-dos-guias.md#the-witcher-3-wild-hunt) `2.0.1`, com a descrição de Igni em Svorlag revisada | Mapa atualizado |

A conferência do aviso de **guia novo** ficou adiada para uma próxima publicação.

## Publicação de A Short Hike pela ficha genérica · 16 de dezembro de 2026

**Entrega concluída.** O autor confirmou que A Short Hike `1.0.0` apareceu no catálogo e abriu em `#/jogos/guia/a-short-hike` no mesmo executável debug usado nos pilotos. A inclusão do jogo foi feita com a publicação do catálogo e do pacote JSON pelo GitHub Pages. A `main` contém o guia, a entrada de catálogo e a ficha genérica. [Pacote publicado](https://kawan-bastos.github.io/casa-da-platina/guias/a-short-hike/1.0.0.json) · [Guia na main](https://github.com/kawan-bastos/casa-da-platina/blob/main/conteudo/guia-a-short-hike.json)

Após a estreia, o autor confirmou a capa vertical republicada pelo catálogo e, em outro debug, a barra de progresso do cartão em 0%. O alinhamento das barras foi compilado em um debug posterior e integrado à `main` no PR #14. A conferência visual do alinhamento permanece pendente. [Registro do guia](indice-dos-guias.md#a-short-hike) · [PR de alinhamento](https://github.com/kawan-bastos/casa-da-platina/pull/14)

A conferência confirma a abertura do primeiro pacote. Uma revisão futura pode verificar o comportamento após atualizar o pacote para uma nova versão, recuperar a etapa e o checklist salvos e trocar de edição. A campanha completa nas edições Steam, Xbox e PlayStation permanece pendente. [Publicação pela ficha genérica](publicar-guias-no-github-pages.md#primeira-publicação-confirmada-com-a-short-hike)

## Debug com os cartões de Guias em destaque alinhados · 16 de dezembro de 2026

O Vite preparou 180 módulos em 1,97 s. O Tauri concluiu em 8,20 s no perfil `dev`, com saída em `src-tauri/target/debug/casa-da-platina.exe` e perfil de ensaio `com.casadaplatina.ensaio-pomar`. O debug anterior ficou na mesma pasta como `casa-da-platina-antes-do-alinhamento-dos-destaques.exe`.

Sem testes, abertura do aplicativo ou push. A conferência visual das barras na última linha de cada cartão fica com o usuário. [Estilos dos cartões](../src/inicio.css)

## Debug da barra de A Short Hike no Início · 16 de dezembro de 2026

O debug do commit `b975270` foi gerado em `src-tauri/target/debug/casa-da-platina.exe`, com o perfil de ensaio `com.casadaplatina.ensaio-pomar`. O Vite preparou 180 módulos em 2,53 s e o Tauri concluiu no perfil `dev` em 6,47 s. O Windows bloqueou a substituição no caminho original. O executável anterior foi preservado como `casa-da-platina-antes-da-barra-a-short-hike.exe` na mesma pasta antes da repetição.

Sem testes, abertura do aplicativo ou push. A conferência da barra de **Guias em destaque** fica com o usuário. [Registro do guia](indice-dos-guias.md#a-short-hike)

## Uso de CPU observado no debug de desempenho · 15 de dezembro de 2026

Com a janela aberta, o usuário relatou cerca de 0,7% no Início, picos de 6% a 8% no mapa durante o carregamento e o zoom e picos perto de 3% no Guia de Platina. O mapa voltou a cerca de 2% após os picos, sem travamentos relatados, e foi mantido como está. [Observações completas de uso de CPU](desempenho-da-janela.md#uso-de-cpu-observado-no-debug-com-brilho-estático-e-transição-curta)

## Debug com brilho estático e transição curta no carrossel · 15 de dezembro de 2026

O Vite 7.3.8 compilou 170 módulos em 2,06 s e avisou sobre um bloco JavaScript acima de 500 kB. O Tauri concluiu em 20,52 s no perfil `dev [unoptimized + debuginfo]`, com `--debug --no-bundle --locked --offline`.

O executável `src-tauri/target/debug/casa-da-platina.exe` reúne a pausa do WebView2 ao minimizar, o brilho estático do perfil e a transição curta do carrossel. A cópia anterior, `src-tauri/target/debug/casa-da-platina-antes-do-brilho-e-carrossel.exe`, já inclui a pausa ao minimizar e serve de referência para comparar as duas mudanças de interface. Ambos usam o perfil de ensaio `com.casadaplatina.ensaio-pomar`. [Diagnóstico de desempenho](desempenho-da-janela.md)

## Transição curta no carrossel do Início · 15 de dezembro de 2026

O carrossel passou a trocar os destaques com uma transição de opacidade. A rotação automática usa um temporizador de 4,6 segundos e as setas mantêm a troca manual. [Comportamento do carrossel](desempenho-da-janela.md#transição-do-carrossel-do-início)

## Brilho do perfil estático em repouso · 15 de dezembro de 2026

O cartão do perfil mantém o gradiente estático e anima o brilho uma vez por interação com ponteiro ou foco visível quando os efeitos permitem movimento. [Diagnóstico e comportamento do brilho](desempenho-da-janela.md#brilho-do-cartão-do-perfil-com-a-janela-aberta)

## Debug com a pausa do WebView2 ao minimizar · 15 de dezembro de 2026

O Vite 7.3.8 compilou 170 módulos em 2,54 s com a configuração temporária de debug e avisou sobre um bloco JavaScript acima de 500 kB. O Tauri compilou o executável no perfil `dev [unoptimized + debuginfo]` em 37,53 s, com `--debug --no-bundle --locked --offline`. A primeira execução do Tauri encontrou acesso negado a `../dist`; a repetição com acesso local concluiu.

O executável `src-tauri/target/debug/casa-da-platina.exe` inclui a pausa do WebView2 ao minimizar e usa o perfil de ensaio `com.casadaplatina.ensaio-pomar`. [Diagnóstico de desempenho](desempenho-da-janela.md)

## Pausa do WebView2 ao minimizar no Windows · 15 de dezembro de 2026

A janela principal agora oculta o WebView2 ao minimizar e volta a exibi-lo ao restaurar pela barra de tarefas. O acompanhamento de conquistas Steam continua no processo nativo. [Diagnóstico e implementação](desempenho-da-janela.md)
## Painel de progresso em Cuphead e Silent Hill 2

Os dois guias adotam o painel recolhido do Witcher acima do índice. A abertura padrão foca o título do guia, acima do painel. Os links para seções e objetivos continuam levando aos seus títulos. O resumo usa os desbloqueios Steam e as marcações da plataforma já lidos pelo próprio guia.

Cuphead expande a lista completa em jogo base e The Delicious Last Course. Silent Hill 2 Remake expande apenas a lista completa. No PlayStation, o resumo conta 28 requisitos em Cuphead e 43 em Silent Hill 2. O total da lista inclui a platina e sobe para 43 e 44, respectivamente.

Após solicitação do usuário, o Vite compilou 170 módulos em 2,01 s e o Tauri concluiu no perfil `dev [unoptimized + debuginfo]` em 7,17 s. O executável `src-tauri/target/debug/casa-da-platina.exe` inclui os painéis do commit `6b8a876` e usa o perfil isolado `com.casadaplatina.ensaio-pomar`. O Vite emitiu o aviso de bloco JavaScript acima de 500 kB.

A compilação foi feita sem testes, checagem TypeScript separada ou abertura do aplicativo. A conferência visual, o teclado, a troca de plataforma e os totais em cada guia permanecem pendentes.

## Refinamento visual do progresso do Witcher

A revisão dos três mockups resultou em um resumo compacto com indicador ciano, barra sobre fundo azul escuro e seta própria de expansão. No painel aberto, a contagem principal ganha peso, a lista completa tem sua própria porcentagem e as três faixas usam colunas alinhadas. Em janela estreita, as barras de cada grupo passam para a linha abaixo. O resumo abre pelo controle nativo `details`/`summary` e começa recolhido ao entrar no guia ou trocar de plataforma ou edição.

No PlayStation, a meta principal mede os 52 troféus necessários para a platina. O detalhamento do jogo base conta a platina entre os 53 troféus, de modo que as três linhas correspondam ao total de 79. Os números seguem as listas e os desbloqueios já usados no guia.

Após solicitação do usuário, o Vite compilou 170 módulos em 2,05 s e o Tauri concluiu no perfil `dev [unoptimized + debuginfo]` em 7,59 s. O executável `src-tauri/target/debug/casa-da-platina.exe` inclui o refinamento do commit `14e29ae` e usa o perfil isolado `com.casadaplatina.ensaio-pomar`. O Vite emitiu o aviso de bloco JavaScript acima de 500 kB.

A compilação foi feita sem testes, checagem TypeScript separada ou abertura do aplicativo. Permanecem pendentes a leitura em janela estreita, o foco pelo teclado e a comparação do detalhamento em Steam, Xbox, PS4 e PS5.

## Debug da barra compacta de progresso do Witcher, sem testes · 15 de dezembro de 2026

O topo da aba **Guia de Platina** agora mostra a porcentagem e a barra das conquistas/troféus do jogo base em um painel recolhido. A expansão revela o progresso da lista completa e linhas para o jogo base, Hearts of Stone e Blood and Wine. Os totais e as marcações vêm do guia da plataforma selecionada e do progresso que o aplicativo já acompanha. No PlayStation, a contagem principal usa os 52 troféus do jogo base que concedem a platina; o total completo também contabiliza a platina.

Foi alterada a estrutura compartilhada do guia, sua apresentação em `src/guia-do-piloto.tsx`/`src/guia-do-piloto.css` e os padrões editoriais/de interface. A troca de plataforma ou edição reinicia o painel fechado. Não foram alterados IDs, dados ou migrações de progresso.

Após pedido do usuário, o Vite compilou **170 módulos em 2,49 s** e o Tauri terminou no perfil **`dev [unoptimized + debuginfo]` em 49,13 s**, com `--debug --no-bundle --locked --offline` e `.tmp/pomar-branco/tauri-ensaio.json`. Saída: `src-tauri/target/debug/casa-da-platina.exe`, identidade isolada `com.casadaplatina.ensaio-pomar`. A primeira tentativa Tauri foi bloqueada ao canonicalizar `../dist`; a repetição com acesso ao workspace concluiu. O Vite manteve o aviso de bloco JavaScript acima de 500 kB.

Não foram executados testes ou checagem TypeScript. O aplicativo não foi aberto, não foi gerado instalador e não houve push. Ainda precisa de conferência visual no aplicativo, navegação por teclado e comparação dos totais para Steam, Xbox, PS4 e PS5.

## Candidata v0.12.0 beta para Windows

Em 15 de dezembro de 2026, o usuário solicitou preparar uma nova nota de release, gerar o setup e fazer commit local. A versão foi atualizada para `0.12.0` em `package.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` e `src-tauri/tauri.conf.json`.

O comando padrão `pnpm.cmd tauri build -- --locked` parou ao resolver `node_modules` com `EPERM`. A compilação prosseguiu pelos comandos diretos, usando `.tmp/vite-debug.config.ts` e uma configuração temporária do Tauri com `beforeBuildCommand` vazio:

- `node node_modules/typescript/bin/tsc --noEmit` passou. Para corrigir os erros de tipo encontrados na montagem dos locais relacionados e no filtro dos pontos revelados, foram ajustadas as entradas e assinaturas em `src/guia-do-piloto.tsx`, `src/mapas-do-jogo.tsx` e `src/interface-do-mapa-witcher.tsx`.
- `node node_modules/vite/bin/vite.js build --config .tmp/vite-debug.config.ts` compilou 170 módulos em 2,61 s. O Vite manteve o aviso de bloco JavaScript acima de 500 kB.
- `node node_modules/@tauri-apps/cli/tauri.js build --config .tmp/tauri-production-build.json -- --locked` concluiu o perfil release em 58,29 s e gerou o setup NSIS x64 `src-tauri/target/release/bundle/nsis/Casa da Platina_0.12.0_x64-setup.exe` (8.038.156 bytes; SHA-256 `F140C126457774C9BB9CE0F867FE2632497A5810C173BDD7461E9D01033599FE`). O build precisou de acesso para canonicalizar `../dist`; o artefato foi escrito dentro do workspace.

Nenhuma suíte de testes foi executada e o aplicativo não foi aberto. O build confirma a compilação e a geração do instalador, mas não valida a instalação, a apresentação visual, os serviços online ou as rotas em gameplay. Não houve publicação ou push. A release publicada mais recente do GitHub continua sendo a v0.11.0.

## Compilação debug do guia de Silent Hill 2, sem testes · 15 de dezembro de 2026

O comando solicitado `pnpm.cmd exec vite build --configLoader runner` não encontrou `@vitejs/plugin-react`, conforme a limitação já registrada em [Desenvolvimento no Windows](desenvolvimento.md#compilação-debug-solicitada-pelo-usuário). A interface compilou com o fallback temporário documentado `.tmp/vite-debug.config.ts`: Vite 7.3.8, 170 módulos, 2,33 s. Permaneceu o aviso de chunk JavaScript acima de 500 kB.

O comando Tauri debug com `--no-bundle`, `--locked --offline` e `.tmp/pomar-branco/tauri-ensaio.json` foi repetido após o sandbox bloquear a canonicalização de `../dist`; concluiu no perfil `dev [unoptimized + debuginfo]` em 9,08 s. O arquivo gerado é `src-tauri/target/debug/casa-da-platina.exe`, com a identidade isolada `com.casadaplatina.ensaio-pomar`.

Não foram executados testes ou checagem TypeScript; o aplicativo não foi aberto. Não foi gerado instalador nem build release, e não houve push. Permanecem pendentes a conferência do guia no aplicativo e a validação em gameplay. A compilação confirma apenas que o executável debug foi gerado.

## Readaptação do guia de Silent Hill 2 à interface compartilhada, sem testes ou compilação · 15 de dezembro de 2026

A preparação do guia agora explica o início de jornada por plataforma, o acompanhamento de conquistas Steam por conta e a preservação da etapa e do checklist ao desistir. Também explicita que Silent Hill 2 não tem mapa interativo nesta ficha: o jogador usa os mapas do próprio jogo e as referências visuais dos capítulos. Links relacionados, grupos recolhidos no fim do capítulo e vídeos já reutilizam os componentes compartilhados; os colecionáveis continuam em texto sem imagens genéricas.

Esta revisão alterou o texto de preparação em `src/interface-do-guia-silent-hill.tsx` e atualizou o registro do jogo no índice. Não foram executados testes, checagem TypeScript, compilação, abertura do aplicativo ou push. A apresentação do player, o foco e a navegação dos links, a abertura dos grupos ao trocar de capítulo e o fluxo de progresso permanecem para conferência do usuário; a campanha completa também segue pendente.

## Debug da interface do Cuphead, sem testes · 15 de dezembro de 2026

Após solicitação do usuário, Vite compilou **170 módulos em 2,04 s** com a configuração temporária `.tmp/vite-debug.config.ts`, usando `preserveSymlinks` e a resolução explícita do `scheduler@0.28.0`. O Tauri concluiu em **`dev [unoptimized + debuginfo]`, 13,27 s**, com `--debug --no-bundle --locked --offline` e `.tmp/pomar-branco/tauri-ensaio.json`. Saída: `src-tauri/target/debug/casa-da-platina.exe`, identidade `com.casadaplatina.ensaio-pomar`. O Vite manteve o aviso de tamanho do bloco JavaScript principal.

O carregador `runner` e o Vite sem configuração temporária falharam ao resolver dependências/caminhos no sandbox; a execução Tauri precisou de permissão fora do sandbox para canonicalizar `../dist`. A configuração normal do projeto não foi alterada. Nenhum teste ou checagem TypeScript separada foi executado; o aplicativo não foi aberto. Não houve instalador ou push. A apresentação da capa de Cuphead no cabeçalho permanece sem conferência visual.

## Debug do guia readaptado ao mapa, sem testes · 15 de dezembro de 2026

Após solicitação do usuário, o Vite compilou 170 módulos em **2,08 s** e o Tauri concluiu em **`dev [unoptimized + debuginfo]`, 12,32 s**, com `--debug --no-bundle --locked --offline` e a configuração isolada `.tmp/pomar-branco/tauri-ensaio.json`. Executável gerado em `src-tauri/target/debug/casa-da-platina.exe`, identidade `com.casadaplatina.ensaio-pomar`. Inclui a readaptação do guia e dos vínculos com o mapa documentada no commit `1041f94`.

Nenhum teste foi executado. Não houve instalador, abertura do aplicativo ou push. A compilação do Vite apresentou o aviso de tamanho do bloco JavaScript principal.

## Readaptação do guia ao mapa atual, sem testes ou compilação · 15 de dezembro de 2026

Revisão documental e leitura do código atual, das imagens de referência e dos diffs. O guia de The Witcher 3 foi alinhado às jornadas locais em todas as plataformas, às cinco regiões do mapa, às receitas e cartas com vínculos, aos grupos recolhidos e aos componentes de mídia já compartilhados. A implementação está no commit local `1041f94`.

- **Preparação e roteiro.** Instruções de acesso e retorno ao mapa, explicação do progresso único por perfil e orientações contextuais nos 12 capítulos depois da preparação. Locais de Poder ganhou ações numeradas para planejar o percurso. Gwent de Skellige e limpeza explicam compras, busca regional, contratos e receitas.
- **Navegação.** Grupo recolhido de locais por capítulo, usando os ícones atuais. Objetivos do Jogo base e das expansões reúnem os pontos dos passos e listas, sem repetir IDs. Links dos itens do checklist mostram os nomes dos locais.
- **Persistência.** A alteração não modifica os identificadores de capítulos, passos, itens, marcadores ou contas e não grava nem migra progresso. A preparação explica as regras atuais de mapa e checklist. O motor e as coordenadas continuam nos arquivos anteriores.

Por orientação expressa do usuário, **nenhum teste automatizado, ensaio de interface, TypeScript, compilação, abertura do aplicativo ou push foi executado**. Não foi gerado instalador. O debug anteriormente documentado não inclui esta readaptação. A leitura dos diffs é revisão estática, sem confirmação de funcionamento no aplicativo.

O usuário fará a conferência dos acessos por capítulo, dos pontos nos objetivos e dos nomes no checklist, incluindo Pomar Branco, HoS no continente, Skellige, receitas de Kaer Morhen e Toussaint. Também continuam pendentes teclado, retorno ao passo/item, filtros, rede, troca de plataforma/conta e persistência após reinício nesta revisão. Esta lista registra pendências e não autoriza sua execução pelo próximo chat.

**Validação jogada informada pelo autor nesta data.** The Witcher 3 e Cuphead estão em testes e validação por gameplay, ambos por volta de **50%**, ainda sem completar o percurso. Plataforma, edição e cobertura por expansão não foram especificadas. O índice registra essa estimativa separadamente das verificações técnicas antigas e da readaptação atual.

## Debug com colecionáveis ilustrados e conquistas recolhidas, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite compilou **170 módulos em 2,48 s** e Tauri concluiu em **`dev [unoptimized + debuginfo]`, 11,21 s**. Saída: `src-tauri/target/debug/casa-da-platina.exe`, no perfil isolado `com.casadaplatina.ensaio-pomar`, com `--debug --no-bundle --locked --offline`. O executável inclui imagens opcionais das cartas nos colecionáveis, retorno ao texto em caso de falha e conquistas de fim de capítulo recolhidas nos três guias. O Vite manteve o aviso de tamanho do chunk principal.

Nenhum teste, checagem TypeScript, instalador, abertura do aplicativo ou push foi executado. Apresentação, carregamento das imagens, teclado e destinos continuam pendentes de conferência. As entradas seguintes registram as entregas anteriores.

## Colecionáveis ilustrados e conquistas recolhidas, sem testes ou compilação · 15 de dezembro de 2026

O componente compartilhado de colecionáveis recebeu imagens opcionais por item, grade responsiva para listas ilustradas e retorno ao texto se a imagem falhar. O Witcher associa 254 entradas de Gwent às faces das cartas do catálogo público já usado como referência, incluindo Isca; Carpeado e os demais itens sem imagem permanecem em texto. Foram incluídos somente metadados e uma permissão `img-src` restrita ao caminho remoto das imagens, sem arquivos de arte no pacote. Um gerador editorial temporário associou os nomes das cópias; isso não constitui teste do aplicativo.

Nos três guias, os cartões de conquistas de fim de capítulo ficam em um grupo fechado inicialmente, com contador e seta. A chave por capítulo reinicia o grupo fechado ao trocar de capítulo. `GrupoRecolhivelDoCapitulo` também concentra a apresentação dos locais no mapa. Os cartões dos passos, os destinos e as chaves de progresso foram preservados. [Padrão](interface-dos-guias.md#o-que-reutilizar) · [Fontes e pendências](indice-dos-guias.md#imagens-de-colecionáveis-e-conquistas-de-capítulo-recolhidas--15-de-dezembro-de-2026).

Nenhum teste, checagem TypeScript, compilação ou abertura do aplicativo foi executado. A pesquisa consultou os metadados públicos da fonte e a referência da imagem Isca na árvore do repositório; a apresentação e o carregamento no aplicativo permanecem pendentes. Entrega em commits locais, sem push. O debug anterior não contém esta revisão.

## Debug com ícones dos locais e grupos de Pomar Branco, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite compilou **169 módulos em 1,98 s** e Tauri concluiu em **`dev [unoptimized + debuginfo]`, 5,99 s**. Saída: `src-tauri/target/debug/casa-da-platina.exe`, no perfil isolado `com.casadaplatina.ensaio-pomar`, com `--debug --no-bundle --locked --offline`. O executável inclui os ícones da cartografia nas listas de locais, o cabeçalho sem ícone genérico e os grupos expansíveis de Pomar Branco. O Vite manteve o aviso de tamanho do chunk principal.

Nenhum teste, checagem TypeScript, instalador, abertura do aplicativo ou push foi executado. A conferência visual, por teclado e de carregamento das imagens continua pendente. As entradas seguintes registram as entregas anteriores.

## Ícones dos locais e grupos de Pomar Branco, sem testes ou compilação · 15 de dezembro de 2026

As listas de locais do guia reutilizam os ícones da cartografia por ID e o componente extraído da busca do mapa, preservando sua alternativa `?` em caso de falha. O cabeçalho expansível perdeu o ícone genérico de mapa. Pomar Branco passou a usar o mesmo grupo dos demais capítulos, inclusive quando existe um único local, reunindo os pontos pelas relações de camada/título já usadas na região. As referências de Pomar Branco nos checklists também usam o grupo. Nenhum novo ponto, coordenada ou chave de progresso foi criado. [Padrão](interface-dos-guias.md#o-que-reutilizar) · [Pendências](indice-dos-guias.md#ícones-dos-locais-e-grupos-em-pomar-branco--15-de-dezembro-de-2026).

Nenhum teste, checagem TypeScript, compilação, abertura do aplicativo ou push foi executado. Revisão somente do código, do diff e das imagens fornecidas pelo usuário. Entrega em commits locais; apresentação dos ícones, teclado e destinos ficam pendentes para conferência pelo usuário. O debug anterior não inclui esta alteração.

## Debug com o controle expansível de locais, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite compilou **167 módulos em 2,02 s** e Tauri concluiu em **`dev [unoptimized + debuginfo]`, 6,42 s**. Saída: `src-tauri/target/debug/casa-da-platina.exe`, no perfil isolado `com.casadaplatina.ensaio-pomar`, com `--debug --no-bundle --locked --offline`. O executável inclui o controle de locais no mapa com fundo, borda, ícone, contador e seta de abertura. O Vite manteve o aviso de tamanho do chunk principal.

Nenhum teste, checagem TypeScript, instalador, abertura do aplicativo ou push foi executado. A conferência visual e por teclado continua pendente. As entradas seguintes registram as entregas anteriores.

## Aparência do controle de locais no mapa, sem testes ou compilação · 15 de dezembro de 2026

Após o relato de que **Ver locais deste passo no mapa** não parecia clicável, o cabeçalho do grupo recebeu fundo, borda, ícone de mapa, contador separado e seta de abertura. O mesmo controle atende os grupos de locais dos checklists do Witcher. Foram preservados `details`/`summary` nativos, os links azuis internos, os destinos e o progresso. [Padrão](interface-dos-guias.md#o-que-reutilizar) · [Pendências](indice-dos-guias.md#controle-para-expandir-locais-no-mapa--15-de-dezembro-de-2026).

Nenhum teste, checagem TypeScript, compilação ou abertura do aplicativo foi executado. A revisão se limitou ao código, ao diff e à imagem enviada pelo usuário. Entrega em commits locais, sem push; conferência visual e por teclado pendente. O debug anterior não inclui esta revisão.

## Debug com os links azuis, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite compilou **167 módulos em 1,97 s** e Tauri concluiu em **`dev [unoptimized + debuginfo]`, 7,46 s**. Saída: `src-tauri/target/debug/casa-da-platina.exe`, no perfil isolado `com.casadaplatina.ensaio-pomar`, com `--debug --no-bundle --locked --offline`. O executável inclui os links azuis de conquistas, mapa e checklist. O Vite manteve o aviso de tamanho do chunk principal.

Nenhum teste, checagem TypeScript, instalador, abertura do aplicativo ou push foi executado. A conferência visual dos links continua pendente. As entradas seguintes registram as entregas anteriores.

## Links azuis nos grupos recolhíveis, sem testes ou compilação · 15 de dezembro de 2026

Os vínculos relacionados de conquistas, checklists, colecionáveis e posições no mapa receberam estilo compartilhado de texto azul, com sublinhado no hover/foco, contorno de foco por teclado e quebra de textos longos. Foi removida a regra do mapa integrado que apresentava links relacionados como botões preenchidos. A alteração se limita a CSS; os destinos, o comportamento dos grupos recolhíveis, os cartões de conquista com ícones oficiais e a persistência permanecem. [Padrão](interface-dos-guias.md#o-que-reutilizar) · [Alcance e pendências](indice-dos-guias.md#links-relacionados-nos-grupos-recolhíveis--15-de-dezembro-de-2026).

**Nenhum teste, checagem TypeScript, compilação, abertura do aplicativo ou ensaio visual foi executado, conforme solicitado.** Revisão somente do código e do diff. Entrega em commits locais, sem push. O executável debug anterior não inclui esta alteração; apresentação e navegação ficam pendentes para conferência pelo usuário.

## Debug com o player do YouTube e receitas de Toussaint, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite compilou **167 módulos em 2,34 s** e Tauri concluiu em **`dev [unoptimized + debuginfo]`, 12,70 s**. Saída: `src-tauri/target/debug/casa-da-platina.exe`, no perfil isolado `com.casadaplatina.ensaio-pomar`, com `--debug --no-bundle --locked --offline`. O executável inclui o player do YouTube apresentado diretamente nos passos, além das receitas e descrições de Toussaint acrescentadas após o debug anterior. O Vite manteve o aviso de tamanho do chunk principal. A primeira tentativa Tauri teve a resolução de `../dist` bloqueada pelo ambiente restrito; a repetição com acesso aos caminhos locais concluiu.

Nenhum teste, checagem TypeScript, instalador, abertura do aplicativo ou push foi executado. A compilação não confirma a apresentação ou reprodução do vídeo na janela; essas conferências permanecem pendentes. As entradas seguintes registram as entregas anteriores.

## Player nativo do YouTube nos passos, sem testes ou compilação · 15 de dezembro de 2026

O componente compartilhado `VideoDoPasso` apresenta o iframe do YouTube ao expandir o passo em The Witcher 3, Silent Hill 2 Remake e Cuphead. O cartão recebeu cabeçalho com título, canal e instante inicial, player com controles nativos e rodapé com link externo sempre disponível. Foram removidos os botões intermediários de abrir/fechar player e desativada a reprodução automática. Os parâmetros de início/fim, o domínio de incorporação e a desmontagem ao recolher o passo foram preservados. [Padrão](interface-dos-guias.md#player-dos-passos) · [Alcance e pendências](indice-dos-guias.md#players-compartilhados--15-de-dezembro-de-2026).

**Nenhum teste, checagem TypeScript, compilação Vite/Cargo, abertura do aplicativo ou ensaio de reprodução foi executado nesta alteração, conforme solicitado.** A revisão se limitou ao código, ao diff e às capturas de referência já existentes. A conferência visual e funcional fica pendente para o usuário. Entrega em commits locais, sem push ou instalador.

## Receitas e descrições de Toussaint, sem testes ou compilação · 15 de dezembro de 2026

Coleção manual de 30 receitas em catálogo compartilhado, nos mesmos 14 recipientes, com links individuais mapa/checklist e acesso pela coleção de `baw-limpeza`. Há 49 orientações adicionais por identidade de atividade: 26 missões, 15 caças e oito encontros. Os 433 IDs, coordenadas, exclusões, condições de campanha e contador permanecem. Escola agregada, receita, ponto e conquistas não se marcam automaticamente. Motor/CSS otimizado, cartografia, ícones, capas e persistência intactos. A geração editorial preparou o JSON final; não é teste do aplicativo. [Relações e alcance](receitas-e-descricoes-de-toussaint.md).

**Sem testes, TypeScript, Vite, Cargo, build, aplicativo, jogo ou medição nesta revisão.** Conferências ficam com o usuário. Sem instalador, push ou publicação.

## Debug de Toussaint inicial, sem testes · 15 de dezembro de 2026

Após pedido explícito, Vite preparou **166 módulos em 2,07 s** e Tauri terminou em **`dev [unoptimized + debuginfo]`, 12,82 s**, sem testes, TypeScript, instalador ou abertura do aplicativo. Saída: `src-tauri/target/debug/casa-da-platina.exe`, no perfil isolado já documentado. Inclui os 433 pontos iniciais de Toussaint; ainda não contém o checklist individual de receitas e os textos acrescentados depois. Os registros seguintes são históricos.

## Toussaint preparada, sem testes ou compilação · 15 de dezembro de 2026

Quinta região, com **433 posições de Blood and Wine**, terreno plano/XYZ de 144 × 144, nativos 2–6 e máximo visual 6. Foram incorporados metadados de 1.735 tiles, incluindo 14 PNGs de borda, sem baixar imagens. O gerador editorial preparou o JSON com 156 rótulos por ID en/br, 12 editoriais e nove entradas excluídas. Há 19 adversários ligados às cópias anteriores de Gwent, 14 pontos das 30 receitas ligados às cinco escolas e relações de Aerondight, vinhedos, Corvo Bianco, missões e contratos. O contador da expansão é separado do jogo base. Motor otimizado, CSS, capas, IDs anteriores e persistência permanecem. [Montagem, fontes, manutenção e limites](mapa-de-toussaint.md).

**Nenhum teste, TypeScript, Vite, Cargo, compilação, aplicativo, jogo ou medição de desempenho foi executado nesta etapa.** Geração editorial não é teste. As conferências ficam com o usuário; o executável anterior ainda não contém Toussaint. Sem instalador, push ou publicação.

## Debug das receitas de Kaer Morhen, sem testes · 15 de dezembro de 2026

Após o pedido explícito posterior à revisão das receitas, Vite preparou **164 módulos em 1,83 s** e Tauri terminou em **`dev [unoptimized + debuginfo]`, 7,95 s**. O executável `src-tauri/target/debug/casa-da-platina.exe` inclui Kaer Morhen com os nove textos revistos e o checklist individual das 12 receitas. Sem testes, TypeScript, instalador ou abertura do aplicativo. Esse é o último debug anterior à implementação de Toussaint; as entradas abaixo registram entregas históricas e não descrevem o conteúdo atual desse executável.

## Receitas de Kaer Morhen, sem testes ou compilação · 15 de dezembro de 2026

Nove descrições específicas e 12 receitas individuais em um catálogo JSON compartilhado pelo gerador e guia. O mapa continua com 64 pontos, IDs e coordenadas anteriores, mesmas exclusões, projeção e motor/CSS. A geração editorial preparou o JSON final; não é teste do aplicativo. Os vínculos levam aos itens exatos; as quatro receitas do corpo retornam ao mesmo marcador. Nenhuma marcação antiga foi convertida em receita concluída. [Montagem, fontes e limites](receitas-do-lobo-em-kaer-morhen.md).

**Sem testes, TypeScript, Vite, Cargo, compilação, abertura do aplicativo ou visita aos locais no jogo nesta revisão.** As conferências de descrições, vínculos e persistência ficam com o usuário. Sem push, publicação ou instalador.

## Debug de Kaer Morhen inicial, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite preparou 163 módulos em 2,18 s e Tauri concluiu em `dev [unoptimized + debuginfo]` em 12,26 s. Nenhum teste, TypeScript, instalador ou abertura do aplicativo. O executável debug atual contém os 64 pontos iniciais, mas não as descrições/checklist de receitas acrescentados depois. Os registros abaixo descrevem as respectivas etapas históricas.

## Kaer Morhen preparada, sem testes ou compilação · 15 de dezembro de 2026

Quarta região incluída com 64 posições publicadas, terreno retangular 128 × 160, CRS.Simple/XYZ com y negativo, nativos 2–5, visual máximo 6 e duas bordas PNG catalogadas. O JSON foi preparado pelo gerador editorial, com 24 rótulos por ID en/br, quatro editoriais, uma entrada excluída e registro de duas divergências de prazo. Foram acrescentados vínculos ao roteiro, seis atividades opcionais no checklist e a carta de Lambert no capítulo. Motor otimizado, CSS, capas, IDs anteriores e persistência não mudaram. [Fontes, montagem e alcance](mapa-de-kaer-morhen.md).

**Nenhum teste, TypeScript, Vite, Cargo, compilação, abertura do aplicativo, ensaio visual ou medição de desempenho foi executado nesta etapa.** A conferência fica com o usuário. A pesquisa e a geração editorial não equivalem a um teste do aplicativo. Sem instalador, push ou publicação.

## Debug de Skellige ampliada, sem testes · 15 de dezembro de 2026

Após pedido explícito do usuário, Vite preparou 161 módulos em 1,76 s e Tauri terminou em `dev [unoptimized + debuginfo]` em 10,89 s. A primeira tentativa do Vite sob restrição não resolveu o plugin React; a repetição com acesso às dependências instaladas concluiu sem instalação de pacotes. Não foram executados testes, TypeScript ou abertura do aplicativo. O executável `src-tauri/target/debug/casa-da-platina.exe` contém Skellige com 721 posições e os vínculos da ampliação; não contém Kaer Morhen, adicionada depois. Os registros abaixo descrevem as respectivas entregas históricas.

## Ampliação de Skellige, sem testes ou compilação · 15 de dezembro de 2026

Conteúdo atual com 721 posições, quatro acréscimos de procedência comunitária, descrições específicas, estoques de Gwent e vínculos individuais de contratos/lutas. A geração editorial preparou o JSON incluído; não é teste do aplicativo. Motor, CSS, projeção, tiles, limites, IDs anteriores e persistência permanecem. [Detalhes, fontes e limitações](ampliacao-do-mapa-de-skellige.md).

**Nenhum teste, TypeScript, Vite, Cargo, compilação ou abertura do aplicativo foi executado nesta ampliação.** A conferência visual, de desempenho, teclado, navegação e persistência fica com o usuário. Não houve push, publicação ou instalador.

Antes desta ampliação, o debug de Skellige inicial foi concluído por pedido explícito, sem testes: Vite preparou 161 módulos em 2,51 s; Tauri terminou em `dev [unoptimized + debuginfo]` em 5,91 s. A primeira tentativa encontrou o executável em uso; a cópia foi preservada no diretório debug e apenas Tauri foi repetido. O executável existente contém os **717 pontos iniciais**, sem os quatro novos pontos e novos vínculos. Não foi aberto para conferência. Os registros abaixo descrevem as respectivas etapas históricas.

## Skellige preparada, sem testes ou compilação · 15 de dezembro de 2026

Foram investigados os dados/tiles originais e a continuação comunitária de msinger na revisão fixa `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`. A terceira região usa 717 posições planas publicadas, JPG/XYZ com y negativo, limites 256 × 256, níveis nativos 2–6 e máximo visual 6. A árvore da fonte contém 5.456 JPGs e nenhum PNG para Skellige; nenhuma imagem foi baixada para o projeto. O gerador editorial foi executado para preparar o JSON incluído, com 32 entradas excluídas e nomes selecionados na tabela en/br já disponível. Isso é preparação de conteúdo, não teste do aplicativo.

Busca, ícones, filtros, contador próprio de jogo base e links de guia/checklists reutilizam os componentes existentes. A otimização aprovada pelo usuário permanece intacta: não houve alteração no motor visual ou no CSS de desempenho. Coordenadas, IDs e chaves anteriores foram preservados. Fontes, licença dos dados e limitação da arte estão em [Skellige](mapa-de-skellige.md) e no novo texto legal.

**Sem testes, TypeScript, Vite, Cargo, compilação, abertura do aplicativo ou ensaio visual de Skellige.** A conferência de alinhamento, controles, links e persistência fica com o usuário. Nenhum instalador, push ou publicação foi realizado. O executável existente ainda não contém Skellige.

Antes desta etapa, o pedido de debug da otimização foi concluído: Vite preparou 160 módulos e Tauri terminou em `dev [unoptimized + debuginfo]`, em 20,74 s, sem testes ou abertura da janela. O usuário relatou que a navegação ficou ótima. Esse retorno se refere a Velen e Novigrad; não constitui conferência da nova região.

## Desempenho de Velen e Novigrad · 14 de dezembro de 2026

Após relato de travamentos, a leitura do motor identificou reconstrução integral dos marcadores ao alterar os resultados, manutenção de ícones fora da tela e sombra CSS permanente em todos eles. A correção usa atualização incremental por ID, recorte visual com margem de 25%, preservação de seleção/foco e reutilização dos objetos de ícone. Busca e contadores continuam completos. Os eventos de fim de navegação compartilham um quadro agendado, sem laço contínuo. A sombra fica nos ícones em interação, o terreno desliga o fade e adia a grade durante zoom contínuo. O salvamento deixa de recentralizar o mapa. [Diagnóstico, funcionamento e continuidade](desempenho-dos-mapas.md).

**Sem testes, TypeScript, Vite, Cargo, compilação, abertura do aplicativo ou medição de desempenho em execução.** Foram consultados o código local e a documentação da versão instalada do Leaflet. Não há percentual de melhoria ou confirmação de fluidez nesta revisão; a conferência fica com o usuário. O executável existente não contém essa correção. Nenhum dado, licença, capa ou persistência foi alterado; nenhum push ou publicação foi feito.

## Botões de opções e alternância de Todos · 14 de dezembro de 2026

Ocultar concluídos e Mostrar Hearts of Stone passaram a botões nativos na aba integrada, com `aria-pressed`, destaque ciano quando ativos, foco visível e operação por Enter/Espaço. O controle de concluídos continua aguardando o progresso carregar. O caminho não integrado conserva o checkbox anterior. Os filtros mantêm sua lógica, estado da sessão e independência dos contadores/conclusões.

Todos agora desmarca todas as categorias da região quando todas estão ativas; se nenhuma ou somente algumas estão ativas, seleciona todas. O estado visual considera somente as categorias disponíveis, preservando as exclusivas de outras regiões. A ação encerra os detalhes e reinicia o limite de resultados, sem mudar busca ou filtros de concluídos/HoS. O gesto de arrastar continua impedindo cliques involuntários.

**Sem testes, TypeScript, Vite, Cargo, compilação ou abertura do aplicativo nesta revisão.** A conferência de visual, teclado, três estados de Todos e troca de região fica com o usuário. Nenhum instalador, push ou publicação foi realizado.

Antes deste ajuste, o usuário pediu o debug dos contadores separados/filtro: Vite concluiu 160 módulos e Tauri terminou em `dev [unoptimized + debuginfo]`, em 8,91 s, sem testes ou abertura da janela. Esse executável ainda contém os checkboxes e o Todos anterior; não valida os botões atuais.

## Contadores de jogo base/HoS e filtro da expansão · 14 de dezembro de 2026

Foram separados os contadores da região em Jogo base (599) e Hearts of Stone (101); Pomar Branco mantém somente jogo base (58). A classificação usa os IDs associados ao metadado explícito `expansao`, sem alterar os dados ou inferir por nomes. Mostrar Hearts of Stone é um checkbox nativo na faixa de opções da região, marcado inicialmente. Seu estado na sessão filtra os resultados usados por terreno, busca e detalhe, em combinação com categorias/Ocultar concluídos. Os contadores leem a região completa e não mudam ao filtrar. Um novo link do guia para HoS volta a exibir a expansão. IDs e persistência permanecem; checkbox e contadores não se confundem com conquistas.

Foram lidos o código e a documentação; **não houve testes, TypeScript, Vite, Cargo, compilação ou abertura do aplicativo**. Os dois contadores, a combinação dos filtros, os links e o layout compacto permanecem para conferência do usuário. Não foram criados instalador, push ou publicação.

Antes deste ajuste, a pedido do usuário, Hearts of Stone recebeu compilação debug com sucesso: Vite preparou 160 módulos e Tauri concluiu `dev [unoptimized + debuginfo]` em 14,36 s, sem testes ou abertura da janela. O executável existente contém os 700 pontos e o contador combinado anterior; não inclui o filtro ou a separação atual. Esse build não comprova o resultado visual dos ajustes.

## Hearts of Stone: conteúdo preparado, sem testes ou compilação · 14 de dezembro de 2026

A etapa atual acrescenta 101 posições explícitas de Hearts of Stone aos 599 pontos anteriores de Velen e Novigrad, totalizando 700. Foram consultados os dados e o catálogo de missões da revisão comunitária `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`, a tabela original que repete as posições base, a geração de tiles e o catálogo de imagens da continuação. A seleção preserva os IDs anteriores e exclui `sidequest.en_m`, marcado como mod. Nomes adicionais foram selecionados por ID na tabela en/br extraída anteriormente do build instalado; não foi iniciado ou modificado o jogo. Os geradores de conteúdo foram executados para preparar o JSON incluído.

O código passa o continente ao terreno ampliado, com limites 288 × 256, XYZ com y negativo e formato misto JPG/PNG. Os seis caminhos PNG vêm da árvore da fonte, sem tentativa de duas imagens por tile. O cabeçalho do ícone de barco foi consultado para obter suas dimensões, sem salvar a imagem. A CSP permite somente o novo caminho fixado. Atribuição e limites da arte estão em [Hearts of Stone](mapa-de-hearts-of-stone.md). Isso registra inspeção de materiais e código; não confirma o alinhamento ou o carregamento na janela.

Foram ligados os oito acampamentos a um novo checklist, preservando a conclusão manual independente. O novo passo 5 de `hos-final` explica Shani/Olgierd e a rodada de Gwent. Vaca, Ofier, leilão e referências do casamento usam passos/itens existentes, com retorno ao mapa. Não foram inventadas posições de memórias ou mapas de interiores. Capas, apresentação compacta e os dados de Pomar Branco não foram alterados.

**Não foram executados testes, TypeScript, Vite, Cargo, compilação, instalador ou abertura do aplicativo**, conforme o pedido. Não há ensaio visual dos novos pontos, da cartografia, dos ícones, dos links, do teclado ou da persistência. A conferência fica com o usuário. Nenhum push ou publicação foi realizado.

Antes deste pedido, a ampliação de 599 pontos recebeu compilação debug a pedido do usuário: Vite concluiu a interface e Tauri terminou em `Finished dev profile [unoptimized + debuginfo]`, em 22,71 s. As tentativas restritas não acessaram dependências/arquivos; a repetição autorizada com os mesmos comandos terminou com sucesso. Não houve testes ou abertura da janela. O executável existente continua com esses 599 pontos e não contém Hearts of Stone. Uma futura recompilação exige novo pedido e deve ser debug, sem testes ou instalador por iniciativa própria.

## Ampliação do jogo base e ícones da busca · 14 de dezembro de 2026

Velen e Novigrad passam de 469 para 599 posições no código: 24 posições associadas a 20 contratos, 92 de missões secundárias e 14 jogadores de Gwent adicionais. A continuação comunitária de msinger foi consultada na revisão `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`. O filtro considera atributos de marcador e catálogo de missões, exclui Hearts of Stone e mods e reaproveita Barão e Jogo grande sem duplicar atividades. O terreno, a projeção e as coordenadas anteriores não mudaram.

Foram preparados os dados e revisados os vínculos por leitura das fontes e do código. Os nomes selecionados de 97 placas, 30 equipamentos e missões/pré-requisitos foram conferidos por ID entre `en.w3strings` e `br.w3strings` do build instalado 26940956, em leitura, sem abrir ou alterar o jogo. A tabela guarda somente nomes selecionados, originais e IDs. Os geradores de conteúdo foram executados; isso não constitui teste do aplicativo. Arginas foi associado ao registro de resgate do comerciante por coordenada exata e identidade da fonte, sem deslocar ou substituir o ponto antigo.

O código adiciona ícones reais nos resultados da busca, opção de vínculo por item no checklist e novos passos de contratos e Gwent em Novigrad. Todos os IDs anteriores e as chaves de progresso foram preservados. Mapa e checklist continuam com conclusão manual independente. Capas e cabeçalhos não foram modificados nesta etapa. A atribuição e os limites de redistribuição da arte estão em [Velen e Novigrad](mapa-de-velen-e-novigrad.md).

**Não foram executados testes, checagem TypeScript, Vite, Cargo, compilação, instalador ou abertura do aplicativo nesta ampliação**, por instrução do usuário. Não há confirmação visual dos novos ícones, filtros, posições, vínculos, navegação por teclado ou persistência nesta revisão. O usuário fará essa conferência. Nenhum push ou publicação foi feito.

Após a primeira etapa descrita abaixo e antes desta ampliação, o pedido explícito do usuário gerou um debug com sucesso (`Finished dev profile [unoptimized + debuginfo]`), sem testes nem abertura da janela. Assim, o executável existente ainda contém **469 pontos**, e não as alterações atuais. Não compilar novamente sem solicitação; quando solicitado, usar debug, sem release ou instalador por iniciativa própria.

## Velen e Novigrad, preparação do código · 14 de dezembro de 2026

Foram investigadas a tabela `mapdata-velen.js`, as traduções da fonte, os tamanhos de ícones, o carregamento original e a pasta de tiles `velen`, nas revisões já fixadas. O gerador adaptou 469 posições do conjunto base, com nomes originais pesquisáveis, instruções em português e quatro vínculos ao roteiro/checklists. As coordenadas planas originais são mantidas. O conjunto `hos_velen` foi identificado e ficou fora desta etapa.

A integração acrescenta seleção de cartografia por região, tratamento TMS para `CRS.Simple`, contador próprio de 58/469 conforme a região, retorno ao mapa pelos passos/listas e seleção da região pelo marcador do endereço. A CSP permite a pasta remota de Velen na revisão específica; a atribuição nova foi cadastrada nos recursos. Chaves e migração de Pomar Branco, conclusão manual, capas, filtros e apresentação compacta foram preservados no código.

**Alcance:** leitura das fontes e revisão do código/documentação, com geração dos dados de conteúdo. Não foram executados testes automatizados, TypeScript, Vite, Cargo, instalador ou ensaio na janela; o usuário reservou os testes e não pediu compilação nesta etapa. Não há confirmação visual de alinhamento, zoom, região selecionada, links ou persistência desta adição. Os resultados de Pomar Branco nas seções anteriores não cobrem Velen e Novigrad. O debug anterior ainda precisa ser recompilado quando solicitado. [Detalhes e limitações](mapa-de-velen-e-novigrad.md).

Os READMEs e as condições oficiais foram consultados novamente. Os dados adaptados preservam CC BY-NC-SA 4.0 e a arte segue distinta. Não foi estabelecida autorização para redistribuição offline dos tiles/ícones; permanecem referências remotas. Nenhum push ou publicação realizado.

## Alinhamento, capa no guia e entregas debug · 13 de dezembro de 2026

O commit `fcad1d5` deu mais especificidade à regra do título da barra do mapa, impedindo que `.painel h2` restabelecesse margem inferior e o deslocasse em relação ao seletor. O commit `e3575cd` passou a capa existente também ao cabeçalho de Guia de Platina, com dimensões e espaço flexível no estilo compartilhado. Nenhum dos ajustes mudou IDs, coordenadas ou marcações do mapa.

Após cada pedido explícito de compilação, o Vite preparou a interface e o Tauri gerou `src-tauri/target/debug/casa-da-platina.exe`, com `--debug --no-bundle --locked --offline` e a configuração temporária de perfil `com.casadaplatina.ensaio-pomar`. A última saída foi `Finished dev profile [unoptimized + debuginfo]`, com sucesso. Não foram executados testes, aberto o aplicativo ou conferido visualmente o resultado dessas duas alterações. Compilar não confirma alinhamento visual, responsividade ou carregamento da capa na janela.

Na entrega do alinhamento, o Windows bloqueou a substituição do debug aberto. O arquivo anterior foi preservado com outro nome na mesma pasta, sem fechar o processo, e a compilação debug seguinte terminou com sucesso. A entrega posterior com a capa compilou diretamente. Um release tinha sido gerado em uma etapa anterior desta conversa; o usuário corrigiu expressamente a orientação: futuros pedidos de compilação significam **debug**, sem testes e sem geração de release por iniciativa própria.

O usuário assumiu os testes a partir desta continuidade. As suítes e os ensaios registrados nas seções antigas não foram repetidos e não comprovam as mudanças posteriores. A documentação do [sistema de mapas](sistema-de-mapas.md) consolida a apresentação esperada, o funcionamento e as pendências para outro chat. Esta atualização documental não executou build ou testes. Nenhum push, instalador ou publicação foi realizado nesta etapa.

## Mapa único, tela cheia e apresentação compacta · 7–13 de dezembro de 2026

A aba de Pomar Branco passou a mostrar os mesmos 58 pontos para qualquer plataforma, sem seletor de Steam/Xbox/PlayStation e sem modo de spoilers. Os 41 pontos observados anteriormente eram o resultado do filtro de spoilers salvo. O progresso do mapa agora usa uma chave única por perfil, com recuperação das marcações anteriores. Guias, checklists e conquistas mantêm suas regras e chaves.

- TypeScript e build Vite passaram. A suíte completa passou com 92 testes, repetida em 13 de dezembro. Os novos casos cobrem a recuperação sem duplicatas, a preservação das origens, a retomada após falha de gravação, a separação entre contas, a não reimportação de um ponto desmarcado, os 58 pontos sem spoilers e o cálculo do afastamento mínimo.
- O executável Windows de depuração foi recompilado com Cargo offline, no perfil isolado de ensaio. Na retomada de 13 de dezembro, a abertura pela ficha mostrou a capa, as barras compactas, o terreno real, os ícones e 1/58 recuperado. Centralizar voltou à visão inicial sem deslocar o centro para o norte.
- No ensaio nativo de 7 de dezembro, a faixa de categorias foi percorrida arrastando com o botão esquerdo, sem barra visível nem alteração involuntária do filtro. A busca por Quen apresentou os dois resultados; o cartão exibiu o ícone, a descrição direta, Ver no guia e a marcação individual, sem Orientação e cuidados.
- Marcar um desses locais mudou 1/58 para 2/58; recarregar recuperou 2/58. O ponto criado no ensaio foi desmarcado, preservando o total anterior de 1/58, novamente recuperado na retomada.
- O afastamento atingiu seu limite após ampliar a visão da região; novas tentativas não reduziram o terreno a uma miniatura. A ampliação máxima permanece em 6. A correção final usa os limites do terreno e conserva o enquadramento proporcional ao trocar o tamanho da área.
- A tela cheia nativa abriu durante o ensaio, mantendo filtros, busca e progresso; o botão de saída restaurou a ficha. A altura final foi ajustada para manter Centralizar, zoom e créditos visíveis. A saída por Esc está implementada pelo modo nativo e pelo tratamento de teclado, mas não foi repetida no ensaio final.

A capa reaproveita a arte incluída. O indicador Platina em andamento acompanha as jornadas existentes e usa a proporção real de conquistas quando disponível; não inventa porcentagem para consoles ou leitura indisponível. Os botões Iniciar platina e Desistir da platina foram preservados. O perfil ensaiado estava sem jornada ativa; o arco com progresso real e a troca real de conta Steam continuam sem ensaio visual nesta revisão. A interface completa desta revisão não foi novamente ensaiada em 430 px; as verificações estreitas da etapa anterior estão registradas abaixo.

O aviso de independência saiu do rodapé permanente e permanece em Fontes e licença. Os créditos da cartografia e do Witcher 3 Map continuam no canto inferior direito, em branco sobre preto translúcido. Terreno e ícones continuam remotos; não foram incorporados novos arquivos de arte ao instalador. Nenhum instalador, push ou publicação foi realizado.

## Aba de mapa na página do jogo · 7 de dezembro de 2026

A entrada Mapas Interativos foi retirada da lateral e a página avulsa removida. The Witcher 3 oferece Mapa interativo como quarta aba da ficha. O endereço antigo abre essa aba; a origem antiga de retorno aponta para o catálogo. O componente compartilhado recebeu uma apresentação integrada opcional, mantendo a apresentação dos mapas de pacotes.

- TypeScript, build Vite e executável Windows de depuração passaram. Os 88 testes Node passaram, incluindo os casos de mapas, spoilers, vínculos e isolamento do progresso.
- No aplicativo em 1.270 px, a aba abriu pela ficha, com terreno ocupando a largura disponível, busca no topo, filtros com ícones, Ocultar concluídos e seletor de spoilers. O filtro de Locais de Poder reduziu 58 para 52; Todos restaurou 58.
- Em 430 px, a busca por Quen retornou dois locais, a lista abriu durante a busca e a seleção mostrou os detalhes abaixo do terreno, sem rolagem horizontal na página. A barra de categorias tem rolagem própria. O cartão mantém descrição, orientação expansível, vínculo Ver no guia e marcação individual.
- O perfil isolado recuperou 1/58 nas duas compilações. Nenhum ID, coordenada, vínculo de checklist ou chave de persistência foi alterado. A arte continua remota e exige internet; não houve inclusão de novos recursos de terceiros.
- Em 1.270 px, o cartão compacto mostrou a ação e a marcação sobre o terreno. Orientação e cuidados expandiu o texto completo; Enter recolheu o conteúdo pelo teclado.

![Aba Mapa interativo dentro da página do jogo, sem entrada na lateral e com cartão sobre o terreno](capturas/aba-mapa-pomar-branco.png)

O ensaio estreito usou uma configuração temporária de janela. O executável final voltou à largura de 1.270 px, no mesmo perfil de teste isolado. Não foi gerado instalador nem publicada uma versão.

## Correção do terreno de Pomar Branco e da tela vazia · 6–7 de dezembro de 2026

A cartografia esquemática foi removida. O motor compartilhado passou a consultar tiles TMS e PNGs de ícones das revisões fixadas de Witcher 3 Map, usando Mercator e as coordenadas originais dos 58 pontos. Não houve alteração no arquivo de dados nem nos IDs/chaves do progresso. Terreno e ícones não são incorporados ao instalador e exigem internet. [Materiais e limites de uso](mapa-de-pomar-branco.md).

A primeira compilação dessa correção falhava ao adicionar ícones: o evento `add` do Leaflet é síncrono e acessava a variável do marcador antes de sua inicialização. A exceção desmontava a interface React, deixando só o fundo escuro. A criação e a adição do marcador foram separadas. A área visual recebeu uma barreira de erro com tentativa de reabertura, preservando a ficha e a lista se ocorrer outra falha de renderização.

- TypeScript e build Vite com `--configLoader runner`: passaram.
- Suíte Node: 88 testes passaram. Os testes adicionais verificam as coordenadas originais, os ícones por tipo e a projeção/numeração TMS em diferentes níveis, incluindo tiles conhecidos na ponte.
- Reexecução em 7 de dezembro: 88 testes passaram. A primeira tentativa restrita recebeu EACCES nos servidores simulados em 127.0.0.1; a execução autorizada fora do sandbox passou. A compilação restrita também não resolveu `@vitejs/plugin-react`; foi repetida com acesso aos módulos instalados.
- Executável de depuração compilado com Cargo offline e perfil separado `com.casadaplatina.ensaio-pomar`.
- Na janela nativa corrigida, a abertura pelo menu Mapas Interativos mostrou o terreno com estradas, rios, assentamentos e os ícones originais. O perfil recuperou a marcação de 1/58 da entrega anterior. A tela vazia não se repetiu.
- Os filtros passaram de 58 para 52 pontos ao desativar Locais de Poder e voltaram a 58 ao reativar. A busca por Quen mostrou dois pontos; selecionar o ícone abriu a descrição, a marcação individual e o vínculo com o roteiro.
- Marcar Quen (sudoeste) elevou o progresso de 1/58 para 2/58. Recarregar a interface recuperou 2/58; Ocultar concluídos reduziu os pontos visíveis a 56. A marcação criada no ensaio foi desfeita, preservando a marcação anterior e o total de 1/58.
- O vínculo dos detalhes abriu o passo 5 de Pomar Branco expandido; o retorno desse passo abriu o mapa com o mesmo Local de Poder selecionado. Aproximação e deslocamento foram conferidos sobre o terreno real, além dos testes de projeção.

![Mapa corrigido com terreno, ícones originais e atribuição visível](capturas/mapa-pomar-branco-terreno.png)

Os testes matemáticos não substituem o ensaio de montagem do componente. O problema síncrono dos ícones foi encontrado pela investigação da falha relatada e corrigido antes da nova validação nativa. A autorização para redistribuir a cartografia offline continua pendente; a consulta remota não é uma licença para espelhar os recursos.

Registro dos testes e ambientes usados em cada entrega. A revisão anterior da experiência está em [UX da v0.7.0](ux-v0.7.0.md).

## Verificação da v0.11.0

### Guia de Cuphead e The Delicious Last Course

**Correção dos ícones.** O componente compartilhado reconhecia URL absoluta apenas para `m.exophase.com/psn/awards/`. As URLs `steam/awards/` cadastradas para Cuphead eram prefixadas novamente com o endereço da CDN Steam e falhavam. A resolução agora preserva URLs HTTPS das fontes de ícones permitidas, mantém o suporte a nomes de arquivo e reinicia o estado de falha quando a origem muda. Três testes de regressão conferem as 43 URLs de Cuphead, arquivos Steam dos três jogos e a rejeição de outras origens. TypeScript e os 30 testes selecionados passaram. As imagens continuam dependendo de conexão com as fontes remotas; não foi possível confirmar sua reprodução na rede restrita do ensaio.

Setup corrigido: `src-tauri/target/release/bundle/nsis/casa-da-platina-0.11.0-cuphead-icones-x64-setup.exe`, 8.346.646 bytes, SHA-256 `8A52B93C86BE572BFDCC7CD81B898E61B43D530060A7760E1525B80FA1B2F5F7`. O 7-Zip aprovou a integridade e a extração; o executável extraído coincide com o build (`0D1875B70A9226F4261BB27B5B552C77893C5E02C33A4EC16F1A8F70862AE8B3`). A tentativa de commit da correção também foi bloqueada pela permissão de `.git` desta sessão.

Entrega local em 6 de dezembro de 2026, mantendo a versão do aplicativo em 0.11.0. O guia tem 15 capítulos e cobre os 28 objetivos base, os 14 do DLC e a platina exclusiva do PlayStation. As 56 moedas têm entradas individuais; notas, Expert e pacifismo possuem listas distintas.

| Verificação | Resultado |
| --- | --- |
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit` passou. |
| Frontend Vite | Compilou, com o aviso de tamanho do chunk principal. A restrição de canonicalização do ambiente exigiu `preserveSymlinks` e a resolução explícita de scheduler num script temporário de build. A configuração normal do projeto foi preservada. |
| Testes selecionados | 27 passaram, zero falhas: Cuphead, Silent Hill 2, The Witcher 3 e painel inicial. Conferem totais, vínculos, moedas, progresso por plataforma e alternativas de vídeo permitidas pelo aplicativo nativo. |
| Rastreamento Steam em Rust | Seis testes passaram no ensaio; a cobertura de isolamento foi estendida para o AppID 268910 e contas distintas. Desbloqueios reais com Cuphead aberto não foram exercitados. |
| Executável Windows | Build release x64 com interface incorporada e identidade `com.casadaplatina.app`. ProductName Casa da Platina, ProductVersion e FileVersion 0.11.0. Uma cópia temporária do projeto usou os mesmos ajustes locais de dependências Tauri já documentados na revisão de Silent Hill 2 para resolver os caminhos do SDK. Cargo.toml e Cargo.lock do repositório permaneceram sem troca de dependências. |
| Ensaio nativo isolado | O Início mostrou Cuphead, três plataformas e alternância automática. O cartão dos guias mostrou 9/10, 25–50 h base e sem perdíveis. O filtro Sem perdíveis deixou apenas Cuphead. O ensaio não cobriu integralmente as três abas, a persistência de cada opção nem a janela estreita. |
| Instalador NSIS | O compilador NSIS de 32 bits segue impedido pelo erro de realocação de DLL deste ambiente. Foi reutilizado o instalador local 0.11.0, substituindo seu payload pelo executável final e recalculando offsets e CRC. O 7-Zip verificou e extraiu o pacote com sucesso; o SHA-256 do executável extraído coincide com o compilado. Instalação/atualização de ponta a ponta desta entrega ainda não ensaiada. |

Arquivo: `src-tauri/target/release/bundle/nsis/casa-da-platina-0.11.0-cuphead-x64-setup.exe`, 8.141.677 bytes. SHA-256: `D53A62DB7CD54388EB6F9710D2AEECBB55957597DA881E08A39B3462FBF5ECE5`. Executável incluído: `ADB1637AAFB5D49B4704390CAC4164D764A259BF75530252E18325A34D53A389`.

A suíte JavaScript completa foi tentada anteriormente: os casos que consultam serviços HTTP locais encontraram `EACCES` no loopback. A validação editorial usa fontes, não uma campanha jogada. As mídias remotas e a reprodução com rede disponível continuam pendentes, conforme o [índice](indice-dos-guias.md#cuphead).

O commit local `be7b436` contém a implementação inicial. As correções finais desta sessão ficaram no diretório de trabalho: o ambiente negou ao Git a criação de `.git/index.lock`. Nenhum commit final nem envio remoto foi realizado por esta sessão.

### Revisão do guia de The Witcher 3 e da coleção de Gwent

Em 6 de dezembro de 2026, a compilação TypeScript e Vite, o build Windows e os 70 testes JavaScript passaram. Também passaram os 22 testes Rust das suítes de validação dos guias, persistência e sincronização da Steam. Os testes HTTP foram executados com acesso às portas locais usadas pelos serviços fictícios. A comparação com a versão anterior confirmou que as 255 chaves de cartas permanecem iguais.

- No executável Windows com perfil isolado, o cartão do catálogo abriu a ficha, e as três capturas Full HD puderam ser exibidas na galeria. A abertura do Guia de Platina voltou a **Antes de começar**. Os 52 objetivos Steam do **Jogo base** apareceram recolhidos e sem caixa de marcação.
- No roteiro, um passo recolhido abriu com Enter e mostrou o aviso antes das instruções. O link de Zoltan em **Colecionáveis deste capítulo** abriu o checklist e levou o foco à carta. O link de Cerys fez o mesmo no capítulo de Toussaint. A janela de 431 px foi conferida sem rolagem horizontal.
- No checklist, as 35 cópias iniciais apareceram marcadas. Tentar alterar uma delas deixou a marca no lugar. O banco registrou só a carta marcada manualmente. As opções Steam, Xbox e PlayStation foram conferidas. Ao sair e reabrir, o app recuperou a edição PS4 e a marcação correspondente, preservou as marcações Steam, inclusive uma gravada pelo identificador antigo da Isca, e manteve a carta pendente no Xbox.
- Os quatro players iniciaram dentro do WebView2. O vídeo da carta Vaca iniciou em 2:24. A conferência no jogo completo, a troca de conta Steam com a sessão real e a coleta de cartas nas edições de console ficam pendentes. [Fontes e alcance da revisão de Gwent](indice-dos-guias.md#localização-e-baralho-inicial-de-gwent)

### Revisão local com Silent Hill 2 Remake

Em 5 de dezembro de 2026, a revisão incluiu a ficha, o cartão e o guia de 20 etapas de **Silent Hill 2 Remake** com as três listas por plataforma. O setup x64 está em `src-tauri/target/release/bundle/nsis/casa-da-platina-0.11.0-x64-setup.exe`. Ele tem **8.018.692 bytes** e SHA-256 `7E682D77C570F354C3A5E9A4F00BC10CD5FA4DDF2322054C75CF78D1DFC49C91`.

| Verificação | Resultado |
| --- | --- |
| Checagem TypeScript e Vite | Passaram. O Vite sinalizou o tamanho do chunk principal. |
| Conteúdo | Passaram os quatro testes do guia. Eles cobrem os totais por plataforma, os 120 itens, os vínculos e as chaves de progresso. |
| Suítes existentes | Node.js teve 52 aprovações e 15 falhas de conexão ao loopback nesta sessão. Rust teve 62 aprovações, 15 falhas em rotinas de backup ou proxy Steam e dois auxiliares ignorados. |
| Build Windows x64 | O executável de release e o setup declaram 0.11.0. A compilação usou uma cópia temporária dos componentes de build Tauri para resolver caminhos do SDK sem o método de canonicalização bloqueado nesta sessão. Os arquivos de dependências do repositório permanecem na configuração padrão. |
| Empacotamento | O compilador NSIS de 32 bits retornou erro de realocação de DLL. O setup reutiliza o modelo local NSIS da v0.11.0, com o executável recém-compilado e o CRC recalculado. O 7-Zip aprovou a integridade e o SHA-256 do executável extraído coincide com o do build. Os demais arquivos extraíveis coincidem com os do modelo. |
| Interface em WebView2 | O ensaio nativo abriu o cartão, excluiu o jogo no filtro PS4 e o incluiu no filtro PS5. A ficha, o roteiro, os totais por plataforma e o atalho da conquista Steam para a etapa com foco funcionaram em uma janela de 431 px, sem rolagem horizontal. |
| Persistência em SQLite | Um item marcado no PS5 permaneceu desmarcado no Xbox. Ao reiniciar o executável de ensaio, o app recuperou a escolha Xbox e a marcação apareceu novamente quando a plataforma voltou para PS5. O ensaio usou um identificador e um perfil WebView2 isolados. |

Ficam pendentes uma instalação de ponta a ponta do setup, a navegação integral por teclado e uma campanha completa de verificação no jogo. [Alcance editorial do guia](indice-dos-guias.md#silent-hill-2-remake)

### Beta oficial para Windows

Em 5 de dezembro de 2026, o build local gerou `src-tauri/target/release/bundle/nsis/Casa da Platina_0.11.0_x64-setup.exe` para Windows 11 x64. O executável e o instalador declaram a versão `0.11.0`. O 7-Zip confirmou a integridade do pacote. SHA-256 do instalador de teste local `71bca8cc07fc4dbf427a789cad33e997c88d7b59d8477b40b01dbd0b1569779d`. O artefato aguarda a configuração de produção e a publicação.

| Verificação | Resultado |
| --- | --- |
| Ícone e assistente | O Explorador exibiu o ícone da Casa da Platina no executável de distribuição. O título da janela, a arte lateral e o cabeçalho do assistente exibiram a mesma identidade. Os textos e controles usaram o fundo claro nativo do NSIS. |
| Instalação limpa | O assistente mostrou **Instalar** e concluiu a instalação. O executável instalado abriu o Início sem Vite. O teste usou uma identidade de aplicativo isolada, sem registro de instalação e com o diretório de dados vazio, na mesma conta Windows. |
| Atualização manual v0.10.0 → v0.11.0 | A v0.10.0 foi gerada a partir de `3dd6121^` e instalada em uma pasta de ensaio. **Atualizar para a versão 0.11.0** iniciou a cópia direto nessa pasta. A v0.11.0 reabriu com a etapa da carta de Zoltan, um item de checklist marcado, a seleção Xbox, **Lembrar tamanho da janela** e o acompanhamento da Steam com o desbloqueio preservado. |
| Desinstalação | Em outra execução sobre a v0.10.0 de ensaio, **Desinstalar** removeu o executável, o desinstalador e a entrada no Windows e encerrou o fluxo. O banco de progresso permaneceu na pasta de dados. |
| Atualizador | A v0.10.0 recebeu o aviso da v0.11.0 pelo manifesto HTTPS local. **Baixar e instalar** baixou uma vez a cópia NSIS de ensaio assinada para a versão 0.11.0, instalou em modo passivo e reabriu o executável. O registro, a versão do arquivo e o hash do executável instalado corresponderam ao pacote servido. O certificado local e as chaves descartáveis foram usados apenas no ensaio. A configuração de distribuição continua com validação TLS normal. |
| Guia publicado | **Guias de Platina** e o destaque do Início mostraram apenas The Witcher 3. O guia e o seletor abriram na versão instalada para Steam, Xbox e PlayStation. A suíte de conteúdo cobre os capítulos, as duas expansões, as edições PS4 e PS5 e a separação das listas por plataforma. |
| Catálogo | A ficha abriu com o conteúdo incluído. |
| Steam | **Iniciar platina** ativou o acompanhamento e registrou um desbloqueio do cache real da Steam após a instalação limpa. O vínculo, a importação de biblioteca, a sincronização de conquistas e o histórico online aguardam o serviço Steam Web API. |
| Testes automatizados | Passaram a formatação Rust, a suíte Rust em modo release, 63 testes Node.js, a checagem TypeScript e o build Vite. Os testes de contrato dos proxies entraram na suíte com respostas controladas. |

Os caminhos de instalação, atualização e remoção usaram cópias com nome e identificador dedicados para manter a instalação de uso diário intacta. Repita a instalação com o pacote assinado em um perfil Windows separado quando os serviços públicos estiverem prontos. [Empacotar a beta](desenvolvimento.md#empacotar-a-beta-para-publicação)

| Bloqueio de publicação | Dependência |
| --- | --- |
| Recursos Steam Web API | Origem HTTPS para `CASA_DA_PLATINA_STEAM_URL_PROXY`, proxy implantado com `CASA_DA_PLATINA_STEAM_CHAVE` no servidor e um perfil Steam autorizado com biblioteca e conquistas visíveis para o ensaio online. |
| Canal de atualização público | Chave de produção do atualizador, URL HTTPS do manifesto da beta, artefato assinado e download de atualização verificado pelo canal público. |

O GitHub respondeu pela página de Releases e ainda não havia versões publicadas. Use essa página para disponibilizar o instalador da beta. [Releases da Casa da Platina](https://github.com/kawan-bastos/casa-da-platina/releases)

### Capítulos ilustrados e coleção de Gwent

Os cartões do roteiro usam os ícones públicos do AppID 292030 como ilustração compartilhada. O nome, as instruções e o progresso vêm da plataforma selecionada. Ao falhar o carregamento da imagem, o cartão mostra um troféu genérico. [Catálogo público da Steam](https://steamcommunity.com/stats/292030/achievements/)

Os 13 capítulos exibem pelo menos um esquema offline e trazem instruções numeradas nos passos revisados. O índice abre **Antes de começar** diretamente. As 255 marcações da coleção incluem 199 entradas do jogo base, 12 de Hearts of Stone, 43 de Blood and Wine e a carta bônus Roach. A lista inclui cópias e cartas iniciais. Ela serve para conferir a coleção e manter marcações por plataforma. O livro dentro do jogo verifica as pendências de Colecionador de cartas. [Dados de Gwent da versão 4.03](https://gwentcards.github.io/) · [Tabela da Complete Edition, Prima Games](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/complete-card-checklist-chart) · [Disponibilidade da carta bônus, CD PROJEKT RED](https://www.thewitcher.com/us/en/my-rewards)

O build incluiu as 14 imagens SVG e os 63 testes Node passaram. No Edge, em 430 px, o ensaio abriu a preparação pelo índice, carregou uma ilustração por capítulo, seguiu o link do roteiro para a coleção e verificou a separação das marcações entre Steam e Xbox com dados simulados. A disponibilidade de cada carta nas edições atuais tem como referência os catálogos consultados e segue sem conferência em uma campanha completa.

### Revisão do roteiro e catálogo no instalador

Uma revisão anterior à beta testou o catálogo local com vários exemplos. A beta inclui The Witcher 3 na seleção local pesquisável.

O roteiro tem 13 capítulos ordenados, com um capítulo aberto por vez. Cada capítulo tem um diagrama original de percurso, passos com locais e personagens, avisos antes da ação, checklists e uma referência externa contextual. Os catálogos de objetivos de Steam, Xbox e PlayStation aparecem em painéis filtráveis, com passos numerados nos desafios de exploração, combate e alquimia. A edição PS4 segue disponível com progresso separado do PS5. Os diagramas são parte da interface offline. As imagens e demonstrações de terceiros ficam nas páginas de autoria indicada. O texto dos capítulos é carregado ao entrar no guia.

- **Pomar Branco e Vizima.** A ordem foi conferida com o roteiro da taverna, o manual de Gwent e a correção oficial da carta no patch 5.02. Elsa vende cartas. Bram assume o estoque quando ela sai. Aldert entrega Zoltan Chivay após uma vitória. O jogador pode repetir a partida enquanto Aldert está na taverna. Na Remastered atualizada, a Árvore do Enforcado é a recuperação quando a partida ficou para trás. [Taverna e mercadores, Prima Games](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-of-white-orchard) · [Manual de Gwent, CD PROJEKT RED](https://cdn-l-thewitcher.cdprojektred.com/media/TW3/Pdf/GwentManuals/en-Manual-Gwent-ONLINE.pdf) · [Notas do patch 5.02 em pt-BR](https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel)
- **Passos ilustrados de Pomar Branco.** O guia de Pomar Branco lista cinco cartas no estoque de Elsa e quatro no estoque substituto de Bram. A Isca pode ser comprada também no Poleiro do Corvo. Zoltan Chivay é uma unidade neutra de força 5 e combate corpo a corpo. As duas ilustrações do app são esquemas locais da taverna e da identificação da carta. [Cartas neutras, Prima Games](https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/appendices-and-compendiums/gwent-card-collecting/complete-gwent-card-list/neutral-cards-31) · [Tipos e força das cartas, Prima Games](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/gwent-card-type-and-abilities-table)
- **Campanha.** A revisão confere os prazos de Keira, do baile, do Passiflora, da sucessão de Skellige, da Ilha das Névoas e de Motivo de Estado. O guia histórico de Rapaziada indica o romance de Triss. O relato da edição Remastered registra a evacuação em Now or Never como condição, com resultado independente do romance. O roteiro segue a conclusão da evacuação. [Ordem das missões, Prima Games](https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/how-to-use-the-quest-guide/quest-guidance) · [Recrutamento, PowerPyx](https://www.powerpyx.com/guide/the-witcher-3-wild-hunt-full-crew-trophy-achievement-guide.html) · [Rapaziada na Remastered, TrueAchievements](https://www.trueachievements.com/a221148/full-crew-achievement)
- **Expansões.** A revisão posiciona os saves antes das dez atividades da festa, dos três lotes do leilão, da memória do jardim e dos seis pesadelos. Em Toussaint, separa a mira no olho de Golyat, o prazo do torneio, a leitura das duas pistas antes de entregar os vinhedos e as duas tentativas com o save anterior à fita. [Festa e leilão, Dayngls’ Guides](https://daynglsgameguides.com/2026/05/27/the-witcher-3-hearts-of-stone-trophy-guide-roadmap-ps5/amp/) · [Memórias, Neoseeker](https://www.neoseeker.com/the-witcher-3-hearts-of-stone/Scenes_From_a_Marriage) · [Troféus de Blood and Wine, PowerPyx](https://www.powerpyx.com/guides/the-witcher-3-blood-and-wine-trophy-guide.html) · [Vinhedos, Gamepressure](https://www.gamepressure.com/thewitcher3bloodandwine/wine-wars/z18a7a)

Passaram a compilação TypeScript/Vite, a formatação Rust e as suítes com 62 testes Node e 77 testes Rust. No Edge, a navegação foi exercitada em 1.270 px e 430 px. O ensaio confirmou a busca no catálogo incluído, a abertura de fichas, os passos de Pomar Branco, os links com foco e o modo de spoilers.

Em uma instalação isolada da própria revisão, com o serviço online ausente, o catálogo abriu com os quatro jogos. Passaram a busca, o link direto para um desafio numerado, a navegação cronológica e o vínculo com o checklist de Zoltan. Após sair pelo aplicativo e reiniciar, o perfil voltou ao PlayStation e recuperou o troféu no PS5 e a marcação de checklist no Xbox. Uma campanha completa de validação no jogo segue pendente.

O instalador revisado está em `src-tauri/target/release/bundle/nsis/Casa da Platina_0.11.0_x64-setup.exe`. O 7-Zip verificou o pacote com 4.457.237 bytes e SHA-256 `11F2582247C0D50F55F9D56C99B29A81FC6AA8189E1586F4ED2FA8E8B1A6E990`.

### Conteúdo e edições

Os três rascunhos do mantenedor, revisados em 3 de dezembro de 2026, são a fonte do roteiro, das orientações por objetivo e dos checklists. A adaptação inclui 13 capítulos de roteiro e 17 checklists com 158 itens. As orientações iguais usam o mesmo texto. A lista efetiva de cada plataforma fornece o nome, o grupo e, quando aplicável, o Gamerscore ou o grau do troféu.

| Plataforma e lista suportada | Jogo base | Hearts of Stone | Blood and Wine | Meta |
| --- | ---: | ---: | ---: | --- |
| Steam no PC, Remastered, AppID 292030 | 52 | 13 | 13 | Todas as 78 conquistas |
| Xbox One Complete Edition / GOTY e Xbox Series X\|S Remastered da mesma edição | 52 · 1.000 G | 13 · 500 G | 13 · 500 G | 78 conquistas · 2.000 G |
| PS4 Complete Edition / GOTY | 53 | 13 | 13 | 52 troféus base rendem a platina (53º). As duas expansões levam a 79 |
| PS5 nativo, lista atualizada pela Remastered | 53 | 13 | 13 | 52 troféus base rendem a platina (53º). As duas expansões levam a 79 |

- Em 4 de dezembro de 2026, os títulos em pt-BR foram comparados item por item com os catálogos de Steam, Xbox Complete Edition, PS4 Complete Edition e PS5. A comparação também conferiu o Gamerscore de cada conquista no Xbox. As 78 chaves do AppID 292030 foram comparadas com o catálogo Steam embarcado. [Steam](https://steamcommunity.com/profiles/76561197970379741/achievements/292030) · [Steam em pt-BR](https://www.exophase.com/game/the-witcher-3-wild-hunt-steam/achievements/pt-BR/) · [Xbox em pt-BR](https://www.exophase.com/game/the-witcher-3-wild-hunt-complete-edition-xbox-one/achievements/pt-BR/) · [PS4 Complete Edition em pt-BR](https://www.exophase.com/game/the-witcher-3-wild-hunt-complete-edition-ps4/trophies/pt-BR/) · [PS5 em pt-BR](https://www.exophase.com/game/the-witcher-3-wild-hunt-psn/trophies/pt-BR/)
- Em Xbox original, a lista separa **Mandou ver** em **Atualização de título** (50 G) e mostra **Hearts of Stone** com 12 conquistas (450 G). No roteiro da Complete Edition, essa conquista aparece uma vez junto de **Hearts of Stone**, que soma 13 e 500 G. O mesmo Gamerscore final corresponde a listas de produto distintas. [Xbox original e agrupamento](https://www.trueachievements.com/game/The-Witcher-3-Wild-Hunt/dlc) · [Xbox Complete Edition / Remastered](https://xct.live/game/530462567/the-witcher-3-wild-hunt-remastered)
- A atualização Remastered preserva desbloqueios da lista correspondente. A versão nativa de PS5 usa uma lista própria em relação à de PS4, inclusive quando se transfere o save. O FAQ também diferencia as expansões incorporadas por atualização no PC e consoles atuais dos downloads gratuitos em PS4 e Xbox One. Saves modificados em consoles desativam troféus e conquistas. [FAQ Remastered](https://support.cdprojektred.com/en/witcher-3/playstation/sp-technical/issue/2999/the-witcher-3-wild-hunt-remastered-faq) · [Listas PS4 e PS5](https://support.cdprojektred.com/en/witcher-3/playstation/gameplay/issue/2078/my-trophies-didnt-transfer-to-the-next-gen-update) · [FAQ das expansões](https://support.cdprojektred.com/en/witcher-3/xbox/sp-technical/issue/2998/hearts-of-stone-and-blood-and-wine-now-included-in-the-base-game-faq) · [Modificações em consoles](https://support.cdprojektred.com/pt-br/witcher-3/playstation/gameplay/issue/3001/compatibilidade-entre-plataformas-para-modificacoes-como-funciona)
- O patch 5.02 confirma a recuperação da carta de Zoltan ao pé da Árvore do Enforcado em Velen nas versões Remastered cobertas. Para **Geralt e Cia.** e **Mandou ver**, a rota recomenda vencer a rodada que cumpre a condição e também a partida para acomodar a descrição brasileira. Para **Apostar tudo**, use as três cartas de herói na mesma rodada e vença a partida. **Demônio do Poço** fica como item extra de segurança em contratos, pois deixou de ser requisito de **Geralt: bruxo profissional** no patch 1.07. [Notas do patch 5.02](https://www.thewitcher.com/br/pt-br/news/52181/o-patch-5-02-de-the-witcher-3-wild-hunt-remastered-ja-esta-disponivel) · [Requisitos em inglês](https://witcher.fandom.com/wiki/The_Witcher_3_achievements) · [Contratos do jogo base](https://witcher.fandom.com/wiki/Geralt:_The_Professional)
- Os avisos críticos foram comparados com os rascunhos, os critérios dos catálogos e as referências de rota. O material de terceiros permanece acessível pelos links, incluindo o checklist por carta de Gwent. As oito memórias do mundo pintado estão em ordem de coleta no checklist. [Cadeias e perdíveis do jogo base](https://www.xboxachievements.com/game/the-witcher-3-wild-hunt-goty-edition/guide/) · [Mundo pintado](https://www.neoseeker.com/the-witcher-3-hearts-of-stone/Scenes_From_a_Marriage) · [Rotas de troféus das duas expansões](https://www.keengamer.com/articles/guides/the-witcher-3-remastered-all-trophies-list-and-achievement-guide/) · [Checklist externo de Gwent](https://gwentcards.github.io/)

### Armazenamento e resultados

| Verificação | Resultado |
| --- | --- |
| Compilação web | `pnpm.cmd compilar` passou com TypeScript e Vite. |
| Testes Node.js | 60 passaram, incluindo os cinco novos testes de catálogos, IDs Steam, vínculos, avisos, preferência e dados legados. Os testes dos serviços locais precisam de acesso ao loopback. |
| Edge em perfil isolado | A tecla de seta trocou a plataforma no seletor nativo e o foco permaneceu no campo. Links abriram o checklist e moveram o foco. Os avisos vieram antes dos passos nos capítulos inspecionados. Foram exercitados Steam, Xbox, PS5 e PS4 com respostas simuladas da interface nativa, inclusive desbloqueios Steam e uma marcação antiga de Gwent. Encerrar e reabrir o navegador recuperou preferências e marcações do ensaio. |
| WebView2 e SQLite | O frontend compilado da v0.11.0 rodou no executável nativo de teste já existente, com perfil WebView2 separado. Os comandos Tauri gravaram marcações Xbox e PS4 em chaves separadas. Ao reiniciar o processo, a interface abriu em PlayStation/PS4 e as duas marcações foram recuperadas do SQLite. O PS5 continuou vazio. |
| Testes Rust | A formatação passou. A suíte em release com `--locked` aprovou 77 testes, com zero falhas. Os dois testes marcados como ignorados são auxiliares chamados como subprocessos pelos testes de interrupção. |

O app guarda a plataforma e a edição PlayStation nas preferências locais do WebView2. Etapas, checklists, modo de spoilers e marcações manuais usam o SQLite e entram no backup de progresso. O guia Steam usa a chave antiga `guia-casa-the-witcher-3-remastered-steam-292030`, incluindo os itens e a etapa da carta de Zoltan. A aba **Conquistas** continua dedicada ao rastreamento Steam. O seletor altera o **Guia de Platina**. O acompanhamento manual de console é consultado nessa aba do guia.

### Ambiente e instalador Windows

Em 4 de dezembro de 2026, o Rust e o Cargo 1.100.1 foram instalados no perfil Windows via rustup, com a cadeia `stable-x86_64-pc-windows-msvc` e o componente `rustfmt`. A compilação usou o Visual Studio Community 2026 (18.10.3) e o SDK do Windows 10.0.26100.0 já presentes. [Instalação do Rust](https://rust-lang.org/tools/install/) · [Pré-requisitos do Tauri](https://v2.tauri.app/start/prerequisites/#windows)

```powershell
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo test --manifest-path src-tauri/Cargo.toml --release --locked
pnpm.cmd tauri build -- --locked
```

O primeiro instalador padrão da v0.11.0 foi gerado para Windows x64. O 7-Zip 26.00 verificou a integridade dos nove arquivos daquele pacote, com 4.440.965 bytes e SHA-256 `3F5A7AC583616D626A26DDE9A21F35C6A34A3E305070653EF5978C3B6F7DC872`. A revisão acima registra o novo arquivo.

### Validação no app instalado

O ensaio usou um segundo instalador NSIS x64, gerado do mesmo código e com a mesma versão 0.11.0. Uma configuração passada por `--config` alterou somente `identifier` e `productName` para isolar o registro, o SQLite e o perfil WebView2 da edição padrão em uso. A instalação silenciosa terminou com código zero, e tanto o registro do Windows como o executável instalado informaram 0.11.0. A interface foi exercitada no executável instalado com WebView2 158.0.4370.45, sem substituir os arquivos embarcados.

| Cenário no app instalado | Resultado |
| --- | --- |
| Primeira abertura | O guia abriu em Steam, com 0 de 78 conquistas e SQLite inicializado. |
| Steam e dados legados | Com um banco de teste contendo a etapa e a marcação antigas de Zoltan e um cache Steam fictício do AppID 292030, o app retomou o checklist e mostrou **Colecionador de cartas** como desbloqueada na Steam. O vínculo da conquista abriu o checklist e transferiu o foco. |
| Troca e isolamento | A tecla de seta selecionou Xbox e manteve o foco no seletor. A conquista e a marcação de Gwent da Steam ficaram restritas ao guia Steam. Foram marcadas **Viciado em compras** no Xbox, **Davi e Golyat** no PS5 e **Brincando de casinha** no PS4. No Xbox, também foram salvos um item de Gwent e a etapa de casamento e leilão de Hearts of Stone. |
| Reinício e integridade | Depois de sair por **Configurações → Geral → Sair do aplicativo**, o app instalado recuperou PlayStation/PS4 como última escolha. Ao alternar, cada lista recuperou suas próprias marcações. O SQLite passou em `PRAGMA integrity_check` e a consulta direta confirmou as chaves distintas e o desbloqueio Steam gravado para o AppID 292030. |

Ficam pendentes uma jogada integral em cada edição e a conferência de desbloqueios com contas reais Steam, Xbox e PSN. A compatibilidade com o progresso antigo foi exercitada com dados de teste no formato salvo pela versão anterior. A conferência de nomes e totais corresponde às listas da tabela. O checklist de Gwent cobre eventos e cartas de risco, com uma referência externa para a coleção completa.

### Repetir o teste do guia

1. Instale a compilação de teste em um perfil Windows separado ou gere um instalador com sobrescritas de `identifier` e `productName` por `--config`. Abra **The Witcher 3 → Guia de Platina**. Em um perfil novo, confira Steam, 78 conquistas e as duas expansões.
2. Em **Roteiro sugerido**, abra **Novigrad e Oxenfurt**, **Preparação para Ilha das Névoas** e os capítulos das expansões. Confira se os avisos aparecem antes das ações. Abra um link do roteiro ou de uma conquista e confira se o foco chega ao destino.
3. Com a Steam acompanhando o AppID 292030, confira um desbloqueio registrado no guia. Use Tab e as setas para selecionar Xbox. Marque uma conquista, um item de checklist e uma etapa. Em PlayStation, marque um troféu no PS5 e verifique que o PS4 mantém suas próprias marcações, e vice-versa.
4. Feche o app por **Configurações → Geral → Sair do aplicativo** e abra novamente. Confira a plataforma e a edição escolhidas por último. Volte às demais listas e confirme as marcações e a etapa salva. Em uma migração da v0.10.0, confira também o checklist de Zoltan e os desbloqueios locais na Steam.

## Verificação da v0.10.0

O diagnóstico e a reprodução abaixo se referem às versões v0.9.0 e v0.10.0, que ainda tinham os modos **Padrão** e **Reduzido** e a rolagem automática do Catálogo. [Comportamento atual](#remoção-da-aba-desempenho--17-de-dezembro-de-2026)

### Diagnóstico e correção

Na v0.9.0, **Minimizar ao fechar** ocultava a janela nativa. O WebView2 mantinha `document.visibilityState === 'visible'`. Em **Padrão**, a borda de **Meu progresso** no Início continuava chamando `requestAnimationFrame` e desenhando com WebGL. O brilho do perfil e o zoom do destaque também seguiam ativos. Com o catálogo online disponível, o fim do zoom troca o destaque e carrega as mídias do próximo jogo. Em **Reduzido**, a borda, o brilho e a rotação automática dos destaques ficavam desativados, e o CPU do WebView2 caía com a platina ainda em acompanhamento.

A rolagem automática do Catálogo usava a Web Animations API e cancelava a animação ao receber `visibilitychange`. Na v0.9.0 recolhida, a fileira carregada avançou em **Padrão** e ficou parada em **Reduzido**. A borda do Início usava esse evento para cancelar o próximo quadro. A consulta periódica de notas Steam ficava na ficha do jogo, com intervalo de 15 minutos. O acompanhamento local lia o cache em uma thread nativa a cada dois segundos e emitia atualizações quando o estado mudava.

Ao recolher, a v0.10.0 oculta o WebView2 pelo Tauri junto com a janela nativa. Ao restaurar, exibe os dois antes de devolver o foco. O controle nativo de visibilidade do WebView2 passou a produzir `hidden` e `visible` na página nos momentos correspondentes. A interface usa as pausas e retomadas que já existiam, enquanto o monitor nativo continua lendo o cache. [Visibilidade do controlador WebView2](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/win32/icorewebview2controller?view=webview2-1.0.2849.39#put_isvisible)

### Medição em 4 de dezembro de 2026

Windows x64 25H2 (26200.9278), 16 processadores lógicos e WebView2 158.0.4370.45. As duas versões foram compiladas em release, cada uma com seu perfil isolado, e abriram na tela **Início** com **Padrão**, capas e destaques do mesmo serviço de catálogo local. **The Witcher 3** foi aberto pela Steam em DirectX 12. O mesmo processo do jogo permaneceu ativo durante as duas coletas. A platina estava em **Acompanhamento local ativo**, com 78 conquistas lidas do esquema da instalação Steam e zero desbloqueios no começo e no fim.

O coletor confirmou a janela nativa oculta e a presença do jogo em cada amostra. Cada coleta longa durou 600 segundos e registrou 120 amostras a intervalos de aproximadamente cinco segundos, com seis processos WebView2 descendentes da aplicação. Antes das duas coletas longas, a página foi recarregada com a janela já oculta para retirar a instrumentação. O CPU é a diferença do tempo acumulado de CPU dividida pela duração da coleta e pelos 16 processadores lógicos. A RAM residente soma o `WorkingSet64` desses processos e do processo nativo, o que pode contar páginas compartilhadas mais de uma vez. [Coletor PowerShell](../testes/medir-area-de-notificacao.ps1)

| Cenário | Duração | CPU total | CPU WebView2 | CPU nativo | RAM residente | RAM nos últimos 5 min |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| v0.9.0, linha de base informada | 10 min | 5,47% | 5,45% | 0,013% | — | 530–540 MiB |
| v0.9.0, Padrão, repetição | 600,23 s | 4,8460% | 4,8307% | 0,01529% | 551,24–578,49 MiB | 556,69–578,49 MiB |
| v0.9.0, Reduzido, coleta diagnóstica | 60,27 s | 0,0081% | 0,0049% | 0,00324% | 452,30–464,37 MiB | — |
| v0.10.0, Padrão | 600,29 s | 0,0101% | 0,0067% | 0,00342% | 398,21–409,29 MiB | 399,75–400,87 MiB |
| v0.10.0, Reduzido, coleta diagnóstica | 60,28 s | 0,0146% | 0,0113% | 0,00324% | 400,99–407,96 MiB | — |
| v0.10.0, Padrão, página carregada antes de recolher | 60,25 s | 0,0227% | 0,0195% | 0,00324% | 420,33–459,48 MiB | — |

Pelo mesmo método, o CPU total caiu 4,8359 pontos percentuais, uma redução de **99,8%**. A RAM da v0.10.0 se estabilizou em torno de 400 MiB e variou 1,12 MiB nos cinco minutos finais. Na repetição da v0.9.0, a RAM oscilou 21,80 MiB no mesmo intervalo. No ensaio adicional de 60 segundos, o Início foi carregado antes de recolher e a RAM ainda caía ao fim da coleta. O jogo usou em média 14,30% e 15,08% do CPU total nas duas coletas longas, respectivamente. O uso do jogo fica fora do total da aplicação.

Registro das coletas longas em Padrão, em blocos de 12 amostras. Os totais da tabela anterior usam os contadores acumulados e a duração efetiva. [CSV da v0.9.0](medicoes/v0.9.0-padrao.csv) · [CSV da v0.10.0](medicoes/v0.10.0-padrao.csv)

| Minuto | CPU total v0.9.0 | RAM v0.9.0 (MiB) | CPU total v0.10.0 | RAM v0.10.0 (MiB) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 4,4211% | 559,08–571,92 | 0,0568% | 399,41–409,29 |
| 2 | 5,6954% | 551,24–568,95 | 0,0065% | 400,84–401,36 |
| 3 | 4,4742% | 560,69–567,56 | 0,0048% | 399,49–401,34 |
| 4 | 4,3704% | 561,91–569,91 | 0,0048% | 398,21–400,21 |
| 5 | 4,6492% | 557,01–566,29 | 0,0065% | 400,24–400,88 |
| 6 | 5,0207% | 559,44–567,27 | 0,0000% | 399,96–400,87 |
| 7 | 5,4408% | 557,27–568,98 | 0,0049% | 399,80–399,96 |
| 8 | 5,6775% | 556,69–570,64 | 0,0065% | 399,75–399,80 |
| 9 | 4,3756% | 560,52–570,69 | 0,0049% | 399,75–400,16 |
| 10 | 4,3355% | 563,93–578,49 | 0,0049% | 400,10–400,39 |

### Verificação funcional e limites

| Verificação | Resultado |
| --- | --- |
| Recolher pelo botão no release da v0.10.0 | A janela nativa ficou oculta. Em uma observação de oito segundos, os contadores de `requestAnimationFrame` e de desenhos WebGL ficaram em 27 e 5. O brilho e o zoom mantiveram a mesma posição na linha do tempo. |
| Dois ciclos com atualização de cache | Um cache fictício com duas conquistas foi alterado de 0 para 1 e depois de 1 para 2, em momentos em que a janela nativa estava oculta. Cada atualização foi confirmada no SQLite antes da restauração. Depois de abrir, **Meu progresso** mostrou 50% em **Em andamento** e, no segundo ciclo, 100% em **Concluídos**. |
| Dois ciclos com efeitos em Padrão | O shader do Início parou e voltou a desenhar. Na fileira do Catálogo, a animação parou, a posição de rolagem foi preservada enquanto a janela ficou oculta e o movimento voltou ao restaurar. |
| Testes do projeto e coletor | TypeScript, Vite, formatação Rust, 77 testes Rust em release e 55 testes Node.js passaram. O coletor do repositório também foi executado por dez segundos com o release oculto e gerou o CSV e o JSON esperados. |
| Instalador NSIS | O instalador x64 foi gerado a partir da configuração padrão da v0.10.0 e passou na verificação de integridade do 7-Zip. |

Os quatro ciclos automatizados chamaram a mesma rotina nativa usada pelo ícone a partir de um comando temporário de ensaio. A conferência física do clique e do menu da área de notificação fica no teste manual abaixo. O processo do jogo esteve ativo e o app leu o cache da instalação real durante os benchmarks. A inspeção da tela do jogo não estava disponível, então a cena e uma sessão completa de jogabilidade ficaram sem validação. As mudanças de conquistas foram verificadas com o cache fictício.

### Repetir a medição

1. Gere um executável otimizado por versão com um identificador de perfil de teste. Para a v0.9.0, use uma cópia separada do código em `c15bb1a`. Preserve uma cópia de cada executável antes de compilar o outro.

   ```powershell
   $perfilDeMedicao = "com.casadaplatina.medicao.$([guid]::NewGuid().ToString('N'))"
   $configuracaoDeMedicao = Join-Path $env:TEMP "$perfilDeMedicao.json"
   @{ identifier = $perfilDeMedicao } | ConvertTo-Json -Compress |
       Set-Content -LiteralPath $configuracaoDeMedicao -Encoding ascii
   pnpm.cmd tauri build --no-bundle --config $configuracaoDeMedicao -- --locked
   $aplicativo = Start-Process .\src-tauri\target\release\casa-da-platina.exe -PassThru
   ```

2. Abra **The Witcher 3** pela Steam e mantenha a mesma configuração gráfica e a mesma cena entre as coletas. Na Casa da Platina, clique em **Iniciar platina** na página do jogo, selecione a conta usada pela Steam se for solicitado e confirme **Acompanhamento local ativo**. Em **Configurações → Geral**, ative **Minimizar ao fechar** e, em **Desempenho**, escolha **Padrão** nas duas versões. Volte ao **Início**, aguarde as capas e o destaque carregarem e feche pelo botão da barra superior. Confirme o ícone na área de notificação e mantenha o jogo em execução até concluir a coleta.
3. Para repetir a recarga das duas coletas longas, inicie o executável de teste com `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` igual a `--remote-debugging-port=19321`. Com a janela recolhida, conecte-se ao WebView2 local e execute `location.reload()` no console da página do aplicativo. Aguarde o catálogo do Início carregar e desconecte o depurador antes de medir. Para medir o recolhimento após o carregamento normal da interface, comece a coleta logo após o passo anterior.
4. Em um PowerShell da sessão do Windows, rode o coletor junto com o jogo. Use o mesmo coletor nos dois ensaios e troque o prefixo de saída em cada coleta. O CSV registra cada amostra, e o JSON guarda os totais e as faixas de memória.

   ```powershell
   $jogo = Get-Process witcher3
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\testes\medir-area-de-notificacao.ps1 `
       -ProcessoDoAplicativo $aplicativo.Id -ProcessoDoJogo $jogo.Id `
       -Saida (Join-Path $env:TEMP 'platina-v0100-padrao')
   ```

5. Restaure pelo ícone e confira o acompanhamento local em **Steam** e o total em **Meu progresso**. Repita a coleta trocando **Padrão** por **Reduzido** para isolar o trabalho visual. Para verificar a fileira, faça um ciclo com o **Catálogo** aberto em **Padrão**, a rolagem automática ativa e a fileira no campo de visão. Após restaurar, a fileira deve voltar a se mover.

### Conferir um desbloqueio real

1. Use um perfil isolado da Casa da Platina com a instalação real da Steam selecionada. Em **Meu progresso**, anote o total de conquistas de The Witcher 3. Em **Conquistas**, escolha uma conquista pendente que você consiga obter a partir de um ponto salvo.
2. Recolha a janela da Casa da Platina pelo **×**. Jogue até a Steam confirmar o desbloqueio. Aguarde a Steam gravar `appcache\stats\UserGameStats_<conta>_292030.bin` na pasta de instalação da Steam. Se a gravação for adiada, saia do jogo pelo menu, mantendo a Casa da Platina recolhida. Depois que o arquivo for gravado, aguarde pelo menos dois ciclos de leitura, cerca de quatro segundos.
3. Abra **Casa da Platina** pelo ícone da área de notificação ou pelo item **Abrir Casa da Platina** do menu do ícone. Confira a conquista como **Desbloqueada na Steam** e o total atualizado em **Meu progresso**. Recolha e restaure a janela mais duas vezes e confirme que o total permanece e que os efeitos voltam no Início. [Roteiro de teste com uma sessão Steam](#testar-com-uma-sessão-steam)

## Verificação da v0.9.0

A v0.9.0 acrescenta **Configurações → Atualizações**. A busca começa em segundo plano ao abrir uma compilação configurada e pode ser repetida pela tela. A última verificação bem-sucedida fica salva no perfil. O sino registra um aviso por versão, com um link para a tela. **Agora não** marca esse aviso como lido e mantém **Baixar e instalar** disponível. Depois da autorização, a tela mostra o andamento do download quando o servidor informa o tamanho. O instalador NSIS fecha e reabre o aplicativo após a verificação da assinatura.

### Preparar a distribuição Windows

O procedimento atual para a v0.13.0 está em [Atualizações do aplicativo no Windows](atualizacoes-do-aplicativo.md). O empacotamento de produção gera a assinatura e o manifesto a partir do mesmo instalador NSIS. Os passos a seguir descrevem o ensaio local anterior com a v0.9.0 e chaves próprias de teste.

### Repetir os dois caminhos no Windows

Use uma máquina virtual Windows x64 ou uma conta de teste sem dados reais do aplicativo. Faça os dois caminhos no mesmo perfil. Para builds de teste na mesma conta de uso diário, sobrescreva `identifier` e `productName` com os mesmos valores exclusivos em todas as versões e instale em uma pasta própria.

1. Gere o instalador da v0.8.0 em uma cópia do commit `ecf5e39` com `pnpm.cmd tauri build -- --locked`. Instale, acompanhe The Witcher 3, confira uma conquista local, marque um item do checklist, salve a etapa de um roteiro e mude a página de abertura. Se usar um cache Steam fictício, guarde seus arquivos fora da instalação habitual. Feche por **Configurações → Geral → Sair do aplicativo**.
2. Gere a v0.9.0 com uma configuração adicional passada pelo `--config` do Tauri. Ative `bundle.createUpdaterArtifacts`, preencha `plugins.updater.pubkey` com uma chave exclusiva de teste e aponte `plugins.updater.endpoints` para o manifesto em um servidor HTTPS controlado. Para HTTPS local, confie no certificado somente na máquina virtual de teste. Execute o instalador da v0.9.0 sobre a mesma instalação. Abra o aplicativo e confira a versão instalada, a platina, o checklist, a etapa salva, a página de abertura e a conta e conquista Steam. Para provar a leitura do histórico persistido, retire temporariamente o cache fictício depois da primeira leitura e confira o desbloqueio com o cache indisponível.
3. Gere outro instalador com a mesma configuração e uma segunda sobrescrita `--config` contendo `{"version":"0.9.1"}`. Preserve a versão do repositório em 0.9.0. Sirva o instalador e o manifesto da 0.9.1 assinada pelo mesmo par de teste. Abra a 0.9.0 e confirme o aviso no sino. Clique em **Agora não**. Confira que a versão instalada continua 0.9.0 e que a mesma atualização pode ser instalada pela tela. O servidor deve registrar apenas consultas ao manifesto até que você autorize o download.
4. Antes de instalar, faça o endpoint devolver `204` e confirme **Você está em dia**. Em seguida, devolva `503` e confira o erro e **Tentar verificar novamente**. Volte a servir o manifesto, mas altere um byte de uma cópia do instalador servido, mantendo a assinatura original. Clique em **Baixar e instalar**. Confira a rejeição da assinatura e que a 0.9.0 continua aberta. Repita com o arquivo original e o manifesto válido.
5. Ao usar o instalador assinado correto, confira o andamento, o fechamento e a reabertura pela 0.9.1. Volte à tela de atualizações e confira **Você está em dia** com a nova versão. Repita a conferência dos mesmos dados do passo 2.

### Resultados no Windows

Validação em 4 de dezembro de 2026 no Windows 11 x64 com Tauri e CLI `2.13.0`, plugin de atualização `2.14.1`, Rust `1.100.1` (MSVC), Node.js `24.22.3` e pnpm `10.34.9`. Os instaladores usaram a mesma identidade e pasta de teste. O servidor rodou em HTTPS local, com certificado aceito apenas nas cópias de teste. A Steam fictícia ficou em outra pasta.

| Verificação | Resultado |
| --- | --- |
| NSIS 0.8.0 → 0.9.0 | Instalador executado sobre a instalação anterior. Permaneceram o pacote local, a conquista marcada, dois itens de checklist, a etapa do roteiro, a página de abertura e a platina Steam com conta e horário do desbloqueio. |
| Atualizador 0.9.0 → 0.9.1 assinada | A consulta inicial encontrou a atualização. Após a autorização, a tela mostrou progresso, o NSIS instalou o artefato e o aplicativo reabriu na versão 0.9.1. Os mesmos dados foram conferidos. Nas duas trocas, o arquivo fictício já estava indisponível, o que confirmou a leitura do desbloqueio gravado no banco do aplicativo. |
| Adiamento e nova consulta | O aviso do sino foi marcado como lido. A versão mais nova continuou disponível na tela com zero pedidos de download. Uma resposta `204` mostrou **Você está em dia**. Uma resposta `503` na consulta mostrou a opção de tentar novamente e preservou a data da última verificação bem-sucedida. |
| Falhas e assinatura | Um `503` no download manteve a versão instalada aberta e ofereceu nova tentativa. O atualizador rejeitou um instalador alterado e um manifesto que anunciava uma versão diferente da versão assinada. Um endereço de download em HTTP foi bloqueado. |
| Interface e acessibilidade | Capturas e medidas no WebView2 a 1.586 × 992, 1.000 × 680 e 620 × 570. Conferidos a ordem dos controles com Tab, o foco visível, a ativação com Enter e a região de status na árvore de acessibilidade. A fala de um leitor de tela ficou sem teste. |
| Compilação e testes | TypeScript, Vite e formatação Rust passaram. Foram aprovados 77 testes Rust em modo release e 55 testes Node.js. O instalador NSIS padrão da 0.9.0 foi gerado e passou no teste de integridade do 7-Zip. |

## Verificação da v0.8.0

### Rastreamento local de The Witcher 3

A aba **Conquistas** pode ser consultada antes de iniciar ou depois de desistir da platina. A lista prioriza o esquema local e tem uma relação incluída de 78 títulos e identificadores para uso offline. A lista incluída não leva descrições, ícones nem dados de jogador. **Conquistas alcançadas** indica o progresso lido da Steam enquanto o rastreamento está ativo.

**Iniciar platina** grava a adesão para o AppID `292030` no banco `progresso.sqlite`. No Windows, a descoberta usa o Registro e as pastas padrão da Steam. O app consulta `ActiveUser` da instalação e lê as contas em `config/loginusers.vdf`. Sem uma conta ativa identificável, usa a única conta conhecida ou pede uma escolha quando há várias.

O processo nativo consulta o cache a cada dois segundos após a ativação. Ele abre `appcache/stats/UserGameStatsSchema_292030.bin` e `UserGameStats_<conta>_292030.bin` em modo somente leitura. O esquema local fornece nomes, traduções e identificadores. Para `EP2_11` (“A arma ‘B’”), o identificador vem do bit 12 da estatística 54. Os horários, quando disponíveis, vêm de `AchievementTimes`. Os arquivos binários usam o formato KeyValues. [Referência KeyValues da Valve](https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/public/tier1/KeyValues.h)

O rastreador confirma a estabilidade de arquivos alterados antes de interpretar os dados e compara as leituras para evitar gravações repetidas. Um cache ausente ou ainda sem dados suficientes deixa a porcentagem em aberto. Uma falha temporária mantém o último resultado confirmado da conta. O app grava esse resultado por conta e AppID, relê o cache ao iniciar e envia mudanças às telas abertas. A área de notificação mantém o processo nativo em execução.

O rastreamento usa o cache local, mesmo com o proxy e o catálogo online indisponíveis. A importação de biblioteca do protótipo saiu da interface e dos comandos do aplicativo nesta versão. Checklists, etapas e marcações manuais continuam no progresso do guia e no backup existente. Os dados de rastreamento ficam no computador e podem ser recuperados do cache Steam. Vínculos explícitos com conquistas atualizam as entradas do guia e seus marcadores, quando houver.

### Resultados no Windows

Validação local em 4 de dezembro de 2026, no Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 77 passaram. Os dois casos auxiliares de interrupção rodaram como subprocessos dos testes correspondentes. Os testes novos cobrem `EP2_11` e seu horário, bit 31, cache ausente ou truncado, 0% confirmado, conta ambígua, troca de conta, persistência e cadastro idempotente. |
| `node --test .\testes\*.test.mjs` | 54 passaram, incluindo o vínculo Steam no mapa, o catálogo e os checklists. |
| `pnpm.cmd tauri build -- --locked --offline` | TypeScript, Vite e Rust concluídos. Executável `0.8.0` e instalador NSIS x64 gerados. O teste de integridade do instalador passou no 7-Zip. |
| Janela nativa com instalação Steam existente e perfil do app isolado | Abertura de página, guia e mapa sem ativação. Clique em **Iniciar platina**, repetição do comando sem duplicar a entrada e leitura local das 78 definições, incluindo “A arma ‘B’”. O cache obtido nessa sessão não continha um desbloqueio positivo do piloto. |
| Janela nativa com arquivos fictícios fora da Steam | Cache ausente exibiu a orientação sem porcentagem. O 0% apareceu após uma leitura que o confirmou. `EP2_11` atualizou o mapa, **Conquistas** e o progresso, que se manteve com um arquivo truncado. A atualização continuou com a janela oculta na área de notificação. A reabertura recuperou um desbloqueio escrito com o processo encerrado, atualizou o vínculo no guia e manteve o checklist manual durante a troca de conta. |

No teste anterior relatado com SAM, “A arma ‘B’” (`EP2_11`) apareceu cerca de dois segundos após o horário de desbloqueio registrado pela Steam. O teste da v0.8.0 usou leitura da instalação existente e escreveu apenas em arquivos fictícios. A medição durante uma partida, a recuperação de conquistas preexistentes em uma instalação nova e a troca de conta pelo cliente Steam ficam pendentes. O seletor de pasta pode ser verificado em um Windows onde a Steam esteja fora dos caminhos detectáveis.

### Testar com uma sessão Steam

1. No Windows, abra a Steam com uma conta que já tenha conquistas em The Witcher 3. Abra a Casa da Platina em um perfil de teste e entre em `#/jogos/steam/292030`, inclusive pelo botão do guia se o catálogo estiver offline. Visite **Conquistas**, **Guia de Platina** e, com um pacote de mapa instalado, abra o mapa. Em **Meu progresso**, confira que a platina Steam ainda não aparece.
2. Volte à página de The Witcher 3 e clique em **Iniciar platina**. Se houver várias contas e o app não identificar a ativa, escolha a mesma conta usada na Steam. Caso apareça **Localizar Steam**, abra o local do atalho da Steam no Windows e selecione a pasta que contém `steam.exe`.
3. Compare as conquistas que já existiam na Steam com **Conquistas → Alcançadas** e com o total em **Meu progresso**. Confira que há uma única entrada da platina Steam. Marque manualmente um item do checklist de Zoltan e confira se ele permanece marcado ao trocar de aba e ao reabrir a Casa da Platina.
4. Para verificar a leitura inicial, repita em uma instalação nova da Steam, em outro computador ou máquina virtual, com a mesma conta e sem cache prévio do jogo. Inicie a platina antes de abrir The Witcher 3. Confirme que a tela mostra **Abra o jogo pela Steam para carregar suas conquistas** e deixa a porcentagem em aberto. Abra o jogo pela Steam e confira que o histórico aparece sem clicar novamente. Preserve os caches da sua instalação habitual.
5. Em **Configurações → Geral**, ative **Minimizar ao fechar**. Deixe um mapa aberto, recolha a janela e desbloqueie uma conquista jogando normalmente. Anote quando a Steam registrou o desbloqueio e quando ele apareceu na Casa da Platina. Reabra a janela pela área de notificação e confira a conquista e o total nas duas telas. Para testar com o app completamente fechado, escolha **Sair do aplicativo**, desbloqueie outra conquista e reabra o app. O total deve incluir o novo registro automaticamente.
6. Se houver uma segunda conta, troque para ela no cliente e confira o nome e o progresso exibidos. Volte à primeira conta e verifique que o app recuperou o resultado dela, com o checklist manual preservado.

## Verificação da v0.6.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Os 75 pacotes foram instalados em uma pasta temporária limpa com `--store-dir` apontando para o cache `.pnpm-store` do projeto. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 69 testes passaram. Abriram um perfil fictício no formato v0.5.0, restauraram um backup em perfil limpo, rejeitaram arquivos inválidos e recuperaram os dados anteriores após interromper subprocessos durante a restauração e a atualização de pacote. |
| `node --test .\testes\*.test.mjs` | 33 testes passaram, incluindo os vínculos do mapa, spoilers e a Steam simulada. |
| Compilação Windows com perfil isolado | A v0.6.0 foi compilada com o comando de teste do [guia de desenvolvimento](desenvolvimento.md#testar-backup-em-um-perfil-isolado). O catálogo, o roteiro, os mapas e as marcações funcionaram com a rede externa da WebView2 bloqueada e persistiram ao reiniciar. A atualização inválida foi recusada. A cópia gerada pelo comando de atualização foi instalada, removida e reinstalada com o progresso preservado. A Steam pausou e retomou as consultas a um proxy local simulado. |
| Seletores nativos de backup | Uma compilação de desenvolvimento em perfis isolados, com a rede externa bloqueada, exportou um backup pelo seletor do Windows, rejeitou uma cópia corrompida e restaurou em perfil limpo. Foram conferidos o cancelamento da confirmação, a lista de pacotes ausentes e a cópia de recuperação. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS x64 v0.6.0 gerados. |
| Verificação do instalador NSIS | O 7-Zip testou e extraiu o instalador. O executável original e o extraído são x64 e têm versão `0.6.0`. A licença do Leaflet coincide com a do repositório. |

A consulta autenticada à Valve depende de uma chave de aplicação configurada privadamente e de um perfil autorizado. A verificação desta versão usou respostas simuladas. [Viabilidade da integração Steam](viabilidade-steam.md)

## Verificação da v0.5.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Instalação em uma pasta temporária limpa, usando o cache local indicado por `--store-dir`. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 50 testes passaram, incluindo instalação dos três esquemas, validação de coordenadas e vínculos, recuperação de imagens e persistência local. |
| `node --test .\testes\*.test.mjs` | 33 testes passaram, incluindo conclusão de marcadores, modos de spoiler e a integração Steam simulada. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS x64 v0.5.0 gerados. |
| Verificação do pacote NSIS | Integridade conferida com 7-Zip. O executável extraído é x64 e tem versão `0.5.0`. A única diferença em relação ao executável do build é o marcador de tipo de pacote acrescentado pelo Tauri. A licença do Leaflet veio incluída e corresponde ao arquivo do repositório. |
| Criação de pacote | Os comandos do PowerShell foram executados em uma cópia do exemplo. A imagem incorporada preservou os bytes PNG e o JSON ficou dentro do limite de tamanho. |
| Janela nativa v0.5.0 | Uma compilação com perfil isolado abriu a página de jogo ainda sem o pacote instalado. A janela ficou minimizada antes da repetição da instalação pela interface. A instalação do pacote foi exercitada na suíte Rust e os testes nativos do motor e do progresso estão descritos abaixo. |

### Verificação do motor de mapas

O Leaflet 1.9.4 usa `CRS.Simple` para alinhar os marcadores aos pixels de cada região e `ImageOverlay` para exibir o PNG recuperado do catálogo local pelo Tauri. O React controla as camadas, a busca e os detalhes. O motor é carregado ao abrir o mapa, com aproximadamente 45 kB de JavaScript comprimido no build medido. A distribuição inclui o aviso BSD-2-Clause. [Referência do Leaflet 1.9.4](https://leafletjs.com/reference-1.9.4.html) · [Licença incluída](../public/licencas/leaflet.txt)

Em 30 de novembro de 2026, o executável compilado exibiu as duas cartas do Arquipélago do Âmbar em uma janela Windows de 1.000 × 680, com a rede externa da WebView bloqueada e o acesso ao aplicativo local preservado. A verificação incluiu zoom, arraste, camadas, troca de região e detalhes. No catálogo isolado, o Farol da Neblina mostrou o aviso de ausência de mapa. Uma cópia com a imagem inválida manteve os marcadores disponíveis e exibiu uma opção de nova tentativa.

A verificação de desempenho usou uma cópia do Arquipélago do Âmbar com 1.200 marcadores distribuídos em três camadas na Ilha da Enseada. O zoom e o arraste responderam sem travamento perceptível durante a verificação manual. A busca por `Marco 1200` reduziu a lista a um resultado. No enquadramento inicial, os pontos próximos se sobrepuseram. A observação foi visual, sem medição de quadros por segundo ou uso de memória.

Em outro perfil de teste, marcar o diário no mapa atualizou o checklist. Marcar a conquista no roteiro atualizou o mapa e o filtro **Ocultar concluídos**. Os três modos de spoiler foram exercitados na janela nativa. Apenas consultar a etapa seguinte manteve o refúgio oculto. Salvar a etapa liberou o ponto, a camada, a busca e os detalhes. Após fechar e reabrir o aplicativo, as duas marcações, a etapa e o modo de spoilers foram conferidos no SQLite desse perfil.

## Verificação da v0.4.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Instalação em uma pasta temporária limpa, com o cache local indicado por `--store-dir`. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 42 testes passaram. Incluem importação simulada, compatibilidade dos pacotes, cache, sincronização por AppID e exclusão dos dados importados com preservação do progresso manual. |
| `node --test .\testes\*.test.mjs` | 29 testes passaram para o provedor Steam, o proxy HTTP, o temporizador e os modos de spoiler. |
| Janela nativa de desenvolvimento com dados isolados | Proxy simulado para vínculo, importação, atualização manual, limite de consultas, dados privados, proxy desligado e atualização automática no catálogo. O diálogo de desvinculação foi aberto e cancelado. A exclusão efetiva foi verificada na suíte Rust. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS gerados com versão `0.4.0`. |
| Verificação do pacote NSIS | Integridade verificada com 7-Zip. O executável extraído é x64 e difere do binário do build apenas no marcador NSIS acrescentado pelo Tauri. |
| Steam Web API ao vivo | A sondagem de conectividade sem credenciais foi registrada. A validação autenticada continua pendente por falta de chave configurada privadamente e perfil autorizado. [Sondagem e resultados](viabilidade-steam.md#sondagem-ao-vivo) |

## Verificação da v0.3.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Dependências conferidas com o lockfile e o diretório de cache local indicado por `--store-dir`. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 26 testes passaram, incluindo validação de guias, compatibilidade com o esquema 1 e persistência. |
| `node --test .\testes\spoilers.test.mjs` | 4 testes passaram para os modos de spoiler e as etapas de revelação. |
| Janela nativa com dados de teste isolados | Instalação dos exemplos dos dois esquemas, marcação e desmarcação, retomada após reiniciar, alertas e três modos de spoiler conferidos. |
| `pnpm.cmd tauri build -- --locked` | TypeScript e Vite concluídos. Executável e instalador NSIS x64 gerados com a versão `0.3.0`. |
| Executável extraído do instalador | Versão `0.3.0` conferida. O catálogo abriu com o Vite desligado. |

## Verificação da v0.2.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile` | Dependências conferidas com o lockfile. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 14 testes passaram, incluindo validação, duplicatas, concorrência, persistência e remoção. |
| Fluxo na janela nativa com dados de teste isolados | Os dois arquivos de exemplo foram instalados no mesmo aplicativo. Busca, filtros, detalhes, avisos de importação, reabertura e remoção foram conferidos. |
| `pnpm.cmd tauri build -- --locked` | Verificação TypeScript e compilação Vite concluídas. Executável e instalador `Casa da Platina_0.2.0_x64-setup.exe` gerados. |
| Executável extraído do instalador | Versão `0.2.0` conferida. O catálogo abriu com o Vite desligado e continuou disponível após recarregar a página com a rede da WebView simulada como indisponível. |

### Início de platina multiplataforma — 6 de dezembro de 2026

- The Witcher 3, Silent Hill 2 Remake e Cuphead passaram a oferecer Iniciar/Desistir em todas as plataformas cobertas. O início de console usa marcações próprias no banco local, sem alterar etapas, checklists ou o acompanhamento Steam.
- `pnpm exec tsc --noEmit`: passou. Testes de início e dos três guias: 28 passaram, incluindo contagem de jornada local sem Steam, deduplicação por jogo e preservação de jornada de console quando a Steam está completa.
- `pnpm run compilar` foi bloqueado por EPERM na resolução de node_modules. A tentativa direta `pnpm exec vite build` também foi bloqueada por EPERM ao resolver src/principal.tsx. Não foi gerado instalador.
- Pendente: validar os botões por teclado, troca de plataforma, persistência após reinício e restauração de backup no executável Windows.

Setup multiplataforma gerado: src-tauri/target/release/bundle/nsis/casa-da-platina-0.11.0-multiplataforma-x64-setup.exe (8.597.853 bytes), SHA-256 303FC5C0E981564BA8DF5920E69216A2AF46EE08BA98A361CA4E71805A15E4BD. TypeScript e 31 testes passaram. Frontend compilado com o script temporário preserveSymlinks já utilizado para Cuphead; release Rust compilado offline com tauri/custom-protocol e as cópias temporárias das dependências Tauri já documentadas. Setup montado a partir do modelo NSIS 0.11.0 existente, com executável atualizado e CRC recalculado. O 7-Zip aprovou integridade e extração; o SHA-256 do executável extraído coincide com o build. FileVersion/ProductVersion: 0.11.0. Validação visual e instalação interativa permanecem pendentes.

## Primeira etapa do mapa de Pomar Branco · 6 de dezembro de 2026

O mapa foi ensaiado no executável Tauri de depuração, com identificador separado `com.casadaplatina.ensaio-pomar`, sem alterar o perfil instalado. A compilação inclui dados, esquema e licença locais; o ensaio abriu o mapa sem importar JSON e sem consultar tiles remotos. [Escopo e fontes](mapa-de-pomar-branco.md).

- `pnpm exec tsc --noEmit`: passou.
- `pnpm exec vite build --configLoader runner`: passou. O carregador padrão do Vite falhou ao acessar diretórios ancestrais no ambiente restrito; o carregador alternativo concluiu. Permanece o aviso de tamanho do pacote principal.
- `node --test testes/*.test.mjs`: 86 testes passaram, incluindo cinco novos testes de coordenadas, unicidade dos 58 IDs, seis Locais de Poder, categorias, spoilers, chaves por conta/edição e conclusão individual independente das conquistas.
- `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline`: a suíte completa passou antes do teste adicional. Depois da inclusão do teste de Pomar Branco, os oito testes de `persistencia_do_progresso` passaram, incluindo gravação, reabertura e isolamento de conta, edição e guia.
- `rustfmt --check --edition 2021 src-tauri/tests/persistencia_do_progresso.rs`: passou. A formatação global encontrou divergências anteriores em quatro arquivos fora do escopo; as mudanças de formatação produzidas durante a verificação foram retiradas, com cópia recuperável do diff no diretório temporário.
- Compilação do executável com `tauri build --debug --no-bundle`, configuração de ensaio e Cargo offline: passou. Uma repetição enquanto a janela estava aberta falhou no linker por arquivo em uso; fechar a janela e recompilar resolveu. Não foi criado nem executado um novo instalador NSIS nesta etapa.

Na janela Windows de 1.270 px, foram conferidos: entrada por Mapas Interativos, carta local, busca por Quen retornando dois pontos, seleção e conclusão de apenas um ponto pelo teclado, ocultação reduzindo o resultado para um, estado vazio de busca, controle de spoilers de 41 para 58 marcadores, categorias adicionais, zoom e enquadramento. O link do marcador abriu o passo 5 de Pomar Branco expandido e focado; o link do passo retornou ao marcador concluído. Após fechar e reabrir o executável, o perfil Steam local recuperou 1/58; Xbox exibiu 0/58 e voltar à Steam recuperou 1/58. O cabeçalho duplicado da listagem e a largura herdada da ficha foram corrigidos e conferidos no segundo executável.

O link de Isca (1 de 3), no marcador de Elsa, abriu e focou a cópia correta no checklist. Em uma nova compilação com área útil de 430 px, a navegação, os avisos, os filtros e o mapa se acomodaram sem corte horizontal; mapa e lista ficaram empilhados. A busca por Quen retornou dois pontos; Tab e Enter abriram o detalhe do ponto salvo, com a caixa marcada. [Captura ampla](capturas/mapa-pomar-branco.png) · [Captura estreita](capturas/mapa-pomar-branco-430.png).

O isolamento entre duas contas Steam identificadas e entre PS4/PS5 foi verificado pelas chaves e pelo SQLite, sem alternar contas reais na janela. Os estados de erro/repetição da imagem permanecem no componente compartilhado e a suíte de mapas cobre dados/imagens indisponíveis; a falha da imagem local não foi induzida no executável. Não foram percorridos os 58 locais dentro do jogo. A validação integral dos nomes localizados continua pendente.
