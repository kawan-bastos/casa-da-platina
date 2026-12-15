# Receitas individuais e descrições de Toussaint

O build release da candidata v0.12.0 inclui esta revisão dos 30 itens e das orientações do mapa. Não foram executados testes nem conferida a apresentação no aplicativo; a compilação não confirma os vínculos em uso. [Registro do build](verificacoes-de-versao.md#candidata-v0120-beta-para-windows). A declaração de ausência de compilação abaixo descreve o momento da revisão editorial.

Revisão de 15 de dezembro de 2026, **sem testes e sem compilação**, a pedido do usuário. Complementa [Toussaint](mapa-de-toussaint.md), [Sistema de mapas](sistema-de-mapas.md) e [Desempenho](desempenho-dos-mapas.md). Preserva os **433 marcadores**, suas coordenadas, IDs, condições, categorias e exclusões. Não acrescenta interiores, outros mundos, plantas, colmeias, tocos, imagens ou novas posições.

## Checklist das 30 receitas

`conteudo/receitas-grao-mestre-toussaint.json` é a fonte única das receitas, descrições de acesso e vínculos. Cada entrada usa o `id` do recipiente em `mapdata-toussaint.js`, revisão **`76f436674a51e2b5a620d09ec82416b6f3ee7ee9`**. `peca_fonte` conserva a identidade publicada em `items`; a escola e o grau vêm de `school` e `upgrade`. Não deduzir receitas pela distância entre ícones.

A lista **Receitas de grão-mestre de Toussaint · coleta individual**, ID **`toussaint-receitas-grao-mestre`**, pertence a **Blood and Wine** e tem 30 itens manuais: armadura, botas, manoplas, calças, espada de aço e espada de prata de cada uma das cinco escolas. Nenhum item usa `automatico`. Essa coleção cobre as cinco caçadas de Lafargue já representadas no mapa; não pretende incluir toda receita de fabricação do jogo ou de outras escolas.

| Recipiente na fonte | Escola | Receitas relacionadas |
| --- | --- | --- |
| `grandmasterFelineArmorDiag` | Gato | Armadura, quadro da Villa Vedette |
| `grandmasterFelineDiags1` | Gato | Manoplas e duas espadas, bolsa nas Covas de Brume |
| `grandmasterFelineDiags2` | Gato | Botas e calças, fogueira das Ruínas do Palácio de Arthach |
| `grandmasterGriffinDiags1` | Grifo | Armadura, calças e espada de prata, laboratório sob o Castelo do Monte da Garça |
| `grandmasterGriffinDiags2` | Grifo | Botas, manoplas e espada de aço, baú sob a escada do Forte Ussar |
| `manticoreArmorDiag` | Mantícora | Armadura, oração de Merten na parede da caverna |
| `manticoreGauntletsDiag` | Mantícora | Manoplas, lago a nordeste da Fazenda Basane |
| `manticoreSilverSwordDiag` | Mantícora | Espada de prata, pequeno baú ao fim da caverna de alucinações |
| `manticoreSteelSwordDiag` | Mantícora | Espada de aço, cela da torre de Bastoy |
| `manticoreDiags` | Mantícora | Botas e calças, caixinha no pedestal do Templo de Lebioda |
| `grandmasterUrsineDiags1` | Urso | Armadura, manoplas e espada de prata, porão em Flovive |
| `grandmasterUrsineDiags2` | Urso | Botas, calças e espada de aço, corpo na caverna a noroeste de Flovive |
| `grandmasterWolvenDiags1` | Lobo | Manoplas e duas espadas, restos do bruxo em Termes |
| `grandmasterWolvenDiags2` | Lobo | Armadura, botas e calças, bolsa em Termes |

Os IDs começam com **`toussaint-receita-grao-mestre-`**, seguidos de `gato`, `grifo`, `manticora`, `urso` ou `lobo`, e da peça: `armadura`, `botas`, `manoplas`, `calcas`, `espada-aco` ou `espada-prata`. Não alterar esses IDs em futuras revisões de título ou orientação. Várias receitas do mesmo recipiente retornam ao mesmo marcador; não multiplicar ícones para representar cada item.

## Integração, apresentação e progresso

`src/guia-do-witcher.ts` monta os 30 itens a partir do mesmo JSON usado pelo módulo editorial do mapa. A lista usa os componentes de checklist existentes e aparece no grupo **Blood and Wine**. O capítulo **Limpeza de Blood and Wine**, `baw-limpeza`, recebe a lista em `etapa.listas` e nos **Colecionáveis deste capítulo**. O passo 4 explica a conferência individual. Não foram renumerados os sete passos ou removidos o checklist anterior e suas âncoras.

O mapa conserva a lista agregada **`baw-diagramas`**, seus cinco itens de escola e `diagrama-equipar`, com todas as marcações anteriores. Cada ponto de coleta mantém o vínculo à escola e acrescenta somente as receitas daquele recipiente em `guia.itens`. Lafargue e o início das caçadas oferecem as duas listas. Os auxiliares já existentes em `mapa-do-witcher.ts` fornecem o retorno do item à posição original. O link de mapa fica fora do rótulo do checkbox; navegar não marca a receita.

Não há conversão de marcações antigas. O aplicativo não sabe quais receitas estavam no inventário quando alguém concluiu um marcador ou marcou a escola. Os 30 itens novos começam sem conclusões próprias; o jogador deve conferir a fabricação e marcar cada um. Também não há sincronização automática entre receitas individuais, escola agregada, fabricação, equipamento, marcador ou conquista Steam.

O checklist mantém o progresso existente por jogo, plataforma/edição e conta. O mapa continua único entre plataformas e separado por perfil local/conta Steam. Nenhuma chave, migração, marcação antiga, carta ou receita de Kaer Morhen foi alterada. O contador continua **Blood and Wine: N de 433**, não N de receitas ou requisitos da platina base.

## Descrições revisadas

`conteudo/orientacoes-toussaint.json` reúne **49 orientações de atividades por identidade da fonte**: 26 missões, 15 caças ao tesouro e oito encontros. Os inícios múltiplos de algumas missões compartilham orientação, sem compartilhar automaticamente conclusão. O catálogo de receitas fornece outras 14 orientações específicas de coleta. Os dois arquivos são conteúdo editorial local, não novos motores ou tarefas de atualização em execução.

As missões antes genéricas passam a explicar quem procurar, qual pista seguir, quando salvar e como conferir: árvore de Jacob, banco Cianfanelli, pintor, cerimônia de Doren Alma, família de Hugo, barbeiro, Marlene, prisão, sarcófagos, lutas, os cinco vinicultores e os seis registros da obra de Lebioda. As instruções específicas já publicadas para Aerondight, torneio, mutações, vinhedos, Corvo Bianco, Gwent e contratos foram mantidas.

As 15 caças distinguem documento inicial, chave e tesouro final. Não mover um início para o destino nem inventar coordenadas de objetivos intermediários. A orientação de Selina explica a ligação entre catacumbas, Bruce e baú sem afirmar que todos estão na posição do marcador. Receitas culinárias de Trastamara/Danamebi não são misturadas às 30 receitas de equipamento.

Os encontros recebem contexto de campanha e condições de presença. A interação com grãos tem ressalva de versão: a referência do item relata falha de coleta antes do patch 4.0, enquanto referências gerais antigas o classificam como conteúdo cortado. O ponto e o contador foram preservados; não prometer disponibilidade em toda edição, usar console/mod ou atribuir requisito de platina. Guillaume/Vivienne continuam condicionados ao torneio e à campanha.

Há uma diferença documental de prazo em **`grist`**: o catálogo comunitário usa `after: mainquest.cage` e `before: mainquest.wine`; o guia factual encerra a janela no fim da missão principal intermediária. A descrição recomenda investigar **logo após A gaiola do louco, antes da missão principal seguinte**. Os metadados e avisos anteriores do gerador foram preservados; não afirmar que o aviso mais tardio permite adiar com segurança. Não houve percurso no jogo para resolver a divergência.

## Fontes e direitos

A correspondência de posições/receitas continua sob **CC BY-NC-SA 4.0**, com atribuição comunitária preservada em [mapa-toussaint.txt](../public/licencas/mapa-toussaint.txt). Código, dados, nomes oficiais e arte têm condições separadas. As orientações são redação própria, usando apenas fatos; não foram importados roteiros, mapas, coordenadas, capturas ou vídeos dos sites consultados.

As páginas por escola do GameBanshee e a revisão comunitária identificam as peças. As páginas de Toussaint norte/sul esclarecem acessos. Para Mantícora e Lobo, foram consultadas também as demonstrações textuais de [Mantícora no VULKK](https://vulkk.com/2023/02/16/how-to-get-the-grandmaster-manticore-gear-in-the-witcher-3/) e [Lobo no VULKK](https://vulkk.com/2023/02/08/how-to-get-the-grandmaster-wolven-gear-in-the-witcher-3-wolf-school-set/), sem copiar suas imagens. A lista completa acompanha `fontes_editoriais` no JSON de receitas.

Cada orientação adicional registra sua referência: `referencia` é resolvida contra `raiz_das_referencias`, ambas em `orientacoes-toussaint.json`; `referencia_comunitaria` aponta ao bloco da revisão fixa e `referencia_adicional` é um endereço completo. O GameBanshee fornece os fatos das missões/tesouros; o catálogo e o idioma comunitários dão as condições dos encontros. A referência adicional de grãos está na [Witcher Wiki](https://witcher.fandom.com/wiki/Grain_cup), e a do anel no [registro de atividades](https://deciphered.dev/apps/witcher3/). As ressalvas não autorizam redistribuição de suas mídias.

Nenhuma arte, capa, tile ou ícone foi acrescentado. Permanecem as URLs remotas, o catálogo JPG/PNG, os limites 144 × 144, nativos 2–6, máximo visual 6, a CSP e as limitações de autorização descritas em [Toussaint](mapa-de-toussaint.md#direitos-pendências-e-conferência-futura). Não prometer arte offline ou permissão de redistribuição no instalador.

## Manutenção e estado da entrega

Para alterar uma receita, acesso ou relação, editar primeiro `receitas-grao-mestre-toussaint.json`. Para editar uma atividade específica, usar `orientacoes-toussaint.json`, preservando o nome original da chave. `scripts/conteudo-mapa-toussaint.mjs` consome ambos; `scripts/gerar-mapa-toussaint.mjs` prepara o JSON final incluído:

```powershell
node scripts/gerar-mapa-toussaint.mjs .tmp/toussaint/dados-fonte.js .tmp/velen-novigrad/quests-complementar.js
```

Os argumentos são cópias locais de `mapdata-toussaint.js` e `quests.js` da revisão fixa; sem argumentos, o gerador busca as URLs fixadas. `.tmp` é ignorada e pode não existir em outro checkout. Não exigir geração em cada build, importação ou pacote manual pelo jogador.

A geração foi executada como preparação editorial, mantendo 433 pontos e nove entradas excluídas. **Nenhum teste, TypeScript, Vite, Cargo, build, abertura do aplicativo, visita ao jogo ou medição foi executado nesta revisão.** Não houve push, publicação ou instalador. O último debug foi solicitado antes dela: Vite **166 módulos/2,07 s**, Tauri **`dev [unoptimized + debuginfo]`/12,82 s**, sem testes. Ele já contém Toussaint inicial, mas ainda não os 30 itens individuais e as novas descrições. Compilar novamente somente quando o usuário pedir; usar debug.

O motor visual e os estilos permanecem intactos: reconciliação por ID, ícones compartilhados, recorte da área visível com margem, catálogo completo para busca/contadores e sincronização sem laço permanente. Os novos textos não acrescentam efeitos, consultas remotas ou criação de todos os ícones fora da tela. As capas e cabeçalhos continuam compartilhados.

Conferência futura reservada ao usuário: abrir a lista no grupo Blood and Wine e na coleção do capítulo; seguir cada receita até um dos 14 pontos e retornar ao item certo. Conferir várias receitas no mesmo recipiente, marcação independente, recuperação por plataforma/conta, preservação das escolas e dos pontos antigos, cartas sem renumeração e ausência de mudanças na navegação/zoom/filtros. Este roteiro não autoriza sua execução pelo próximo chat.

Ainda ficam para depois interiores, outros mundos, plantas, colmeias e tocos. Mídia específica do passo 7 e eventual checklist das 15 tarefas do camerlengo não foram incluídos nesta revisão. O checklist das 30 receitas e os textos adicionais estão implementados; conferir todos os acessos no jogo continua pendente.

## Commits locais

- `20badfc` — catálogo das 30 receitas, 49 orientações, vínculos dos recipientes, geração editorial e atribuição.
- `a3418ea` — checklist de Blood and Wine, coleção do capítulo e orientação do passo 4.

A documentação é registrada em commit separado. Esses registros não implicam testes, compilação ou publicação.
