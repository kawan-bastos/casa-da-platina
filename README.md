# Casa da Platina

> Todas as conquistas. Nenhuma barreira.

<!-- Adicione a imagem-conceito em docs/assets/home-preview.png e descomente a linha abaixo quando ela estiver no repositório. -->
<!-- ![Conceito visual da tela inicial da Casa da Platina](docs/assets/home-preview.png) -->

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-orange)
![Licença](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-blue)
![Plataforma inicial](https://img.shields.io/badge/plataforma-Windows-blue)

**Casa da Platina** é um projeto de aplicativo gratuito e de código aberto para acompanhar platinas e 100% de conquistas em jogos. A proposta é reunir guias, mapas interativos, checklists, alertas de perdíveis, vídeos e progresso pessoal em uma experiência única, sem anúncios, assinaturas ou recursos premium na versão oficial.

> A v0.3.0 para Windows inclui o **Modo Platina**. Abra um jogo com guia no catálogo para seguir o roteiro, marcar conquistas e checklists e retomar da etapa salva. Os guias instalados, os alertas de perdíveis e o controle de spoilers funcionam offline. [Teste o Modo Platina](#testar-um-guia-na-janela-do-windows)

## Por que o projeto existe?

Completar um jogo costuma exigir consultar vários sites, vídeos, mapas e listas de conquistas. O Casa da Platina pretende reduzir essa fragmentação, organizando os recursos necessários para que o jogador saiba o que fazer a seguir e acompanhe sua própria jornada sem perder atividades importantes.

O foco é ajudar a concluir jogos, não construir uma rede social, ranking competitivo ou vitrine de perfis.

## Funcionalidades planejadas

- Mapas interativos com filtros e progresso local, quando houver recursos licenciados disponíveis.
- Curadoria de guias externos e vídeos incorporados por meios autorizados.
- Importação opcional da biblioteca e conquistas públicas da Steam via SteamID ou URL de perfil, condicionada à validação da integração oficial.
- Atualização de pacotes na interface, backup e restauração do progresso local.
- Infraestrutura para traduções da interface.

## Experiência do jogador

A tela inicial será uma central de progresso, com acesso rápido aos jogos em andamento, guias, mapas, checklists e conquistas pendentes. A identidade visual combinará grafite escuro, prata e azul-ciano moderado, com tipografia clara, artes de jogos autorizadas e efeitos luminosos discretos. O roadmap pertence à documentação do projeto, não à home do aplicativo.

## Princípios

| Princípio | Compromisso |
| --- | --- |
| Gratuito | Nenhuma funcionalidade da versão oficial será bloqueada por pagamento. |
| Open source | Código original sob GPLv3; forks e contribuições são bem-vindos. |
| Local-first | O aplicativo prioriza execução e armazenamento locais. |
| Privacidade | Sem cadastro obrigatório, senha da Steam ou coleta desnecessária de dados. |
| Comunidade | Contribuições de código, traduções, guias e correções serão incentivadas. |
| Curadoria responsável | Conteúdos externos respeitarão as licenças, autorizações e créditos aplicáveis. |
| Independência | Integrações substituíveis; funcionalidades locais não dependerão do serviço Steam. |

## Tecnologias em uso e planejadas

| Camada | Tecnologia |
| --- | --- |
| Interface | React, TypeScript, Vite e CSS |
| Desktop | Tauri, Rust para operações nativas |
| Armazenamento | SQLite para o catálogo e o progresso local |
| Mapas | Leaflet, coordenadas não geográficas e recursos licenciados |
| Conteúdo | JSON validado, pacotes versionados |
| Integração Steam | Steam Web API; proxy opcional em Cloudflare Workers, sujeito à validação |
| Testes | Testes Rust e Node.js, além da verificação na janela nativa |
| Automação | GitHub Actions |
| Distribuição | GitHub Releases |

A prioridade é Windows. Linux e macOS poderão ser incorporados após validação. Android e iOS serão avaliados posteriormente.

## Roadmap inicial

- [x] `v0.1.0` — Fundação do aplicativo para Windows.
- [x] `v0.2.0` — Catálogo e gerenciamento local de pacotes de jogos.
- [x] `v0.3.0` — Modo Platina com roteiros, progresso local, alertas e controle de spoilers.
- [ ] `v0.4.0` — Integração opcional com Steam.
- [ ] `v0.5.0` — Motor de mapas interativos.
- [ ] `v0.6.0` — Progresso integrado, backup e funcionamento offline.
- [ ] `v0.7.0` — Experiência, desempenho e acessibilidade.
- [ ] `v0.8.0` — Ferramentas de contribuição e conteúdo adicional.
- [ ] `v0.9.0` — Beta público e preparação de lançamento.
- [ ] `v1.0.0` — Primeiro release estável para Windows.

O primeiro jogo candidato é **The Witcher 3: Wild Hunt**. A seleção depende da disponibilidade de fontes verificáveis e recursos com licenças compatíveis.

## Instalação

O executável e o instalador da v0.3.0 podem ser gerados localmente. Quando houver uma versão pública, ela será publicada na seção Releases deste repositório, com instruções e notas de versão. [Como compilar no Windows](#compilar-para-produção)

## Catálogo e pacotes de jogos

O catálogo começa vazio em uma instalação nova. Para experimentá-lo, use os arquivos fictícios em `exemplos/pacotes`.

| Pacote | Plataformas | Conteúdo adicional |
| --- | --- | --- |
| [Estação dos Ventos](exemplos/pacotes/estacao-dos-ventos.json) | PC | Guia de platina com jogo base e DLC |
| [Farol da Neblina](exemplos/pacotes/farol-da-neblina.json) | PC e Nintendo Switch | Nota e referência |
| [Metrô da Aurora](exemplos/pacotes/metro-da-aurora.json) | PlayStation 5 | Nenhum |

### Instalar e remover pacotes

1. Na janela **Casa da Platina**, clique em **Instalar pacote** e escolha um arquivo `.json` no computador.
2. Aguarde a confirmação. O jogo aparece no catálogo e seu cartão abre a página com a descrição, as plataformas, o conteúdo e os dados do pacote.
3. Para remover, abra a página do jogo, clique em **Remover pacote** e confirme na janela que aparece.

Para experimentar a busca, digite `metro`. Após limpar a busca, filtre por **Nintendo Switch** para ver o Farol da Neblina. Com **Todas as plataformas**, selecione **Sem conteúdo adicional** para ver Metrô da Aurora ou **Guia de platina** para ver Estação dos Ventos.

O aplicativo valida o pacote antes de gravá-lo. Arquivos inválidos e colisões de identificadores geram um aviso e preservam os jogos já instalados. Para trocar a versão de um pacote, remova a versão instalada e selecione o novo arquivo.

No Windows, os pacotes instalados ficam em `%LOCALAPPDATA%\com.casadaplatina.app\catalogo.sqlite`. O catálogo é lido desse banco ao abrir o aplicativo e continua disponível depois de fechar e reabrir a janela, inclusive offline.

### Criar um pacote

Copie um dos exemplos e salve sua versão como um arquivo `.json` em UTF-8 com até 1 MiB (1.048.576 bytes). Cada arquivo representa um jogo.

| Campo | Como preencher |
| --- | --- |
| `versao_esquema` | Use o número inteiro `1` para pacotes de catálogo, compatíveis com a v0.2.0, ou `2` para pacotes com guia. |
| `manifesto.identificador` | Escolha um identificador único e estável para o pacote, como `meu-projeto-jogo-exemplo`. |
| `manifesto.versao_pacote` | Use uma versão semântica como `1.0.0` e incremente-a quando alterar o pacote. |
| `manifesto.fonte` | Informe `nome` e `autoria`. O campo opcional `endereco` pode indicar a fonte original. |
| `manifesto.licenca` | Informe o `identificador` da licença aplicável ao conteúdo distribuído. O campo opcional `endereco` pode indicar os termos da licença. |
| `jogo` | Preencha `identificador`, `titulo`, `descricao` e `plataformas`. Use um identificador único para o jogo e liste uma ou mais plataformas sem repetição. |
| `jogo.id_aplicativo_steam` | Campo opcional da v0.4.0 nos esquemas `1` e `2`. Informe o AppID do jogo correspondente na Steam como número inteiro de `1` a `4294967295`. Para jogos sem correspondência e para versões anteriores do aplicativo, omita o campo. |
| `conteudos` | Cada nota ou referência tem `identificador`, `tipo` (`nota` ou `referencia`), `titulo` e `texto`. Use `[]` quando o pacote não tiver notas nem referências. |
| `guia` | Inclua este objeto apenas nos pacotes do esquema `2`. |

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

O Vite inicia em `http://127.0.0.1:1420` e o Tauri abre a janela nativa **Casa da Platina**. Confira se aparece o **Catálogo de jogos**. Para encerrar a execução, feche a janela ou pressione `Ctrl+C` no terminal.

### Executar os testes

Na raiz do repositório, confira a formatação Rust e execute os testes de pacotes, progresso local e spoilers.

```powershell
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo test --manifest-path src-tauri/Cargo.toml --locked
node --test .\testes\spoilers.test.mjs
```

Com as dependências Rust já no cache, você pode acrescentar `--offline` ao comando de testes. Para conferir o fluxo completo na interface, use o roteiro de verificação na janela nativa. [Teste manual do Modo Platina](#testar-um-guia-na-janela-do-windows)

### Compilar para produção

```powershell
pnpm.cmd tauri build -- --locked
```

O comando verifica os tipos com o TypeScript, compila a interface com o Vite e gera o executável e o instalador NSIS. A opção `--locked` exige que o Cargo use o `Cargo.lock` existente. Ao concluir, confira os arquivos pelo PowerShell.

```powershell
Get-Item .\src-tauri\target\release\casa-da-platina.exe
Get-Item '.\src-tauri\target\release\bundle\nsis\Casa da Platina_0.3.0_x64-setup.exe'
```

Para conferir a janela de produção, execute `& .\src-tauri\target\release\casa-da-platina.exe`. O catálogo abre com o servidor do Vite desligado.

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
