import type { capturasDosPassos } from './imagens-do-witcher';

type PassoDoCapitulo = {
  titulo: string;
  onde: string;
  como: string;
  conferir?: string;
  antes?: string;
  conquista?: string;
  checklist?: string;
  imagem?: { arquivo: string; descricao: string; legenda: string };
  captura?: keyof typeof capturasDosPassos;
  referenciaVisual?: { url: string; rotulo: string; autor: string };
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
      {
        titulo: 'Comece em Marcha da Morte!',
        onde: 'Menu principal → Novo jogo',
        antes: 'Selecione a dificuldade antes de iniciar o tutorial. Mantenha a opção até Seguiu o Caminho aparecer nos créditos da campanha base.',
        como: [
          'No menu inicial, escolha Novo jogo para começar a história desde o início.',
          'Na lista de dificuldade, escolha Marcha da Morte! antes de confirmar. Ela vale para os três objetivos de dificuldade.',
          'Quando assumir o controle de Geralt, pause e confira a opção em Jogabilidade. Mantenha essa dificuldade até conferir os três desbloqueios depois dos créditos.',
        ].join('\n'),
        conferir: 'Pause e confira a dificuldade nas opções de jogabilidade.',
        conquista: 'walked-the-path',
      },
      {
        titulo: 'Treine defesa com Vesemir',
        onde: 'Pátio da fortaleza de Kaer Morhen',
        como: [
          'Aceite treinar no pátio com Vesemir, o bruxo mais velho que acompanha Geralt. Siga os comandos na tela para sacar a espada, bloquear e esquivar.',
          'Abra o seletor de sinais e use Quen para criar um escudo. Espere Vesemir avançar e faça uma esquiva curta.',
          'Responda com um ou dois ataques rápidos e recue. Repita até sair do alcance sem virar as costas para o adversário.',
        ].join('\n'),
      },
      {
        titulo: 'Crie um arquivo separado',
        imagem: {
          arquivo: 'preparacao-esquema.svg',
          descricao: 'Pausa. Salvar jogo. Escolha um espaço vazio. Para voltar. Carregar jogo.',
          legenda: 'Esquema de apoio. Salvamento manual.',
        },
        onde: 'Menu de pausa → Salvar jogo',
        como: [
          'Pause em uma área segura e escolha Salvar jogo. Se o jogo bloquear a opção durante o tutorial, termine a sequência.',
          'Escolha um espaço vazio. Antes de cada ponto marcado no guia, use outro espaço para manter os saves anteriores.',
          'Para voltar a uma decisão, escolha Carregar jogo e compare o local e o horário dos arquivos.',
        ].join('\n'),
      },
      {
        titulo: 'Prepare um jeito de recuperar vida',
        captura: 'inventario',
        onde: 'Inventário e menu de alquimia',
        como: [
          'Abra o inventário, selecione comida e atribua-a a um atalho de consumível.',
          'Abra Alquimia, procure Andorinha e fabrique a poção se já tiver os ingredientes. Equipe-a em outro atalho.',
          'Em Marcha da Morte!, meditar por si só não recupera vida. Consulte o bestiário antes dos contratos para encontrar as fraquezas do alvo.',
        ].join('\n'),
      },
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
        referenciaVisual: {
          url: 'https://witcher.fandom.com/wiki/Elsa',
          rotulo: 'Ver a imagem de Elsa',
          autor: 'Witcher Wiki',
        },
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
        referenciaVisual: {
          url: 'https://witcher.fandom.com/wiki/Aldert_Geert',
          rotulo: 'Ver a imagem de Aldert Geert',
          autor: 'Witcher Wiki',
        },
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
        referenciaVisual: {
          url: 'https://witcher.fandom.com/wiki/Zoltan_Chivay_(gwent_card)',
          rotulo: 'Ver a arte da carta de Zoltan Chivay',
          autor: 'Witcher Wiki',
        },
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
      { titulo: 'Resolva o contrato do poço e a caçada ao grifo', captura: 'grifo', onde: 'Quadro de avisos da vila e marcadores da missão principal', como: 'Leia o aviso do Demônio do Poço e siga a investigação com os sentidos de bruxo. Para o grifo, siga o diário até falar com a herbalista e encontre o caçador que mostra a área de ataque. Conclua a caçada antes de voltar à taverna. Se usar sinais ou óleo no poço, faça O que é justo, é justo mais tarde com outros contratos.', conquista: 'even-odds' },
      { titulo: 'Desafie o nobre em Vizima', onde: 'Pátio do palácio, depois de avançar com Yennefer', como: 'Yennefer é a feiticeira que procura Geralt no fim do prólogo. Quando puder circular no palácio, procure o nobre sentado no pátio e escolha jogar Gwent. A vitória dá uma carta de líder de Foltest. Se o baralho ainda estiver fraco, anote a partida e volte depois.', conferir: 'Confira a carta no baralho de Reinos do Norte. Se tiver o livro de Gwent, use as contagens dele para encontrar regiões pendentes.', checklist: 'gwent-risco' },
    ],
    consulta: { rotulo: 'Ver Aldert, Elsa e Bram no guia ilustrado', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-of-white-orchard' },
  },
  velen: {
    objetivo: 'Avance a busca por Ciri, convença Keira a ajudar e aproveite Velen para contratos, cartas e corridas.',
    percurso: ['Poleiro do Corvo', 'Keira Metz', 'Claywich', 'Contratos e corridas'],
    passos: [
      {
        titulo: 'Encontre o Barão Sanguinário',
        captura: 'barao',
        onde: 'Fortaleza do Poleiro do Corvo',
        como: [
          'No Diário, ative Bloody Baron e siga o marcador até a fortaleza do Poleiro do Corvo. Atravesse o pátio em direção à residência indicada.',
          'Fale com o Barão, que governa a fortaleza. Acompanhe Family Matters para procurar a esposa e a filha dele.',
          'Enquanto ele estiver disponível, desafie-o em Gwent. Depois de vencer, procure Sigismund Dijkstra entre as cartas dos Reinos do Norte. Se o Barão já partiu, confira os aposentos dele e o diário da missão de Gwent.',
        ].join('\n'),
        checklist: 'gwent-risco',
      },
      {
        titulo: 'Envie Keira Metz para a fortaleza dos bruxos',
        imagem: {
          arquivo: 'velen-esquema.svg',
          descricao: 'Cabana — conheça Keira. Torre — salve antes da conversa. Convide-a para Kaer Morhen.',
          legenda: 'Esquema de apoio. Recrute Keira.',
        },
        onde: 'Cadeia da feiticeira encontrada em Hunting a Witch',
        antes: 'Salve antes de conversar com Keira na torre em For the Advancement of Learning. A decisão final pode impedir que ela ajude mais tarde.',
        como: [
          'Siga Hunting a Witch até encontrar Keira, a feiticeira que mora em Velen. Avance a história até receber An Invitation from Keira Metz.',
          'Termine A Towerful of Mice e A Favor for a Friend. Em For the Advancement of Learning, salve do lado de fora da torre antes de falar com ela.',
          'Pergunte sobre as anotações e alerte Keira sobre o risco de procurar Radovid. Sugira que vá a Kaer Morhen e confirme que aceitou.',
        ].join('\n'),
        conferir: 'Keira deve aceitar ir à fortaleza. O romance é opcional.',
        conquista: 'friends-with-benefits',
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Libere o comerciante de Claywich',
        onde: 'Evento de Pessoa em Perigo numa ilha a leste da aldeia',
        como: [
          'Procure o ponto de Pessoa em Perigo na ilha a leste da aldeia de Claywich. Encontre a jaula e derrote os bandidos.',
          'Saqueie os corpos até achar a chave. Abra a jaula e fale com o prisioneiro.',
          'Volte a Claywich para comprar as cartas quando o vendedor chegar. Se ele ainda estiver a caminho, espere em uma área segura e volte.',
        ].join('\n'),
        checklist: 'gwent-regioes',
      },
      {
        titulo: 'Separe dois monstros de contrato',
        onde: 'Quadros de avisos de Velen e diário de contratos',
        antes: 'Salve antes do combate. Desative óleo automático se existir e remova mutagênicos e efeitos ativos. Reserve alvos extra caso uma tentativa falhe.',
        como: [
          'Pegue contratos nos quadros de avisos e acompanhe um por vez. Fale com o contratante e siga as pistas usando os sentidos de bruxo.',
          'Para O que é justo, é justo, salve antes da luta e derrote dois alvos de contrato usando a espada e esquivas. Desative o óleo automático, retire mutagênicos e evite sinais, poções, óleos e bombas.',
          'Em The Mystery of the Byways Murders, continue investigando depois do primeiro combate até achar Sarasti. Termine a entrega descrita no Diário.',
        ].join('\n'),
        conquista: 'even-odds',
        checklist: 'contratos-base',
      },
      {
        titulo: 'Faça as corridas e lutas locais',
        onde: 'Quadro no Poleiro do Corvo e cadeia Fists of Fury: Velen',
        como: [
          'Procure o organizador das corridas no Poleiro do Corvo. Na prova, passe pelos portões em ordem e alivie o galope nas curvas para recuperar vigor.',
          'Em Fists of Fury: Velen, ative a missão e siga os marcadores dos lutadores. Salve antes de aceitar o desafio.',
          'Mantenha distância, espere a guarda abrir e responda com golpes curtos. Marque a vitória no checklist.',
        ].join('\n'),
        checklist: 'lutas-base',
      },
    ],
    consulta: { rotulo: 'Ver no índice as missões do Barão e a sequência de Keira', autor: 'Prima Games · em inglês', url: atlas },
  },
  novigrad: {
    objetivo: 'Proteja as cartas que aparecem uma única vez e prepare as missões políticas antes de seguir para Skellige.',
    percurso: ['Triss e o baile', 'Zoltan', 'Roche e Ves', 'Passiflora'],
    passos: [
      {
        titulo: 'Vença as três partidas no baile de Triss',
        imagem: {
          arquivo: 'novigrad-esquema.svg',
          descricao: 'Entrada dos Vegelbud — salve. Mesas da festa — vença as três partidas. Confira as cartas antes de seguir Triss.',
          legenda: 'Esquema de apoio. Gwent no baile.',
        },
        onde: 'A Matter of Life and Death, festa na propriedade dos Vegelbud',
        antes: 'Salve antes de entrar no baile. Faça as três partidas antes de seguir Triss para o objetivo principal da festa.',
        como: [
          'Acompanhe a missão de Triss, a feiticeira que pede ajuda em Novigrad, até a propriedade dos Vegelbud. Salve antes de entrar.',
          'Quando puder circular na festa, encontre o grupo de jogadores de Gwent perto das mesas e fale com quem organiza as partidas.',
          'Vença os três adversários e confira as cartas antes de continuar com Triss. Se uma derrota encerrar o torneio, recarregue o save da entrada.',
        ].join('\n'),
        conferir: 'Tenha Dandelion, Milva e Vampire: Bruxa na coleção antes de sair.',
        checklist: 'gwent-risco',
      },
      {
        titulo: 'Ajude Triss a evacuar os magos',
        onde: 'Now or Never, após o baile',
        como: [
          'Depois do baile, ative Now or Never e volte a falar com Triss. Aceite ajudar os magos a fugir.',
          'Siga os marcadores da evacuação até o cais e termine a conversa depois da fuga.',
          'Confira se a missão aparece em Concluídas antes da Ilha das Névoas. A escolha romântica fica a seu critério.',
        ].join('\n'),
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Peça cartas como pagamento a Zoltan',
        onde: 'A Dangerous Game, conversa com Zoltan em Novigrad',
        antes: 'Salve antes de entregar os itens da missão. Na escolha da recompensa, selecione as cartas.',
        como: [
          'Em Novigrad, procure Zoltan, o anão amigo de Geralt, e acompanhe A Dangerous Game. Recupere as três cartas seguindo o Diário.',
          'Crie um save antes da conversa de entrega. Quando Zoltan oferecer dinheiro ou cartas, escolha as cartas.',
          'Procure Isengrim Faoiltiarna, John Natalis e Fringilla Vigo na coleção.',
        ].join('\n'),
        conferir: 'Confira Isengrim Faoiltiarna, John Natalis e Fringilla Vigo.',
        checklist: 'gwent-risco',
      },
      {
        titulo: 'Deixe as missões políticas prontas',
        onde: 'Diário → Redania’s Most Wanted, An Eye for an Eye e A Deadly Plot',
        antes: 'Salve antes do combate em An Eye for an Eye. Corra para ajudar Ves e mantenha-a viva.',
        como: [
          'Conclua Redania’s Most Wanted, An Eye for an Eye e A Deadly Plot antes da Ilha das Névoas. Ative uma por vez no Diário para localizar os encontros.',
          'Em An Eye for an Eye, Roche pede ajuda para salvar Ves. Na luta, vá direto até ela e elimine primeiro os inimigos à volta.',
          'Em A Deadly Plot, liberte Thaler. Quando puder conversar com ele depois do resgate, desafie-o para ganhar Geralt of Rivia.',
        ].join('\n'),
        checklist: 'rota-regicida',
      },
      {
        titulo: 'Entre no Passiflora com o baralho reforçado',
        onde: 'High Stakes, torneio no bordel Passiflora',
        antes: 'Salve antes de pagar a inscrição de 1.000 coroas. Perder uma partida impede avançar no torneio para obter todos os líderes.',
        como: [
          'Reforce o baralho com as cadeias de taverneiros, jogadores da cidade e velhos amigos. Espiões ajudam a comprar cartas e guardar unidades fortes para a última rodada.',
          'Salve antes da inscrição de High Stakes no Passiflora. Vença Bernard Tulle, Sasha, Finneas e Tybalt.',
          'Confira cada líder no checklist do torneio. Se a carta de Eredin faltar depois da final na Remastered, confira se instalou o patch 5.02.',
        ].join('\n'),
        conquista: 'gwent-master',
        checklist: 'gwent-torneio-passiflora',
      },
      {
        titulo: 'Corra no memorial Vegelbud e no Palio',
        onde: 'Cadeia de corridas de Novigrad',
        antes: 'Guarde um save antes da última prova de cada sequência.',
        como: [
          'Procure quem organiza as corridas do memorial na propriedade Vegelbud. Vença as três provas e aceite o convite para o Palio.',
          'Salve antes de cada última prova. Passe por todos os portões e use o galope nas retas, enquanto houver vigor.',
          'Depois da última corrida, confira o Diário e marque a prova no checklist. Use as listas de contratos e lutas para o restante da região.',
        ].join('\n'),
        checklist: 'corridas-base',
      },
    ],
    consulta: { rotulo: 'Ver os pontos de coleta de cartas em Novigrad', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-or-novigrad' },
  },
  skellige: {
    objetivo: 'Resolva a sucessão das ilhas para recrutar Hjalmar e conclua as atividades que completam as cadeias do continente.',
    percurso: ['Porto de Novigrad', 'Kaer Trolde', 'Cerys ou Hjalmar', 'Gedyneith e Fayrlund'],
    passos: [
      {
        titulo: 'Viaje às ilhas e encontre Yennefer',
        onde: 'Missão principal Destination: Skellige no porto de Novigrad',
        como: [
          'Ative Destination: Skellige e procure o capitão indicado no porto de Novigrad. Tenha 1.000 coroas para pagar a travessia.',
          'Ao chegar às ilhas, siga o Diário para reencontrar Yennefer, a feiticeira aliada de Geralt.',
          'Continue a investigação até concluir Nameless e confira o desbloqueio.',
        ].join('\n'),
        conquista: 'necromancer',
      },
      {
        titulo: 'Ajude a decidir quem governa Skellige',
        imagem: {
          arquivo: 'skellige-esquema.svg',
          descricao: 'Conclua as missões dos dois irmãos. Kaer Trolde — salve antes do banquete. Investigue com Cerys ou Hjalmar.',
          legenda: 'Esquema de apoio. Sucessão de Skellige.',
        },
        onde: 'Kaer Trolde, fortaleza do clã an Craite',
        antes: 'Salve antes de King’s Gambit. Aceite investigar com Cerys ou com Hjalmar quando o jogo oferecer essa escolha.',
        como: [
          'Em Kaer Trolde, complete Possession para Cerys e The Lord of Undvik para Hjalmar. Os dois são irmãos e disputam a sucessão.',
          'Volte para King’s Gambit e salve antes do banquete. Depois da confusão, escolha investigar com um dos irmãos e siga o marcador dele.',
          'Compareça à coroação e confira Realeza. Em Irmãos de Armas, fale com quem governa em Kaer Trolde para obter o apoio de Hjalmar.',
        ].join('\n'),
        conferir: 'Confirme Realeza. Depois volte ao governante quando Irmãos de Armas estiver disponível para pedir Hjalmar como aliado.',
        conquista: 'kingmaker',
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Recolha as cartas das ilhas',
        onde: 'Gwent: Skellige Style e Gedyneith',
        como: [
          'Ative Gwent: Skellige Style e siga os marcadores dos oponentes. Procure os druidas Ermion e Gremist quando aparecerem no Diário.',
          'Em Gedyneith, aceite Shock Therapy. Observe Egill e use o ambiente para assustá-lo durante as três rotinas da missão.',
          'Pegue Iorveth como recompensa e confira o checklist de Gwent antes de sair das ilhas.',
        ].join('\n'),
        checklist: 'gwent-regioes',
      },
      {
        titulo: 'Siga Sven no contrato do espírito',
        captura: 'leshen',
        onde: 'In the Heart of the Woods, aldeia de Fayrlund',
        antes: 'Salve antes de escolher entre Sven e Harald. Para Espírito do bosque, siga a investigação de Sven.',
        como: [
          'Vá a Fayrlund em In the Heart of the Woods e use os sentidos de bruxo na trilha para identificar o leshen.',
          'Salve ao voltar à aldeia. Para Espírito do bosque, aceite ajudar Sven quando tiver de escolher entre ele e Harald.',
          'Siga os marcadores da investigação de Sven até derrotar o leshen. Confira o desbloqueio antes de abandonar o save.',
        ].join('\n'),
        conquista: 'woodland-spirit',
      },
      {
        titulo: 'Termine as provas e destrua os ninhos',
        onde: 'Cadeias Heroes’ Pursuits e Fists of Fury, mais os pontos de interesse das ilhas',
        como: [
          'Em Heroes’ Pursuits, vença as três primeiras corridas para abrir a final. Marque as quatro provas ao concluir.',
          'Em Fists of Fury, vença os três lutadores iniciais de Skellige antes de desafiar Olaf. Confira se há uma final liberada no Diário.',
          'Fabrique bombas capazes de destruir ninhos, como Metralha. Derrote os monstros ao redor dos cinco ninhos de Skellige e use a ação de destruir ao se aproximar.',
        ].join('\n'),
        checklist: 'corridas-base',
      },
    ],
    consulta: { rotulo: 'Ver a rota do banquete e as escolhas em Kaer Trolde', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/quest-walkthrough-act-i-skellige/secondary-quest-kings-gambit/at-a-good-feast-mead-and-blood-flow-in-equal-measure' },
  },
  'antes-ilha': {
    objetivo: 'Conclua a preparação para Rapaziada e Regicida antes de aceitar o aviso de viagem da Ilha das Névoas.',
    percurso: ['Save separado', 'Aliados de Novigrad', 'Aliados de Skellige', 'Aviso da Ilha das Névoas'],
    passos: [
      {
        titulo: 'Faça um save antes de viajar',
        imagem: {
          arquivo: 'antes-ilha-esquema.svg',
          descricao: 'Pare na confirmação de viagem. Guarde um save manual separado. Revise aliados, cartas e missões políticas.',
          legenda: 'Esquema de apoio. Antes da Ilha das Névoas.',
        },
        onde: 'Missão The Isle of Mists no diário',
        antes: 'Pare no aviso da Ilha das Névoas. Ao confirmar a entrada, o jogo encerra missões secundárias pendentes.',
        como: [
          'Ative The Isle of Mists apenas para localizar a viagem. Pare antes de confirmar o aviso de entrada.',
          'Crie um save manual em um espaço novo. Guarde-o até conferir recrutamento e trama política.',
          'Abra o Diário e revise as pendências dos próximos passos antes de confirmar a viagem.',
        ].join('\n'),
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Confirme Keira, Triss, Roche, Ves e Zoltan',
        onde: 'Irmãos de Armas: Novigrad e missões anteriores',
        como: [
          'Confira se Keira aceitou ir a Kaer Morhen e se o baile e a evacuação de Triss aparecem em Concluídas.',
          'Em An Eye for an Eye, mantenha Ves viva. Depois, ative Irmãos de Armas: Novigrad e siga o marcador até Roche para pedir ajuda.',
          'Vá ao marcador de Zoltan e convide-o. Marque cada aliado confirmado no checklist.',
        ].join('\n'),
        conquista: 'full-crew',
      },
      {
        titulo: 'Peça ajuda a Ermion e Hjalmar',
        onde: 'Irmãos de Armas: Skellige',
        como: [
          'Ative Irmãos de Armas: Skellige. Fale com Ermion no marcador da missão e peça ajuda para defender Kaer Morhen.',
          'Em Kaer Trolde, fale com quem foi coroado e trate do apoio de Hjalmar.',
          'Se a conversa ainda não estiver disponível, conclua King’s Gambit e a coroação antes da viagem.',
        ].join('\n'),
      },
      {
        titulo: 'Revise as cartas e a trama política',
        onde: 'Missões secundárias e coleção de Gwent',
        como: [
          'No baralho, verifique Dandelion, Milva e Vampire: Bruxa, do baile. Confira também Isengrim Faoiltiarna, John Natalis e Fringilla Vigo, da recompensa de Zoltan.',
          'No Diário, confira Redania’s Most Wanted, An Eye for an Eye e A Deadly Plot em Concluídas.',
          'Resolva as pendências antes de confirmar a viagem. Para um evento de cartas encerrado, preserve o save anterior.',
        ].join('\n'),
        checklist: 'rota-regicida',
      },
    ],
    consulta: { rotulo: 'Ver onde encontrar e convidar cada aliado', autor: 'PowerPyx · em inglês', url: 'https://www.powerpyx.com/guide/the-witcher-3-wild-hunt-full-crew-trophy-achievement-guide.html' },
  },
  'final-campanha': {
    objetivo: 'Termine o recrutamento, desbloqueie Reason of State e conclua a campanha em Marcha da Morte.',
    percurso: ['Ilha das Névoas', 'Kaer Morhen', 'Dijkstra em Novigrad', 'Créditos'],
    passos: [
      {
        titulo: 'Volte para Kaer Morhen com os aliados',
        onde: 'Sequência principal depois da Ilha das Névoas',
        como: [
          'Siga a história depois da Ilha das Névoas até reencontrar os aliados em Kaer Morhen.',
          'Antes da batalha, confira Rapaziada na lista da plataforma. Se estiver pendente, compare com a lista de aliados.',
          'Para corrigir um convite deixado para trás, carregue o save de antes da entrada na ilha.',
        ].join('\n'),
        conquista: 'full-crew',
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Fale com Dijkstra sem partir para a briga',
        imagem: {
          arquivo: 'final-campanha-esquema.svg',
          descricao: 'Blindingly Obvious — salve antes do fim. Compartilhe informações sobre Emhyr. Diário. Motivo de Estado.',
          legenda: 'Esquema de apoio. Conversa com Dijkstra.',
        },
        onde: 'Blindingly Obvious, uma das missões das preparações finais',
        antes: 'Salve antes do diálogo final com Dijkstra. Usar a força nessa conversa fecha o acesso à missão seguinte.',
        como: [
          'Em Blindingly Obvious, acompanhe a busca por Philippa até o encontro com Dijkstra, ex-espião de Novigrad. Salve antes de concluir a missão.',
          'No diálogo, compartilhe informações sobre Emhyr, em vez de afastar Dijkstra à força.',
          'Abra Reason of State no Diário e conclua a missão antes do fim da campanha. Confira Regicida na sua plataforma.',
        ].join('\n'),
        conquista: 'assassin-of-kings',
        checklist: 'rota-regicida',
      },
      {
        titulo: 'Deixe a dificuldade quieta até os créditos',
        onde: 'Último trecho da história base',
        como: [
          'Avance as missões principais mantendo Marcha da Morte! até o fim da história.',
          'Durante ou após os créditos, confira Passou no Teste, Superou o Desafio e Seguiu o Caminho na sua plataforma.',
          'Salve em outro espaço depois da confirmação. A partir daí você pode ajustar a dificuldade para a limpeza e as expansões.',
        ].join('\n'),
        conquista: 'walked-the-path',
      },
    ],
    consulta: { rotulo: 'Ver as preparações finais e localizar a missão política', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/quest-walkthrough-act-iii/main-quest-final-preparations/tying-up-loose-ends/' },
  },
  'limpeza-base': {
    objetivo: 'Use os checklists para terminar o que sobrou do jogo base antes de partir para as expansões.',
    percurso: ['Coleção de Gwent', 'Contratos e provas', 'Equipamento e combate'],
    passos: [
      {
        titulo: 'Descubra onde ainda faltam cartas',
        imagem: {
          arquivo: 'limpeza-base-esquema.svg',
          descricao: 'Inventário — leia o livro de Gwent. Anote as regiões com pendências. Checklist. Gwent — confira por facção.',
          legenda: 'Esquema de apoio. Conferência da coleção.',
        },
        onde: 'Inventário → livros → A Miraculous Guide to Gwent',
        como: [
          'Abra Inventário, procure A Miraculous Guide to Gwent entre os livros e anote as regiões com pendências.',
          'No app, abra Checklist e depois Gwent. Compare os grupos por facção com o Baralho de Gwent e use a lista de regiões para achar vendedores e adversários.',
          'Se o livro indicar cartas de jogadores sem renome, enfrente taverneiros, mercadores e artesãos que ainda não venceu. Para eventos encerrados sem alternativa, volte a um save anterior.',
        ].join('\n'),
        conquista: 'card-collector',
        checklist: 'gwent-regioes',
      },
      {
        titulo: 'Feche contratos, corridas e lutas',
        onde: 'Diário e quadros de avisos de Velen, Novigrad e Skellige',
        como: [
          'Compare as missões concluídas no Diário com cada checklist.',
          'Acompanhe uma pendência por vez. Se a missão não estiver no Diário, volte aos quadros de avisos das cidades.',
          'Confira o resultado de cada disputa. Depois de um contrato, volte ao contratante se o Diário ainda pedir a entrega.',
        ].join('\n'),
        conquista: 'geralt-the-professional',
        checklist: 'contratos-base',
      },
      {
        titulo: 'Complete um conjunto de bruxo',
        onde: 'Missões de caça ao tesouro e artesãos',
        como: [
          'Ative a caça aos diagramas de uma escola, como a do Grifo. Siga os marcadores e saqueie os diagramas nos recipientes indicados.',
          'Procure um armeiro para fabricar as quatro peças de armadura e um ferreiro para fazer as duas espadas. Confira materiais e nível do artesão se a receita estiver bloqueada.',
          'Equipe as quatro peças e as duas espadas da mesma escola ao mesmo tempo e confirme o desbloqueio.',
        ].join('\n'),
        conquista: 'armed-and-dangerous',
      },
      {
        titulo: 'Separe alvos para os desafios cumulativos',
        onde: 'Acampamentos, ninhos e encontros ainda ativos',
        como: [
          'Escolha um desafio na lista do jogo base. Faça um save antes de limpar um acampamento que pode servir de alvo.',
          'Para Atirador de elite, enfraqueça um inimigo humanoide e mire manualmente com a besta na cabeça para finalizar.',
          'Para o desafio de descobertas, aproxime-se de placas de viagem rápida ainda desconhecidas até registrar 100 placas distintas.',
        ].join('\n'),
        conquista: 'master-marksman',
      },
    ],
    consulta: { rotulo: 'Ver as demonstrações de combate e a lista de objetivos', autor: 'PowerPyx · em inglês', url: powerPyx },
  },
};
export const capitulosDasExpansoes: Record<string, CapituloDoWitcher> = {
  'hos-inicio': {
    objetivo: 'Entre em Hearts of Stone e conclua as oportunidades únicas do casamento e do leilão.',
    percurso: ['Aviso dos Sete Gatos', 'Esgotos de Oxenfurt', 'Casamento de Shani', 'Casa de leilão'],
    passos: [
      {
        titulo: 'Aceite o contrato que inicia a expansão',
        captura: 'sapo',
        onde: 'Quadro de avisos próximo à Estalagem dos Sete Gatos',
        como: [
          'Procure o aviso de Evil’s Soft First Touches perto da Estalagem dos Sete Gatos e acompanhe a missão da expansão.',
          'Siga a investigação pelos marcadores do Diário até os esgotos de Oxenfurt. Salve antes do chefe.',
          'Mantenha distância durante os saltos, esquive quando o chefe atacar e aproxime-se nas aberturas. Confira o objetivo depois da vitória.',
        ].join('\n'),
        conquista: 'im-not-kissing-that',
      },
      {
        titulo: 'Resolva todas as atividades do casamento',
        captura: 'shani',
        imagem: {
          arquivo: 'hos-inicio-esquema.svg',
          descricao: 'Entrada — faça um save. Pátio, celeiro e piso de cima — confira as atividades. Fale com Gaunter depois das dez atividades.',
          legenda: 'Esquema de apoio. Casamento de Hearts of Stone.',
        },
        onde: 'Festa bem morta (Dead Man’s Party), festa para a qual Shani leva Geralt',
        antes: 'Salve antes de entrar no casamento. Deixe a conversa com Gaunter O’Dimm para depois das dez atividades.',
        como: [
          'Encontre Shani para Dead Man’s Party e salve antes de entrar na festa. Quando puder circular, abra o checklist Casamento.',
          'Comece pelos marcadores opcionais. Procure atividades ao redor do celeiro, suba pela escada e confira também os porcos, o sapato e o engolidor de fogo. Na mesa de Gwent, participar já conta.',
          'Compare as dez atividades com a lista antes de falar com Gaunter O’Dimm para encerrar a festa.',
        ].join('\n'),
        conferir: 'Confira as dez interações antes de confirmar a saída da sequência.',
        conquista: 'let-the-good-times-roll',
        checklist: 'hos-casamento-lista',
      },
      {
        titulo: 'Compre os três lotes dos Borsodi',
        onde: 'Abre-te Sésamo! (Open Sesame!), casa de leilão em Oxenfurt',
        antes: 'Salve antes do leilão. Leve pelo menos 1.000 coroas para ter margem.',
        como: [
          'Durante Open Sesame!, vá à casa de leilão em Oxenfurt. Tenha pelo menos 1.000 coroas e salve antes do evento.',
          'Quando o leiloeiro mostrar um item, escolha dar um lance. Continue a cobrir as ofertas pela estatueta, pela pintura e pelos óculos.',
          'Confira se recebeu os três itens e a conquista ou troféu de comprar todos os lotes.',
        ].join('\n'),
        conferir: 'O objetivo desbloqueia ao comprar o terceiro item, antes de continuar com o plano da missão.',
        conquista: 'shopaholic',
        checklist: 'hos-leilao-lista',
      },
    ],
    consulta: { rotulo: 'Ver a localização das dez atividades da festa', autor: 'Dayngls’ Guides · em inglês', url: 'https://daynglsgameguides.com/2026/05/27/the-witcher-3-hearts-of-stone-trophy-guide-roadmap-ps5/amp/' },
  },
  'hos-final': {
    objetivo: 'Restaure oito memórias, ative os seis inimigos do combate especial e complete o restante da expansão.',
    percurso: ['Jardim da propriedade', 'Memórias da casa', 'Seis pesadelos', 'Moinho dos ofieris'],
    passos: [
      {
        titulo: 'Restaure a memória opcional antes de entrar na casa',
        imagem: {
          arquivo: 'hos-final-esquema.svg',
          descricao: 'Entrada — faça um save. Jardim — restaure a cena do pavilhão. Propriedade — complete as oito cenas.',
          legenda: 'Esquema de apoio. Ordem do Mundo Pintado.',
        },
        onde: 'Cenas de um casamento (Scenes From a Marriage), propriedade de Iris e Olgierd',
        antes: 'Salve antes de entrar no Mundo Pintado. Comece pelo jardim, onde fica a cena que é mais fácil de passar direto.',
        como: [
          'Salve antes de entrar no Mundo Pintado em Scenes From a Marriage. Na propriedade pintada, vá primeiro ao pavilhão do jardim.',
          'Use os sentidos de bruxo para achar os objetos da cena. Pegue cada objeto e interaja com quem ou com o que estiver faltando na imagem.',
          'Depois de resolver o jardim, percorra a casa. Conte oito cenas restauradas com o checklist antes de seguir para a luta.',
        ].join('\n'),
        conferir: 'Conte as oito cenas restauradas e confira Curador de pesadelos assim que resolver a última.',
        conquista: 'curator-of-nightmares',
        checklist: 'hos-memorias-lista',
      },
      {
        titulo: 'Provoque os seis pesadelos',
        onde: 'Confronto no fim do Mundo Pintado',
        antes: 'Crie outro save antes da luta. Se um dos seis cair cedo, recarregue e comece de novo.',
        como: [
          'Faça outro save antes do confronto no Mundo Pintado. Quando a luta começar, dê um golpe leve em um inimigo parado e recue.',
          'Circule pela sala e repita nos outros cinco. Use esquivas para ganhar espaço.',
          'Só derrote os inimigos depois de ver os seis ativos ao mesmo tempo. Se algum cair cedo, recarregue.',
        ].join('\n'),
        conquista: 'when-its-many-against-one',
        checklist: 'hos-memorias-lista',
      },
      {
        titulo: 'Termine o arco de Olgierd e obtenha o equipamento ofieri',
        onde: 'Diário da expansão e mercador no Moinho Superior (Upper Mill)',
        como: [
          'Conclua a história de Hearts of Stone e confira Pacta sunt servanda depois do desfecho.',
          'No Moinho Superior, fale com o mercador ofieri e aceite a busca pelos diagramas. Siga os marcadores e leve os achados a ele para traduzir.',
          'Corra contra o mercador para pegar a sela. Fabrique as quatro peças de armadura e use o checklist para conferir espada, alforjes e antolhos.',
        ].join('\n'),
        checklist: 'hos-ofier-lista',
      },
      {
        titulo: 'Termine as atividades abertas de Hearts of Stone',
        onde: 'Área expandida a nordeste do continente e ficha da expansão no guia',
        como: [
          'Procure os oito acampamentos dos cavaleiros caídos no nordeste. Depois de cada combate, saqueie o baú antes de sair.',
          'Confira na lista da expansão os desafios de deslizar, usar poções e devolver flechas. Faça um por vez e valide na plataforma.',
          'Para Mandou ver, use espiões para ter mais cartas e combine unidades e multiplicadores na mesma fila. Vença uma rodada com pelo menos 187 de força.',
        ].join('\n'),
        conquista: 'killed-it',
      },
    ],
    consulta: { rotulo: 'Ver o percurso das oito memórias e os objetos de cada sala', autor: 'Neoseeker · em inglês', url: 'https://www.neoseeker.com/the-witcher-3-hearts-of-stone/Scenes_From_a_Marriage' },
  },
  'baw-inicio': {
    objetivo: 'Entre em Toussaint com a besta pronta, vença o torneio e abra as duas investigações dos vinhedos.',
    percurso: ['Aviso em Velen', 'Golyat', 'Arena e torneio', 'Ponte de Plegmund'],
    passos: [
      {
        titulo: 'Prepare a besta antes de viajar',
        onde: 'Quadro de avisos em Velen, missão Envoys, Wineboys',
        antes: 'Faça um save antes de aceitar a viagem a Toussaint. O primeiro combate acontece logo na chegada.',
        como: [
          'Pegue o aviso de Envoys, Wineboys em Velen e acompanhe a missão.',
          'Equipe a besta no inventário e confira o comando de mira manual nas opções de controle.',
          'Salve antes de aceitar viajar com os cavaleiros. Golyat ataca assim que você chega ao ducado.',
        ].join('\n'),
      },
      {
        titulo: 'Acerte a abertura do elmo de Golyat',
        imagem: {
          arquivo: 'baw-inicio-esquema.svg',
          descricao: 'Antes de viajar — equipe a besta e salve. Gigante de frente — mire no olho pelo elmo. Confira o desbloqueio antes de avançar.',
          legenda: 'Esquema de apoio. Mira para Davi e Golyat.',
        },
        onde: 'Primeiro combate no ducado contra o gigante',
        antes: 'Se Golyat cair por outro golpe, recarregue imediatamente.',
        como: [
          'Afaste-se do gigante e use a mira manual da besta.',
          'Espere Golyat virar de frente. Mire na abertura do elmo à altura do olho e dispare. Um acerto no ponto certo o derruba.',
          'Confira Davi e Golyat. Se outro golpe derrotou o gigante, recarregue o save.',
        ].join('\n'),
        conferir: 'Confirme Davi e Golyat antes de avançar.',
        conquista: 'david-and-golyat',
      },
      {
        titulo: 'Poupe o monstro da arena',
        onde: 'The Beast of Toussaint, luta contra o Shaelmaar',
        como: [
          'Em The Beast of Toussaint, enfrente o Shaelmaar, a criatura encouraçada da arena. Esquive e ataque quando a parte desprotegida estiver exposta.',
          'Após a luta, escolha poupar a criatura quando perguntarem o que fazer.',
          'Marque a escolha como exemplo de compaixão no checklist de Aerondight.',
        ].join('\n'),
        checklist: 'baw-virtudes',
      },
      {
        titulo: 'Procure Guillaume e vença todas as provas',
        onde: 'Tenda dos médicos no terreno do torneio, após a luta da arena',
        antes: 'Conclua The Warble of a Smitten Knight antes de avançar Capture the Castle. Salve antes de se inscrever.',
        como: [
          'Depois da arena, procure Guillaume na tenda dos médicos. Aceite The Warble of a Smitten Knight antes de Capture the Castle.',
          'Salve antes de falar com o escrivão. Vença o tiro, a corrida e os combates. Na corrida, atravesse os portões e acerte os alvos para ganhar tempo.',
          'Se a missão oferecer a chance de sair por causa de Vivienne, escolha continuar competindo. Vença a final e confira o desbloqueio.',
        ].join('\n'),
        conquista: 'a-knight-to-remember',
      },
      {
        titulo: 'Investigue os dois vinhedos antes de reportar',
        onde: 'Ponte de Plegmund, início de Wine Wars: Belgaard',
        antes: 'Evite entregar Coronata ou Vermentino separadamente. Primeiro encontre e leia as duas pistas de sabotagem.',
        como: [
          'Na Ponte de Plegmund, aceite ajudar Liam e Matilda. Ative Coronata e Vermentino alternadamente no Diário.',
          'Nos pontos de tesouro guardado, derrote os monstros e investigue os corpos para achar as correspondências. Leia as duas no inventário.',
          'Antes de reportar qualquer resultado, confira se The Deus in the Machina apareceu no Diário.',
        ].join('\n'),
        conquista: 'the-grapes-of-wrath-stomped',
        checklist: 'baw-vinhedos',
      },
    ],
    consulta: { rotulo: 'Ver imagens da mira para Golyat e das provas em Toussaint', autor: 'PowerPyx · em inglês', url: toussaint },
  },
  'baw-finais': {
    objetivo: 'Consiga os dois objetivos de desfecho fazendo uma cópia manual antes da escolha decisiva.',
    percurso: ['Save antes da noite', 'Rota de Syanna', 'Save antes da fita', 'Duas tentativas'],
    passos: [
      {
        titulo: 'Crie um save antes de A Noite das Longas Presas',
        onde: 'Pausa antes da missão principal em Beauclair',
        antes: 'Use um espaço novo e conserve o arquivo até ter os dois desbloqueios.',
        como: [
          'Crie um save manual separado em Beauclair antes de começar A Noite das Longas Presas.',
          'Quando surgir a escolha de como responder à crise, fale com Damien e escolha procurar Syanna.',
          'Siga o Diário até entrar em Beyond Hill and Dale, a missão do mundo dos contos.',
        ].join('\n'),
      },
      {
        titulo: 'Crie outro save antes de falar com a menina dos fósforos',
        captura: 'contos',
        imagem: {
          arquivo: 'baw-finais-esquema.svg',
          descricao: 'Save antes de falar com a menina. Com a fita. O último grande herói. Recarregue: sem a fita. Freguês do xadrez.',
          legenda: 'Esquema de apoio. Dois finais de Blood and Wine.',
        },
        onde: 'Beyond Hill and Dale, no mundo dos contos',
        como: [
          'No mundo dos contos, avance até a aldeia onde fica a menina dos fósforos. Procure-a antes de plantar os feijões.',
          'Pause antes de falar com ela. Selecione outro espaço manual e confira o horário e o local do arquivo.',
          'Use esse segundo arquivo para repetir a escolha da fita depois do primeiro desfecho.',
        ].join('\n'),
      },
      {
        titulo: 'Pegue a fita e conclua a primeira tentativa',
        onde: 'Conversa com a menina dos fósforos',
        como: [
          'Fale com a menina e ganhe a fita em Gwent ou pague 500 coroas por ela.',
          'Com a fita em mãos, siga as missões principais até encerrar a ramificação de Syanna.',
          'Confira O último grande herói. Se preferir continuar a partir desse resultado, salve em um terceiro espaço.',
        ].join('\n'),
        conquista: 'last-action-hero',
      },
      {
        titulo: 'Recarregue e termine sem a fita',
        onde: 'Menu Carregar jogo → save antes da conversa',
        como: [
          'Abra Carregar jogo e selecione o segundo save manual, anterior à conversa com a menina.',
          'Passe pela aldeia sem comprar ou ganhar a fita. Siga o Diário até o final da ramificação.',
          'Confira Freguês do xadrez. Para continuar a jogar, escolha o save do desfecho que preferir.',
        ].join('\n'),
        conquista: 'kling-of-the-clink',
      },
    ],
    consulta: { rotulo: 'Consultar os dois desfechos com detalhes de enredo', autor: 'PowerPyx · em inglês · contém spoilers', url: toussaint },
  },
  'baw-limpeza': {
    objetivo: 'Complete os objetivos de exploração e desenvolvimento de Toussaint e confira o total da sua plataforma.',
    percurso: ['Lago e eremita', 'Vinhedos', 'Corvo Bianco', 'Beauclair e cartas'],
    passos: [
      {
        titulo: 'Mostre as cinco virtudes e receba Aerondight',
        imagem: {
          arquivo: 'baw-limpeza-esquema.svg',
          descricao: 'Lac Célavy — fale com o eremita. Checklist — confira as cinco virtudes. Volte ao lago e vença o duelo.',
          legenda: 'Esquema de apoio. Como receber Aerondight.',
        },
        onde: 'There Can Be Only One, eremita no lago de Lac Célavy',
        como: [
          'Ative There Can Be Only One pelo quadro de avisos ou procure o eremita no lago Lac Célavy. Fale com ele.',
          'Abra o checklist Cinco virtudes e confira as opções de compaixão, generosidade, honra, sabedoria e valentia. Faça as que ainda faltarem.',
          'Volte ao lago após cumprir os requisitos e vença o duelo para receber Aerondight.',
        ].join('\n'),
        conquista: 'embodiment-of-the-five-virtues',
        checklist: 'baw-virtudes',
      },
      {
        titulo: 'Receba o vinho batizado em sua homenagem',
        onde: 'Wine Wars, depois de abrir The Deus in the Machina',
        como: [
          'Em The Deus in the Machina, siga as pistas de Coronata e Vermentino até esclarecer a sabotagem.',
          'Volte aos produtores e conclua as pendências de Belgaard para os dois em conjunto. Faça a entrega indicada pelo Diário.',
          'Deixe passar três dias no jogo, retorne para a conversa sobre o vinho e confira o desbloqueio.',
        ].join('\n'),
        conquista: 'the-grapes-of-wrath-stomped',
        checklist: 'baw-vinhedos',
      },
      {
        titulo: 'Reforme Corvo Bianco',
        onde: 'A propriedade de Geralt e o mordomo Barnabás-Basílio',
        como: [
          'Em Corvo Bianco, fale com Barnabás-Basílio, o mordomo. Pergunte pelas reformas e pague pela obra principal.',
          'Quando o prazo terminar, volte e contrate as melhorias que forem liberadas. Anote cada serviço que já pagou.',
          'Aguarde o prazo das últimas obras. Volte à propriedade e confira o desbloqueio.',
        ].join('\n'),
        conquista: 'playing-house',
        checklist: 'baw-corvo-bianco',
      },
      {
        titulo: 'Consiga os diagramas de grão-mestre e desenvolva uma mutação',
        onde: 'Oficina de Lafargue em Beauclair e missão Turn and Face the Strange',
        como: [
          'Visite Lafargue em Beauclair e aceite as caçadas aos diagramas. Ative uma por vez no Diário e confira os achados no inventário.',
          'Fabrique as seis peças de uma escola para equipá-las juntas. Confira as duas espadas e as quatro peças de armadura.',
          'Leia a carta que abre Turn and Face the Strange. Termine a missão, abra o menu de personagem e gaste pontos e mutagênicos para desenvolver a primeira mutação.',
        ].join('\n'),
        checklist: 'baw-diagramas',
      },
      {
        titulo: 'Complete o baralho Skellige e o último desafio de besta',
        onde: 'Oponentes de Toussaint e combates disponíveis',
        como: [
          'Ative Gwent: Never Fear, Skellige’s Here e vença os oponentes indicados em Toussaint. Compare as cartas com o grupo Skellige do checklist.',
          'Para Hasta la Vista™, equipe a bomba Vento do Norte e a besta. Enfraqueça um inimigo e salve se possível.',
          'Congele o alvo com a bomba e dê o golpe final com a besta antes de o gelo acabar.',
        ].join('\n'),
        conquista: 'i-have-a-gwent-problem',
      },
    ],
    consulta: { rotulo: 'Ver a cadeia dos vinhedos e a posição das pistas', autor: 'Gamepressure · em inglês', url: 'https://www.gamepressure.com/thewitcher3bloodandwine/wine-wars/z18a7a' },
  },
};
