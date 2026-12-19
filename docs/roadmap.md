# Roadmap

## Histórico do desenvolvimento

- [x] `v0.1.0` — Fundação do aplicativo para Windows.
- [x] `v0.2.0` — Catálogo e gerenciamento local de pacotes de jogos.
- [x] `v0.3.0` — Modo Platina com roteiros, progresso local, alertas e controle de spoilers.
- [x] `v0.4.0` — Integração opcional e experimental com Steam, validada com respostas simuladas.
- [x] `v0.5.0` — Mapas interativos com camadas, busca, progresso compartilhado e controle de spoilers.
- [x] `v0.6.0` — Backup e recuperação, atualizações seguras e gerenciamento de armazenamento.
- [x] `v0.7.0` — Entrega local da nova experiência no Windows, com Início, navegação pelo catálogo, comparação de platinas, guia piloto de **The Witcher 3** e preferências de janela e desempenho. [Escopo e critérios da v0.7.0](ux-v0.7.0.md#catálogo-automático-e-jornada-da-v070)
- [x] `v0.8.0` — Rastreamento local de conquistas Steam em **The Witcher 3**, ativado por **Iniciar platina**. [Implementação e verificações](verificacoes-de-versao.md#verificação-da-v080)
- [x] `v0.9.0` — Atualizações para Windows com verificação, download e instalação pelo aplicativo. [Verificações](verificacoes-de-versao.md#verificação-da-v090)
- [x] `v0.10.0` — Pausa da renderização ao recolher o aplicativo para a área de notificação. [Medição e verificações](verificacoes-de-versao.md#verificação-da-v0100)
- [x] `v0.11.0` — Guias de **The Witcher 3** para Steam, Xbox e PlayStation com jogo base, **Hearts of Stone**, **Blood and Wine** e progresso por lista. [Escopo e verificações](verificacoes-de-versao.md#verificação-da-v0110)
- [x] `v0.12.0` — Candidata beta local com guias de **Cuphead** e **Silent Hill 2 Remake**, componentes compartilhados, mapa integrado de The Witcher 3 e roteiros ampliados. Setup NSIS gerado localmente; publicação no GitHub pendente. [Notas da beta](notas-beta-v0.12.0.md) · [Build](verificacoes-de-versao.md#candidata-v0120-beta-para-windows)

## Distribuição no Windows

- [ ] Configurar o proxy Steam público e conferir o catálogo e os recursos Steam na primeira abertura em um perfil Windows limpo. [Pendências para distribuição](ux-v0.7.0.md#pendências-para-distribuição)

## Próximas versões

A candidata local `v0.12.0` está preparada, mas ainda não foi publicada. As próximas entregas serão definidas conforme a validação dos guias, o uso do aplicativo e as prioridades do projeto. Um beta público poderá ser aberto conforme a maturidade do aplicativo e a configuração da distribuição.

- [ ] `v1.0.0` — Primeira versão estável para Windows, com o catálogo e os principais fluxos verificados em uma instalação limpa.

## Funcionalidades planejadas

- Guias e mapas de outros jogos, considerando a cobertura editorial e as licenças disponíveis.
- Curadoria de guias externos e vídeos incorporados por meios autorizados.
- Infraestrutura para traduções da interface.
- Opções de aparência e acessibilidade, restauração dos padrões e configuração de produção das atualizações automáticas.
- Novos recortes do catálogo e recomendações com base nas platinas concluídas.
- Notificações de eventos confirmados, como sincronizações da Steam ou atualizações de conteúdo.

## Conexão e infraestrutura

O programa é instalado no computador. O Catálogo pesquisa os jogos incluídos e os conteúdos disponíveis. A conexão permite baixar guias publicados e usar os recursos Steam online. O progresso e as preferências são salvos no dispositivo, e o jogador pode exportar um arquivo de backup.

A meta é evitar servidor dedicado e custo fixo de infraestrutura. O aplicativo usa APIs externas. Quando uma delas exige uma credencial confidencial, um serviço gerenciado pode fazer a consulta e manter a chave fora do instalador. A configuração desses serviços para a distribuição pública ainda está em avaliação.

## Princípios

| Princípio | Compromisso |
| --- | --- |
| Gratuito | Nenhuma funcionalidade da versão oficial será bloqueada por pagamento. |
| Open source | O código original usa a GPLv3 e aceita forks e contribuições. |
| Catálogo | O app lista os jogos incluídos, os guias publicados disponíveis e os pacotes locais. |
| Privacidade | O catálogo pode ser usado sem cadastro. O progresso e o rastreamento de conquistas Steam ficam no dispositivo. |
| Comunidade | Contribuições de código, traduções, guias e correções serão incentivadas. |
| Curadoria responsável | Conteúdos externos respeitarão as licenças, autorizações e créditos aplicáveis. |
| Independência | As fontes de jogos e conquistas podem ser substituídas. O acesso ao catálogo independe de um perfil Steam vinculado. |

## Tecnologias em uso e planejadas

| Camada | Tecnologia |
| --- | --- |
| Interface | React, TypeScript, Vite e CSS |
| Desktop | Tauri, Rust para operações nativas |
| Catálogo | Seleção incluída na aplicação, pacotes locais e catálogo de guias do GitHub Pages |
| Armazenamento | SQLite para progresso, preferências e dados já salvos no dispositivo |
| Mapas | Leaflet, coordenadas não geográficas e recursos licenciados |
| Conteúdo | Pacotes versionados e validados para preparar, testar e distribuir guias e mapas |
| Integração Steam | Leitura local do cache de conquistas do cliente Steam no Windows |
| Testes | Testes Rust e Node.js, além da verificação na janela nativa |
| Automação | GitHub Actions |
| Distribuição | GitHub Releases |

A prioridade é Windows. Linux e macOS poderão ser incorporados após validação. Android e iOS serão avaliados posteriormente.
