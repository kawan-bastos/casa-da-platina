# Progresso da platina e retomada dos guias

## Percentual e conclusão

O percentual em **Guias em destaque**, em **Continue de onde parou** e no guia usa conquistas ou troféus. A conta divide a quantidade desbloqueada pelo total da lista exibida e arredonda para baixo. Um jogo pode chegar a 100% com o checklist em branco. O checklist continua disponível para acompanhar coletas e tarefas, e as marcações podem atualizar a data de atividade do roteiro.

No Início e em Guias de Platina, a leitura considera a lista da edição da jornada. Dentro do guia, o resumo da Steam e do Xbox mostra a meta de 100% da lista, incluindo as expansões. No PlayStation, o resumo conta os troféus do jogo base exigidos para a platina e a lista completa aparece nos detalhes. O detalhamento mostra o progresso por grupo quando existe DLC. Em edições com acompanhamento Steam, a barra do Início e da retomada fica disponível após a primeira leitura confirmada da conta em uso.

## Continue de onde parou

Início e Guias de Platina consultam a mesma lista de retomadas. Podem aparecer jornadas em andamento e guias com capítulo ou itens de checklist salvos. A lista prioriza a atividade mais recente entre mudanças locais de progresso e desbloqueios Steam. Se o cache da Steam registrar um novo desbloqueio sem horário após uma leitura confirmada, o app registra a hora em que o detectou. Abrir a tela, mudar o modo de spoilers ou reler os mesmos dados mantém a data anterior.

O botão **Retomar guia** abre o roteiro na edição da atividade e usa o capítulo salvo dessa edição quando disponível. No Início, as setas continuam disponíveis para alternar entre jogos. O contador de platinas em andamento usa as jornadas iniciadas e conta o jogo uma vez com qualquer edição ativa. Um roteiro com avanço salvo pode continuar disponível para retomada depois de **Desistir da platina**.

As gravações locais preservam a data por chave de progresso. Os horários de desbloqueio Steam são lidos por AppID e conta. A migração para o esquema 4 preserva o progresso existente e deixa sem data os registros locais anteriores. Quando faltam datas para desempatar, a lista prioriza guias com capítulo salvo e usa a ordem do catálogo para os demais empates. As cópias de segurança novas guardam as datas locais. Cópias antigas podem ser restauradas com o histórico local sem data.

## A Short Hike

O AppID `1055540` usa o leitor local da Steam. Os 12 identificadores de conquistas são associados aos cartões da edição Steam na ficha e no guia. Na migração, uma jornada local já iniciada em `steam-pc` passa para o acompanhamento Steam. Ao começar uma nova jornada nessa edição, **Iniciar platina** ativa a leitura. As edições Xbox e PlayStation continuam usando as jornadas locais por edição. [Chaves do catálogo Steam](https://steampeaks.com/app/1055540/a-short-hike/update-history)

## Validação pendente

A alteração foi revisada no código, sem execução de testes, compilação, abertura do aplicativo ou publicação. Fica pendente conferir no aplicativo a migração de uma jornada Steam existente, a atualização do percentual após um desbloqueio, a retomada nas duas páginas após alternar entre A Short Hike e Silent Hill 2 Remake e o retorno à edição e ao capítulo salvos após reabrir o app.
