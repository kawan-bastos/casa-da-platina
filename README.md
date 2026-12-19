# Casa da Platina

**Escolha sua próxima platina e acompanhe o que falta para completar o jogo.**

A Casa da Platina é um aplicativo gratuito e de código aberto para Windows. Explore o catálogo de jogos incluídos, guias publicados e pacotes locais, compare a dificuldade e o tempo estimado das platinas e acompanhe seu roteiro com conquistas, checklists e mapas quando houver conteúdo disponível.

[Versões para Windows](https://github.com/kawan-bastos/casa-da-platina/releases) · [Gerar o instalador](docs/desenvolvimento.md#compilar-para-produção) · [Como contribuir](#como-contribuir) · [Roadmap](docs/roadmap.md)

![Tela Início da Casa da Platina com Cuphead em destaque, resumo de progresso e guias recomendados.](docs/capturas/inicio.png)

<details>
<summary>Ver a ficha, o guia e o mapa interativo de The Witcher 3</summary>

### Visão geral

![Aba Visão geral de The Witcher 3 com galeria de capturas, resumo da platina, informações do jogo e requisitos de sistema.](docs/capturas/witcher-3-visao-geral.png)

### Guia de Platina

![Guia de Platina de The Witcher 3 na seção Antes de começar, com seleção de plataforma, progresso, avisos e ordem recomendada.](docs/capturas/witcher-3-guia-de-platina.png)

### Mapa interativo

![Mapa interativo de Pomar Branco em The Witcher 3 com pontos de interesse, seletor de região, busca e filtros.](docs/capturas/witcher-3-mapa-interativo.png)

</details>

## O que chega na beta v0.12.0

A candidata local **v0.12.0** amplia a Casa da Platina para três jogos com guia: **The Witcher 3: Wild Hunt**, **Cuphead** (jogo base e DLC) e **Silent Hill 2 Remake**. Os guias seguem Steam, Xbox e PlayStation conforme a cobertura indicada na ficha. O roteiro mostra avisos, passos, checklists e referências para confirmar cada objetivo. O Witcher inclui o jogo base, **Hearts of Stone** e **Blood and Wine**.

- **Explorar o mapa do Witcher.** Abra a aba **Mapa interativo** na ficha para buscar e filtrar pontos de Pomar Branco, Velen e Novigrad, Skellige, Kaer Morhen e Toussaint. Os capítulos, objetivos e checklists do guia levam aos locais relacionados. A arte de terreno e os ícones são carregados pela internet; o progresso dos pontos fica no computador.
- **Seguir os guias.** Os três jogos compartilham cartões de conquista, colecionáveis e links para os objetivos relacionados. Passos podem incluir capturas ampliáveis, esquemas e vídeos incorporados a partir do trecho relevante. No Witcher, os itens de Gwent também podem exibir as imagens das cartas.
- **Acompanhar a platina.** **Iniciar platina** e **Desistir da platina** estão disponíveis nas fichas cobertas. O progresso de etapas, checklists e jornadas fica no computador, separado por jogo e plataforma. Para os jogos Steam cobertos, o aplicativo também lê os desbloqueios que o cliente Steam gravou localmente.
- **Retomar e ajustar.** Marque conquistas e checklists, salve a etapa atual e use **Configurações → Backup e recuperação** para exportar ou restaurar uma cópia. Ajuste a abertura, a janela e a navegação em **Configurações → Geral**.

Os roteiros de The Witcher 3 e Cuphead ainda estão em validação de gameplay, informada em cerca de 50%. A readaptação visual recente de The Witcher e Silent Hill também aguarda conferência no aplicativo. Veja as pendências no [índice dos guias](docs/indice-dos-guias.md).

## Disponibilidade

A versão publicada mais recente ainda é a **v0.11.0**. O instalador da candidata **v0.12.0** foi gerado localmente em `src-tauri/target/release/bundle/nsis` e esta nova beta ainda não foi publicada no GitHub. Quando for publicada, baixe o instalador Windows x64 nos arquivos da [release](https://github.com/kawan-bastos/casa-da-platina/releases), escolha **Instalar** ou atualize a versão anterior para preservar seu progresso e suas preferências.

Os recursos online da Steam e o canal público de atualização dependem de configuração de produção. Mapas e mídias de terceiros podem exigir conexão. [Notas da v0.12.0](docs/notas-beta-v0.12.0.md) · [Verificações para Windows](docs/verificacoes-de-versao.md#candidata-v0120-beta-para-windows)

## Como contribuir

Encontrou um erro, quer revisar um guia ou tem uma sugestão? Abra uma issue. Se quiser trabalhar no código, use o [guia de desenvolvimento](docs/desenvolvimento.md#como-contribuir). Para sugerir guias ou mapas, inclua a edição, a plataforma e as fontes do conteúdo.

[Notas da v0.12.0](docs/notas-beta-v0.12.0.md) · [Conteúdo de terceiros](docs/conteudo-de-terceiros.md)

## Sobre o projeto

Este é meu primeiro projeto voltado para um público amplo. Enquanto aprendo, testo o que funciona e vou refinando as telas com o retorno de quem usa o aplicativo.

O código é licenciado sob a [GNU GPLv3 (GPL-3.0-only)](LICENSE).
