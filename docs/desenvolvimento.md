# Desenvolvimento no Windows

- [Preparar o ambiente](#pré-requisitos), [executar o aplicativo](#executar-em-desenvolvimento) e [gerar o instalador](#compilar-para-produção)
- [Executar os testes](#executar-os-testes) e consultar [verificações das versões anteriores](verificacoes-de-versao.md)
- [Progresso e recuperação](#progresso-e-recuperação), [rastreamento local da Steam](#rastreamento-local-da-steam) e [pacotes de conteúdo](#pacotes-de-conteúdo-para-contribuições-e-testes)
- [Índice dos guias](indice-dos-guias.md) e [padrão editorial](padrao-dos-guias.md)
- [Sistema de mapas e decisões para continuidade](sistema-de-mapas.md), [Pomar Branco](mapa-de-pomar-branco.md) e [compilação debug](#compilação-debug-solicitada-pelo-usuário)

## Orientação atual para os próximos chats

Em 13 de dezembro de 2026, o usuário definiu que os testes ficam com ele: não executar suítes, ensaios manuais ou abrir o aplicativo para validar alterações. Em 15 de dezembro, solicitou preparar as notas da v0.12.0, gerar o setup e fazer commit local. Esse pedido autorizou o build release/NSIS desta candidata; não executamos testes nem abrimos o aplicativo. Ele não autoriza publicar no GitHub nem torna builds release futuros automáticos. Depois desta entrega, compilar somente quando solicitado e registrar com precisão se a mudança foi apenas editada ou compilada.

## Pré-requisitos

- Windows x64 e Git para obter o código-fonte. [Git para Windows](https://git-scm.com/install/windows)
- Node.js 24 LTS com npm. [Downloads do Node.js 24](https://nodejs.org/en/download/archive/v24)
- Rust estável instalado via rustup, com a cadeia de ferramentas `stable-x86_64-pc-windows-msvc`. [Instalação do Rust](https://rustup.rs/)
- Visual Studio ou Microsoft C++ Build Tools com a carga de trabalho **Desenvolvimento para desktop com C++**, incluindo o compilador MSVC e o SDK do Windows. [Pré-requisitos do Tauri para Windows](https://v2.tauri.app/start/prerequisites/#windows)
- Microsoft Edge WebView2 Runtime para renderizar a interface na janela. Se ele estiver ausente, instale a versão Evergreen. [Download do WebView2](https://developer.microsoft.com/microsoft-edge/webview2/#download-section)

## Instalar as dependências

Abra um PowerShell na raiz do repositório. No VS Code, você pode usar **Terminal → Novo Terminal**.

```powershell
npm.cmd install --global pnpm@10.34.9
pnpm.cmd install --frozen-lockfile
```

O primeiro comando instala a versão do pnpm indicada em `package.json`. O segundo instala as dependências conforme `pnpm-lock.yaml`. A primeira compilação também baixa as dependências Rust fixadas em `src-tauri/Cargo.lock`.

## Executar em desenvolvimento

```powershell
pnpm.cmd tauri dev
```

O Vite inicia em `http://127.0.0.1:1420` e o Tauri abre a janela nativa **Casa da Platina**. O guia incluído na compilação e os pacotes instalados ficam disponíveis localmente. Use um perfil Windows de teste para conferir o rastreamento local de The Witcher 3. A configuração do serviço do catálogo online segue o roteiro da v0.7.0. Para encerrar a execução, use **Sair do aplicativo** ou pressione `Ctrl+C` no terminal. [Rastreamento local](verificacoes-de-versao.md#testar-com-uma-sessão-steam) · [Catálogo online](ux-v0.7.0.md#validação-com-dados-reais)

## Compilação debug solicitada pelo usuário

Executar a partir da raiz do repositório somente após o pedido de compilação. Estes são os comandos utilizados nas últimas entregas locais, com as dependências já instaladas e no cache:

```powershell
pnpm exec vite build --config .tmp/vite-debug.config.ts
node node_modules/@tauri-apps/cli/tauri.js build --debug --no-bundle --config .tmp/pomar-branco/tauri-ensaio.json -- --locked --offline
```

O primeiro comando prepara os arquivos estáticos da interface que serão incorporados ao aplicativo; a mensagem de produção do Vite não significa um executável Rust release. O segundo usa explicitamente `--debug` e deve terminar no perfil `dev [unoptimized + debuginfo]`. Não omitir `--debug`, não executar comandos de teste e não iniciar a janela depois da compilação. A chamada direta ao CLI evita o problema observado no Windows ao encaminhar `-- --locked` pelo comando pnpm tauri.

Nesta sessão, o carregador `runner` não encontrou `@vitejs/plugin-react`, e o Vite sem configuração alternativa recebeu `EPERM` ao resolver `src/principal.tsx`. O build da interface passou com uma configuração temporária, ignorada pelo Git, que preserva os links simbólicos e aponta `scheduler` diretamente para o pacote local:

```ts
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    preserveSymlinks: true,
    alias: [{
      find: /^scheduler$/,
      replacement: resolve(process.cwd(), 'node_modules/.pnpm/scheduler@0.28.0/node_modules/scheduler/index.js'),
    }],
  },
  clearScreen: false,
  server: {
    host: '127.0.0.1', port: 1420, strictPort: true,
    watch: { ignored: ['**/src-tauri/**'] },
  },
});
```

Se `.tmp/vite-debug.config.ts` não existir, recrie-a na raiz com esse conteúdo antes de executar o comando do Vite.

O arquivo `.tmp/pomar-branco/tauri-ensaio.json` é temporário, ignorado pelo Git e pode não existir em outro checkout. Seu conteúdo usado nesta sessão é:

```json
{
  "identifier": "com.casadaplatina.ensaio-pomar",
  "build": { "beforeBuildCommand": "", "beforeDevCommand": "" },
  "app": {
    "windows": [{
      "label": "principal",
      "title": "Casa da Platina · ensaio Pomar Branco",
      "width": 1270,
      "height": 940,
      "decorations": false
    }]
  }
}
```

Se necessário, recriar esse arquivo no diretório temporário do projeto para reproduzir a mesma entrega. A interface é compilada explicitamente antes porque a configuração desativa `beforeBuildCommand`. A opção `--offline` supõe dependências Rust já presentes; não instalar pacotes ou mudar o lockfile como etapa rotineira de cada compilação.

Esse executável usa o perfil isolado `com.casadaplatina.ensaio-pomar`, não a identidade padrão `com.casadaplatina.app`. Isso pode mudar o conjunto de dados recuperado em relação à instalação normal. Não trocar silenciosamente a identidade ou afirmar que a ausência de marcações em outro perfil representa perda de progresso. O nome ensaio é apenas a identificação desse perfil; usá-lo para compilar não autoriza executar testes.

Saída: `src-tauri/target/debug/casa-da-platina.exe`. No workspace desta sessão: `C:\Users\kawan\Documents\Projetos\Casa-da-Platina\src-tauri\target\debug\casa-da-platina.exe`. Ao concluir, informar o link do executável e seu diretório. Não gerar instalador, release, hashes ou verificações extras sem solicitação.

Se o Windows bloquear a substituição porque o debug está aberto, não compilar release como alternativa nem encerrar o aplicativo sem necessidade. Nesta sessão foi possível renomear o executável anterior dentro de `target/debug`, preservando o processo aberto, e repetir somente o comando debug. Usar um nome de backup ainda inexistente, sem sobrescrever outros arquivos. Se o bloqueio continuar, informar que o usuário precisa fechar o debug para permitir a substituição.

## Executar os testes

Os comandos desta seção ficam para o usuário, conforme a orientação atual registrada acima. Não executá-los automaticamente ao concluir mudanças ou compilar debug.

Na raiz do repositório, confira a formatação Rust e execute os testes do catálogo, dos mapas, do progresso, da recuperação e da integração Steam. Os testes usam perfis temporários e, na integração Steam, servidores HTTP simulados.

```powershell
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo test --manifest-path src-tauri/Cargo.toml --locked
node --test .\testes\*.test.mjs
```

Com as dependências Rust já no cache, você pode acrescentar `--offline` ao comando de testes. [Teste manual de mapas](#testar-um-mapa-na-janela-do-windows) · [Teste manual do Modo Platina](#testar-um-guia-na-janela-do-windows) · [Teste manual da Steam](verificacoes-de-versao.md#testar-com-uma-sessão-steam)

## Compilar para produção

```powershell
pnpm.cmd tauri build -- --locked
```

O comando verifica os tipos com o TypeScript, compila a interface com o Vite e gera o executável e o instalador NSIS. A opção `--locked` exige que o Cargo use o `Cargo.lock` existente. Ao concluir, confira os arquivos pelo PowerShell.

```powershell
Get-Item .\src-tauri\target\release\casa-da-platina.exe
Get-ChildItem -LiteralPath '.\src-tauri\target\release\bundle\nsis' -Filter '*-setup.exe'
```

Para conferir a janela de produção, execute `& .\src-tauri\target\release\casa-da-platina.exe`. O executável inclui a interface do aplicativo. Para carregar os jogos no Início e no Catálogo, a compilação precisa apontar para os serviços online configurados. [Pendências para distribuição](ux-v0.7.0.md#pendências-para-distribuição)

### Empacotar a beta para publicação

A distribuição usa o NSIS por usuário e mantém o identificador `com.casadaplatina.app`. O Tauri usa o ícone do aplicativo, as duas artes em `src-tauri/instalador/` e o modelo baseado no Tauri CLI 2.13.0. Ao atualizar o CLI, confira a compatibilidade do modelo, dos includes fornecidos pelo empacotador e dos argumentos do atualizador. [Modelo original](https://github.com/tauri-apps/tauri/tree/tauri-cli-v2.13.0/crates/tauri-bundler/src/bundle/windows/nsis) · [Instalador Windows do Tauri](https://v2.tauri.app/distribute/windows-installer/)

Configure as origens públicas HTTPS a seguir no processo de compilação. Use apenas a origem, sem usuário, senha ou caminho. Os serviços Node.js rodam no servidor atrás do HTTPS. A compilação inclui os endereços públicos.

| Serviço | Variável no build | Configuração privada do servidor |
| --- | --- | --- |
| Catálogo IGDB | `CASA_DA_PLATINA_CATALOGO_URL` | Execute `node .\proxy-igdb\iniciar.mjs` com `CASA_DA_PLATINA_IGDB_CLIENTE`, `CASA_DA_PLATINA_IGDB_SEGREDO` e `CASA_DA_PLATINA_IGDB_EXIBIR_CAPAS=1` para habilitar capas, artes e capturas. O proxy reverso encaminha as rotas `/v1/catalogo`, `/v1/jogo`, `/v1/capa` e `/v1/arte` para a porta local 47831. |
| Steam Web API | `CASA_DA_PLATINA_STEAM_URL_PROXY` | Execute `node .\proxy-steam\iniciar.mjs` com `CASA_DA_PLATINA_STEAM_CHAVE` no servidor. O proxy reverso encaminha as rotas `/v1/` do serviço Steam para a porta local 8787. |

**Iniciar platina** usa o esquema e os desbloqueios que o cliente Steam gravou no computador para o AppID 292030. A tela de **Integração Steam** usa o serviço online para vincular um perfil, importar a biblioteca e sincronizar conquistas do perfil. As definições da aba **Conquistas** tentam primeiro o esquema local, depois o serviço online e por fim a lista incluída para The Witcher 3. O histórico de versões consulta pelo serviço o feed público da Steam e tem notas incluídas para quando ele estiver indisponível. [Rotas do proxy Steam](../proxy-steam/README.md#contrato-http)

Use o [procedimento de assinatura](verificacoes-de-versao.md#preparar-a-distribuição-windows) para configurar a chave pública e uma URL HTTPS estável para o manifesto da beta. A rota `releases/latest` do GitHub aponta para uma release estável. Se a beta for publicada como *pre-release*, aponte o atualizador para um manifesto próprio da beta. Injete a chave privada e a senha somente na etapa de assinatura. Mantenha a mesma versão em `package.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/tauri.conf.json` e no manifesto. A candidata preparada em 15 de dezembro de 2026 usa a versão `0.12.0`. [Releases do GitHub](https://docs.github.com/en/rest/releases/releases#get-the-latest-release)

Com as duas origens no ambiente e a configuração do atualizador pronta, execute `pnpm.cmd tauri build --config CAMINHO_DA_CONFIGURACAO -- --locked`. Antes de publicar, abra o instalador assinado em um Windows de teste e confirme as imagens reais da IGDB, os recursos Steam online com um perfil autorizado, o rastreamento com um cache Steam real e a instalação após download pelo canal de atualização. [Resultados da beta](verificacoes-de-versao.md#beta-oficial-para-windows)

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

A escolha em **Configurações → Geral → Página de abertura** é salva no perfil local da interface e permanece neste computador. O backup de progresso não inclui essa preferência.

**Lembrar tamanho da janela** guarda nesse mesmo perfil as dimensões em modo normal. Ao reabrir, o tamanho é ajustado à área útil do monitor atual. Desativar a opção apaga a medida salva. Essa preferência fica fora do backup de progresso.

**Minimizar ao fechar** começa desligado e fica salvo no perfil deste dispositivo, fora do backup de progresso. Com a opção ativa, o botão de fechar na barra superior recolhe a janela para a área de notificação do Windows. Clique no ícone da Casa da Platina para reabrir a janela. **Sair do aplicativo** encerra o processo e está disponível em **Configurações → Geral** e no menu do ícone.

**Lembrar filtros** começa desligado. A preferência guarda no dispositivo a plataforma do Catálogo e, separadamente, os filtros, a ordem e os itens por página dos Guias. Ao reiniciar, cada lista abre na primeira página com a busca vazia. Um link com busca explícita continua abrindo o termo do link. Desligar a opção apaga os filtros salvos. Esses dados ficam fora do backup de progresso.

**Qualidade das capas**, em **Configurações → Desempenho**, aplica o modo Econômico aos cartões do Catálogo. O serviço aceita `variante: "economico"` nas requisições de capa e arte, e a ausência desse campo usa a qualidade padrão. Reinicie o serviço local da IGDB após atualizar o código para habilitar a nova variante. As capturas em tela cheia e os mapas usam suas fontes e resoluções habituais.

**Inicializar com o Windows** está disponível após a instalação pelo pacote NSIS. A opção começa desativada e usa a entrada de inicialização do usuário do Windows. Se o Windows desativar a entrada, reative-a em **Aplicativos de Inicialização** ou remova-a pelo aplicativo. O backup de progresso também exclui essa entrada. [Inicialização ao entrar no Windows](https://learn.microsoft.com/pt-br/windows/win32/setupapi/run-and-runonce-registry-keys)

A v0.6.0 abre os bancos da v0.5.0 no mesmo perfil. Ao abrir o progresso, o aplicativo registra e migra seu esquema no SQLite. Ao abrir o cache da Steam, move a preferência de atualização automática para o banco de progresso. Os identificadores das marcações, das etapas e dos pacotes continuam disponíveis para os vínculos existentes.

### Exportar e restaurar

O backup é um arquivo JSON local de até 64 MiB. A versão `1` tem o identificador de formato `casa-da-platina-backup` e uma soma SHA-256 dos dados. O arquivo contém apenas as marcações manuais, as etapas atuais, os modos de spoilers, a preferência de atualização automática da Steam e a lista dos pacotes instalados no momento da exportação. Cada referência inclui o identificador do pacote, o identificador do jogo, o título e a versão. Marcações de jogos que já tiveram o pacote removido ficam associadas ao identificador do jogo.

Se você instalou pacotes complementares ou de teste, guarde os arquivos separadamente para recuperar o conteúdo. A biblioteca e as conquistas importadas podem ser consultadas novamente após vincular um perfil Steam. O backup exclui o SteamID, o cache da integração, as credenciais e as configurações do proxy.

1. Em **Configurações → Backup e recuperação**, clique em **Exportar backup**. Escolha uma pasta e um nome novo para o arquivo. O aplicativo mostra o caminho quando termina de salvar.
2. No mesmo painel, clique em **Abrir backup** e selecione o arquivo. O aplicativo confere o formato, a versão, a integridade e os dados. A prévia mostra os totais do progresso, a preferência da Steam, os pacotes ausentes e os que estão instalados em outra versão.
3. Selecione **Restaurar estes dados** e confira a confirmação. **Restaurar e substituir** aplica as marcações, etapas e preferências da prévia no lugar das atuais. **Cancelar** volta à prévia.
4. Antes da troca, o aplicativo grava a cópia de recuperação. Se a gravação da cópia falhar, o progresso atual é preservado. Se a restauração for interrompida antes de confirmar a transação SQLite, reabra o aplicativo para usar os dados anteriores.
5. Para recuperar o estado anterior a uma restauração já aplicada, acesse **Configurações → Backup e recuperação → Abrir cópia de recuperação**, confira a prévia e confirme. O arquivo de recuperação passa a guardar o estado que estava ativo antes dessa nova restauração.
6. Para recuperar o conteúdo de um pacote que você instalou manualmente, escolha o arquivo correspondente em **Configurações → Armazenamento → Instalar pacote**. Quando a prévia tiver apenas o identificador do jogo, procure um pacote com aquele `jogo.identificador`. As marcações reaparecem nos itens com os mesmos identificadores.

### Testar backup em um perfil isolado

Use uma compilação de teste para restaurar em um perfil vazio sem tocar no perfil padrão. Na raiz do repositório, depois de preparar as dependências, execute os comandos abaixo. Um novo identificador abre outro perfil a cada execução. [Preparar o ambiente](#pré-requisitos)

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

## Rastreamento local da Steam

A v0.8.0 acompanha as conquistas de **The Witcher 3** após **Iniciar platina**. A tela **Steam** mostra a situação da leitura local. O catálogo online e as informações públicas do jogo seguem seus fluxos de consulta. A integração experimental de biblioteca da v0.4.0 fica registrada no histórico técnico. [Como testar o rastreamento no Windows](verificacoes-de-versao.md#testar-com-uma-sessão-steam) · [Verificação da integração experimental](verificacoes-de-versao.md#verificação-da-v040)

## Pacotes de conteúdo para contribuições e testes

Os pacotes em JSON servem para preparar e testar guias e mapas, manter conteúdo complementar e cadastrar um jogo em casos excepcionais, como um lançamento ainda ausente na base externa. O fluxo principal do jogador começa no catálogo online, preenchido automaticamente. Para testar o formato e os recursos do app, use os exemplos fictícios em `exemplos/pacotes`.

| Pacote | Plataformas | Conteúdo adicional |
| --- | --- | --- |
| [Arquipélago do Âmbar](../exemplos/pacotes/arquipelago-do-ambar.json) | PC | Mapa com duas regiões, três camadas e guia de platina |
| [Estação dos Ventos](../exemplos/pacotes/estacao-dos-ventos.json) | PC | Guia de platina com jogo base e DLC |
| [Farol da Neblina](../exemplos/pacotes/farol-da-neblina.json) | PC e Nintendo Switch | Nota e referência |
| [Metrô da Aurora](../exemplos/pacotes/metro-da-aurora.json) | PlayStation 5 | Nenhum |

### Instalar, remover e reinstalar pacotes

1. Na janela **Casa da Platina**, abra **Configurações → Armazenamento → Instalar pacote** e escolha um arquivo `.json` no computador.
2. Aguarde a confirmação. O jogo aparece na seção **Disponíveis neste dispositivo** do Catálogo. O cartão abre a página com a descrição, as plataformas e o conteúdo do pacote.
3. Use **Remover pacote** na página do jogo e confirme. O aplicativo libera o conteúdo do pacote e compacta o catálogo quando possível. Se a compactação falhar, o espaço interno pode ser reutilizado em novas instalações.
4. Para conferir a reinstalação, marque o diário no mapa do Arquipélago do Âmbar, remova o pacote e confira que ele saiu da lista. Instale-o novamente. O diário deve voltar marcado no mapa e no checklist.

Para testar os filtros com os exemplos instalados, digite `metro`. Após limpar a busca, filtre por **Nintendo Switch** para ver o Farol da Neblina. Com **Todas as plataformas**, selecione **Sem conteúdo adicional** para ver Metrô da Aurora ou **Mapa interativo** para ver o Arquipélago do Âmbar. O filtro **Guia de platina** inclui Arquipélago do Âmbar e Estação dos Ventos.

O aplicativo valida o pacote antes de gravá-lo. Arquivos inválidos e colisões de identificadores geram um aviso e preservam os jogos já instalados.

No Windows, os pacotes instalados ficam em `%LOCALAPPDATA%\com.casadaplatina.app\catalogo.sqlite`. A seção **Disponíveis neste dispositivo** é lida desse banco ao abrir o aplicativo. A listagem geral de jogos é carregada pela internet.

### Atualizar um pacote

Para indicar o vínculo de uma conquista do guia com a Steam, preencha `jogo.id_aplicativo_steam` e o campo opcional `identificador_conquista_steam` na entrada de `guia.conquistas`. Use o identificador do esquema Steam, como `EP2_11` para “A arma ‘B’” em The Witcher 3. O guia e os marcadores vinculados podem refletir o desbloqueio da conta em uso. As marcações manuais continuam salvas pelos identificadores próprios do pacote.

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

Use o pacote Estação dos Ventos como modelo. O objeto `guia` reúne as etapas do roteiro, as conquistas e as listas de verificação. [Pacote de exemplo](../exemplos/pacotes/estacao-dos-ventos.json)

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

Copie o Arquipélago do Âmbar, use o esquema `3` e escolha identificadores próprios para o pacote e o jogo. Para atualizar um pacote existente, mantenha os identificadores do jogo e dos itens já vinculados ao progresso. O JSON inteiro, com as imagens incorporadas, deve caber em 1 MiB. [Pacote de exemplo](../exemplos/pacotes/arquipelago-do-ambar.json)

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

## Como contribuir

Abra uma issue para discutir mudanças maiores. Relatos de bugs ficam mais fáceis de investigar com a versão do app, o que você esperava e os passos para reproduzir o problema.

Ao sugerir guias, mapas ou outros conteúdos, indique a edição, a plataforma, as fontes e as licenças dos recursos. Consulte as [notas sobre conteúdo de terceiros](conteudo-de-terceiros.md). Mantenha credenciais e dados pessoais fora de arquivos, capturas e issues.
