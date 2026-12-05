type PassoDoCapitulo = {
  titulo: string;
  onde: string;
  como: string;
  conferir?: string;
  antes?: string;
  conquista?: string;
  checklist?: string;
  imagem?: { arquivo: string; descricao: string; legenda: string };
};

type CapituloDoWitcher = {
  objetivo: string;
  percurso: readonly string[];
  passos: readonly PassoDoCapitulo[];
  consulta: { rotulo: string; autor: string; url: string };
};

const atlas = 'https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/how-to-use-the-quest-guide/quest-guidance';
const powerPyx = 'https://www.powerpyx.com/guides/the-witcher-3-wild-hunt-trophy-guide.html';
const toussaint = 'https://www.powerpyx.com/guides/the-witcher-3-blood-and-wine-trophy-guide.html';
const imagemDaTaverna = {
  arquivo: 'pomar-branco-taverna.svg',
  descricao: 'Da placa da ponte, vá à taverna. Procure Elsa no balcão e Aldert nas mesas do salão.',
  legenda: 'Esquema de localização. Elsa e Aldert ficam dentro da mesma taverna.',
};

export const capitulosDoWitcher: Record<string, CapituloDoWitcher> = {
  preparacao: {
    objetivo: 'Crie a campanha na dificuldade certa e aprenda a se defender antes de sair do tutorial.',
    percurso: ['Menu principal', 'Tutorial com Vesemir', 'Primeiro save manual'],
    passos: [
      { titulo: 'Comece em Marcha da Morte!', onde: 'Menu principal → Novo jogo', antes: 'Selecione a dificuldade antes de iniciar o tutorial. Mantenha a opção até Seguiu o Caminho aparecer nos créditos da campanha base.', como: 'Escolha uma campanha nova. Se jogar só pelo objetivo de dificuldade intermediária, Sangue e Glória! também serve para Superou o Desafio. Marcha da Morte! cobre os três objetivos de conclusão.', conferir: 'Pause e confira a dificuldade nas opções de jogabilidade.', conquista: 'walked-the-path' },
      { titulo: 'Treine defesa com Vesemir', onde: 'Pátio da fortaleza de Kaer Morhen', como: 'Vesemir é o bruxo mais velho que orienta Geralt. Siga o tutorial até aprender ataque rápido, esquiva e sinais. Abra o seletor de sinais, use Quen para criar um escudo e faça uma esquiva curta para sair de um golpe. Volte com um ou dois ataques e recue.' },
      { titulo: 'Crie um arquivo separado', onde: 'Menu de pausa → Salvar jogo', como: 'Assim que o jogo deixar salvar, escolha um espaço manual. Nas partes marcadas pelo guia, crie outro arquivo. Assim você pode voltar à decisão mesmo que o jogo já tenha substituído o salvamento automático.' },
      { titulo: 'Prepare um jeito de recuperar vida', onde: 'Inventário e menu de alquimia', como: 'Coloque comida em um atalho e use poções de cura quando estiverem disponíveis. Em Marcha da Morte! meditar não cura Geralt como nas dificuldades mais baixas. Use o bestiário para conferir o que ajuda em cada luta.' },
    ],
    consulta: { rotulo: 'Ver a rota e as condições de dificuldade', autor: 'PowerPyx', url: powerPyx },
  },
  'pomar-branco': {
    objetivo: 'Saia da primeira região com a carta do estudioso, as compras da taverna e a preparação de combate feitas.',
    percurso: ['Chegada à taverna', 'Elsa no balcão', 'Aldert em uma mesa', 'Nobre no pátio de Vizima'],
    passos: [
      {
        titulo: 'Encontre a taverna e faça um save manual',
        onde: 'Missão Lilás e Groselha, primeira parada com Vesemir',
        antes: 'Faça as compras, vença Aldert e confira Zoltan antes de falar com Vesemir na taverna depois de matar o grifo. Essa conversa inicia O Incidente em Pomar Branco. Quando a história avançar, Elsa e Aldert saem da taverna.',
        como: [
          'No Diário, acompanhe Lilás e Groselha. Depois do encontro com o grifo na estrada, siga Vesemir até a taverna da aldeia, perto da placa de viagem rápida da ponte (Woesong Bridge).',
          'Quando terminar a conversa inicial e voltar a controlar Geralt, pause e escolha Salvar jogo. Se a opção estiver bloqueada, espere a conversa ou o combate acabar.',
          'Escolha um espaço manual novo. Guarde esse arquivo até confirmar as compras e a carta de Zoltan.',
        ].join('\n'),
      },
      {
        titulo: 'Compre as cinco cartas de Elsa',
        onde: 'Elsa, atrás do balcão da taverna',
        imagem: imagemDaTaverna,
        como: [
          'Dentro da taverna, vá ao balcão e fale com Elsa. Escolha a opção de ver o que ela tem à venda e destaque cada carta na loja para ler seu nome.',
          'Compre Isca (Decoy), Catapulta (Catapult), Blue Stripes Commando, Crinfrid Reavers Dragon Hunter e Foltest: Lord Commander of the North. As três últimas são o comando das Listras Azuis, os caçadores de dragões de Crinfrid e a carta de líder Foltest. Confira pelo nome e pelo tipo de carta se o seu jogo estiver em português.',
          'Se faltarem coroas, volte para comprar o restante antes de entregar a caçada ao grifo. Se Elsa já tiver saído, procure Bram perto da ponte, na entrada da aldeia. Ele vende as quatro cartas de Reinos do Norte que faltarem. Se deixou a Isca para trás, procure outra com o intendente da fortaleza do Poleiro do Corvo, em Velen.',
        ].join('\n'),
        conferir: 'Revise as cinco compras antes de sair da região. Zoltan vem da partida contra Aldert.',
        checklist: 'gwent-regioes',
      },
      {
        titulo: 'Vença Aldert Geert na partida de Gwent',
        onde: 'Aldert é o estudioso sentado a uma mesa no salão da taverna',
        imagem: imagemDaTaverna,
        antes: 'Faça outro save manual antes de falar com Aldert, especialmente se já fez as compras. Se perder, fale com ele de novo enquanto ainda estiver na taverna ou carregue esse save.',
        como: [
          'Procure as mesas do salão. Fale com Aldert Geert, o estudioso de Oxenfurt, e aceite aprender ou jogar Gwent quando a opção aparecer.',
          'Use o baralho inicial de Reinos do Norte. Em cada turno, jogue uma carta ou passe. Quando os dois passarem, vence a rodada quem tiver mais pontos na mesa. Você precisa vencer duas rodadas.',
          'Se Aldert passar primeiro e você estiver atrás por pouco, jogue só o suficiente para ultrapassar a pontuação dele e passe. Como a mão precisa durar até o fim da partida, guarde algumas cartas fortes para a próxima rodada.',
        ].join('\n'),
        conferir: 'Ao vencer a partida, procure Zoltan Chivay na recompensa. Confirme no baralho no próximo passo.',
      },
      {
        titulo: 'Confirme que Zoltan Chivay entrou na coleção',
        onde: 'Menu de pausa → Baralho de Gwent → Reinos do Norte',
        imagem: {
          arquivo: 'pomar-branco-zoltan.svg',
          descricao: 'Identificação da carta Zoltan Chivay pelo nome, pela força 5 e pelo tipo combate corpo a corpo.',
          legenda: 'Esquema de identificação. Confira o nome e a força da carta no jogo.',
        },
        como: [
          'Depois da vitória, feche o resultado e abra Baralho de Gwent pelo menu de pausa. Selecione Reinos do Norte.',
          'Procure Zoltan Chivay entre as cartas disponíveis. É uma unidade neutra de combate corpo a corpo com força 5. Se você já a adicionou ao baralho, procure entre as cartas em uso.',
          'Selecione a carta para conferir o nome e marque a confirmação no checklist do aplicativo. Faça um save manual com a carta já obtida antes de continuar a história.',
        ].join('\n'),
        conferir: 'A carta conta para a coleção assim que é obtida. Você pode mantê-la entre as cartas disponíveis.',
        conquista: 'card-collector',
        checklist: 'carta-de-zoltan',
      },
      { titulo: 'Aprenda a usar os Locais de Poder', onde: 'Pedras altas marcadas entre os pontos de interesse do mapa', como: 'Interaja segurando o botão até Geralt absorver o poder. Ative os bônus dos cinco sinais antes que o primeiro expire: Aard, Axii, Igni, Quen e Yrden. Pomar Branco tem seis pedras porque um sinal se repete. Se estiver difícil chegar a todas, descubra as placas de viagem primeiro e repita o trajeto com calma.', conquista: 'power-overwhelming' },
      { titulo: 'Resolva o contrato do poço e a caçada ao grifo', onde: 'Quadro de avisos da vila e marcadores da missão principal', como: 'Leia o aviso do Demônio do Poço e siga a investigação com os sentidos de bruxo. Para o grifo, siga o diário até falar com a herbalista e encontre o caçador que mostra a área de ataque. Conclua a caçada antes de voltar à taverna. Se usar sinais ou óleo no poço, faça O que é justo, é justo mais tarde com outros contratos.', conquista: 'even-odds' },
      { titulo: 'Desafie o nobre em Vizima', onde: 'Pátio do palácio, depois de avançar com Yennefer', como: 'Yennefer é a feiticeira que procura Geralt no fim do prólogo. Quando puder circular no palácio, procure o nobre sentado no pátio e escolha jogar Gwent. A vitória dá uma carta de líder de Foltest. Se o baralho ainda estiver fraco, anote a partida e volte depois.', conferir: 'Confira a carta no baralho de Reinos do Norte. Se tiver o livro de Gwent, use as contagens dele para encontrar regiões pendentes.', checklist: 'gwent-risco' },
    ],
    consulta: { rotulo: 'Ver Aldert, Elsa e Bram no guia ilustrado', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-of-white-orchard' },
  },
  velen: {
    objetivo: 'Avance a busca por Ciri, convença Keira a ajudar e aproveite Velen para contratos, cartas e corridas.',
    percurso: ['Poleiro do Corvo', 'Keira Metz', 'Claywich', 'Contratos e corridas'],
    passos: [
      { titulo: 'Encontre o Barão Sanguinário', onde: 'Fortaleza do Poleiro do Corvo', como: 'Ative Bloody Baron no diário e siga o marcador até o governante local. Avance a busca pela esposa e pela filha dele em Family Matters. Se houver opção de Gwent, jogue antes de concluir a trama. A vitória rende Sigismund Dijkstra, uma carta de espião.', checklist: 'gwent-risco' },
      { titulo: 'Envie Keira Metz para a fortaleza dos bruxos', onde: 'Cadeia da feiticeira encontrada em Hunting a Witch', antes: 'Salve antes de conversar com Keira na torre em For the Advancement of Learning. A decisão final pode impedir que ela ajude mais tarde.', como: 'Siga a cadeia iniciada em An Invitation from Keira Metz. Faça A Towerful of Mice e A Favor for a Friend até abrir a última missão. No diálogo da torre, acalme Keira, discuta o plano dela para Radovid e ofereça Kaer Morhen como lugar seguro.', conferir: 'Keira deve aceitar ir à fortaleza. O romance é opcional.', conquista: 'friends-with-benefits', checklist: 'aliados-kaer-morhen' },
      { titulo: 'Libere o comerciante de Claywich', onde: 'Evento de Pessoa em Perigo numa ilha a leste da aldeia', como: 'Procure a jaula do comerciante, derrote os bandidos e saqueie a chave. Solte o comerciante, deixe que ele volte a Claywich e compre as cartas no estoque dele. Visite também as estalagens e os outros vendedores da região.', checklist: 'gwent-regioes' },
      { titulo: 'Separe dois monstros de contrato', onde: 'Quadros de avisos de Velen e diário de contratos', antes: 'Salve antes do combate. Desative óleo automático se existir e remova mutagênicos e efeitos ativos. Reserve alvos extra caso uma tentativa falhe.', como: 'Aceite contratos, investigue as pistas e derrote dois alvos usando só a espada e esquivas. Em The Mystery of the Byways Murders, converse com os moradores mesmo depois do primeiro combate e continue até encontrar Sarasti.', conquista: 'even-odds', checklist: 'contratos-base' },
      { titulo: 'Faça as corridas e lutas locais', onde: 'Quadro no Poleiro do Corvo e cadeia Fists of Fury: Velen', como: 'Vença os três grupos de corrida do Poleiro do Corvo. Ative cada luta no diário para localizar os adversários. Guarde um save antes de aceitar a luta e tente vencer uma vez sem levar nenhum golpe. Pratique contra-atacar e recuar em vez de atacar sem parar.', checklist: 'lutas-base' },
    ],
    consulta: { rotulo: 'Ver no índice as missões do Barão e a sequência de Keira', autor: 'Prima Games · em inglês', url: atlas },
  },
  novigrad: {
    objetivo: 'Proteja as cartas que aparecem uma única vez e prepare as missões políticas antes de seguir para Skellige.',
    percurso: ['Triss e o baile', 'Zoltan', 'Roche e Ves', 'Passiflora'],
    passos: [
      { titulo: 'Vença as três partidas no baile de Triss', onde: 'A Matter of Life and Death, festa na propriedade dos Vegelbud', antes: 'Salve antes de entrar no baile. Faça as três partidas antes de seguir Triss para o objetivo principal da festa.', como: 'Triss é a feiticeira que ajuda Geralt em Novigrad. Siga a missão dela até entrar no baile e procure os convidados jogando Gwent perto das mesas. Enfrente a sequência de oponentes. Recarregue se uma derrota encerrar o torneio.', conferir: 'Tenha Dandelion, Milva e Vampire: Bruxa na coleção antes de sair.', checklist: 'gwent-risco' },
      { titulo: 'Ajude Triss a evacuar os magos', onde: 'Now or Never, após o baile', como: 'Aceite ajudar Triss quando a missão aparecer. Siga os marcadores até concluir a evacuação e resolver a conversa no cais. A escolha romântica fica a seu critério. Faça isso antes de entrar na Ilha das Névoas.', checklist: 'aliados-kaer-morhen' },
      { titulo: 'Peça cartas como pagamento a Zoltan', onde: 'A Dangerous Game, conversa com Zoltan em Novigrad', antes: 'Salve antes de entregar os itens da missão. Na escolha da recompensa, selecione as cartas.', como: 'Zoltan é o anão amigo de Geralt. Siga os marcadores de A Dangerous Game para recuperar as cartas e devolva-as a ele. Quando oferecer dinheiro ou cartas, pegue as cartas.', conferir: 'Confira Isengrim Faoiltiarna, John Natalis e Fringilla Vigo.', checklist: 'gwent-risco' },
      { titulo: 'Deixe as missões políticas prontas', onde: 'Diário → Redania’s Most Wanted, An Eye for an Eye e A Deadly Plot', antes: 'Salve antes do combate em An Eye for an Eye. Corra para ajudar Ves e mantenha-a viva.', como: 'Roche é o líder dos soldados temerianos e Ves faz parte do grupo dele. Resolva as três missões antes da Ilha das Névoas. Em A Deadly Plot, ajude a resgatar Thaler. Desafie-o depois para ganhar a carta Geralt of Rivia.', checklist: 'rota-regicida' },
      { titulo: 'Entre no Passiflora com o baralho reforçado', onde: 'High Stakes, torneio no bordel Passiflora', antes: 'Salve antes de pagar a inscrição de 1.000 coroas. Perder uma partida impede avançar no torneio para obter todos os líderes.', como: 'Complete primeiro as cadeias de Gwent de taverneiros, grandes jogadores e velhos amigos. No torneio, vença Bernard Tulle, Sasha, Finneas e Tybalt. Confira o prêmio final antes de sair. Se a carta de Eredin faltar após a vitória na Remastered, confira se o jogo recebeu o patch 5.02.', conquista: 'gwent-master', checklist: 'gwent-torneio-passiflora' },
      { titulo: 'Corra no memorial Vegelbud e no Palio', onde: 'Cadeia de corridas de Novigrad', antes: 'Guarde um save antes da última prova de cada sequência.', como: 'Faça as três corridas na propriedade Vegelbud e aceite o convite para o Palio. Use galope nas retas com vigor suficiente e fique dentro dos portões de controle. Aproveite a região para fazer as lutas e contratos, incluindo o do dúplice.', checklist: 'corridas-base' },
    ],
    consulta: { rotulo: 'Ver os pontos de coleta de cartas em Novigrad', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-or-novigrad' },
  },
  skellige: {
    objetivo: 'Resolva a sucessão das ilhas para recrutar Hjalmar e conclua as atividades que completam as cadeias do continente.',
    percurso: ['Porto de Novigrad', 'Kaer Trolde', 'Cerys ou Hjalmar', 'Gedyneith e Fayrlund'],
    passos: [
      { titulo: 'Viaje às ilhas e encontre Yennefer', onde: 'Missão principal Destination: Skellige no porto de Novigrad', como: 'Procure no porto o navio indicado pelo diário e reserve dinheiro para a travessia. Quando chegar, siga Yennefer, uma feiticeira aliada de Geralt, até concluir Nameless.', conquista: 'necromancer' },
      { titulo: 'Ajude a decidir quem governa Skellige', onde: 'Kaer Trolde, fortaleza do clã an Craite', antes: 'Salve antes de King’s Gambit. Aceite investigar com Cerys ou com Hjalmar quando o jogo oferecer essa escolha.', como: 'Cerys e Hjalmar são irmãos e candidatos ao trono. Faça Possession, a missão de Cerys, e The Lord of Undvik, a de Hjalmar. Investigue a crise no banquete com o irmão escolhido e depois compareça a Coronation.', conferir: 'Confirme Realeza. Depois volte ao governante quando Irmãos de Armas estiver disponível para pedir Hjalmar como aliado.', conquista: 'kingmaker', checklist: 'aliados-kaer-morhen' },
      { titulo: 'Recolha as cartas das ilhas', onde: 'Gwent: Skellige Style e Gedyneith', como: 'Jogue a cadeia indicada no diário e procure Ermion, o druida conhecido como Arminho, e Gremist. Em Gedyneith, aceite Shock Therapy e resolva a tarefa para receber Iorveth. Compre as cartas das estalagens quando passar pelos povoados.', checklist: 'gwent-regioes' },
      { titulo: 'Siga Sven no contrato do espírito', onde: 'In the Heart of the Woods, aldeia de Fayrlund', antes: 'Salve antes de escolher entre Sven e Harald. Para Espírito do bosque, siga a investigação de Sven.', como: 'Use os sentidos de bruxo para identificar o leshen e conclua o confronto. A solução ritual de Harald encerra a missão por outro caminho.', conquista: 'woodland-spirit' },
      { titulo: 'Termine as provas e destrua os ninhos', onde: 'Cadeias Heroes’ Pursuits e Fists of Fury, mais os pontos de interesse das ilhas', como: 'Vença as quatro corridas e os três primeiros lutadores de Skellige para desafiar Olaf. Depois de terminar cada cadeia regional, procure a final de lutas. Faça bombas capazes de destruir ninhos e detone os cinco de Skellige para Dedetização.', checklist: 'corridas-base' },
    ],
    consulta: { rotulo: 'Ver a rota do banquete e as escolhas em Kaer Trolde', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/quest-walkthrough-act-i-skellige/secondary-quest-kings-gambit/at-a-good-feast-mead-and-blood-flow-in-equal-measure' },
  },
  'antes-ilha': {
    objetivo: 'Conclua a preparação para Rapaziada e Regicida antes de aceitar o aviso de viagem da Ilha das Névoas.',
    percurso: ['Save separado', 'Aliados de Novigrad', 'Aliados de Skellige', 'Aviso da Ilha das Névoas'],
    passos: [
      { titulo: 'Faça um save antes de viajar', onde: 'Missão The Isle of Mists no diário', antes: 'Pare no aviso da Ilha das Névoas. Ao confirmar a entrada, o jogo encerra missões secundárias pendentes.', como: 'Salve em um espaço separado antes de embarcar. Abra o diário e veja se os objetivos dos próximos passos já estão resolvidos.', checklist: 'aliados-kaer-morhen' },
      { titulo: 'Confirme Keira, Triss, Roche, Ves e Zoltan', onde: 'Irmãos de Armas: Novigrad e missões anteriores', como: 'Keira já deve ter aceitado Kaer Morhen em Velen. Para Triss, conclua o baile e Now or Never. Para Roche e Ves, conclua An Eye for an Eye com Ves viva e fale com Roche no marcador de Irmãos de Armas. Convide Zoltan pelo marcador dele em Novigrad.', conquista: 'full-crew' },
      { titulo: 'Peça ajuda a Ermion e Hjalmar', onde: 'Irmãos de Armas: Skellige', como: 'Siga o marcador até o druida Ermion e peça ajuda. Converse com quem foi coroado em Skellige para garantir que Hjalmar se junte ao grupo. Se a cadeia de sucessão estiver incompleta, termine-a primeiro.' },
      { titulo: 'Revise as cartas e a trama política', onde: 'Missões secundárias e coleção de Gwent', como: 'Confirme as três cartas do baile e as três da missão de Zoltan. Termine Redania’s Most Wanted, An Eye for an Eye e A Deadly Plot. Só aceite o aviso da viagem quando puder conferir essas entregas.', checklist: 'rota-regicida' },
    ],
    consulta: { rotulo: 'Ver onde encontrar e convidar cada aliado', autor: 'PowerPyx · em inglês', url: 'https://www.powerpyx.com/guide/the-witcher-3-wild-hunt-full-crew-trophy-achievement-guide.html' },
  },
  'final-campanha': {
    objetivo: 'Termine o recrutamento, desbloqueie Reason of State e conclua a campanha em Marcha da Morte.',
    percurso: ['Ilha das Névoas', 'Kaer Morhen', 'Dijkstra em Novigrad', 'Créditos'],
    passos: [
      { titulo: 'Volte para Kaer Morhen com os aliados', onde: 'Sequência principal depois da Ilha das Névoas', como: 'Siga o diário até a reunião na fortaleza. Rapaziada é conferida na preparação para a batalha. Se faltar alguém, compare com o checklist e volte ao save de antes da ilha enquanto houver como corrigir.', conquista: 'full-crew', checklist: 'aliados-kaer-morhen' },
      { titulo: 'Fale com Dijkstra sem partir para a briga', onde: 'Blindingly Obvious, uma das missões das preparações finais', antes: 'Salve antes do diálogo final com Dijkstra. Usar a força nessa conversa fecha o acesso à missão seguinte.', como: 'Dijkstra é o ex-espião que atua em Novigrad. Ofereça informações sobre o que Emhyr está planejando. Depois que Motivo de Estado (Reason of State) aparecer no diário, conclua a missão antes de continuar para o encerramento da campanha.', conquista: 'assassin-of-kings', checklist: 'rota-regicida' },
      { titulo: 'Deixe a dificuldade quieta até os créditos', onde: 'Último trecho da história base', como: 'Conclua as missões principais e espere os créditos. Confira Passou no Teste, Superou o Desafio e Seguiu o Caminho na sua plataforma. Depois de confirmá-los, se quiser, ajuste a dificuldade para os objetivos restantes e as duas expansões.', conquista: 'walked-the-path' },
    ],
    consulta: { rotulo: 'Ver as preparações finais e localizar a missão política', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/quest-walkthrough-act-iii/main-quest-final-preparations/tying-up-loose-ends/' },
  },
  'limpeza-base': {
    objetivo: 'Use os checklists para terminar o que sobrou do jogo base antes de partir para as expansões.',
    percurso: ['Coleção de Gwent', 'Contratos e provas', 'Equipamento e combate'],
    passos: [
      { titulo: 'Descubra onde ainda faltam cartas', onde: 'Inventário → livros → A Miraculous Guide to Gwent', como: 'Leia o livro de Gwent. Confira os estoques e adversários das regiões que ainda aparecem com pendências. O livro conta cartas por região, e o checklist ajuda a identificar as partidas e as cartas de missão. Se uma carta de evento não tiver recuperação, use o save anterior ao evento.', conquista: 'card-collector', checklist: 'gwent-regioes' },
      { titulo: 'Feche contratos, corridas e lutas', onde: 'Diário e quadros de avisos de Velen, Novigrad e Skellige', como: 'Compare a seção de concluídos do diário com os checklists. Volte a cada corrida, campeonato ou contrato em aberto e confirme o resultado da disputa ou converse com quem contratou Geralt quando o diário pedir.', conquista: 'geralt-the-professional', checklist: 'contratos-base' },
      { titulo: 'Complete um conjunto de bruxo', onde: 'Missões de caça ao tesouro e artesãos', como: 'Siga uma caçada aos diagramas de escola, como a do Grifo. Leve os diagramas a um armeiro e a um ferreiro com nível suficiente. Fabrique quatro peças de armadura e duas espadas da mesma escola e equipe-as juntas.', conquista: 'armed-and-dangerous' },
      { titulo: 'Separe alvos para os desafios cumulativos', onde: 'Acampamentos, ninhos e encontros ainda ativos', como: 'Abra um desafio por vez na lista de conquistas do jogo base. Para Atirador de elite, enfraqueça um inimigo humanoide e finalize mirando a besta na cabeça. Para as descobertas, encontre 100 placas de viagem rápida distintas. Confira o desbloqueio ao concluir cada objetivo.', conquista: 'master-marksman' },
    ],
    consulta: { rotulo: 'Ver as demonstrações de combate e a lista de objetivos', autor: 'PowerPyx · em inglês', url: powerPyx },
  },
};
export const capitulosDasExpansoes: Record<string, CapituloDoWitcher> = {
  'hos-inicio': {
    objetivo: 'Entre em Hearts of Stone e conclua as oportunidades únicas do casamento e do leilão.',
    percurso: ['Aviso dos Sete Gatos', 'Esgotos de Oxenfurt', 'Casamento de Shani', 'Casa de leilão'],
    passos: [
      { titulo: 'Aceite o contrato que inicia a expansão', onde: 'Quadro de avisos próximo à Estalagem dos Sete Gatos', como: 'Ative Evil’s Soft First Touches no diário. Procure Olgierd von Everec, o homem que contratou Geralt, e siga a investigação até os esgotos de Oxenfurt. Enfrente o primeiro chefe mantendo distância dos saltos e usando esquivas curtas.', conquista: 'im-not-kissing-that' },
      { titulo: 'Resolva todas as atividades do casamento', onde: 'Festa bem morta (Dead Man’s Party), festa para a qual Shani leva Geralt', antes: 'Salve antes de entrar no casamento. Deixe a conversa com Gaunter O’Dimm para depois das dez atividades.', como: 'Quando puder circular na festa, marque as atividades conforme participa. Faça primeiro os marcadores opcionais. Olhe dentro e fora do celeiro e use a escada para a área alta. Para a atividade de Gwent, participar já conta. Resolva o desafio dos porcos, o sapato no lago e o caso do engolidor de fogo.', conferir: 'Confira as dez interações antes de confirmar a saída da sequência.', conquista: 'let-the-good-times-roll', checklist: 'hos-casamento-lista' },
      { titulo: 'Compre os três lotes dos Borsodi', onde: 'Abre-te Sésamo! (Open Sesame!), casa de leilão em Oxenfurt', antes: 'Salve antes do leilão. Leve pelo menos 1.000 coroas para ter margem.', como: 'Espere a parte em que o apresentador abre os lances. Faça um lance em cada lote e continue cobrindo as ofertas até ficar com os três itens: a estatueta, a pintura e os óculos.', conferir: 'O objetivo desbloqueia ao comprar o terceiro item, antes de continuar com o plano da missão.', conquista: 'shopaholic', checklist: 'hos-leilao-lista' },
    ],
    consulta: { rotulo: 'Ver a localização das dez atividades da festa', autor: 'Dayngls’ Guides · em inglês', url: 'https://daynglsgameguides.com/2026/05/27/the-witcher-3-hearts-of-stone-trophy-guide-roadmap-ps5/amp/' },
  },
  'hos-final': {
    objetivo: 'Restaure oito memórias, ative os seis inimigos do combate especial e complete o restante da expansão.',
    percurso: ['Jardim da propriedade', 'Memórias da casa', 'Seis pesadelos', 'Moinho dos ofieris'],
    passos: [
      { titulo: 'Restaure a memória opcional antes de entrar na casa', onde: 'Cenas de um casamento (Scenes From a Marriage), propriedade de Iris e Olgierd', antes: 'Salve antes de entrar no Mundo Pintado. Comece pelo jardim, onde fica a cena que é mais fácil de passar direto.', como: 'Na área pintada, procure a primeira cena no gazebo ou pavilhão do jardim. Use os sentidos de bruxo para destacar objetos que podem ser recolocados no cenário. Complete a cena ali e depois siga pela propriedade, repetindo a investigação nas demais memórias.', conferir: 'Conte as oito cenas restauradas e confira Curador de pesadelos assim que resolver a última.', conquista: 'curator-of-nightmares', checklist: 'hos-memorias-lista' },
      { titulo: 'Provoque os seis pesadelos', onde: 'Confronto no fim do Mundo Pintado', antes: 'Crie outro save antes da luta. Se um dos seis cair cedo, recarregue e comece de novo.', como: 'Circule pela sala e dê um golpe leve em cada inimigo até todos se mexerem e lutarem ao mesmo tempo. Use esquivas e defesa para abrir espaço. Depois que os seis estiverem ativos, derrote-os.', conquista: 'when-its-many-against-one', checklist: 'hos-memorias-lista' },
      { titulo: 'Termine o arco de Olgierd e obtenha o equipamento ofieri', onde: 'Diário da expansão e mercador no Moinho Superior (Upper Mill)', como: 'Conclua a história para receber Pacta sunt servanda. Fale com o mercador do Moinho Superior para começar a busca pelos diagramas, traduzir os achados e correr pela sela. Fabrique as quatro peças de armadura e confira espada, alforjes e antolhos.', checklist: 'hos-ofier-lista' },
      { titulo: 'Termine as atividades abertas de Hearts of Stone', onde: 'Área expandida a nordeste do continente e ficha da expansão no guia', como: 'Saqueie os oito acampamentos dos cavaleiros caídos depois dos combates. Use os detalhes das conquistas para escolher onde deslizar, testar as poções e devolver flechas. Para Mandou ver, monte um baralho com espiões e multiplicadores e chegue a 187 de força em uma rodada vitoriosa.', conquista: 'killed-it' },
    ],
    consulta: { rotulo: 'Ver o percurso das oito memórias e os objetos de cada sala', autor: 'Neoseeker · em inglês', url: 'https://www.neoseeker.com/the-witcher-3-hearts-of-stone/Scenes_From_a_Marriage' },
  },
  'baw-inicio': {
    objetivo: 'Entre em Toussaint com a besta pronta, vença o torneio e abra as duas investigações dos vinhedos.',
    percurso: ['Aviso em Velen', 'Golyat', 'Arena e torneio', 'Ponte de Plegmund'],
    passos: [
      { titulo: 'Prepare a besta antes de viajar', onde: 'Quadro de avisos em Velen, missão Envoys, Wineboys', antes: 'Faça um save antes de aceitar a viagem a Toussaint. O primeiro combate acontece logo na chegada.', como: 'Equipe a besta e confira o botão de mirar no menu de controles. Localize os cavaleiros enviados de Toussaint pelo diário e vá com eles.' },
      { titulo: 'Acerte a abertura do elmo de Golyat', onde: 'Primeiro combate no ducado contra o gigante', antes: 'Se Golyat cair por outro golpe, recarregue imediatamente.', como: 'Afaste-se o suficiente para mirar manualmente com a besta. Espere o rosto do gigante ficar voltado para você e mire na abertura do elmo, à altura do olho. O tiro no ponto certo o derruba.', conferir: 'Confirme Davi e Golyat antes de avançar.', conquista: 'david-and-golyat' },
      { titulo: 'Poupe o monstro da arena', onde: 'The Beast of Toussaint, luta contra o Shaelmaar', como: 'O Shaelmaar é a criatura encouraçada do combate na arena. Depois de derrotá-lo, escolha poupá-lo quando pedirem para decidir. A escolha serve para compaixão, uma das cinco virtudes da espada Aerondight.', checklist: 'baw-virtudes' },
      { titulo: 'Procure Guillaume e vença todas as provas', onde: 'Tenda dos médicos no terreno do torneio, após a luta da arena', antes: 'Conclua The Warble of a Smitten Knight antes de avançar Capture the Castle. Salve antes de se inscrever.', como: 'Guillaume é o cavaleiro ferido que pede ajuda a Geralt. Aceite a missão e faça a inscrição com o escrivão. Vença o tiro com besta, a corrida com alvos e as lutas. Quando puder desistir para resolver o assunto de Vivienne, selecione continuar competindo e vença a final.', conquista: 'a-knight-to-remember' },
      { titulo: 'Investigue os dois vinhedos antes de reportar', onde: 'Ponte de Plegmund, início de Wine Wars: Belgaard', antes: 'Evite entregar Coronata ou Vermentino separadamente. Primeiro encontre e leia as duas pistas de sabotagem.', como: 'Aceite ajudar Liam e Matilda, os produtores que disputam o vinhedo. Ative cada missão no diário e investigue os corpos junto aos pontos de tesouro guardado para encontrar as correspondências. Leia as duas no inventário até abrir The Deus in the Machina.', conquista: 'the-grapes-of-wrath-stomped', checklist: 'baw-vinhedos' },
    ],
    consulta: { rotulo: 'Ver imagens da mira para Golyat e das provas em Toussaint', autor: 'PowerPyx · em inglês', url: toussaint },
  },
  'baw-finais': {
    objetivo: 'Consiga os dois objetivos de desfecho fazendo uma cópia manual antes da escolha decisiva.',
    percurso: ['Save antes da noite', 'Rota de Syanna', 'Save antes da fita', 'Duas tentativas'],
    passos: [
      { titulo: 'Crie um save antes de A Noite das Longas Presas', onde: 'Pausa antes da missão principal em Beauclair', antes: 'Use um espaço novo e conserve o arquivo até ter os dois desbloqueios.', como: 'Quando a história oferecer caminhos para resolver a crise, converse com Damien para buscar Syanna. Ela é a mulher procurada durante o arco de Toussaint. Siga essa rota até Beyond Hill and Dale.' },
      { titulo: 'Crie outro save antes de falar com a menina dos fósforos', onde: 'Beyond Hill and Dale, no mundo dos contos', como: 'Avance até conseguir visitar a aldeia do conto. Procure a menina que vende fósforos no mapa. Salve antes de falar com ela e antes de plantar os feijões, para poder voltar à decisão.' },
      { titulo: 'Pegue a fita e conclua a primeira tentativa', onde: 'Conversa com a menina dos fósforos', como: 'Ganhe a fita em Gwent ou pague 500 coroas, depois siga a missão principal. Avance até aparecer O último grande herói. Conserve um save desse desfecho se quiser continuar a jogar nele.', conquista: 'last-action-hero' },
      { titulo: 'Recarregue e termine sem a fita', onde: 'Menu Carregar jogo → save antes da conversa', como: 'Carregue o segundo arquivo manual e prossiga sem falar com a menina nem obter a fita. Termine a ramificação e confirme Freguês do xadrez na plataforma. Depois volte ao save que preferir para fazer as atividades restantes.', conquista: 'kling-of-the-clink' },
    ],
    consulta: { rotulo: 'Consultar os dois desfechos com detalhes de enredo', autor: 'PowerPyx · em inglês · contém spoilers', url: toussaint },
  },
  'baw-limpeza': {
    objetivo: 'Complete os objetivos de exploração e desenvolvimento de Toussaint e confira o total da sua plataforma.',
    percurso: ['Lago e eremita', 'Vinhedos', 'Corvo Bianco', 'Beauclair e cartas'],
    passos: [
      { titulo: 'Mostre as cinco virtudes e receba Aerondight', onde: 'There Can Be Only One, eremita no lago de Lac Célavy', como: 'Leia a missão no quadro de avisos ou localize o eremita no lago. Use o checklist para ver exemplos de compaixão, generosidade, honra, sabedoria e valentia. Volte para que ele confira suas escolhas. Conclua o duelo depois que as cinco virtudes forem reconhecidas.', conquista: 'embodiment-of-the-five-virtues', checklist: 'baw-virtudes' },
      { titulo: 'Receba o vinho batizado em sua homenagem', onde: 'Wine Wars, depois de abrir The Deus in the Machina', como: 'Investigue o local indicado pelas cartas e revele a origem da sabotagem. Volte aos produtores, conclua as pendências conjuntas em Belgaard, passe três dias no jogo e retorne para a conversa sobre o vinho.', conquista: 'the-grapes-of-wrath-stomped', checklist: 'baw-vinhedos' },
      { titulo: 'Reforme Corvo Bianco', onde: 'A propriedade de Geralt e o mordomo Barnabás-Basílio', como: 'Fale com o mordomo para contratar a reforma principal. Volte após a conclusão e compre as melhorias que aparecerem. Anote quais já pagou e aguarde o prazo das últimas obras.', conquista: 'playing-house', checklist: 'baw-corvo-bianco' },
      { titulo: 'Consiga os diagramas de grão-mestre e desenvolva uma mutação', onde: 'Oficina de Lafargue em Beauclair e missão Turn and Face the Strange', como: 'Peça ao artesão Lafargue as buscas de cada escola. Siga os marcadores, pegue os diagramas e fabrique as seis peças de uma mesma escola para equipá-las juntas. Para mutações, leia a carta entregue em Toussaint, conclua a missão e gaste os pontos e mutagênicos no menu de personagem.', checklist: 'baw-diagramas' },
      { titulo: 'Complete o baralho Skellige e o último desafio de besta', onde: 'Oponentes de Toussaint e combates disponíveis', como: 'Ative Gwent: Never Fear, Skellige’s Here e enfrente os adversários indicados até concluir o baralho. Para Hasta la Vista™, enfraqueça um inimigo, congele-o com a bomba Vento do Norte e finalize com a besta enquanto durar o gelo.', conquista: 'i-have-a-gwent-problem' },
    ],
    consulta: { rotulo: 'Ver a cadeia dos vinhedos e a posição das pistas', autor: 'Gamepressure · em inglês', url: 'https://www.gamepressure.com/thewitcher3bloodandwine/wine-wars/z18a7a' },
  },
};
