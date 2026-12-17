# Casa da Platina

**Escolha sua próxima platina e acompanhe o que falta para completar o jogo.**

A Casa da Platina é um aplicativo gratuito e de código aberto para Windows. Explore o catálogo online, compare a dificuldade e o tempo estimado das platinas e acompanhe seu roteiro com conquistas, checklists e mapas quando houver conteúdo disponível.

[Versões para Windows](https://github.com/kawan-bastos/casa-da-platina/releases) · [Gerar o instalador](docs/desenvolvimento.md#compilar-para-produção) · [Como contribuir](#como-contribuir) · [Roadmap](docs/roadmap.md)

![Tela Guias de Platina no Windows, com filtros e cartões que comparam dificuldade, tempo estimado e troféus perdíveis.](docs/capturas/guias-de-platina.png)

*Captura da versão de desenvolvimento no Windows.*

<details>
<summary>Veja um checklist em uso</summary>

![Guia de The Witcher 3 com a etapa da carta de Gwent de Zoltan Chivay expandida e um item do checklist marcado.](docs/capturas/checklist-de-guia.png)

</details>

## O que chega na v0.13.0

A **v0.13.0** estreia o canal de atualizações do aplicativo e reúne guias para **The Witcher 3: Wild Hunt**, **Cuphead** (jogo base e DLC), **Silent Hill 2 Remake** e **A Short Hike**. Cada ficha indica a cobertura para Steam, Xbox e PlayStation. [Notas da v0.13.0](docs/notas-v0.13.0.md)

- **Atualizar pelo aplicativo.** A Casa da Platina consulta novas versões ao abrir e em **Configurações → Atualizações**. Depois de instalar uma nova versão, a tela **O que mudou** mostra as notas da atualização.
- **Explorar o mapa do Witcher.** Abra a aba **Mapa interativo** na ficha para buscar e filtrar pontos de Pomar Branco, Velen e Novigrad, Skellige, Kaer Morhen e Toussaint. Os capítulos, objetivos e checklists do guia levam aos locais relacionados. A arte de terreno e os ícones são carregados pela internet; o progresso dos pontos fica no computador.
- **Seguir os guias.** Os roteiros reúnem conquistas, colecionáveis e links para os objetivos relacionados. Passos podem incluir capturas ampliáveis, esquemas e vídeos incorporados a partir do trecho relevante. No Witcher, os itens de Gwent também podem exibir as imagens das cartas. O sino avisa sobre revisões dos guias e mapas oficiais.
- **Acompanhar a platina.** **Iniciar platina** e **Desistir da platina** estão disponíveis nas fichas cobertas. O progresso de etapas, checklists e jornadas fica no computador, separado por jogo e plataforma. Para os jogos Steam cobertos, o aplicativo também lê os desbloqueios que o cliente Steam gravou localmente.
- **Retomar e ajustar.** Marque conquistas e checklists, salve a etapa atual e use **Configurações → Backup e recuperação** para exportar ou restaurar uma cópia. Ajuste a abertura, a janela e a navegação em **Configurações → Geral**.

O [índice dos guias](docs/indice-dos-guias.md) registra o estado de validação e as pendências de cada jogo.

## Disponibilidade

Os instaladores publicados para Windows x64 ficam na página de releases. Para ativar o canal de atualização em uma instalação anterior, instale a **v0.13.0** manualmente uma vez pelo assistente. [Releases da Casa da Platina](https://github.com/kawan-bastos/casa-da-platina/releases)

O catálogo IGDB e os recursos online da Steam dependem dos respectivos serviços. Mapas e mídias de terceiros podem exigir conexão. [Atualizações no Windows](docs/atualizacoes-do-aplicativo.md) · [Verificações de versão](docs/verificacoes-de-versao.md)

## Como contribuir

Encontrou um erro, quer revisar um guia ou tem uma sugestão? Abra uma issue. Se quiser trabalhar no código, use o [guia de desenvolvimento](docs/desenvolvimento.md#como-contribuir). Para sugerir guias ou mapas, inclua a edição, a plataforma e as fontes do conteúdo.

[Conteúdo de terceiros](docs/conteudo-de-terceiros.md)

## Sobre o projeto

Este é meu primeiro projeto voltado para um público amplo. Enquanto aprendo, testo o que funciona e vou refinando as telas com o retorno de quem usa o aplicativo.

O código é licenciado sob a [GNU GPLv3 (GPL-3.0-only)](LICENSE).
