# Mapa de Toussaint

Estado atual: a entrega inicial recebeu depois **debug solicitado sem testes** (Vite 166 módulos/2,07 s; Tauri dev/12,82 s). A [revisão das 30 receitas individuais e descrições](receitas-e-descricoes-de-toussaint.md) mantém os 433 pontos, acrescenta a coleção e os links por receita e especifica 49 orientações de atividades. Essa revisão posterior **não foi testada nem compilada**. O debug existente contém Toussaint inicial, sem os novos textos e itens. Os registros da entrega inicial abaixo são históricos quando indicam ausência de build.

Entrega inicial de 15 de dezembro de 2026, **sem testes e sem compilação**, a pedido do usuário. Leia primeiro [Sistema de mapas](sistema-de-mapas.md), [Desempenho dos mapas](desempenho-dos-mapas.md), [Padrão editorial](padrao-dos-guias.md) e [Padrão de interface](interface-dos-guias.md). A quinta região entra em **The Witcher 3 → Mapa interativo → Toussaint**, no seletor existente. O conteúdo acompanha o aplicativo; o jogador não importa JSON nem instala um pacote.

## Alcance desta etapa

São **433 posições publicadas**, em 35 tipos da fonte e 19 categorias de interface, todas explicitamente pertencentes a **Blood and Wine**. O contador mostra **Blood and Wine: N de 433**, sem atribuir esses pontos ao jogo base ou à platina. As demais regiões e os contadores anteriores permanecem: Pomar Branco 58, continente 599 base + 101 HoS, Skellige 721 e Kaer Morhen 64.

| Tipo na fonte | Posições incluídas |
| --- | ---: |
| `abandoned`, locais abandonados | 11 |
| `alchemy`, alquimistas | 2 |
| `armorer`, armeiros | 7 |
| `armorerstable`, bancadas | 8 |
| `banditcamp`, acampamentos | 10 |
| `barber`, barbeiros | 2 |
| `blacksmith`, ferreiros | 6 |
| `boat`, barcos | 14 |
| `brothel`, estabelecimento | 1 |
| `contract`, contratos | 5 |
| `entrance`, entradas de cavernas/passagens | 39 |
| `event`, encontros | 8 |
| `grindstone`, pedras de amolar | 9 |
| `guarded`, tesouros guardados | 18 |
| `gwent`, adversários das cartas adicionais | 19 |
| `hansebase`, bases hanseáticas | 3 |
| `harbor`, portos | 4 |
| `herbalist`, herbalistas | 4 |
| `innkeep`, tavernas | 9 |
| `kid`, cavaleiros errantes em apuros | 3 |
| `monsterden`, tocas | 5 |
| `monsternest`, ninhos | 10 |
| `notice`, quadros de avisos | 7 |
| `pid`, pessoas em perigo | 5 |
| `pop`, Locais de Poder | 5 |
| `poi`, descobertas opcionais | 10 |
| `scavengerhunt`, pontos das 30 receitas de grão-mestre | 14 |
| `shopkeeper`, comerciantes | 16 |
| `sidequest`, posições de missões secundárias | 43 |
| `signpost`, placas | 46 |
| `signalfire`, fogueiras de sinalização | 3 |
| `stash`, baú pessoal de Corvo Bianco | 1 |
| `treasure`, recipientes de saque | 66 |
| `treasurehunt`, caças ao tesouro | 15 |
| `vineyardinfestation`, infestações dos vinhedos | 5 |

Contam-se posições, não missões, cartas ou receitas. Uma missão pode ter mais de um início e um recipiente pode guardar várias receitas. As 43 posições de missões vêm de 40 entradas; não deduplicar coordenadas próximas nem espalhar ícones para evitar sobreposição. Não afirmar cobertura de todos os baús ou atividades da edição atual.

## Fonte, cartografia e alinhamento

Os projetos originais [witcher3map](https://github.com/witcher3map/witcher3map) e [witcher3map-maps](https://github.com/witcher3map/witcher3map-maps) permanecem como origem da investigação, dos créditos e dos ícones. Para a expansão usa-se a continuação comunitária de msinger, revisão fixa **`76f436674a51e2b5a620d09ec82416b6f3ee7ee9`**, preservando autoria original e de BaHTsIzBEdEvi/root-BB e colaboradores.

- Dados: [mapdata-toussaint.js](https://github.com/msinger/witcher3map/blob/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/scripts/mapdata-toussaint.js).
- Rótulos: `files/locales/en/t.js` e `files/locales/en/general.js`; condições e níveis em `files/scripts/quests.js`, da mesma revisão.
- Terreno: [files/maps/toussaint](https://github.com/msinger/witcher3map/tree/76f436674a51e2b5a620d09ec82416b6f3ee7ee9/files/maps/toussaint).
- Montagem: `scripts/gen_all.sh` reúne colunas **3–11** e linhas **2–10** de `dlc/bob/data/gameplay/gui_new/maps/bob/level4`, do REDkit. `gen_tiles.sh` define a numeração. Nenhuma extração foi executada.

| Configuração | Valor |
| --- | --- |
| Projeção / numeração | `CRS.Simple`, plana / XYZ com **y negativo**, sem TMS |
| Limites | `[0,0]..[144,144]`, sul/oeste zero, norte/leste 144 |
| Níveis nativos | 2–6 |
| Ampliação máxima no aplicativo | 6, padrão dos demais mapas; não copiar o máximo 8 da interface comunitária |
| Catálogo remoto | 1.735 arquivos: 1.721 JPGs e 14 PNGs |
| Coordenada visual | `coordenada_original` preservada em `[latitude, longitude]` |
| Imagem compatível no JSON | 9.216 × 9.216; `x = longitude × 64`, `y = (144 − latitude) × 64` |

O motor usa as coordenadas originais sobre os tiles, não os campos de imagem. **Não aplicar Mercator, inversão TMS, transformação de Skellige ou limites de Kaer Morhen.** Não modificar posições para aproximar visualmente a captura de referência. `cartografia-toussaint.json` informa os formatos; `CamadaComFormatosMistos` já os atende, sem sondar JPGs inexistentes ou alterar o motor.

As 14 chaves PNG, sem extensão, são: `2/0/-3`, `2/1/-3`, `2/2/-1`, `2/2/-2`, `2/2/-3`, `3/0/-5`, `3/1/-5`, `3/2/-5`, `3/3/-5`, `3/4/-1`, `3/4/-2`, `3/4/-3`, `3/4/-4` e `3/4/-5`. A CSP libera somente o diretório de Toussaint dessa revisão; não ampliar a origem inteira.

Os ícones vêm do conjunto já usado no aplicativo, revisão original `437241a978a13a1ca9114301d9ef887fadf4f260`. `armorer`/`armorerstable` usam os equivalentes `armourer`/`armourerstable`; bases e fogueiras usam `banditcamp`, cavaleiros `pid`, diagramas `poi`, baú/recipientes/caças `hidden`, infestações `monsternest`. São reutilizações de categorias, sem nova arte criada. Busca e detalhes recebem o mesmo ícone do ponto pelo registro existente. A nova categoria de infestações não muda os filtros das outras regiões.

## Nomes, condições e exclusões

`localizacao-mapa-toussaint.json` reúne **156 rótulos selecionados pelo mesmo ID en/br** na tabela local já preparada, build Steam **26940956**, e **12 rótulos editoriais** sinalizados. Não foi reextraído o jogo nem incorporado o arquivo integral de idioma. As descrições são próprias. Locais com nome selecionado seguem o brasileiro, como **Castelo do Monte da Garça**, **Ponte Plegmundo** e **Mercado Principal**.

Há seis correspondências em que erro de grafia ou qualificador comunitário não coincide com o inglês oficial: `sidequest.knightstale.label`, `sidequest.prophet.label`, `sidequest.ww_belgaard.label`, `sidequest.ww_deus.label`, `t:signpost.ruins.label` e `t:signpost.granplace.label`. `original` preserva a fonte; `original_localizacao` conserva o texto oficial de comparação. Ambos entram nos termos de busca quando relacionados ao ponto. Os IDs de nomes genéricos foram escolhidos pelo rótulo, sem incorporar falas homônimas de diálogo.

O gerador conserva níveis e dependências publicadas: `notBefore`, `after`, `before`, **`notAfter`**, `weakBefore` e `during`. A inclusão de `notAfter` é necessária para não perder os avisos do torneio e dos vinhedos. Há avisos de subsolo, mergulho, serviço após resgate/libertação e saque condicionado à limpeza de base. Reginald recebe texto cauteloso: a própria fonte ressalva diferenças de versão, portanto não prometer bônus permanente ou corrida ilimitada.

As exclusões estão no JSON, com motivo e índice original. Oito entradas `entrance[23]` a `entrance[30]` representam dez acessos marcados como `notInGame`. `poi[1]` é uma fotografia que a fonte situa fora da área jogável, em `[5.5,4]`; não deve aparecer no terreno como um ponto acessível ou determinar novos limites. Isso resulta em nove entradas excluídas. Recursos naturais e mapas interiores não são selecionados; sua ausência não significa que inexistam no jogo.

## Vínculos ao guia e checklists

Os auxiliares existentes por marcador, passo, lista e item incorporam Toussaint em `pontosComVinculos`. A apresentação e o retorno ao mapa continuam nos componentes compartilhados. Nenhum vínculo preenche o checklist ou marca uma conquista automaticamente.

| Conteúdo | Destino verificado |
| --- | --- |
| 19 adversários | `baw-limpeza`, passo 5, cópia exata já existente da carta |
| Monnier / Nada tema, Skellige vale a pena | Mesmo passo e cartas iniciais cuja origem já identifica o baralho de Monnier |
| Aviso do torneio | Mesmo passo, separado da conclusão das 19 cartas |
| 14 pontos de diagramas e Lafargue | `baw-limpeza`, passo 4; escolas em `baw-diagramas` e 30 receitas individuais em `toussaint-receitas-grao-mestre` |
| Só pode haver um | `baw-limpeza`, passo 1, lista de virtudes e item Aerondight |
| Vire-se e encare o estranho | `baw-limpeza`, passo 4, oportunidade de generosidade |
| Corvo Bianco, baú e placa | `baw-limpeza`, passo 3, reformas existentes |
| Torneio de Guillaume | `baw-inicio`, passo 4, antes de Capture o castelo |
| Guerra dos Vinhos e infestações | `baw-inicio`, passo 5, lista e itens confirmados da cadeia |
| Hen Gaidth | `baw-finais`, passo 1; acesso dependente da rota, sem prometer todas as peças |
| Contratos, camerlengo, bases, fogueiras, cavaleiros, vinicultores e lutas | Novo passo 7 de `baw-limpeza`, exploração opcional |

Os seis passos anteriores de `baw-limpeza` mantêm seus números/âncoras. O passo 7 foi acrescentado ao fim, não inserido no meio. Ele orienta a consultar as **15 tarefas de Cavaleiro de aluguel no Diário**; 433 marcadores não são essas 15 tarefas. Ainda falta mídia instrutiva específica para o novo passo, registrada no índice; não reutilizar captura que indique outro local.

**Não inventar coordenadas dos destinos finais.** O ponto de Só pode haver um representa o aviso de Beauclair, não o eremita de Lac Célavy. O de Guillaume pode ser o aviso, não a tenda dos médicos. Lar, doce lar tem dois inícios publicados. O aviso de `gw_tournament` está perto da Ponte Plegmundo; Monnier está no início de `gw_fear`, em O Faisão. As descrições fazem essa distinção; não deslocar os pontos para aproximá-los do destino.

Os 19 adversários foram conferidos pela identidade do vendedor e pelas origens das cartas do checklist anterior. A numeração das cópias é a do aplicativo, que difere de `cards.js` da comunidade; esse arquivo também apresenta divergências de origem. **Não renumerar ou recriar itens salvos.** Exemplo: Francollarts permanece com a cópia 3 de Donzela Escudeira de Drummond, enquanto a estalagem da Cocatriz mantém a 2. O quadro completo das relações está em `recompensasDeGwent` no módulo editorial. As recompensas vêm da vitória, não do estoque das tavernas. O torneio e a coleta das 19 cartas são atividades diferentes. As cartas iniciais de Monnier continuam manuais; não aplicar o tratamento automático de Baralho inicial.

Os 14 recipientes de diagramas distribuem **30 receitas, seis de cada escola**: Gato, Grifo, Urso, Lobo e Mantícora. O checklist anterior por escola permanece e a revisão acrescenta **30 itens individuais**, definidos com os acessos em `receitas-grao-mestre-toussaint.json`. Os cartões levam às receitas exatas e cada item retorna ao recipiente correto. Não concluir a escola ou as receitas ao marcar um ponto; o aplicativo não conhece o inventário. Os 12 itens de Kaer Morhen não mudam. [Correspondências, fontes e progresso](receitas-e-descricoes-de-toussaint.md). Os pontos de Tesham Mutna e Hen Gaidth são equipamento coletado, não esses diagramas.

## Progresso, apresentação e desempenho

Todos os pontos possuem `expansao: 'Blood and Wine'`; `ePontoDeBloodAndWine` deriva o conjunto desse metadado. O cálculo dos grupos exclui ambas as expansões de Jogo base e omite grupos vazios. Não classificar por palavras do título ou coordenadas. Toussaint inteiro é a expansão, selecionada pela região, portanto não há novo botão de expansão nem contador Jogo base: 0 de 0. O botão HoS continua restrito ao continente. Filtros, busca e Ocultar concluídos não alteram o denominador 433.

Os IDs novos têm prefixo `toussaint-`, tipo adaptado e índices originais de entrada/posição, começando em 1. Não renumerar ao mudar títulos ou excluir entradas. Permanecem a chave única de mapa por perfil local/conta Steam, as migrações antigas e o progresso distinto dos checklists por plataforma/edição/conta. Nenhuma marcação antiga é convertida em conclusão de Toussaint.

**O motor e o CSS não foram alterados.** Permanecem reconciliação incremental por ID, recorte por área visível com margem `0.25`, preservação do ponto focado/selecionado, catálogo completo para busca/contadores, ícones compartilhados, sincronização em fim de movimento/zoom/resize e um único `requestAnimationFrame` pendente. Não restaurar limpeza/recriação completa, todos os ícones fora da tela ou laço permanente. Sem fades de tiles, `updateWhenZooming: false` e sombra somente em foco/seleção/hover. Não há nova afirmação de medição de CPU/FPS.

Cabeçalhos, capa do jogo à esquerda, arte panorâmica, indicador de progresso da platina e iniciar/desistir continuam compartilhados nas abas Mapa interativo e Guia de Platina. Não foram criadas capas regionais nem alterados seus arquivos/fontes. Preservar alinhamento vertical da primeira barra, filtros compactos arrastáveis, Todos em alternância, tela cheia, Centralizar, limite de afastamento, cartão sobre o terreno e créditos no canto inferior direito. Não restaurar plataformas/spoilers, acesso lateral ou Locais nesta região.

## Manutenção e arquivos

- `conteudo/mapa-toussaint.json`: catálogo incluído, quantidades, exclusões, condições e relações.
- `conteudo/localizacao-mapa-toussaint.json`: nomes selecionados e procedência.
- `conteudo/cartografia-toussaint.json`: limites, níveis e exceções PNG; somente metadados.
- `scripts/conteudo-mapa-toussaint.mjs`: categorias, textos, relações e recompensas.
- `conteudo/receitas-grao-mestre-toussaint.json`: 30 itens, 14 recipientes e acessos compartilhados pelo guia e pelo gerador.
- `conteudo/orientacoes-toussaint.json`: 26 missões, 15 caças ao tesouro e oito encontros com referências por atividade.
- `scripts/gerar-mapa-toussaint.mjs`: extração editorial das estruturas publicadas, sem copiar o motor externo.
- `src/mapa-do-witcher.ts`, `src/cartografia-do-witcher.ts` e `src/interface-do-mapa-witcher.tsx`: registros e contador.
- `src/capitulos-do-witcher.ts`: complemento do passo 4 e novo passo 7.
- `src-tauri/tauri.conf.json`: diretório remoto restrito e recurso de licença.
- `public/licencas/mapa-toussaint.txt`: atribuição e condições separadas por material.

Para preparar o conteúdo editorial a partir de cópias locais da revisão fixa:

```powershell
node scripts/gerar-mapa-toussaint.mjs .tmp/toussaint/dados-fonte.js .tmp/velen-novigrad/quests-complementar.js
```

Os argumentos são `mapdata-toussaint.js` e `quests.js`; sem argumentos, o gerador consulta os endereços fixados. `.tmp` é ignorada e pode não existir em outro checkout. O JSON final é versionado; não exigir geração em cada build ou importação pelo jogador. Não usar o gerador de outra região, que pode excluir `baw`: Blood and Wine é o escopo de Toussaint.

## Direitos, pendências e conferência futura

Dados adaptados sob **CC BY-NC-SA 4.0**, com atribuição, uso não comercial e compartilhamento pela mesma licença. Código comunitário, dados, nomes, terreno e ícones têm tratamentos separados. O motor continua sendo o Leaflet já integrado; não foi copiada a aplicação comunitária. Fontes factuais de Gwent, diagramas e missões foram consultadas para redação própria, sem copiar seus mapas, coordenadas, imagens ou roteiros. A lista está na [atribuição local](../public/licencas/mapa-toussaint.txt).

A arte pertence à CD PROJEKT RED. A montagem REDkit é de msinger; a extração original credita DesignGears e hhrhhr. Foram consultadas as [diretrizes de fãs](https://www.cdprojektred.com/pt-br/fan-content) e o [EULA do REDkit](https://store.steampowered.com/eula/2684660_eula_1), separadamente da licença comunitária. Não se estabeleceu autorização para redistribuir terreno/ícones no instalador. URLs remotas de revisão fixa preservam o modelo anterior, exigem internet e não equivalem a permissão. Nenhuma imagem foi baixada, espelhada ou incluída nesta etapa. Não prometer mapa offline nem uso comercial autorizado. Preservar créditos e aviso de projeto não oficial no painel recolhido e na licença.

Ficam para depois mapas de interiores/outros mundos, plantas, colmeias e tocos. Subsolo necessário aos pontos confiáveis continua representado na superfície com orientação, sem mapas internos. Cobertura adicional, mídia do passo 7, eventual checklist das 15 tarefas do camerlengo e conferência completa no jogo permanecem pendentes. O checklist das 30 receitas e as descrições adicionais já foram implementados na revisão vinculada acima, sem mudar os 19 adversários ou as marcações anteriores.

Na entrega editorial inicial, **não foram executados testes, TypeScript, Vite, Cargo, build, aplicativo, jogo ou medição de desempenho**. O debug de Toussaint foi gerado somente depois do pedido explícito, conforme registrado no início deste documento e em [Verificações](verificacoes-de-versao.md). A revisão atual de receitas e descrições não foi testada ou compilada. Geração editorial não é teste do aplicativo. Sem instalador, push ou publicação; não recompilar até novo pedido.

Roteiro reservado ao usuário após solicitar debug: selecionar Toussaint, conferir terreno/bordas em zoom e tela cheia, alinhamento dos pontos, filtro de infestações e busca com ícones. Conferir contador separado, Todos, Ocultar concluídos, persistência por perfil e progresso das regiões antigas. Abrir Gwent/diagramas/Aerondight/vinhedos nos dois sentidos, conferir os inícios de aviso e confirmar que marcar ponto não marca carta, receita ou conquista. Esse roteiro não autoriza testes pelo próximo chat.

## Commits locais

- `302a645` — dados, cartografia, nomes selecionados, geração editorial e atribuição.
- `0de3c52` — registro da quinta região, contador de Blood and Wine, vínculos e complemento do roteiro.

A documentação é registrada em commit separado. Esses commits não implicam testes, compilação ou publicação.
