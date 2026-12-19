# Padrão editorial dos guias

Escreva para quem está abrindo o jogo pela primeira vez. A pessoa deve conseguir seguir o roteiro usando o aplicativo para descobrir a próxima ação, localizar quem ou o que procurar e confirmar o resultado. Use este padrão ao criar um guia ou planejar uma revisão. A adoção do padrão, por si só, não altera os guias já publicados.

Use The Witcher 3 como referência do produto. O [padrão de interface](interface-dos-guias.md) lista os componentes a reutilizar e os pontos a comparar na ficha, nas conquistas e no roteiro.

## Entrega de um jogo novo

Complete o catálogo, a ficha e o guia. Antes de editar, abra as imagens de exemplo no [padrão de interface](interface-dos-guias.md) e compare Jogo base e um passo aberto em The Witcher 3.

| Área | O que preencher |
| --- | --- |
| **Cartão na seção Guias de Platina do aplicativo** | Título, arte, plataformas cobertas, dificuldade na escala de 1 a 10, intervalo de tempo estimado e indicação de perdíveis. Informe se a estimativa é para a platina do jogo base ou para 100% com expansões. Registre as fontes e confira que os valores funcionam nos filtros do catálogo. |
| **Catálogo de Jogos e Início** | Inclua o jogo em Todos os jogos, na busca e na coleção editorial adequada, como Remakes, Jogos novos ou Recém-atualizados. O painel inicial e Guias em destaque usam uma seleção editorial. |
| **Página do jogo** | Use a [Visão geral compartilhada](interface-dos-guias.md#visão-geral-da-ficha). Mostre no cabeçalho todas as plataformas cobertas pelo guia. Em **Informações do jogo**, informe plataformas, gênero, modo, desenvolvedora, idioma e edição. Preencha **Sobre o jogo**, a galeria, **Sobre a platina** e o **Histórico de atualizações**. Cadastre os requisitos de sistema de PC quando houver dados oficiais. Use a [aba Conquistas compartilhada](interface-dos-guias.md#conquistas-na-ficha) para a condição e o ícone oficial de cada objetivo do jogo base e das expansões. |
| **Guia de Platina na página do jogo** | Prepare **Antes de começar**, o roteiro, as listas de conquistas e troféus, os checklists e as referências visuais e em vídeo deste padrão. |

O padrão de cobertura é **Steam, Xbox e PlayStation**. Liste as edições cobertas em cada plataforma. Use Steam para PC no cabeçalho e no cartão. Ao preencher **Sobre a platina**, diferencie a platina do PlayStation do 100% com expansões e da conclusão de Steam e Xbox. Em **Conquistas Steam**, use a lista da edição coberta e os recursos existentes de acompanhamento. No histórico, mostre as atualizações da edição correspondente, com data e link para as notas.

Use capturas representativas do próprio jogo na galeria da ficha e mídias instrutivas nos passos do roteiro. Confirme o idioma por edição e diferencie interface, legendas e voz quando a disponibilidade variar. Quando um campo ou uma seção depender de dados ainda indisponíveis, indique o que falta e registre a pendência na entrada do [índice dos guias](indice-dos-guias.md).

## Início e persistência da platina

Todo jogo deve oferecer **Iniciar platina** em todas as plataformas e edições cobertas pelo guia, usando o componente compartilhado `AcaoDaPlatina`. A ausência de rastreamento de conquistas não impede iniciar uma jornada local. Preserve o progresso separado por jogo, plataforma e edição; na Steam, preserve também a separação por conta. Iniciar não apaga marcações existentes. Desistir mantém etapas e checklists salvos. O painel conta o jogo uma única vez enquanto houver alguma plataforma ativa.

## Estrutura

- **Antes de começar.** Abra com o aviso de spoilers e a meta da edição. Mostre em **Decisões antes de jogar** a dificuldade, os saves e as escolhas que afetam o começo. Liste em **Ordem recomendada** a sequência de campanhas, expansões e atividades. Use **Como acompanhar no app** para explicar a jornada da edição, a retomada e o checklist. [Layout compartilhado](interface-dos-guias.md#antes-de-começar)
- **Resumo de progresso.** Mostre a meta da edição no topo do guia. Na Steam e no Xbox, calcule o 100% sobre o jogo base e as expansões que integram a lista. No PlayStation, calcule a meta da platina sobre os troféus exigidos do jogo base. Quando houver detalhes, mostre as contagens de cada grupo e a lista completa de troféus PlayStation ao expandir. [Padrão do painel](interface-dos-guias.md#progresso-no-guia)
- **Roteiro.** Organize os capítulos pela ordem em que o jogador deve avançar. Quando houver mais de uma rota, indique qual está sendo seguida e em que ponto a outra se torna necessária. Deixe os passos recolhidos com título e local visíveis.
- **Fim do capítulo.** Reúna as conquistas previstas em um grupo recolhido por padrão, com título e quantidade visíveis. Ao expandir, mostre os cartões com ícone oficial, nome e condição de desbloqueio. Quando houver coleta, reúna os itens no grupo **Colecionáveis deste capítulo**, também recolhido por padrão, e faça o nome de cada item abrir a entrada correspondente no checklist. Mostre a imagem do próprio colecionável quando houver uma referência confiável, como a face de uma carta de Gwent. Itens sem imagem ou com falha no carregamento ficam em listas de texto por categoria, abaixo dos ilustrados.
- **Jogo base e expansões.** Use os nomes da plataforma e da edição selecionadas e os cartões e ícones oficiais da aba **Conquistas**. Cada cartão abre a seção **Como conseguir**, recolhida por padrão. Reaproveite os passos específicos do roteiro, com local, avisos antes da ação, instruções numeradas e a forma de conferir. Quando o conteúdo só vincular a conquista ao capítulo, apresente a ação necessária e o acesso ao roteiro. Os desbloqueios Steam surgem na ficha e no guia a partir do mesmo acompanhamento. As conquistas ficam sem controles de marcação no guia. Diferencie troféu de platina, 100% da lista e progresso do roteiro.
- **Checklist.** Reúna as listas por atividade, usando nomes de itens, locais e instruções que possam ser reconhecidos durante o jogo. Associe cada lista ao capítulo relevante quando houver relação editorial. Quando a tarefa exigir cópias de um item, informe a quantidade e permita marcar cada cópia conforme o caso. Identifique um item como perdível quando houver informação sobre ele. O percentual de platina usa exclusivamente os desbloqueios da lista de conquistas ou troféus. [Padrão do Checklist](interface-dos-guias.md#checklist) · [Progresso e retomada](progresso-da-platina-e-retomada.md)

## Como escrever cada passo

1. **Onde começar.** Informe missão, região, ponto de referência, NPC ou caminho no menu. Apresente personagens pela função e pelo local onde a pessoa vai encontrá-los.
2. **Antes de avançar.** Posicione o aviso de perdível antes da ação que pode fechar o acesso. Diga quando salvar, em qual momento carregar esse save e o que ainda dá para recuperar. Se a recuperação variar por edição ou patch, indique em quais foi confirmada.
3. **O que fazer.** Dê instruções numeradas, com uma ação por item sempre que possível. Nomeie a opção de diálogo, o item, o alvo ou o caminho no jogo com precisão suficiente para um iniciante.
4. **Como conferir.** Diga o que aparece no jogo ou na plataforma para confirmar o resultado. Vincule a conquista, o troféu ou o checklist correspondente.

## Imagens e vídeos

**Todo guia novo deve incluir imagens e vídeos selecionados para os passos em que eles ajudam.** Planeje as duas coisas durante a pesquisa. Cada passo precisa ter instruções em texto, e as mídias ficam junto do passo relevante.

| Recurso | Quando usar | Como apresentar |
| --- | --- | --- |
| **Imagem** | Para reconhecer um NPC, entrada, item, opção de menu, alvo ou posição no mapa. | Prefira captura do jogo da edição coberta. Mostre o ponto de referência no enquadramento e indique o detalhe importante com uma legenda ou marcação. Escreva texto alternativo que descreva a informação necessária para seguir o passo. Identifique diagramas como esquemas. |
| **Vídeo** | Para demonstrar movimento, timing, um salto, a ordem de uma sequência ou uma luta difícil de explicar com imagens estáticas. | Mostre o player nativo do YouTube assim que o passo for aberto, dentro do cartão do aplicativo, com título, canal e início no instante relevante. A reprodução começa pelo controle do próprio YouTube, sem reprodução automática nem botão intermediário do aplicativo. Se o trecho revelar acontecimentos posteriores, avise antes do player. Mantenha o link para a fonte sempre disponível como alternativa quando a reprodução incorporada estiver indisponível. |

Em cada capítulo, pergunte onde um iniciante precisaria ver a tela para reconhecer o que procura ou entender como agir. Um mesmo recurso pode ser reaproveitado em passos, plataformas ou edições quando a cena e as instruções coincidirem. Se faltar uma mídia que faz diferença em um passo, registre a pendência com o nome do capítulo e o que precisa ser mostrado.

Para cada colecionável, indique o ponto exato. Nomeie a área e o cômodo ou a rua, indique o caminho a partir de uma entrada ou ponto de referência e identifique o objeto que distingue o local. Se houver vários corpos no mesmo corredor, explique qual deles procurar e de que lado está o item.

Na galeria da ficha de cada guia novo, cadastre **sete capturas distintas do jogo** com descrição e crédito da fonte. Escolha cenas que mostrem ambientes e atividades diferentes da edição coberta. Carregue a versão em alta resolução, de preferência a partir de 1.920 × 1.080, e confira os detalhes ao ampliar.

Se só houver quatro a seis capturas adequadas e com origem confirmada, publique com as disponíveis e registre o motivo em `ficha.justificativaDasCapturas` e na entrada do jogo no [índice dos guias](indice-dos-guias.md). **Quatro é o mínimo para publicação.** Capas, logotipos e imagens repetidas ficam fora da contagem. [Campos da galeria e publicação](publicar-guias-no-github-pages.md#adicionar-um-jogo-pela-ficha-genérica)

Registre a fonte do ícone de cada conquista e de troféus exclusivos da plataforma.

Guarde a fonte, autoria, edição e condições de uso de cada mídia. Use o link original para vídeos de terceiros. Antes de incluir uma imagem de terceiros no pacote, confirme as condições de redistribuição e mantenha os créditos. Quando a permissão de inclusão estiver incerta, use um link para a fonte, procure um recurso autorizado ou registre a pendência. Consulte [Conteúdo de terceiros](conteudo-de-terceiros.md).

## Pesquisa e revisão

1. **Leia os rascunhos do autor e o conteúdo existente.** Registre quais plataformas, edições e expansões estão cobertas. Se faltar um rascunho necessário para uma plataforma, avance nas partes independentes e indique qual material está faltando.
2. **Confirme os requisitos.** Compare os nomes, objetivos e totais com os catálogos da plataforma. Confira os perdíveis, pontos de não retorno e diferenças de versão nas notas oficiais ou em demonstrações da edição relevante. Anote fonte, versão e data da consulta, especialmente quando fontes divergem.
3. **Revise como iniciante.** Leia na ordem e verifique se cada passo responde onde ir, o que fazer e como conferir. Confira a posição dos avisos, as legendas, os links e o tempo de início dos vídeos.
4. **Teste no aplicativo.** Confira o cartão no catálogo e seus filtros, os dados e as seções da ficha e a abertura do guia. Confira os links do roteiro, a leitura e a navegação por teclado em janela estreita. Se houver seleção de plataforma, verifique que as marcações ficam separadas e reaparecem ao reabrir o app. Preserve identificadores usados por progresso já salvo.
5. **Registre o alcance da validação.** Diferencie o que foi conferido em fontes, demonstrado em vídeo, testado no aplicativo e jogado pessoalmente. Uma campanha completa pelo autor é opcional. Quando um detalhe importante continuar incerto, indique a etapa e a edição afetadas.

## Registro por jogo

Guarde no repositório o nome do jogo, as edições cobertas, os caminhos do conteúdo, as principais fontes, os recursos de imagem e vídeo e as pendências de validação. Ao retomar um guia, use o conteúdo atual e esse registro como ponto de partida. Registre os resultados de builds e testes em [Verificações de versão](verificacoes-de-versao.md).
