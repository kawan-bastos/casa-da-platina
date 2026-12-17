# Padrão de interface para guias

The Witcher 3 é a referência do aplicativo. Abra o jogo pelo catálogo **Guias de Platina** e passe por **Visão geral**, **Conquistas** e **Guia de Platina** antes de implementar um jogo novo. Compare as telas com a referência na mesma largura. Cada jogo fornece seus dados, textos e mídias. Os componentes compartilhados definem a apresentação.

### Referência visual

Para a quarta aba do Witcher, consultar [Sistema de mapas: referência para continuidade](sistema-de-mapas.md), que consolida a composição atual, o histórico de correções e as orientações do usuário. O cabeçalho compacto de **Guia de Platina** e **Mapa interativo** agora reutiliza a capa vertical pelo `TopoDaFichaDoGuia`, além da arte panorâmica de fundo. As capturas abaixo precedem essa inclusão de capa e a retirada do acesso lateral aos mapas; não restaurar esses elementos antigos ao compará-las. As orientações atuais deixam os testes a cargo do usuário.

![Aba Visão geral completa de The Witcher 3, do cabeçalho ao histórico de atualizações, com a galeria de três capturas, as informações do jogo, Sobre o jogo, Sobre a platina e a prévia de conquistas Steam.](capturas/referencia-witcher-visao-geral.png)

![The Witcher 3 com seletor de plataforma ao lado do título, índice Neste guia e aviso amarelo de spoilers em Antes de começar.](capturas/referencia-witcher-antes-de-comecar.png)

![Aba Conquistas de The Witcher 3 com busca, filtros e cartões com ícone, título e condição de desbloqueio.](capturas/referencia-witcher-conquistas.png)

As capturas foram feitas em 1.270 px com dados simulados de progresso e conquistas.

Abra também as referências capturadas no executável Windows. O [Jogo base com os objetivos recolhidos](capturas/referencia-witcher-jogo-base.png) mostra a busca e o controle de spoilers. O [passo expandido da preparação](capturas/referencia-witcher-passo-expandido.png) mostra a ordem do aviso, das ações, da conferência e do cartão de conquista. Compare a hierarquia e o espaçamento usando os componentes compartilhados.

## O que reutilizar

| Área | Referência no código | O que comparar com The Witcher 3 |
| --- | --- | --- |
| Cartão em **Guias de Platina** | [Cartão do catálogo](../src/guias.tsx) | Arte e plataformas, dificuldade, tempo com escopo explícito, perdíveis, fonte e ação para abrir o jogo. Verifique o jogo com os filtros aplicados. |
| Ficha do jogo | [Abas e topo compacto](../src/estrutura-da-ficha.tsx), [destaque](../src/destaque-do-jogo.tsx) e [ficha de referência](../src/ficha-do-piloto.tsx) | Ordem das abas, faixa de plataformas e painel **Informações do jogo**. Use uma faixa de arte do jogo recortada atrás do nome no topo compacto do guia. Na Visão geral, mantenha **Sobre o jogo**, capturas em alta resolução, **Sobre a platina** e **Histórico de atualizações**. |
| Conquistas na ficha | [Lista e cartão de conquista](../src/conquistas-steam.tsx) | Cartões com ícone oficial, nome e condição de desbloqueio, mais busca, situação e controle de spoilers. Use o acompanhamento compartilhado e os estados do contador Steam. Reserve o ícone genérico para casos em que a imagem esteja indisponível. |
| Guia de Platina | [Estrutura, seletor, resumo do progresso, índice, seções, avisos e passos compartilhados](../src/estrutura-do-guia.tsx). [Uso no Witcher 3](../src/guia-do-piloto.tsx) | Título e seletor de plataforma com símbolos, resumo de progresso fechado inicialmente, índice **Neste guia**, painel principal, aviso amarelo e etapas numeradas que abrem ao clicar. O resumo mostra a porcentagem do jogo base; ao expandir, separa a lista completa em jogo base e expansões. A entrada padrão é **Antes de começar**. **Roteiro**, **Jogo base**, expansões aplicáveis e **Checklist** ocupam posições próprias no índice. |
| Jogo base e expansões | [ObjetivosDoGuia](../src/estrutura-do-guia.tsx) | Contagem, busca no grupo e seletor de spoilers. Exiba linhas recolhidas, com o nome e a seta. Ao expandir, mostre condição e vínculos. Risque o nome ao receber o desbloqueio da Steam. Mantenha os controles de marcação no checklist. |
| Início e Catálogo de Jogos | [Destaques](../src/inicio.tsx) e [coleções editoriais](../src/catalogo-incluido.ts) | Garanta a entrada do jogo na busca e na coleção apropriada. Inclua a arte no painel e em **Guias em destaque** quando estiver selecionado para o Início. Um remake incluído em Remakes fica fora de Descobrir, a menos que haja uma decisão editorial explícita. |

Use o componente compartilhado **AcaoDaPlatina** de [Iniciar platina](../src/rastreamento-steam.tsx) em todos os jogos e em todas as plataformas e edições cobertas. O botão acompanha a plataforma selecionada, inclusive na ficha. Iniciar registra a jornada local mesmo sem integração de conquistas; apenas Steam ativa a leitura automática. Xbox e PlayStation não exigem Steam instalada nem conta Steam. O estado de início fica no banco local, separado por jogo e plataforma/edição, e é recuperado ao reabrir. **Desistir da platina** encerra somente a jornada selecionada e preserva etapas e checklists. Ficha, cartões do roteiro e Jogo base leem os mesmos desbloqueios, separados por AppID e conta. O progresso de checklist continua separado por plataforma e edição. Evite instruções duplicadas de sincronização, botões avulsos de consulta e caixas de marcação de conquistas na ficha.

A aba **Conquistas** da ficha genérica usa a mesma busca e os mesmos controles do Witcher 3. **Todas**, **Alcançadas** e **Pendentes** filtram pelo progresso da edição. **Sem spoilers** reúne a caixa e o rótulo no mesmo controle. Revelar uma conquista oculta mantém seu ícone em tons de cinza enquanto ela estiver pendente. Quando o progresso confirma o desbloqueio, a ficha e os cartões do roteiro exibem o ícone original. [Controles e ícones das conquistas](../src/conquistas-steam.tsx)

O seletor de plataforma e edição fica na aba **Guia de Platina**. As demais abas usam a edição selecionada no guia. A ficha genérica, Cuphead e Silent Hill 2 Remake apresentam **Retomar roteiro** no cabeçalho de **Visão geral** e **Conquistas** quando a platina da edição está ativa ou existe uma etapa salva. O atalho abre o capítulo salvo ou o primeiro capítulo do roteiro. Em The Witcher 3, o atalho aparece quando existe uma etapa salva, que pode levar ao checklist da carta de Zoltan. [Componente do botão](../src/botao-de-retomada.tsx)

### Progresso no guia

Coloque o painel entre o seletor de plataforma e o índice. Na abertura, mostre título, contagem do jogo base, porcentagem em ciano e uma barra fina de largura total. Todo o resumo abre os detalhes por clique ou teclado. A seta indica o estado do painel e o foco segue o contorno dos outros controles do guia.

Ao expandir, dê destaque à contagem principal e mostre **Lista completa** com porcentagem própria. Alinhe os nomes, as barras e as contagens do jogo base e de cada expansão. Em janelas estreitas, coloque cada barra abaixo do nome e da contagem. No PlayStation, o resumo usa os troféus necessários para ganhar a platina. O detalhamento da lista inclui a própria platina no jogo base.

The Witcher 3, Cuphead e Silent Hill 2 Remake usam o mesmo painel. Os grupos vêm da lista selecionada. Quando o guia cobre só o jogo base, como em Silent Hill 2, a versão expandida apresenta a lista completa em uma única barra.

### Painel do Início

- Use como referência o [segundo print do painel](https://chatgpt.com/library?file_id=libfile_8ceacb999ee88191a709bc41788820f0&account_id=personal). O destaque mostra um jogo por vez, com setas circulares no canto superior direito e alternância automática quando os efeitos estão habilitados. As setas continuam disponíveis com movimento reduzido.
- Exiba as plataformas cobertas pelo guia no painel e em **Guias em destaque**. Para The Witcher 3 e Silent Hill 2, use **Steam · Xbox · PlayStation**. A ficha do catálogo pode ter nomes de plataformas mais detalhados.
- Mantenha o destaque com a arte, a descrição e a ação **Ver jogo**, inclusive quando os dados vierem do conteúdo incluído. A origem dos dados dispensa um aviso no painel.
- **Meu progresso** mostra platinas concluídas e em andamento. Nos guias publicados, o estado em andamento começa com **Iniciar platina** em qualquer plataforma. Cada jogo conta uma vez, mesmo com mais de uma plataforma ativa. Desistir em uma plataforma preserva as demais jornadas. A conclusão automática usa os desbloqueios da plataforma correspondente.
- **Continue de onde parou** no Início e em Guias de Platina prioriza a última atividade registrada. O atalho abre o roteiro na edição daquela atividade e no capítulo salvo. A barra da retomada e os cards em **Guias em destaque** medem os desbloqueios da edição. [Progresso e retomada](progresso-da-platina-e-retomada.md)

Em 6 de dezembro de 2026, o ensaio Windows confirmou as duas setas, a rotação automática e a transição de 0 para 1 ao iniciar e de 1 para 0 ao desistir. A etapa salva continuou disponível. O painel e os cartões exibiram as três plataformas em janela de 431 px.

O seletor recebe somente as plataformas e edições cobertas. Inclua no roteiro os nomes reais de capítulos e atividades do novo jogo. Por exemplo, uma área que exige Novo Jogo+ entra no ponto em que a segunda campanha começa. Guarde a preferência e o progresso por plataforma e edição.

No roteiro, monte uma lista de `PassoDoGuia` dentro de `.passos-do-capitulo`. O componente deixa o passo recolhido com título e local visíveis. Ao abrir, mostra o aviso antes do conteúdo, a mídia, as instruções numeradas, a confirmação e os vínculos fornecidos pelo jogo. O título da seção recebe o foco ao navegar pelo índice. Preserve o botão para retomar a etapa salva e os links diretos para capítulos e objetivos.

Use o espaçamento de The Witcher 3 entre o aviso, as ações numeradas, a conferência e as mídias. Ao fim do capítulo, reúna os cartões de conquista com arte oficial em **Conquistas deste capítulo** ou **Troféus deste capítulo**, recolhido por padrão, com contador e seta de abertura. Use `GrupoRecolhivelDoCapitulo`, de [estrutura-do-guia.tsx](../src/estrutura-do-guia.tsx), também adotado pelos grupos de locais no mapa. Dê ao grupo de conquistas a chave do capítulo para iniciar fechado ao trocar de capítulo. Os cartões individuais mostrados dentro dos passos continuam junto das instruções.

Agrupe os itens em **Colecionáveis deste capítulo**. `ColecionaveisDoCapitulo` recebe uma função opcional `imagem`, que associa cada item a uma imagem do próprio colecionável. Listas com imagens usam uma grade responsiva com miniatura sem recorte e nome; nome e imagem levam à mesma entrada do checklist. Itens sem imagem mantêm o texto com marcador. Se uma imagem falhar, remova a miniatura e volte ao texto, sem caixa vazia ou ícone genérico. Quando todas falharem, a lista inteira volta à apresentação textual. Imagens carregam sob demanda. Os links continuam azuis, sem preenchimento ou borda de botão, com sublinhado no hover/foco e contorno ao navegar pelo teclado.

No Witcher, [imagens-das-cartas-de-gwent.json](../conteudo/imagens-das-cartas-de-gwent.json) relaciona os nomes anteriores das cartas aos arquivos remotos da fonte, mantendo os IDs atuais de cada cópia. A associação cobre 254 entradas, incluindo Isca; Carpeado permanece em texto por não ter imagem nessa fonte. Receitas, diagramas e outros itens sem referência visual também permanecem em texto. A permissão de imagem no Tauri limita-se a `https://gwentcards.github.io/pictures/`. [Fontes e créditos](conteudo-de-terceiros.md#imagens-das-cartas-nos-colecionáveis).

Os vínculos de conquistas, checklists e posições no mapa dentro dos passos e seções recolhíveis seguem esse mesmo estilo de link azul. As regras compartilhadas ficam em [guia-do-piloto.css](../src/guia-do-piloto.css), para `.vinculos-guia-publicado`, `.locais-do-item-no-mapa`, `.locais-do-guia-no-mapa`, `.colecionaveis-do-capitulo` e os links diretos de `.corpo-do-passo`/`.acoes-do-passo`. O cartão do mapa também usa esse padrão em seus links de retorno ao guia e ao checklist; não recriar a regra de botão preenchido para `a:first-child` em `mapa-integrado.css`. Textos longos podem quebrar linha. Cartões de conquistas com ícone oficial e controles que gravam progresso mantêm sua apresentação própria.

Quando existir relação conferida com o mapa, o item de checklist pode receber um complemento pela opção compartilhada `renderizarComplementoDoItem` de `ListasDeVerificacao`. O link fica **fora do rótulo do checkbox** e navega sem marcar o item; vários pontos podem ser reunidos em um grupo recolhido. Passos também oferecem retorno aos pontos relacionados. Não sincronizar conclusões entre mapa, checklist e conquistas. A adoção em Velen e Novigrad e os novos passos de contratos/Gwent estão documentados em [Velen e Novigrad](mapa-de-velen-e-novigrad.md); não foram ensaiados na janela, conforme a orientação atual do usuário.

O cabeçalho **Ver locais deste passo no mapa** e os grupos equivalentes nos checklists têm aparência de botão expansível: fundo azul escuro, borda visível, quantidade em destaque e seta à direita, para baixo quando fechado e para cima quando aberto. O cabeçalho fica sem ícone de mapa. `GrupoRecolhivelDoCapitulo` usa `details`/`summary` nativos com a classe comum `.grupo-recolhivel-do-capitulo` e a classe específica `.locais-do-guia-no-mapa`, foco visível, altura mínima de 44 px e título que pode quebrar linha. O cabeçalho abre a lista; cada local tem o mesmo ícone usado no mapa ao lado de seu link azul, substituindo o marcador de lista. Use o grupo também para um único local e em Pomar Branco. As regras compartilhadas ao fim de `guia-do-piloto.css` evitam que o grupo herde a seta e o fundo dos capítulos externos.

A readaptação de 15 de dezembro também usa esse grupo em **Locais deste capítulo no mapa**, após os passos, e em **Locais relacionados a este objetivo no mapa**, dentro do objetivo expandido. Os pontos são derivados das relações existentes, com deduplicação por ID nos objetivos. Os links individuais do checklist apresentam o nome do local. O campo opcional `mapa` dos capítulos orienta o uso regional, e Antes de começar explica o fluxo e oferece acesso à quarta aba. A candidata v0.12.0 compilou esta apresentação sem executar testes; a conferência visual e de navegação pelo usuário continua pendente. [Registro da readaptação](indice-dos-guias.md#readaptação-de-the-witcher-3-ao-mapa-atual--15-de-dezembro-de-2026) · [Build da candidata](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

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
| Objetivo | Mostre o cartão com ícone, nome e condição de desbloqueio e vincule ao passo e ao checklist correspondentes quando existirem. |

## Conferência antes de concluir

- Abra o cartão do catálogo, a ficha e o guia pelo fluxo normal do aplicativo. Compare o cabeçalho, a ordem das abas, a leitura dos cartões e o espaçamento lado a lado com The Witcher 3.
- Valide o índice, o seletor, um passo fechado e aberto, o foco no teclado e a navegação em janela estreita, por exemplo com 430 px de largura.
- Valide pelo menos um perdível, uma recompensa, um link de checklist, a imagem ampliada e um vídeo no trecho indicado. Em todas as plataformas cobertas, confira títulos, requisitos, totais e progresso separado.
- Confirme que o painel conta uma platina por jogo e exclui os pacotes de demonstração. Teste iniciar e desistir com uma etapa e um checklist salvos. Teste um desbloqueio Steam na aba Conquistas e confira a mesma mudança no Jogo base e no cartão do roteiro.
- Registre as diferenças em relação à referência que o jogo exige, os resultados e as pendências na sua entrada do [índice dos guias](indice-dos-guias.md). Guarde capturas comparáveis das telas quando revisar a interface.
