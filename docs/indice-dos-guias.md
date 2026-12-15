# Índice dos guias

Localize o conteúdo de cada jogo, as edições cobertas e os pontos que ainda precisam de validação. Para criar ou revisar um guia, consulte o [padrão editorial](padrao-dos-guias.md).

| Jogo | Plataformas | Situação |
| --- | --- | --- |
| [The Witcher 3: Wild Hunt](#the-witcher-3-wild-hunt) | Steam, Xbox e PlayStation | Disponível na v0.11.0. Validação em uma campanha completa pendente. |
| [Silent Hill 2 Remake](#silent-hill-2-remake) | Steam, Xbox e PlayStation | Guia revisado no app. Campanha completa no jogo pendente. |
| [Cuphead](#cuphead) | Steam, Xbox e PlayStation | Guia incluído: jogo base e The Delicious Last Course. Campanha completa de validação pendente. |

## Cuphead

Escopo: Steam (Windows/macOS, AppID `268910`), Xbox One / Series por retrocompatibilidade e PS4 / PS5 por retrocompatibilidade. Jogo base: 28 conquistas; PlayStation acrescenta a platina (29 troféus). The Delicious Last Course acrescenta 14 objetivos: 42 na Steam/Xbox e 43 no PlayStation. A expansão é necessária para 100% das listas atuais, mas não para a platina. Nintendo Switch fica fora do acompanhamento de conquistas deste guia.

Rota editorial: tutorial e compras iniciais → Ilhas I, II e III no Regular → cassino e dois desfechos → notas A e desafios especiais → todos os chefes base no Expert e uma nota S → Ilha IV, torneio, segredo e desafios do DLC. As fases podem ser repetidas; não há perdível definitivo. Salvamento automático, sem recomendar saves manuais inexistentes.

Fontes de pesquisa consultadas em 6 de dezembro de 2026:

- [Loja e idiomas Steam](https://store.steampowered.com/app/268910/?l=brazilian) e [catálogo oficial Steam](https://steamcommunity.com/achievements/268910).
- [Listas completas Steam](https://www.exophase.com/game/cuphead-steam/achievements/), [PlayStation](https://www.playstationtrophies.org/game/cuphead/trophies/) e [Xbox](https://www.trueachievements.com/game/Cuphead/achievements).
- [Roteiro base e DLC](https://www.playstationtrophies.org/game/cuphead/guide/), [guia de fases](https://www.neoseeker.com/cuphead/walkthrough), [moedas e segredos](https://steamcommunity.com/sharedfiles/filedetails/?id=1171764485).
- [40 moedas, Maka91Productions](https://www.youtube.com/watch?v=yA8z7XIq1ew) e [40 moedas com índice temporal, Philderan Series](https://www.youtube.com/watch?v=TQ42y7pYB9Y). Os passos também usam demonstrações de Jun Guides, registradas no arquivo de mídias.

Arquivos: [15 capítulos](../src/capitulos-do-cuphead.ts), [listas e metadados](../src/guia-do-cuphead.ts), [ficha](../src/ficha-do-cuphead.tsx), [interface compartilhada do roteiro](../src/interface-do-guia-cuphead.tsx), [vídeos por passo](../src/midias-do-cuphead.ts) e [testes](../testes/guia-do-cuphead.test.mjs). Há 56 moedas individuais, listas separadas de notas A, vitórias Expert, pacifismo, Cálice e relíquia.

Conferido: totais 42/42/43, vínculos e IDs separados por plataforma; ícones Steam oficiais por referência ao Exophase e ícone da platina PS4; pontos de coleta confrontados com as páginas de cada Run & Gun do Neoseeker. No PlayStation, o objetivo do Gauntlet usa o título Endure, mantendo seu identificador interno. O cartão apareceu no executável Windows, com dificuldade 9/10, faixa editorial 25–50 h base e sem perdíveis. O filtro Sem perdíveis manteve Cuphead e retirou os outros dois guias. O Início exibiu as três plataformas e alternou os destaques.

Pendências: percorrer a campanha no jogo; ensaiar desbloqueios reais em cada plataforma e a persistência de todas as opções na interface; conferir reprodução dos vídeos com rede disponível e a resolução efetiva das três capturas externas. A rede do ensaio nativo não carregou as artes externas. O guia, os checklists e três esquemas ficam incluídos offline; as artes oficiais são referências remotas, sem redistribuição de arquivos de terceiros. Os títulos oficiais consultados estão em inglês e as condições são explicadas em português.

## The Witcher 3: Wild Hunt

**Skellige no mapa (15 de dezembro de 2026).** Terceira região preparada com **717 posições** da continuação comunitária de msinger, revisão fixa `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`, sobre o terreno correspondente plano/XYZ com y negativo, limites 256 × 256 e JPG nativos 2–6. Há nove Locais de Poder, cinco ninhos, 55 placas, 35 adversários de Gwent, 25 pontos de diagramas, contratos, missões, serviços, portos, barcos e tesouros. O contador é Jogo base: N de 717; HoS permanece exclusivo do continente. A seleção exclui 32 entradas e separa 160 rótulos por ID en/br de 20 editoriais. Busca, ícones, vínculos nos dois sentidos e progresso único por perfil reutilizam os componentes existentes. A otimização permanece sem alterações no motor ou CSS. [Fontes, montagem, direitos e manutenção](mapa-de-skellige.md). **Sem testes, TypeScript, compilação ou abertura do aplicativo.** O debug anterior contém a otimização de Velen, aprovada pelo usuário depois da compilação solicitada sem testes; não contém Skellige. Pendem conferência visual, teclado, links, persistência e disponibilidade no jogo. Capas, IDs anteriores e separação entre mapa/checklist/conquistas foram preservados. As entradas abaixo são históricas.

**Botões do mapa e Todos em alternância (14 de dezembro de 2026).** Ocultar concluídos e Mostrar Hearts of Stone agora são botões nativos com estado ativo ciano, `aria-pressed` e foco visível. Todos desmarca todas as categorias da região quando todas estão ativas, e ativa todas a partir de nenhuma ou de uma seleção parcial; preserva os filtros de opções e o estado das categorias exclusivas de outras regiões. Contadores 599/101, terreno, capas, vínculos e marcações permanecem. [Regras atuais](sistema-de-mapas.md). Sem testes ou compilação desta revisão; o debug anterior inclui os contadores separados e os checkboxes, compilado a pedido, sem testes.

**Contadores separados e filtro de Hearts of Stone (14 de dezembro de 2026).** A aba mostra Jogo base: N de 599 e Hearts of Stone: M de 101 em Velen e Novigrad, sem somar a expansão ao acompanhamento dos pontos base. Pomar Branco conserva somente Jogo base: N de 58. Mostrar Hearts of Stone começa marcado, atua no terreno/busca/cartão e mantém salvas as conclusões ao ocultar pontos. Os totais não mudam com filtros; links do guia para HoS voltam a exibir a expansão. Terreno, coordenadas, IDs, chaves por perfil e capas permanecem. [Funcionamento e manutenção](mapa-de-hearts-of-stone.md). Sem testes, compilação ou abertura do aplicativo nesta revisão. O debug anterior de 700 pontos compilou a pedido, sem testes; não inclui os contadores separados ou o filtro. As entradas abaixo registram etapas anteriores.

**Hearts of Stone no mapa (14 de dezembro de 2026).** Acrescentadas **101 posições** da expansão aos 599 pontos preservados, totalizando **700 em Velen e Novigrad**, sem criar uma região ou plataforma separada. Inclui oito acampamentos, Vaca, Shani/Olgierd, Encantador de Runas, 14 placas, oito missões secundárias, nove caças ao tesouro e outros locais da revisão comunitária. Um mod marcado como HoS foi excluído. O terreno antigo não abrangia todos os novos pontos; o continente passou ao terreno ampliado de msinger, revisão fixa `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`, com XYZ plano/y negativo, níveis nativos 1–5 e visualização até 6. Pomar Branco, IDs antigos, progresso por perfil, capas e interface compacta permanecem. A busca mantém os mesmos ícones do terreno. Foram acrescentados um checklist de oito acampamentos, vínculos precisos a Ofier/Vaca/leilão e um quinto passo de Gwent em `hos-final`. Os nomes selecionados conservam IDs de localização; 44 rótulos conferidos e três editoriais estão separados. [Montagem atual, fontes, direitos e manutenção](mapa-de-hearts-of-stone.md). **Sem testes, compilação ou abertura do aplicativo nesta entrega.** O debug anterior, gerado após pedido, contém 599 pontos. Pendem conferência visual sobre o terreno novo, teclado, persistência e disponibilidade no jogo. Não foram incorporados arquivos de arte ao instalador nem estabelecida autorização de redistribuição offline/comercial. Blood and Wine e mapas de interiores continuam fora do escopo. As entradas abaixo são históricas.

**Velen e Novigrad, ampliação do jogo base (14 de dezembro de 2026).** A seleção passa de 469 para **599 pontos**, preservando IDs e conclusões anteriores: 24 posições de 20 contratos, 92 posições de missões secundárias e 14 adversários de Gwent adicionados. Quadros de avisos têm categoria própria. As adições vêm da continuação comunitária de msinger, revisão `76f436674a51e2b5a620d09ec82416b6f3ee7ee9`, sob CC BY-NC-SA 4.0, filtrada também pelo catálogo de missões para excluir Hearts of Stone e mods. Coordenadas originais e terreno anterior permanecem. Os 97 nomes de placas, 30 equipamentos e nomes selecionados de missões foram conferidos por ID na localização oficial pt-BR do build Steam 26940956; originais e grafias anteriores continuam pesquisáveis. Novigrad recebeu passos de contratos e cadeias de Gwent; itens de checklist e passos possuem retorno aos pontos relacionados. O resgate de Arginas foi conferido pela identidade e coordenada do comerciante. A busca agora mostra os mesmos ícones dos marcadores, com `?` em caso de falha. Capas, progresso por perfil e independência entre mapa/checklist/conquistas foram preservados. [Funcionamento, fontes e limitações](mapa-de-velen-e-novigrad.md). **Sem testes, compilação ou ensaio na janela nesta ampliação**; o debug solicitado após a primeira etapa ainda contém 469 pontos. Pendem a conferência visual pelo usuário e a campanha no jogo. O mapa de Hearts of Stone fica para depois.

**Velen e Novigrad, primeira etapa (14 de dezembro de 2026).** Adicionados ao código 469 pontos do conjunto base comunitário, incluindo Oxenfurt no mesmo terreno, ao lado de Pomar Branco no seletor. A região usa cartografia plana/TMS própria, nomes originais pesquisáveis, descrições em português, contador de conclusão por região e as mesmas chaves de perfil, preservando os 58 pontos anteriores. Barão, Keira, Zoltan e torneio do Passiflora receberam vínculos ao roteiro e às listas, com retorno ao mapa. Capas e apresentação compacta foram mantidas. Terreno/ícones seguem remotos, sem autorização de redistribuição offline estabelecida. [Montagem, fontes e pendências](mapa-de-velen-e-novigrad.md). Nenhum teste ou build executado; pendem ensaio pelo usuário, nomes oficiais pt-BR e conferência no jogo. Pontos exclusivos de Hearts of Stone e outras regiões permanecem para próximas etapas.

**Referência para continuidade (13 de dezembro de 2026).** [Sistema de mapas](sistema-de-mapas.md) reúne arquitetura, coordenadas e tiles, composição das barras/cartão, progresso único por perfil, migração, vínculos, todas as correções solicitadas nesta conversa e o uso das capas. É a referência atual; entradas antigas abaixo descrevem etapas anteriores e não autorizam restaurar o esquema, a navegação lateral, plataformas ou spoilers no mapa. O usuário assumiu os testes e solicita apenas debug quando pedir compilação.

**Capa no Guia de Platina (13 de dezembro de 2026).** O cabeçalho do guia também exibe a capa já incluída no aplicativo, ao lado do título e das plataformas, reutilizando o topo compartilhado da ficha. As ações de iniciar e desistir da platina foram preservadas. A alteração foi inicialmente entregue sem compilação; depois, a pedido do usuário, recebeu build debug com sucesso, sem testes nem abertura do aplicativo. O título Mapa interativo também teve corrigida a margem herdada de `.painel h2`, mantendo seu alinhamento ao seletor.

**Refinamento do mapa único (7–13 de dezembro de 2026).** O mapa mostra os 58 pontos sem seleção de plataforma nem filtro de spoilers. As marcações antigas são recuperadas uma vez para um progresso único por perfil; guia, checklist e conquistas preservam sua separação. O modo de spoilers antigo explicava os perfis com 41 pontos. A aba recebeu barras compactas, categorias arrastáveis, tela cheia, limite de afastamento, Centralizar, textos diretos e ícone no cartão. Capa e indicador de platina foram adicionados somente ao cabeçalho da aba, preservando as ações existentes e as demais telas. Os 92 testes passaram e a abertura final foi conferida em 13 de dezembro. [Resultados e pendências do ensaio](verificacoes-de-versao.md). As entradas abaixo registram as entregas anteriores.

**Aba Mapa interativo (7 de dezembro de 2026).** O acesso principal passou para a quarta aba da página do jogo, após Guia de Platina. A entrada Mapas Interativos e sua página avulsa foram removidas; links antigos abrem a aba. A apresentação segue a referência fornecida: busca e região na barra superior, categorias com ícones, controles de conclusão/spoilers e cartão de detalhes sobre o terreno. Em 430 px, o cartão fica abaixo do mapa. Dados, coordenadas, progresso e vínculos editoriais foram preservados. [Verificação da aba](verificacoes-de-versao.md#aba-de-mapa-na-página-do-jogo--7-de-dezembro-de-2026).

**Mapa de Pomar Branco, etapa corrigida (6–7 de dezembro de 2026).** A ficha e Mapas Interativos oferecem terreno real em tiles TMS e ícones originais consultados remotamente nos repositórios Witcher 3 Map. O terreno exige internet; dados e progresso dos 58 pontos continuam locais. A carta esquemática foi removida. Foram preservados os IDs, a conclusão manual, os filtros, a busca, os spoilers e os vínculos aos passos e checklists. O mapa usa Mercator e as coordenadas originais, com ancoragem central dos ícones. O progresso mantém as chaves por plataforma, edição e conta Steam, separado dos checklists e conquistas. Dados comunitários sob CC BY-NC-SA 4.0, separados da arte da CD PROJEKT RED e do código GPL. Terreno e ícones não são copiados para o instalador; a autorização para redistribuição offline continua sem comprovação. [Implementação, fontes e limitações](mapa-de-pomar-branco.md). Pendências: conferir todas as placas na localização brasileira, percorrer os pontos no jogo e ampliar as missões; outras regiões e DLCs ficam fora desta etapa.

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
| Gwent | [Coleção em português, com uma entrada por cópia](../conteudo/cartas-de-gwent.json) e [pacote original com o checklist de Zoltan](../conteudo/the-witcher-3-remastered.json). |
| Interface e mídia | [Tela do guia](../src/guia-do-piloto.tsx) e [esquemas ilustrados](../public/guias/). |
| Fontes e testes | [Verificações da v0.11.0](verificacoes-de-versao.md#verificação-da-v0110), com os catálogos de cada edição, as fontes do roteiro e os resultados dos ensaios no app. |

### Localização e baralho inicial de Gwent

- Os 181 nomes distintos do checklist, distribuídos em 255 entradas por cópia, foram conferidos nos arquivos `br.w3strings` e `en.w3strings` do build Steam `26940956`. Os títulos foram associados às definições de cartas e líderes de `xml.bundle`. Para Elfo misterioso e Crach an Craite, a definição contém um nome literal. As grafias também foram conferidas na tabela de idioma. Carpeado usa a mesma chave de localização da montaria. As chaves antigas de progresso continuam em uso, separadas do nome exibido. [Guia brasileiro do jogo base, Comunidade Steam](https://steamcommunity.com/sharedfiles/filedetails/?id=852367583) · [Guia brasileiro das expansões, GamerGeek](https://gamergeek.com.br/topico/2782/the-witcher-3-como-conseguir-todas-as-cartas-de-gwent-dos-dlcs)
- O guia pré-marca 35 cópias do início da campanha, incluindo os quatro líderes iniciais e duas cópias de cada carta de clima. A lista de unidades e clima foi cruzada com a definição `North` do jogo e com o registro de uma campanha nova que distingue as cartas equipadas das duas unidades entregues como reserva. Cartas compradas, a recompensa de Aldert e o baralho de Skellige que Monnier entrega em Toussaint continuam com marcação manual. [Registro da campanha nova](https://www.reddit.com/r/Gwent_TL_Cardgame/comments/1qj7bma/starting_witcher_3_deck/) · [Lista do prólogo, Guides4Gamers](https://guides4gamers.com/witcher-3-wild-hunt/quests/collect-em-all/)

### Revisão do roteiro e da interface

- A revisão usa os nomes do Diário em pt-BR para as missões conferidas. Pomar Branco e Vizíma mostram os nomes das compras de Elsa, a vitória contra Aldert, a conferência de Zoltan e a carta do nobre. Novigrad usa os nomes do baile, das cartas da recompensa de Zoltan e do torneio do Passiflora.
- Hearts of Stone tem um passo para a carta Vaca no celeiro. Blood and Wine separa a coleta de Skellige do desafio da besta e identifica Monnier e os 19 adversários de Toussaint. Ao fim dos capítulos, a coleção leva ao item exato do checklist. [Gwent nos DLCs, GamerGeek](https://gamergeek.com.br/topico/2782/the-witcher-3-como-conseguir-todas-as-cartas-de-gwent-dos-dlcs) · [Oponentes de Toussaint, GameBanshee](https://www.gamebanshee.com/thewitcher3/walkthrough/gwent-neverfearskelligeshere.php)
- Os objetivos do Jogo base e das expansões começam recolhidos. Ao abrir, mostram o ícone, o requisito e os vínculos. O fim do capítulo mostra os cartões de objetivo e os colecionáveis. [Capturas de referência](interface-dos-guias.md#referência-visual) · [Ensaio no executável Windows](verificacoes-de-versao.md#revisão-do-guia-de-the-witcher-3-e-da-coleção-de-gwent)

### O que falta validar

- **Campanha completa.** Percorrer o roteiro do jogo base às duas expansões usando apenas o guia e registrar etapas em que a localização, a ordem das ações ou a confirmação do desbloqueio ainda gerem dúvidas.
- **Gwent nas edições cobertas.** Conferir em campanhas novas nas versões de console a distribuição das cópias por edição, as alternativas de recuperação e a disponibilidade do bônus Carpeado. As origens genéricas no checklist do jogo base ainda precisam de uma revisão por mercador ou adversário.
- **Imagens e vídeos.** O roteiro oferece esquemas, capturas ampliáveis, quatro vídeos incorporados e links para consulta. Em Pomar Branco, as imagens de Elsa, Aldert e Zoltan carregam junto aos passos quando há conexão, com esquemas locais em caso de falha. Pendem imagens da rota de Dijkstra, da bifurcação de Blood and Wine e dos pontos de coleta em Toussaint. [Fontes das capturas](conteudo-de-terceiros.md#capturas-nos-passos-do-roteiro-de-the-witcher-3) · [Fontes dos vídeos](conteudo-de-terceiros.md#ícones-e-vídeos-no-guia-de-the-witcher-3)

## Silent Hill 2 Remake

Abra **Guias de Platina → Silent Hill 2 Remake → Guia de Platina**, **Catálogo de Jogos → Remakes** ou os destaques do **Início**. O cartão mostra **3/10**, **20-30 h** e **perdíveis**. O tempo estimado é para a platina ou 100% do jogo base. No Xbox, o catálogo de referência indica **20-25 h**. [Estimativa PS5, PowerPyx](https://www.powerpyx.com/silent-hill-2-remake-trophy-guide-roadmap/) · [Lista e estimativa Xbox, TrueAchievements](https://www.trueachievements.com/game/Silent-Hill-2/achievements)

| Plataforma | Edições cobertas | Meta |
| --- | --- | --- |
| Steam | Windows, Standard e Deluxe, AppID `2124490` | 43 conquistas. [Ficha Steam](https://store.steampowered.com/app/2124490/) · [Catálogo em português](https://www.exophase.com/game/silent-hill-2-steam/achievements/pt-BR/) |
| Xbox | Series X\|S e Xbox Play Anywhere no Windows, Standard e Deluxe | 43 conquistas, 1.000 G. [Ficha Xbox](https://www.xbox.com/pt-br/games/store/SILENT-HILL-2/9PNVDQKPJRQV) · [Catálogo de conquistas](https://www.exophase.com/game/silent-hill-2-xbox/achievements/) |
| PlayStation | PS5, Standard e Deluxe | 43 troféus do jogo base e a platina. [Ficha PlayStation](https://www.playstation.com/pt-br/games/silent-hill-2/) · [Catálogo em português](https://www.exophase.com/game/silent-hill-2-psn/trophies/pt-BR/) |

O roteiro usa combate e enigmas no Leve. A primeira campanha concentra os 68 memorandos, as 26 fotos e os 26 vislumbres. O Novo Jogo+ concentra os desafios e os finais adicionais. A platina exige seis finais, e o roteiro também cobre os dois opcionais. A Carta Críptica de Novo Jogo+ substitui o memorando de Achados e Perdidos para quem decidir refazer a coleta nessa modalidade. [Coletáveis por área, PowerPyx](https://www.powerpyx.com/silent-hill-2-remake-collectible-guide-100-walkthrough/) · [Enigmas por dificuldade, Silent Hill Memories](https://www.silenthillmemories.net/sh2_remake/puzzles_en.htm) · [Condições dos oito finais, Silent Hill Memories](https://www.silenthillmemories.net/sh2_remake/endings_en.htm)

### Arquivos e referências

| Área | Onde encontrar |
| --- | --- |
| Roteiro e checklists | [Capítulos, avisos, instruções e itens](../conteudo/roteiro-silent-hill-2.json) · [Locais e confirmações dos passos](../src/passos-do-silent-hill.ts) |
| Catálogos e edições | [Objetivos do jogo base](../conteudo/conquistas-silent-hill-2.json), [ícones oficiais](../conteudo/icones-das-conquistas-do-silent-hill.json) e [montagem das listas por plataforma](../src/guia-do-silent-hill.ts) |
| Ficha, galeria e mídias do roteiro | [Ficha](../src/ficha-do-silent-hill.tsx) · [Guia e fontes por etapa](../src/interface-do-guia-silent-hill.tsx) · [Créditos das mídias](conteudo-de-terceiros.md#silent-hill-2-remake) |
| Testes | [Totais, vínculos e isolamento das chaves de progresso](../testes/guia-do-silent-hill.test.mjs) |

### Alcance da revisão

- Em 5 de dezembro de 2026, os totais e as condições foram comparados com os catálogos das três plataformas. O roteiro se apoia em demonstrações gravadas em PS5/PC e no catálogo do lançamento Xbox de 21 de novembro de 2025. Os títulos em português foram conferidos nos catálogos Steam e PS5. A ficha Xbox usa títulos em português como referência e inclui o nome em inglês da lista consultada.
- **Interface.** A aba Conquistas usa os mesmos cartões, a busca e os filtros da ficha de The Witcher 3. O Jogo base usa objetivos recolhidos com busca e modo de spoilers. O fim de cada capítulo mostra os cartões de conquista e agrupa os colecionáveis com links para os itens no checklist.
- **Acompanhamento.** O botão **Iniciar platina** ativa a leitura contínua do AppID 2124490. Os desbloqueios confirmados na Steam aparecem na aba Conquistas, no Jogo base e nos cartões do roteiro. O armazenamento do Steam usa chaves de jogo e conta, e o checklist continua separado por plataforma. As marcações anteriores permanecem no banco local.
- **Mídias.** A galeria usa três capturas oficiais Full HD. O roteiro mostra a captura do mirante e os esquemas ampliáveis do cofre do 206, do relógio do 212 e das nove marcas vermelhas. O player incorporado tem trechos de coleta, perdíveis e da caixa do Brookhaven. Capturas próprias do primeiro rádio e do vislumbre no telhado e trechos específicos dos chefes ainda faltam.
- Falta percorrer a rota completa no jogo, com atenção às transições do Brookhaven, aos finais que dependem de pontuação e aos desbloqueios no Xbox. O histórico inclui os patches 1.07 e 1.08 do PS5 e a publicação de lançamento do Xbox. O histórico de patches específico do Xbox ainda carece de notas oficiais confirmadas. [Notas oficiais do PS5 1.08](https://www.konami.com/games/silenthill/2r/news/jp/ja/update_108_ps)

### Conferência anterior à revisão de layout

- Comparei no app os dois cartões e as abas Visão geral, Conquistas e Guia de Platina. Abri um passo expandido de The Witcher 3 e conferi novamente seu roteiro após extrair o cartão compartilhado. No Silent Hill 2, validei o aviso amarelo na abertura, a busca, os controles de situação e spoilers e a ampliação do cofre de Wood Side.
- Abri um passo com Tab e Enter na janela normal. Na compilação de teste com 431 px de largura, a interface ficou sem rolagem horizontal e o link do capítulo Vale Sul leste abriu a lista de memorandos e colocou o foco no cabeçalho. O vídeo de Wood Side aponta para 13 min e 50 s.
- Marquei um memorando no PlayStation, troquei para Xbox e Steam e conferi que a marcação ficou isolada. Após fechar e reabrir o executável com o mesmo perfil de teste, a plataforma PlayStation e o memorando marcado foram recuperados. Os três totais foram conferidos.
- A checagem TypeScript, a compilação do frontend e os 12 testes dos guias passaram. Passaram também cinco testes Rust do leitor do cache Steam. O build Windows usado no ensaio utilizou um perfil separado e cópias temporárias das dependências Tauri para contornar a falha de resolução de caminhos deste ambiente.


### Revisão de layout no Windows em 6 de dezembro de 2026

- Comparei os dois cartões, as três abas e o Jogo base. No executável de teste, conferi o destaque de Silent Hill 2 no Início e em Guias em destaque, a entrada em Remakes e a ausência em Descobrir. Os 43 objetivos Steam abriram recolhidos, assim como os 52 do jogo base de The Witcher 3.
- O roteiro manteve os passos recolhidos e seus títulos focáveis. Em janela de 431 px, o link no cartão de colecionáveis abriu o checklist com foco na sua caixa. A marca PlayStation permaneceu separada do Xbox e da Steam e foi recuperada ao reabrir o app.
- Em um perfil isolado, **Iniciar platina** cadastrou apenas o AppID do Silent Hill 2. Um desbloqueio escrito no cache de teste apareceu na aba Conquistas, riscou o nome em Jogo base e atualizou o cartão no roteiro. O painel voltou a mostrar uma platina em andamento quando apenas um jogo estava iniciado. A conta real e os saves do jogo não foram usados no ensaio.
- Verifiquei a abertura e o fechamento do player no passo dos balões e a URL do trecho. Conferi a resolução de 1.920 × 1.080 na galeria oficial. A rede do ensaio Windows bloqueou o streaming e as imagens externas. A reprodução com rede, os desbloqueios com o jogo aberto e a campanha completa continuam pendentes.
- O build Windows, a verificação TypeScript, os testes de guia e painel e os seis testes Rust de rastreamento passaram. Os testes que consultam serviços HTTP locais foram bloqueados pelo ambiente.

### Revisão editorial para iniciantes

- No executável de teste do Windows, conferi a preparação, a ordem da foto antes do ponto sem retorno no hotel e o roteiro em uma janela de 431 px. O passo do hospital iniciou recolhido, recebeu foco e exibiu as instruções em lista numerada ao abrir. O link de memorando abriu o item correspondente no checklist.
- A checagem TypeScript, o build do frontend e os 12 testes dos guias de Silent Hill 2 e The Witcher 3 passaram.
- A preparação explica a diferença entre combate e enigmas, como registrar vislumbres, quais saves guardar e por que separar a campanha de coleta do Novo Jogo+.
- A revisão detalhou os trajetos e itens obrigatórios da jukebox, dos apartamentos, do Brookhaven, da Prisão Toluca, do Labirinto e do Hotel Lakeview. Os avisos antecipam a tempestade em Vale Sul, os fechos separados da caixa do Brookhaven e a obtenção da alavanca na prisão.
- Algumas referências vagas de coleta ganharam pontos de partida e marcos, como o corpo da Martin Street, a entrada de Wood Side, o barril da escada e a passarela do hotel. Uma conferência individual dos 120 itens dentro do jogo continua pendente.
- As rotas e os finais foram conferidos em referências textuais para o remake. As localizações preservam a ordem e os identificadores usados pelo progresso salvo. [Coleta por área](https://www.powerpyx.com/silent-hill-2-remake-collectible-guide-100-walkthrough/) · [Enigmas](https://www.silenthillmemories.net/sh2_remake/puzzles_en.htm) · [Finais](https://www.silenthillmemories.net/sh2_remake/endings_en.htm)

## Iniciar platina em todas as plataformas — 6 de dezembro de 2026

The Witcher 3 (Steam, Xbox, PS4 e PS5), Silent Hill 2 Remake e Cuphead (Steam, Xbox e PlayStation) usam a ação compartilhada no topo da ficha e do guia. As jornadas de console são registradas no banco local em `platinas-locais-<AppID>`, com uma entrada por plataforma/edição; não consultam a Steam. As chaves anteriores de etapas, checklists e contas Steam permanecem preservadas. O painel considera as jornadas locais sem duplicar o jogo.

Validação: TypeScript e testes automatizados de guias e painel. Pendente: ensaio visual no executável Windows, reinício do app e restauração de backup com jornadas de console ativas.
