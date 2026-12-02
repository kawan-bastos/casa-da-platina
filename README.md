# Casa da Platina

> Todas as conquistas. Nenhuma barreira.

<!-- Adicione a imagem-conceito em docs/assets/home-preview.png e descomente a linha abaixo quando ela estiver no repositório. -->
<!-- ![Conceito visual da tela inicial da Casa da Platina](docs/assets/home-preview.png) -->

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-orange)
![Licença](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-blue)
![Plataforma inicial](https://img.shields.io/badge/plataforma-Windows-blue)

**Casa da Platina** é um aplicativo gratuito e de código aberto para Windows, com um catálogo online de jogos. A proposta é ajudar quem quer platinar ou chegar a 100% de conquistas reunindo guias, mapas interativos, checklists, alertas de perdíveis, vídeos e progresso pessoal em um só lugar. A versão oficial será gratuita, sem anúncios, assinaturas ou recursos premium.

> A v0.7.0 está em desenvolvimento. O catálogo automático e as conquistas de **The Witcher 3** foram testados com dados reais em desenvolvimento. A configuração dos serviços online para o instalador público e a validação em um perfil Windows limpo ainda estão pendentes. [Status da validação](docs/ux-v0.7.0.md#pendências-para-distribuição)

## Por que o projeto existe?

Completar um jogo costuma exigir consultar vários sites, vídeos, mapas e listas de conquistas. O Casa da Platina pretende reduzir essa fragmentação, organizando os recursos necessários para que o jogador saiba o que fazer a seguir e acompanhe sua própria jornada sem perder atividades importantes.

O foco é ajudar a concluir jogos, não construir uma rede social, ranking competitivo ou vitrine de perfis.

## Desenvolvimento e aprendizado

A Casa da Platina é meu primeiro projeto voltado para um público amplo. Ainda estou ganhando experiência em desenvolvimento e design, e o aplicativo também é meu projeto de estudo. Conforme aprendo, volto às decisões anteriores, corrijo problemas e melhoro as partes que já funcionam.

O design e a maior parte do desenvolvimento do aplicativo vêm sendo feitos com o auxílio de inteligência artificial. Uso essas ferramentas para explorar ideias e construir o app enquanto aprendo a entender, revisar e testar as mudanças.

Algumas telas das primeiras versões podem ter a aparência genérica de interfaces feitas com IA. Quero dar mais identidade à Casa da Platina com o tempo, refinando o visual, os textos e a navegação a partir do que eu aprender e do retorno de quem usar o aplicativo.

## Funcionalidades planejadas

- Expansão do catálogo de mapas com conteúdo de jogos cuja licença possa ser verificada.
- Curadoria de guias externos e vídeos incorporados por meios autorizados.
- Infraestrutura para traduções da interface.

## Experiência do jogador

Ao instalar e abrir a Casa da Platina com internet, o jogador encontra uma seleção de jogos no **Início**, junto com os guias publicados em destaque. O **Catálogo** já abre com jogos disponíveis e traz mais títulos conforme a pessoa navega ou pesquisa. O app consulta uma base de jogos existente pela internet e preenche essas telas automaticamente, sem exigir conta no provedor, chave de API ou importação de arquivos pelo jogador.

Cada jogo tem uma página com informações, conquistas quando disponíveis e o estado do guia. Os guias serão publicados aos poucos e vinculados aos jogos que já estão no catálogo. Quando houver um guia publicado, o jogador pode abri-lo pela página do jogo. Os demais jogos mostram **Guia em criação** quando houver trabalho em andamento ou **Guia ainda indisponível**. Os créditos da fonte ficam nos detalhes do jogo, respeitando as condições de atribuição de cada provedor. [Revisão do Início](docs/ux-v0.7.0.md#revisão-do-início)

### Conexão e infraestrutura

O programa é instalado no computador. A experiência principal depende de internet para carregar o catálogo, buscar jogos e consultar os serviços de dados. O progresso e as preferências são salvos no dispositivo, e o jogador pode exportar um arquivo de backup.

A meta é evitar servidor dedicado e custo fixo de infraestrutura. O aplicativo usa APIs externas. Quando uma delas exige uma credencial confidencial, um serviço gerenciado pode fazer a consulta e manter a chave fora do instalador. A configuração desses serviços para a distribuição pública ainda está em avaliação.

## Princípios

| Princípio | Compromisso |
| --- | --- |
| Gratuito | Nenhuma funcionalidade da versão oficial será bloqueada por pagamento. |
| Open source | O código original usa a GPLv3 e aceita forks e contribuições. |
| Catálogo online | O app carrega os jogos automaticamente pela internet. |
| Privacidade | O catálogo pode ser usado sem cadastro. O progresso é salvo no dispositivo. A integração opcional com a Steam consulta apenas os dados públicos autorizados pelo jogador. |
| Comunidade | Contribuições de código, traduções, guias e correções serão incentivadas. |
| Curadoria responsável | Conteúdos externos respeitarão as licenças, autorizações e créditos aplicáveis. |
| Independência | As fontes de jogos e conquistas podem ser substituídas. O acesso ao catálogo independe de um perfil Steam vinculado. |

## Tecnologias em uso e planejadas

| Camada | Tecnologia |
| --- | --- |
| Interface | React, TypeScript, Vite e CSS |
| Desktop | Tauri, Rust para operações nativas |
| Catálogo online | API da IGDB no piloto da v0.7.0, consultada pelo serviço do catálogo |
| Armazenamento | SQLite para progresso, preferências e dados já salvos no dispositivo |
| Mapas | Leaflet, coordenadas não geográficas e recursos licenciados |
| Conteúdo | Pacotes versionados e validados para preparar, testar e distribuir guias e mapas |
| Integração Steam | Steam Web API por um proxy independente e experimental em Node.js 24 |
| Testes | Testes Rust e Node.js, além da verificação na janela nativa |
| Automação | GitHub Actions |
| Distribuição | GitHub Releases |

A prioridade é Windows. Linux e macOS poderão ser incorporados após validação. Android e iOS serão avaliados posteriormente.

## Roadmap

### Histórico do desenvolvimento

- [x] `v0.1.0` — Fundação do aplicativo para Windows.
- [x] `v0.2.0` — Catálogo e gerenciamento local de pacotes de jogos.
- [x] `v0.3.0` — Modo Platina com roteiros, progresso local, alertas e controle de spoilers.
- [x] `v0.4.0` — Integração opcional e experimental com Steam, validada com respostas simuladas.
- [x] `v0.5.0` — Mapas interativos com camadas, busca, progresso compartilhado e controle de spoilers.
- [x] `v0.6.0` — Backup e recuperação, atualizações seguras e gerenciamento de armazenamento.

### Em andamento

- [ ] `v0.7.0` — Refinar a experiência, o design, a acessibilidade e o desempenho no Windows. Usar o catálogo online nos testes do Início, do Catálogo e da página do jogo. **The Witcher 3** é o piloto para verificar a jornada até as conquistas e o guia. [Escopo e critérios da v0.7.0](docs/ux-v0.7.0.md#catálogo-automático-e-jornada-da-v070)

O refinamento visual pode avançar com dados reais no ambiente de desenvolvimento. Antes de distribuir o instalador, a primeira abertura precisa carregar o catálogo online em um perfil Windows limpo, com os serviços já configurados para uso público.

### Próximas versões

O escopo das versões `v0.8.0` em diante será definido conforme os testes, o uso do aplicativo e as prioridades do projeto. Versões como `v0.9.0`, `v0.10.0`, `v0.11.0` e `v0.12.0` ficam em aberto para novas entregas antes da primeira versão estável. Entre as possibilidades estão ampliar os guias e mapas, melhorar os fluxos existentes e facilitar a revisão e a publicação de conteúdo. Um beta público poderá ser aberto conforme a maturidade do aplicativo.

- [ ] `v1.0.0` — Primeira versão estável para Windows, com o catálogo online e os principais fluxos verificados em uma instalação limpa.

### Mapa piloto de The Witcher 3

**Situação em 30 de novembro de 2026.** O mapa de **The Witcher 3: Wild Hunt** fica pendente. As fontes consultadas não confirmam a permissão para adaptar e redistribuir as cartas do jogo em um pacote offline do aplicativo. O Arquipélago do Âmbar é o exemplo com mapa da v0.5.0. [Pacote fictício](exemplos/pacotes/arquipelago-do-ambar.json)

| Recurso | Procedência, autoria e permissão | Fontes |
| --- | --- | --- |
| Imagens das regiões | Os repositórios comunitários identificam a cartografia como propriedade da CD PROJEKT RED e creditam DesignGears e hhrhhr pela extração. O repositório das imagens informa que elas foram usadas sem permissão específica. | [Créditos das imagens](https://github.com/witcher3map/witcher3map-maps/blob/df7fa74609df7587afc324e569d2574cf5b4f1ec/README.md) · [Créditos do projeto original](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/README.md) |
| Dados de marcadores | O projeto de untamed0, com mcarver e outros colaboradores, e a versão de root-BB (BaHTsIzBEdEvi), com contribuições de Gerignak e outros, declaram `CC BY-NC-SA 4.0`. O The Witcher Map conserva essa licença para os dados convertidos dos mesmos projetos. A declaração comunitária cobre os direitos que os autores podem licenciar. A procedência de coordenadas e textos que venham do jogo precisa ser confirmada para o conjunto escolhido. | [Dados de White Orchard no original](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/assets/scripts/custom/mapdata-white_orchard.js) · [Créditos da versão de root-BB](https://github.com/root-BB/witcher3map/blob/b023eb7e882915308dfd4e20cb75249005902d5a/README.md) · [Procedência dos dados convertidos](https://thewitchermap.com/about/) |
| Ícones e logotipo | O projeto comunitário atribui esses recursos à CD PROJEKT RED e informa uso sem permissão específica. As artes e logotipos do centro de imprensa têm autorização limitada a usos editoriais ou promocionais nas condições da seção 4.2, com os avisos intactos e sem modificações. | [Créditos do projeto original](https://github.com/witcher3map/witcher3map/blob/437241a978a13a1ca9114301d9ef887fadf4f260/README.md) · [Termos do centro de imprensa](https://regulations.cdprojektred.com/en/press_regulations) |

As diretrizes da CD PROJEKT RED restringem o uso comercial e a incorporação de conteúdo de fãs em produtos de terceiros, além de exigir aviso visível de independência. Para liberar o piloto, ainda falta comprovar a autorização para converter e redistribuir a arte e confirmar o escopo dos direitos sobre os dados selecionados. [Diretrizes de conteúdo de fãs](https://www.cdprojektred.com/pt-br/fan-content) · [Contrato de Usuário](https://regulations.cdprojektred.com/pt-br/user_agreement) · [Regras de The Witcher 3](https://regulations.cdprojektred.com/pt-br/witcher3)

Se as contribuições comunitárias forem reaproveitadas sob `CC BY-NC-SA 4.0`, o pacote terá de preservar os créditos e avisos fornecidos, apontar para a fonte e a licença, identificar as alterações e respeitar as condições de uso não comercial e compartilhamento das adaptações. A licença das contribuições comunitárias e as permissões da arte devem ser registradas separadamente da licença do código do aplicativo. [Seções 2 a 4 da licença CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en)

O Farol da Neblina serve para testar a ausência de mapa. A página informa que o pacote está sem mapa e mantém as notas e referências acessíveis. [Verificação do motor de mapas](#verificação-do-motor-de-mapas)

## Instalação

O executável e o instalador NSIS x64 podem ser gerados para desenvolvimento e testes. A versão pública será distribuída na seção Releases deste repositório, com instruções e notas de versão. Mais adiante, a ideia é ter um site de apresentação com informações sobre o aplicativo, instruções e um link para download. [Como compilar no Windows](#compilar-para-produção)

## Progresso e recuperação

O progresso é salvo no computador. Você pode marcar conquistas e itens de checklist, salvar a etapa atual, fechar o aplicativo e retomar de onde parou. Se a conexão cair, o app mantém as marcações e os conteúdos já gravados no dispositivo. Para carregar o catálogo online ou consultar dados atualizados da Steam, é preciso estar conectado. [Testar mapas e progresso](#testar-um-mapa-na-janela-do-windows)

### Onde os dados ficam

No Windows, o perfil padrão fica em `%LOCALAPPDATA%\com.casadaplatina.app`.

| Arquivo | Conteúdo |
| --- | --- |
| `catalogo.sqlite` | Pacotes instalados com metadados, guias, mapas e imagens incorporadas. |
| `progresso.sqlite` | Marcações manuais de conquistas e checklists, etapas atuais, modos de spoilers e preferência de atualização automática da Steam. Os marcadores do mapa usam os vínculos do pacote com as conquistas e os itens salvos. |
| `steam.sqlite` | Cache local com SteamID64, biblioteca, conquistas importadas e datas de consulta. |
| `recuperacao-do-progresso.json` | Cópia do progresso e das preferências imediatamente anteriores à última restauração que chegou a gravar a cópia. |

A v0.6.0 abre os bancos da v0.5.0 no mesmo perfil. Ao abrir o progresso, o aplicativo registra e migra seu esquema no SQLite. Ao abrir o cache da Steam, move a preferência de atualização automática para o banco de progresso. Os identificadores das marcações, das etapas e dos pacotes continuam disponíveis para os vínculos existentes.

### Exportar e restaurar

O backup é um arquivo JSON local de até 64 MiB. A versão `1` tem o identificador de formato `casa-da-platina-backup` e uma soma SHA-256 dos dados. O arquivo contém apenas as marcações manuais, as etapas atuais, os modos de spoilers, a preferência de atualização automática da Steam e a lista dos pacotes instalados no momento da exportação. Cada referência inclui o identificador do pacote, o identificador do jogo, o título e a versão. Marcações de jogos que já tiveram o pacote removido ficam associadas ao identificador do jogo.

Se você instalou pacotes complementares ou de teste, guarde os arquivos separadamente para recuperar o conteúdo. A biblioteca e as conquistas importadas podem ser consultadas novamente após vincular um perfil Steam. O backup exclui o SteamID, o cache da integração, as credenciais e as configurações do proxy.

1. Abra **Backup → Exportar backup**. Escolha uma pasta e um nome novo para o arquivo. O aplicativo mostra o caminho quando termina de salvar.
2. Em **Backup → Abrir backup**, selecione o arquivo. O aplicativo confere o formato, a versão, a integridade e os dados. A prévia mostra os totais do progresso, a preferência da Steam, os pacotes ausentes e os que estão instalados em outra versão.
3. Selecione **Restaurar estes dados** e confira a confirmação. **Restaurar e substituir** aplica as marcações, etapas e preferências da prévia no lugar das atuais. **Cancelar** volta à prévia.
4. Antes da troca, o aplicativo grava a cópia de recuperação. Se a gravação da cópia falhar, o progresso atual é preservado. Se a restauração for interrompida antes de confirmar a transação SQLite, reabra o aplicativo para usar os dados anteriores.
5. Para recuperar o estado anterior a uma restauração já aplicada, abra **Backup → Abrir cópia de recuperação**, confira a prévia e confirme. O arquivo de recuperação passa a guardar o estado que estava ativo antes dessa nova restauração.
6. Para recuperar o conteúdo de um pacote que você instalou manualmente, escolha o arquivo correspondente em **Armazenamento → Instalar pacote**. Quando a prévia tiver apenas o identificador do jogo, procure um pacote com aquele `jogo.identificador`. As marcações reaparecem nos itens com os mesmos identificadores.

### Testar backup em um perfil isolado

Use uma compilação de teste para restaurar em um perfil vazio sem tocar no perfil padrão. Na raiz do repositório, depois de preparar as dependências, execute os comandos abaixo. Um novo identificador abre outro perfil a cada execução. [Preparar o ambiente](#desenvolvimento-no-windows)

```powershell
$perfilDeTeste = "com.casadaplatina.teste.recuperacao.$([guid]::NewGuid().ToString('N'))"
$configuracaoDeTeste = Join-Path $env:TEMP "$perfilDeTeste.json"
$configuracao = @{ identifier = $perfilDeTeste } | ConvertTo-Json -Compress
[IO.File]::WriteAllText($configuracaoDeTeste, $configuracao, [Text.UTF8Encoding]::new($false))
pnpm.cmd tauri build --debug --no-bundle --config $configuracaoDeTeste -- --locked
& .\src-tauri\target\debug\casa-da-platina.exe
```

1. Instale o Arquipélago do Âmbar, marque o diário no mapa, marque **Luz da Enseada**, salve **Atravessar o canal** como etapa atual e escolha **Baseado no progresso**. Exporte o backup para fora da pasta do perfil e feche a janela.
2. Repita o bloco de PowerShell para abrir um segundo perfil de teste. O novo perfil começa sem progresso salvo ou pacotes de teste instalados. Para conferir a recuperação durante uma perda de conexão, use o executável com o Vite desligado e sem acesso à rede externa.
3. Gere um arquivo inválido com os comandos abaixo e escolha-o em **Abrir backup**. A tela deve rejeitar o arquivo e manter o perfil vazio.

   ```powershell
   $arquivoCorrompido = Join-Path $env:TEMP "backup-corrompido-$([guid]::NewGuid().ToString('N')).json"
   [IO.File]::WriteAllText($arquivoCorrompido, '{', [Text.UTF8Encoding]::new($false))
   $arquivoCorrompido
   ```

4. Escolha o backup válido. **Pacotes ausentes** deve listar o Arquipélago do Âmbar. Abra a confirmação, cancele e confira que a prévia continua disponível. Em seguida, confirme a restauração e confira a mensagem de sucesso e o botão **Abrir cópia de recuperação**.
5. Instale o Arquipélago do Âmbar. O roteiro deve oferecer **Retomar roteiro** na etapa salva e o mapa deve mostrar cais e farol concluídos. Feche e reabra o executável para conferir a persistência.

## Integração Steam experimental

A tela **Steam** aceita o seu SteamID64 ou uma URL HTTPS da Comunidade Steam em `/profiles/<SteamID64>` ou `/id/<nome>`. O SteamID64 identifica o perfil consultado. O jogador autoriza a consulta dos dados públicos pela interface, sem login na Steam ou chave pessoal. A chave da aplicação é configurada privadamente pelo operador do proxy.

Para testar a integração em desenvolvimento, configure no PowerShell a origem de um proxy Steam autorizado. Substitua o endereço de exemplo. Para testes locais, também é aceito `http://127.0.0.1:8787`. A configuração de desenvolvimento é feita pelo mantenedor. [Configuração e contrato do proxy](proxy-steam/README.md)

```powershell
$env:CASA_DA_PLATINA_STEAM_URL_PROXY = 'https://proxy.exemplo.org'
pnpm.cmd tauri dev
```

### Privacidade e limites

- Ao vincular, o aplicativo envia ao proxy o SteamID64 ou a URL informada. Durante as consultas, envia o SteamID64 e, para conquistas, o AppID. Os dados importados ficam em `%LOCALAPPDATA%\com.casadaplatina.app\steam.sqlite`. O cache contém o SteamID64, os AppIDs e nomes dos jogos recebidos, os identificadores, nomes e estados das conquistas e as datas das consultas. A preferência de atualização automática fica em `progresso.sqlite`.
- O proxy deste repositório descarta as respostas após atender às requisições em andamento. Limita as consultas usando contadores em memória por origem e perfil. A retenção da infraestrutura de hospedagem precisa ser definida pelo operador antes de disponibilizar um serviço. [Configuração do proxy](proxy-steam/README.md#configuração-e-limites)
- A importação depende da visibilidade do perfil e dos detalhes de jogos. Alguns jogos ou conquistas podem ficar fora da resposta. Quando a consulta fica indisponível, o aplicativo mantém os dados salvos e mostra as datas das últimas consultas bem-sucedidas. [Privacidade do perfil Steam](https://help.steampowered.com/pt-br/faqs/view/588C-C67D-0251-C276) · [Jogos privados na Steam](https://help.steampowered.com/pt-br/faqs/view/1150-C06F-4D62-4966)
- As conquistas Steam aparecem apenas para jogos consultados pelo AppID e são exibidas separadamente das marcações do Modo Platina. A opção **Atualizar conquistas automaticamente** é desativada por padrão. Quando ativada, o aplicativo aberto verifica até dez jogos por ciclo, entre os que têm pacote instalado e estão sem consulta de conquistas bem-sucedida nos últimos 30 minutos. Os ciclos são espaçados em pelo menos 30 minutos. Se a rede ficar indisponível, o aplicativo pausa as consultas e volta a agendá-las na reconexão. A atualização manual consulta novamente a biblioteca. Em caso de limite, a interface respeita o prazo indicado pelo proxy.
- A validação autenticada com a Valve exige uma chave configurada privadamente e um perfil de teste autorizado. A hospedagem e a configuração do serviço dependem da autorização do mantenedor. Os dados são fornecidos conforme disponibilizados pela Steam e estão sujeitos à disponibilidade e às condições da API. [Viabilidade e verificações](docs/viabilidade-steam.md) · [Termos da Steam Web API](https://steamcommunity.com/dev/apiterms)

### Testar a integração na janela do Windows

1. Configure o proxy e abra o aplicativo. Para testar a correspondência, instale um pacote cujo `jogo.id_aplicativo_steam` seja o AppID de um jogo na biblioteca visível do perfil de teste. Se o pacote tiver um guia, inicie o roteiro e marque uma conquista e um item no checklist.
2. Abra **Steam**, informe o SteamID64 ou a URL do seu perfil público, marque a autorização e selecione **Vincular e importar**. A tela deve mostrar o perfil, a data da consulta e a biblioteca recebida. O jogo com AppID correspondente deve exibir um atalho para o pacote instalado. Abra a lista de conquistas para conferir os estados recebidos.
3. Selecione **Atualizar dados da Steam**. A tela deve confirmar a atualização da biblioteca existente e mostrar a data da última consulta, com precisão de minutos. Com um proxy simulado, responda com HTTP `429` e `Retry-After` para verificar se o botão fica indisponível pelo prazo indicado.
4. Use um perfil autorizado com detalhes de jogos privados ou simule a ausência dos dados no proxy. A tela deve orientar a conferir a privacidade. Se já houver uma importação, a última biblioteca salva deve continuar visível. Uma consulta bem-sucedida com biblioteca vazia exibe uma mensagem própria.
5. Desligue o proxy de teste e tente atualizar. A tela deve avisar que a conexão falhou e continuar mostrando os dados salvos. Abra o catálogo e confirme que o guia e o checklist continuam disponíveis.
6. Na tela **Steam**, selecione **Desvincular perfil** e confirme. O perfil e os dados importados devem desaparecer. Volte ao Modo Platina e confira se as marcações feitas no primeiro passo continuam salvas.

## Pacotes de conteúdo para contribuições e testes

Os pacotes em JSON servem para preparar e testar guias e mapas, manter conteúdo complementar e cadastrar um jogo em casos excepcionais, como um lançamento ainda ausente na base externa. O fluxo principal do jogador começa no catálogo online, preenchido automaticamente. Para testar o formato e os recursos do app, use os exemplos fictícios em `exemplos/pacotes`.

| Pacote | Plataformas | Conteúdo adicional |
| --- | --- | --- |
| [Arquipélago do Âmbar](exemplos/pacotes/arquipelago-do-ambar.json) | PC | Mapa com duas regiões, três camadas e guia de platina |
| [Estação dos Ventos](exemplos/pacotes/estacao-dos-ventos.json) | PC | Guia de platina com jogo base e DLC |
| [Farol da Neblina](exemplos/pacotes/farol-da-neblina.json) | PC e Nintendo Switch | Nota e referência |
| [Metrô da Aurora](exemplos/pacotes/metro-da-aurora.json) | PlayStation 5 | Nenhum |

### Instalar, remover e reinstalar pacotes

1. Na janela **Casa da Platina**, abra **Armazenamento → Instalar pacote** e escolha um arquivo `.json` no computador.
2. Aguarde a confirmação. O jogo aparece na seção **Disponíveis neste dispositivo** do Catálogo. O cartão abre a página com a descrição, as plataformas e o conteúdo do pacote.
3. Para conferir o espaço ocupado, abra **Armazenamento**. Cada pacote exibe o tamanho do seu conteúdo. A tela também mostra o tamanho do arquivo SQLite do catálogo, que inclui a estrutura compartilhada.
4. Use **Remover pacote** na tela de armazenamento ou na página do jogo e confirme. O aplicativo libera o conteúdo do pacote e compacta o catálogo quando possível. Se a compactação falhar, o espaço interno pode ser reutilizado em novas instalações.
5. Para conferir a reinstalação, marque o diário no mapa do Arquipélago do Âmbar, remova o pacote e confira que ele saiu da lista. Instale-o novamente. O diário deve voltar marcado no mapa e no checklist.

Para testar os filtros com os exemplos instalados, digite `metro`. Após limpar a busca, filtre por **Nintendo Switch** para ver o Farol da Neblina. Com **Todas as plataformas**, selecione **Sem conteúdo adicional** para ver Metrô da Aurora ou **Mapa interativo** para ver o Arquipélago do Âmbar. O filtro **Guia de platina** inclui Arquipélago do Âmbar e Estação dos Ventos.

O aplicativo valida o pacote antes de gravá-lo. Arquivos inválidos e colisões de identificadores geram um aviso e preservam os jogos já instalados.

No Windows, os pacotes instalados ficam em `%LOCALAPPDATA%\com.casadaplatina.app\catalogo.sqlite`. A seção **Disponíveis neste dispositivo** é lida desse banco ao abrir o aplicativo. A listagem geral de jogos é carregada pela internet.

### Atualizar um pacote

Na página do jogo, use **Atualizar pacote** e selecione um arquivo com os mesmos identificadores de pacote e jogo e uma versão semântica mais nova. Preserve os identificadores das etapas, conquistas e itens para manter os vínculos com o progresso salvo. Um item ausente na nova versão mantém sua marcação gravada e a recupera se voltar com o mesmo identificador.

O aplicativo valida o arquivo inteiro, incluindo imagens e vínculos, antes de trocar a versão instalada em uma transação SQLite. Se o arquivo for recusado ou a operação for interrompida antes de confirmar a transação, reabra o aplicativo e confira a versão anterior na página do jogo. O progresso continua disponível. Corrija o arquivo da nova versão e repita a atualização.

Para testar, instale o Arquipélago do Âmbar `1.0.0`, faça marcações e salve **Atravessar o canal** como etapa atual. Na raiz do repositório, crie uma cópia atualizada com estes comandos.

```powershell
$arquivoAtualizado = Join-Path $env:TEMP "arquipelago-1.1.0-$([guid]::NewGuid().ToString('N')).json"
$pacote = Get-Content -Raw -Encoding UTF8 '.\exemplos\pacotes\arquipelago-do-ambar.json' | ConvertFrom-Json
$pacote.manifesto.versao_pacote = '1.1.0'
$pacote.guia.etapas[1].titulo = 'Cruzar o canal'
[IO.File]::WriteAllText($arquivoAtualizado, ($pacote | ConvertTo-Json -Depth 50), [Text.UTF8Encoding]::new($false))
$arquivoAtualizado
```

Em **Atualizar pacote**, tente abrir primeiro um JSON inválido e confira que a versão `1.0.0` continua disponível. Depois selecione `$arquivoAtualizado`. A página deve mostrar `1.1.0` e a etapa salva deve aparecer como **Cruzar o canal**. Confira as marcações no roteiro e no mapa após reiniciar.

### Criar um pacote

Copie um dos exemplos e salve sua versão como um arquivo `.json` em UTF-8 com até 1 MiB (1.048.576 bytes). Cada arquivo representa um jogo.

| Campo | Como preencher |
| --- | --- |
| `versao_esquema` | Use `1` para catálogo, `2` para pacotes com guia ou `3` para pacotes com mapas. Os esquemas `1` e `2` continuam aceitos. |
| `manifesto.identificador` | Escolha um identificador único e estável para o pacote, como `meu-projeto-jogo-exemplo`. |
| `manifesto.versao_pacote` | Use uma versão semântica como `1.0.0` e incremente-a quando alterar o pacote. |
| `manifesto.fonte` | Informe `nome` e `autoria`. O campo opcional `endereco` pode indicar a fonte original. |
| `manifesto.licenca` | Informe o `identificador` da licença aplicável ao conteúdo distribuído. O campo opcional `endereco` pode indicar os termos da licença. |
| `jogo` | Preencha `identificador`, `titulo`, `descricao` e `plataformas`. Use um identificador único para o jogo e liste uma ou mais plataformas sem repetição. |
| `jogo.id_aplicativo_steam` | Campo opcional. Informe o AppID do jogo correspondente na Steam como número inteiro de `1` a `4294967295`. Para jogos sem correspondência, omita o campo. |
| `conteudos` | Cada nota ou referência tem `identificador`, `tipo` (`nota` ou `referencia`), `titulo` e `texto`. Use `[]` quando o pacote não tiver notas nem referências. |
| `guia` | Obrigatório no esquema `2` e opcional no esquema `3`. |
| `mapas` e `arquivos_de_mapa` | Campos do esquema `3`. Inclua os mapas e suas imagens no mesmo JSON. |

Use letras minúsculas de `a` a `z` e números nos identificadores do pacote, do jogo e dos conteúdos. Separe partes com hífens simples, como `jogo-exemplo`. Mantenha os mesmos identificadores ao revisar o mesmo pacote, jogo ou item de conteúdo. Dentro de um pacote, cada item de conteúdo precisa de um identificador diferente.

Preencha os textos obrigatórios e use os nomes de campos do exemplo. Os endereços opcionais devem começar com `http://` ou `https://` e estar livres de credenciais. Para validar sua versão, tente instalá-la no catálogo e confira se os dados e os créditos aparecem na página do jogo.

### Criar um guia do Modo Platina

Use o pacote Estação dos Ventos como modelo. O objeto `guia` reúne as etapas do roteiro, as conquistas e as listas de verificação. [Pacote de exemplo](exemplos/pacotes/estacao-dos-ventos.json)

| Campo | Como preencher |
| --- | --- |
| `guia.etapas` | Inclua ao menos uma etapa, na ordem em que o jogador deve percorrê-las. Cada etapa tem `identificador`, `titulo` e `texto`. As listas opcionais `conquistas` e `listas` contêm os identificadores das entradas relacionadas. |
| `guia.conquistas` | Lista opcional. Cada conquista tem `identificador`, `titulo` e `texto` com as orientações para obtê-la. O campo opcional `listas` referencia as listas que aparecem nos detalhes da conquista. |
| `guia.listas` | Lista opcional. Cada lista tem `identificador`, `titulo` e pelo menos uma entrada em `itens`. Cada item tem `identificador` e `texto`. |
| `etapa.pre_requisitos` | Lista opcional de objetos com `tipo` e `identificador`. Use `etapa` para uma etapa anterior, `conquista` para uma conquista ou `item_de_lista` para um item de checklist. |
| `etapa.alertas` | Lista opcional de objetos com `identificador`, `tipo` (`perdivel` ou `ponto_de_nao_retorno`) e `texto` com a ação necessária antes de prosseguir. |
| `dlc` | Campo opcional de uma etapa, conquista ou lista. Use o mesmo nome de DLC nos registros relacionados. Sem esse campo, o conteúdo pertence ao jogo base. |
| `spoiler` | Campo opcional de uma etapa, conquista, item de lista ou alerta. Inclua `texto` com o trecho narrativo e `revelar_na_etapa` com o identificador da etapa a partir da qual ele pode aparecer. |

Os identificadores devem ser únicos dentro de cada tipo. Use identificadores diferentes para todos os itens do guia, inclusive os de listas diferentes, e para todos os alertas, inclusive os de etapas diferentes. Cada referência deve apontar para uma entrada existente. Mantenha os identificadores de jogo, etapas, conquistas e itens ao revisar um pacote. O aplicativo os usa para recuperar o progresso quando o pacote é reinstalado.

Escreva títulos, orientações e instruções essenciais dos alertas de forma que possam ser lidos antes de jogar. Reserve os detalhes sensíveis para `spoiler.texto`. **Sem spoilers** mantém esses detalhes ocultos. **Baseado no progresso** usa a etapa salva e a ordem do roteiro para decidir o que revelar. **Completo** mostra todos os detalhes. Consultar outra etapa preserva o ponto salvo.

No Windows, a etapa atual, a preferência de spoilers e as marcações ficam em `%LOCALAPPDATA%\com.casadaplatina.app\progresso.sqlite`. As contagens de conquistas e itens de checklist são independentes, com totais por jogo base e DLC.

### Testar um guia na janela do Windows

1. Na janela nativa, instale o pacote **Estação dos Ventos** pela primeira vez e abra o jogo. Em **Modo Platina**, clique em **Iniciar roteiro**. A etapa **Preparar a travessia** é salva e o seletor começa em **Sem spoilers**.
2. Confira o aviso **Perdível** sobre o caderno da oficina e o **Ponto de não retorno** no teleférico. As instruções aparecem com o detalhe narrativo oculto.
3. Marque o caderno no checklist e abra **Arquivo completo** para marcar a conquista. O jogo base passa a mostrar **1 de 1** conquista e **1 de 2** itens, enquanto a DLC **Eco da Serra** continua com zero concluídos. Desmarque ambos, confira os contadores em zero e marque-os novamente para testar a retomada.
4. Selecione **Baseado no progresso** e consulte **Ler os registros**. O detalhe fica oculto até você clicar em **Salvar como etapa atual**. Volte a consultar **Preparar a travessia** para conferir o complemento do alerta, que também é liberado pela segunda etapa.
5. Feche e reabra o aplicativo. Abra **Estação dos Ventos** e clique em **Retomar roteiro**. A segunda etapa, as duas marcações e a preferência **Baseado no progresso** são recuperadas.
6. Salve **Preparar a travessia** como etapa atual e selecione **Completo**. Ao consultar **Ler os registros**, o detalhe aparece mesmo com a primeira etapa salva. Volte para **Sem spoilers** e confira que o detalhe fica oculto. Em **Preparar a travessia**, confirme que as instruções dos alertas continuam visíveis.
7. Instale e abra **Metrô da Aurora**. O cartão mostra a plataforma e a indicação **Sem conteúdo adicional**. A página do jogo exibe os metadados do pacote do esquema `1`.
8. Para conferir a validação, use uma cópia de teste do pacote e troque uma referência em `guia.etapas[0].conquistas` por `conquista-ausente`. Ao tentar instalar a cópia, confira a mensagem de referência desconhecida e confirme que os jogos instalados continuam disponíveis.

### Criar um pacote com mapa

Copie o Arquipélago do Âmbar, use o esquema `3` e escolha identificadores próprios para o pacote e o jogo. Para atualizar um pacote existente, mantenha os identificadores do jogo e dos itens já vinculados ao progresso. O JSON inteiro, com as imagens incorporadas, deve caber em 1 MiB. [Pacote de exemplo](exemplos/pacotes/arquipelago-do-ambar.json)

| Campo | Como preencher |
| --- | --- |
| `mapas` | Inclua pelo menos um mapa com `identificador`, `titulo` e uma ou mais `regioes`. Os identificadores dos mapas são únicos no pacote. |
| `mapa.camadas` | Declare as camadas usadas pelos marcadores. Cada uma tem `identificador` e `titulo`. |
| `mapa.regioes` | Cada região tem `identificador`, `titulo`, `imagem`, `largura`, `altura` e uma lista opcional de `marcadores`. As dimensões são inteiros e devem coincidir com o PNG. |
| `regiao.marcadores` | Cada ponto tem `identificador`, `titulo`, `texto`, `camada`, `x` e `y`. Use o identificador de uma camada desse mapa. Regiões e camadas têm identificadores únicos dentro do mapa, assim como os marcadores, inclusive entre regiões. |
| `marcador.conquistas` e `marcador.itens` | Listas opcionais de identificadores existentes no `guia`. O marcador fica concluído quando todos os seus vínculos estão marcados. Pontos sem vínculos servem para consulta. |
| `marcador.spoiler` | Objeto opcional com `revelar_na_etapa`, que referencia uma etapa do guia, e `texto`. O ponto inteiro, com seu título e detalhes, só entra na carta, na busca e nos filtros quando o modo permite. Uma camada aparece se tiver algum marcador permitido na região. |
| `arquivos_de_mapa` | Registre cada PNG com `caminho` único no formato `mapas/nome-da-imagem.png` e `conteudo_base64` com os bytes em Base64. Use PNG estático de até 4.096 pixels por lado. O campo `imagem` da região referencia esse caminho interno. |

O ponto `(0, 0)` fica no canto superior esquerdo do PNG. `x` cresce para a direita e `y` para baixo. Valores decimais são aceitos. A faixa vai de `0` até `largura` em `x` e de `0` até `altura` em `y`, com as bordas incluídas. Mantenha o PNG e os títulos públicos livres de detalhes que só devem aparecer como spoilers.

Para incorporar o PNG da primeira região, ajuste `imagem`, `largura`, `altura` e as coordenadas no JSON da sua cópia. Use o PowerShell para preencher os bytes em Base64. O caminho em `arquivos_de_mapa[0].caminho` deve coincidir com `imagem`.

```powershell
$arquivoPacote = (Resolve-Path -LiteralPath '.\meu-pacote.json').Path
$arquivoImagem = (Resolve-Path -LiteralPath '.\minha-regiao.png').Path
$pacote = Get-Content -Raw -Encoding utf8 -LiteralPath $arquivoPacote | ConvertFrom-Json
$pacote.arquivos_de_mapa[0].conteudo_base64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($arquivoImagem))
$textoPacote = $pacote | ConvertTo-Json -Depth 50
[IO.File]::WriteAllText($arquivoPacote, $textoPacote, [Text.UTF8Encoding]::new($false))
```

Instale a cópia com **Instalar pacote**. Confira se a região e os marcadores aparecem nos pontos esperados. Em uma cópia de teste, experimente um `x` negativo, um item de checklist inexistente ou um caminho de imagem fora do formato. A instalação deve exibir o erro e manter o catálogo disponível. Os testes automatizados cobrem essas condições, além de imagens inválidas e vínculos repetidos.

### Testar um mapa na janela do Windows

1. Em um catálogo de teste sem marcações para esse jogo, clique em **Instalar pacote** e escolha `exemplos\pacotes\arquipelago-do-ambar.json`. Abra **Arquipélago do Âmbar** e clique em **Abrir mapa**. A **Ilha da Enseada** começa com três marcadores. Use `+`, `−`, arraste a carta e experimente **Enquadrar região**. Desmarque **Coletas** para ocultar o cais e marque a camada novamente.
2. Busque `cais`, abra **Cais da Enseada** e marque **Recolher o diário da rota no cais**. O ponto recebe **Concluído**. Limpe a busca e ative **Ocultar concluídos**. O cais sai da carta e da lista. No **Modo Platina**, clique em **Iniciar roteiro** e confira o diário marcado no checklist de **Vistoriar a enseada**.
3. No roteiro, abra **Luz da Enseada** e marque a conquista como concluída. Com **Ocultar concluídos** ativo, só o **Mirante da Marola** deve restar na Enseada. Feche e reabra o aplicativo. Ao abrir o mapa, cais e farol devem aparecer concluídos. O filtro começa desmarcado e pode ser ativado novamente.
4. Troque para **Ilha do Pontal**, selecione **Sem spoilers** e busque `cartografos`. A busca retorna zero marcadores. Selecione **Baseado no progresso**, consulte **Atravessar o canal** no roteiro e confira que o resultado continua oculto. Clique em **Salvar como etapa atual**. A mesma busca passa a mostrar **Refúgio dos Cartógrafos**, com a camada **Exploração** e o trecho de spoiler nos detalhes.
5. Volte a salvar **Vistoriar a enseada** como etapa atual. Em **Completo**, o refúgio segue disponível. Em **Sem spoilers**, o refúgio, seus detalhes e a camada **Exploração** do Pontal ficam ocultos.
6. Com o mapa já instalado, feche o aplicativo e abra o executável de produção sem conexão externa e com o Vite desligado. As duas cartas, a busca e as marcações devem continuar disponíveis. Instale ou abra o **Farol da Neblina** para conferir o aviso de jogo sem mapa e o acesso às notas e referências.

## Desenvolvimento no Windows

### Pré-requisitos

- Windows x64 e Git para obter o código-fonte. [Git para Windows](https://git-scm.com/install/windows)
- Node.js 24 LTS com npm. [Downloads do Node.js 24](https://nodejs.org/en/download/archive/v24)
- Rust estável instalado via rustup, com a cadeia de ferramentas `stable-x86_64-pc-windows-msvc`. [Instalação do Rust](https://rustup.rs/)
- Visual Studio ou Microsoft C++ Build Tools com a carga de trabalho **Desenvolvimento para desktop com C++**, incluindo o compilador MSVC e o SDK do Windows. [Pré-requisitos do Tauri para Windows](https://v2.tauri.app/start/prerequisites/#windows)
- Microsoft Edge WebView2 Runtime para renderizar a interface na janela. Se ele estiver ausente, instale a versão Evergreen. [Download do WebView2](https://developer.microsoft.com/microsoft-edge/webview2/#download-section)

### Instalar as dependências

Abra um PowerShell na raiz do repositório. No VS Code, você pode usar **Terminal → Novo Terminal**.

```powershell
npm.cmd install --global pnpm@10.34.9
pnpm.cmd install --frozen-lockfile
```

O primeiro comando instala a versão do pnpm indicada em `package.json`. O segundo instala as dependências conforme `pnpm-lock.yaml`. A primeira compilação também baixa as dependências Rust fixadas em `src-tauri/Cargo.lock`.

### Executar em desenvolvimento

```powershell
pnpm.cmd tauri dev
```

O Vite inicia em `http://127.0.0.1:1420` e o Tauri abre a janela nativa **Casa da Platina**. O guia incluído na compilação e os pacotes instalados ficam disponíveis localmente. Para conferir o catálogo online e as conquistas de The Witcher 3, inicie os dois serviços de desenvolvimento e use um perfil Windows de teste. Para encerrar a execução, feche a janela ou pressione `Ctrl+C` no terminal. [Roteiro de validação da v0.7.0](docs/ux-v0.7.0.md#validação-com-dados-reais)

### Executar os testes

Na raiz do repositório, confira a formatação Rust e execute os testes do catálogo, dos mapas, do progresso, da recuperação e da integração Steam. Os testes usam perfis temporários e, na integração Steam, servidores HTTP simulados.

```powershell
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo test --manifest-path src-tauri/Cargo.toml --locked
node --test .\testes\*.test.mjs
```

Com as dependências Rust já no cache, você pode acrescentar `--offline` ao comando de testes. [Teste manual de mapas](#testar-um-mapa-na-janela-do-windows) · [Teste manual do Modo Platina](#testar-um-guia-na-janela-do-windows) · [Teste manual da Steam](#testar-a-integração-na-janela-do-windows)

### Compilar para produção

```powershell
pnpm.cmd tauri build -- --locked
```

O comando verifica os tipos com o TypeScript, compila a interface com o Vite e gera o executável e o instalador NSIS. A opção `--locked` exige que o Cargo use o `Cargo.lock` existente. Ao concluir, confira os arquivos pelo PowerShell.

```powershell
Get-Item .\src-tauri\target\release\casa-da-platina.exe
Get-Item '.\src-tauri\target\release\bundle\nsis\Casa da Platina_0.6.0_x64-setup.exe'
```

Para conferir a janela de produção, execute `& .\src-tauri\target\release\casa-da-platina.exe`. O executável inclui a interface do aplicativo. Para carregar os jogos no Início e no Catálogo, a compilação precisa apontar para os serviços online configurados. [Pendências para distribuição](docs/ux-v0.7.0.md#pendências-para-distribuição)

### Verificação da v0.6.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Os 75 pacotes foram instalados em uma pasta temporária limpa com `--store-dir` apontando para o cache `.pnpm-store` do projeto. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 69 testes passaram. Abriram um perfil fictício no formato v0.5.0, restauraram um backup em perfil limpo, rejeitaram arquivos inválidos e recuperaram os dados anteriores após interromper subprocessos durante a restauração e a atualização de pacote. |
| `node --test .\testes\*.test.mjs` | 33 testes passaram, incluindo os vínculos do mapa, spoilers e a Steam simulada. |
| Compilação Windows com perfil isolado | A v0.6.0 foi compilada com o comando de teste deste README. O catálogo, o roteiro, os mapas e as marcações funcionaram com a rede externa da WebView2 bloqueada e persistiram ao reiniciar. A atualização inválida foi recusada. A cópia gerada pelo comando de atualização foi instalada, removida e reinstalada com o progresso preservado. A Steam pausou e retomou as consultas a um proxy local simulado. |
| Seletores nativos de backup | Uma compilação de desenvolvimento em perfis isolados, com a rede externa bloqueada, exportou um backup pelo seletor do Windows, rejeitou uma cópia corrompida e restaurou em perfil limpo. Foram conferidos o cancelamento da confirmação, a lista de pacotes ausentes e a cópia de recuperação. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS x64 v0.6.0 gerados. |
| Verificação do instalador NSIS | O 7-Zip testou e extraiu o instalador. O executável original e o extraído são x64 e têm versão `0.6.0`. A licença do Leaflet coincide com a do repositório. |

A consulta autenticada à Valve depende de uma chave de aplicação configurada privadamente e de um perfil autorizado. A verificação desta versão usou respostas simuladas. [Viabilidade da integração Steam](docs/viabilidade-steam.md)

### Verificação da v0.5.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Instalação em uma pasta temporária limpa, usando o cache local indicado por `--store-dir`. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 50 testes passaram, incluindo instalação dos três esquemas, validação de coordenadas e vínculos, recuperação de imagens e persistência local. |
| `node --test .\testes\*.test.mjs` | 33 testes passaram, incluindo conclusão de marcadores, modos de spoiler e a integração Steam simulada. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS x64 v0.5.0 gerados. |
| Verificação do pacote NSIS | Integridade conferida com 7-Zip. O executável extraído é x64 e tem versão `0.5.0`. A única diferença em relação ao executável do build é o marcador de tipo de pacote acrescentado pelo Tauri. A licença do Leaflet veio incluída e corresponde ao arquivo do repositório. |
| Criação de pacote | Os comandos do PowerShell foram executados em uma cópia do exemplo. A imagem incorporada preservou os bytes PNG e o JSON ficou dentro do limite de tamanho. |
| Janela nativa v0.5.0 | Uma compilação com perfil isolado abriu a página de jogo ainda sem o pacote instalado. A janela ficou minimizada antes da repetição da instalação pela interface. A instalação do pacote foi exercitada na suíte Rust e os testes nativos do motor e do progresso estão descritos abaixo. |

#### Verificação do motor de mapas

O Leaflet 1.9.4 usa `CRS.Simple` para alinhar os marcadores aos pixels de cada região e `ImageOverlay` para exibir o PNG recuperado do catálogo local pelo Tauri. O React controla as camadas, a busca e os detalhes. O motor é carregado ao abrir o mapa, com aproximadamente 45 kB de JavaScript comprimido no build medido. A distribuição inclui o aviso BSD-2-Clause. [Referência do Leaflet 1.9.4](https://leafletjs.com/reference-1.9.4.html) · [Licença incluída](public/licencas/leaflet.txt)

Em 30 de novembro de 2026, o executável compilado exibiu as duas cartas do Arquipélago do Âmbar em uma janela Windows de 1.000 × 680, com a rede externa da WebView bloqueada e o acesso ao aplicativo local preservado. A verificação incluiu zoom, arraste, camadas, troca de região e detalhes. No catálogo isolado, o Farol da Neblina mostrou o aviso de ausência de mapa. Uma cópia com a imagem inválida manteve os marcadores disponíveis e exibiu uma opção de nova tentativa.

A verificação de desempenho usou uma cópia do Arquipélago do Âmbar com 1.200 marcadores distribuídos em três camadas na Ilha da Enseada. O zoom e o arraste responderam sem travamento perceptível durante a verificação manual. A busca por `Marco 1200` reduziu a lista a um resultado. No enquadramento inicial, os pontos próximos se sobrepuseram. A observação foi visual, sem medição de quadros por segundo ou uso de memória.

Em outro perfil de teste, marcar o diário no mapa atualizou o checklist. Marcar a conquista no roteiro atualizou o mapa e o filtro **Ocultar concluídos**. Os três modos de spoiler foram exercitados na janela nativa. Apenas consultar a etapa seguinte manteve o refúgio oculto. Salvar a etapa liberou o ponto, a camada, a busca e os detalhes. Após fechar e reabrir o aplicativo, as duas marcações, a etapa e o modo de spoilers foram conferidos no SQLite desse perfil.

### Verificação da v0.4.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Instalação em uma pasta temporária limpa, com o cache local indicado por `--store-dir`. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 42 testes passaram. Incluem importação simulada, compatibilidade dos pacotes, cache, sincronização por AppID e exclusão dos dados importados com preservação do progresso manual. |
| `node --test .\testes\*.test.mjs` | 29 testes passaram para o provedor Steam, o proxy HTTP, o temporizador e os modos de spoiler. |
| Janela nativa de desenvolvimento com dados isolados | Proxy simulado para vínculo, importação, atualização manual, limite de consultas, dados privados, proxy desligado e atualização automática no catálogo. O diálogo de desvinculação foi aberto e cancelado. A exclusão efetiva foi verificada na suíte Rust. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS gerados com versão `0.4.0`. |
| Verificação do pacote NSIS | Integridade verificada com 7-Zip. O executável extraído é x64 e difere do binário do build apenas no marcador NSIS acrescentado pelo Tauri. |
| Steam Web API ao vivo | A sondagem de conectividade sem credenciais foi registrada. A validação autenticada continua pendente por falta de chave configurada privadamente e perfil autorizado. [Sondagem e resultados](docs/viabilidade-steam.md#sondagem-ao-vivo) |

### Verificação da v0.3.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Dependências conferidas com o lockfile e o diretório de cache local indicado por `--store-dir`. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 26 testes passaram, incluindo validação de guias, compatibilidade com o esquema 1 e persistência. |
| `node --test .\testes\spoilers.test.mjs` | 4 testes passaram para os modos de spoiler e as etapas de revelação. |
| Janela nativa com dados de teste isolados | Instalação dos exemplos dos dois esquemas, marcação e desmarcação, retomada após reiniciar, alertas e três modos de spoiler conferidos. |
| `pnpm.cmd tauri build -- --locked` | TypeScript e Vite concluídos. Executável e instalador NSIS x64 gerados com a versão `0.3.0`. |
| Executável extraído do instalador | Versão `0.3.0` conferida. O catálogo abriu com o Vite desligado. |

### Verificação da v0.2.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile` | Dependências conferidas com o lockfile. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 14 testes passaram, incluindo validação, duplicatas, concorrência, persistência e remoção. |
| Fluxo na janela nativa com dados de teste isolados | Os dois arquivos de exemplo foram instalados no mesmo aplicativo. Busca, filtros, detalhes, avisos de importação, reabertura e remoção foram conferidos. |
| `pnpm.cmd tauri build -- --locked` | Verificação TypeScript e compilação Vite concluídas. Executável e instalador `Casa da Platina_0.2.0_x64-setup.exe` gerados. |
| Executável extraído do instalador | Versão `0.2.0` conferida. O catálogo abriu com o Vite desligado e continuou disponível após recarregar a página com a rede da WebView simulada como indisponível. |

## Como contribuir

Contribuições são bem-vindas. A futura documentação `CONTRIBUTING.md` explicará como preparar o ambiente e enviar pull requests. Ao sugerir conteúdo, informe fontes, licenças, versão do jogo e plataforma, e evite copiar textos, imagens ou bases de dados sem permissão.

Antes de abrir uma contribuição extensa, discuta a proposta em uma issue. Relatos de segurança deverão ser enviados pelo canal privado indicado em `SECURITY.md`, quando disponível. Não publique chaves de API, dados pessoais ou informações sensíveis em issues.

## Conteúdo de terceiros

O projeto não é afiliado à Valve, Steam, CD PROJEKT RED ou às demais desenvolvedoras citadas. Nomes, marcas e recursos de terceiros pertencem aos respectivos titulares. Links, vídeos, imagens, mapas e dados externos são tratados segundo suas respectivas condições de uso. Código público de terceiros não implica autorização sobre todos os recursos nele incluídos.

## Licença

A licença escolhida para o código original é a [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html) (`GPL-3.0-only`). A licença permite uso, estudo, modificação, redistribuição e venda, respeitadas suas condições de copyleft. A distribuição de versões derivadas abrangidas pela licença exige o cumprimento das obrigações relativas ao código-fonte correspondente.

A versão oficial será gratuita, sem anúncios, assinaturas ou paywalls; essa política não é uma proibição de venda por terceiros. Forks, melhorias, personalizações e ports são incentivados, desde que respeitem a GPLv3 e as demais licenças aplicáveis. Conteúdos externos não são automaticamente licenciados sob GPLv3. Cada recurso terá sua licença e atribuição identificadas. O texto integral da licença deverá constar em `LICENSE` antes da publicação do código.

## Apoie o projeto

O aplicativo oficial não terá recursos pagos. Se no futuro houver uma forma de apoio voluntário, contribuir será sempre opcional e não desbloqueará benefícios exclusivos. Correções, traduções, testes, divulgação e sugestões também serão formas de ajudar.

---

Projeto independente, criado por jogadores e para jogadores.
