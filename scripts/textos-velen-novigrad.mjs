// Nomes conferidos no jogo; os textos de orientação são editoriais e mantêm suas fontes.
import localizacao from '../conteudo/localizacao-do-mapa-witcher.json' with { type: 'json' };
export const categoriasDeVelen = {
  abandoned: ['locais-abandonados', 'Locais abandonados', 'abandonado', 'Local abandonado', 'Elimine os inimigos e confira o retorno dos moradores antes de concluir este ponto.'],
  alchemy: ['servicos', 'Comércio e serviços', 'alquimista', 'Alquimista', 'Converse com o vendedor para consultar ingredientes e materiais de alquimia.'],
  armourer: ['servicos', 'Comércio e serviços', 'armeiro', 'Armeiro', 'Consulte a fabricação, os reparos e as mercadorias do armeiro. O grau do artesão limita as receitas disponíveis.'],
  armourerstable: ['servicos', 'Comércio e serviços', 'bancada', 'Bancada de armeiro', 'Interaja com a bancada para receber um bônus temporário na armadura.'],
  banditcamp: ['acampamentos', 'Acampamentos de bandidos', 'bandidos', 'Acampamento de bandidos', 'Derrote os bandidos e examine os recipientes de saque do acampamento.'],
  barber: ['servicos', 'Comércio e serviços', 'barbeiro', 'Barbeiro', 'Converse com o barbeiro para mudar o cabelo ou a barba de Geralt.'],
  blacksmith: ['servicos', 'Comércio e serviços', 'ferreiro', 'Ferreiro', 'Consulte a fabricação e os reparos de armas. O grau do ferreiro limita as receitas disponíveis.'],
  brothel: ['servicos', 'Comércio e serviços', 'bordel', 'Bordel', 'Estabelecimento com serviços e personagens. A entrada neste local não comprova a conclusão de suas missões.'],
  entrance: ['entradas', 'Entradas e cavernas', 'entrada', 'Entrada', 'Procure o acesso à caverna ou passagem subterrânea e confira os objetivos ativos no Diário.'],
  grindstone: ['servicos', 'Comércio e serviços', 'pedra-de-amolar', 'Pedra de amolar', 'Interaja com a pedra para receber um bônus temporário no dano das armas.'],
  guarded: ['tesouros', 'Tesouros', 'guardado', 'Tesouro guardado', 'Confira os inimigos, proteja-se e examine o recipiente de saque com os sentidos de bruxo.'],
  gwent: ['gwent', 'Gwent', 'gwent', 'Jogador de Gwent', 'Converse com o adversário e escolha jogar Gwent. Na primeira vitória, confira se recebeu uma carta e registre o resultado antes de marcar este ponto.'],
  harbor: ['portos', 'Portos', 'porto', 'Porto', 'Ponto de acesso a embarcações. Confira se há um barco disponível antes de planejar a travessia.'],
  herbalist: ['servicos', 'Comércio e serviços', 'herbalista', 'Herbalista', 'Converse com o herbalista para consultar ingredientes, fórmulas e outros produtos disponíveis.'],
  hidden: ['tesouros', 'Tesouros', 'escondido', 'Tesouro escondido', 'Examine os corpos, documentos e recipientes próximos. Leia as pistas recolhidas e acompanhe a caça ao tesouro no Diário.'],
  innkeep: ['servicos', 'Comércio e serviços', 'taverna', 'Taverna', 'Procure o responsável pela taverna e consulte o estoque. Quando houver cartas à venda, confira cada compra no checklist de Gwent.'],
  monsterden: ['tocas', 'Tocas de monstros', 'toca', 'Toca de monstros', 'Investigue a toca com os sentidos de bruxo, confira o nível dos inimigos e procure o saque.'],
  monsternest: ['ninhos', 'Ninhos de monstros', 'ninho', 'Ninho de monstros', 'Derrote os monstros e leve uma bomba compatível, como Samum. Interaja com o ninho e confirme sua destruição.'],
  notice: ['quadros-de-avisos', 'Quadros de avisos', 'quadro', 'Quadro de avisos', 'Leia os avisos para descobrir atividades e contratos. Marcar este ponto registra sua visita ao quadro, sem concluir os contratos encontrados.'],
  pid: ['pessoas-em-perigo', 'Pessoas em perigo', 'pessoa-em-perigo', 'Pessoa em perigo', 'Derrote os guardas, procure a chave nos corpos e liberte o prisioneiro. Converse com ele e acompanhe seu destino.'],
  pop: ['locais-de-poder', 'Locais de Poder', 'poder', 'Local de Poder', 'Segure a interação até absorver o poder. A primeira absorção concede um ponto de habilidade; o bônus do sinal é temporário.'],
  poi: ['colecionaveis', 'Colecionáveis e descobertas', 'descoberta', 'Ponto de interesse', 'Local identificado pela fonte comunitária. Consulte os objetivos do Diário; a fonte não fornece instruções adicionais para este ponto.'],
  shopkeeper: ['servicos', 'Comércio e serviços', 'comerciante', 'Comerciante', 'Converse com o comerciante e confira seu estoque antes de continuar.'],
  signpost: ['viagem', 'Viagem rápida', 'placa', 'Placa de viagem rápida', 'Aproxime-se para descobrir a placa. Use uma placa já conhecida para viajar a outra.'],
  smugglers: ['tesouros', 'Tesouros', 'contrabandistas', 'Esconderijo de contrabandistas', 'Procure os recipientes de saque próximos à água. Observe o fôlego e os monstros antes de mergulhar.'],
  spoils: ['tesouros', 'Tesouros', 'despojos', 'Despojos de guerra', 'Procure os recipientes de saque na água e volte à superfície entre os mergulhos para recuperar o fôlego.'],
};

export const nomesDosLocais = {
  hierarchSquare: 'Praça do Hierarca', southernGate: 'Portão Sul', oxenfurtGate: 'Portão de Oxenfurt',
  stGregorysBridge: 'Ponte de São Gregório', electorsSquare: 'Praça dos Eleitores', tretogorGate: 'Portão de Tretogor',
  gateOfTheHierarch: 'Portão do Hierarca', gloryGate: 'Portão da Glória', portsideGate: 'Portão do Porto', novigradDocks: 'Docas de Novigrad',
  arette: 'Arette', sevenCatsInn: 'Taverna Sete Gatos', sarrasinGrange: 'Granja Sarrasin', yantra: 'Yantra', isolatedHut: 'Cabana Isolada',
  honeyfillMeadworks: 'Hidromelaria Honeyfill', martinFeuillesFarmstead: 'Fazenda de Martin Feuille', winespringGrange: 'Granja Winespring',
  moldavieResidence: 'Residência Moldavie', cavern: 'Caverna', alness: 'Alness', wheatFields: 'Campos de Trigo',
  vegelbudResidence: 'Residência Vegelbud', carsten: 'Carsten', temerianPartisanHideout: 'Esconderijo dos Partidários Temerianos',
  estTayiar: 'Est Tayiar', herbalistsHut: 'Cabana do Herbalista', aeramasAbandonedManor: 'Mansão Abandonada de Aeramas',
  crossroads: 'Encruzilhada', gustfieldsFarm: 'Fazenda Gustfields', dancingWindmill: 'Moinho Dançante', loggersHut: 'Cabana dos Lenhadores',
  lighthouse: 'Farol', cunnyOfTheGoose: 'Taverna da Gansa', drahimCastle: 'Castelo Drahim', widowsGrotto: 'Gruta das Viúvas',
  ursten: 'Ursten', luciansWindmill: 'Moinho de Lucian', eternalFireChapel: 'Capela do Fogo Eterno', borderPost: 'Posto de Fronteira',
  novigradGate: 'Portão de Novigrad', westernGate: 'Portão Oeste', oxenfurtHarbor: 'Porto de Oxenfurt',
  stonecuttersSettlement: 'Assentamento dos Canteiros', whiteEagleFort: 'Forte da Águia Branca', codgersQuarry: 'Pedreira dos Velhos',
  hindhold: 'Hindhold', ferryStation: 'Estação da Balsa', hangedMansTree: 'Árvore do Enforcado', devilsPit: 'Fosso do Diabo',
  mulbrydale: 'Mulbrydale', innAtTheCrossroads: 'Taverna da Encruzilhada', harpyFeedingGround: 'Área de Alimentação das Harpias',
  lornruk: 'Lornruk', heatherton: 'Heatherton', abandonedTower: 'Torre Abandonada', isolatedShack: 'Barraco Isolado',
  blackbough: 'Galho Negro', hangmansAlley: 'Beco do Carrasco', crowsPerch: 'Poleiro do Corvo', boatmakersHut: 'Cabana dos Barqueiros',
  refugeesCamp: 'Acampamento de Refugiados', coastOfWrecks: 'Costa dos Naufrágios', midcopse: 'Midcopse', wastrelManor: 'Mansão Wastrel',
  banditsCamp: 'Acampamento de Bandidos', oreton: 'Oreton', forestHut: 'Cabana na Floresta', wolvenGlade: 'Clareira dos Lobos',
  burnedRuins: 'Ruínas Queimadas', trollBridge: 'Ponte do Troll', claywich: 'Claywich', drudge: 'Drudge', condyle: 'Condyle', duenHen: 'Duen Hen',
  fykeIsle: 'Ilha Fyke', byways: 'Byways', frischlow: 'Frischlow', olenasGrove: 'Bosque de Olena', roadToBaldMountain: 'Estrada da Montanha Careca',
  destroyedBastion: 'Bastião Destruído', crossroadsVillage: 'Encruzilhada da Aldeia', nilfgaardianArmyGroupCenterCamp: 'Acampamento Nilfgaardiano do Grupo Central',
  houseOfRespite: 'Casa do Repouso', kimboltWay: 'Caminho de Kimbolt', theOrphansOfCrookbackBog: 'Órfãos do Pântano Retorcido',
  ruinedTower: 'Torre em Ruínas', ancientOak: 'Carvalho Antigo', downwarren: 'Downwarren', dragonslayersGrotto: 'Gruta do Matador de Dragões',
  reardonManor: 'Mansão Reardon', benek: 'Benek', toderas: 'Toderas', lurtch: 'Lurtch', lindenvale: 'Lindenvale', maraudersBridge: 'Ponte dos Saqueadores', grotto: 'Gruta',
};

const papeisDeGwent = {
  shopkeeper: 'Comerciante', bookMerchant: 'Livreiro', crippledKate: 'Kate Aleijada', tournament: 'Torneio do Passiflora',
  herbalist: 'Herbalista', innkeeper: 'Taverneiro', merchant: 'Mercador', blacksmith: 'Ferreiro', banker: 'Banqueiro',
  fishmonger: 'Peixeiro', loanShark: 'Agiota', alchemist: 'Alquimista', armorer: 'Armeiro', quartermaster: 'Intendente',
  bloodyBaron: 'Barão Sanguinário', yoana: 'Yoana', player: 'Jogador',
};
const nomesEspecificos = {
  'v:alchemy.pellar': 'O pellar · alquimista', 'v:armourer.yoana': 'Yoana · armeira mestre', 'v:blacksmith.hattori': 'Hattori · ferreiro mestre',
  'v:brothel.popup.crippledKate': 'Kate Aleijada · bordel', 'v:brothel.popup.passiflora': 'Passiflora · bordel',
  'v:poi.label.triss': 'Residência de Triss', 'v:poi.label.dandelionAndZoltan': 'Residência de Dandelion e Zoltan',
  'v:poi.label.vilmeriusHospital': 'Hospital Vilmerius', 'v:poi.label.keira': 'Residência de Keira Metz',
  'v:shopkeeper.label.anselm': 'Anselm · comerciante', 'v:shopkeeper.label.banker': 'Banqueiro', 'v:shopkeeper.label.bookMerchant': 'Livreiro',
  'v:shopkeeper.label.clothingMerchant': 'Vendedor de roupas', 'v:shopkeeper.label.fishmonger': 'Peixeiro', 'v:shopkeeper.label.keira': 'Keira Metz · loja',
  'v:shopkeeper.label.loanShark': 'Agiota', 'v:shopkeeper.label.quartermaster': 'Intendente', 'v:shopkeeper.label.shopkeeper': 'Comerciante',
  'v:shopkeeper.label.wanderingMerchant': 'Comerciante itinerante',
  'v:innkeep.inns.theGoldenSturgen': 'Taverna Esturjão Dourado', 'v:innkeep.inns.passiflora': 'Passiflora',
  'v:innkeep.inns.theNowhere': 'Taverna Lugar Nenhum', 'v:innkeep.inns.rosemaryAndThyme': 'Alecrim e Tomilho',
  'v:innkeep.inns.sevenCatsInn': 'Taverna Sete Gatos', 'v:innkeep.inns.theKingfisher': 'Taverna Guarda-Rios',
  'v:innkeep.inns.cunnyOfTheGoose': 'Taverna da Gansa', 'v:innkeep.inns.theAlchemy': 'Taverna Alquimia',
  'v:innkeep.inns.innAtTheCrossroads': 'Taverna da Encruzilhada',
};

const nomesEspecificosAnteriores = { ...nomesEspecificos };
Object.assign(nomesEspecificos, {
  'v:alchemy.pellar': 'Adivinho · alquimista',
  'v:innkeep.inns.theGoldenSturgen': localizacao.nomes['The Golden Sturgeon'].texto,
  'v:innkeep.inns.theNowhere': localizacao.nomes['The Nowhere'].texto,
  'v:innkeep.inns.rosemaryAndThyme': localizacao.nomes['Rosemary and Thyme'].texto,
  'v:innkeep.inns.theKingfisher': localizacao.nomes['The Kingfisher'].texto,
  'v:innkeep.inns.theAlchemy': localizacao.nomes['The Alchemy'].texto,
  'v:innkeep.inns.sevenCatsInn': localizacao.locais.sevenCatsInn.texto,
  'v:innkeep.inns.cunnyOfTheGoose': localizacao.locais.cunnyOfTheGoose.texto,
  'v:innkeep.inns.innAtTheCrossroads': localizacao.locais.innAtTheCrossroads.texto,
});

const descricoesDosLocais = {
  'v:poi.label.triss': 'Casa de Triss em Novigrad. Acompanhe as missões da feiticeira pelo Diário. No baile dos Vegelbud, salve antes de entrar e vença as três partidas de Gwent antes de seguir com Triss.',
  'v:poi.label.dandelionAndZoltan': 'Procure Zoltan no Alecrim & Tomilho para Um jogo perigoso. Salve antes da entrega final e escolha as cartas como recompensa. A presença dos personagens depende do avanço da história.',
  'v:poi.label.keira': 'Cabana de Keira, na região de Centrobosque. Siga a sequência da feiticeira no Diário. Em Pelo avanço da aprendizagem, salve antes da conversa na torre e proponha que ela vá para Kaer Morhen.',
  'v:poi.label.vilmeriusHospital': 'Hospital Vilmerius, em Novigrad. Durante Pecados carnais, siga o Diário para investigar o necrotério; o acesso à investigação depende da missão. Este ponto é uma referência do edifício.',
};

const estoquesDaFonte = {
  aeramasTrinketMerchant: 'Vende materiais de alquimia, objetos relacionados à mansão de Aeramas e Poção de Restituição.',
  alchemyAndFood: 'Vende materiais de alquimia e comida.', alchemyAndRunes: 'Vende pedras rúnicas e materiais de alquimia.',
  alchemyFoodAndDrink: 'Vende materiais de alquimia, comida e bebida.', alchemyRecipesAndClearance: 'Vende materiais, fórmulas de alquimia e Poção de Restituição.',
  armourAndCraftingSupplies: 'Vende armaduras e materiais de fabricação.', banker: 'Permite trocar moedas estrangeiras e solicitar um empréstimo.',
  blindersMerchant: 'Vende antolhos para corridas.', bookMerchant: 'Compra e vende livros.', clothingMerchant: 'Vende roupas e máscaras.',
  craftingSupplies: 'Vende materiais de fabricação.', craftingSuppliesFoodAndWeapons: 'Vende materiais de fabricação, comida e armas.',
  disappearingDrinksMerchant: 'Vende bebidas e pode deixar o local depois do avanço da história do Barão.', drinksAndSaddlebags: 'Vende bebidas e alforjes.',
  emptyBottlesMerchant: 'Vende garrafas vazias.', fishmonger: 'Vende peixes.', foodAndDrink: 'Vende comida e bebida.',
  gemDustWeaponsFoodAndDrink: 'Vende pó de gemas para fabricação, armas, comida e bebida.', gwentAndCrafting: 'Vende cartas de Gwent e materiais de fabricação.',
  gwentAndDrinks: 'Vende cartas de Gwent e bebidas.', gwentFoodAndDrink: 'Vende cartas de Gwent, comida e bebida.',
  gwentAndJewellery: 'Vende cartas de Gwent e joias usadas como materiais de fabricação.', kingfOfBeggarsMerchant: 'Vende materiais de fabricação, armas e alforjes zerrikanianos.',
  paintMerchant: 'Vende tinta para missão, peles e bebidas.', runesAlchemyAndFood: 'Vende pedras rúnicas, materiais de alquimia e comida.',
  runesAndAlchemy: 'Vende pedras rúnicas e materiais de alquimia.', uselessMerchant: 'Consulte o estoque disponível; a fonte não destaca produtos específicos.',
  weaponsAndCraftingSupplies: 'Vende armas e materiais de fabricação.', windmillMerchant: 'Mercador itinerante entre o Moinho de Lucian e o Portão do Porto. Vende runas, materiais de alquimia e comida.',
};

const instrucoesDosDiagramas = {
  'silversword.feline.standard': 'Nas ruínas de Est Tayiar, procure atrás da parede que pode ser quebrada.',
  'silversword.feline.enhanced': 'Suba ao andar superior do prédio pela escada do lado do Portão de Oxenfurt.',
  'silversword.feline.superior': 'Na caverna, procure na prateleira de pedra à direita, atrás das estalagmites quebráveis.',
  'steelsword.feline.standard': 'Entre no Castelo Drahim e desça a escada.',
  'steelsword.feline.enhanced': 'Na caverna, procure atrás do pequeno muro de pedra à esquerda.',
  'steelsword.feline.superior': 'Vá ao fundo da caverna e examine o baú sobre a plataforma de madeira.',
  'steelsword.griffin.standard': 'Procure perto do ninho de monstros.',
  'steelsword.ursine.mastercrafted': 'No fundo da caverna sem marcador próprio, procure atrás do pilar de pedra.',
  'steelsword.wolven.mastercrafted': 'Procure no porão do navio afundado e cuide do fôlego ao mergulhar.',
  'silversword.wolven.enhanced': 'Desça para o interior da caverna.', 'boots.wolven.enhanced': 'Desça para o interior da caverna.',
  'silversword.wolven.mastercrafted': 'Procure perto do tesouro escondido.',
  'armor.feline.enhanced': 'Procure no topo da Mansão Abandonada de Aeramas.',
  'armor.griffin.standard': 'Entre na Gruta do Matador de Dragões.', 'armor.griffin.enhanced': 'Procure perto do troll no Forte da Águia Branca.',
  'armor.wolven.enhanced': 'Procure debaixo d’água e cuide do fôlego.', 'armor.wolven.mastercrafted': 'Examine o baú dentro do poço.',
  'gauntlets.feline.enhanced': 'Procure no interior do poço da Pedreira dos Velhos.',
};

export function tituloDeVelen(tipo, entrada, usarNomesConferidos = true) {
  const chave = entrada.popupTitle ?? entrada.label;
  const nomes = usarNomesConferidos ? nomesEspecificos : nomesEspecificosAnteriores;
  if (nomes[chave]) return nomes[chave];
  if (tipo === 'signpost') return `Viagem rápida · ${usarNomesConferidos ? localizacao.locais[chave.split('.').at(-1)].texto : nomesDosLocais[chave.split('.').at(-1)]}`;
  if (tipo === 'pop') {
    const sinal = chave.match(/signs\.(\w+)/)?.[1];
    return `Local de Poder · ${sinal[0].toUpperCase()}${sinal.slice(1)}`;
  }
  if (tipo === 'gwent') return `Gwent · ${papeisDeGwent[chave.split('.').at(-1)] ?? 'Jogador'}`;
  if (chave.startsWith('poi.popup.witcherGear.')) {
    const [, , , equipamento, escola, nivel] = chave.split('.');
    const nomeOficial = localizacao.equipamentos[chave.replace('poi.popup.witcherGear.', '')];
    if (usarNomesConferidos && nomeOficial) return `Diagrama · ${nomeOficial.texto}`;
    const equipamentos = { silversword: 'Espada de prata', steelsword: 'Espada de aço', crossbow: 'Besta', armor: 'Armadura', boots: 'Botas', gauntlets: 'Manoplas', trousers: 'Calças' };
    const escolas = { feline: 'Gato', griffin: 'Grifo', ursine: 'Urso', wolven: 'Lobo' };
    const plural = ['boots', 'gauntlets', 'trousers'].includes(equipamento);
    const niveis = { standard: '', enhanced: plural ? ' aprimoradas' : ' aprimorada', superior: plural ? ' superiores' : ' superior', mastercrafted: ' de mestre' };
    return `${equipamentos[equipamento]}${niveis[nivel] ?? ''} · Escola do ${escolas[escola]}`;
  }
  const grau = chave.includes('labelMaster') ? ' mestre' : chave.includes('labelJourneyman') ? usarNomesConferidos ? ' experiente' : ' profissional' : chave.includes('labelAmateur') ? ' amador' : '';
  return categoriasDeVelen[tipo][3] + grau;
}

export function descricaoDeVelen(tipo, entrada, referencia = '') {
  const original = entrada.popup ?? '';
  if (referencia === 'pid[3]') return 'Liberte o comerciante de Arginas (Claywich): derrote os bandidos, recolha a chave e abra a jaula. Depois volte à aldeia, espere a chegada do vendedor e confira suas cartas de Gwent.';
  if (original.includes('v:misc.locations.banditsCamp')) return 'Este comerciante de Arginas (Claywich) precisa ser libertado na ilha a leste da aldeia. Depois do resgate, espere seu retorno e confira as cartas à venda e a partida de Gwent. Consulte o passo de resgate no guia.';
  let texto = categoriasDeVelen[tipo][4];
  if (descricoesDosLocais[entrada.label]) return descricoesDosLocais[entrada.label];
  const estoque = Object.entries(estoquesDaFonte).sort(([primeiro], [segundo]) => segundo.length - primeiro.length)
    .find(([chave]) => original.includes(`v:shopkeeper.desc.${chave}`));
  if (estoque) texto = `${estoque[1]} Confira a disponibilidade na sua partida.`;
  if (tipo === 'poi' && entrada.popupTitle?.startsWith('poi.popup.witcherGear.')) {
    const caminho = entrada.popupTitle.replace('poi.popup.witcherGear.', '');
    texto = `${instrucoesDosDiagramas[caminho] ?? 'Procure o diagrama ou equipamento indicado neste ponto.'} Examine os recipientes com os sentidos de bruxo e confira a coleta no inventário ou nas receitas.`;
  }
  if (original.includes('v:blacksmith.hattoriQuest')) texto += ' Conclua a missão de Hattori para liberar os serviços de mestre.';
  if (original.includes('v:armourer.yoanaQuest') || original.includes('Master Armorers')) texto += ' A fonte condiciona o acesso à conclusão da missão dos mestres armeiros.';
  if (estoque?.[0] !== 'disappearingDrinksMerchant' && /v:gwent.desc.(warn|quest)|v:misc.disappearingTrader/.test(original)) texto += ' Este personagem pode deixar o local com o avanço da história; resolva suas compras e partidas antes de prosseguir.';
  if (original.includes('v:misc.rescue') || original.includes('v:misc.rescuedMerchant')) texto += ' Este serviço depende do resgate do personagem em um evento de Pessoa em Perigo.';
  if (original.includes('v:misc.liberated')) texto += ' O comerciante aparece depois de libertar o local abandonado.';
  if (original.includes('v:misc.wanderingInTheDark')) texto += ' O acesso está ligado à missão que leva Geralt às ruínas com Keira Metz.';
  if (original.includes('v:misc.baldMountain')) texto += ' Este ponto depende do acesso à Montanha Careca durante a história.';
  if (entrada.popupTitle === 'v:gwent.popup.tournament') texto = 'Salve antes de se inscrever em Jogo grande, no Passiflora. Reforce o baralho e vença as quatro partidas para obter os líderes; uma derrota impede completar a sequência.';
  if (entrada.popupTitle === 'v:gwent.popup.bloodyBaron') texto += ' Desafie o Barão enquanto estiver disponível. Se já partiu, consulte a alternativa nos aposentos dele e no Diário.';
  if (/gwent/i.test(original) && tipo !== 'gwent' && tipo !== 'innkeep' && !estoque) texto += ' A fonte também registra cartas de Gwent à venda; confira o estoque e o checklist.';
  const niveis = [...original.matchAll(/lvl\s+(\d+(?:-\d+)?)/g)].map((resultado) => resultado[1]);
  if (niveis.length) texto += ` A fonte registra inimigos de nível ${[...new Set(niveis)].join(' e ')}; confirme a dificuldade na sua partida.`;
  return texto;
}

// Relações explícitas da fonte com personagens e objetivos já descritos no roteiro.
export function vinculoDeVelen(entrada, referencia = '') {
  if (referencia === 'pid[3]' || entrada.popup?.includes('v:misc.locations.banditsCamp')) return { capitulo: 'velen', passo: 3, listas: ['gwent-risco'], itens: ['gwent-claywich'] };
  if (entrada.popupTitle === 'v:gwent.popup.bloodyBaron') return { capitulo: 'velen', passo: 1, listas: ['gwent-risco'], itens: ['gwent-barone'] };
  if (entrada.label === 'v:poi.label.keira') return { capitulo: 'velen', passo: 2, listas: ['aliados-kaer-morhen'] };
  if (entrada.label === 'v:poi.label.triss') return { capitulo: 'novigrad', passo: 2, listas: ['aliados-kaer-morhen'] };
  if (entrada.label === 'v:poi.label.dandelionAndZoltan') return { capitulo: 'novigrad', passo: 3, listas: ['gwent-risco'], itens: ['gwent-zoltan-isengrim', 'gwent-zoltan-natalis', 'gwent-zoltan-fringilla'] };
  if (entrada.popupTitle === 'v:gwent.popup.tournament') return { capitulo: 'novigrad', passo: 5, listas: ['gwent-torneio-passiflora'] };
  return undefined;
}
