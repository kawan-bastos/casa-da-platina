# Proxy Steam experimental

O proxy é um processo independente em Node.js 24. A configuração privada do processo deve fornecer `CASA_DA_PLATINA_STEAM_CHAVE`, a chave registrada para a aplicação. Da raiz do repositório, execute `node .\proxy-steam\iniciar.mjs`. Por padrão, ele escuta em `http://127.0.0.1:8787`.

O aplicativo desktop lê `CASA_DA_PLATINA_STEAM_URL_PROXY` ao ser executado. Informe apenas a origem HTTPS do proxy. Para execução local, também é aceito HTTP em um IP de loopback, como `http://127.0.0.1:8787`. O endereço é opcional e a chave fica na configuração do processo do proxy.

Com uma chave e um perfil de teste autorizados, o operador pode iniciar o proxy em um PowerShell separado. O comando abaixo lê a chave com entrada protegida e a fornece ao processo do proxy pelo ambiente, sem gravá-la no arquivo de configuração. Use `Ctrl+C` para encerrar.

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

Falhas retornam `{ "erro": { "codigo": "…", "mensagem": "…" } }`. A API informa prazos de espera pelo cabeçalho `Retry-After`, em segundos. HTTP `422` com `dados_indisponiveis` indica que os dados esperados da Steam estão inacessíveis ou ausentes. Confira a visibilidade do perfil e dos detalhes de jogos. Uma lista vazia confirmada chega com HTTP `200`.

## Configuração e limites

| Variável de ambiente | Padrão | Uso |
| --- | --- | --- |
| `CASA_DA_PLATINA_STEAM_ENDERECO` | `127.0.0.1` | Endereço IP de escuta |
| `CASA_DA_PLATINA_STEAM_PORTA` | `8787` | Porta de escuta |
| `CASA_DA_PLATINA_STEAM_PROXY_CONFIAVEL` | Ausente | Único IP de proxy reverso autorizado a encaminhar o IP do cliente |
| `CASA_DA_PLATINA_STEAM_COTA_DIARIA` | `10000` | Chamadas à Valve por dia UTC, de `1` a `40000` |
| `CASA_DA_PLATINA_STEAM_ORIGEM_POR_MINUTO` | `60` | Requisições recebidas por origem por minuto, de `1` a `600` |
| `CASA_DA_PLATINA_STEAM_PERFIL_POR_MINUTO` | `24` | Chamadas à Valve por SteamID64 ou nome personalizado por minuto, de `1` a `600` |
| `CASA_DA_PLATINA_STEAM_CONCORRENCIA` | `4` | Chamadas simultâneas à Valve, de `1` a `16` |

O proxy compartilha o resultado entre requisições com a mesma consulta em andamento. Após a conclusão, descarta o resultado. Os contadores são voláteis, reiniciam com o processo e não são compartilhados entre instâncias. Os identificadores dos contadores são derivados com HMAC e uma chave aleatória do processo. O proxy não registra as requisições nem seus corpos e desabilita o cache HTTP das respostas.

Em uma implantação autorizada, o proxy reverso deve terminar HTTPS, proteger o acesso direto ao processo e sobrescrever `X-Forwarded-For` com um único IP do cliente. A cota da chave precisa ser coordenada em toda a operação, inclusive entre instâncias e reinícios. A hospedagem, a política de privacidade e a verificação com uma chave privada e um perfil autorizado continuam pendentes. [Viabilidade e termos aplicáveis](../docs/viabilidade-steam.md)

Para testar o proxy HTTP localmente com respostas simuladas da Steam, execute `node --test .\testes\servidor-steam.test.mjs`.
