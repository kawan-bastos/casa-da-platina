# Padrão de interface para guias

The Witcher 3 é a referência do aplicativo. Abra o jogo pelo catálogo **Guias de Platina** e passe por **Visão geral**, **Conquistas** e **Guia de Platina** antes de implementar um jogo novo. Compare as telas com a referência na mesma largura. Cada jogo fornece seus dados, textos e mídias. Os componentes compartilhados definem a apresentação.

### Referência visual

![Aba Visão geral completa de The Witcher 3, do cabeçalho ao histórico de atualizações, com a galeria de três capturas, as informações do jogo, Sobre o jogo, Sobre a platina e a prévia de conquistas Steam.](capturas/referencia-witcher-visao-geral.png)

![The Witcher 3 com seletor de plataforma ao lado do título, índice Neste guia e aviso amarelo de spoilers em Antes de começar.](capturas/referencia-witcher-antes-de-comecar.png)

![Aba Conquistas de The Witcher 3 com busca, filtros e cartões com ícone, título e condição de desbloqueio.](capturas/referencia-witcher-conquistas.png)

As capturas foram feitas em 1.270 px com dados simulados de progresso e conquistas.

## O que reutilizar

| Área | Referência no código | O que comparar com The Witcher 3 |
| --- | --- | --- |
| Cartão em **Guias de Platina** | [Cartão do catálogo](../src/guias.tsx) | Arte e plataformas, dificuldade, tempo com escopo explícito, perdíveis, fonte e ação para abrir o jogo. Verifique o jogo com os filtros aplicados. |
| Ficha do jogo | [Abas compartilhadas](../src/estrutura-da-ficha.tsx), [destaque](../src/destaque-do-jogo.tsx) e [ficha de referência](../src/ficha-do-piloto.tsx) | Ordem das abas, faixa de plataformas e painel **Informações do jogo**. Na Visão geral, mantenha os blocos **Sobre o jogo**, capturas, **Sobre a platina** e **Histórico de atualizações**. |
| Conquistas na ficha | [Lista e cartão de conquista](../src/conquistas-steam.tsx) | Cartões com ícone, nome e condição de desbloqueio, mais busca, situação e controle de spoilers quando disponíveis. Diferencie marcações manuais dos desbloqueios lidos da Steam. O cartão pode receber um ícone genérico quando a edição não fornecer arte. |
| Guia de Platina | [Estrutura, seletor, índice, seções, avisos e passos compartilhados](../src/estrutura-do-guia.tsx). [Uso no Witcher 3](../src/guia-do-piloto.tsx) | Título e seletor de plataforma com símbolos, índice **Neste guia**, painel principal, aviso amarelo e etapas numeradas que abrem ao clicar. A entrada padrão é **Antes de começar**. **Roteiro**, **Jogo base**, expansões aplicáveis e **Checklist** ocupam posições próprias no índice. |

O seletor recebe somente as plataformas e edições cobertas. Inclua no roteiro os nomes reais de capítulos e atividades do novo jogo. Por exemplo, uma área que exige Novo Jogo+ entra no ponto em que a segunda campanha começa. Guarde a preferência e o progresso por plataforma e edição.

No roteiro, monte uma lista de `PassoDoGuia` dentro de `.passos-do-capitulo`. O componente deixa o passo recolhido com título e local visíveis. Ao abrir, mostra o aviso antes do conteúdo, a mídia, as instruções numeradas, a confirmação e os vínculos fornecidos pelo jogo. O título da seção recebe o foco ao navegar pelo índice. Preserve o botão para retomar a etapa salva e os links diretos para capítulos e objetivos.

## Referência de profundidade editorial

Leia [o capítulo de Pomar Branco](../src/capitulos-do-witcher.ts) procurando por `pomar-branco`. Ele divide a tarefa em chegar e salvar, comprar de Elsa, vencer Aldert e confirmar a carta de Zoltan. Cada passo explica onde começa, quem é o personagem, o que a pessoa deve fazer e o que ela verá ao concluir. Use a mesma granularidade para cada jogo. Veja [os critérios de escrita, pesquisa, imagens e vídeos](padrao-dos-guias.md).

| Conteúdo | Critério de revisão |
| --- | --- |
| Preparação | Uma pessoa consegue identificar as campanhas necessárias, a dificuldade, o ponto de partida e os saves que deve guardar. |
| Capítulo | A ordem reflete o que a pessoa pode fazer naquela área. Prepare decisões de finais e perdíveis no capítulo em que a oportunidade aparece. |
| Passo | O jogador consegue identificar o NPC, objeto, localização ou opção de menu. As instruções mostram o caminho com ações numeradas e permitem conferir a recompensa no jogo. |
| Mídia | Mostre a imagem no passo em que ela ajuda e permita ampliá-la. Use um link com o trecho exato do vídeo quando o movimento ou a sequência fizer diferença. |
| Objetivo | Mostre o cartão com ícone, nome e condição de desbloqueio e vincule ao passo e ao checklist correspondentes quando existirem. |

## Conferência antes de concluir

- Abra o cartão do catálogo, a ficha e o guia pelo fluxo normal do aplicativo. Compare o cabeçalho, a ordem das abas, a leitura dos cartões e o espaçamento lado a lado com The Witcher 3.
- Valide o índice, o seletor, um passo fechado e aberto, o foco no teclado e a navegação em janela estreita, por exemplo com 430 px de largura.
- Valide pelo menos um perdível, uma recompensa, um link de checklist, a imagem ampliada e um vídeo no trecho indicado. Em todas as plataformas cobertas, confira títulos, requisitos, totais e progresso separado.
- Registre as diferenças em relação à referência que o jogo exige, os resultados e as pendências na sua entrada do [índice dos guias](indice-dos-guias.md). Guarde capturas comparáveis das telas quando revisar a interface.
