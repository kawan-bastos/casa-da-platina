# Mapa de Pomar Branco

Primeira etapa, consultada e implementada em 6 de dezembro de 2026. Abra **Mapas Interativos → The Witcher 3 → Abrir Pomar Branco**, ou o link **Mapa interativo · Pomar Branco** na ficha do jogo. Não é necessário importar um pacote. Só Pomar Branco está incluído.

A carta local é um esquema de posições relativas com placas de referência. Não representa a cartografia, as estradas, os rios ou o relevo do jogo. A arte extraída não foi incluída porque as fontes não estabelecem autorização suficiente para distribuí-la no instalador. O esquema e a lista continuam funcionando offline.

## Conteúdo e fontes

O [Witcher 3 Map](https://github.com/witcher3map/witcher3map) usa JavaScript, jQuery, Leaflet, tabelas de pontos em `assets/scripts/custom/mapdata-*.js` e textos separados em `assets/locales/`. Pomar Branco usa a projeção padrão Mercator; o CRS simples é aplicado a outras regiões em `custom.js`. O [repositório das cartas](https://github.com/witcher3map/witcher3map-maps) mantém tiles PNG, gerados com gdal2tiles e consumidos como TMS. Esses tiles não foram baixados para esta entrega.

Os [dados originais](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-white_orchard.js) e os [textos de referência](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/locales/en/w.json) estão fixados na revisão `437241a978a13a1ca9114301d9ef887fadf4f260`. O conjunto incluído guarda coordenadas originais e referência à entrada de origem, além das posições convertidas.

Há 58 marcadores: seis Locais de Poder (cinco sinais, Quen repetido), Aldert, Elsa, Bram, dois diagramas da Escola da Víbora, caveira de cristal, campo de batalha, tesouros, ninhos, acampamentos, locais abandonados, dez placas de viagem, entradas e serviços. A categoria de contratos leva ao quadro que inicia Demônio do Poço, com instruções para a investigação. Duas entradas editoriais de missões usam as posições dos serviços de Willis e Tomira, conferidas no [GameBanshee](https://www.gamebanshee.com/thewitcher3/walkthrough/location-whiteorchard.php) e no [Guides4Gamers](https://guides4gamers.com/witcher-3-wild-hunt/maps/white-orchard/). A fonte comunitária traz duas posições quase coincidentes para a pedra de amolar junto à forja; foi mantida uma, alinhando o total a três pedras. Não foram inventadas coordenadas de outros NPCs, objetivos ou baús.

As descrições em português foram redigidas para esta adaptação. A placa mais próxima e a direção aproximada são calculadas em linha reta, sem representar um caminho transitável. Os nomes de placas traduzidos servem como orientação e ainda precisam de conferência integral da localização brasileira da edição instalada. Não se afirma cobertura completa das missões, de cada baú ou das diferenças de patch. Não houve campanha jogada para validar presencialmente os 58 pontos.

## Direitos por material

| Material | Condição encontrada e decisão |
| --- | --- |
| Código do projeto comunitário | O README declara CC BY-NC-SA 4.0 para o projeto; não há uma licença permissiva de código separada. Nenhum motor, script, CSS ou biblioteca dele foi incorporado ao aplicativo. O motor Leaflet já existente foi adaptado. A biblioteca mantém sua licença própria incluída. |
| Contribuições e dados de marcadores | Adaptados sob CC BY-NC-SA 4.0, de untamed0, mcarver e colaboradores. Créditos, revisão, alterações e licença constam no JSON, na interface e no arquivo local de licença. A licença abrange os direitos licenciáveis pelos contribuidores e não transfere direitos de terceiros. Estes dados e a carta esquemática são materiais separados do código GPL do aplicativo. Não devem ser usados comercialmente; adaptações distribuídas permanecem sob a mesma licença. |
| Textura/cartografia extraída do jogo | O README do repositório de tiles, revisão `df7fa74609df7587afc324e569d2574cf5b4f1ec`, atribui à CD PROJEKT RED e declara uso sem permissão específica, citando um contrato antigo. Não incluída nem carregada remotamente como substituto da autorização. DesignGears e hhrhhr são creditados na fonte pela extração. |
| Ícones e logotipo de The Witcher 3 Map | Identificados no README como propriedade da CD PROJEKT RED e usados sem permissão específica. Não incluídos. Os pontos usam círculos desenhados pelo Leaflet. A arte de cabeçalho da ficha continua sendo a já cadastrada no projeto. |
| Carta esquemática local | Desenho vetorial original, baseado nas posições comunitárias; sem textura, ícones, relevo ou traçado copiado do jogo. Distribuída sob CC BY-NC-SA 4.0 junto aos dados adaptados. |

As [diretrizes oficiais de conteúdo de fãs](https://www.cdprojektred.com/pt-br/fan-content) exigem independência visível, proíbem uso comercial e restringem incorporação em produtos de terceiros. O [Contrato de Usuário atual](https://regulations.cdprojektred.com/pt-br/user_agreement), vigente desde 9 de setembro de 2026, remete às diretrizes. A citação antiga do README não comprova permissão atual para empacotar os recursos extraídos. O [contrato específico de The Witcher 3](https://regulations.cdprojektred.com/pt-br/witcher3) e os [termos do centro de imprensa](https://regulations.cdprojektred.com/en/press_regulations) não estabelecem nesta investigação uma licença geral para redistribuir os tiles ou ícones extraídos. A versão com cartografia oficial depende de autorização adequada do titular. As condições foram verificadas documentalmente; este registro não substitui uma autorização do titular.

## Progresso e navegação

O mapa reutiliza `MapasDoJogo` e `MapaDaRegiao`, com imagem local e conclusão individual opcionais; pacotes de mapas antigos mantêm seus vínculos. Cada ponto usa `item_de_lista` no banco SQLite existente, em uma chave própria `mapa-the-witcher-3-*`. Steam separa conta identificada e perfil local sem conta; Xbox e cada edição PlayStation têm chaves próprias. A troca de conta remonta o controle, impedindo exibir ou gravar marcações do perfil anterior no novo. As marcações ficam preservadas no perfil anterior e não são transferidas automaticamente. O backup existente inclui esses registros.

Pontos do mapa, checklists do guia e conquistas são independentes. Há links para o passo exato de Gwent, Locais de Poder e contrato, além das cópias de cartas e do contrato no checklist. Os passos e as listas correspondentes oferecem retorno ao mapa. Uma visita ou coleta não é detectada, e nenhuma conquista Steam conclui pontos individuais. A seleção de plataforma reutiliza a preferência da ficha/guia.

Descobertas, tesouros, missões e contratos ficam ocultos no modo sem spoilers, inclusive na busca e na contagem. O modo baseado no progresso usa a etapa salva do guia da plataforma selecionada. Os demais pontos mostram orientação sem revelar desfechos. A lista de botões oferece alternativa por teclado aos pontos desenhados em canvas. O mapa permite setas e zoom pelo teclado quando focado; busca, categorias, marcações e links usam controles nativos.

## Manutenção e ensaio

Para regenerar os dados e a carta: `node scripts/gerar-mapa-pomar-branco.mjs`. O script consulta apenas a revisão fixada dos marcadores. Pode receber um arquivo original local como argumento para gerar sem rede. A execução não é necessária para usar o mapa distribuído.

Teste a busca por `Quen`, confira os dois pontos, conclua só um e ative **Ocultar concluídos**. Reabra o app e confira a persistência. Troque Steam, Xbox e PS4/PS5; confirme a independência. Na Steam, confira também duas contas reconhecidas pelo rastreador e o perfil local sem conta. Ative os três modos de spoilers e teste o link do contrato antes/depois da revelação. Abra o passo pelo mapa, volte pelo link do passo e teste os links individuais das cinco compras de Elsa e de Zoltan. Uma busca sem correspondência deve informar resultado vazio. Ao indisponibilizar a carta, os marcadores e o botão para tentar novamente permanecem acessíveis.

Consulte os resultados efetivamente executados em [Verificações de versão](verificacoes-de-versao.md). Permanecem pendentes a validação presencial no jogo, a localização integral dos nomes de placas, o inventário completo de missões e o uso de cartografia oficial autorizada.

![Mapa no executável Windows, com a carta esquemática, categorias e 58 marcadores no modo completo.](capturas/mapa-pomar-branco.png)
