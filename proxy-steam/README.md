# Proxy Steam experimental

O proxy é um processo independente em Node.js 24. A configuração privada do processo deve fornecer `CASA_DA_PLATINA_STEAM_CHAVE`, a chave registrada para a aplicação. Da raiz do repositório, execute `node .\proxy-steam\iniciar.mjs`. Por padrão, ele escuta em `http://127.0.0.1:8787`.

Defina `CASA_DA_PLATINA_STEAM_URL_PROXY` antes de compilar para incluir no executável a origem HTTPS do serviço. Assim, o jogador abre o aplicativo com o endereço já disponível. Para desenvolvimento, a mesma variável no processo do aplicativo tem prioridade sobre o endereço da compilação. HTTP é aceito em um IP de loopback, como `http://127.0.0.1:8787`. A chave fica na configuração privada do processo do proxy.

Com uma chave autorizada, o operador pode iniciar o proxy em um PowerShell separado. O comando abaixo lê a chave com entrada protegida e a fornece ao processo do proxy pelo ambiente, sem gravá-la no arquivo de configuração. Use `Ctrl+C` para encerrar. O perfil de teste é necessário ao validar a importação.

```powershell
$chaveSteam = Read-Host 'Chave da aplicação Steam' -AsSecureString
try {
    $env:CASA_DA_PLATINA_STEAM_CHAVE = [System.Net.NetworkCredential]::new('', $chaveSteam).Password
    node .\proxy-steam\iniciar.mjs
} finally {
    Remove-Item Env:CASA_DA_PLATINA_STEAM_CHAVE -ErrorAction SilentlyContinue
    $chaveSteam.Dispose()
}
```

## Contrato HTTP

Envie `POST` com `Content-Type: application/json` e apenas os campos da operação. O corpo pode ter até 2 KiB.

| Rota | Campos da requisição | Campo `dados` na resposta |
| --- | --- | --- |
| `/v1/perfil` | `perfil`, o SteamID64 textual ou a URL HTTPS do perfil | Objeto com `idSteam64` textual |
| `/v1/biblioteca` | `idSteam64` textual | Lista de objetos com `idAplicativo` numérico e `nome`, que pode ser `null` |
| `/v1/conquistas` | `idSteam64` textual e `idAplicativo` numérico | Lista de objetos com `identificador`, `concluida` e `nome`, que pode ser `null` |
| `/v1/definicoes-conquistas` | `idAplicativo` numérico, AppID `292030` no piloto | Lista de objetos com `identificador`, `oculta`, `titulo`, `descricao` e `icone`. Os três últimos campos podem ser `null`. O ícone usa o nome JPEG retornado pela Steam para esse AppID. |
| `/v1/atualizacoes` | `idAplicativo` numérico, AppID `292030` no piloto | Lista de notas de atualização da edição Remastered publicadas no feed oficial da Steam. Cada nota contém `identificador`, `versao`, `publicada_em` e `trecho` textual opcional. |

A consulta de definições usa `ISteamUserStats/GetSchemaForGame/v2` com o AppID, o idioma `brazilian` e a chave mantida no proxy. [Métodos da Steamworks](https://partner.steamgames.com/doc/webapi/ISteamUserStats#GetSchemaForGame)

O histórico consulta `ISteamNews/GetNewsForApp/v2` sem enviar a chave no pedido ao feed. A ficha preserva as notas verificadas quando a consulta fica indisponível. [Feed da Steamworks](https://partner.steamgames.com/doc/webapi/ISteamNews#GetNewsForApp)

Falhas retornam `{ "erro": { "codigo": "…", "mensagem": "…" } }`. A API informa prazos de espera pelo cabeçalho `Retry-After`, em segundos. HTTP `422` usa `dados_indisponiveis` quando os dados do perfil estão inacessíveis ou ausentes e `definicoes_indisponiveis` quando as definições do jogo estão inacessíveis ou ausentes. Uma lista vazia confirmada chega com HTTP `200`.

## Configuração e limites

| Variável de ambiente | Padrão | Uso |
| --- | --- | --- |
| `CASA_DA_PLATINA_STEAM_ENDERECO` | `127.0.0.1` | Endereço IP de escuta |
| `CASA_DA_PLATINA_STEAM_PORTA` | `8787` | Porta de escuta |
| `CASA_DA_PLATINA_STEAM_PROXY_CONFIAVEL` | Ausente | Único IP de proxy reverso autorizado a encaminhar o IP do cliente |
| `CASA_DA_PLATINA_STEAM_COTA_DIARIA` | `10000` | Chamadas à Valve por dia UTC, de `1` a `40000` |
| `CASA_DA_PLATINA_STEAM_ORIGEM_POR_MINUTO` | `60` | Requisições recebidas por origem por minuto, de `1` a `600` |
| `CASA_DA_PLATINA_STEAM_PERFIL_POR_MINUTO` | `24` | Chamadas à Valve por SteamID64, nome personalizado ou AppID da consulta de definições por minuto, de `1` a `600` |
| `CASA_DA_PLATINA_STEAM_CONCORRENCIA` | `4` | Chamadas simultâneas à Valve, de `1` a `16` |

O proxy compartilha o resultado entre requisições com a mesma consulta em andamento. Após a conclusão, descarta o resultado. Os contadores são voláteis, reiniciam com o processo e não são compartilhados entre instâncias. Os identificadores dos contadores são derivados com HMAC e uma chave aleatória do processo. O proxy não registra as requisições nem seus corpos e desabilita o cache HTTP das respostas.

Em uma implantação autorizada, o proxy reverso deve terminar HTTPS, proteger o acesso direto ao processo e sobrescrever `X-Forwarded-For` com um único IP do cliente. A cota da chave precisa ser coordenada em toda a operação, inclusive entre instâncias e reinícios. A hospedagem, a política de privacidade e a verificação com uma chave privada e um perfil autorizado continuam pendentes. [Viabilidade e termos aplicáveis](../docs/viabilidade-steam.md)

Para testar o proxy HTTP localmente com respostas simuladas da Steam, execute `node --test .\testes\servidor-steam.test.mjs`.
