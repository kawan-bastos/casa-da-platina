#requires -Version 7.0
[CmdletBinding()]
param([string]$ArquivoDeNotas)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot

function Ler-Texto([string]$Caminho) {
    try { [IO.File]::ReadAllText($Caminho) }
    catch { throw "Não foi possível ler o arquivo '$Caminho'." }
}

function Ler-Json([string]$Caminho) {
    $texto = Ler-Texto $Caminho
    try { ConvertFrom-Json -InputObject $texto }
    catch { throw "O arquivo '$Caminho' não contém JSON válido." }
}

function Obter-VersaoDaRelease {
    $versaoDoPacote = '(?m)^[ \t]*version[ \t]*=[ \t]*"([^"\r\n]+)"'
    $cargo = Ler-Texto (Join-Path $raiz 'src-tauri/Cargo.toml')
    $pacoteCargo = [regex]::Match($cargo, '(?ms)^\[package\][ \t]*\r?\n(.*?)(?=^\[|\z)').Groups[1].Value
    $lock = Ler-Texto (Join-Path $raiz 'src-tauri/Cargo.lock')
    $pacoteBloqueado = $lock -split '(?m)^\[\[package\]\][ \t]*\r?$' |
        Where-Object { $_ -cmatch '(?m)^[ \t]*name[ \t]*=[ \t]*"casa-da-platina"[ \t]*\r?$' } |
        Select-Object -First 1

    $versoes = [ordered]@{
        'package.json' = (Ler-Json (Join-Path $raiz 'package.json')).version
        'src-tauri/tauri.conf.json' = (Ler-Json (Join-Path $raiz 'src-tauri/tauri.conf.json')).version
        'src-tauri/Cargo.toml' = [regex]::Match($pacoteCargo, $versaoDoPacote).Groups[1].Value
        'src-tauri/Cargo.lock' = [regex]::Match([string]$pacoteBloqueado, $versaoDoPacote).Groups[1].Value
    }
    $versao = $versoes['package.json']
    $formato = '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'
    if ($versao -cnotmatch $formato -or @($versoes.Values | Where-Object { $_ -cne $versao }).Count -gt 0) {
        $detalhes = foreach ($entrada in $versoes.GetEnumerator()) {
            $valor = if ($entrada.Value) { $entrada.Value } else { 'ausente' }
            "$($entrada.Key)=$valor"
        }
        throw "As versões precisam coincidir no formato X.Y.Z. Valores encontrados: $($detalhes -join ', ')."
    }
    return $versao
}

function Invocar-Empacotamento([string]$Notas, [string]$Resultado) {
    $pastaDaAssinatura = Join-Path $env:LOCALAPPDATA 'Casa-da-Platina-Distribuicao/assinatura-v2'
    $chavePrivada = Join-Path $pastaDaAssinatura 'casa-da-platina.key'
    $arquivoDaSenha = Join-Path $pastaDaAssinatura 'senha-local.clixml'
    foreach ($arquivo in @($chavePrivada, "$chavePrivada.pub", $arquivoDaSenha)) {
        if (-not [IO.File]::Exists($arquivo)) {
            throw "Arquivo de assinatura ausente em '$pastaDaAssinatura': $([IO.Path]::GetFileName($arquivo)). Use o par de produção existente."
        }
    }

    $chavePublica = (Ler-Texto "$chavePrivada.pub").Trim()
    if (-not $chavePublica) { throw 'O arquivo da chave pública do Tauri está vazio.' }
    try { $credencial = Import-Clixml -LiteralPath $arquivoDaSenha }
    catch { throw 'Não foi possível abrir senha-local.clixml. Use a conta do Windows que protegeu a senha.' }
    if ($credencial -isnot [PSCredential] -or $credencial.Password.Length -eq 0) {
        throw 'O arquivo senha-local.clixml precisa conter a credencial protegida da assinatura.'
    }

    $inicio = [Diagnostics.ProcessStartInfo]::new()
    $inicio.FileName = Join-Path ([Environment]::SystemDirectory) 'cmd.exe'
    $inicio.WorkingDirectory = $raiz
    foreach ($argumento in @('/d', '/c', 'pnpm.cmd preparar-release-windows')) {
        $inicio.ArgumentList.Add($argumento)
    }
    $inicio.UseShellExecute = $false
    $inicio.CreateNoWindow = $true
    $inicio.RedirectStandardOutput = $true
    $inicio.RedirectStandardError = $true
    $inicio.Environment['CASA_DA_PLATINA_ARQUIVO_DE_NOTAS'] = $Notas
    $inicio.Environment['CASA_DA_PLATINA_RESULTADO_RELEASE'] = $Resultado

    $processo = [Diagnostics.Process]::new()
    $processo.StartInfo = $inicio
    $iniciado = $false
    try {
        try {
            $inicio.Environment['TAURI_SIGNING_PUBLIC_KEY'] = $chavePublica
            $inicio.Environment['TAURI_SIGNING_PRIVATE_KEY'] = $chavePrivada
            $inicio.Environment['TAURI_SIGNING_PRIVATE_KEY_PASSWORD'] = $credencial.GetNetworkCredential().Password
            $iniciado = $processo.Start()
        } catch {
            throw 'Não foi possível iniciar o empacotador ou carregar a senha local de assinatura.'
        } finally {
            [void]$inicio.Environment.Remove('TAURI_SIGNING_PUBLIC_KEY')
            [void]$inicio.Environment.Remove('TAURI_SIGNING_PRIVATE_KEY')
            [void]$inicio.Environment.Remove('TAURI_SIGNING_PRIVATE_KEY_PASSWORD')
            $credencial.Password.Dispose()
        }
        if (-not $iniciado) { throw 'Não foi possível iniciar pnpm.cmd preparar-release-windows.' }

        # Descarte as saídas do processo que recebe a credencial, sem gravá-las em arquivo.
        $saida = $processo.StandardOutput.BaseStream.CopyToAsync([IO.Stream]::Null)
        $erros = $processo.StandardError.BaseStream.CopyToAsync([IO.Stream]::Null)
        $processo.WaitForExit()
        [void]$saida.GetAwaiter().GetResult()
        [void]$erros.GetAwaiter().GetResult()
        if ($processo.ExitCode -ne 0) {
            throw "O empacotamento falhou (código $($processo.ExitCode)). Confira as dependências do build e o par de assinatura com sua senha local."
        }
    } finally {
        try {
            if ($iniciado -and -not $processo.HasExited) {
                $processo.Kill($true)
                $processo.WaitForExit()
            }
        } finally { $processo.Dispose() }
    }
}

$resultado = $null
try {
    if (-not $IsWindows) { throw 'Execute este script no PowerShell 7 para Windows.' }
    if (-not (Get-Command pnpm.cmd -CommandType Application -ErrorAction SilentlyContinue)) {
        throw 'pnpm.cmd não foi encontrado no PATH. Instale o pnpm antes de compilar.'
    }
    if (-not $env:LOCALAPPDATA) { throw 'A pasta LOCALAPPDATA do usuário do Windows está indisponível.' }
    $versao = Obter-VersaoDaRelease
    $nomeDasNotas = "notas-da-atualizacao-v$versao.txt"
    if ($ArquivoDeNotas) {
        $notas = (Resolve-Path -LiteralPath $ArquivoDeNotas -ErrorAction SilentlyContinue).ProviderPath
    } else {
        $notas = @((Join-Path $raiz "docs/$nomeDasNotas"), (Join-Path $raiz ".tmp/$nomeDasNotas")) |
            Where-Object { [IO.File]::Exists($_) } | Select-Object -First 1
    }
    if (-not $notas -or -not [IO.File]::Exists($notas)) {
        throw "Notas da v$versao ausentes. Salve '$nomeDasNotas' em docs ou .tmp, ou indique o arquivo com -ArquivoDeNotas."
    }
    $textoDasNotas = (Ler-Texto $notas).Trim()
    if (-not $textoDasNotas) { throw "O arquivo de notas da v$versao está vazio." }

    $resultado = New-TemporaryFile
    Write-Host "Compilando e assinando a Casa da Platina v$versao. Aguarde a conclusão."
    Invocar-Empacotamento $notas $resultado.FullName

    $caminhoDosArtefatos = (Ler-Texto $resultado.FullName).Trim()
    if (-not $caminhoDosArtefatos) { throw 'O empacotador não informou onde gravou os artefatos.' }
    $artefatos = [IO.DirectoryInfo]::new($caminhoDosArtefatos)
    $pastaDeReleases = Join-Path $raiz '.tmp/release-windows'
    if (-not $artefatos.Exists -or $artefatos.Name -cne 'artefatos' -or
        -not $artefatos.Parent.Name.StartsWith("v$versao-", [StringComparison]::Ordinal) -or
        $artefatos.Parent.Parent.FullName -ine [IO.Path]::GetFullPath($pastaDeReleases)) {
        throw 'O empacotador retornou um diretório inválido para os artefatos desta versão.'
    }

    $instalador = "Casa-da-Platina_${versao}_x64-setup.exe"
    foreach ($nome in @($instalador, "$instalador.sig", 'latest.json')) {
        $arquivo = [IO.FileInfo]::new((Join-Path $artefatos.FullName $nome))
        if (-not $arquivo.Exists -or $arquivo.Length -eq 0) { throw "Artefato ausente ou vazio: $nome." }
    }
    $manifesto = Ler-Json (Join-Path $artefatos.FullName 'latest.json')
    $plataforma = $manifesto.platforms.'windows-x86_64'
    $urlEsperada = "https://github.com/kawan-bastos/casa-da-platina/releases/download/v$versao/$instalador"
    $assinatura = (Ler-Texto (Join-Path $artefatos.FullName "$instalador.sig")).Trim()
    if ($manifesto.version -cne $versao -or $manifesto.notes -cne $textoDasNotas -or
        $plataforma.url -cne $urlEsperada -or $plataforma.signature -cne $assinatura) {
        throw 'O latest.json não corresponde à versão, às notas ou ao instalador assinado.'
    }

    Write-Host 'Instalador, assinatura e manifesto conferidos. Arquivos gerados em'
    Write-Output $artefatos.FullName
} catch {
    [Console]::Error.WriteLine("Erro ao preparar a release. $($_.Exception.Message)")
    exit 1
} finally {
    if ($resultado) { Remove-Item -LiteralPath $resultado.FullName -ErrorAction SilentlyContinue }
}
