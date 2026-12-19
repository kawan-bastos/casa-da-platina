# Atualizações do aplicativo no Windows

A v0.13.0 é a primeira versão prevista para o canal público do atualizador e será uma release normal do GitHub. O aplicativo consulta `https://github.com/kawan-bastos/casa-da-platina/releases/latest/download/latest.json` ao abrir e quando a pessoa escolhe **Configurações → Atualizações → Verificar atualizações**. Quando encontra uma versão superior, registra uma notificação no sino. [Atualizador do Tauri](https://v2.tauri.app/plugin/updater/) · [Última release no GitHub](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases)

Se a verificação de abertura encontrar uma versão superior, o aplicativo mostra um pop-up com a nova versão. **Baixar e instalar** inicia o download e abre **Configurações → Atualizações** para acompanhar o progresso. **Agora não** e `Esc` fecham o aviso naquela sessão e a versão segue disponível pela tela de atualizações e pelo histórico do sino. Na próxima abertura, o aviso volta a aparecer se ainda houver uma versão superior. Na verificação manual, o resultado aparece na própria tela de atualizações.

Depois que uma versão superior substituir a instalação existente, o app mostra **O que mudou** na primeira abertura dessa versão. Isso vale tanto para a instalação iniciada no app quanto para o setup executado manualmente sobre a versão anterior. O NSIS registra a troca ao concluir a instalação. Ao abrir, o app compara a versão registrada com a do executável e lê as notas incluídas no pacote, mesmo sem internet. Uma instalação nova ou uma reinstalação da mesma versão abre normalmente. O usuário fecha as notas com **Continuar** ou `Esc`.

Quando as notas excedem a altura do quadro, o texto tem rolagem vertical própria. O título, a versão instalada e o botão **Continuar** ficam fora da área de rolagem. Use o mouse ou o touchpad sobre o texto. Pelo teclado, use `Tab` para dar foco ao quadro **Notas da versão** e role com as setas.

Quem instalou a v0.11.0 ou o setup local anterior da v0.12.0 precisa instalar uma vez o novo setup da release. O canal vem embutido nessa compilação, que usa o mesmo identificador `com.casadaplatina.app` e o NSIS por usuário. Em uma atualização sobre a instalação atual, o assistente usa a mesma pasta do aplicativo e o perfil continua com seus dados locais.

## Conferir o pop-up no debug

Depois de recompilar o debug do Windows com essa mudança, abra o executável pela sessão abaixo. O Tauri também recebe a variável se `pnpm.cmd tauri dev` for iniciado pela mesma sessão.

```powershell
$env:CASA_DA_PLATINA_PREVIA_ATUALIZACAO = '1'
try {
    & .\src-tauri\target\debug\casa-da-platina.exe
} finally {
    Remove-Item -LiteralPath Env:CASA_DA_PLATINA_PREVIA_ATUALIZACAO
}
```

A prévia abre o aviso com uma versão fictícia um número de correção acima da instalada. **Baixar e instalar** simula a conclusão e abre **O que mudou** com notas de exemplo. **Agora não** e `Esc` fecham o aviso inicial. A prévia é local e temporária, sem consulta ao canal, download ou gravação no histórico do sino. O executável de release ignora a variável.

## Configurar a assinatura de produção

Use o mesmo par de assinatura do Tauri em todas as versões deste canal. Na primeira publicação, se o projeto ainda precisar de um par, crie-o no Windows em um local protegido fora do repositório. O comando pede uma senha e grava o arquivo privado e seu correspondente `.pub`. Guarde uma cópia protegida da chave privada e da senha.

```powershell
pnpm.cmd tauri signer generate -w 'CAMINHO_PROTEGIDO\casa-da-platina.key'
```

| Entrada | Conteúdo | Onde configurar no GitHub Actions |
| --- | --- | --- |
| `TAURI_SIGNING_PUBLIC_KEY` | Texto completo do arquivo `.pub`. O script inclui esse valor no aplicativo. | Variável do repositório |
| `TAURI_SIGNING_PRIVATE_KEY` | Chave privada. No Windows local, pode ser o caminho absoluto para o arquivo protegido. | Segredo com o conteúdo do arquivo privado |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Senha da chave privada. | Segredo do repositório |

Cada versão gera um novo `.sig` para seu instalador. Use a mesma chave privada de produção nas próximas releases, pois os aplicativos já instalados conferem a assinatura com a chave pública embutida. O Tauri vincula a assinatura ao instalador e à versão, e o empacotamento copia o conteúdo do `.sig` para o campo `signature` do `latest.json` daquela release. [Assinatura do Tauri](https://v2.tauri.app/plugin/updater/#signing-updates) · [Manifesto estático](https://v2.tauri.app/plugin/updater/#static-json-file)

### Guardar a assinatura para outro Windows

Guarde uma cópia criptografada de `casa-da-platina.key` e `casa-da-platina.key.pub` fora do projeto e salve a senha original no seu gerenciador de senhas. O arquivo `senha-local.clixml` facilita a compilação no perfil atual do Windows. Para uma reinstalação do Windows, você precisa dos arquivos de chave e da senha que guardou separadamente.

Para copiar a senha atual sem exibi-la no terminal, use este comando no perfil do Windows que criou o arquivo. Desative o histórico e a sincronização da área de transferência antes de copiar e cole a senha direto no gerenciador de senhas.

```powershell
$arquivoDaSenha = Join-Path $env:LOCALAPPDATA 'Casa-da-Platina-Distribuicao\assinatura-v2\senha-local.clixml'
$credencial = Import-Clixml -LiteralPath $arquivoDaSenha -ErrorAction Stop
try {
    Set-Clipboard -Value $credencial.GetNetworkCredential().Password
} finally {
    $credencial.Password.Dispose()
}
```

Depois de salvar a senha, limpe a área de transferência com `Set-Clipboard -Value ''`. Em outro Windows, restaure os dois arquivos de chave na pasta `assinatura-v2` e recrie `senha-local.clixml` com a senha do gerenciador.

O primeiro instalador assinado com o par novo precisa ser instalado manualmente por quem usa uma versão com a chave antiga. As versões seguintes podem ser atualizadas pelo aplicativo com o novo par. [Assinatura de atualizações do Tauri](https://v2.tauri.app/plugin/updater/#signing-updates)

## Preparar os arquivos da release

Antes de empacotar, alinhe a versão `X.Y.Z` em `package.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` e `src-tauri/tauri.conf.json`. A compilação usa a versão já gravada nesses arquivos.

Para a tela **O que mudou**, prepare `notas-da-atualizacao-vX.Y.Z.txt` em UTF-8, com uma mudança por linha ou pequenos parágrafos. O comando local procura primeiro em `docs`, depois em `.tmp`, e exige um arquivo com conteúdo. Use `.tmp` para manter o resumo local ou informe outro caminho com `-ArquivoDeNotas`. O empacotamento inclui esse texto no instalador e no campo `notes` do `latest.json`. [Recursos do Tauri](https://v2.tauri.app/develop/resources/)

No Windows, prepare as dependências e execute o comando a seguir no PowerShell 7, na raiz do repositório. [Dependências de desenvolvimento](desenvolvimento.md#pré-requisitos)

```powershell
.\scripts\compilar-release.ps1
```

O script lê `casa-da-platina.key`, `casa-da-platina.key.pub` e `senha-local.clixml` na pasta `%LOCALAPPDATA%\Casa-da-Platina-Distribuicao\assinatura-v2`. O arquivo de senha contém a credencial `PSCredential` protegida pelo Windows, que deve ser aberta pela mesma conta na mesma máquina. Preserve os arquivos já usados para assinar o canal. [Credenciais protegidas no PowerShell](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-clixml#example-3-encrypt-an-exported-credential-object-on-windows)

O comando confere as quatro versões e as notas, chama `pnpm.cmd preparar-release-windows` e mostra a pasta dos artefatos após validar o instalador, o `.sig` e o `latest.json`. As credenciais são enviadas apenas ao processo de compilação, e a saída bruta desse processo é descartada. O processo mantém os arquivos de versão e prepara a distribuição localmente.

Para usar um arquivo específico, passe o caminho com `-ArquivoDeNotas`.

```powershell
.\scripts\compilar-release.ps1 -ArquivoDeNotas '.tmp\notas-da-atualizacao-v0.13.1.txt'
```

No GitHub Actions, quando o workflow estiver na `main` e a assinatura estiver configurada, acione manualmente **Preparar release Windows** nessa branch. O workflow tem acesso de leitura ao repositório. A saída fica em **Artifacts → release-windows-x64** na página da execução. A publicação em GitHub Releases é uma etapa manual.

Para incluir os recursos Steam online no build, defina a origem HTTPS do proxy em `CASA_DA_PLATINA_STEAM_URL_PROXY` na sessão do PowerShell ou nas variáveis do repositório no Actions. [Empacotar a beta](desenvolvimento.md#empacotar-a-beta-para-publicação)

O [script de empacotamento](../scripts/preparar-release-windows.mjs) aplica a chave pública e o endereço do canal em uma configuração complementar do Tauri, ativa `createUpdaterArtifacts` e empacota para `x86_64-pc-windows-msvc` com `--locked`. A configuração de desenvolvimento continua com o canal indisponível. Cada execução usa uma pasta nova em `.tmp/release-windows/v<versão>-<sufixo>/`. Antes de montar o manifesto, o script verifica a assinatura do instalador e a versão assinada com a chave pública.

Na subpasta `artefatos`, reúna os três arquivos da mesma execução.

| Arquivo da v0.13.0 | Uso |
| --- | --- |
| `Casa-da-Platina_0.13.0_x64-setup.exe` | Instalação inicial, atualização manual e download pelo aplicativo. |
| `Casa-da-Platina_0.13.0_x64-setup.exe.sig` | Assinatura do instalador gerada pelo Tauri. |
| `latest.json` | Versão, notas quando fornecidas, URL HTTPS do instalador daquela tag e conteúdo da assinatura para `windows-x86_64`. |

## Publicar quando autorizado

1. Prepare uma release em rascunho para a tag exata do build, `v0.13.0` na primeira vez. Anexe o instalador `.exe` e o `latest.json` com os nomes originais. Anexar o `.sig` separadamente é opcional e facilita a conferência posterior. Quem for instalar manualmente baixa apenas o `.exe`. O manifesto aponta para `releases/download/v0.13.0/Casa-da-Platina_0.13.0_x64-setup.exe`. [Arquivos do manifesto do Tauri](https://v2.tauri.app/plugin/updater/#static-json-file)
2. Publique como release normal e marque-a como a mais recente. A opção **Pre-release** fica desmarcada para que `releases/latest` passe a servir o manifesto dessa versão. [Como o GitHub escolhe a última release](https://docs.github.com/en/rest/releases/releases#get-the-latest-release)
3. Confira o download público de `latest.json` e do instalador. Na primeira instalação com o canal, **Verificar atualizações** deve responder **Você está em dia**. Se a primeira versão atualizar um setup existente, confira **O que mudou** na primeira abertura. Na próxima release assinada, confira o aviso no sino e a oferta de atualização na versão anterior. Aceite o download e confira se as notas aparecem ao abrir a nova versão e se o progresso e as preferências foram preservados.

Em cada versão posterior, gere um novo conjunto de arquivos, preserve a chave de produção e associe o manifesto à tag correspondente. Se o canal falhar, confira primeiro qual release está marcada como a mais recente e se a versão, a URL do instalador e a assinatura em `latest.json` correspondem aos arquivos daquela release.

## Estado da preparação

Em 17 de dezembro de 2026, o instalador da v0.13.0, sua assinatura e o `latest.json` foram gerados localmente a partir do commit `8dc93ad`. A conferência verificou a assinatura do instalador, a chave pública e as notas incluídas no pacote. O resumo usado no build ficou fora de `docs`. A instalação no Windows e a publicação seguem pendentes.
