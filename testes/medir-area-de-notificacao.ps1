param(
    [Parameter(Mandatory)][int]$ProcessoDoAplicativo,
    [Parameter(Mandatory)][int]$ProcessoDoJogo,
    [Parameter(Mandatory)][string]$Saida,
    [ValidateRange(1, 86400)][int]$Duracao = 600,
    [ValidateRange(1, 60)][int]$Intervalo = 5
)

$ErrorActionPreference = 'Stop'
if ((Test-Path -LiteralPath "$Saida.csv") -or (Test-Path -LiteralPath "$Saida.json")) {
    throw 'Escolha um prefixo de arquivo novo para registrar a coleta.'
}

Add-Type @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class MedicaoDaJanela {
    private delegate bool Visitar(IntPtr janela, IntPtr parametro);
    [DllImport("user32.dll")] private static extern bool EnumWindows(Visitar visitar, IntPtr parametro);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr janela, out uint identificador);
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] private static extern int GetWindowText(IntPtr janela, StringBuilder titulo, int capacidade);
    [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr janela);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr janela);

    public static IntPtr Localizar(uint processo) {
        IntPtr encontrada = IntPtr.Zero;
        EnumWindows((janela, parametro) => {
            uint identificador;
            GetWindowThreadProcessId(janela, out identificador);
            if (identificador != processo) return true;
            var titulo = new StringBuilder(100);
            GetWindowText(janela, titulo, titulo.Capacity);
            if (titulo.ToString() != "Casa da Platina") return true;
            encontrada = janela;
            return false;
        }, IntPtr.Zero);
        return encontrada;
    }
}
'@

$janela = [MedicaoDaJanela]::Localizar($ProcessoDoAplicativo)
$relogio = [Diagnostics.Stopwatch]::StartNew()
$inicio = $null
$anterior = $null
$amostras = [System.Collections.Generic.List[object]]::new()
$logicos = [Environment]::ProcessorCount
$identificadoresAnteriores = $null
while ($true) {
    $processos = Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'"
    $arvore = @($ProcessoDoAplicativo)
    do {
        $filhos = @($processos | Where-Object {
            $_.ParentProcessId -in $arvore -and $_.ProcessId -notin $arvore
        } | ForEach-Object ProcessId)
        $arvore += $filhos
    } while ($filhos.Count)

    if ($arvore.Count -eq 1) { throw 'O processo do WebView2 saiu da coleta.' }
    $nativo = Get-Process -Id $ProcessoDoAplicativo
    $webview = @(Get-Process -Id $arvore[1..($arvore.Count - 1)])
    $jogo = Get-Process -Id $ProcessoDoJogo
    if (($null -in $webview.CPU) -or ($null -eq $nativo.CPU) -or ($null -eq $jogo.CPU)) {
        throw 'Leitura incompleta dos tempos de CPU.'
    }
    if (![MedicaoDaJanela]::IsWindow($janela) -or [MedicaoDaJanela]::IsWindowVisible($janela)) {
        throw 'A janela da Casa da Platina saiu do estado oculto.'
    }

    $identificadores = ($webview.Id | Sort-Object) -join ','
    if ($identificadoresAnteriores -and $identificadores -ne $identificadoresAnteriores) {
        throw 'O conjunto de processos do WebView2 mudou durante a coleta.'
    }
    $identificadoresAnteriores = $identificadores
    $atual = @{
        segundos = $relogio.Elapsed.TotalSeconds
        nativo = $nativo.CPU
        webview = ($webview | Measure-Object CPU -Sum).Sum
        jogo = $jogo.CPU
        ram = ($nativo.WorkingSet64 + ($webview | Measure-Object WorkingSet64 -Sum).Sum) / 1MB
    }

    if ($anterior) {
        $divisor = ($atual.segundos - $anterior.segundos) * $logicos / 100
        $cpuNativo = ($atual.nativo - $anterior.nativo) / $divisor
        $cpuWebView = ($atual.webview - $anterior.webview) / $divisor
        $amostra = [pscustomobject]@{
            segundos = [math]::Round($atual.segundos - $inicio.segundos, 3)
            cpu_total = [math]::Round($cpuNativo + $cpuWebView, 5)
            cpu_webview = [math]::Round($cpuWebView, 5)
            cpu_nativo = [math]::Round($cpuNativo, 5)
            cpu_jogo = [math]::Round(($atual.jogo - $anterior.jogo) / $divisor, 5)
            ram_mib = [math]::Round($atual.ram, 2)
        }
        $amostras.Add($amostra)
        $amostra | Export-Csv -LiteralPath "$Saida.csv" -NoTypeInformation -Append
    } else {
        $inicio = $atual
    }

    $decorrido = $atual.segundos - $inicio.segundos
    if ($decorrido -ge $Duracao) { break }
    $anterior = $atual
    $proximaAmostra = $inicio.segundos + ($amostras.Count + 1) * $Intervalo
    Start-Sleep -Milliseconds ([math]::Max(0, 1000 * ($proximaAmostra - $relogio.Elapsed.TotalSeconds)))
}

$divisor = $decorrido * $logicos / 100
$ram = $amostras | Measure-Object ram_mib -Minimum -Maximum
$ramFinal = $amostras | Where-Object segundos -gt ($decorrido - 300) | Measure-Object ram_mib -Minimum -Maximum
[pscustomobject]@{
    duracao = $decorrido
    logicos = $logicos
    amostras = $amostras.Count
    webview_processos = $webview.Count
    cpu_total = (($atual.nativo - $inicio.nativo) + ($atual.webview - $inicio.webview)) / $divisor
    cpu_webview = ($atual.webview - $inicio.webview) / $divisor
    cpu_nativo = ($atual.nativo - $inicio.nativo) / $divisor
    cpu_jogo = ($atual.jogo - $inicio.jogo) / $divisor
    ram_total_mib = @($ram.Minimum, $ram.Maximum)
    ram_5_min_mib = @($ramFinal.Minimum, $ramFinal.Maximum)
} | ConvertTo-Json -Compress | Tee-Object -FilePath "$Saida.json"
