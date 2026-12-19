# Padrão de interface para guias

The Witcher 3 é a referência do aplicativo. Abra o jogo pelo catálogo **Guias de Platina** e passe por **Visão geral**, **Conquistas** e **Guia de Platina** antes de implementar um jogo novo. Compare as telas com a referência na mesma largura. Cada jogo fornece seus dados, textos e mídias. Os componentes compartilhados definem a apresentação.

### Referência visual

O cabeçalho compacto de **Guia de Platina** e **Mapa interativo** reutiliza a capa vertical pelo `TopoDaFichaDoGuia`, além da arte panorâmica de fundo. As capturas abaixo registram o leiaute anterior às revisões da ficha, do Roteiro e do Checklist. Consulte as seções atuais ao comparar a composição. [Visão geral da ficha](#visão-geral-da-ficha) · [Sistema de mapas](sistema-de-mapas.md) · [Roteiro e Checklist](#roteiro-e-checklist)

![Aba Visão geral completa de The Witcher 3, do cabeçalho ao histórico de atualizações, com a galeria de três capturas, as informações do jogo, Sobre o jogo, Sobre a platina e a prévia de conquistas Steam.](capturas/referencia-witcher-visao-geral.png)

![The Witcher 3 com seletor de plataforma ao lado do título, índice Neste guia e aviso amarelo de spoilers em Antes de começar.](capturas/referencia-witcher-antes-de-comecar.png)

![Aba Conquistas de The Witcher 3 com busca, filtros e cartões com ícone, título e condição de desbloqueio.](capturas/referencia-witcher-conquistas.png)

As capturas foram feitas em 1.270 px com dados simulados de progresso e conquistas.

Abra também as referências capturadas no executável Windows. O [Jogo base com os objetivos recolhidos](capturas/referencia-witcher-jogo-base.png) registra a busca e o controle de spoilers antes da adoção dos cartões da aba **Conquistas**. O [passo expandido da preparação](capturas/referencia-witcher-passo-expandido.png) mostra a ordem do aviso, das ações, da conferência e do cartão de conquista. Compare a hierarquia e o espaçamento usando os componentes compartilhados.

## O que reutilizar

| Área | Referência no código | O que comparar com The Witcher 3 |
| --- | --- | --- |
| Cartão em **Guias de Platina** | [Cartão do catálogo](../src/guias.tsx) | Arte e plataformas, dificuldade, tempo com escopo explícito, perdíveis, fonte e ação para abrir o jogo. Verifique o jogo com os filtros aplicados. |
| Ficha do jogo | [Visão geral compartilhada](../src/visao-geral-da-ficha.tsx), [abas e topo compacto](../src/estrutura-da-ficha.tsx) e [destaque](../src/destaque-do-jogo.tsx) | A Visão geral reúne identidade do jogo, galeria, dados da platina e informações do jogo. A arte e as seções acompanham o conteúdo disponível. O guia usa o topo compacto e as abas já compartilhadas. |
| Conquistas na ficha | [Ficha de Conquistas](../src/ficha-de-conquistas.tsx) e [cartão compartilhado](../src/conquistas-steam.tsx) | Painel de progresso da edição, busca, lista, situação e controle de spoilers. Os cartões mostram o ícone oficial, o nome e a condição de desbloqueio. |
| Guia de Platina | [Estrutura, seletor, resumo do progresso, índice, seções, avisos e passos compartilhados](../src/estrutura-do-guia.tsx). [Uso no Witcher 3](../src/guia-do-piloto.tsx) | Título e seletor de plataforma com símbolos, [resumo de progresso da edição](#progresso-no-guia), índice **Neste guia**, painel principal, aviso amarelo e etapas numeradas que abrem ao clicar. A entrada padrão é **Antes de começar**. **Roteiro**, **Jogo base**, expansões aplicáveis e **Checklist** ocupam posições próprias no índice. |
| Checklist | [ChecklistDoGuia e linhas de marcação](../src/checklist-do-guia.tsx) | Busca por item ou local, filtro **Só pendentes**, progresso por grupo e links para a linha ou lista correspondente. |
| Jogo base e expansões | [ObjetivosDoGuia](../src/estrutura-do-guia.tsx) e [CartaoDeConquistaDaFicha](../src/conquistas-steam.tsx) | Contagem, busca no grupo e seletor de spoilers. Use o mesmo cartão da ficha, com ícone, nome e, quando disponível, situação de desbloqueio. A seta abre **Como conseguir**, com avisos, passos e vínculos. Mantenha os controles de marcação no checklist. |
| Início e Catálogo de Jogos | [Destaques](../src/inicio.tsx) e [coleções editoriais](../src/catalogo-incluido.ts) | Garanta a entrada do jogo na busca e na coleção apropriada. Inclua a arte no painel e em **Guias em destaque** quando estiver selecionado para o Início. Um remake incluído em Remakes fica fora de Descobrir, a menos que haja uma decisão editorial explícita. |

Use o componente compartilhado **AcaoDaPlatina** de [Iniciar platina](../src/rastreamento-steam.tsx) em todos os jogos e em todas as plataformas e edições cobertas. O botão acompanha a plataforma selecionada, inclusive na ficha. Iniciar registra a jornada local mesmo sem integração de conquistas; apenas Steam ativa a leitura automática. Xbox e PlayStation não exigem Steam instalada nem conta Steam. O estado de início fica no banco local, separado por jogo e plataforma/edição, e é recuperado ao reabrir. **Desistir da platina** encerra somente a jornada selecionada e preserva etapas e checklists. Ficha, cartões do roteiro e Jogo base leem os mesmos desbloqueios, separados por AppID e conta. O progresso de checklist continua separado por plataforma e edição. Evite instruções duplicadas de sincronização, botões avulsos de consulta e caixas de marcação de conquistas na ficha.

No guia, **Jogo base** e as DLCs usam a versão recolhível do mesmo cartão. O cabeçalho exibe o ícone oficial e os dados da plataforma, incluindo Gamerscore ou grau do troféu quando cadastrados. O modo de spoilers protege a imagem e o conteúdo das conquistas ocultas. Um vínculo direto a uma conquista abre o cartão e foca o cabeçalho. Dentro do cartão, mantenha avisos antes das instruções e preserve os vínculos de roteiro, checklist e mapa onde existirem.

O seletor de plataforma e edição fica na aba **Guia de Platina** e mostra as opções cobertas pelo guia. As demais abas usam a edição selecionada no guia. Na Visão geral, **Retomar roteiro** abre a etapa salva ou o primeiro capítulo de uma platina já iniciada. Na aba Conquistas, a ficha genérica, Cuphead e Silent Hill 2 Remake oferecem o mesmo atalho. Na aba Conquistas de The Witcher 3, o atalho aparece quando existe etapa salva. A etapa da carta de Zoltan leva ao checklist correspondente. [Componente do botão](../src/botao-de-retomada.tsx)

### Visão geral da ficha

Use `VisaoGeralDaFicha` para a composição e passe os dados do jogo por suas propriedades. The Witcher 3, Cuphead, Silent Hill 2 Remake e a ficha genérica usam a mesma ordem e as mesmas superfícies. A antiga composição repetia cartões e colocava o progresso e os detalhes da platina em posições diferentes entre fichas.

- **Cabeçalho.** Use a arte panorâmica com degradê de contraste, título entre 34 e 61 px e a faixa de plataformas. A capa serve de alternativa quando a panorâmica está indisponível. Dê destaque a **Iniciar platina** ou **Retomar roteiro**. Quando houver retomada, mostre a etapa salva abaixo da ação e mantenha a gestão da jornada em **Opções da platina**.
- **Leitura.** Logo abaixo das abas, coloque **Capturas do jogo** à esquerda e o cartão **Sobre o jogo** abaixo da galeria. A coluna direita reúne **Sobre a platina**, **Informações do jogo** e **Requisitos de sistema**. Use títulos de 22 a 28 px e prosa com até 68 caracteres de largura. Em janelas largas, a galeria comporta até sete miniaturas ao lado da captura principal. Em janelas estreitas ou com mais de sete capturas, as miniaturas ficam abaixo. A ampliação conserva a imagem em alta resolução. [Quantidade de capturas e exceções](padrao-dos-guias.md#imagens-e-vídeos)
- **Platina.** Agrupe dificuldade, tempo com seu escopo e perdíveis em uma só superfície. Mostre uma barra do jogo base para a edição selecionada quando a contagem está disponível. O troféu de platina fica fora dos requisitos da própria platina. **Conquistas por plataforma** mostra os totais, e **Expansões** resume a cobertura. Reserve as instruções de campanha e de desbloqueio ao Guia de Platina. A situação da Steam e a seleção de conta continuam disponíveis junto ao progresso.
- **Requisitos de sistema.** Use as especificações da loja para cada sistema de PC. Mostre mínimos, recomendados quando publicados e as diferenças de hardware nas DLCs quando disponíveis. Identifique a loja, mantenha sua referência em **Fontes** e omita o cartão nas fichas sem requisitos cadastrados. O cadastro local usa o AppID da Steam e funciona sem consulta de rede. [Dados e formatos](../src/requisitos-de-sistema.ts)
- **Detalhes.** **Histórico de atualizações** e **Fontes** começam recolhidos e preservam as notas, créditos e links originais. A aba **Conquistas** reúne a lista de objetivos.
- **Janela estreita e dados opcionais.** Abaixo de 44 rem de largura útil, a platina vem primeiro, seguida pela galeria, pelo cartão **Sobre o jogo** e pelos dados técnicos. Jogos sem guia usam os dados do catálogo. Pacotes locais abertos diretamente usam os dados e o progresso já instalados.

Preserve o fundo escuro, o texto claro, o ciano de foco e as divisórias discretas. Use ícones para ampliar imagens, navegar, recolher e retomar. A arte e o título seguem a hierarquia observada no PS5. A organização do progresso e dos dados do jogo usa o GOG Galaxy como referência. [Componente e estilos](../src/visao-geral-da-ficha.tsx) · [PlayStation 5](https://blog.playstation.com/2020/10/15/first-look-playstation-5s-next-generation-user-experience/) · [GOG Galaxy](https://www.gog.com/galaxy)

### Conquistas na ficha

- **Composição.** Use a faixa panorâmica compacta e a navegação horizontal da ficha. Abaixo das abas, mostre o título, a edição e o painel de progresso em uma coluna. Informações técnicas e fontes ficam na **Visão geral**. [Componente compartilhado](../src/ficha-de-conquistas.tsx) · [Estilos](../src/ficha-de-conquistas.css)
- **Listas e progresso.** Abra em **Jogo base**. Se a edição tiver DLCs, ofereça cada expansão e **Todas as listas** no seletor. A barra conta os desbloqueios da lista escolhida, incluindo o troféu de platina quando ele pertence à lista. A busca, o filtro por situação e o modo sem spoilers refinam só os cartões. Mostre **Progresso indisponível** quando não houver dados para determinar os desbloqueios.
- **Cartões.** Alinhe o ícone oficial à esquerda, o nome e a condição ao centro e o estado à direita. Em janela estreita, passe o estado para baixo da descrição. Ícones de conquistas pendentes aparecem em tons de cinza. Use o troféu genérico quando faltar o arquivo oficial ou a imagem falhar.
- **Spoilers e atalhos.** **Sem spoilers** começa selecionado e agrupa as conquistas ocultas em uma linha com cadeado e quantidade. A busca não expõe esses nomes ou descrições. Um atalho direto abre o grupo correspondente e foca o cartão solicitado, com as demais conquistas ocultas protegidas.
- **Fichas com dados parciais.** O catálogo sem uma fonte cadastrada mostra o estado de lista indisponível. Pacotes locais usam seus objetivos e o progresso disponível no dispositivo. A Steam usa os desbloqueios da conta selecionada nos jogos integrados.

### Mapa interativo da ficha

Nas fichas com mapa, use o cabeçalho e as abas da ficha do jogo. Mostre **Mapa interativo** e o progresso da região acima do painel. A barra reúne **Região**, **Buscar local** e **Tela cheia**. **Filtros do mapa** e **Fontes e licença do mapa** começam recolhidos.

Deixe o terreno ocupar a largura do painel. O cartão do ponto abre à direita sobre o mapa e passa para baixo quando a largura útil fica abaixo de 38 rem. O mesmo layout atende o mapa de The Witcher 3 e os mapas publicados na ficha genérica. [Controles e créditos do mapa](sistema-de-mapas.md#layout-do-mapa-interativo-na-ficha)

### Progresso no guia

Coloque o painel entre o seletor de plataforma e o índice. Mostre a contagem da meta, a porcentagem em ciano e uma barra fina de largura total. Na **Steam** e no **Xbox**, use **Progresso rumo a 100%** e conte a lista completa da edição, incluindo as DLCs cobertas. No **PlayStation**, use **Progresso rumo à platina** e conte os troféus do jogo base exigidos para conquistá-la.

Quando houver detalhes, o resumo começa recolhido e abre por clique ou teclado. A expansão do painel mostra a divisão entre jogo base e DLCs, quando houver. No PlayStation, a barra secundária **Lista completa** inclui o troféu de platina e os troféus das expansões. Em janelas estreitas, coloque cada barra abaixo do nome e da contagem.

The Witcher 3, Cuphead, Silent Hill 2 Remake e a ficha genérica usam o mesmo painel. Se a barra principal já representa a lista completa e a edição tem apenas um grupo de conquistas, mostre apenas o resumo.

`EstruturaDoGuia` recebe os dados de progresso uma vez e monta tanto o painel superior quanto o rodapé **Meu progresso**. O rodapé mostra a plataforma selecionada e a contagem da lista completa. Quando a contagem está indisponível, mostre um travessão no lugar do número de desbloqueios. As instruções de configuração e leitura Steam ficam na ficha e na Integração Steam. [Estrutura compartilhada](../src/estrutura-do-guia.tsx)

### Antes de começar

Use [`PreparacaoDoGuia`](../src/estrutura-do-guia.tsx) nas fichas específicas e na ficha genérica. Abra com o aviso de spoilers e a faixa da meta. A faixa usa as conquistas disponíveis na edição selecionada para indicar o escopo de 100% na Steam e no Xbox, ou a platina do jogo base no PlayStation quando houver esse troféu.

Mostre **Decisões antes de jogar** e **Ordem recomendada** lado a lado quando o painel de leitura tiver espaço. Em janela estreita, empilhe os cartões nessa ordem. Use títulos maiores que os tópicos e uma divisória abaixo de cada título. Deixe visíveis a dificuldade, as decisões sobre salvamento e os perdíveis que afetam o início da campanha. Use etapas numeradas para a sequência de campanhas e expansões. **Detalhes do percurso** começa recolhido quando houver orientações complementares.

**Como acompanhar no app** começa recolhido, com o texto à esquerda e a seta de expansão à direita. O conteúdo contextualiza a leitura Steam, a etapa salva e o Checklist da edição. Separe cada seção complementar com uma linha horizontal. Use **Começar roteiro** como ação principal. Mostre **Retomar etapa salva** ao lado quando houver um capítulo registrado. [Estilos dos guias](../src/guia-do-piloto.css)

### Fontes e validação

Use [FontesDoGuia](../src/estrutura-do-guia.tsx) nos guias específicos e nos pacotes instaláveis. No topo, **Validação do guia** mostra em linhas separadas o que foi conferido nas fontes e o que foi verificado em jogo. Indique as pendências registradas. Quando faltar informação, mostre que a conferência está sem registro.

Em **Fontes consultadas**, deixe os grupos recolhidos. Use **Conquistas e troféus**, **Roteiro e colecionáveis** e **Edições e atualizações** conforme o conteúdo. As referências sem categoria ficam em **Outras referências**. Cada referência ocupa uma linha com título, origem e ícone de link externo. **Créditos de mídia** também começa recolhido e aparece quando houver atribuições cadastradas.

### Painel do Início

- Use como referência o [segundo print do painel](https://chatgpt.com/library?file_id=libfile_8ceacb999ee88191a709bc41788820f0&account_id=personal). O destaque mostra um jogo por vez, com setas circulares no canto superior direito e alternância automática quando os efeitos estão habilitados. As setas continuam disponíveis com movimento reduzido.
- Exiba as plataformas cobertas pelo guia no painel e em **Guias em destaque**. Para The Witcher 3 e Silent Hill 2, use **Steam · Xbox · PlayStation**. A ficha do catálogo pode ter nomes de plataformas mais detalhados.
- Mantenha o destaque com a arte, a descrição e a ação **Ver jogo**, inclusive quando os dados vierem do conteúdo incluído. A origem dos dados dispensa um aviso no painel.
- **Meu progresso** mostra platinas concluídas e em andamento. Nos guias publicados, o estado em andamento começa com **Iniciar platina** em qualquer plataforma. Cada jogo conta uma vez, mesmo com mais de uma plataforma ativa. Desistir em uma plataforma preserva as demais jornadas. A conclusão automática usa os desbloqueios da plataforma correspondente.
- **Continue de onde parou** no Início e em Guias de Platina prioriza a última atividade registrada. O atalho abre o roteiro na edição daquela atividade e no capítulo salvo. A barra da retomada e os cards em **Guias em destaque** medem os desbloqueios da edição. [Progresso e retomada](progresso-da-platina-e-retomada.md)

Em 6 de dezembro de 2026, o ensaio Windows confirmou as duas setas, a rotação automática e a transição de 0 para 1 ao iniciar e de 1 para 0 ao desistir. A etapa salva continuou disponível. O painel e os cartões exibiram as três plataformas em janela de 431 px.

## Roteiro e Checklist

A revisão de 17 de dezembro de 2026 corrige duas causas de leitura lenta durante o jogo. O título do capítulo podia ficar maior que o do Roteiro, e o limite de largura da prosa estreitava conteúdos que funcionam melhor em toda a área útil. No Checklist, a repetição do título dentro da categoria e a concentração de nome, localização e instrução numa linha dificultavam encontrar um item. Os guias publicados e os pacotes instaláveis usam a mesma linguagem visual, com navegação adequada à estrutura de cada formato. [Registro e pendências por guia](indice-dos-guias.md#reformulação-do-roteiro-e-do-checklist--17-de-dezembro-de-2026)

### Tipografia, superfícies e interação

- Use `system-ui`. No Roteiro, o título da seção varia de 32 a 42 px e o do capítulo de 28 a 36 px, com contraste de texto principal. O Checklist usa título de 30 a 36 px. Títulos de passos e itens ficam na faixa de 16–18 px, com localização e instruções de 14–16 px.
- Use a escala de 8, 12, 16, 24 e 32 px entre linhas, controles e blocos. Cabeçalhos, caixas com rótulo e ações de navegação usam áreas clicáveis de pelo menos 44 px. Em janela estreita, o índice vai acima da leitura, os controles podem quebrar linha e a prosa usa a largura disponível.
- Preserve fundo `#080d12`, painel `#111b24` e divisória `#293a48`. Use ciano `#89dcff` em links e seleção, `#9ee4ff` para foco e âmbar `#edc08c` para alertas no guia publicado. Prefira divisórias a painéis aninhados. O realce do grupo aberto vem da diferença de superfície e da seta.
- Os títulos são tipográficos. Use ícones funcionais em pesquisa, expansão, avisos, navegação e mídia. Guarde os ícones oficiais para os cartões de conquistas e os símbolos de plataformas para o respectivo seletor. Respeite a preferência por movimento reduzido ao aplicar transições de cor ou fundo.

O acesso rápido a atividades durante o jogo e a organização da consulta por busca foram as referências. A arte do próprio jogo e as mídias instrutivas dão identidade à ficha e ao roteiro. O refinamento segue os princípios de hierarquia, espaçamento e remoção de ornamentos descritos no Unslop, de Damir Sokolovsky. [PlayStation 5](https://blog.playstation.com/2020/10/15/first-look-playstation-5s-next-generation-user-experience/) · [GOG Galaxy](https://www.gog.com/galaxy) · [Unslop](https://heydamir.design/unslop)

### Roteiro

Use `NavegacaoDosCapitulos`, `CapituloDoRoteiro` e `ContinuarRoteiro` para montar a seção. O aviso geral vem antes do seletor, quando houver. A seleção abre o capítulo imediatamente e mantém o foco no seletor. Mostre o título e a localização sobre a própria superfície de leitura. Logo abaixo, agrupe **Salvar como etapa atual** e **Retomar etapa salva** na mesma linha quando houver espaço. O capítulo salvo exibe **Etapa salva** nessa área. A ação de salvar grava a etapa na edição em uso. Preserve as opções paralelas e os vínculos de retomada já publicados.

Quando o capítulo tiver orientação de uso do mapa, mostre-a antes do esquema do percurso e dos passos. Use um título curto, texto principal de 17 px e uma linha lateral para identificar a orientação junto ao capítulo.

Monte uma lista de `PassoDoGuia` dentro de `.passos-do-capitulo`. O passo começa recolhido com número, título, local e seta. Ao abrir, mostra primeiro o aviso, seguido das instruções numeradas, da imagem quando houver, da conferência, do vídeo e dos vínculos fornecidos. Limite a largura da prosa a aproximadamente 70 caracteres. Cabeçalhos, controles e mídias podem usar a largura útil do painel. O título da seção recebe o foco ao navegar pelo índice e o capítulo ou passo recebe o foco em um link direto. [Componentes](../src/estrutura-do-guia.tsx) · [Estilos dos guias](../src/guia-do-piloto.css)

Use o espaçamento de The Witcher 3 entre o aviso, as ações numeradas, a conferência e as mídias. Ao fim do capítulo, reúna os cartões de conquista com arte oficial em **Conquistas deste capítulo** ou **Troféus deste capítulo**, recolhido por padrão, com contador e seta de abertura. Use `GrupoRecolhivelDoCapitulo`, também adotado pelos grupos de locais no mapa. Dê a `CapituloDoRoteiro` a chave do capítulo para que seus passos e grupos iniciem recolhidos ao trocar de capítulo. Os cartões individuais mostrados dentro dos passos continuam junto das instruções. [Estrutura compartilhada](../src/estrutura-do-guia.tsx)

Use **Colecionáveis deste capítulo** como grupo recolhido por padrão, com contagem visível. Ao abrir, mostre primeiro os itens ilustrados e reúna os itens em texto logo abaixo, nas categorias originais. Ausência ou falha de imagem leva o item para a apresentação em texto. Separe as categorias vizinhas por uma linha vertical e empilhe as categorias com uma linha horizontal em janela estreita. Mantenha as colunas de itens ilustrados com a mesma largura, mesmo quando os nomes quebram linha.

`ColecionaveisDoCapitulo` recebe a função opcional `imagem` para exibir o próprio item sem recorte. Nome e miniatura abrem a mesma entrada do Checklist. Use `subgruposEmTexto` quando uma categoria já tiver subdivisões editoriais, como os níveis das receitas do Lobo em Kaer Morhen. As subdivisões são de apresentação e usam os itens da lista original.

O fecho do capítulo reúne grupos recolhidos de colecionáveis, objetivos e locais, quando houver. O acesso geral ao **Checklist** fica no índice do guia. Os vínculos para itens específicos ficam nos passos, objetivos ou colecionáveis relacionados. Reúna as referências gerais nos grupos recolhidos de [Fontes e validação](#fontes-e-validação).

No Witcher, [imagens-das-cartas-de-gwent.json](../conteudo/imagens-das-cartas-de-gwent.json) relaciona os nomes anteriores das cartas aos arquivos remotos da fonte, mantendo os IDs atuais de cada cópia. A associação cobre 254 entradas, incluindo Isca; Carpeado permanece em texto por não ter imagem nessa fonte. Receitas, diagramas e outros itens sem referência visual também permanecem em texto. A permissão de imagem no Tauri limita-se a `https://gwentcards.github.io/pictures/`. [Fontes e créditos](conteudo-de-terceiros.md#imagens-das-cartas-nos-colecionáveis).

Os vínculos de conquistas, checklists e posições no mapa dentro dos passos e seções recolhíveis seguem esse mesmo estilo de link azul. As regras compartilhadas ficam em [guia-do-piloto.css](../src/guia-do-piloto.css), para `.vinculos-guia-publicado`, `.locais-do-item-no-mapa`, `.locais-do-guia-no-mapa`, `.colecionaveis-do-capitulo` e os links diretos de `.corpo-do-passo`/`.acoes-do-passo`. O cartão do mapa também usa esse padrão em seus links de retorno ao guia e ao checklist; não recriar a regra de botão preenchido para `a:first-child` em `mapa-integrado.css`. Textos longos podem quebrar linha. Cartões de conquistas com ícone oficial e controles que gravam progresso mantêm sua apresentação própria.

### Checklist

- Use `ChecklistDoGuia` na consulta geral e `ListasDeVerificacao` para listas incluídas numa etapa de pacote instalável. Acima da busca, mostre **Progresso do checklist** com a barra e o total de itens concluídos da edição. Cada grupo começa recolhido e tem título em destaque, contagem e seta. A barra curta do grupo cede espaço ao título e à contagem em janela estreita. O progresso geral e o dos grupos contam os itens automáticos e consideram toda a lista, inclusive durante a busca. [Componentes](../src/checklist-do-guia.tsx) · [Estilos](../src/checklist-do-guia.css)
- **Buscar item ou local** consulta os termos sem distinção de acento no texto principal, nos títulos das listas e nos capítulos ou locais associados. **Só pendentes** usa o estado gravado. Os filtros abrem os grupos com resultados, mostram a contagem de correspondências em separado e recuperam a abertura anterior ao limpar os filtros.
- Alinhe as caixas à esquerda, com divisórias entre as linhas e o nome do item em destaque. Use ` · ` entre nome e complemento, ou entre nome, local e instrução quando o texto distinguir os três. Textos em uma frase permanecem inteiros. Itens concluídos mantêm as orientações legíveis e têm o nome riscado. Mantenha instruções específicas junto à lista que elas afetam e avisos de perdíveis antes das decisões. A indicação de perdível por item depende de informação editorial explícita.
- Preserve os IDs de capítulo, lista e item, inclusive os alvos antigos. Um link direto revela e foca o alvo, abre os grupos necessários e limpa os filtros que impedem sua abertura. Se **Só pendentes** ocultar uma linha que acaba de ser gravada enquanto está focada, leve o foco à próxima caixa visível ou ao filtro.
- Quando existir relação conferida com o mapa, use `renderizarComplementoDoItem` de `ChecklistDoGuia`. O link fica fora do rótulo da caixa e navega sem marcar o item. A opção permite mostrar vários pontos quando existirem. Passos também oferecem retorno aos pontos relacionados. Mapa, checklist e conquistas usam os respectivos estados de acompanhamento. [Exemplo em Velen e Novigrad](mapa-de-velen-e-novigrad.md)

A apresentação e o filtro são derivados em memória dos dados carregados. Os formatos de pacotes, os recursos disponíveis offline, as rotas, os vínculos de mapa e as chaves de progresso permanecem válidos para os guias anteriores. A marcação local continua separada por jogo e edição, e a leitura Steam usa o AppID e a conta ativa. O percentual da platina vem das conquistas ou troféus. O Modo Platina mantém os controles previstos para os pacotes instaláveis. [Regras de progresso](progresso-da-platina-e-retomada.md) · [Distribuição dos guias](publicar-guias-no-github-pages.md)

### Vínculos com o mapa

O cabeçalho **Ver locais deste passo no mapa** e os grupos equivalentes nos checklists têm aparência de botão expansível: fundo azul escuro, borda visível, quantidade em destaque e seta à direita, para baixo quando fechado e para cima quando aberto. O cabeçalho fica sem ícone de mapa. `GrupoRecolhivelDoCapitulo` usa `details`/`summary` nativos com a classe comum `.grupo-recolhivel-do-capitulo` e a classe específica `.locais-do-guia-no-mapa`, foco visível, altura mínima de 44 px e título que pode quebrar linha. O cabeçalho abre a lista; cada local tem o mesmo ícone usado no mapa ao lado de seu link azul, substituindo o marcador de lista. Use o grupo também para um único local e em Pomar Branco. As regras compartilhadas ao fim de `guia-do-piloto.css` evitam que o grupo herde a seta e o fundo dos capítulos externos.

A readaptação de 15 de dezembro também usa esse grupo em **Locais deste capítulo no mapa**, após os passos, e em **Locais relacionados a este objetivo no mapa**, dentro do objetivo expandido. Os pontos são derivados das relações existentes, com deduplicação por ID nos objetivos. Os links individuais do checklist apresentam o nome do local. O campo opcional `mapa` dos capítulos orienta o uso regional e **Antes de começar** explica o fluxo da aba **Mapa interativo**. A candidata v0.12.0 compilou esta apresentação sem executar testes; a conferência visual e de navegação pelo usuário continua pendente. [Registro da readaptação](indice-dos-guias.md#readaptação-de-the-witcher-3-ao-mapa-atual--15-de-dezembro-de-2026) · [Build da candidata](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

O componente [IconeDoLocalNoMapa](../src/icone-do-local-no-mapa.tsx) é compartilhado pela busca do mapa e pelas listas de locais do guia. A função `iconeDoPontoDoWitcher`, em [cartografia-do-witcher.ts](../src/cartografia-do-witcher.ts), consulta os mesmos ícones por ID nas cinco regiões; não recriar o mapeamento de tipos no guia. As imagens continuam remotas, com `?` em caso de ausência/falha e texto do local sempre disponível. `marcadoresDoPassoDoWitcher` reúne os pontos de Pomar Branco usando as relações já existentes de camada/título e preserva as referências dos passos de preparação e conferência.

Em Hearts of Stone, o mesmo componente apresenta os oito acampamentos com um link por item e as cartas de Shani/Olgierd ao fim do capítulo. O passo de Gwent foi acrescentado após os quatro passos anteriores de `hos-final`, mantendo seus alvos. Nenhum novo controle de spoilers ou plataforma foi introduzido no mapa; os controles existentes do guia permanecem. [Relações, fontes e pendências](mapa-de-hearts-of-stone.md). Capas e apresentação compacta não mudaram nesta etapa, entregue sem testes ou compilação.

## Player dos passos

Use `VideoDoPasso`, de [estrutura-do-guia.tsx](../src/estrutura-do-guia.tsx), em todos os guias. Ao expandir o passo, o player nativo do YouTube já aparece com sua apresentação e seus controles, sem o botão intermediário **Reproduzir a partir de** ou **Fechar player**. A reprodução começa somente quando o jogador aciona o próprio YouTube; preserve o início e o fim do trecho quando fornecidos.

O cartão mantém a identidade do aplicativo: fundo e borda do roteiro, cantos arredondados, identificação YouTube em ciano, título, canal e indicação **A partir de m:ss** no cabeçalho. Resumos e avisos de spoilers aparecem antes do player. O vídeo ocupa a largura do cartão, com proporção preferencial 16:9 e altura mínima de 200 px. O cabeçalho permite quebra de linha em janelas estreitas. O rodapé mantém **Abrir trecho no YouTube** sempre disponível, apontando para o mesmo instante inicial.

`PassoDoGuia` monta o vídeo ao abrir e o desmonta ao recolher o passo, encerrando a reprodução. Preserve o domínio `youtube-nocookie.com`, o título acessível do iframe, a política de referência e os recursos de tela cheia e picture-in-picture. A identificação do aplicativo no WebView2 continua em [player_do_guia.rs](../src-tauri/src/player_do_guia.rs).

Esta apresentação foi adotada em 15 de dezembro de 2026 para The Witcher 3, Silent Hill 2 Remake e Cuphead. Não foram executados testes, compilação ou ensaio no aplicativo nesta alteração; a conferência visual e de reprodução permanece pendente.

## Referência de profundidade editorial

Leia [o capítulo de Pomar Branco](../conteudo/guia-the-witcher-3.json) procurando por `pomar-branco`. Ele divide a tarefa em chegar e salvar, comprar de Elsa, vencer Aldert e confirmar a carta de Zoltan. Cada passo explica onde começa, quem é o personagem, o que a pessoa deve fazer e o que ela verá ao concluir. Use a mesma granularidade para cada jogo. Veja [os critérios de escrita, pesquisa, imagens e vídeos](padrao-dos-guias.md).

| Conteúdo | Critério de revisão |
| --- | --- |
| Preparação | Uma pessoa consegue identificar as campanhas necessárias, a dificuldade, o ponto de partida e os saves que deve guardar. |
| Capítulo | A ordem reflete o que a pessoa pode fazer naquela área. Prepare decisões de finais e perdíveis no capítulo em que a oportunidade aparece. |
| Passo | O jogador consegue identificar o NPC, objeto, localização ou opção de menu. As instruções mostram o caminho com ações numeradas e permitem conferir a recompensa no jogo. |
| Mídia | Mostre a imagem no passo em que ela ajuda e permita ampliá-la. Incorpore o player no passo e confirme o início do trecho que demonstra a ação. |
| Objetivo | Mostre o ícone e o nome no cartão e apresente as instruções no painel recolhido. Vincule ao passo do roteiro e ao checklist correspondentes quando existirem. |

## Conferência antes de concluir

- Abra o cartão do catálogo, a ficha e o guia pelo fluxo normal do aplicativo. Compare o cabeçalho, a ordem das abas, a leitura dos cartões e o espaçamento lado a lado com The Witcher 3.
- Valide o índice, o seletor, um passo fechado e aberto, o foco no teclado e a navegação em janela estreita, por exemplo com 430 px de largura.
- Valide pelo menos um perdível, uma recompensa, um link de checklist, a imagem ampliada e um vídeo no trecho indicado. Em todas as plataformas cobertas, confira títulos, requisitos, totais e progresso separado.
- Confirme que o painel conta uma platina por jogo e exclui os pacotes de demonstração. Teste iniciar e desistir com uma etapa e um checklist salvos. Teste um desbloqueio Steam na aba Conquistas e confira a mesma mudança no Jogo base e no cartão do roteiro.
- Registre as diferenças em relação à referência que o jogo exige, os resultados e as pendências na sua entrada do [índice dos guias](indice-dos-guias.md). Guarde capturas comparáveis das telas quando revisar a interface.
