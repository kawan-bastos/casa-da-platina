export type PassoCuphead = {
  titulo: string; onde: string; antes?: string; como: string; conferir: string;
  imagem?: string; video?: { video: string; inicio: number; titulo: string; canal: string };
};
export type CapituloCuphead = {
  id: string; titulo: string; local: string; alerta: string; dlc: boolean; passos: PassoCuphead[];
};
const passo = (titulo: string, onde: string, acoes: string[], conferir: string, extra: Partial<PassoCuphead> = {}): PassoCuphead =>
  ({ titulo, onde, como: acoes.join('\n'), conferir, ...extra });
const capitulo = (id: string, titulo: string, local: string, alerta: string, passos: PassoCuphead[], dlc = false): CapituloCuphead =>
  ({ id, titulo, local, alerta, passos, dlc });
export const chefesBase = [
  ['root-pack', 'The Root Pack', 'Botanic Panic!', 'ilha-1'], ['goopy', 'Goopy Le Grande', 'Ruse of an Ooze', 'ilha-1'],
  ['hilda', 'Hilda Berg', 'Threatenin’ Zeppelin', 'ilha-1'], ['cagney', 'Cagney Carnation', 'Floral Fury', 'ilha-1'],
  ['ribby', 'Ribby and Croaks', 'Clip Joint Calamity', 'ilha-1'],
  ['baroness', 'Baroness Von Bon Bon', 'Sugarland Shimmy', 'ilha-2'], ['beppi', 'Beppi the Clown', 'Carnival Kerfuffle', 'ilha-2'],
  ['djimmi', 'Djimmi the Great', 'Pyramid Peril', 'ilha-2'], ['wally', 'Wally Warbles', 'Aviary Action!', 'ilha-2'],
  ['grim', 'Grim Matchstick', 'Fiery Frolic', 'ilha-2'],
  ['rumor', 'Rumor Honeybottoms', 'Honeycomb Herald', 'ilha-3'], ['briney', 'Captain Brineybeard', 'Shootin N’ Lootin', 'ilha-3'],
  ['sally', 'Sally Stageplay', 'Dramatic Fanatic', 'ilha-3'], ['werner', 'Werner Werman', 'Murine Corps', 'ilha-3'],
  ['robot', 'Dr. Kahl’s Robot', 'Junkyard Jive!', 'ilha-3'], ['cala', 'Cala Maria', 'High Seas Hi-Jinx!', 'ilha-3'],
  ['train', 'Phantom Express', 'Railroad Wrath', 'ilha-3'],
  ['dice', 'King Dice', 'All Bets Are Off!', 'cassino'], ['devil', 'The Devil', 'One Hell of a Time', 'cassino'],
] as const;
export const chefesDlc = [
  ['moonshine', 'Moonshine Mob', 'Bootlegger Boogie'], ['esther', 'Esther Winchester', 'High-Noon Hoopla'],
  ['glumstone', 'Glumstone the Giant', 'Gnome Way Out'], ['mortimer', 'Mortimer Freeze', 'Snow Cult Scuffle'],
  ['aces', 'The Howling Aces', 'Doggone Dogfight'], ['saltbaker', 'Chef Saltbaker', 'A Dish to Die For'],
] as const;
export const fasesRunGun = ['Forest Follies', 'Treetop Trouble', 'Funfair Fever', 'Funhouse Frazzle', 'Perilous Piers', 'Rugged Ridge'];

export const capitulosDoCuphead = [
  capitulo('fundamentos', '1. Aprenda os controles e faça as primeiras compras', 'Casa do Velha Chaleira → ponte da Ilha Tinteiro I',
    'Selecione Regular ao entrar nos chefes. Simple serve para treinar, mas não entrega o contrato necessário para terminar a campanha.', [
      passo('Crie um arquivo e conclua o tutorial', 'Menu principal → espaço de save → casa inicial', [
        'Escolha um espaço vazio e entre na casa do Velha Chaleira (Elder Kettle). Entre no tutorial pelo ponto de interação dentro da casa. Abra Opções → Controles e identifique pular, atirar, dash, travar mira, trocar arma e EX/Super; o botão depende do seu controle e pode ser remapeado.',
        'Mantenha o tiro pressionado, pule sem soltar o disparo e teste o dash no chão e no ar. Para descer de uma plataforma atravessável, segure para baixo e aperte pular. Travar mira permite mirar sem andar; use apenas quando houver espaço seguro.',
        'Pegue a moeda do tutorial antes da saída. Se já saiu sem ela, volte à casa: ela continua disponível. Termine a sala e espere o retorno ao mapa. O jogo salva automaticamente; use Sair para o título pelo menu e evite encerrar enquanto o ícone de salvamento aparece.',
      ], 'Você consegue saltar, dar dash e trocar a mira; a primeira moeda está no saldo. Não existe comando de save manual.', { imagem: 'fundamentos.svg' }),
      passo('Aprenda o parry e a diferença entre EX e Super Art', 'Tutorial, objetos cor-de-rosa e medidor de cartas no canto inferior', [
        'Com Cuphead ou Mugman, pule até um objeto rosa e pressione pular outra vez no contato. Um parry bem feito impulsiona o personagem e enche uma carta. Encostar apenas uma vez não basta. Objetos de outras cores normalmente machucam; não tente aparar tudo.',
        'Cada carta cheia paga um golpe EX da arma equipada. Acertar inimigos também enche o medidor. Ao equipar uma Super Art e juntar cinco cartas, o mesmo comando dispara o super. Para o desafio de matar com EX, gaste cartas antes de chegar a cinco ou retire a Super Art no equipamento.',
        'Para matar com Super Art, equipe a primeira arte após o mausoléu, guarde as cinco cartas e use-a na parte final de um chefe. O golpe precisa dar o dano final. Se a luta acabar antes ou depois com outro disparo, repita; não há limite de tentativas nem perda definitiva.',
      ], 'O medidor perde uma carta no EX ou as cinco no super. Os desafios Ceramic Strike e Porcelain Power são diferentes.'),
      passo('Receba três moedas e compre defesa', 'Ilha I → Mac, a maçã sentada na ponte → Empório do Porkrind', [
        'Ao sair da casa, fale com Mac, o personagem em forma de maçã sentado junto à ponte. Termine a conversa para receber três moedas. Some com a do tutorial: você pode começar com quatro.',
        'Entre na loja do porco Porkrind pelo prédio com placa. Compre Smoke Bomb, o amuleto que torna o dash invulnerável durante o movimento. Abra o menu de equipamento no mapa e coloque-o no espaço Charm/Amuleto; comprar não equipa automaticamente.',
        'A primeira arma já é Peashooter. Depois das primeiras fases Run & Gun, priorize Spread para curta distância e Roundabout para lutas terrestres. Não precisa reiniciar o save por outra compra: as 40 moedas base pagam todos os itens base. Equipe duas armas e teste o botão de troca.',
      ], 'Smoke Bomb aparece no espaço de amuleto; os tiros continuam ferindo normalmente. O dash não protege depois que termina.'),
    ]),
  capitulo('ilha-1', '2. Ilha I: os cinco primeiros contratos', 'Entradas próximas à casa e caminhos que se abrem no mapa',
    'Ganhe primeiro no Regular. Notas perfeitas podem esperar. Depois de morrer, a linha da tela de derrota mostra até onde você chegou na luta.', [
      passo('The Root Pack: aprenda uma fase de cada vez', 'Canteiro de Botanic Panic!, na parte inicial da Ilha I', [
        'Entre no canteiro e escolha Regular. Contra Sal Spudder, a batata, fique longe e atire na horizontal. Salte as bolas de terra e faça parry apenas na minhoca rosa. Volte ao chão entre os saltos para não se prender numa sequência alta.',
        'Na cebola, continue atirando e olhe o alto da tela para sair da linha das lágrimas. Não deixe de atacá-la: ignorar a cebola ativa uma variante secreta que não é necessária para esta rota.',
        'Na cenoura, mire para cima segurando travar mira enquanto estiver seguro. Destrua as cenourinhas que perseguem você e mude de posição quando o olho central preparar o raio. Continue até A KNOCKOUT!; para EX, deixe o chefe ferido e finalize com uma carta, em outra tentativa se necessário.',
      ], 'O resultado mostra a nota e o mapa registra o contrato. Taking Names desbloqueia na primeira vitória contra um chefe.'),
      passo('Goopy Le Grande: use o chão como referência', 'Clareira Ruse of an Ooze', [
        'Fique numa lateral e atire na geleia azul, observando onde cada salto vai pousar. Ande ou dê dash sob um salto alto quando houver espaço; não pule em direção ao corpo.',
        'Quando Goopy parar para dar o soco, abaixe para escapar do golpe alto. Depois que ele crescer, espere saltos mais largos e evite ficar encurralado na borda. Os pontos de interrogação rosas da transformação permitem parry, mas só tente quando estiver bem posicionado.',
        'Na lápide, siga andando quando ela passar pelo alto. Espere o início da pancada e dê dash para fora do ponto onde você estava; vire, atire para cima e repita. Guarde uma tentativa sem dano para Perfect Run depois que dominar esses três padrões.',
      ], 'O contrato de Goopy aparece no mapa. Uma vitória sem perder vida em toda a fase também rende Perfect Run.'),
      passo('Hilda Berg: aprenda a pilotar antes de atacar', 'Threatenin’ Zeppelin, entrada de avião → tutorial de voo', [
        'Leia o tutorial do avião. O botão de dash reduz o avião: você fica mais rápido e menor, mas o tiro fica fraco e curto. Use o avião normal para causar dano e encolha apenas para atravessar espaços apertados. O parry continua no botão correspondente ao salto.',
        'Contra Hilda, fique à esquerda, atire e desvie dos pequenos aviões e projéteis. Na forma de touro, saia da linha da investida; nos gêmeos, contorne o disparo giratório. Os tornados pedem deslocamento vertical, sem tentar atravessar o centro.',
        'Na lua, desvie das estrelas e observe os discos voadores: eles disparam feixes para baixo conforme sua posição. Passe com espaço e volte a atirar. Com cinco cartas o avião pode virar uma bomba; aproxime com cuidado para acertar, aproveitando sua proteção durante o ataque.',
      ], 'O resultado identifica Threatenin’ Zeppelin vencido no Regular. Bravo Zulu P-26 será feito separado, sem EX, bomba ou tiro normal.'),
      passo('Cagney Carnation: leia a flor e o chão', 'Floral Fury, jardim na extremidade da ilha', [
        'Use Peashooter ou Roundabout e fique numa plataforma lateral. Quando Cagney esticar o rosto horizontalmente, desça para o chão; volte à plataforma quando a cabeça recuar.',
        'Durante as sementes, atire nos inimigos pequenos antes que ocupem a arena. Faça parry nas sementes rosas apenas se a aproximação for segura. Desvie das sementes teleguiadas e do bumerangue voltando pelo lado oposto.',
        'Na transformação final, o chão fica perigoso: mantenha-se nas três plataformas. Olhe as raízes que abraçam uma delas antes do espinho subir e pule para outra. Use a Super Art I quando a flor ficar vulnerável, mirando na direção do corpo.',
      ], 'A flor cai e o contrato é registrado. Se estiver treinando nota, guarde parries e confira as três aparadas no resultado.'),
      passo('Ribby and Croaks: espere o símbolo da máquina', 'Clip Joint Calamity, barco/restaurante junto ao rio', [
        'Contra os sapos, atire da esquerda. Salte os punhos baixos, fique no chão para os altos e destrua os insetos que vêm por cima. Na segunda parte, corrija a posição contra o vento sem encostar no sapo da esquerda.',
        'Quando a dupla virar uma máquina caça-níquel, desvie das moedas e faça parry na alavanca rosa. Só então a máquina expõe a parte que recebe dano. Observe o símbolo sorteado antes de escolher onde saltar.',
        'Nos discos com bolas, atravesse os vãos depois do quique; nas plataformas em fila, salte mantendo um ritmo; nos pilares de fogo, veja se a chama aponta para cima ou para baixo antes de passar. Não pressione o dash às cegas. Repita até terminar e procure a saída da ilha pela Dice House.',
      ], 'Os cinco chefes da Ilha I têm contrato. A Walk in the Park aparece; a casa de King Dice libera o caminho seguinte.'),
      passo('Faça o primeiro mausoléu', 'Prédio branco Mausoleum I, junto ao rio', [
        'Entre no mausoléu e proteja a urna central. Aqui não se vence atirando: salte e faça parry em cada fantasma rosa antes de ele alcançar a urna.',
        'Priorize o fantasma mais perto do centro. Entre as ondas, volte à região central para cobrir os dois lados. Se um alcançar a urna, reinicie e repita; a tentativa não consome suas moedas.',
        'Ao libertar a Cálice Lendária, abra o equipamento e selecione Super Art I. Ela é uma rajada horizontal; na luta, alinhe a altura com o chefe antes de usar as cinco cartas.',
      ], 'A primeira Super Art está disponível no equipamento. Com o DLC instalado, o barqueiro pode levar você à Ilha IV.'),
    ]),
  capitulo('coleta-1', '3. Ilha I: Run & Gun e moedas iniciais', 'Forest Follies, Treetop Trouble e árvore junto ao personagem machado',
    'Uma moeda de fase só fica guardada depois de você concluir a fase. Ao morrer ou sair, recolha de novo as moedas daquela tentativa.', [
      passo('Forest Follies: recolha as cinco moedas e termine', 'Marcador de fase com alvo vermelho no chão, na floresta', [
        'Parta do alvo no chão perto da loja, entre o canteiro da batata e a clareira de Goopy. Siga à direita: a moeda 1 fica acima da plataforma após o primeiro toco; a 2 fica sobre o segundo tronco caído, inclinado para a direita.',
        'Quando começarem as bolotas, encontre o tronco com bola de espinhos rosa. Faça parry nela para a moeda 3 acima. Cruze o grande vão com salto e dash; suba à plataforma superior do outro lado para a moeda 4.',
        'Destrua a máquina de bolotas para abrir a passagem. A moeda 5 fica na sequência de pequenas plataformas com plantas carnívoras nos vãos. Cruze a placa de saída e confira cinco moedas no resultado. Se faltar uma, repita apenas a coleta pendente.',
      ], 'Cinco moedas ficam registradas para Forest Follies. Marque uma entrada por moeda no checklist, depois da tela de conclusão.',
      { video: { video: 'yA8z7XIq1ew', inicio: 0, canal: 'Maka91Productions', titulo: '40 moedas: apresentação e sequência de coleta' } }),
      passo('Treetop Trouble: suba sem perder os colecionáveis', 'Segundo marcador Run & Gun da Ilha I', [
        'Na parte baixa inicial, use o besouro rosa como impulso para a moeda 1, ou salte com dash a partir da subida à direita. Antes de começar a subir a árvore, procure a moeda 2 no extremo direito dessa área, escondida atrás dos cogumelos.',
        'Na subida vertical, recolha a moeda 3, parcialmente encoberta pela folha à direita. Ao sair pelo topo para a direita, salte da folha sustentada pelo mosquito para pegar a moeda 4. Essas folhas somem logo após receberem a bola de fogo: não pare sobre elas.',
        'No meio da travessia externa, desça até a plataforma flutuante abaixo das folhas para a moeda 5. Depois derrote o grande inseto, passe à plataforma atrás dele e alcance a saída. Termine para guardar as moedas; deixe P para outra tentativa.',
      ], 'Forest Follies e Treetop Trouble somam dez moedas. O checklist distingue as cinco de cada fase.'),
      passo('Procure a moeda da árvore após os cinco contratos', 'Mapa da Ilha I → personagem com cabeça de machado, perto de Floral Fury', [
        'Volte ao mapa depois de vencer todos os cinco chefes no Regular. Procure o personagem machado perto do jardim de Cagney. Ele se afasta do lugar que antes bloqueava.',
        'Caminhe encostado nas árvores atrás desse personagem, do lado da passagem antes bloqueada, até pegar a moeda escondida. Se não encontrar, confira os cinco contratos e volte à mesma árvore.',
        'Confira o checklist da Ilha I: uma do tutorial, três de Mac, dez nas duas fases e uma na árvore. São 15 coletadas até aqui, mesmo que parte já tenha sido gasta. O saldo atual não é a contagem total obtida.',
      ], 'Você contabiliza 15 moedas da Ilha I. Comprar equipamentos não apaga a coleta nem impede High Roller.'),
    ]),
  capitulo('ilha-2', '4. Ilha II: parque, deserto e dragão', 'Saída da Dice House → parque da Ilha Tinteiro II',
    'O avião recebe bombas na progressão. Teste a troca de arma no voo. Não use o desejo de vida de Djimmi nas tentativas de nota: o bônus limita a avaliação.', [
      passo('Baroness Von Bon Bon: abra espaço antes de atacar o castelo', 'Sugarland Shimmy, castelo de doces', [
        'Prepare Roundabout e Spread. Primeiro você enfrenta três doces, um por vez, escolhidos pelo jogo. Observe qual apareceu: desvie do trajeto do doce grande e elimine os pequenos soldados que atravessam a base da tela.',
        'No doce redondo, fique fora da trajetória; no chiclete/máquina, procure o espaço entre disparos; na torre de doces, evite ficar embaixo quando ela cair. Não tente memorizar uma ordem fixa, pois os adversários variam.',
        'Quando o castelo avançar, ande acompanhando a plataforma e atire na baronesa. A cabeça que ela arremessa persegue você em movimentos marcados: espere aproximar e atravesse para o outro lado com espaço. Aparar o doce rosa ajuda a encher o super para o final.',
      ], 'Contrato de Sugarland Shimmy registrado. A rota do parque abre mais conexões.'),
      passo('Beppi the Clown: olhe o trilho antes de pular', 'Carnival Kerfuffle, montanha-russa do parque', [
        'No carrinho, atire de longe e salte sobre a investida do palhaço. Destrua os patos se bloquearem o salto; os rosas permitem parry.',
        'Na forma de balão, derrube os cães-balão e evite ficar sobre o trilho quando a montanha-russa se aproxima. Quando Beppi montar o cavalo, use a área segura sob ele quando possível e observe os ferraduras antes de sair.',
        'Na última parte, suba às plataformas do carrossel para fugir do trem. Atire em Beppi, derrube os pinguins no chão se houver abertura e salte para escapar das bolas que arremessam. Espere o trem passar para reposicionar, sem cair na frente dele.',
      ], 'O palhaço foi vencido e o caminho do parque está liberado.'),
      passo('Djimmi the Great: use o miniavião para esquivar', 'Pyramid Peril, pirâmide no deserto', [
        'Mantenha o avião à esquerda e atire. No baú inicial, desvie dos tesouros ou dos animais que saem dele; o padrão muda por tentativa. Diminua para atravessar vãos, voltando ao avião normal para atacar.',
        'Nas colunas, atire na peça com rosto para abrir passagem e atravesse o buraco sem tocar nas lâminas. Na múmia, alterne entre alto e baixo para escapar das formas que cruzam a tela.',
        'Contra a marionete, contorne o chapéu e seus projéteis mantendo distância dos fios. No gigante final, veja qual pirâmide abre o olho e saia da linha do raio antes de ele disparar. A bomba de cinco cartas ajuda quando há espaço para aproximar.',
      ], 'Contrato de Pyramid Peril obtido no Regular; não foi necessário usar variante secreta.'),
      passo('Wally Warbles: escolha uma faixa de voo', 'Aviary Action!, casa de pássaro no alto da ilha', [
        'Contra o pássaro na casa, deixe espaço para os pedaços dos ovos que se quebram na borda. Atire em posição central à esquerda e corrija a altura com movimentos pequenos. Nas penas, concentre-se no corredor seguro, sem atravessar várias faixas de uma vez.',
        'Contra o filhote, observe o anel de ovos: espere expandir para entrar, atacar e sair antes que feche. Não persiga o filhote se isso colocar você dentro de um ovo.',
        'No pássaro deitado na maca, use as bombas de avião para atingir a parte baixa. Desvie dos comprimidos e dos ajudantes e alterne tiro/bomba conforme a altura. A bomba-super deve acertar o corpo do chefe, sem se perder fora da tela.',
      ], 'A casa de pássaro tem contrato e você pode usar o atalho da montanha para voltar ao outro lado.'),
      passo('Grim Matchstick: escolha o salto antes do tiro', 'Fiery Frolic, torre do dragão', [
        'Equipe Lobber e uma segunda arma que você domine. A arena é feita de nuvens móveis: veja onde vai pousar antes de saltar. Atire no dragão e salte os anéis, usando os rosas para parry quando houver chão abaixo.',
        'Quando o dragão ficar à esquerda e esticar a língua, atire com Lobber em arco e olhe os pequenos soldados de fogo. Eles se agacham antes de saltar em sua direção: mude de nuvem depois dessa preparação.',
        'Na fase de três cabeças, evite atirar continuamente nas bolas de fogo: atingi-las divide cada uma em projéteis menores. Dispare nos intervalos e use os lobos em arco para acertar a cabeça. Quando a cabeça central virar lança-chamas, suba para uma nuvem alta e espere o jato passar.',
      ], 'Os cinco contratos da Ilha II estão obtidos; A Day at the Fair aparece. Não precisa nota S nesta luta.'),
      passo('Mausoleum II: pegue a segunda Super Art', 'Segundo mausoléu da rota do parque', [
        'Entre e use parries nos fantasmas antes que alcancem a urna. Observe os menores que chegam mais rápido e deixe os mais distantes para depois.',
        'Continue cobrindo os dois lados até a Cálice aparecer. A recompensa é a Super Art II, que dá invulnerabilidade temporária; ela não é um golpe ofensivo para Porcelain Power.',
        'Se precisar de ajuda nas fases pacifistas, equipe essa arte. Para finalizar um chefe com super, volte à Super Art I. Equipamentos podem ser trocados no mapa sem gastar moedas.',
      ], 'A segunda arte está no menu; guarde a primeira para o desafio de dano final.'),
    ]),
  capitulo('coleta-2', '5. Ilha II: moedas, atalho e cinco parries', 'Funfair Fever, Funhouse Frazzle e NPCs do parque',
    'Buster pede quatro parries seguidos; Bouncing Ball pede cinco. Faça cinco na mesma sequência para aproveitar os dois objetivos.', [
      passo('Funfair Fever: use o balão rosa sem perder altura', 'Primeiro marcador Run & Gun do parque', [
        'Percorra o início dos balões e recolha a moeda 1. No balão rosa, faça parry, espere cair até ele e faça outro antes de tocar o chão. Repita cinco vezes sem atirar no balão para Bouncing Ball. Depois fale com Buster, o malabarista no mapa, para receber uma moeda.',
        'A moeda 1 fica acima do trampolim no primeiro toldo. Ao sair dele, pegue a moeda 2 acima das caixas entre os inimigos que correm sobre bolas. No segundo toldo, busque a moeda 3 numa plataforma baixa do segundo conjunto de alvos.',
        'Depois da parede de canhões, suba à primeira caixa e desça para a moeda 4 junto ao corredor do inimigo na bola. Na sequência de plataformas que soletra SNACKS & TREATS, a moeda 5 está acima do símbolo &. Vença o cachorro-quente e termine para guardar as cinco.',
      ], 'Cinco moedas na fase, uma de Buster e Bouncing Ball confirmado após cinco parries aéreos.'),
      passo('Funhouse Frazzle: controle a gravidade', 'Marcador Run & Gun diante da casa de diversões', [
        'Avance pelos corredores e pegue a moeda 1 no percurso inicial. Faça parry nas cartas rosas para alternar entre chão e teto: isso muda sua gravidade, então observe onde você vai cair antes de aparar.',
        'Atire no olho da primeira parede para atravessar. No corredor das estrelas com quatro canhões, recolha as moedas 2 e 3. Inverta a gravidade para alinhar o salto com cada uma e espere uma abertura entre os disparos.',
        'Nas esteiras, a moeda 4 vem imediatamente antes do primeiro trompete gigante; a 5 está diante do terceiro, o último trompete. Mantenha-se do lado oposto ao ataque usando as cartas rosas. Abra a última parede pelo olho e saia para guardar as cinco.',
      ], 'As duas fases da Ilha II somam mais dez moedas guardadas.'),
      passo('Atravesse a montanha e encontre as duas recompensas', 'Mapa → Aviary Action! → caminho atrás da montanha → Ginger', [
        'Do lado da casa de Wally, caminhe para trás da montanha e contorne a borda superior. Você sai perto da torre de Grim. Percorra a passagem inteira para Cutting Corners.',
        'Volte a Ginger, a personagem de biscoito perto da casa de Wally. Fale com ela depois de usar o atalho para receber uma moeda; apenas encontrar a entrada sem atravessar pode não concluir o pedido.',
        'Procure a moeda escondida atrás da pequena caravana/cabana junto de Funhouse Frazzle, ao sul do marcador. Encoste pela lateral de trás até a coleta tocar. Confira o checklist: dez das fases, uma de Buster, uma de Ginger e uma escondida somam 13 moedas na Ilha II.',
      ], 'São 28 moedas base coletadas até aqui, contando as 15 da Ilha I, independentemente do saldo da loja.'),
    ]),
  capitulo('ilha-3', '6. Ilha III: os sete contratos da cidade', 'Dice House → cidade, porto, teatro e ferrovia',
    'Não precisa enfrentar os sete nesta ordem exata: use os caminhos já abertos. Os nomes de fase abaixo identificam cada entrada no mapa.', [
      passo('Rumor Honeybottoms: suba antes de perder a plataforma', 'Honeycomb Herald, prédio-colmeia', [
        'Equipe Lobber ou Roundabout. Na luta vertical, pule para as plataformas acima antes que as inferiores saiam da tela. Contra o guarda, destrua os trabalhadores e desvie dos fragmentos da bomba.',
        'Quando a rainha surgir, mantenha altura segura e contorne as formas mágicas. Afaste-se do triângulo que dispara pelas pontas; acompanhe a esfera sem se deixar prender contra a parede.',
        'Na forma de avião, a rainha fica embaixo: Lobber ajuda a atirar para baixo enquanto você continua subindo. Observe os punhos que se aproximam pela lateral e a inclinação do corpo antes das investidas. Priorize o próximo pouso em vez de ficar parado causando dano.',
      ], 'Contrato da colmeia obtido; não há moeda dentro desta luta.'),
      passo('Captain Brineybeard: o barril denuncia a queda', 'Shootin N’ Lootin, navio no porto', [
        'Mire no pirata, acima do convés. O barril suspenso persegue você: ande até ele parar e preparar a queda, saia do ponto e volte a atacar.',
        'Observe a água e o som dos ajudantes. Salte os cães que atravessam o convés, saia da área do tubarão e desvie das bolhas. Os projéteis rosas da arma do capitão dão oportunidades de parry.',
        'Quando o navio abrir a boca, atire nela e pule os projéteis baixos. Abaixe quando vier o feixe horizontal, sem saltar para dentro dele. Continue vigiando o barril durante a fase final.',
      ], 'O navio é derrotado e o contrato aparece no mapa.'),
      passo('Sally Stageplay: evite a variante secreta', 'Dramatic Fanatic, entrada do teatro', [
        'Na primeira parte, atire em Sally e desvie das sombrinhas e mergulhos. Não fique fazendo parry repetido nos corações sobre os anjos laterais: essa sequência abre uma variante que não é necessária.',
        'Na casa, mantenha espaço para as garrafas que caem das janelas e os ratos que atravessam o chão. Contra os efeitos do palco, use o trampolim rosa para passar pela grande onda e procure as aberturas dos raios.',
        'No encerramento, atire na atriz enquanto desvia do leque giratório. Roundabout ajuda a causar dano durante a movimentação. Se uma tentativa entrou na variante secreta, você ainda pode vencer, ou reiniciar para seguir os padrões descritos.',
      ], 'Contrato de Dramatic Fanatic registrado.'),
      passo('Werner Werman: atravesse a lata com segurança', 'Murine Corps, casa do rato', [
        'Atire no rato dentro da lata e salte o lixo que percorre o chão. Espere os projéteis abrirem um espaço; use os objetos rosas para parry quando a trajetória estiver livre.',
        'Quando a lata ocupar o centro e lançar fogo, suba às plataformas laterais. Atravesse para o outro lado no intervalo dos jatos, tomando cuidado com as tampinhas que avançam das paredes.',
        'Na parte do gato, desvie das patas e dos fantasmas. Faça parry nos projéteis rosas dos fantasmas para devolvê-los quando puder. Atire no alvo central e mantenha distância das laterais antes de cada golpe.',
      ], 'O gato cai, a cena revela o rato e o contrato fica registrado.'),
      passo('Dr. Kahl’s Robot: destrua os três pontos iniciais', 'Junkyard Jive!, ferro-velho, fase de avião', [
        'Comece atacando a antena da cabeça para eliminar o laser enquanto desvia dos ataques. Depois ataque o peito e a saída de baixo; destruir as três partes expõe o coração. As bombas ajudam a atingir os pontos baixos, mas não fique na linha dos mísseis.',
        'Destrua ou afaste os mísseis-caveira antes que explodam perto de você. Quando a cabeça se separar e atravessar a tela, desvie do seu percurso e continue atirando até a última parte.',
        'Na gema final, fique à esquerda e avance por pequenos corredores entre projéteis. Alterne a altura para passar pelas paredes elétricas, usando miniavião para reposicionar, sem atravessar as linhas de energia. Guarde o super para uma abertura; tentar usá-lo em pânico costuma custar vida.',
      ], 'Contrato do robô obtido. Uma nota baixa não bloqueia a campanha; a revisão de notas vem depois.'),
      passo('Cala Maria: evite ficar encostado no lado direito', 'High Seas Hi-Jinx!, costa, fase de avião', [
        'Atire da esquerda e leia a combinação de animais. Desvie dos peixes, dos fantasmas piratas e dos projéteis das tartarugas. Ajuste a altura com pequenos movimentos para não entrar num ataque enquanto foge de outro.',
        'Na forma de Medusa, o olhar pode petrificar o avião. Quando isso ocorrer, mova rapidamente o direcional e pressione ações para se libertar. Mantenha espaço livre à frente antes do olhar e destrua as enguias quando necessário.',
        'Na caverna, siga os corredores sem tocar nas paredes e desvie dos obstáculos. Continue atirando na cabeça enquanto se solta da petrificação; encolher ajuda nos vãos, mas reduz o dano e o alcance.',
      ], 'Cala foi vencida e o contrato aparece no mapa.'),
      passo('Phantom Express: mova o carrinho pelos comandos rosas', 'Railroad Wrath, trilho junto à saída da cidade', [
        'Equipe Roundabout e Spread. Faça parry nas alavancas rosas do carrinho para movê-lo entre posições. Contra o fantasma inicial, destrua os olhos verdes antes que cheguem ao carrinho e afaste os abóboras que tentam mexer nele.',
        'Contra o esqueleto, fique na posição que não está sob a cabeça e atire para cima. Contra as duas cabeças laterais, saia da faixa que prepara descarga elétrica e ataque o lado livre.',
        'Na locomotiva, faça parry na cauda/lâmpada rosa para abrir o compartimento do coração. Acerte o coração enquanto estiver exposto e desvie das chamas e dos ossos. Reabra o ponto fraco sempre que fechar; atirar na lataria fechada não resolve.',
      ], 'Os sete chefes da cidade têm contrato, A Trip Downtown aparece e a passagem para Inkwell Hell fica disponível.'),
      passo('Mausoleum III: obtenha a última arte', 'Terceiro mausoléu da cidade', [
        'Entre no prédio e faça parry nos fantasmas, priorizando os pequenos e os que já chegaram perto da urna. As ondas são mais rápidas: fique no centro e decida pelo alvo mais próximo.',
        'Termine a defesa para receber a terceira Super Art. Abra o equipamento e confira as três artes liberadas; não é necessário usar todas em batalha para Magician Lord.',
        'Volte à arte que você prefere. A primeira facilita o golpe final ofensivo e a segunda ajuda a sobreviver nos trechos pacifistas. A seleção pode ser alterada a qualquer momento no mapa.',
      ], 'Magician Lord desbloqueia ao ter as três Super Arts do jogo base.'),
    ]),
  capitulo('coleta-3', '7. Ilha III: porto, montanha e loja completa', 'Perilous Piers, Rugged Ridge e quiosque da cidade',
    'São cinco moedas por Run & Gun. Para a coleta, atire normalmente e conclua o nível. A nota P fica para uma tentativa própria.', [
      passo('Perilous Piers: confira as moedas antes do polvo sair', 'Marcador Run & Gun no porto', [
        'Depois do segundo molusco que lança espinhos, o caminho começa a descer: a moeda 1 fica sobre a primeira plataforma baixa. Na praia, suba aos caranguejos e salte acima da área patrulhada pelo segundo para a moeda 2.',
        'No cais seguinte, faça parry na boia rosa para alcançar a moeda 3 acima dela. Na embarcação ao fim desse cais, entre na cabine: a moeda 4 fica dentro, pouco visível pelas janelas. Pegue-a antes de seguir para os tentáculos.',
        'Monte na cabeça do polvo. Faça parry na gema para quebrar as pedras à frente. No meio da travessia, use a gema ou um camarão rosa para alcançar a moeda 5 acima. Siga até terra e conclua a fase para guardar o conjunto.',
      ], 'Perilous Piers tem cinco moedas registradas.'),
      passo('Rugged Ridge: planeje a fuga final', 'Marcador Run & Gun na região montanhosa', [
        'A moeda 1 fica na plataforma dourada depois da segunda chama giratória. Depois do primeiro rosto de pedra que sopra vento, use a plataforma suspensa para descer e salte com dash à moeda 2, abaixo e à direita do pilar da cabra.',
        'Durante a descida do elevador, pegue a moeda 3 quando passar perto do fim do trajeto. Após desembarcar e abrir a primeira porta, procure a moeda 4 sob o arco de pedra, parcialmente escondida pela construção.',
        'Na fuga do ciclope, desça à plataforma baixa rodeada por uma chama giratória, no meio da perseguição, para a moeda 5. Continue à direita sem tentar matar o perseguidor. Termine e confira cinco moedas; as seis Run & Gun somam 30.',
      ], 'As seis Run & Gun estão com cinco moedas: 30 no total, requisito de Coffers Full.', { antes: 'A moeda 3 passa durante a descida do elevador. Observe antes de desembarcar; se perder a passagem, será preciso repetir a fase.' }),
      passo('Encontre a moeda do quiosque e compre os itens base', 'Mapa da Ilha III → pequeno quiosque/bilheteria à esquerda de High Seas Hi-Jinx!', [
        'Localize High Seas Hi-Jinx!, a entrada de avião de Cala Maria no porto. A partir dela, procure à esquerda o pequeno quiosque/bilheteria de cor bege, na área atrás do Empório do Porkrind. Caminhe atrás do prédio encostando na parede até tocar a moeda escondida. O vídeo mostra o edifício a partir de 3:47.',
        'Confira o acumulado base: 15 na Ilha I, 13 na Ilha II e 11 na Ilha III dão 39. A última fica no mapa do cassino, no próximo capítulo. Não procure moedas em lutas de chefe: elas vêm das fases, dos NPCs, do tutorial e do mapa.',
        'Volte à loja e compre os itens base conforme o dinheiro permitir. Heart e Twin Heart dão vida, mas reduzem dano; use Smoke Bomb nas lutas terrestres como ponto de partida. Se comprou itens do DLC antes, busque também as moedas do DLC para financiar o restante.',
      ], 'Você tem 39 moedas base contabilizadas, com a última do cassino ainda pendente.'),
    ]),
  capitulo('cassino', '8. Cassino e os dois desfechos', 'Inkwell Hell → All Bets Are Off! → One Hell of a Time',
    'O final de aceitar o acordo não apaga o save. Volte pelo mesmo arquivo e recuse o acordo para enfrentar o Diabo; não crie uma nova campanha.', [
      passo('Pegue a última moeda antes da porta', 'Mapa de Inkwell Hell, lado esquerdo da entrada do cassino', [
        'Antes de entrar no cassino, caminhe pela esquerda da escadaria/entrada, por trás da decoração de dados. Encoste no canto escondido até coletar a moeda.',
        'Confira o checklist das 40 moedas base. High Roller conta o total recolhido, não o saldo. Se faltar uma, revise tutorial, Mac, Buster, Ginger, as quatro escondidas e as cinco de cada Run & Gun.',
        'Volte à loja e compre todas as armas e amuletos originais para Butter-and-Egg Man. Os itens do DLC usam 16 moedas adicionais e não são requisito original desta conquista.',
      ], 'High Roller e, depois de comprar os itens originais, Butter-and-Egg Man aparecem.'),
      passo('King Dice: aprenda o dado antes de buscar a luta sem dano', 'All Bets Are Off!, tabuleiro do cassino', [
        'O dado rosa alterna entre 1, 2 e 3. Salte e faça parry no número que leva à casa escolhida. SAFE é descanso; as casas com coração dão vida. Treine o tempo do dado no começo, antes de investir numa sequência longa.',
        'Uma rota prática é passar por 2 (Chips Bettigan), 4 (Pip and Dot) e 8 (Mangosteen), usando SAFE quando necessário. No 2, passe pela abertura da pilha de fichas; no 4, salte os obstáculos do piso rolante; no 8, desvie das bolas menores e ataque a bola grande. Se outra rota for mais confortável, pode usá-la.',
        'Você precisa vencer pelo menos três minichefes e chegar à casa FIN. Evite START OVER, que devolve ao começo. No confronto final, a mão de King Dice solta cartas: faça parry nas rosas para atravessar a fila, sem encostar nas não rosas. Atire no rosto durante os intervalos.',
      ], 'Casino Night desbloqueia e o caminho até o Diabo abre. A luta sem dano será repetida separadamente.'),
      passo('Veja Selling Out e retome o mesmo arquivo', 'One Hell of a Time → diálogo inicial do Diabo', [
        'Entre no salão do Diabo e leia a proposta. Para Selling Out, aceite entregar os contratos escolhendo Sim/Yes. Assista ao desfecho até voltar ao título e espere a confirmação da conquista.',
        'Carregue o mesmo espaço de save. Você mantém o progresso da campanha e pode entrar outra vez na sala. Se o objetivo não apareceu, confirme na lista da plataforma antes de repetir o diálogo.',
        'Desta vez escolha Não/No para enfrentar o Diabo. Se você já recusou e venceu antes, ainda pode voltar e aceitar depois. Nenhuma das duas escolhas exige apagar o arquivo ou repetir todos os contratos.',
      ], 'Selling Out consta na plataforma e o mesmo save continua permitindo enfrentar o chefe.'),
      passo('The Devil: saia do centro antes do corpo cair', 'One Hell of a Time, após recusar o acordo', [
        'Na primeira parte, atire no Diabo e vigie os ajudantes nas laterais. Abaixe sob os braços de bode; afaste-se quando a cabeça vira aranha e cai; quando vira serpente, saia da linha horizontal. Faça parry apenas nas formas rosas.',
        'Quando o esqueleto sair do corpo, siga pelo buraco. Nas plataformas, atire nos olhos e evite as fichas que caem de cima. Mude de plataforma depois que a queda começar, sem saltar para a posição que acabou de ser marcada.',
        'Elimine os ajudantes laterais se estiverem bloqueando espaço. Nas últimas plataformas, faça saltos curtos, desvie das lágrimas e use o super numa abertura segura. Termine a luta no Regular e assista aos créditos para liberar Expert.',
      ], 'Swing You Sinner e Souls Saved aparecem; Expert passa a ser uma opção ao selecionar os chefes.'),
    ]),
  capitulo('notas', '9. Notas A e desafios de combate', 'Retorno às fases pelo mapa e lista de resultados',
    'A- também conta para as conquistas regionais. Não é necessário tirar S em todos os chefes nem A nas Run & Gun. Desative o desejo de Djimmi nas tentativas de nota.', [
      passo('Complete a revisão de notas dos 19 chefes', 'Cada entrada de chefe → Regular → tela de resultado', [
        'Use o checklist de notas por chefe. Ao selecionar a fase, confira a melhor nota já obtida. Refaça apenas quem ainda está abaixo de A-. Sheriff cobre cinco chefes na Ilha I; Boss cobre cinco na II; Mayor cobre sete na III; King cobre King Dice e Diabo.',
        'Como meta de treino, termine com pelo menos três vidas, faça três parries e gaste seis cartas de especial ao longo da luta. Uma Super Art consome cinco; acrescente um EX. Olhe o tempo específico exigido na tela: a referência comum é dois minutos, mas há lutas mais longas, especialmente o cassino.',
        'Se faltar só um critério, A- ainda pode bastar. O resultado é a conferência definitiva. Roundabout ajuda a atacar enquanto esquiva, Spread funciona perto de alvos grandes e Lobber facilita Grim. Não use Heart/Twin Heart quando a redução de dano estiver alongando demais a luta.',
      ], 'Cada chefe do checklist tem A-, A, A+ ou S; as quatro conquistas regionais estão confirmadas.', { imagem: 'notas.svg' }),
      passo('Perfect Run, Ceramic Strike e Porcelain Power', 'Repetições de Botanic Panic! ou Ruse of an Ooze', [
        'Para Perfect Run, escolha um chefe inicial já aprendido e conclua a fase sem receber dano. Se for atingido, reinicie. Para a tentativa, priorize esquiva e evite parries arriscados; não precisa nota A+.',
        'Para Ceramic Strike, use uma carta num EX ofensivo quando o chefe estiver no final. Retire a Super Art se estiver acumulando cinco cartas sem querer. O ataque EX precisa encerrar a luta; se outro tiro finalizar, repita.',
        'Para Porcelain Power, equipe Super Art I, guarde cinco cartas e use a rajada na fase final, alinhada ao alvo. Pare o tiro comum perto do momento de usar a arte. A Super Art II só protege e não é a opção para dar o dano final.',
      ], 'Os três objetivos constam na lista da plataforma. Cada um pode ser feito numa repetição diferente.'),
      passo('Bravo Zulu P-26: só balas de miniavião', 'Threatenin’ Zeppelin → Simple, tentativa independente das notas', [
        'Selecione Hilda no Simple para uma versão mais curta. Assim que puder controlar o avião, mantenha o comando de encolher pressionado. Aproxime o suficiente para que as balas curtas do miniavião atinjam a chefe.',
        'Use apenas o disparo do miniavião durante toda a luta. Não dispare em tamanho normal nem por um instante; não use bombas, EX ou a bomba-super. Solte o tiro se precisar voltar ao tamanho normal para reposicionar e encolha outra vez antes de atirar.',
        'Contorne as transformações e continue até A KNOCKOUT!. É uma tentativa mais demorada por causa do dano reduzido. Se não desbloquear, refaça com Cuphead/Mugman e confira se algum disparo saiu fora da forma pequena.',
      ], 'Bravo Zulu P-26 aparece. Esta vitória em Simple não substitui o contrato Regular nem a vitória Expert.'),
      passo('Rolling Sixes: complete o cassino sem ser atingido', 'All Bets Are Off! → Regular', [
        'Equipe Smoke Bomb e escolha a sequência de minichefes mais consistente para você. Treine o dado para aproveitar casas SAFE e evitar encontros difíceis. O objetivo seguro desta rota é passar a fase inteira sem receber dano, desde os minichefes.',
        'Repita a rota aprendida e, ao chegar ao King Dice, observe as cartas antes de apertar parry. Aparar uma carta rosa dá altura para alcançar a próxima; não fique apertando sem olhar para onde vai cair.',
        'Se receber dano, reinicie a fase para fazer uma tentativa limpa. Existem relatos de desbloqueio com vida recuperada, mas este roteiro não depende desse comportamento. Termine, espere o resultado e confira Rolling Sixes na plataforma.',
      ], 'Rolling Sixes confirmado. Salvar etapa no aplicativo não cria checkpoint dentro da luta.'),
    ]),
  capitulo('pacifista', '10. As seis fases com nota P', 'Run & Gun das três ilhas',
    'Pacifist vale para Run & Gun, não para chefes. Faça cada fase sem matar inimigos. Não use tiro, EX, super ofensivo ou amuleto Whetstone; use Smoke Bomb e Super Art II.', [
      passo('Forest Follies e Treetop Trouble sem matar', 'Run & Gun da Ilha I', [
        'Equipe Smoke Bomb e Super Art II. Em Forest Follies, salte os inimigos e atravesse os que bloqueiam o chão com dash invulnerável. Contra a máquina de bolotas, use um salto com dash para passar por cima, em vez de destruí-la.',
        'Em Treetop Trouble, avance pelos troncos e espere a posição dos insetos antes de saltar. No trecho final, use o salto e o dash para ultrapassar o bloqueio sem atirar. Aparar um objeto rosa é permitido; matar com o machado Whetstone não é.',
        'É permitido receber dano, desde que sobreviva. Não reinicie apenas porque perdeu uma vida; reinicie se você matou um inimigo. Termine as duas fases e confirme a letra P em cada resultado e bandeira.',
      ], 'As duas entradas da Ilha I mostram P. A coleta anterior de moedas continua registrada.'),
      passo('Funfair Fever e Funhouse Frazzle sem matar', 'Run & Gun da Ilha II', [
        'Em Funfair Fever, use os balões rosas para ganhar altura e salte sobre os inimigos do circo. Planeje a passagem dos obstáculos, sem segurar o botão de tiro por hábito.',
        'Em Funhouse Frazzle, use os parries das cartas para andar pelo teto quando o chão estiver bloqueado. Observe a direção da gravidade e só faça a próxima troca quando houver chão ou teto seguro do outro lado.',
        'Carregue a Super Art II com parries e ative a invulnerabilidade perto de um bloqueio difícil, não depois de já tomar dano. Chegue à saída e confira P nas duas fases. Uma vitória sem mortes de inimigos pode levar tempo e não precisa ser sem dano.',
      ], 'As duas fases da Ilha II mostram P no registro.'),
      passo('Perilous Piers e Rugged Ridge sem matar', 'Run & Gun da Ilha III', [
        'Em Perilous Piers, espere o alinhamento dos obstáculos antes de saltar. No polvo, faça parry na gema para a ação necessária da travessia e continue evitando seus próprios ataques contra inimigos. Guarde invulnerabilidade para o fim do percurso.',
        'Em Rugged Ridge, passe os obstáculos usando salto e dash, sem atacar os inimigos que antes você eliminava. Na fuga do ciclope, continue à direita; use invulnerabilidade no trecho em que os inimigos ou saltos ficam sobrepostos.',
        'Confira P nas seis fases, uma por uma, e marque o checklist correspondente. Se Pacifist não apareceu, procure uma fase que ainda tem nota de combate. Você pode refazer só essa; não precisa repetir as seis na mesma sessão.',
      ], 'As seis bandeiras têm P e Pacifist aparece na plataforma.'),
    ]),
  capitulo('expert', '11. Expert e uma nota S', 'Todos os 19 chefes base, no mesmo arquivo de campanha',
    'Expert é uma dificuldade escolhida em cada chefe depois de vencer o Diabo. Não é Novo Jogo+. Não basta vencer apenas o Diabo no Expert.', [
      passo('Refaça os cinco chefes da Ilha I no Expert', 'Botanic Panic!, Ruse of an Ooze, Threatenin’ Zeppelin, Floral Fury e Clip Joint Calamity', [
        'Entre em cada fase e selecione Expert explicitamente. As lutas ficam mais rápidas e certos padrões mudam, então use uma tentativa para observar. Não confunda sua melhor nota Regular com uma vitória Expert.',
        'Na batata e no Goopy, preserve o ritmo de esquiva sem segurar ataques para buscar nota. Em Hilda, o miniavião continua sendo ferramenta de fuga. Em Cagney, priorize parries seguros; nos sapos, espere a sequência da máquina antes de sair pulando.',
        'Marque um chefe no checklist Expert somente depois da vitória nessa dificuldade. O indicador dourado da fase ajuda a conferir o registro. Se ficar preso, troque de chefe, mas mantenha a lista para não esquecer quem falta.',
      ], 'Cinco vitórias Expert registradas na Ilha I.'),
      passo('Escolha uma luta inicial para a nota S', 'Botanic Panic! ou Ruse of an Ooze → Expert', [
        'Escolha o chefe inicial que você domina. Para S, jogue no Expert e busque todos os critérios: tempo adequado, pelo menos três vidas no fim, três parries e seis cartas de especial gastas. A forma mais previsível no jogo base é começar com três vidas e não sofrer dano.',
        'Em Botanic Panic!, faça os parries nas minhocas da batata e nas lágrimas rosas da cebola quando forem seguras. Gaste seis EX ou uma Super Art de cinco cartas mais um EX. Não termine a luta guardando todo o medidor.',
        'Confira cada linha do resultado. Se um critério não fechou, ajuste só esse ponto na próxima tentativa. Sem o DLC, não conte com recuperar vida; com Heart Ring, parries podem restaurar vida, mas ainda é preciso atingir o resultado exigido. O desejo de Djimmi não vale para S.',
      ], 'O resultado mostra S e Put On a Show aparece. Uma nota S no jogo base basta para esse objetivo.'),
      passo('Complete as Ilhas II e III no Expert', 'Cinco chefes da Ilha II e sete da III', [
        'Use a lista Expert e selecione essa dificuldade em cada entrada. Na Ilha II, complete Baroness, Beppi, Djimmi, Wally e Grim. As nuvens e os projéteis do dragão exigem observar o sentido do movimento antes de disparar.',
        'Na Ilha III, complete Rumor, Brineybeard, Sally, Werner, Dr. Kahl, Cala Maria e Phantom Express. Em Wally e no robô, reduza o avião para passar pelos corredores; volte ao tamanho normal para causar dano.',
        'Uma nota baixa no Expert continua valendo para a conquista de dificuldade. Não tente impor S a todas as lutas. Registre cada vitória separadamente e confirme que todos os 17 chefes das três ilhas estão marcados antes de ir ao cassino.',
      ], '17 chefes base concluídos no Expert; faltam King Dice e Diabo.'),
      passo('Feche King Dice e Diabo no Expert', 'Inkwell Hell, as duas entradas finais', [
        'Selecione Expert no cassino. Use os minichefes mais familiares e complete o tabuleiro; não é necessário lutar contra os nove minichefes numa única tentativa. Depois vença King Dice.',
        'Entre em One Hell of a Time no Expert e recuse o acordo. Os ataques se sobrepõem mais: economize movimentos e use o super nas aberturas aprendidas. Termine a luta e aguarde os créditos.',
        'Confira Beat The Devil At His Own Game na plataforma. Se faltar, revise as 19 entradas do checklist Expert; as Run & Gun e o DLC não precisam ser concluídos no Expert para esta conquista. No PlayStation, termine também os demais objetivos base para obter Grand Uproar, a platina.',
      ], 'Os 28 objetivos base estão completos; no PlayStation, a platina é o 29º troféu. As 14 conquistas do DLC vêm a seguir.'),
    ]),
  capitulo('dlc-preparo', '12. DLC: Cálice, armas e 16 moedas', 'Barqueiro junto ao Mausoleum I → Ilha Tinteiro IV',
    'The Delicious Last Course precisa estar comprado e instalado. A rota base anterior funciona sem ele. Você pode antecipar este capítulo após o primeiro mausoléu para usar as armas e a Cálice no jogo base.', [
      passo('Viaje à Ilha IV e treine com Ms. Chalice', 'Barco no mapa → conversa com Cálice e Saltbaker → cartão de receita', [
        'Depois de concluir Mausoleum I, fale com o barqueiro e aceite viajar à Ilha IV. Converse com Cálice e Chef Saltbaker na padaria para entender a busca pelos ingredientes.',
        'Equipe Astral Cookie no espaço de amuleto para jogar como Ms. Chalice. Ela ocupa esse espaço, então você não combina o biscoito com Smoke Bomb ou Heart Ring. Ela tem salto duplo, parry pelo dash e rolamento invulnerável no chão.',
        'Entre no tutorial pelo cartão de receita da ilha. Faça dash contra os objetos rosas para aparar, use o rolamento passando abaixado pelos obstáculos e combine salto duplo com dash para alcançar a moeda do tutorial. Conclua e volte ao mapa.',
      ], 'Ms. Chalice aparece ao entrar numa fase com o biscoito equipado e a moeda do tutorial foi obtida.'),
      passo('Receba três moedas e ache o caminho atrás da loja', 'Praça inicial da Ilha IV → personagem com jornal → Empório do Porkrind', [
        'Fale com o personagem que segura um jornal na praça de chegada. Termine o diálogo para receber três moedas. Com a moeda do tutorial, são quatro disponíveis sem enfrentar chefes.',
        'Caminhe por trás da loja do Porkrind e siga pela passagem escondida para a esquerda, atrás da padaria. Encoste no fim do caminho para pegar a moeda secreta. Volte pelo mesmo percurso.',
        'Na loja, priorize Crackshot, cujos projéteis se dividem e buscam o alvo, e reserve uma moeda para Broken Relic quando for fazer o segredo. Heart Ring recupera vida no primeiro, terceiro e sexto parry da luta, mas não pode ser usado junto de Astral Cookie.',
      ], 'Cinco moedas externas ao torneio obtidas: uma do tutorial, três do jornal e uma da passagem.'),
      passo('Peões e Cavalo: use apenas parry', 'Escada que desce do céu → The King’s Leap', [
        'Suba a escada da ilha e fale com o Rei. No desafio dos Peões, faça parry nas cabeças rosas até remover todas. Pule entre eles sem bater nos corpos e evite aterrissar nos que já perderam a cabeça.',
        'Pegue a recompensa e volte ao Rei para o próximo campeão quando estiver disponível. Contra o Cavalo, fique perto o suficiente para ele atacar. Esquive da estocada ou do salto e faça parry no penacho rosa quando ele estiver exposto após o golpe.',
        'Não tente vencer atirando: armas e amuletos comuns não resolvem esses desafios. Ms. Chalice pode usar seu dash-parry, mas pratique a distância. Pegue cada recompensa no retorno ao Rei; os dois primeiros campeões rendem duas moedas cada.',
      ], 'Peões e Cavalo vencidos; quatro moedas de recompensa coletadas.'),
      passo('Bispo, Torre e Rainha: termine os cinco campeões', 'The King’s Leap, desafios seguintes', [
        'Contra o Bispo, atravesse as velas acesas para apagá-las. Quando todas apagarem, faça parry na cabeça rosa. Desvie dos sinos e repita a sequência até vencer. Pegue as duas moedas.',
        'Contra a Torre, faça parry nas cabeças rosas lançadas em sua direção para rebatê-las e causar dano. Ajuste o lado do contato para enviá-las ao alvo; salte os riscos que cruzam o chão. Pegue mais duas moedas.',
        'Contra a Rainha, faça parry no mecanismo rosa dos canhões para disparar quando ela estiver na linha do tiro. Desvie das joias e escolha o canhão com melhor ângulo. Pegue as três moedas finais. Os cinco campeões somam 11, e com as cinco da ilha você obtém 16. Se o caminho até a escada seguinte estiver bloqueado, avance nos chefes dos ingredientes e retorne ao torneio conforme abrir os caminhos.',
      ], 'Checkmate desbloqueia. As 16 moedas do DLC pagam seus cinco itens de loja; o Gauntlet não dá moedas novas.'),
    ], true),
  capitulo('dlc-chefes', '13. Ilha IV: os cinco ingredientes e o chef', 'Entradas de chefes da Ilha IV → padaria',
    'Vença no Regular para obter os ingredientes. A nota S do DLC pede Expert em uma luta, não em todos os seis chefes.', [
      passo('Moonshine Mob: espere o nocaute verdadeiro', 'Bootlegger Boogie, toca da gangue', [
        'Com Crackshot e Spread, atire na aranha e troque de andar para desviar dos insetos e das bombas. Não fique parado entre um inimigo que vem da lateral e uma bomba prestes a explodir.',
        'Na dançarina, o feixe giratório muda de estado: atravesse quando estiver seguro, acompanhe a rotação quando estiver perigoso. Observe as cores do aparelho e tenha um andar de saída.',
        'Contra o tamanduá, acompanhe a tromba e troque de andar antes de sua passagem. A primeira placa de nocaute é falsa: continue atento ao caracol que aparece depois e atire nele para encerrar de verdade.',
      ], 'A tela de resultado e o ingrediente aparecem após o caracol, não após o falso nocaute.'),
      passo('Esther Winchester: faça uma tentativa sem matar os ajudantes', 'High-Noon Hoopla, saloon, fase de avião', [
        'Atire na vaca e evite destruir os pequenos ajudantes voadores na primeira fase se estiver buscando The High Hat. Para essa tentativa, use tiros direcionados e não use ataques de área; pode repetir no Simple depois. O contrato da campanha exige Regular.',
        'Na fase do aspirador, saia da linha dos objetos puxados e depois desvie do cofre e das moedas arremessadas. Quando Esther vira carne enlatada, acompanhe a abertura das latas, sem se prender na borda.',
        'Na parte final, passe pelos vãos entre as correntes de salsicha e continue atirando. Miniavião ajuda a corrigir posição. Para The High Hat, confirme o desbloqueio depois do resultado; se destruiu um ajudante, refaça a tentativa separada.',
      ], 'Ingrediente obtido no Regular; The High Hat exige a vitória sem matar os ajudantes, confirmada na plataforma.'),
      passo('Glumstone: as plataformas também são armadilhas', 'Gnome Way Out, montanha do gigante', [
        'Atire no gigante enquanto evita os gnomos nas plataformas. Olhe os espinhos e as mãos que surgem antes de descer ao chão. Afaste-se do lugar indicado pelo gigante quando ele levantar a criatura ou soltar animais.',
        'Nos fantoches, observe a bola sendo passada entre as mãos e os gnomos que sobem. Fique com espaço de salto para o arremesso seguinte, em vez de seguir a bola pela arena inteira.',
        'Dentro do estômago, salte entre as plataformas que afundam. Faça parry no sino rosa quando precisar recuperá-las e atire no alvo central. Confira onde pousar antes do dash da Cálice para não atravessar a plataforma e cair.',
      ], 'Gnome Way Out concluído no Regular e ingrediente registrado.'),
      passo('Mortimer Freeze: treine para o S do DLC', 'Snow Cult Scuffle, região de neve', [
        'Na primeira parte, atire em Mortimer e desvie da baleia, dos cartões e dos pequenos inimigos de gelo. Use as oportunidades rosas sem cruzar a trajetória do chefe.',
        'No boneco de neve, leia se ele vai rolar pelo chão ou saltar e atravesse no intervalo. Desvie dos cubos que se partem em projéteis menores e mantenha distância antes da transformação.',
        'Na forma de balde, siga o circuito de plataformas. Esquive dos projéteis e faça parries seguros enquanto continua atirando. Use esta luta como candidata ao S depois de conhecer os padrões; não precisa obtê-lo na primeira visita.',
      ], 'Ingrediente obtido. Para S depois, repita no Expert e confira vida, tempo, parries e especiais no resultado.'),
      passo('The Howling Aces: acompanhe a tela, não a intuição', 'Doggone Dogfight, avião no campo', [
        'Você fica sobre um avião e move a plataforma ao andar. Atire no buldogue e desvie dos ossos e bolas de tênis, sem abandonar a borda quando o avião inclina.',
        'Contra os quatro filhotes, ataque um de cada vez quando houver alinhamento. Deixe espaço para os projéteis que atravessam a tela e use o salto duplo da Cálice para corrigir a aterrissagem.',
        'Na comandante, a câmera gira. Observe onde está a plataforma depois de cada giro e faça movimentos curtos antes de saltar. Olhe a indicação dos lasers; não mantenha um comando de direção pressionado durante a rotação sem conferir o novo chão.',
      ], 'Os cinco ingredientes estão reunidos; A Vacation in the Wilds aparece e a padaria libera o confronto final.'),
      passo('Chef Saltbaker: ataque entre as sequências de ingredientes', 'Padaria → porão → A Dish to Die For', [
        'Com os cinco ingredientes obtidos no Regular, volte à padaria e siga a cena até o porão. Comece com Crackshot para continuar causando dano enquanto esquiva dos ingredientes que cruzam a bancada.',
        'Na segunda fase, atire nos pimenteiros dos cantos para lançá-los contra Saltbaker. Mova-se após o aviso de fogo e observe o inimigo que salta pelo chão. Na arena estreita seguinte, evite os golpes da massa e espere o espaço abrir.',
        'Na subida final, pule entre as plataformas e faça parry no coração rosa quando necessário, mantendo tiros no alvo. Complete e assista ao encerramento. Compliments to the Chef confirma a missão. Refaça os seis chefes com A- ou melhor para Ranger, incluindo Saltbaker.',
      ], 'Campanha do DLC concluída. O checklist de notas contém os seis chefes, incluindo o chef final.'),
    ], true),
  capitulo('dlc-segredo', '14. Cemitério e Relíquia Divina', 'Ilha IV → pódio dos alpinistas → loja → nove túmulos',
    'A combinação do cemitério muda conforme o arquivo. Não copie uma sequência fixa de outro jogador. Compre Broken Relic antes de interagir com o enigma.', [
      passo('Leia as três pistas a partir do túmulo central', 'Pódio dos três competidores, perto da montanha', [
        'Compre Broken Relic por uma moeda na loja. Fale com os competidores na ordem da colocação: primeiro, segundo e terceiro lugar. Anote as palavras de direção nas falas, como cima, baixo, esquerda e direita.',
        'Vá ao cemitério com uma grade de três por três. Cada pista indica uma posição em relação ao túmulo central, não em relação ao túmulo que você acabou de tocar. Por exemplo: cima e direita significa canto superior direito.',
        'Interaja com os três túmulos indicados na ordem primeiro → segundo → terceiro. O túmulo central brilha quando a sequência está certa. Se não brilhar, releia os três diálogos e repita a partir da referência central. A direção pode estar escondida numa frase comum.',
      ], 'O túmulo central permite descansar e entrar no pesadelo.', { imagem: 'cemiterio.svg' }),
      passo('Venha preparado para o Anjo e Demônio', 'Túmulo central → aceitar descansar', [
        'Entre no pesadelo. O lado para o qual você olha vira o demônio perigoso; o outro vira anjo. Ao virar o personagem, os papéis mudam. Mantenha uma direção estável para aprender os disparos.',
        'Use a nuvem/plataforma para escapar das chamas e fique atento às barreiras. Trocar de direção pode converter um ataque perigoso em versão inofensiva, mas também torna o outro lado perigoso. Faça a troca de forma deliberada.',
        'Atire no demônio quando houver abertura e continue até vencer. Ao voltar, confira o amuleto: Broken Relic vira Cursed Relic. Essa relíquia começa você com pouca vida e troca as armas durante a luta; equipe só para o próximo desafio.',
      ], 'A Horrible Night To Have a Curse desbloqueia e a Relíquia Amaldiçoada está no equipamento.'),
      passo('Purifique a relíquia vencendo chefes diferentes', 'Equipamento → Cursed Relic → chefes no Regular', [
        'Equipe Cursed Relic e vença chefes diferentes no Regular ou Expert, mantendo o amuleto até o fim da luta. A troca aleatória de armas ocorre ao interromper e retomar o tiro; segure para preservar a arma enquanto for útil. Use parries para as recuperações disponíveis da relíquia.',
        'Uma rota conservadora é vencer os cinco chefes da Ilha I e depois três da Ilha II que você domina. O sistema atribui pesos por região: Ilha I vale dois pontos por chefe e Ilha II vale dois e meio; essa rota supera os 16 pontos geralmente documentados. Não conte repetição do mesmo chefe como nova contribuição.',
        'Confira a evolução do desenho da relíquia após as vitórias e a transformação em Divine Relic. Se já transformou antes de completar a lista sugerida, pare: o requisito é a transformação, não um número fixo de oito lutas. Simple não é a rota válida de purificação.',
      ], 'Divine Relic no inventário e Paladin na plataforma. Essa tarefa não exige vencer todos os chefes DLC com a relíquia.'),
    ], true),
  capitulo('dlc-final', '15. Feche as 14 conquistas do DLC', 'Ilhas I–IV e The King’s Leap',
    '100% de conquistas não é a mesma coisa que 300% no seletor de save. Não precisa concluir todos os chefes DLC no Expert; basta um S na Ilha IV para a lista.', [
      passo('Dez chefes com Ms. Chalice e o golpe final correto', 'Astral Cookie equipado → dez chefes diferentes', [
        'Equipe Astral Cookie e vença um chefe para Alive and Kicking. Para Decadent, use o checklist de dez chefes diferentes: os cinco da Ilha I e os cinco da Ilha II são uma seleção simples. Os chefes do jogo base contam; você não precisa encontrar dez na Ilha IV.',
        'Para The Latest Sensation, equipe Crackshot, Converge ou Twist-Up e vença um chefe usando a nova arma. Para evitar ambiguidade, faça a tentativa inteira com ela, dando também o golpe final.',
        'Para The Golden Touch, mantenha Cálice e equipe sua primeira Super Art. Carregue cinco cartas, enfraqueça um chefe inicial e finalize com o super alinhando o golpe ao alvo. Usar um super sem matar não garante a conquista. Repita se um tiro comum der o último dano.',
      ], 'Alive and Kicking, Decadent, The Latest Sensation e The Golden Touch confirmados.'),
      passo('A King’s Admiration: cinco campeões numa sequência', 'The King’s Leap → conversar com o Rei após os cinco campeões', [
        'Escolha o Gauntlet, o desafio de enfrentar os cinco campeões em sequência. Não confunda com repetir apenas o campeão individual. A vida é restaurada entre confrontos, mas perder reinicia a sequência.',
        'Repita os métodos do capítulo 12: cabeças dos Peões, penacho do Cavalo, velas do Bispo, cabeças rebatidas da Torre e canhões da Rainha. Não tente atirar. Escolha Cuphead ou Cálice conforme o parry que você domina.',
        'Complete os cinco sem encerrar a sequência. Se morrer na Rainha, treine-a individualmente antes de voltar ao Gauntlet. Checkmate vem dos cinco individuais; A King’s Admiration vem deste modo consecutivo. No catálogo PlayStation, o troféu deste mesmo desafio se chama Endure.',
      ], 'A King’s Admiration aparece após o quinto confronto da sequência.'),
      passo('Ranger e Cooked to Perfection: notas do DLC', 'Seis chefes da Ilha IV → Regular para A-; Expert para S', [
        'Confira A- ou superior nos seis chefes: Moonshine, Esther, Glumstone, Mortimer, Howling Aces e Saltbaker. Busque três parries, seis cartas gastas, três vidas no fim e bom tempo; o resultado decide a nota. Ranger inclui o chef final, mas não o cemitério nem os campeões do Rei.',
        'Para Cooked to Perfection, escolha um chefe DLC que você domina e selecione Expert. Mortimer é uma opção de treino porque oferece uma arena bem definida. Faça os mesmos critérios completos e confirme S na tela. Um S em chefe base não substitui o S da Ilha IV.',
        'Com Cuphead/Mugman, Heart Ring ajuda a recuperar vida nos parries; com Cálice, o biscoito ocupa o espaço do amuleto. Faça parries reais para a pontuação. Reavalie o critério que faltou em vez de refazer toda a expansão.',
      ], 'Ranger e Cooked to Perfection constam na plataforma.'),
      passo('Hearty: chegue a nove vidas numa tentativa própria', 'Equipamento → Twin Heart → mapa → cassino no Regular', [
        'Depois de concluir a campanha base, equipe Twin Heart. No mapa, gire o personagem em círculos rápidos até invocar o desejo de Djimmi, que aumenta a vida em Simple/Regular. Não use esse bônus nas tentativas de nota.',
        'Entre no cassino e confira o contador. Caso iniciar com o bônus não libere Hearty, use as casas de coração para fazer o contador chegar novamente a nove: você pode perder uma vida extra de propósito e recuperar na próxima casa de coração. Não faça isso na tentativa de Rolling Sixes.',
        'Espere a transição para a próxima luta e confira o desbloqueio. Se o bônus acabou, invoque de novo no mapa depois de terminar a campanha. Depois encerre essa tentativa e volte ao equipamento habitual para as notas.',
      ], 'O contador chegou a 9 HP durante uma luta e Hearty aparece na plataforma. O método com desejo é exclusivo das versões com a atualização do DLC.'),
      passo('Faça a conferência final por plataforma', 'Menu de conquistas da Steam/Xbox/PlayStation e listas do aplicativo', [
        'Na Steam e no Xbox, confira os 28 objetivos base e os 14 do DLC: 42 no total. No PlayStation, são 29 troféus base contando Grand Uproar, mais 14 do DLC: 43. A platina não depende do DLC.',
        'Se faltar um objetivo, abra seu cartão em Jogo base ou The Delicious Last Course e use Ver no roteiro. As marcações de checklist são lembretes: não desbloqueiam conquistas no jogo nem substituem o registro da plataforma.',
        'Na Steam, ative Iniciar platina e abra Cuphead pela mesma conta para que o cliente grave os desbloqueios. O app lê esse cache. Nos consoles, confira a lista da plataforma e mantenha seus checklists separados pelo seletor. Não apague seu save para tentar corrigir uma conquista pendente.',
      ], 'A plataforma confirma todos os objetivos. A porcentagem de save pode ser diferente, pois mede outras atividades.'),
    ], true),
];
