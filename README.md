# Casa da Platina

**Escolha sua próxima platina e acompanhe o que falta para completar o jogo.**

A Casa da Platina é um aplicativo gratuito e de código aberto para Windows. Explore o catálogo online, compare a dificuldade e o tempo estimado das platinas e acompanhe seu roteiro com conquistas, checklists e mapas quando houver conteúdo disponível.

[Testar no Windows](docs/desenvolvimento.md#pré-requisitos) · [Gerar o instalador](docs/desenvolvimento.md#compilar-para-produção) · [Como contribuir](#como-contribuir) · [Roadmap](docs/roadmap.md)

![Tela Guias de Platina no Windows, com filtros e cartões que comparam dificuldade, tempo estimado e troféus perdíveis.](docs/capturas/guias-de-platina.png)

*Captura da versão de desenvolvimento no Windows.*

<details>
<summary>Veja um checklist em uso</summary>

![Guia de The Witcher 3 com a etapa da carta de Gwent de Zoltan Chivay expandida e um item do checklist marcado.](docs/capturas/checklist-de-guia.png)

</details>

## O que dá para fazer na v0.10.0

A **v0.10.0** usa menos CPU quando o app está recolhido na área de notificação. Com a platina de **The Witcher 3** iniciada, ative **Minimizar ao fechar** em **Configurações → Geral** e feche a janela pelo **×**. As conquistas continuam sendo acompanhadas enquanto você joga. Clique no ícone da Casa da Platina para reabrir a janela e conferir o progresso.

- **Encontrar jogos.** Veja os destaques no Início, navegue pelas fileiras do Catálogo e busque por título ou plataforma. As páginas dos jogos indicam quando há conquistas e guias disponíveis.
- **Escolher uma platina.** Em **Guias de Platina**, compare dificuldade, tempo estimado e troféus perdíveis nos jogos com essas informações. O guia incluído de **The Witcher 3: Wild Hunt — Remastered** cobre a carta de Gwent de Zoltan Chivay no PC.
- **Acompanhar conquistas da Steam.** **The Witcher 3** é o primeiro jogo com rastreamento local. Escolha **Iniciar platina** na página do jogo para acompanhar em **Conquistas** e **Meu progresso** o que a Steam já registrou no computador.
- **Retomar seu roteiro.** Marque itens do checklist, salve a etapa atual e volte a ela pelo Início ou por Meu progresso. O progresso fica no computador. Em **Configurações → Backup e recuperação**, você pode exportar e restaurar uma cópia.
- **Ajustar o aplicativo.** Em **Geral**, escolha a página de abertura e decida se quer guardar o tamanho da janela e os filtros. Em **Desempenho**, ajuste os efeitos visuais, a rolagem automática do Catálogo e a qualidade das capas.
- **Escolher quando atualizar.** Quando o serviço de atualizações estiver disponível, o sino avisa se há uma nova versão. Em **Configurações → Atualizações**, você pode verificar novamente e escolher quando baixar, instalar e reabrir o aplicativo.

## Disponibilidade

A **v0.10.0** está disponível no código-fonte para testes no Windows. O instalador NSIS pode ser gerado localmente. O catálogo online usa os serviços configurados para a compilação. O guia incluído, os pacotes instalados, o progresso salvo e o rastreamento local da Steam funcionam offline. [Executar em desenvolvimento](docs/desenvolvimento.md#executar-em-desenvolvimento) · [Configurar os serviços para teste](docs/ux-v0.7.0.md#preparar-os-serviços-locais)

O instalador público aguarda a configuração dos serviços HTTPS, incluindo o serviço de atualizações. As opções de Aparência e Acessibilidade e as abas de Mapas Interativos e Comunidade seguem em preparação. [Distribuição para Windows](docs/verificacoes-de-versao.md#preparar-a-distribuição-windows)

## Como contribuir

Encontrou um erro, quer revisar um guia ou tem uma sugestão? Abra uma issue. Se quiser trabalhar no código, use o [guia de desenvolvimento](docs/desenvolvimento.md#como-contribuir). Para sugerir guias ou mapas, inclua a edição, a plataforma e as fontes do conteúdo.

[Verificação da v0.10.0](docs/verificacoes-de-versao.md#verificação-da-v0100) · [Conteúdo de terceiros](docs/conteudo-de-terceiros.md)

## Sobre o projeto

Este é meu primeiro projeto voltado para um público amplo. Uso IA como apoio no design e na maior parte do desenvolvimento. Enquanto aprendo, testo o que funciona e vou refinando as telas com o retorno de quem usa o aplicativo.

O código é licenciado sob a [GNU GPLv3 (GPL-3.0-only)](LICENSE).
