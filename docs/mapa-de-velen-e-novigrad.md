# Velen e Novigrad: primeira etapa

Implementação iniciada em 14 de dezembro de 2026, seguindo [Sistema de mapas](sistema-de-mapas.md). Velen e Novigrad, incluindo Oxenfurt, compartilham um único terreno na fonte comunitária. A interface oferece **Velen e Novigrad** no mesmo seletor de **Pomar Branco**, dentro de **The Witcher 3 → Mapa interativo**. Não são criados mapas por plataforma, acesso lateral, outra página ou importação manual.

Esta etapa está no código-fonte e ainda não foi compilada nem testada. O usuário assumiu os testes; não executar suítes, abrir a janela ou compilar por iniciativa própria. A próxima compilação deve ser debug, somente quando solicitada. O executável debug entregue antes desta alteração ainda não contém Velen e Novigrad.

## Conteúdo incluído

Foram adaptadas as 469 posições do conjunto base `mapdata-velen.js`, na revisão `437241a978a13a1ca9114301d9ef887fadf4f260`. Não foram acrescentadas coordenadas, removidos pontos dessa tabela nem deduzidas posições a partir de imagens. Cada posição conserva sua coordenada e a referência ao grupo/índice original.

| Categoria apresentada | Pontos |
| --- | --- |
| Gwent | 45 |
| Locais de Poder | 8 |
| Viagem rápida | 97 |
| Tesouros: guardados, escondidos, contrabandistas e despojos | 57 |
| Colecionáveis e descobertas: 30 posições de equipamento e quatro locais de interesse | 34 |
| Ninhos de monstros | 23 |
| Tocas de monstros | 4 |
| Contratos e avisos | 18 |
| Pessoas em perigo | 5 |
| Acampamentos de bandidos | 22 |
| Locais abandonados | 10 |
| Entradas e cavernas | 24 |
| Portos | 11 |
| Comércio e serviços | 111 |
| **Total** | **469** |

Contratos e avisos corresponde aos **quadros**, não a 18 alvos de contrato confirmados. O cartão explica que concluir o ponto registra a visita ao quadro, sem concluir os contratos. Não inventar os locais de monstros ou contratantes a partir dessas placas.

Os quatro locais de interesse da fonte identificam residências de Triss, Dandelion/Zoltan e Keira, além do Hospital Vilmerius. Os textos originais desses quatro pontos estão incompletos (`todo`); a adaptação informa a limitação em vez de criar instruções ausentes. O vínculo editorial com o roteiro é separado dessa descrição comunitária.

As descrições em português são curtas, com instruções de coleta, uso dos serviços e condições de acesso que a fonte fornece. Foram adaptadas as instruções disponíveis de diagramas, os estoques específicos de mercadores e os avisos sobre resgate, libertação de área e personagens que deixam o local. Níveis citados são históricos da fonte e pedem confirmação na partida. Não afirmar que a tabela cobre todo conteúdo da edição atual.

Os nomes de lugares receberam traduções editoriais. Os nomes originais continuam em `titulo_original` e `termos_busca`, pesquisáveis sem acentos ou distinção de maiúsculas. A conferência integral com os nomes oficiais pt-BR está pendente. Não trocar um ID quando corrigir a grafia de um nome.

## Fontes e escolha do conjunto base

- [Tabela de Velen e Novigrad](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-velen.js): posições, tipos e parâmetros da região.
- [Textos de Velen](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/locales/en/v.json) e [textos comuns](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/locales/en/general.json): nomes, funções, equipamentos, avisos e descrições de referência.
- [shared.js](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/shared.js): nomes e dimensões dos PNGs de ícones.
- [custom.js](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/custom.js): seleção de `CRS.Simple` para Velen e uso de TMS.
- [Tiles de Velen](https://github.com/witcher3map/witcher3map-maps/tree/df7fa74609df7587afc324e569d2574cf5b4f1ec/velen): terreno nas revisões já adotadas pelo projeto.

O projeto também tem `mapdata-hos_velen.js` e terreno `hos_velen`; seu carregador seleciona esse conjunto expandido na página de Velen. Nesta primeira etapa, a adaptação escolhe explicitamente **`mapdata-velen.js` + tiles `velen`**, para não incluir os pontos exclusivos de Hearts of Stone sem revisão própria. Não misturar os nomes das pastas ou trocar a tabela silenciosamente. Skellige, Kaer Morhen, Toussaint e expansões adicionais permanecem fora desta entrega.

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

O contador é **da região selecionada**: `N de 58` em Pomar Branco ou `N de 469` em Velen e Novigrad. Ele não depende das categorias visíveis nem soma as duas regiões. Os 527 IDs dos dois conjuntos podem coexistir na mesma chave de perfil, mas a interface não apresenta 527 como o total de uma região.

As chaves permanecem `mapa-the-witcher-3-unico-local` e `mapa-the-witcher-3-unico-conta-ID`. Nenhuma marcação, chave ou ID de Pomar Branco foi substituído. A migração antiga continua limitada às origens de Pomar Branco e preserva o marco já salvo. Os pontos novos têm IDs `velen-TIPO-GRUPO-COORDENADA`, com tipo adaptado ao português e índices da revisão fixada; não colidem com o prefixo `pomar-`.

A conclusão individual continua sendo um `item_de_lista` com o ID do marcador. Não marcar ao abrir o cartão, ler uma conquista Steam ou alterar o checklist. O mapa não detecta visitas/coletas. O perfil da conta continua isolado do perfil local e de outras contas; guia e checklists mantêm suas regras por plataforma/edição.

## Vínculos editoriais desta etapa

| Entrada explícita da fonte | Passo existente | Lista relacionada |
| --- | --- | --- |
| Jogador de Gwent Barão Sanguinário | Velen, passo 1 | Cartas e eventos de alto risco |
| Residência de Keira Metz | Velen, passo 2 | Aliados de Kaer Morhen |
| Residência de Dandelion e Zoltan | Novigrad, passo 3 | Cartas e eventos de alto risco |
| Torneio de Gwent do Passiflora | Novigrad, passo 5 | Torneio do Passiflora |

As posições são as da fonte, comparadas com os personagens e locais descritos em `src/capitulos-do-witcher.ts`. Os links são pontos de referência para o roteiro, não garantia de que um NPC estará sempre presente ou de que toda a missão se resolve naquele ponto. Nenhuma nova missão foi colocada por aproximação na residência de um personagem.

Os passos recebem alvos `guia-etapa-CAPITULO-passo-N`, preservando os alvos anteriores de Pomar Branco. Os quatro passos e as listas correspondentes oferecem links de volta ao marcador. Os quadros de Velen não reutilizam o vínculo de Demônio do Poço; as relações de Pomar Branco são aplicadas somente ao prefixo `pomar-`.

## Arquivos e manutenção

Commits locais desta implementação: `ca75677` adapta dados, gerador e atribuição; `ec371b9` integra a cartografia plana, seleção e progresso por região, vínculos e detalhes editoriais. Nenhum deles representa uma validação visual ou um build aprovado.

- Dados: `conteudo/mapa-velen-novigrad.json`.
- Gerador: `scripts/gerar-mapa-velen-novigrad.mjs`; traduções e descrições: `scripts/textos-velen-novigrad.mjs`.
- Cartografia: `src/cartografia-do-witcher.ts` e `src/mapa-da-regiao.tsx`.
- Integração: `src/mapa-do-witcher.ts`, `src/mapas-do-jogo.tsx`, `src/interface-do-mapa-witcher.tsx` e `src/guia-do-piloto.tsx`.
- Atribuição: `public/licencas/mapa-velen-novigrad.txt`, incluída também em `bundle.resources`.
- CSP: permissão específica para a pasta remota `velen` na revisão fixada em `src-tauri/tauri.conf.json`; sem liberar indiscriminadamente outras origens.

Para uma futura atualização editorial, o gerador aceita a consulta da revisão fixada ou três arquivos locais como argumentos: tabela JavaScript, `v.json` e `general.json`, nessa ordem. Ele extrai somente os dados em contexto isolado e gera o JSON incluído; não baixa imagens, não instala pacotes e não é executado no computador do jogador. Gerá-lo nesta etapa foi preparação de conteúdo, não execução de testes. Ao corrigir um texto, atualizar o arquivo editorial e regenerar, preservando os índices/IDs publicados.

## Direitos e limitações

Os READMEs dos dois repositórios e as [diretrizes oficiais](https://www.cdprojektred.com/pt-br/fan-content), junto ao [Contrato de Usuário](https://regulations.cdprojektred.com/pt-br/user_agreement), foram consultados em 14 de dezembro. A distinção adotada em Pomar Branco permanece: dados adaptados sob CC BY-NC-SA 4.0; código do aplicativo e Leaflet com suas próprias licenças; arte, terreno e ícones pertencem à CD PROJEKT RED. A capa existente não foi alterada nem substituída.

Não foi estabelecida autorização para empacotar os tiles/ícones extraídos ou explorá-los comercialmente. A fonte declara uso sem permissão específica; o carregamento remoto não concede autorização. Esta etapa mantém referências remotas, atribuição e aviso de independência em Fontes e licença, sem novos recursos de arte no instalador. O arquivo local de atribuição remete ao texto integral CC que já acompanha Pomar Branco. Não apresentar esta decisão técnica como liberação jurídica para distribuição pública.

Pendem a compilação debug quando solicitada pelo usuário, o ensaio visual de alinhamento/zoom/troca de região, a persistência na janela, os vínculos por teclado, os nomes oficiais pt-BR e a conferência presencial dos pontos no jogo. Os resultados antigos de Pomar Branco não validam Velen e Novigrad. Nenhum teste, build, instalador, push ou publicação foi executado nesta etapa.
