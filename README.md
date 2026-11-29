# Casa da Platina

> Todas as conquistas. Nenhuma barreira.

<!-- Adicione a imagem-conceito em docs/assets/home-preview.png e descomente a linha abaixo quando ela estiver no repositório. -->
<!-- ![Conceito visual da tela inicial da Casa da Platina](docs/assets/home-preview.png) -->

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-orange)
![Licença](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-blue)
![Plataforma inicial](https://img.shields.io/badge/plataforma-Windows-blue)

**Casa da Platina** é um projeto de aplicativo gratuito e de código aberto para acompanhar platinas e 100% de conquistas em jogos. A proposta é reunir guias, mapas interativos, checklists, alertas de perdíveis, vídeos e progresso pessoal em uma experiência única, sem anúncios, assinaturas ou recursos premium na versão oficial.

> O projeto está em desenvolvimento inicial. A base para Windows abre uma janela com o nome e o slogan do aplicativo. As funcionalidades abaixo estão planejadas.

## Por que o projeto existe?

Completar um jogo costuma exigir consultar vários sites, vídeos, mapas e listas de conquistas. O Casa da Platina pretende reduzir essa fragmentação, organizando os recursos necessários para que o jogador saiba o que fazer a seguir e acompanhe sua própria jornada sem perder atividades importantes.

O foco é ajudar a concluir jogos, não construir uma rede social, ranking competitivo ou vitrine de perfis.

## Funcionalidades planejadas

- Catálogo de jogos e páginas individuais de conquistas.
- Roteiros de conclusão organizados por etapas, regiões e missões.
- Alertas de conquistas perdíveis e controle de spoilers.
- Checklists de colecionáveis, objetivos e missões.
- Mapas interativos com filtros e progresso local, quando houver recursos licenciados disponíveis.
- Curadoria de guias externos e vídeos incorporados por meios autorizados.
- Importação opcional da biblioteca e conquistas públicas da Steam via SteamID ou URL de perfil, condicionada à validação da integração oficial.
- Uso sem cadastro; progresso armazenado no dispositivo.
- Pacotes de conteúdo atualizáveis e backup local.
- Interface em português brasileiro, com infraestrutura para traduções.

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

## Tecnologias propostas

| Camada | Tecnologia |
| --- | --- |
| Interface | React, TypeScript, Vite, Tailwind CSS |
| Desktop | Tauri, Rust para operações nativas |
| Armazenamento | SQLite, migrações versionadas |
| Mapas | Leaflet, coordenadas não geográficas e recursos licenciados |
| Conteúdo | JSON validado, pacotes versionados |
| Integração Steam | Steam Web API; proxy opcional em Cloudflare Workers, sujeito à validação |
| Testes | Vitest, React Testing Library, Playwright, testes Rust |
| Automação | GitHub Actions |
| Distribuição | GitHub Releases |

A prioridade é Windows. Linux e macOS poderão ser incorporados após validação. Android e iOS serão avaliados posteriormente.

## Roadmap inicial

- [ ] `v0.1.0` — Fundação e protótipo navegável.
- [ ] `v0.2.0` — Catálogo e distribuição de conteúdo.
- [ ] `v0.3.0` — Conquistas, roteiros, checklists e perdíveis.
- [ ] `v0.4.0` — Integração opcional com Steam.
- [ ] `v0.5.0` — Motor de mapas interativos.
- [ ] `v0.6.0` — Progresso integrado, backup e funcionamento offline.
- [ ] `v0.7.0` — Experiência, desempenho e acessibilidade.
- [ ] `v0.8.0` — Ferramentas de contribuição e conteúdo adicional.
- [ ] `v0.9.0` — Beta público e preparação de lançamento.
- [ ] `v1.0.0` — Primeiro release estável para Windows.

O primeiro jogo candidato é **The Witcher 3: Wild Hunt**. A seleção depende da disponibilidade de fontes verificáveis e recursos com licenças compatíveis.

## Instalação

Ainda não existe uma versão pública para instalação. Quando houver builds disponíveis, serão publicados na seção Releases deste repositório, com instruções e notas de versão.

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

O Vite inicia em `http://127.0.0.1:1420` e o Tauri abre a janela nativa **Casa da Platina**. Confira se a tela mostra o nome e a frase “Todas as conquistas. Nenhuma barreira.” Para encerrar a execução, feche a janela ou pressione `Ctrl+C` no terminal.

### Compilar para produção

```powershell
pnpm.cmd tauri build -- --locked
```

O comando verifica os tipos com o TypeScript, compila a interface com o Vite e gera o executável e o instalador NSIS. A opção `--locked` exige que o Cargo use o `Cargo.lock` existente. Ao concluir, confira os arquivos no PowerShell:

```powershell
Get-Item .\src-tauri\target\release\casa-da-platina.exe
Get-ChildItem .\src-tauri\target\release\bundle\nsis\*-setup.exe
```

Para conferir a janela de produção, execute `& .\src-tauri\target\release\casa-da-platina.exe`. A mesma tela deve abrir com o servidor do Vite desligado.

### Verificação da base inicial

Validação local em Windows x64 com Node.js `24.22.3`, pnpm `10.34.9` e Rust `1.100.1` (MSVC).

| Comando | Resultado |
| --- | --- |
| `pnpm.cmd install --frozen-lockfile` | Dependências conferidas com o lockfile. |
| `pnpm.cmd tauri dev` | Janela nativa aberta com o nome e o slogan. |
| `pnpm.cmd tauri build -- --locked` | Executável e instalador `Casa da Platina_0.1.0_x64-setup.exe` gerados. |
| `& .\src-tauri\target\release\casa-da-platina.exe` | Janela nativa aberta com o nome e o slogan, com o Vite desligado. |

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
