# Progresso da platina e retomada dos guias

## Percentual e conclusão

O percentual em **Guias em destaque**, em **Continue de onde parou** e no guia usa conquistas ou troféus. A conta divide a quantidade desbloqueada pelo total da lista exibida e arredonda para baixo. Um jogo pode chegar a 100% com o checklist em branco. O checklist continua disponível para acompanhar coletas e tarefas, e as marcações podem atualizar a data de atividade do roteiro.

No Início e em Guias de Platina, a leitura considera a lista da edição da jornada. Dentro do guia, o resumo da Steam e do Xbox mostra a meta de 100% da lista, incluindo as expansões. No PlayStation, o resumo conta os troféus do jogo base exigidos para a platina e a lista completa aparece nos detalhes. O detalhamento mostra o progresso por grupo quando existe DLC. Em edições com acompanhamento Steam, a barra do Início e da retomada fica disponível após a primeira leitura confirmada da conta em uso.

## Continue de onde parou

Início e Guias de Platina consultam a mesma lista de retomadas. Podem aparecer jornadas em andamento e guias com capítulo ou itens de checklist salvos. A lista prioriza a atividade mais recente entre mudanças locais de progresso e desbloqueios Steam. Se o cache da Steam registrar um novo desbloqueio sem horário após uma leitura confirmada, o app registra a hora em que o detectou. Abrir a tela, mudar o modo de spoilers ou reler os mesmos dados mantém a data anterior.

O botão **Retomar guia** abre o roteiro na edição da atividade e usa o capítulo salvo dessa edição quando disponível. No Início, as setas continuam disponíveis para alternar entre jogos. O contador de platinas em andamento usa as jornadas iniciadas e conta o jogo uma vez com qualquer edição ativa. Um roteiro com avanço salvo pode continuar disponível para retomada depois de **Desistir da platina**.

As gravações locais preservam a data por chave de progresso. Os horários de desbloqueio Steam são lidos por AppID e conta. A migração para o esquema 4 preserva o progresso existente e deixa sem data os registros locais anteriores. Quando faltam datas para desempatar, a lista prioriza guias com capítulo salvo e usa a ordem do catálogo para os demais empates. As cópias de segurança novas guardam as datas locais. Cópias antigas podem ser restauradas com o histórico local sem data.

## Meu perfil

O Perfil usa a mesma leitura de jornadas e mostra cada edição registrada dentro da linha do jogo. A ficha, a edição e o capítulo salvo são destinos oferecidos na própria lista. [Layout e contagem no Perfil](meu-perfil.md)

## Steam na ficha genérica

A edição declara o AppID e os vínculos entre as conquistas do guia e as chaves oficiais da Steam. **Iniciar platina** cadastra o AppID no leitor local e a jornada volta a ser acompanhada ao reabrir o aplicativo. A leitura usa os arquivos locais do cliente e mantém os desbloqueios confirmados por AppID e conta. Edições com o mesmo AppID leem os mesmos desbloqueios Steam e calculam o total com a lista de cada edição.

O primeiro percentual aparece depois da leitura confirmada da conta e da conferência das chaves com o esquema local. Se o cliente ainda não gravou os dados do jogo, a ficha pede para abri-lo pela Steam. A Visão geral, a aba Conquistas, o Guia de Platina, Meu progresso e as retomadas consultam os mesmos desbloqueios. Capítulos e checklists usam os IDs de progresso de cada edição. **Desistir da platina** encerra a leitura para aquele AppID e conserva o avanço local. [Cadastro de guias novos](publicar-guias-no-github-pages.md#cadastrar-o-rastreamento-local-da-steam)

## A Short Hike

O pacote de A Short Hike declara o AppID `1055540` e os 12 vínculos na edição `steam-pc`. Guias antigos em cache aproveitam esses vínculos quando a lista corresponde à edição incluída. As jornadas que já acompanhavam o mesmo AppID usam os registros existentes. A migração do esquema 4 continua cobrindo jornadas locais iniciadas antes da primeira integração de A Short Hike. [Vínculos de A Short Hike](../conteudo/guia-a-short-hike.json)

## Validação pendente

A alteração foi revisada no código. A conferência no aplicativo deve cobrir a retomada de A Short Hike com uma jornada existente e com um pacote antigo em cache, um guia com outro AppID, a troca de conta, a atualização depois de um desbloqueio e a permanência da etapa e do checklist ao desistir. A publicação do pacote 1.0.6 de A Short Hike fica pendente.
