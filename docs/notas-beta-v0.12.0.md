# Casa da Platina v0.12.0 — candidata beta para Windows

Estas notas resumem as mudanças locais desde a release publicada **v0.11.0**. A candidata v0.12.0 e seu instalador foram preparados no repositório; esta versão ainda não foi publicada no GitHub.

## Novos guias e jornadas

- **Cuphead** passa a ter guia para o jogo base e **The Delicious Last Course**.
- **Silent Hill 2 Remake** ganha ficha, conquistas, roteiro e checklists para as edições cobertas.
- O roteiro de **The Witcher 3** foi ampliado e relacionado aos pontos do mapa, incluindo os capítulos, objetivos e checklists das expansões.
- Cuphead e Silent Hill 2 entram no catálogo e nas coleções editoriais da Casa da Platina. Os três jogos usam a estrutura compartilhada de guias, fichas e cartões de conquista.
- **Iniciar platina** e **Desistir da platina** estão disponíveis conforme as plataformas cobertas por cada ficha. O painel acompanha essas jornadas, independentemente da etapa ou dos itens marcados no checklist.
- Os desbloqueios Steam disponíveis localmente aparecem na ficha, no jogo base e no roteiro. Conquistas, checklists, jornadas e contas permanecem separadas no progresso local.

## Mapas de The Witcher 3

A ficha do Witcher agora concentra a aba **Mapa interativo**. O conteúdo inclui Pomar Branco, Velen e Novigrad com Hearts of Stone, Skellige, Kaer Morhen e Toussaint. Busca, filtros, grupos de locais, tela cheia e vínculos do guia ajudam a encontrar e acompanhar pontos. O desenho dos marcadores foi otimizado para atualizar os itens alterados e limitar ícones à área visível. Os contadores separam jogo base e expansão; o mapa mantém progresso local por perfil. O progresso do guia continua separado por jogo, plataforma e edição.

O terreno e os ícones são consultados remotamente. As fontes e licenças dos dados comunitários e dos recursos de terceiros estão registradas em [Conteúdo de terceiros](conteudo-de-terceiros.md) e nos documentos de cada mapa.

## Roteiros e interface

- Capturas do roteiro podem ser ampliadas, e passos podem incorporar vídeos do YouTube a partir do trecho relevante.
- Conquistas de capítulo aparecem em grupos recolhidos nos três guias. Links relacionados levam à conquista, ao checklist ou ao ponto do mapa correspondente.
- Itens de Gwent do Witcher podem mostrar a imagem da carta e continuam acessíveis pelo checklist.
- O componente compartilhado preserva navegação por teclado, alvos individuais dos links e o progresso salvo por plataforma.

## Instalar ou atualizar

**A release v0.12.0 Beta ainda aguarda publicação.** O setup local de 15 de dezembro foi gerado antes da configuração do canal público. Para a release, o novo empacotamento prepara o instalador NSIS para Windows x64 com o canal embutido, sua assinatura e o `latest.json`. Quem já usa uma versão anterior deve instalar esse novo setup uma vez. A partir dele, as próximas versões poderão chegar por **Configurações → Atualizações**. [Canal de atualização e distribuição](atualizacoes-do-aplicativo.md)

## Validação e limitações conhecidas

- The Witcher 3 e Cuphead seguem em validação de gameplay pelo autor, estimada em aproximadamente 50% em 15 de dezembro de 2026.
- A revisão recente da interface compartilhada aguarda conferência no aplicativo; a campanha completa de Silent Hill 2 também está pendente. Consulte o [índice dos guias](indice-dos-guias.md) para o estado por jogo.
- O catálogo IGDB e os recursos online da Steam dependem de configuração de produção. A geração dos arquivos assinados e a validação do canal público de atualizações estão pendentes. Mapas e imagens remotas precisam de conexão.
- O build do instalador não executou testes nem substitui a conferência visual e em gameplay pendente.

O histórico técnico e os resultados anteriores estão em [Verificações de versão](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).
