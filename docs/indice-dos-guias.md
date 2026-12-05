# Índice dos guias

Localize o conteúdo de cada jogo, as edições cobertas e os pontos que ainda precisam de validação. Para criar ou revisar um guia, consulte o [padrão editorial](padrao-dos-guias.md).

| Jogo | Plataformas | Situação |
| --- | --- | --- |
| [The Witcher 3: Wild Hunt](#the-witcher-3-wild-hunt) | Steam, Xbox e PlayStation | Disponível na v0.11.0. Validação em uma campanha completa pendente. |
| [Silent Hill 2 Remake](#silent-hill-2-remake) | Steam, Xbox e PlayStation | Primeira revisão incluída na v0.11.0 local. Validação no jogo pendente. |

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

## Silent Hill 2 Remake

Abra **Guias de Platina → Silent Hill 2 Remake → Guia de Platina**. O cartão mostra **3/10**, **20–30 h** e **perdíveis**. O tempo estimado é para a platina ou 100% do jogo base. No Xbox, o catálogo de referência indica **20–25 h**. [Estimativa PS5, PowerPyx](https://www.powerpyx.com/silent-hill-2-remake-trophy-guide-roadmap/) · [Lista e estimativa Xbox, TrueAchievements](https://www.trueachievements.com/game/Silent-Hill-2/achievements)

| Plataforma | Edições cobertas | Meta |
| --- | --- | --- |
| Steam | Windows, Standard e Deluxe, AppID `2124490` | 43 conquistas. [Ficha Steam](https://store.steampowered.com/app/2124490/) · [Catálogo em português](https://www.exophase.com/game/silent-hill-2-steam/achievements/pt-BR/) |
| Xbox | Series X\|S e Xbox Play Anywhere no Windows, Standard e Deluxe | 43 conquistas, 1.000 G. [Ficha Xbox](https://www.xbox.com/pt-br/games/store/SILENT-HILL-2/9PNVDQKPJRQV) · [Catálogo de conquistas](https://www.exophase.com/game/silent-hill-2-xbox/achievements/) |
| PlayStation | PS5, Standard e Deluxe | 43 troféus do jogo base e a platina. [Ficha PlayStation](https://www.playstation.com/pt-br/games/silent-hill-2/) · [Catálogo em português](https://www.exophase.com/game/silent-hill-2-psn/trophies/pt-BR/) |

O roteiro usa combate e enigmas no Leve. A primeira campanha concentra os 68 memorandos, as 26 fotos e os 26 vislumbres. O Novo Jogo+ concentra os desafios e os finais adicionais. A platina exige seis finais, e o roteiro também cobre os dois opcionais. A Carta Críptica de Novo Jogo+ substitui o memorando de Achados e Perdidos para quem decidir refazer a coleta nessa modalidade. [Coletáveis por área, PowerPyx](https://www.powerpyx.com/silent-hill-2-remake-collectible-guide-100-walkthrough/) · [Enigmas por dificuldade, Silent Hill Memories](https://www.silenthillmemories.net/sh2_remake/puzzle_solutions_en.htm) · [Condições dos oito finais, Silent Hill Memories](https://www.silenthillmemories.net/sh2_remake/endings_en.htm)

### Arquivos e referências

| Área | Onde encontrar |
| --- | --- |
| Roteiro e checklists | [Capítulos, avisos, instruções e itens](../conteudo/roteiro-silent-hill-2.json) |
| Catálogos e edições | [Objetivos do jogo base](../conteudo/conquistas-silent-hill-2.json) e [montagem das listas por plataforma](../src/guia-do-silent-hill.ts) |
| Ficha, galeria e mídias do roteiro | [Interface da ficha e fontes por etapa](../src/ficha-do-silent-hill.tsx) · [Créditos das mídias](conteudo-de-terceiros.md#silent-hill-2-remake) |
| Testes | [Totais, vínculos e isolamento das chaves de progresso](../testes/guia-do-silent-hill.test.mjs) |

### Alcance da revisão

- Em 5 de dezembro de 2026, os totais e as condições foram comparados com os catálogos das três plataformas. O roteiro se apoia em demonstrações gravadas em PS5/PC e no catálogo do lançamento Xbox de 21 de novembro de 2025. Os títulos em português foram conferidos nos catálogos Steam e PS5. A ficha Xbox usa títulos em português como referência e inclui o nome em inglês da lista consultada.
- As marcações da aba Steam são manuais e compartilham o progresso do guia Steam. O rastreamento automático deste AppID permanece pendente.
- As capturas e os vídeos selecionados são externos. Os trechos em vídeo têm marcações de tempo por área. Capturas próprias do rádio no primeiro encontro, do vislumbre no telhado e do ponto das nove marcas vermelhas melhorariam a leitura offline.
- Falta percorrer a rota do início ao fim no jogo, com atenção às transições do hospital, aos finais que dependem de pontuação e aos desbloqueios na edição Xbox. O histórico da ficha reúne notas oficiais verificadas e o lançamento Xbox. A numeração de patches posteriores e as versões específicas do Xbox aguardam notas públicas confirmadas.
