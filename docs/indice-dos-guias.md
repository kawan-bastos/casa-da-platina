# Índice dos guias

Localize o conteúdo de cada jogo, as edições cobertas e os pontos que ainda precisam de validação. Para criar ou revisar um guia, consulte o [padrão editorial](padrao-dos-guias.md).

| Jogo | Plataformas | Situação |
| --- | --- | --- |
| [The Witcher 3: Wild Hunt](#the-witcher-3-wild-hunt) | Steam, Xbox e PlayStation | Disponível na v0.11.0. Validação em uma campanha completa pendente. |

## The Witcher 3: Wild Hunt

O guia inclui o jogo base, Hearts of Stone e Blood and Wine. No app, abra **The Witcher 3: Wild Hunt → Guia de Platina** e use o seletor de plataforma.

O cartão do catálogo mostra **6/10**, **150–200 h para 100% com expansões** e **perdíveis**. A dificuldade é uma referência editorial baseada na campanha exigida para a platina. O tempo usa o intervalo mais frequente informado para obter as 78 conquistas no Xbox Complete Edition / Remastered, como referência para a rota completa. [Estimativa de dificuldade, PlayStationTrophies](https://www.playstationtrophies.org/game/the-witcher-3-wild-hunt/guide/) · [Tempos informados pelos jogadores, TrueAchievements](https://www.trueachievements.com/game/The-Witcher-3-Wild-Hunt-Complete-Edition/completiontime)

| Plataforma | Edições cobertas | Meta |
| --- | --- | --- |
| Steam | PC, Remastered | 78 conquistas. |
| Xbox | Xbox One Complete Edition / GOTY e Remastered no Xbox Series X/S da mesma edição | 78 conquistas e 2.000 G. |
| PlayStation | PS4 Complete Edition / GOTY e PS5 nativo, incluindo a Remastered | 52 troféus do jogo base desbloqueiam a platina. Com a platina e as expansões, são 79 troféus para 100%. |

### Arquivos

| Área | Onde encontrar |
| --- | --- |
| Roteiro | [Texto dos capítulos e referências](../src/capitulos-do-witcher.ts) e [etapas, objetivos e checklists](../conteudo/roteiro-the-witcher-3.json). |
| Plataformas | [Seleção das edições e montagem do guia](../src/guia-do-witcher.ts) e [metadados de Xbox e PlayStation](../conteudo/plataformas-the-witcher-3.json). |
| Steam | [Catálogo de conquistas](../conteudo/conquistas-the-witcher-3.json) e [referências dos ícones](../conteudo/icones-das-conquistas-do-witcher.json). |
| Gwent | [Coleção de cartas](../conteudo/cartas-de-gwent.json) e [pacote original com o checklist de Zoltan](../conteudo/the-witcher-3-remastered.json). |
| Interface e mídia | [Tela do guia](../src/guia-do-piloto.tsx) e [esquemas ilustrados](../public/guias/). |
| Fontes e testes | [Verificações da v0.11.0](verificacoes-de-versao.md#verificação-da-v0110), com os catálogos de cada edição, as fontes do roteiro e os resultados dos ensaios no app. |

### O que falta validar

- **Campanha completa.** Percorrer o roteiro do jogo base às duas expansões usando apenas o guia e registrar etapas em que a localização, a ordem das ações ou a confirmação do desbloqueio ainda gerem dúvidas.
- **Gwent nas edições cobertas.** Conferir no jogo a disponibilidade das cartas e das cópias por edição, principalmente as alternativas de recuperação e a carta bônus Roach. A coleção atual foi comparada com catálogos de referência.
- **Imagens e vídeos.** A versão atual oferece esquemas, capturas ampliáveis em passos selecionados e referências externas. Em Pomar Branco, as imagens de Elsa, Aldert e da carta de Zoltan carregam no próprio passo quando há conexão, com esquemas locais em caso de falha. Conferir na campanha os demais pontos que ainda precisam de captura ou vídeo. [Fontes das capturas](conteudo-de-terceiros.md#capturas-nos-passos-do-roteiro-de-the-witcher-3)
