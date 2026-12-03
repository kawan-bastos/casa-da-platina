# Verificações das versões v0.2.0 a v0.6.0

Registro dos testes e ambientes usados em cada entrega. A revisão atual está em [UX da v0.7.0](ux-v0.7.0.md).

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
