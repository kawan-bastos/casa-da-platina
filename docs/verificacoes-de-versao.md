# Verificações de versão

Registro dos testes e ambientes usados em cada entrega. A revisão anterior da experiência está em [UX da v0.7.0](ux-v0.7.0.md).

## Verificação da v0.9.0

A v0.9.0 acrescenta **Configurações → Atualizações**. A busca começa em segundo plano ao abrir uma compilação configurada e pode ser repetida pela tela. A última verificação bem-sucedida fica salva no perfil. O sino registra um aviso por versão, com um link para a tela. **Agora não** marca esse aviso como lido e mantém **Baixar e instalar** disponível. Depois da autorização, a tela mostra o andamento do download quando o servidor informa o tamanho. O instalador NSIS fecha e reabre o aplicativo após a verificação da assinatura.

### Preparar a distribuição Windows

O fluxo mantém o instalador NSIS por usuário e usa o atualizador do Tauri. A compilação local padrão mostra a versão instalada e informa que o serviço está indisponível. Para ativar o canal de produção, prepare uma configuração adicional fora do repositório com o conteúdo abaixo. Substitua `CHAVE_PUBLICA` pelo texto completo do arquivo `.pub`. O endpoint pressupõe um repositório público com uma versão publicada marcada como a mais recente. Em outro serviço, use a URL HTTPS que disponibiliza o mesmo manifesto aos jogadores.

```json
{
  "bundle": { "createUpdaterArtifacts": true },
  "plugins": {
    "updater": {
      "pubkey": "CHAVE_PUBLICA",
      "endpoints": ["https://github.com/kawan-bastos/casa-da-platina/releases/latest/download/latest.json"]
    }
  }
}
```

1. Gere o par de produção com `pnpm.cmd tauri signer generate -w CAMINHO_PROTEGIDO`. Guarde uma cópia segura da chave privada e da senha. Use a mesma chave para as versões atendidas pelo canal. Mantenha a chave privada e a senha no armazenamento de segredos ou em um arquivo protegido fora do repositório. Injete `TAURI_SIGNING_PRIVATE_KEY` e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` no processo de compilação e remova-as ao terminar. A variável da chave aceita um caminho para o arquivo protegido. Desative a impressão dos valores no terminal ou no serviço de compilação. Apenas a chave pública entra no aplicativo.
2. Compile com `pnpm.cmd tauri build --config CAMINHO_DA_CONFIGURACAO -- --locked`. Confira o instalador e o arquivo `.sig` em `src-tauri/target/release/bundle/nsis`. O Tauri 2.13.0 grava a versão na assinatura. O atualizador exige HTTPS, valida o certificado TLS, recusa versões menores e verifica se o instalador e a versão anunciada correspondem à assinatura. Se assinar um instalador à parte, use `tauri signer sign --app-version VERSAO` e assine o arquivo final.
3. Prepare um `latest.json` por versão. Use `{"version":"0.9.0","platforms":{"windows-x86_64":{"url":"URL_HTTPS_DO_INSTALADOR","signature":"CONTEUDO_DO_ARQUIVO_SIG"}}}` para a primeira. Copie o conteúdo da assinatura como valor de `signature`. No fluxo de distribuição, disponibilize o instalador e a assinatura no endereço daquela versão antes de promovê-la e disponibilizar o manifesto mais recente. A primeira publicação precisa de um manifesto válido para que a própria 0.9.0 possa responder **Você está em dia**.

Não há um fluxo de release versionado no repositório. A preparação reutiliza o comando de compilação e a distribuição do instalador NSIS. A criação da chave de produção, a escolha do serviço HTTPS, o provisionamento do manifesto e a disponibilização pública dos artefatos ficam pendentes. [Configuração e assinatura do atualizador Tauri](https://v2.tauri.app/plugin/updater/)

### Repetir os dois caminhos no Windows

Use uma máquina virtual Windows x64 ou uma conta de teste sem dados reais do aplicativo. Faça os dois caminhos no mesmo perfil. Para builds de teste na mesma conta de uso diário, sobrescreva `identifier` e `productName` com os mesmos valores exclusivos em todas as versões e instale em uma pasta própria.

1. Gere o instalador da v0.8.0 em uma cópia do commit `ecf5e39` com `pnpm.cmd tauri build -- --locked`. Instale, acompanhe The Witcher 3, confira uma conquista local, marque um item do checklist, salve a etapa de um roteiro e mude a página de abertura. Se usar um cache Steam fictício, guarde seus arquivos fora da instalação habitual. Feche por **Configurações → Geral → Sair do aplicativo**.
2. Gere a v0.9.0 com a configuração adicional acima, usando um endpoint HTTPS controlado e uma chave exclusiva de teste. Para HTTPS local, confie no certificado somente na máquina virtual de teste. Execute o instalador da v0.9.0 sobre a mesma instalação. Abra o aplicativo e confira a versão instalada, a platina, o checklist, a etapa salva, a página de abertura e a conta e conquista Steam. Para provar a leitura do histórico persistido, retire temporariamente o cache fictício depois da primeira leitura e confira o desbloqueio com o cache indisponível.
3. Gere outro instalador com a mesma configuração e uma segunda sobrescrita `--config` contendo `{"version":"0.9.1"}`. Preserve a versão do repositório em 0.9.0. Sirva o instalador e o manifesto da 0.9.1 assinada pelo mesmo par de teste. Abra a 0.9.0 e confirme o aviso no sino. Clique em **Agora não**. Confira que a versão instalada continua 0.9.0 e que a mesma atualização pode ser instalada pela tela. O servidor deve registrar apenas consultas ao manifesto até que você autorize o download.
4. Antes de instalar, faça o endpoint devolver `204` e confirme **Você está em dia**. Em seguida, devolva `503` e confira o erro e **Tentar verificar novamente**. Volte a servir o manifesto, mas altere um byte de uma cópia do instalador servido, mantendo a assinatura original. Clique em **Baixar e instalar**. Confira a rejeição da assinatura e que a 0.9.0 continua aberta. Repita com o arquivo original e o manifesto válido.
5. Ao usar o instalador assinado correto, confira o andamento, o fechamento e a reabertura pela 0.9.1. Volte à tela de atualizações e confira **Você está em dia** com a nova versão. Repita a conferência dos mesmos dados do passo 2.

### Resultados no Windows

Validação em 4 de dezembro de 2026 no Windows 11 x64 com Tauri e CLI `2.13.0`, plugin de atualização `2.14.1`, Rust `1.100.1` (MSVC), Node.js `24.22.3` e pnpm `10.34.9`. Os instaladores usaram a mesma identidade e pasta de teste. O servidor rodou em HTTPS local, com certificado aceito apenas nas cópias de teste. A Steam fictícia ficou em outra pasta.

| Verificação | Resultado |
| --- | --- |
| NSIS 0.8.0 → 0.9.0 | Instalador executado sobre a instalação anterior. Permaneceram o pacote local, a conquista marcada, dois itens de checklist, a etapa do roteiro, a página de abertura e a platina Steam com conta e horário do desbloqueio. |
| Atualizador 0.9.0 → 0.9.1 assinada | A consulta inicial encontrou a atualização. Após a autorização, a tela mostrou progresso, o NSIS instalou o artefato e o aplicativo reabriu na versão 0.9.1. Os mesmos dados foram conferidos. Nas duas trocas, o arquivo fictício já estava indisponível, o que confirmou a leitura do desbloqueio gravado no banco do aplicativo. |
| Adiamento e nova consulta | O aviso do sino foi marcado como lido. A versão mais nova continuou disponível na tela com zero pedidos de download. Uma resposta `204` mostrou **Você está em dia**. Uma resposta `503` na consulta mostrou a opção de tentar novamente e preservou a data da última verificação bem-sucedida. |
| Falhas e assinatura | Um `503` no download manteve a versão instalada aberta e ofereceu nova tentativa. O atualizador rejeitou um instalador alterado e um manifesto que anunciava uma versão diferente da versão assinada. Um endereço de download em HTTP foi bloqueado. |
| Interface e acessibilidade | Capturas e medidas no WebView2 a 1.586 × 992, 1.000 × 680 e 620 × 570. Conferidos a ordem dos controles com Tab, o foco visível, a ativação com Enter e a região de status na árvore de acessibilidade. A fala de um leitor de tela ficou sem teste. |
| Compilação e testes | TypeScript, Vite e formatação Rust passaram. Foram aprovados 77 testes Rust em modo release e 55 testes Node.js. O instalador NSIS padrão da 0.9.0 foi gerado e passou no teste de integridade do 7-Zip. |

## Verificação da v0.8.0

### Rastreamento local de The Witcher 3

A aba **Conquistas** pode ser consultada antes de iniciar ou depois de desistir da platina. A lista prioriza o esquema local e tem uma relação incluída de 78 títulos e identificadores para uso offline. A lista incluída não leva descrições, ícones nem dados de jogador. **Conquistas alcançadas** indica o progresso lido da Steam enquanto o rastreamento está ativo.

**Iniciar platina** grava a adesão para o AppID `292030` no banco `progresso.sqlite`. No Windows, a descoberta usa o Registro e as pastas padrão da Steam. O app consulta `ActiveUser` da instalação e lê as contas em `config/loginusers.vdf`. Sem uma conta ativa identificável, usa a única conta conhecida ou pede uma escolha quando há várias.

O processo nativo consulta o cache a cada dois segundos após a ativação. Ele abre `appcache/stats/UserGameStatsSchema_292030.bin` e `UserGameStats_<conta>_292030.bin` em modo somente leitura. O esquema local fornece nomes, traduções e identificadores. Para `EP2_11` (“A arma ‘B’”), o identificador vem do bit 12 da estatística 54. Os horários, quando disponíveis, vêm de `AchievementTimes`. Os arquivos binários usam o formato KeyValues. [Referência KeyValues da Valve](https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/public/tier1/KeyValues.h)

O rastreador confirma a estabilidade de arquivos alterados antes de interpretar os dados e compara as leituras para evitar gravações repetidas. Um cache ausente ou ainda sem dados suficientes deixa a porcentagem em aberto. Uma falha temporária mantém o último resultado confirmado da conta. O app grava esse resultado por conta e AppID, relê o cache ao iniciar e envia mudanças às telas abertas. A área de notificação mantém o processo nativo em execução.

O rastreamento usa o cache local, mesmo com o proxy e o catálogo online indisponíveis. A importação de biblioteca do protótipo saiu da interface e dos comandos do aplicativo nesta versão. Checklists, etapas e marcações manuais continuam no progresso do guia e no backup existente. Os dados de rastreamento ficam no computador e podem ser recuperados do cache Steam. Vínculos explícitos com conquistas atualizam as entradas do guia e seus marcadores, quando houver.

### Resultados no Windows

Validação local em 4 de dezembro de 2026, no Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 77 passaram. Os dois casos auxiliares de interrupção rodaram como subprocessos dos testes correspondentes. Os testes novos cobrem `EP2_11` e seu horário, bit 31, cache ausente ou truncado, 0% confirmado, conta ambígua, troca de conta, persistência e cadastro idempotente. |
| `node --test .\testes\*.test.mjs` | 54 passaram, incluindo o vínculo Steam no mapa, o catálogo e os checklists. |
| `pnpm.cmd tauri build -- --locked --offline` | TypeScript, Vite e Rust concluídos. Executável `0.8.0` e instalador NSIS x64 gerados. O teste de integridade do instalador passou no 7-Zip. |
| Janela nativa com instalação Steam existente e perfil do app isolado | Abertura de página, guia e mapa sem ativação. Clique em **Iniciar platina**, repetição do comando sem duplicar a entrada e leitura local das 78 definições, incluindo “A arma ‘B’”. O cache obtido nessa sessão não continha um desbloqueio positivo do piloto. |
| Janela nativa com arquivos fictícios fora da Steam | Cache ausente exibiu a orientação sem porcentagem. O 0% apareceu após uma leitura que o confirmou. `EP2_11` atualizou o mapa, **Conquistas** e o progresso, que se manteve com um arquivo truncado. A atualização continuou com a janela oculta na área de notificação. A reabertura recuperou um desbloqueio escrito com o processo encerrado, atualizou o vínculo no guia e manteve o checklist manual durante a troca de conta. |

No teste anterior relatado com SAM, “A arma ‘B’” (`EP2_11`) apareceu cerca de dois segundos após o horário de desbloqueio registrado pela Steam. O teste da v0.8.0 usou leitura da instalação existente e escreveu apenas em arquivos fictícios. A medição durante uma partida, a recuperação de conquistas preexistentes em uma instalação nova e a troca de conta pelo cliente Steam ficam pendentes. O seletor de pasta pode ser verificado em um Windows onde a Steam esteja fora dos caminhos detectáveis.

### Testar com uma sessão Steam

1. No Windows, abra a Steam com uma conta que já tenha conquistas em The Witcher 3. Abra a Casa da Platina em um perfil de teste e entre em `#/jogos/steam/292030`, inclusive pelo botão do guia se o catálogo estiver offline. Visite **Conquistas**, **Guia de Platina** e, com um pacote de mapa instalado, abra o mapa. Em **Meu progresso**, confira que a platina Steam ainda não aparece.
2. Volte à página de The Witcher 3 e clique em **Iniciar platina**. Se houver várias contas e o app não identificar a ativa, escolha a mesma conta usada na Steam. Caso apareça **Localizar Steam**, abra o local do atalho da Steam no Windows e selecione a pasta que contém `steam.exe`.
3. Compare as conquistas que já existiam na Steam com **Conquistas → Alcançadas** e com o total em **Meu progresso**. Confira que há uma única entrada da platina Steam. Marque manualmente um item do checklist de Zoltan e confira se ele permanece marcado ao trocar de aba e ao reabrir a Casa da Platina.
4. Para verificar a leitura inicial, repita em uma instalação nova da Steam, em outro computador ou máquina virtual, com a mesma conta e sem cache prévio do jogo. Inicie a platina antes de abrir The Witcher 3. Confirme que a tela mostra **Abra o jogo pela Steam para carregar suas conquistas** e deixa a porcentagem em aberto. Abra o jogo pela Steam e confira que o histórico aparece sem clicar novamente. Preserve os caches da sua instalação habitual.
5. Em **Configurações → Geral**, ative **Minimizar ao fechar**. Deixe um mapa aberto, recolha a janela e desbloqueie uma conquista jogando normalmente. Anote quando a Steam registrou o desbloqueio e quando ele apareceu na Casa da Platina. Reabra a janela pela área de notificação e confira a conquista e o total nas duas telas. Para testar com o app completamente fechado, escolha **Sair do aplicativo**, desbloqueie outra conquista e reabra o app. O total deve incluir o novo registro automaticamente.
6. Se houver uma segunda conta, troque para ela no cliente e confira o nome e o progresso exibidos. Volte à primeira conta e verifique que o app recuperou o resultado dela, com o checklist manual preservado.

## Verificação da v0.6.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile --offline` | Os 75 pacotes foram instalados em uma pasta temporária limpa com `--store-dir` apontando para o cache `.pnpm-store` do projeto. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 69 testes passaram. Abriram um perfil fictício no formato v0.5.0, restauraram um backup em perfil limpo, rejeitaram arquivos inválidos e recuperaram os dados anteriores após interromper subprocessos durante a restauração e a atualização de pacote. |
| `node --test .\testes\*.test.mjs` | 33 testes passaram, incluindo os vínculos do mapa, spoilers e a Steam simulada. |
| Compilação Windows com perfil isolado | A v0.6.0 foi compilada com o comando de teste do [guia de desenvolvimento](desenvolvimento.md#testar-backup-em-um-perfil-isolado). O catálogo, o roteiro, os mapas e as marcações funcionaram com a rede externa da WebView2 bloqueada e persistiram ao reiniciar. A atualização inválida foi recusada. A cópia gerada pelo comando de atualização foi instalada, removida e reinstalada com o progresso preservado. A Steam pausou e retomou as consultas a um proxy local simulado. |
| Seletores nativos de backup | Uma compilação de desenvolvimento em perfis isolados, com a rede externa bloqueada, exportou um backup pelo seletor do Windows, rejeitou uma cópia corrompida e restaurou em perfil limpo. Foram conferidos o cancelamento da confirmação, a lista de pacotes ausentes e a cópia de recuperação. |
| `pnpm.cmd tauri build -- --locked` | TypeScript, Vite e Rust concluídos. Executável e instalador NSIS x64 v0.6.0 gerados. |
| Verificação do instalador NSIS | O 7-Zip testou e extraiu o instalador. O executável original e o extraído são x64 e têm versão `0.6.0`. A licença do Leaflet coincide com a do repositório. |

A consulta autenticada à Valve depende de uma chave de aplicação configurada privadamente e de um perfil autorizado. A verificação desta versão usou respostas simuladas. [Viabilidade da integração Steam](viabilidade-steam.md)

## Verificação da v0.5.0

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

### Verificação do motor de mapas

O Leaflet 1.9.4 usa `CRS.Simple` para alinhar os marcadores aos pixels de cada região e `ImageOverlay` para exibir o PNG recuperado do catálogo local pelo Tauri. O React controla as camadas, a busca e os detalhes. O motor é carregado ao abrir o mapa, com aproximadamente 45 kB de JavaScript comprimido no build medido. A distribuição inclui o aviso BSD-2-Clause. [Referência do Leaflet 1.9.4](https://leafletjs.com/reference-1.9.4.html) · [Licença incluída](../public/licencas/leaflet.txt)

Em 30 de novembro de 2026, o executável compilado exibiu as duas cartas do Arquipélago do Âmbar em uma janela Windows de 1.000 × 680, com a rede externa da WebView bloqueada e o acesso ao aplicativo local preservado. A verificação incluiu zoom, arraste, camadas, troca de região e detalhes. No catálogo isolado, o Farol da Neblina mostrou o aviso de ausência de mapa. Uma cópia com a imagem inválida manteve os marcadores disponíveis e exibiu uma opção de nova tentativa.

A verificação de desempenho usou uma cópia do Arquipélago do Âmbar com 1.200 marcadores distribuídos em três camadas na Ilha da Enseada. O zoom e o arraste responderam sem travamento perceptível durante a verificação manual. A busca por `Marco 1200` reduziu a lista a um resultado. No enquadramento inicial, os pontos próximos se sobrepuseram. A observação foi visual, sem medição de quadros por segundo ou uso de memória.

Em outro perfil de teste, marcar o diário no mapa atualizou o checklist. Marcar a conquista no roteiro atualizou o mapa e o filtro **Ocultar concluídos**. Os três modos de spoiler foram exercitados na janela nativa. Apenas consultar a etapa seguinte manteve o refúgio oculto. Salvar a etapa liberou o ponto, a camada, a busca e os detalhes. Após fechar e reabrir o aplicativo, as duas marcações, a etapa e o modo de spoilers foram conferidos no SQLite desse perfil.

## Verificação da v0.4.0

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
| Steam Web API ao vivo | A sondagem de conectividade sem credenciais foi registrada. A validação autenticada continua pendente por falta de chave configurada privadamente e perfil autorizado. [Sondagem e resultados](viabilidade-steam.md#sondagem-ao-vivo) |

## Verificação da v0.3.0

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

## Verificação da v0.2.0

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile` | Dependências conferidas com o lockfile. |
| `cargo fmt --manifest-path src-tauri/Cargo.toml -- --check` | Formatação Rust conferida. |
| `cargo test --manifest-path src-tauri/Cargo.toml --locked --offline` | 14 testes passaram, incluindo validação, duplicatas, concorrência, persistência e remoção. |
| Fluxo na janela nativa com dados de teste isolados | Os dois arquivos de exemplo foram instalados no mesmo aplicativo. Busca, filtros, detalhes, avisos de importação, reabertura e remoção foram conferidos. |
| `pnpm.cmd tauri build -- --locked` | Verificação TypeScript e compilação Vite concluídas. Executável e instalador `Casa da Platina_0.2.0_x64-setup.exe` gerados. |
| Executável extraído do instalador | Versão `0.2.0` conferida. O catálogo abriu com o Vite desligado e continuou disponível após recarregar a página com a rede da WebView simulada como indisponível. |
