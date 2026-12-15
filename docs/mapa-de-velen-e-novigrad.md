# Velen e Novigrad: montagem, conteúdo e fontes

**Registro da etapa de jogo base, anterior a Hearts of Stone.** A implementação atual tem **700 pontos**, incluindo Hearts of Stone, e usa o terreno estendido de msinger em XYZ plano com y negativo. A candidata v0.12.0 inclui essa montagem; não foram executados testes nem conferido o mapa no aplicativo. Para limites, fontes e geração, leia [Hearts of Stone no continente](mapa-de-hearts-of-stone.md). As contagens 599, os tiles TMS e as exclusões de expansão abaixo documentam a entrega anterior; não restaurar esses parâmetros ao retomar o mapa. [Registro do build](verificacoes-de-versao.md#candidata-v0120-beta-para-windows).

Implementação iniciada em 14 de dezembro de 2026, seguindo [Sistema de mapas](sistema-de-mapas.md). Velen e Novigrad, incluindo Oxenfurt, compartilham um único terreno na fonte comunitária. A interface oferece **Velen e Novigrad** no mesmo seletor de **Pomar Branco**, dentro de **The Witcher 3 → Mapa interativo**. Não são criados mapas por plataforma, acesso lateral, outra página ou importação manual.

A primeira etapa, com 469 pontos, recebeu a compilação debug solicitada pelo usuário, sem testes. A ampliação descrita aqui, para **599 pontos**, está somente no código: não foi compilada, testada ou aberta na janela. O usuário assumiu os testes; não executar suítes, abrir o aplicativo ou compilar por iniciativa própria. A próxima compilação deve ser debug, somente quando solicitada. O executável anterior ainda contém a seleção inicial de 469 pontos, sem as mudanças desta ampliação.

## Conteúdo incluído

As 469 posições iniciais de `mapdata-velen.js`, revisão `437241a978a13a1ca9114301d9ef887fadf4f260`, foram preservadas com os mesmos IDs e coordenadas. Foram acrescentadas 130 posições da continuação comunitária de msinger: 24 associadas a 20 contratos, 92 de missões secundárias e 14 jogadores de Gwent de missão. Não foram deduzidas coordenadas de imagens nem deslocados pontos para separar ícones.

| Categoria apresentada | Pontos |
| --- | --- |
| Gwent | 59 |
| Locais de Poder | 8 |
| Viagem rápida | 97 |
| Tesouros: guardados, escondidos, contrabandistas e despojos | 57 |
| Colecionáveis e descobertas: 30 posições de equipamento e quatro locais de interesse | 34 |
| Ninhos de monstros | 23 |
| Tocas de monstros | 4 |
| Quadros de avisos | 18 |
| Contratos individuais | 24 |
| Missões secundárias | 92 |
| Pessoas em perigo | 5 |
| Acampamentos de bandidos | 22 |
| Locais abandonados | 10 |
| Entradas e cavernas | 24 |
| Portos | 11 |
| Comércio e serviços | 111 |
| **Total** | **599** |

Os 18 quadros têm categoria própria. Seus cartões registram a visita/leitura, sem concluir contratos. Os novos ícones de Contratos indicam posições associadas às missões, conforme a fonte, e não necessariamente o local da luta final. Há contratos com mais de uma posição; **24 pontos não significam 24 contratos diferentes**. Os pontos continuam com conclusão individual manual, sem propagar a marca para posições alternativas da mesma missão.

Os quatro locais de interesse com texto original `todo` agora possuem orientação editorial: Triss e o baile; Alecrim & Tomilho e a recompensa de cartas de Zoltan; a cabana de Keira e os cuidados com sua sequência; Hospital Vilmerius e a investigação de Pecados carnais. As relações com os passos já existentes e com os guias de referência estão documentadas abaixo. A presença dos NPCs e o acesso às investigações dependem da história.

As descrições em português são curtas, com instruções de coleta, uso dos serviços e condições de acesso que a fonte fornece. Foram adaptadas as instruções disponíveis de diagramas, os estoques específicos de mercadores e os avisos sobre resgate, libertação de área e personagens que deixam o local. Níveis citados são históricos da fonte e pedem confirmação na partida. Não afirmar que a tabela cobre todo conteúdo da edição atual.

Os nomes das 97 placas, dos 30 equipamentos e das missões incluídas foram conferidos pelo mesmo ID entre `en.w3strings` e `br.w3strings`, versão 164 do formato, em `content/content0` do build Steam **26940956**. A tabela selecionada está em `conteudo/localizacao-do-mapa-witcher.json`: original, nome pt-BR e ID do texto. Contém 115 nomes de missões e pré-requisitos necessários à seleção, não o catálogo integral do jogo. Também confere nomes de tavernas e graus de artesãos.

Exemplos de correções: Claywich → **Arginas**; Midcopse → **Centrobosque**; Fyke Isle → **Ilha Tarrafa**; Codgers' Quarry → **Mina dos anciões**; Honeyfill Meadworks → **Destilaria Travessa do Mel**. O grau Journeyman aparece como **Experiente**. Nomes originais e grafias editoriais anteriores permanecem em `termos_busca`, inclusive o antigo título completo. Não trocar IDs de marcadores ou checklist quando corrigir a grafia.

Foram resolvidas ambiguidades pela entrada apropriada: a placa Estalagem Sete Gatos usa ID `1082455`; Abismo do Diabo, `1081842`; a missão Pérola negra, `498099`; a missão do contrato de Honorton, `1090229`; Fera do Bosque, `465266`; Olho por olho, `527713`. Os graus Amador e Mestre usam `1086233` e `1086235`, diferenciados de falas com pontuação. Não reutilizar uma tradução de diálogo como nome de placa só porque o inglês coincide.

## Fontes e escolha do conjunto base

- [Tabela de Velen e Novigrad](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-velen.js): posições, tipos e parâmetros da região.
- [Textos de Velen](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/locales/en/v.json) e [textos comuns](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/locales/en/general.json): nomes, funções, equipamentos, avisos e descrições de referência.
- [shared.js](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/shared.js): nomes e dimensões dos PNGs de ícones.
- [custom.js](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/custom.js): seleção de `CRS.Simple` para Velen e uso de TMS.
- [Tiles de Velen](https://github.com/witcher3map/witcher3map-maps/tree/df7fa74609df7587afc324e569d2574cf5b4f1ec/velen): terreno nas revisões já adotadas pelo projeto.
- [Posições complementares de msinger](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-velen.js) e [catálogo de missões](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/quests.js): contratos, missões e jogadores de Gwent, com marcações de expansão/mod.
- [Créditos e licença da continuação](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/README.md): autoria original, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores, sob CC BY-NC-SA 4.0.
- [Pecados carnais](https://guides4gamers.com/witcher-3-wild-hunt/quests/carnal-sins/), [Um jogo perigoso](https://guides4gamers.com/witcher-3-wild-hunt/quests/a-dangerous-game/) e [Agora ou nunca](https://guides4gamers.com/witcher-3-wild-hunt/quests/now-or-never/): consulta complementar às relações de hospital, Zoltan e Triss. Textos de orientação próprios, sem copiar os roteiros dessas páginas.

O projeto original também tem `mapdata-hos_velen.js` e terreno `hos_velen`; seu carregador seleciona esse conjunto expandido. A adaptação mantém **tiles `velen`**, preservando o terreno anterior. A continuação de msinger também mistura conteúdo base, expansões e mods: o gerador complementar filtra tanto os atributos da posição quanto a ficha em `quests.js`. Não basta excluir nomes por coordenada, nível ou pela flag do marcador isolado.

Foram excluídas nove entradas: `avid`, `midnight`, `rose`, `taxman`, `trace`, `rc_western`, `en_s`, `en_q` e `en_m`. A última também é marcada como mod. Jogo grande e o jogador Barão reaproveitam seus IDs anteriores, sem criar outro ponto para a mesma atividade. As 92 posições de missões incluem um contato sobre alquimia cuja missão continua em Skellige; o cartão informa a continuidade fora do continente. Isso não adiciona um mapa de Skellige. Na sombra do Fogo Eterno é conteúdo do jogo base atualizado, com aviso de versão, não Hearts of Stone.

## Projeção e montagem dos tiles

Velen **não usa Mercator**. Suas coordenadas são unidades do plano Leaflet, ainda que a API use os nomes latitude e longitude. Os parâmetros registrados no início da tabela original são:

| Parâmetro | Configuração adotada |
| --- | --- |
| Projeção | `CRS.Simple`, definida por `projecao: 'plana'` |
| Limite inferior esquerdo | `[0, 0]` |
| Limite superior direito | `[256, 224]` |
| Endereço | `.../df7fa74609df7587afc324e569d2574cf5b4f1ec/velen/{z}/{x}/{y}.png` |
| Níveis nativos e ampliação máxima | 2 a 6, máximo de visualização 6 |
| Posição do marcador | Par original `[y, x]`, sem conversão Mercator |
| Âncora dos ícones | Centro, com dimensões originais por tipo |

Em `CRS.Simple`, um ponto `[y, x]` projeta para pixels `[x × 2^z, -y × 2^z]`. Os tiles Leaflet têm linhas negativas; os arquivos TMS contam a partir de zero, de baixo para cima. A classe `CamadaTmsPlana`, em `src/mapa-da-regiao.tsx`, adapta o endereço com **`linhaDoArquivo = -linhaLeaflet - 1`**. O `tms` automático fica desativado nessa classe: o Leaflet 1.9 só executa sua inversão automática quando o CRS não é infinito, e `CRS.Simple` é infinito. Não aplicar a fórmula global Mercator nem supor que só `tms: true` resolve este caso.

Pomar Branco permanece no caminho Mercator/TMS anterior. Mapas de pacotes com imagem continuam no caminho `imageOverlay`/`CRS.Simple`. Os dois caminhos existentes foram preservados; a classe de tiles planos acrescenta o terceiro caso. As funções `posicaoDoPontoNoTerreno` e `tileTmsDoPonto` continuam sendo auxiliares de **Pomar Branco**, não de Velen.

O afastamento mínimo, Centralizar, limites de deslocamento, redimensionamento e tela cheia reutilizam o motor compartilhado. `zoomMaximoDeVisualizacao` permite fixar 6 em Velen sem alterar o comportamento anterior de Pomar Branco. Terreno e ícones continuam remotos; falhas usam os avisos e alternativas já existentes, sem desenho esquemático substituto.

## Seleção, busca e progresso

`mapasDoWitcher` continua oferecendo um único mapa, agora com duas regiões. `cartografiasDoWitcher` associa a configuração correta a cada ID de região. As propriedades opcionais `cartografias` e `informacaoDaRegiao` de `MapasDoJogo` selecionam o terreno e o contador; o caminho de cartografia única continua compatível com outros consumidores.

Ao abrir um link com marcador, o componente encontra a região que o contém. Trocar a região manualmente troca a área visual e os detalhes, sem mostrar um marcador da outra região como indisponível. Busca e seleção são reiniciadas no novo conteúdo. O filtro de categorias e Ocultar concluídos conservam o estado da sessão; não são uma nova preferência persistida. Não foram adicionados controles de spoilers ou de plataforma.

O contador é **da região selecionada**: `N de 58` em Pomar Branco ou `N de 599` em Velen e Novigrad. Ele não depende das categorias visíveis nem soma as duas regiões. Os 657 IDs dos dois conjuntos podem coexistir na mesma chave de perfil, mas a interface não apresenta 657 como o total de uma região.

As chaves permanecem `mapa-the-witcher-3-unico-local` e `mapa-the-witcher-3-unico-conta-ID`. Nenhuma marcação, chave ou ID de Pomar Branco ou da seleção inicial de Velen foi substituído. A migração antiga continua limitada às origens de Pomar Branco e preserva o marco já salvo. Os pontos novos usam prefixos `velen-contrato-`, `velen-missao-` e `velen-gwent-de-missao-`, com índices da revisão fixada; não colidem com os anteriores. O total de Velen aumenta de 469 para 599 sem apagar suas conclusões.

A conclusão individual continua sendo um `item_de_lista` com o ID do marcador. Não marcar ao abrir o cartão, ler uma conquista Steam ou alterar o checklist. O mapa não detecta visitas/coletas. O perfil da conta continua isolado do perfil local e de outras contas; guia e checklists mantêm suas regras por plataforma/edição.

## Vínculos editoriais desta etapa

| Entrada explícita da fonte | Passo existente | Lista relacionada |
| --- | --- | --- |
| Jogador de Gwent Barão Sanguinário | Velen, passo 1 | Cartas e eventos de alto risco |
| Residência de Keira Metz | Velen, passo 2 | Aliados de Kaer Morhen |
| Residência de Dandelion e Zoltan | Novigrad, passo 3 | Cartas e eventos de alto risco |
| Torneio de Gwent do Passiflora | Novigrad, passo 5 | Torneio do Passiflora |

As posições são as da fonte, comparadas com os personagens e locais descritos em `src/capitulos-do-witcher.ts`. Os links são pontos de referência para o roteiro, não garantia de que um NPC estará sempre presente ou de que toda a missão se resolve naquele ponto. Nenhuma nova missão foi colocada por aproximação na residência de um personagem.

Essa tabela registra os quatro vínculos da primeira etapa. A ampliação adiciona Triss → Novigrad 2; os pontos de resgate/retorno do comerciante de Arginas → Velen 3; contratos de Velen → Velen 4; corridas/lutas locais → Velen 5; baile → Novigrad 1; Um jogo perigoso → Novigrad 3; preparação política → Novigrad 4; corridas/lutas da cidade → Novigrad 6; contratos da cidade/Oxenfurt → Novigrad 7; cadeias de Gwent → Novigrad 8; Motivo de Estado → Final da campanha 2. Keira e seus pontos de sequência continuam em Velen 2. Relações genéricas de preparação são rotuladas como preparação para contratos, sem prometer um roteiro exclusivo para cada alvo.

Novigrad recebeu os passos 7 e 8 ao fim do capítulo, preservando a numeração anterior. O passo 6 passou a explicar também Punhos da Fúria. Velen ganhou os adversários regionais de Gwent e os nomes oficiais Arginas e Centrobosque. O checklist de contratos conserva todos os IDs e acrescenta somente `contrato-honorton`; os 20 contratos do continente receberam os nomes pt-BR conferidos.

O campo editorial `guia.itens` permite abrir o item exato do checklist, sem vinculá-lo à conclusão do ponto. A lista usa o componente compartilhado `ListasDeVerificacao`, com `renderizarComplementoDoItem` opcional. Os links de mapa ficam fora do rótulo da caixa de seleção, para navegar sem alterar a marcação. Listas e passos com vários pontos oferecem um grupo recolhido de links. Outros guias mantêm o comportamento anterior sem fornecer essa opção.

Os alvos `guia-etapa-CAPITULO-passo-N` preservam os de Pomar Branco. Pontos, itens e passos oferecem navegação nos dois sentidos onde há relação conferida. Os quadros de Velen não reutilizam o vínculo de Demônio do Poço; as relações de Pomar Branco continuam limitadas ao prefixo `pomar-`.

O resgate de Arginas foi associado ao registro antigo `pid[3]`, cuja posição `[72.656, 103.797]` coincide exatamente com `claywich_shopkeeper_pid` da continuação. As entradas antigas que citam o resgate no acampamento também oferecem o vínculo, sem alterar suas coordenadas ou criar outro ponto. Não usar o barbeiro resgatável como se fosse esse comerciante.

## Ícones nos resultados da busca

Os resultados de Pomar Branco e de Velen usam o mesmo `cartografia.icones.get(ID).endereco` dos marcadores do terreno. `IconeDoResultado`, em `src/mapas-do-jogo.tsx`, apresenta a imagem em uma área de 1,6 × 1,8 rem, preservando sua proporção. Os ícones são decorativos (`alt` vazio e invólucro oculto à tecnologia assistiva); o nome do botão continua sendo o título do local. Se a imagem falhar, aparece `?`, sem apagar o resultado ou impedir sua seleção por teclado. Ao mudar a URL, o estado de falha é reiniciado.

Não baixar outro conjunto de ícones para a busca nem escolher só uma imagem genérica da categoria: pontos da mesma categoria podem ter tipos diferentes. Os círculos coloridos permanecem apenas no caminho genérico sem cartografia, usado pelos mapas antigos de pacotes.

## Arquivos e manutenção

Commits locais desta implementação: `ca75677` adapta dados, gerador e atribuição; `ec371b9` integra a cartografia plana, seleção e progresso por região, vínculos e detalhes editoriais. Nenhum deles representa uma validação visual ou um build aprovado.

Na ampliação: `d7b2a7c` apresenta os ícones reais na busca; `50ca386` inclui as 130 posições e os nomes conferidos; `b01c32e` conecta missões, passos e itens de checklist; `c1a4600` relaciona o resgate e o retorno do comerciante de Arginas. A primeira etapa teve build debug posterior; estes quatro commits ainda não foram compilados ou testados.

- Dados: `conteudo/mapa-velen-novigrad.json`.
- Gerador: `scripts/gerar-mapa-velen-novigrad.mjs`; traduções e descrições: `scripts/textos-velen-novigrad.mjs`.
- Complemento: `conteudo/complemento-mapa-velen-novigrad.json`, `scripts/gerar-complemento-velen-novigrad.mjs` e `scripts/conteudo-adicional-velen-novigrad.mjs`.
- Nomes e provas por ID: `conteudo/localizacao-do-mapa-witcher.json`. O jogador não precisa ter ferramentas de extração ou importar esses arquivos.
- Cartografia: `src/cartografia-do-witcher.ts` e `src/mapa-da-regiao.tsx`.
- Integração: `src/mapa-do-witcher.ts`, `src/mapas-do-jogo.tsx`, `src/interface-do-mapa-witcher.tsx` e `src/guia-do-piloto.tsx`.
- Atribuição: `public/licencas/mapa-velen-novigrad.txt`, incluída também em `bundle.resources`.
- CSP: permissão específica para a pasta remota `velen` na revisão fixada em `src-tauri/tauri.conf.json`; sem liberar indiscriminadamente outras origens.

Para uma futura atualização editorial, o gerador aceita a consulta da revisão fixada ou três arquivos locais como argumentos: tabela JavaScript, `v.json` e `general.json`, nessa ordem. Ele extrai somente os dados em contexto isolado e gera o JSON incluído; não baixa imagens, não instala pacotes e não é executado no computador do jogador. Gerá-lo nesta etapa foi preparação de conteúdo, não execução de testes. Ao corrigir um texto, atualizar o arquivo editorial e regenerar, preservando os índices/IDs publicados.

Com alterações no complemento, gerar primeiro `gerar-complemento-velen-novigrad.mjs` e depois `gerar-mapa-velen-novigrad.mjs`. O primeiro aceita dois arquivos locais: `files/scripts/mapdata-velen.js` e `files/scripts/quests.js` da revisão complementar. Ele extrai só os blocos `contract`, `sidequest` e `gwentquest`, sem executar o motor externo. O segundo reúne o complemento ao conjunto inicial. Não trocar a revisão e renumerar pontos já publicados sem preservar suas identidades.

A consulta dos arquivos de idioma foi uma preparação editorial local, em modo de leitura, sem iniciar ou modificar o jogo. O formato foi consultado no leitor de referência [Witcher3StringEditor](https://github.com/0x7A2C9E5D/Witcher3StringEditor/tree/f5d93abbe4570fb810d2fe5206f5f3c59e5fd1eb/Witcher3StringEditor.Serializers/W3Strings). Um leitor temporário em Node extraiu pares por ID; somente os nomes selecionados e seus IDs foram incorporados. Não foram incluídos binários de extração, o leitor externo, os arquivos `.w3strings` ou diálogos. Para regenerar o mapa distribuído, a tabela selecionada já está no repositório; a instalação do jogo não é uma dependência de execução.

## Direitos e limitações

Os READMEs dos dois repositórios e as [diretrizes oficiais](https://www.cdprojektred.com/pt-br/fan-content), junto ao [Contrato de Usuário](https://regulations.cdprojektred.com/pt-br/user_agreement), foram consultados em 14 de dezembro. A distinção adotada em Pomar Branco permanece: dados adaptados sob CC BY-NC-SA 4.0; código do aplicativo e Leaflet com suas próprias licenças; arte, terreno e ícones pertencem à CD PROJEKT RED. A capa existente não foi alterada nem substituída.

A atribuição inclui também a continuação de msinger e sua revisão. Os nomes oficiais selecionados vêm dos arquivos de idioma da CD PROJEKT RED e não passam a pertencer aos contribuidores nem a ser licenciados pela CC da tabela comunitária. Não foram redistribuídos os arquivos de idioma, diálogos ou ferramentas externas. A consulta de nomes não comprova autorização para distribuir outros recursos do jogo.

Não foi estabelecida autorização para empacotar os tiles/ícones extraídos ou explorá-los comercialmente. A fonte declara uso sem permissão específica; o carregamento remoto não concede autorização. Esta etapa mantém referências remotas, atribuição e aviso de independência em Fontes e licença, sem novos recursos de arte no instalador. O arquivo local de atribuição remete ao texto integral CC que já acompanha Pomar Branco. Não apresentar esta decisão técnica como liberação jurídica para distribuição pública.

Pendem a compilação debug desta ampliação quando solicitada pelo usuário e a conferência dele na janela e no jogo: alinhamento, zoom, troca de região, persistência, ícones e vínculos por teclado. Os nomes selecionados foram conferidos documentalmente nos arquivos do jogo, sem afirmar uma campanha presencial. Os resultados antigos de Pomar Branco e o build inicial de Velen não validam esta ampliação. Nenhum teste, build, instalador, push ou publicação foi executado nesta revisão.

## Roteiro de conferência para o usuário

Executar somente depois de uma futura compilação debug solicitada. Os itens abaixo não foram executados nesta entrega e não autorizam o próximo chat a testar por iniciativa própria.

1. Abrir The Witcher 3 → Mapa interativo → Velen e Novigrad. Sem marcações, o contador deve apresentar `0 de 599`; conclusões anteriores devem continuar salvas. Alternar para Pomar Branco deve conservar seus 58 pontos e suas marcações.
2. Buscar `Armeiro`, `Arginas`, `Claywich` e um nome de missão. Comparar o ícone de cada resultado com o mesmo ponto no terreno, selecionar pelo teclado e conferir o cartão. Termos sem correspondência devem apresentar o estado vazio. As grafias antiga e atual de um local devem chegar ao mesmo ID.
3. Alternar Contratos, Quadros de avisos, Missões secundárias e Gwent. Conferir a separação entre quadros e contratos, sem alterar o denominador 599. As categorias preservadas devem continuar disponíveis. Não esperar conteúdo exclusivo de Hearts of Stone.
4. Conferir os novos pontos sobre o terreno ao ampliar, afastar, centralizar e entrar/sair da tela cheia. As posições devem acompanhar o terreno em todos os níveis, sem ajuste aproximado nem troca para os tiles da continuação.
5. Abrir um contrato, navegar ao item do checklist e retornar pelo link do mapa. Repetir com o comerciante de Arginas e uma cadeia de Gwent. Os links não devem marcar o checkbox. Conferir os novos passos 7 e 8 de Novigrad e o retorno ao ponto correto.
6. Marcar um ponto novo, recarregar e usar Ocultar concluídos. Conferir que somente aquele ponto mudou e que checklist/conquista não foram concluídos. Desmarcar o ponto usado na conferência para recuperar o estado anterior. Contas diferentes devem conservar seus perfis independentes.
7. Se um ícone ficar indisponível, conferir que o resultado mostra `?` e continua selecionável. A indisponibilidade do terreno deve apresentar o aviso existente, sem substituir a região por um esquema. As capas do Mapa interativo e do Guia de Platina devem permanecer como antes.

Mesmo depois dessa conferência, a coleção não deve ser anunciada como inventário integral de todas as edições: os textos de disponibilidade vêm das fontes fixadas e algumas missões têm orientação pelo Diário, sem um roteiro completo de cada ramificação. Validar detalhes da partida e registrar diferenças antes de ampliar o escopo.
