import type { capturasDosPassos } from './imagens-do-witcher';

export type EsquemaDoCapitulo = { arquivo: string; descricao: string; legenda: string };

type PassoDoCapitulo = {
  titulo: string;
  onde: string;
  como: string;
  conferir?: string;
  antes?: string;
  conquista?: string;
  checklist?: string;
  imagem?: EsquemaDoCapitulo;
  captura?: keyof typeof capturasDosPassos;
  video?: { video: string; inicio: number; fim?: number; titulo: string; canal: string; resumo?: string };
};

type CapituloDoWitcher = {
  objetivo: string;
  mapa?: string;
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
    mapa: 'Abra os locais deste capítulo para encontrar a taverna de Elsa e Aldert, Bram, o quadro do Demônio do Poço e as seis pedras de Poder. Comece pelas compras e pela partida, antes da conversa com Vesemir que encerra a visita. Os pontos são da região de Pomar Branco; o nobre de Vizíma fica no pátio descrito no último passo e ainda não tem posição neste mapa.',
    objetivo: 'Saia da primeira região com a carta do estudioso, as compras da taverna e a preparação de combate feitas.',
    percurso: ['Chegada à taverna', 'Elsa no balcão', 'Aldert em uma mesa', 'Nobre no pátio de Vizíma'],
    passos: [
      {
        titulo: 'Encontre a taverna e faça um save manual',
        onde: 'Missão Lilás e Groselha, primeira parada com Vesemir',
        antes: 'Faça as compras, vença Aldert e confira Zoltan antes de falar com Vesemir na taverna depois de matar o grifo. Essa conversa inicia O Incidente em Pomar Branco. Quando a história avançar, Elsa e Aldert saem da taverna.',
        como: [
          'No Diário, acompanhe Lilás e Groselha. Depois do encontro com o grifo na estrada, siga Vesemir até a taverna da aldeia, perto da placa de viagem rápida da Ponte da Canção do Desalento.',
          'Quando terminar a conversa inicial e voltar a controlar Geralt, pause e escolha Salvar jogo. Se a opção estiver bloqueada, espere a conversa ou o combate acabar.',
          'Escolha um espaço manual novo. Guarde esse arquivo até confirmar as compras e a carta de Zoltan.',
        ].join('\n'),
      },
      {
        titulo: 'Compre as cinco cartas de Elsa',
        captura: 'elsa',
        onde: 'Elsa, atrás do balcão da taverna',
        imagem: imagemDaTaverna,
        como: [
          'Dentro da taverna, vá ao balcão e fale com Elsa. Escolha a opção de ver o que ela tem à venda e destaque cada carta na loja para ler seu nome.',
          'Compre Isca, Catapulta, Comando dos Listras Azuis, Caçador de Dragões Saqueadores de Crinfrid e a carta de líder Foltest — Comandante do Norte.',
          'Se faltarem coroas, volte antes de entregar a caçada ao grifo. Se Elsa já tiver saído, procure Bram, o mercador que você salvou do grifo, na entrada da aldeia perto da ponte. Confira o estoque dele antes de viajar para outra região.',
        ].join('\n'),
        conferir: 'Revise as cinco compras antes de sair da região. Zoltan vem da partida contra Aldert.',
        checklist: 'gwent-regioes',
      },
      {
        titulo: 'Vença Aldert Geert na partida de Gwent',
        captura: 'aldert',
        onde: 'Aldert é o estudioso sentado a uma mesa no salão da taverna',
        imagem: imagemDaTaverna,
        antes: 'Faça outro save manual antes de falar com Aldert, especialmente se já fez as compras. Se perder, fale com ele de novo enquanto ainda estiver na taverna ou carregue esse save.',
        como: [
          'Procure as mesas do salão. Fale com Aldert Geert, o estudioso de Oxenfurt, e aceite aprender ou jogar Gwent quando a opção aparecer.',
          'Use o baralho inicial de Reinos do Norte. Em cada turno, jogue uma carta ou passe. Quando os dois passarem, vence a rodada quem tiver mais pontos na mesa. Você precisa vencer duas rodadas.',
          'Se Aldert passar primeiro e você estiver atrás por pouco, jogue só o suficiente para ultrapassar a pontuação dele e passe. Como a mão precisa durar até o fim da partida, guarde algumas cartas fortes para a próxima rodada.',
        ].join('\n'),
        conferir: 'Ao vencer a partida, procure Zoltan Chivay na recompensa. Confirme no baralho no próximo passo.',
        video: { video: 'JH1s3UYiDbU', inicio: 0, titulo: 'Como jogar uma partida contra Aldert', canal: 'Echolallies',
          resumo: 'Interface em inglês. O vídeo demonstra as rodadas contra o estudioso com cartas disponíveis em Pomar Branco.' },
      },
      {
        titulo: 'Confirme que Zoltan Chivay entrou na coleção',
        captura: 'cartaDeZoltan',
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
      {
        titulo: 'Aprenda a usar os Locais de Poder',
        onde: 'Pedras altas marcadas entre os pontos de interesse de Pomar Branco',
        como: [
          'Abra Ver locais deste passo no mapa. Localize as pedras de Aard, Axii, Igni e Yrden e escolha uma das duas de Quen para planejar o percurso. Pomar Branco tem seis pedras porque Quen se repete.',
          'Descubra as placas de viagem próximas e reconheça os acessos antes da tentativa. Elimine os inimigos que atrapalharem o caminho, mantendo Marcha da Morte! nas opções.',
          'No jogo, aproxime-se de uma pedra e segure o botão de interação até Geralt absorver o poder. Repita nas pedras dos outros sinais antes que o primeiro bônus expire.',
          'Confira os cinco bônus ativos ao mesmo tempo e o desbloqueio de Poder para dar e vender. Se um bônus expirar, absorva aquele sinal novamente e complete o que faltar.',
        ].join('\n'),
        conferir: 'As marcações dos locais ajudam a lembrar quais pedras você visitou. A conquista depende dos cinco bônus simultâneos no jogo.',
        conquista: 'power-overwhelming',
      },
      { titulo: 'Resolva o contrato do poço e a caçada ao grifo', captura: 'grifo', onde: 'Quadro de avisos da vila e marcadores da missão principal', como: 'Leia o aviso do Demônio do Poço e siga a investigação com os sentidos de bruxo. Para o grifo, siga o diário até falar com a herbalista e encontre o caçador que mostra a área de ataque. Conclua a caçada antes de voltar à taverna. Se usar sinais ou óleo no poço, faça O que é justo, é justo mais tarde com outros contratos.', conquista: 'even-odds' },
      {
        titulo: 'Desafie o nobre em Vizíma',
        onde: 'Pátio do Castelo Real de Vizíma, depois da audiência com Emhyr',
        como: [
          'Depois da audiência, quando o jogo deixar você circular pelo castelo, procure o nobre nilfgaardiano sentado num banco no pátio.',
          'Fale com ele e escolha jogar Gwent. Se o seu baralho ainda estiver fraco, volte pelo ponto de viagem do castelo depois de reforçá-lo.',
          'Ao vencer, abra Baralho de Gwent, selecione Reinos do Norte e confira Foltest — Mestre do Cerco entre os líderes.',
        ].join('\n'),
        conferir: 'A carta dá força dobrada às suas unidades de cerco quando você usa a habilidade do líder.',
        checklist: 'gwent-risco',
      },
    ],
    consulta: { rotulo: 'Ver Aldert, Elsa e Bram no guia ilustrado', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-of-white-orchard' },
  },
  velen: {
    mapa: 'Use Velen e Novigrad para localizar o Poleiro do Corvo, Keira, o comerciante preso de Arginas e os inícios dos contratos. Leia o cartão do ponto para saber quem procurar e as condições de acesso. Depois, ative a missão no Diário do jogo para seguir os objetivos intermediários. Faça as partidas de Gwent enquanto os personagens estiverem disponíveis.',
    objetivo: 'Avance a busca por Ciri, convença Keira a ajudar e aproveite Velen para contratos, cartas e corridas.',
    percurso: ['Poleiro do Corvo', 'Keira Metz', 'Arginas', 'Contratos e corridas'],
    passos: [
      {
        titulo: 'Encontre o Barão Sanguinário',
        captura: 'barao',
        onde: 'Fortaleza do Poleiro do Corvo',
        como: [
          'No Diário, ative Barão Sanguinário e siga o marcador até a fortaleza do Poleiro do Corvo. Atravesse o pátio em direção à residência indicada.',
          'Fale com o Barão, que governa a fortaleza. Acompanhe Assuntos de família para procurar a esposa e a filha dele.',
          'Enquanto ele estiver disponível, desafie-o em Gwent. Depois de vencer, procure Sigismund Dijkstra entre as cartas dos Reinos do Norte. Se o Barão já partiu, confira os aposentos dele e o diário da missão de Gwent.',
          'Em Gwent: Jogadores de Velen, siga o Diário para os adversários seguintes: o barqueiro de Oreton, Haddy em Centrobosque e o sábio de Benek. Confira cada recompensa no baralho.',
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
        onde: 'Cadeia da feiticeira encontrada em Caçando uma bruxa',
        antes: 'Salve antes de conversar com Keira na torre em Pelo avanço da aprendizagem. A decisão final pode impedir que ela ajude mais tarde.',
        como: [
          'Siga Caçando uma bruxa até encontrar Keira, a feiticeira que mora em Velen. Avance a história até receber Um convite de Keira Metz.',
          'Termine Uma torre repleta de ratazanas e Um favor para uma amiga. Em Pelo avanço da aprendizagem, salve do lado de fora da torre antes de falar com ela.',
          'Pergunte sobre as anotações e alerte Keira sobre o risco de procurar Radovid. Sugira que vá a Kaer Morhen e confirme que aceitou.',
        ].join('\n'),
        conferir: 'Keira deve aceitar ir à fortaleza. O romance é opcional.',
        conquista: 'friends-with-benefits',
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Libere o comerciante de Arginas',
        onde: 'Evento de Pessoa em Perigo numa ilha a leste da aldeia',
        como: [
          'Procure o ponto de Pessoa em Perigo na ilha a leste de Arginas, chamada Claywich em fontes em inglês. Encontre a jaula e derrote os bandidos.',
          'Saqueie os corpos até achar a chave. Abra a jaula e fale com o prisioneiro.',
          'Volte a Arginas para comprar as cartas quando o vendedor chegar. Se ele ainda estiver a caminho, espere em uma área segura e volte.',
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
          'Em Contrato: O Mistério dos Assassinatos de Entrepontos, continue investigando depois do primeiro combate até achar Sarasti. Termine a entrega descrita no Diário.',
        ].join('\n'),
        conquista: 'even-odds',
        checklist: 'contratos-base',
      },
      {
        titulo: 'Faça as corridas e lutas locais',
        onde: 'Quadro no Poleiro do Corvo e cadeia Punhos da Fúria: Velen',
        como: [
          'Procure o organizador das corridas no Poleiro do Corvo. Na prova, passe pelos portões em ordem e alivie o galope nas curvas para recuperar vigor.',
          'Em Punhos da Fúria: Velen, ative a missão e siga os marcadores dos lutadores. Salve antes de aceitar o desafio.',
          'Mantenha distância, espere a guarda abrir e responda com golpes curtos. Marque a vitória no checklist.',
        ].join('\n'),
        checklist: 'lutas-base',
      },
    ],
    consulta: { rotulo: 'Ver no índice as missões do Barão e a sequência de Keira', autor: 'Prima Games · em inglês', url: atlas },
  },
  novigrad: {
    mapa: 'Os locais deste capítulo ficam no terreno de Velen e Novigrad, que também inclui Oxenfurt. Abra o ponto da atividade desejada para encontrar o baile, o Passiflora, os jogadores, as corridas e os contratantes. Leia os avisos dos passos antes de entrar nos eventos ou entregar recompensas. Um início de missão no mapa pode ficar distante do alvo final do contrato.',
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
        onde: 'Uma questão de vida e morte, festa na propriedade dos Vegelbud',
        antes: 'Salve antes de entrar no baile. Faça as três partidas antes de seguir Triss para o objetivo principal da festa.',
        como: [
          'Acompanhe a missão de Triss, a feiticeira que pede ajuda em Novigrad, até a propriedade dos Vegelbud. Salve antes de entrar.',
          'Quando puder circular na festa, encontre o grupo de jogadores de Gwent perto das mesas e fale com quem organiza as partidas.',
          'Vença os três adversários e confira as cartas antes de continuar com Triss. Se uma derrota encerrar o torneio, recarregue o save da entrada.',
        ].join('\n'),
        conferir: 'Tenha Dandelion, Milva e Vampiro: Lâmia na coleção antes de sair.',
        checklist: 'gwent-risco',
      },
      {
        titulo: 'Ajude Triss a evacuar os magos',
        onde: 'Agora ou nunca, após o baile',
        como: [
          'Depois do baile, ative Agora ou nunca e volte a falar com Triss. Aceite ajudar os magos a fugir.',
          'Siga os marcadores da evacuação até o cais e termine a conversa depois da fuga.',
          'Confira se a missão aparece em Concluídas antes da viagem à Ilha da Neblina. A escolha romântica fica a seu critério.',
        ].join('\n'),
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Peça cartas como pagamento a Zoltan',
        onde: 'Um jogo perigoso, conversa com Zoltan em Novigrad',
        antes: 'Salve antes de entregar os itens da missão. Na escolha da recompensa, selecione as cartas.',
        como: [
          'Em Novigrad, procure Zoltan, o anão amigo de Geralt, e acompanhe Um jogo perigoso. Recupere as três cartas seguindo o Diário.',
          'Crie um save antes da conversa de entrega. Quando Zoltan oferecer dinheiro ou cartas, escolha as cartas.',
          'Procure Isengrim Faoiltiarna, John Natalis e Fringilla Vigo na coleção.',
        ].join('\n'),
        conferir: 'Confira Isengrim Faoiltiarna, John Natalis e Fringilla Vigo.',
        checklist: 'gwent-risco',
      },
      {
        titulo: 'Deixe as missões políticas prontas',
        onde: 'Diário → A mais procurada de Redânia, Olho por olho e Um plano letal',
        antes: 'Salve antes do combate em Olho por olho. Corra para ajudar Ves e mantenha-a viva.',
        como: [
          'Conclua A mais procurada de Redânia, Olho por olho e Um plano letal antes da viagem à Ilha da Neblina. Ative uma por vez no Diário para localizar os encontros.',
          'Em Olho por olho, Roche pede ajuda para salvar Ves. Na luta, vá direto até ela e elimine primeiro os inimigos à volta.',
          'Em Um plano letal, liberte Thaler. Quando puder conversar com ele depois do resgate, desafie-o para ganhar Geralt de Rívia.',
        ].join('\n'),
        checklist: 'rota-regicida',
      },
      {
        titulo: 'Entre no Passiflora com o baralho reforçado',
        onde: 'Jogo grande, torneio no bordel Passiflora',
        antes: 'Salve antes de pagar a inscrição de 1.000 coroas. Perder uma partida impede avançar no torneio para obter todos os líderes.',
        como: [
          'Reforce o baralho com as cadeias de taverneiros, jogadores da cidade e velhos amigos. Espiões ajudam a comprar cartas e guardar unidades fortes para a última rodada.',
          'Salve antes da inscrição de Jogo grande no Passiflora. Vença Bernard Tulle, Sasha, Finneas e Tybalt.',
          'Confira cada líder no checklist do torneio. Se a carta de Eredin faltar depois da final na Remastered, confira se instalou o patch 5.02.',
        ].join('\n'),
        conquista: 'gwent-master',
        checklist: 'gwent-torneio-passiflora',
        video: { video: '65_LQY0JNx0', inicio: 0, titulo: 'As partidas do torneio do Passiflora', canal: 'PSNTroféus' },
      },
      {
        titulo: 'Vença as corridas e lutas de Novigrad',
        onde: 'Memorial Vegelbud, Palio e Punhos da Fúria: Novigrad',
        antes: 'Guarde um save antes da última prova de cada sequência.',
        como: [
          'Procure quem organiza as corridas do memorial na propriedade Vegelbud. Vença as três provas e aceite o convite para o Palio.',
          'Salve antes de cada última prova. Passe por todos os portões e use o galope nas retas, enquanto houver vigor.',
          'Depois da última corrida, confira o Diário e marque a prova no checklist. Use as listas de contratos e lutas para o restante da região.',
          'Em Punhos da Fúria: Novigrad, siga os lutadores indicados no Diário. Guarde um save antes da aposta e vença a final quando ela for liberada.',
        ].join('\n'),
        checklist: 'corridas-base',
      },
      {
        titulo: 'Investigue os contratos de Novigrad e Oxenfurt',
        onde: 'Quadros de avisos, contratantes e Diário de contratos',
        antes: 'Salve antes de lutas e decisões de desfecho. Se estiver tentando O que é justo, é justo, siga os cuidados do passo de contratos em Velen.',
        como: [
          'Leia os quadros da Praça do Hierarca, das docas e de Oxenfurt. Selecione um contrato no Diário e procure o contratante indicado.',
          'Use os sentidos de bruxo para examinar as pistas na área da investigação. Consulte o bestiário e prepare os recursos necessários antes do encontro.',
          'Confira no Diário se a investigação e a entrega terminaram. Um quadro lido ou um monstro derrotado sem entregar o contrato não confirma a conclusão.',
        ].join('\n'),
        conferir: 'O contrato aparece concluído no Diário e sua recompensa foi acertada. Marque o item correspondente no checklist; o mapa tem suas marcações próprias.',
        checklist: 'contratos-base',
      },
      {
        titulo: 'Vença as cadeias de Gwent de Novigrad',
        onde: 'Gwent: Jogadores da Cidade Grande, Velhos Amigos e Jogando contra Taverneiros',
        antes: 'Resolva as partidas enquanto os personagens estiverem disponíveis. Priorize Olivier antes de Agora ou nunca e as partidas ligadas a Dijkstra antes de concluir a trama política.',
        como: [
          'Na cadeia da cidade, desafie Vimme Vivaldi e siga as indicações do Diário para Marquesa Serenity, Dijkstra e o comerciante Scoia’tael. A ordem de liberação é indicada pela própria missão.',
          'Em Velhos Amigos, procure Zoltan, Roche, Lambert e Thaler conforme a história liberar os encontros. Para Thaler, conclua primeiro seu resgate na trama política; para Lambert, acompanhe O fio da meada.',
          'Em Jogando contra Taverneiros, comece por Stjepan em Oxenfurt e acompanhe os adversários indicados, incluindo o taverneiro da Encruzilhada e Olivier.',
          'Abra o baralho depois de cada vitória e confira a carta. Marque o adversário no mapa e os itens necessários no checklist de forma independente.',
        ].join('\n'),
        checklist: 'gwent-regioes',
      },
    ],
    consulta: { rotulo: 'Ver os pontos de coleta de cartas em Novigrad', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/the-gwentlefolk-of-the-northern-realms/the-gwentlefolk-or-novigrad' },
  },
  skellige: {
    mapa: 'Abra os locais em Skellige para planejar as travessias entre ilhas. Os links dos passos reúnem tavernas com cartas, jogadores de missão, contratos, provas e ninhos. Use o cartão de cada ponto para conferir o estoque ou o início da atividade e o Diário para acompanhar a missão. Einar e Olaf são explicados no roteiro, mas ainda não têm posições confirmadas neste mapa.',
    objetivo: 'Resolva a sucessão das ilhas para recrutar Hjalmar e conclua as atividades que completam as cadeias do continente.',
    percurso: ['Porto de Novigrad', 'Kaer Trolde', 'Cerys ou Hjalmar', 'Gedyneith e Fayrlund'],
    passos: [
      {
        titulo: 'Viaje às ilhas e encontre Yennefer',
        onde: 'Missão principal Destino: Skellige no porto de Novigrad',
        como: [
          'Ative Destino: Skellige e procure o capitão indicado no porto de Novigrad. Tenha 1.000 coroas para pagar a travessia.',
          'Ao chegar às ilhas, siga o Diário para reencontrar Yennefer, a feiticeira aliada de Geralt.',
          'Continue a investigação até concluir Sem Nome e confira o desbloqueio.',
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
        antes: 'Salve antes da missão A aposta do Rei. Aceite investigar com Cerys ou com Hjalmar quando o jogo oferecer essa escolha.',
        como: [
          'Em Kaer Trolde, complete Possessão para Cerys e O Senhor de Undvik para Hjalmar. Os dois são irmãos e disputam a sucessão.',
          'Volte para A aposta do Rei e salve antes do banquete. Depois da confusão, escolha investigar com um dos irmãos e siga o marcador dele.',
          'Compareça à coroação e confira Realeza. Em Irmãos de guerra, fale com quem governa em Kaer Trolde para obter o apoio de Hjalmar.',
        ].join('\n'),
        conferir: 'Confirme Realeza. Depois volte ao governante quando Irmãos de guerra estiver disponível para pedir Hjalmar como aliado.',
        conquista: 'kingmaker',
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Recolha as cartas das ilhas',
        onde: 'Gwent: à la Skellige e Gedyneith',
        como: [
          'Ative Gwent: à la Skellige e siga os marcadores dos oponentes. Procure os druidas Arminho e Gremist quando aparecerem no Diário.',
          'Abra os locais deste passo para encontrar as cinco tavernas com cartas à venda. No cartão do taverneiro, abra cada cópia do checklist, compre a carta no jogo e confira o baralho antes de marcá-la. Comprar cartas e vencer a partida com o vendedor são ações separadas.',
          'Em Gedyneith, aceite Terapia de choque. Observe Egill e use o ambiente para assustá-lo durante as três rotinas da missão.',
          'Pegue Iorveth como recompensa e confira o checklist de Gwent antes de sair das ilhas.',
        ].join('\n'),
        checklist: 'gwent-regioes',
      },
      {
        titulo: 'Siga Sven no contrato do espírito',
        captura: 'leshen',
        onde: 'No coração da floresta, aldeia de Fayrlund',
        antes: 'Salve antes de escolher entre Sven e Harald. Para Espírito do bosque, siga a investigação de Sven.',
        como: [
          'Vá a Fayrlund em No coração da floresta e use os sentidos de bruxo na trilha para identificar o leshen.',
          'Salve ao voltar à aldeia. Para Espírito do bosque, aceite ajudar Sven quando tiver de escolher entre ele e Harald.',
          'Siga os marcadores da investigação de Sven até derrotar o leshen. Confira o desbloqueio antes de abandonar o save.',
        ].join('\n'),
        conquista: 'woodland-spirit',
      },
      {
        titulo: 'Termine as provas e destrua os ninhos',
        onde: 'Cadeias As Perseguições dos Heróis e Punhos da Fúria, mais os pontos de interesse das ilhas',
        como: [
          'Em As Perseguições dos Heróis, vença as três primeiras corridas para abrir a final. Marque as quatro provas ao concluir.',
          'Em Punhos da Fúria, vença Valgard no Porto de Kaer Trolde, Einar em Harviken e Grim a oeste de Arinbjorn, em qualquer ordem. Depois, siga o Diário até a arena a nordeste do Porto Urialla para enfrentar Olaf.',
          'Fabrique bombas capazes de destruir ninhos, como Metralha. Derrote os monstros ao redor dos cinco ninhos de Skellige e use a ação de destruir ao se aproximar.',
        ].join('\n'),
        checklist: 'corridas-base',
      },
    ],
    consulta: { rotulo: 'Ver a rota do banquete e as escolhas em Kaer Trolde', autor: 'Prima Games · em inglês', url: 'https://primagames.com/eguides/the-witcher-3-wild-hunt-eguide/quest-walkthrough-act-i-skellige/secondary-quest-kings-gambit/at-a-good-feast-mead-and-blood-flow-in-equal-measure' },
  },
  'antes-ilha': {
    mapa: 'Use os pontos de Kaer Morhen para explorar a fortaleza, procurar Lambert, absorver Igni e buscar os diagramas do Lobo antes de avançar. O checklist separa 12 receitas em nove posições; um mesmo corpo pode guardar várias receitas. Confira cada peça na fabricação e leia os prazos dos passos antes de entrar na Ilha da Neblina. Explorar todos os pontos opcionais desta região fica a seu critério.',
    objetivo: 'Conclua a preparação para Rapaziada e Regicida antes de aceitar o aviso de viagem da Ilha da Neblina.',
    percurso: ['Save separado', 'Aliados de Novigrad', 'Aliados de Skellige', 'Aviso da Ilha da Neblina'],
    passos: [
      {
        titulo: 'Faça um save antes de viajar',
        imagem: {
          arquivo: 'antes-ilha-esquema.svg',
          descricao: 'Pare na confirmação de viagem. Guarde um save manual separado. Revise aliados, cartas e missões políticas.',
          legenda: 'Esquema de apoio. Antes da Ilha da Neblina.',
        },
        onde: 'Missão A Ilha da Neblina no diário',
        antes: 'Pare no aviso da Ilha da Neblina. Ao confirmar a entrada, o jogo encerra missões secundárias pendentes.',
        como: [
          'Ative A Ilha da Neblina apenas para localizar a viagem. Pare antes de confirmar o aviso de entrada.',
          'Crie um save manual em um espaço novo. Guarde-o até conferir recrutamento e trama política.',
          'Abra o Diário e revise as pendências dos próximos passos antes de confirmar a viagem.',
        ].join('\n'),
        checklist: 'aliados-kaer-morhen',
      },
      {
        titulo: 'Confirme Keira, Triss, Roche, Ves e Zoltan',
        onde: 'Irmãos de guerra: Novigrad e missões anteriores',
        como: [
          'Confira se Keira aceitou ir a Kaer Morhen e se o baile e a evacuação de Triss aparecem em Concluídas.',
          'Em Olho por olho, mantenha Ves viva. Depois, ative Irmãos de guerra: Novigrad e siga o marcador até Roche para pedir ajuda.',
          'Vá ao marcador de Zoltan e convide-o. Marque cada aliado confirmado no checklist.',
        ].join('\n'),
        conquista: 'full-crew',
      },
      {
        titulo: 'Peça ajuda a Arminho e Hjalmar',
        onde: 'Irmãos de guerra: Skellige',
        como: [
          'Ative Irmãos de guerra: Skellige. Fale com Arminho no marcador da missão e peça ajuda para defender Kaer Morhen.',
          'Em Kaer Trolde, fale com quem foi coroado e trate do apoio de Hjalmar.',
          'Se a conversa ainda não estiver disponível, conclua A aposta do Rei e a coroação antes da viagem.',
        ].join('\n'),
      },
      {
        titulo: 'Revise as cartas e a trama política',
        onde: 'Missões secundárias e coleção de Gwent',
        como: [
          'No baralho, verifique Dandelion, Milva e Vampiro: Lâmia, do baile. Confira também Isengrim Faoiltiarna, John Natalis e Fringilla Vigo, da recompensa de Zoltan.',
          'Se ainda falta Triss Merigold, avance Gwent: Velhos Amigos e desafie Lambert. Em Kaer Morhen, aproveite a partida em Não há lugar como o lar; salve antes e confira a carta no baralho antes de viajar à ilha.',
          'No Diário, confira A mais procurada de Redânia, Olho por olho e Um plano letal em Concluídas.',
          'Resolva as pendências antes de confirmar a viagem. Para um evento de cartas encerrado, preserve o save anterior.',
        ].join('\n'),
        checklist: 'rota-regicida',
      },
      {
        titulo: 'Explore Kaer Morhen antes de partir',
        onde: 'Fortaleza e arredores de Kaer Morhen, após o retorno durante Bebê feio',
        antes: 'Leia as notas de Berengar e fale com Vesemir antes de entrar na Ilha da Neblina. Conclua A espada de Berengar antes do conselho da batalha. As atividades desta lista são exploração opcional e não requisitos adicionais da platina.',
        como: [
          'No pátio intermediário, procure o baú junto à muralha oeste. Leia as notas de Berengar, fale com Vesemir e siga a investigação até recolher o diagrama de Tor’haerne na caverna. Se a conversa não abrir junto a Uma, retome-a depois que Vesemir entrar no salão.',
          'Leve a lâmpada mágica de Keira às ruínas do Bastião. Investigue as visões, encontre os restos no alto da torre e siga o Diário para sepultá-los.',
          'Na Cabana do lago, investigue os afogadores mortos. Siga a margem até o covil, enfrente o troll e leia a carta para encerrar Exterminador de monstros.',
          'No vale a sudeste, investigue Efeito estufa com o Olho de Nehaleni. Leia a carta, use Igni em dois monólitos e Aard no terceiro, enfrente o chort e retorne após pelo menos dois dias.',
          'Na base da torre de Yennefer, leia Monstrum, volume 2. Leve o livro à Mina de ferro para iniciar a investigação da forja; examine o pedestal e a câmara e use o Olho de Nehaleni para alcançar os baús.',
          'Ao norte do Bastião, explore a caverna da Trilha dos ecos: elimine os monstros, examine os instrumentos e leia o registro da Prova das Ervas. Essa atividade não recebe uma entrada própria no Diário.',
          'Durante a exploração com Lambert em O teste final, absorva o Local de Poder de Igni no caminho após a caverna. Para os diagramas do Lobo, abra os pontos específicos do mapa e compare a fabricação com as 12 receitas individuais reunidas nos colecionáveis deste capítulo. O corpo sob a antiga torre de sinalização contém quatro delas; confira cada receita antes de marcá-la.',
        ].join('\n'),
        checklist: 'kaer-morhen-atividades',
      },
    ],
    consulta: { rotulo: 'Ver onde encontrar e convidar cada aliado', autor: 'PowerPyx · em inglês', url: 'https://www.powerpyx.com/guide/the-witcher-3-wild-hunt-full-crew-trophy-achievement-guide.html' },
  },
  'final-campanha': {
    mapa: 'Os pontos relacionados ajudam a voltar aos encontros de Kaer Morhen e à trama política de Novigrad. Eles indicam os locais publicados, enquanto o Diário mostra para onde a missão avançou na sua campanha. Guarde o save de antes da conversa com Dijkstra e mantenha Marcha da Morte! até confirmar os desbloqueios nos créditos.',
    objetivo: 'Termine o recrutamento, desbloqueie Motivo de Estado e conclua a campanha em Marcha da Morte.',
    percurso: ['A Ilha da Neblina', 'Kaer Morhen', 'Dijkstra em Novigrad', 'Créditos'],
    passos: [
      {
        titulo: 'Volte para Kaer Morhen com os aliados',
        onde: 'Sequência principal depois da Ilha da Neblina',
        como: [
          'Siga a história depois da Ilha da Neblina até reencontrar os aliados em Kaer Morhen.',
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
          descricao: 'Cegamente óbvio — salve antes do fim. Compartilhe informações sobre Emhyr. Diário. Motivo de Estado.',
          legenda: 'Esquema de apoio. Conversa com Dijkstra.',
        },
        onde: 'Cegamente óbvio, uma das missões das preparações finais',
        antes: 'Salve antes do diálogo final com Dijkstra. Usar a força nessa conversa fecha o acesso à missão seguinte.',
        como: [
          'Em Cegamente óbvio, acompanhe a busca por Philippa até o encontro com Dijkstra, ex-espião de Novigrad. Salve antes de concluir a missão.',
          'No diálogo, compartilhe informações sobre Emhyr, em vez de afastar Dijkstra à força.',
          'Abra Motivo de Estado no Diário e conclua a missão antes do fim da campanha. Confira Regicida na sua plataforma.',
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
    mapa: 'Compare suas pendências com os locais deste capítulo e com os links de cada item do checklist. Use a busca e as categorias da região para encontrar contratos, diagramas, placas, ninhos e adversários de Gwent. Se ativar Ocultar concluídos, desative-o para rever um ponto já marcado. Os contadores do mapa acompanham sua exploração; a meta de platina ou 100% está nas conquistas e troféus.',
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
        onde: 'Inventário → livros → Um guia miraculoso de gwent',
        como: [
          'Abra Inventário, procure Um guia miraculoso de gwent entre os livros e anote as regiões com pendências.',
          'No app, abra Checklist e depois Gwent. Compare os grupos por facção com o Baralho de Gwent e use a lista de regiões para achar vendedores e adversários.',
          'Use Ver no mapa nos itens que têm uma origem cadastrada. Se o livro apontar uma região, selecione-a no Mapa interativo, ative Gwent nas categorias e procure os adversários que ainda precisa vencer. Desative Ocultar concluídos se quiser conferir um ponto já marcado.',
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
          'Abra o local pelo item do checklist para encontrar o início do contrato. Leia quem contrata e a investigação no cartão, depois siga o Diário no jogo até o alvo. Faça a entrega e confira o pagamento antes de concluir a atividade.',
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
          'Abra a receita no checklist e use Ver no mapa para consultar o acesso e o recipiente. Pontos subterrâneos aparecem sobre a superfície; siga a entrada descrita no cartão, em vez de procurar o baú a céu aberto.',
          'Se escolher o Lobo, o checklist de Kaer Morhen acompanha seis receitas básicas, três aprimoradas e três superiores em nove pontos. Ele cobre a coleta dessa região, não todas as melhorias da escola. Marque apenas as receitas confirmadas na fabricação; os pontos do mapa têm marcações próprias.',
          'Procure um armeiro para fabricar as quatro peças de armadura e um ferreiro para fazer as duas espadas. Confira materiais e nível do artesão se a receita estiver bloqueada.',
          'Equipe as quatro peças e as duas espadas da mesma escola ao mesmo tempo e confirme o desbloqueio.',
        ].join('\n'),
        conquista: 'armed-and-dangerous',
        checklist: 'kaer-morhen-receitas-lobo',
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
    mapa: 'Hearts of Stone usa o mesmo terreno de Velen e Novigrad. Os links abrem os pontos da expansão e tornam Mostrar Hearts of Stone ativo. Comece pelo contrato, depois use os pontos do casamento, da carta Vaca e do leilão conforme os passos. Salve antes dos eventos e confira os avisos de perdíveis antes de entrar.',
    objetivo: 'Entre em Hearts of Stone e conclua as oportunidades únicas do casamento e do leilão.',
    percurso: ['Aviso dos Sete Gatos', 'Esgotos de Oxenfurt', 'Casamento de Shani', 'Casa de leilão'],
    passos: [
      {
        titulo: 'Aceite o contrato que inicia a expansão',
        captura: 'sapo',
        onde: 'Quadro de avisos próximo à Estalagem dos Sete Gatos',
        como: [
          'Procure o aviso de Primeiros toques delicados do Mal perto da Estalagem dos Sete Gatos e acompanhe a missão da expansão.',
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
        onde: 'Festa bem morta, festa para a qual Shani leva Geralt',
        antes: 'Salve antes de entrar no casamento. Deixe a conversa com Gaunter O’Dimm para depois das dez atividades.',
        como: [
          'Encontre Shani para Festa bem morta e salve antes de entrar na festa. Quando puder circular, abra o checklist Casamento.',
          'Comece pelos marcadores opcionais. Procure atividades ao redor do celeiro, suba pela escada e confira também os porcos, o sapato e o engolidor de fogo. Na mesa de Gwent, participar já conta.',
          'Compare as dez atividades com a lista antes de falar com Gaunter O’Dimm para encerrar a festa.',
        ].join('\n'),
        conferir: 'Confira as dez interações antes de confirmar a saída da sequência.',
        conquista: 'let-the-good-times-roll',
        checklist: 'hos-casamento-lista',
      },
      {
        titulo: 'Pegue a carta Vaca no sótão do celeiro',
        onde: 'Casamento de Brunwich, celeiro da festa de Shani',
        como: [
          'Entre no celeiro onde fica a pista de dança e procure a escada de madeira que leva ao piso de cima.',
          'Suba até o sótão, ative os sentidos de bruxo e procure a carta na área de armazenamento da parte superior do celeiro.',
          'Use a ação de pilhar. Abra Baralho de Gwent e procure Vaca entre as cartas neutras.',
        ].join('\n'),
        conferir: 'Vaca aparece na coleção de Hearts of Stone. Marque a carta no checklist ao fim do capítulo.',
        video: { video: 'TPWRiM1CTfM', inicio: 144, titulo: 'Onde pegar a carta Vaca no celeiro', canal: 'PSNTroféus',
          resumo: 'O vídeo também mostra cartas de outros trechos da expansão.' },
      },
      {
        titulo: 'Compre os três lotes dos Borsodi',
        onde: 'Abre-te Sésamo! (Abre-te sésamo!), casa de leilão em Oxenfurt',
        antes: 'Salve antes do leilão. Leve pelo menos 1.000 coroas para ter margem.',
        como: [
          'Durante Abre-te sésamo!, vá à casa de leilão em Oxenfurt. Tenha pelo menos 1.000 coroas e salve antes do evento.',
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
    mapa: 'Use os pontos de Hearts of Stone no continente para localizar o acesso à propriedade, o mercador ofieri, as cartas e os oito acampamentos dos cavaleiros caídos. Cada acampamento tem seu item no checklist. O Mundo Pintado e outros interiores exigem seguir os passos e as referências visuais do roteiro; o mapa de superfície serve para localizar os acessos.',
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
        onde: 'Cenas de um casamento, propriedade de Iris e Olgierd',
        antes: 'Salve antes de entrar no Mundo Pintado. Comece pelo jardim, onde fica a cena que é mais fácil de passar direto.',
        como: [
          'Salve antes de entrar no Mundo Pintado em Cenas de um casamento. Na propriedade pintada, vá primeiro ao pavilhão do jardim.',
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
        onde: 'Diário da expansão e mercador no Moinho Superior',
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
          'Use o checklist dos cavaleiros caídos para abrir cada posição no mapa. Marque cada acampamento depois de derrotar o grupo e saquear o baú; mapa, checklist e conquista têm registros independentes.',
          'Confira na lista da expansão os desafios de deslizar, usar poções e devolver flechas. Faça um por vez e valide na plataforma.',
        ].join('\n'),
        conquista: 'wild-rose-dethorned',
        checklist: 'hos-cavaleiros-lista',
      },
      {
        titulo: 'Confira as cartas de Shani e Olgierd e prepare a rodada de Gwent',
        onde: 'Clínica de Shani e taverna Alquimia, em Oxenfurt',
        antes: 'Priorize Olgierd depois da missão inicial e antes de Cenas de um casamento. A presença dos jogadores depende da história.',
        como: [
          'Procure Shani na clínica de Oxenfurt e escolha jogar Gwent. Depois da vitória, confira Olgierd von Everec no baralho e registre a carta na coleção de Hearts of Stone.',
          'Encontre Olgierd na taverna Alquimia enquanto ele estiver disponível. Vença a partida e confira Sapo entre as cartas de Monstros. Os pontos do mapa são referências dos jogadores, sem detectar suas vitórias.',
          'Para Mandou ver, salve antes de uma partida e use espiões para reunir cartas. Combine unidades e multiplicadores na mesma fila até vencer uma rodada com pelo menos 187 de força.',
        ].join('\n'),
        conferir: 'Confira as cartas no baralho e a conquista na plataforma. Marcar o mapa ou o checklist não desbloqueia Mandou ver.',
        conquista: 'killed-it',
      },
    ],
    consulta: { rotulo: 'Ver o percurso das oito memórias e os objetos de cada sala', autor: 'Neoseeker · em inglês', url: 'https://www.neoseeker.com/the-witcher-3-hearts-of-stone/Scenes_From_a_Marriage' },
  },
  'baw-inicio': {
    mapa: 'Os locais de Toussaint incluem a chegada, a arena, o torneio e os vinhedos. Prepare o save e a besta antes de viajar, conforme o primeiro passo. Abra os pontos para reconhecer os inícios e leia as condições no cartão. Depois siga o Diário, respeitando o prazo do torneio e a investigação conjunta dos dois vinhedos.',
    objetivo: 'Entre em Toussaint com a besta pronta, vença o torneio e abra as duas investigações dos vinhedos.',
    percurso: ['Aviso em Velen', 'Golyat', 'Arena e torneio', 'Ponte de Plegmund'],
    passos: [
      {
        titulo: 'Prepare a besta antes de viajar',
        onde: 'Quadro de avisos em Velen, missão Advindo dos vinhedos',
        antes: 'Faça um save antes de aceitar a viagem a Toussaint. O primeiro combate acontece logo na chegada.',
        como: [
          'Pegue o aviso de Advindo dos vinhedos em Velen e acompanhe a missão.',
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
        onde: 'A Fera de Toussaint, luta contra o Shaelmaar',
        como: [
          'Em A Fera de Toussaint, enfrente o Shaelmaar, a criatura encouraçada da arena. Esquive e ataque quando a parte desprotegida estiver exposta.',
          'Após a luta, escolha poupar a criatura quando perguntarem o que fazer.',
          'Marque a escolha como exemplo de compaixão no checklist de Aerondight.',
        ].join('\n'),
        checklist: 'baw-virtudes',
      },
      {
        titulo: 'Procure Guillaume e vença todas as provas',
        onde: 'Tenda dos médicos no terreno do torneio, após a luta da arena',
        antes: 'Conclua O gorjeio de um cavaleiro ferido antes de avançar Capture o castelo. Salve antes de se inscrever.',
        como: [
          'Depois da arena, procure Guillaume na tenda dos médicos. Aceite O gorjeio de um cavaleiro ferido antes de Capture o castelo.',
          'Salve antes de falar com o escrivão. Vença o tiro, a corrida e os combates. Na corrida, atravesse os portões e acerte os alvos para ganhar tempo.',
          'Se a missão oferecer a chance de sair por causa de Vivienne, escolha continuar competindo. Vença a final e confira o desbloqueio.',
        ].join('\n'),
        conquista: 'a-knight-to-remember',
      },
      {
        titulo: 'Investigue os dois vinhedos antes de reportar',
        onde: 'Ponte de Plegmund, início de Guerra dos Vinhos: Belgaard',
        antes: 'Evite entregar Coronata ou Vermentino separadamente. Primeiro encontre e leia as duas pistas de sabotagem.',
        como: [
          'Na Ponte de Plegmund, aceite ajudar Liam e Matilda. Ative Coronata e Vermentino alternadamente no Diário.',
          'Nos pontos de tesouro guardado, derrote os monstros e investigue os corpos para achar as correspondências. Leia as duas no inventário.',
          'Antes de reportar qualquer resultado, confira se Guerra dos Vinhos: O deus na máquina apareceu no Diário.',
        ].join('\n'),
        conquista: 'the-grapes-of-wrath-stomped',
        checklist: 'baw-vinhedos',
      },
    ],
    consulta: { rotulo: 'Ver imagens da mira para Golyat e das provas em Toussaint', autor: 'PowerPyx · em inglês', url: toussaint },
  },
  'baw-finais': {
    mapa: 'Use os pontos de Toussaint como apoio para os acessos da rota final. A escolha de caminho e a fita dependem dos passos e dos saves deste capítulo. O mundo dos contos de fadas ainda não tem mapa próprio no aplicativo. Preserve os dois arquivos indicados antes de avançar e confira um desfecho antes de carregar o save para o outro.',
    objetivo: 'Consiga os dois objetivos de desfecho fazendo uma cópia manual antes da escolha decisiva.',
    percurso: ['Save antes da noite', 'Rota de Syanna', 'Save antes da fita', 'Duas tentativas'],
    passos: [
      {
        titulo: 'Crie um save antes da missão A noite das longas presas',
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
    mapa: 'Toussaint reúne os pontos de Aerondight, Corvo Bianco, vinhedos, mutações, o torneio e os 19 adversários do baralho de Skellige. Os links das 30 receitas de grão-mestre levam aos 14 recipientes correspondentes. Escolha uma atividade, leia o acesso no cartão e confira o resultado no jogo antes de marcar a receita, a carta ou o local. Bases, contratos e tarefas opcionais também estão reunidos nos locais deste capítulo.',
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
        onde: 'Só pode haver um, eremita no lago de Lac Célavy',
        como: [
          'Ative Só pode haver um pelo quadro de avisos ou procure o eremita no lago Lac Célavy. Fale com ele.',
          'Abra o checklist Cinco virtudes e confira as opções de compaixão, generosidade, honra, sabedoria e valentia. Faça as que ainda faltarem.',
          'Volte ao lago após cumprir os requisitos e vença o duelo para receber Aerondight.',
        ].join('\n'),
        conquista: 'embodiment-of-the-five-virtues',
        checklist: 'baw-virtudes',
      },
      {
        titulo: 'Receba o vinho batizado em sua homenagem',
        onde: 'Diário, depois de abrir Guerra dos Vinhos: O deus na máquina',
        como: [
          'Em Guerra dos Vinhos: O deus na máquina, siga as pistas de Coronata e Vermentino até esclarecer a sabotagem.',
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
        onde: 'Oficina de Lafargue em Beauclair e missão Vire-se e encare o estranho',
        como: [
          'Visite Lafargue em Beauclair e aceite as caçadas aos diagramas. Ative uma por vez no Diário e confira os achados no inventário.',
          'Abra Receitas de grão-mestre de Toussaint em Colecionáveis deste capítulo e confira as 30 receitas individuais na fabricação. Os links levam aos 14 locais de coleta; um recipiente pode guardar várias peças. Marque cada receita separadamente e só conclua o conjunto da escola depois de reunir as seis.',
          'Fabrique as seis peças de uma escola para equipá-las juntas. Confira as duas espadas e as quatro peças de armadura.',
          'Leia a carta que abre Vire-se e encare o estranho. Termine a missão, abra o menu de personagem e gaste pontos e mutagênicos para desenvolver a primeira mutação.',
        ].join('\n'),
        checklist: 'baw-diagramas',
      },
      {
        titulo: 'Receba e complete o baralho de Skellige',
        onde: 'Terraço da taverna O Faisão, ao norte da embaixada nilfgaardiana em Beauclair',
        como: [
          'Procure o conde Martin Monnier no terraço. Aceite usar a facção de Skellige no torneio para receber o baralho que ele e o irmão criaram.',
          'Abra Baralho de Gwent, escolha Skellige e compare as cartas recebidas com o checklist de Toussaint.',
          'Ative Gwent: Nada tema, Skellige vale a pena no Diário e siga seus marcadores para desafiar os 19 oponentes que dão as demais cartas.',
        ].join('\n'),
        conferir: 'Confirme que a missão de coleta terminou e que Quanto mais gwent melhor foi desbloqueada.',
        conquista: 'i-have-a-gwent-problem',
        video: { video: '89Mcjah5Q6s', inicio: 0, titulo: 'Rota para coletar as cartas de Toussaint', canal: 'Ultrawide GC',
          resumo: 'Demonstração da missão de coleta, com interface em inglês.' },
      },
      {
        titulo: 'Congele um inimigo e finalize com a besta',
        onde: 'Encontros de combate em Toussaint',
        como: [
          'Equipe a bomba Vento do Norte e a besta. Procure um inimigo comum que possa ser congelado.',
          'Enfraqueça o alvo até ele estar perto de morrer. Se possível, faça um save manual antes do encontro e recarregue se precisar tentar outra vez.',
          'Congele o alvo com a bomba e dê o golpe final com a besta antes de o gelo acabar.',
        ].join('\n'),
        conquista: 'hasta-la-vista',
      },
      {
        titulo: 'Explore as bases e resolva os contratos de Toussaint',
        onde: 'Quadros de avisos, camerlengo de Beauclair e pontos de exploração no mapa',
        como: [
          'Leia os quadros de avisos. Para Cavaleiro de aluguel, procure o camerlengo em Beauclair e consulte as 15 tarefas no Diário. Os marcadores de missão podem indicar o aviso inicial, enquanto o contratante ou objetivo fica em outro local.',
          'Salve antes de atacar uma base hanseática. Confira o nível dos inimigos, impeça os pedidos de reforço nas fogueiras e derrote o líder. Ajude os cavaleiros em apuros e confira o retorno dos moradores nos povoados libertados; depois cobre as recompensas registradas pelo camerlengo.',
          'Abra os cinco contratos no mapa para localizar seus inícios. Converse com cada contratante, investigue com os sentidos de bruxo e siga o Diário até a entrega. Salve antes de acompanhar François ou decidir o destino de personagens.',
          'Marque cada ponto somente após conferir sua conclusão no jogo. Essas atividades são opcionais e o contador de Blood and Wine não representa requisitos da platina do jogo base; pontos, checklists e conquistas continuam independentes.',
        ].join('\n'),
        conferir: 'Confira o Diário e os pagamentos pendentes. Libertar uma base ou visitar um quadro não conclui automaticamente as demais tarefas ou o mapa.',
      },
    ],
    consulta: { rotulo: 'Ver a cadeia dos vinhedos e a posição das pistas', autor: 'Gamepressure · em inglês', url: 'https://www.gamepressure.com/thewitcher3bloodandwine/wine-wars/z18a7a' },
  },
};
