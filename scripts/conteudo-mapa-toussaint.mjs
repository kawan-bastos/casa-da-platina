// Adaptação editorial dos dados fixados; não executa no computador do jogador.
import { categoriasDeVelen } from './textos-velen-novigrad.mjs';
import localizacao from '../conteudo/localizacao-mapa-toussaint.json' with { type: 'json' };
import cartas from '../conteudo/cartas-de-gwent.json' with { type: 'json' };

export const categoriasDeToussaint = {
  ...Object.fromEntries(Object.entries(categoriasDeVelen).filter(([tipo]) => !['armourer', 'armourerstable'].includes(tipo))),
  armorer: categoriasDeVelen.armourer, armorerstable: categoriasDeVelen.armourerstable,
  boat: ['barcos', 'Barcos', 'barco', 'Barco', 'Procure a embarcação junto à margem. A presença depende do estado do barco; marcar o ponto não registra uma viagem.'],
  contract: ['contratos', 'Contratos', 'contrato', 'Contrato', 'Leia o aviso ou converse com o contratante. Siga a investigação no Diário e confira a entrega antes de marcar este ponto.'],
  event: ['eventos', 'Encontros', 'encontro', 'Encontro', 'Observe o encontro e converse com os envolvidos antes de agir. A presença pode depender da campanha; confira o resultado no jogo antes de marcar o ponto.'],
  hansebase: ['acampamentos', 'Acampamentos de bandidos', 'base-hanseatica', 'Base hanseática', 'Derrote os bandidos e seu líder para libertar a base. As fogueiras de sinalização podem trazer reforços. Confira o encerramento no Diário e retorne ao camerlengo quando houver recompensa pendente.'],
  kid: ['pessoas-em-perigo', 'Pessoas em perigo', 'cavaleiro-em-apuros', 'Cavaleiro errante em apuros', 'Ajude o cavaleiro a vencer os bandidos e converse com ele após a luta. Confira a tarefa em Cavaleiro de aluguel antes de buscar a recompensa com o camerlengo.'],
  scavengerhunt: ['colecionaveis', 'Colecionáveis e descobertas', 'diagrama', 'Diagrama de grão-mestre', 'Recolha as receitas e confira cada peça na fabricação antes de marcar a coleta.'],
  sidequest: ['missoes', 'Missões', 'missao', 'Missão secundária', 'Procure o aviso ou contato que inicia a missão neste ponto. Siga os objetivos no Diário, salve antes de escolhas e confira a conclusão. O início publicado pode ser um quadro de avisos, não o destino final da atividade.'],
  signalfire: ['acampamentos', 'Acampamentos de bandidos', 'fogueira-sinalizacao', 'Fogueira de sinalização', 'Ponto de alerta usado pelos bandidos da base hanseática. Impeça que os inimigos peçam reforços durante o ataque. A marcação é manual e não confirma a derrota do líder.'],
  stash: ['servicos', 'Comércio e serviços', 'bau-pessoal', 'Baú pessoal · Corvo Bianco', 'Use o baú em Corvo Bianco para guardar equipamentos após receber acesso à propriedade. Não é um recipiente de saque; marcar o ponto registra apenas que você encontrou o serviço.'],
  treasure: ['tesouros', 'Tesouros', 'recipiente', 'Recipiente de saque', 'Examine o recipiente com os sentidos de bruxo e recolha o saque. Este marcador não confirma automaticamente uma missão, receita ou conquista.'],
  treasurehunt: ['tesouros', 'Tesouros', 'caca-ao-tesouro', 'Caça ao tesouro', 'Recolha e leia o documento que inicia a busca; acompanhe os objetivos no Diário. Este ponto pode representar a pista inicial, não o recipiente final.'],
  vineyardinfestation: ['infestacoes-vinhedos', 'Infestações nos vinhedos', 'infestacao-vinhedo', 'Infestação no vinhedo', 'Elimine a infestação e os inimigos associados ao vinhedo. Confira os objetivos de Guerra dos Vinhos; resolver este local não conclui toda a cadeia nem determina sozinho a propriedade beneficiada.'],
};
export const iconesDeToussaint = { armorer: 'armourer', armorerstable: 'armourerstable', event: 'sidequest',
  hansebase: 'banditcamp', kid: 'pid', scavengerhunt: 'poi', signalfire: 'banditcamp', stash: 'hidden',
  treasure: 'hidden', treasurehunt: 'hidden', vineyardinfestation: 'monsternest' };
export function nomeDeToussaint(chave) {
  const nome = localizacao.textos[chave]?.texto;
  if (!nome) throw new Error(`Nome de Toussaint sem adaptação: ${chave}`);
  return nome;
}
const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/u, '');
function itemDaCarta(chave) {
  const carta = cartas.find(([original, , , grupo]) => original === chave && grupo === 'Blood and Wine');
  if (!carta) throw new Error(`Carta de Toussaint ausente do checklist: ${chave}`);
  return `gwent-cartas-${normalizar(carta[2])}-${normalizar(carta[3])}-${normalizar(carta[0])}`;
}
// As cópias mantêm a numeração do checklist anterior, conferida pela identidade do vendedor.
const recompensasDeGwent = {
  tourneyInnkeepGwent: ['War Longship (3 de 3)', 'taverneiro do terreno do torneio'],
  beauclairHerbalistGwent: ['Mardroeme (2 de 3)', 'herbalista de Beauclair'],
  isabelleGwent: ['Mardroeme (3 de 3)', 'Madame Isabelle'],
  butcherGwent: ['Skellige Storm (3 de 3)', 'açougueiro de Beauclair'],
  tourneyArmorerGwent: ['Skellige Storm (1 de 3)', 'armeiro do terreno do torneio'],
  tourneyBarberGwent: ['Skellige Storm (2 de 3)', 'barbeiro do terreno do torneio'],
  tourneyBlacksmithGwent: ['Young Berserker (2 de 3)', 'ferreiro do terreno do torneio'],
  barrelandbungInnkeepGwent: ['Cerys', 'taverneiro de Flovive'],
  ravelloHerbalistGwent: ['Clan Brokvar Archer (3 de 3)', 'herbalista do Vinhedo Castel Ravello'],
  dupontMerchantGwent: ['Clan Dimun Pirate', 'mercador de pinturas de Beauclair'],
  francollartsArmorerGwent: ['Clan Drummond Shield Maiden (3 de 3)', 'armeiro de Francollarts'],
  cockatriceInnkeepGwent: ['Clan Drummond Shield Maiden (2 de 3)', 'taverneiro da estalagem da Cocatriz'],
  pheasantryInnkeepGwent: ['Draig Bon-Dhu', 'taverneiro de O Faisão'],
  scarletInnkeepGwent: ['Ermion', 'taverneiro da estalagem Cardeal Escarlate'],
  beauclairArmorerGwent: ['Kambi', 'armeiro de Beauclair'],
  ducalGwent: ['King Bran', 'camerlengo ducal'],
  perfumeryMerchantGwent: ['Light Longship (3 de 3)', 'mercador da perfumaria'],
  wineryInnkeepGwent: ['Olaf', 'sommelier da vinícola A Víbora e as Joias'],
  pierreGwent: ['Young Berserker (3 de 3)', 'alfaiate Pierre'],
};
const passo = (numero, listas = [], itens = []) => ({ capitulo: 'baw-limpeza', passo: numero, listas, itens });
const escolas = { feline: ['Gato', 'diagrama-gato'], griffin: ['Grifo', 'diagrama-grifo'], ursine: ['Urso', 'diagrama-urso'],
  wolven: ['Lobo', 'diagrama-lobo'], manticore: ['Mantícora', 'diagrama-manticora'] };
const pecas = { armor: 'armadura', boots: 'botas', gauntlets: 'manoplas', trousers: 'calças', steelSword: 'espada de aço', silverSword: 'espada de prata' };
const locaisDosDiagramas = {
  grandmasterFelineArmorDiag: 'Examine o quadro na Villa Vedette para encontrar a receita.',
  grandmasterFelineDiags1: 'Procure o recipiente na toca de monstros das Covas de Brume.',
  grandmasterFelineDiags2: 'Procure o recipiente perto da fogueira de sinalização da base nas Ruínas do Palácio de Arthach.',
  grandmasterGriffinDiags1: 'Investigue o laboratório subterrâneo sob o Castelo do Monte da Garça seguindo a caça indicada por Lafargue.',
  grandmasterGriffinDiags2: 'Examine o baú sob a escada nas Ruínas do Forte Ussar.',
  manticoreArmorDiag: 'Investigue a caverna ao norte da Cabine de caça de Trastamara; examine os documentos ligados à busca de Merten.',
  manticoreGauntletsDiag: 'Procure o recipiente no lago a nordeste da Fazenda Basane; observe o fôlego ao entrar na água.',
  manticoreSilverSwordDiag: 'Explore a caverna a oeste de Beauclair seguindo os objetivos da caça de Merten.',
  manticoreSteelSwordDiag: 'Examine a cela na torre em ruínas da Prisão Bastoy.',
  manticoreDiags: 'Explore o Templo Abandonado do Profeta Lebioda e examine o recipiente da caça.',
  grandmasterUrsineDiags1: 'Procure o porão da casa arruinada em Flovive; o ponto fica abaixo da superfície.',
  grandmasterUrsineDiags2: 'Examine o corpo do bruxo na caverna a noroeste de Flovive.',
  grandmasterWolvenDiags1: 'Investigue as passagens subterrâneas das Ruínas do Palácio de Termes seguindo a caça do Lobo.',
  grandmasterWolvenDiags2: 'Procure o outro recipiente da caça nas passagens das Ruínas do Palácio de Termes.',
};
const descricoesDosContratos = {
  biggamehunter: 'Leia o aviso e encontre o conde Beledal perto da Gruta Chuchote. Acompanhe-o durante o dia e siga suas instruções para registrar os animais, evitando matá-los sem necessidade. Confira a conclusão da expedição e o convite posterior no Diário.',
  coldasice: 'Fale com Jacquette e procure François na caverna indicada. Salve antes de acompanhá-lo; deixá-lo entrar sozinho pode matá-lo. Investigue Grottore com os sentidos de bruxo e siga o bestiário para atraí-lo. Depois confira o retorno a Jacquette.',
  bovineblues: 'Investigue a vaca que caiu na Pedreira Ardaiso. Siga as pistas até o ninho nas ruínas, enfrente os draconídeos e confira o troféu e a entrega no Diário. Examine os ovos antes de sair; o estado do ninho influencia encontros posteriores.',
  tufo: 'Procure o contratante no Vinhedo Tufo e investigue o porão à noite. Examine os túneis e os rastros com os sentidos de bruxo até localizar a criatura. Após a luta, recolha o troféu, confira os objetos encontrados e volte para receber o pagamento.',
  phantoms: 'Converse com Pinastri sobre a assombração e examine os vestígios junto à cabana. Use a preparação indicada por ela para prosseguir e siga a investigação com Carpeado. Salve antes de resolver o encontro e volte à contratante quando o Diário pedir.',
};

export function conteudoDeToussaint(tipo, entrada) {
  const categoria = categoriasDeToussaint[tipo];
  let titulo = categoria[3], texto = categoria[4], guia;
  let chaveDoNome = entrada.label;
  if (['contract', 'sidequest', 'event', 'treasurehunt'].includes(tipo)) chaveDoNome = `${tipo}.${entrada.name}.label`;
  if (tipo === 'signpost') chaveDoNome = `t:signpost.${entrada.name.split(':')[1]}.label`;
  if (tipo === 'brothel') chaveDoNome = `t:brothel.${entrada.name.split(':')[1]}.label`;
  if (chaveDoNome) titulo = nomeDeToussaint(chaveDoNome);
  if (['alchemy', 'innkeep', 'shopkeeper'].includes(tipo) && entrada.extraLabel) titulo = (Array.isArray(entrada.extraLabel) ? entrada.extraLabel : [entrada.extraLabel]).map(nomeDeToussaint).join(' · ');
  if (['armorer', 'blacksmith'].includes(tipo) && entrada.extraLabel) titulo += ` · ${(Array.isArray(entrada.extraLabel) ? entrada.extraLabel : [entrada.extraLabel]).map(nomeDeToussaint).join(' · ')}`;
  if (tipo === 'innkeep') texto = 'Consulte as bebidas e os alimentos do estabelecimento. A partida de Gwent, quando disponível, possui seu próprio ponto; comprar ou visitar a taverna não registra uma vitória.';
  if (tipo === 'pop') titulo = `Local de Poder · ${nomeDeToussaint(entrada.extraLabel)}`;
  if (tipo === 'gwent') {
    const recompensa = recompensasDeGwent[entrada.id];
    if (!recompensa) throw new Error(`Adversário de Toussaint sem recompensa conferida: ${entrada.id}`);
    const carta = cartas.find(([chave]) => chave === recompensa[0]);
    titulo = `Gwent · ${recompensa[1]}`;
    texto = `Salve antes da partida com ${recompensa[1]}. Na vitória, confira ${carta[1]} no baralho de Skellige e marque a cópia vinculada. Este adversário faz parte das 19 cartas adicionais de Gwent: Nada tema, Skellige vale a pena; não é uma compra de estoque.`;
    guia = passo(5, [], [itemDaCarta(recompensa[0])]);
  }
  if (tipo === 'scavengerhunt') {
    const escola = escolas[entrada.school], itens = Array.isArray(entrada.items) ? entrada.items : [entrada.items];
    if (!escola || !locaisDosDiagramas[entrada.id] || itens.some(item => !pecas[item])) throw new Error(`Diagrama de Toussaint sem adaptação: ${entrada.id}`);
    titulo = itens.length === 1 ? `Diagrama: ${pecas[itens[0]]} ${escola[0] === 'Mantícora' ? 'da' : 'do'} ${escola[0]} · grão-mestre` : `Diagramas ${escola[0] === 'Mantícora' ? 'da' : 'do'} ${escola[0]} · grão-mestre`;
    texto = `${locaisDosDiagramas[entrada.id]} Recolha: ${itens.map(item => pecas[item]).join(', ')}. Confira cada receita na fabricação; o item do checklist da escola só deve ser marcado após reunir as seis peças, em todos os pontos correspondentes. Coletar receitas não fabrica ou equipa o conjunto.`;
    guia = passo(4, ['baw-diagramas'], [escola[1]]);
  }
  if (tipo === 'blacksmith' && entrada.master) { titulo = 'Lafargue · armeiro e ferreiro grão-mestre'; texto = 'Converse com Lafargue em Beauclair para iniciar as caçadas de grão-mestre. Ele fabrica armaduras e espadas quando você possui receitas, materiais e dinheiro. Aceitar as caçadas não confirma a coleta dos diagramas.'; guia = passo(4, ['baw-diagramas']); }
  if (tipo === 'contract') { texto = descricoesDosContratos[entrada.name]; guia = passo(7); }
  if (['hansebase', 'kid', 'signalfire'].includes(tipo)) guia = passo(7);
  if (tipo === 'hansebase') {
    const nomes = { arthach_hanse: 'Ruínas do Palácio de Arthach', foxhollow_hanse: 'Caverna dos Bandidos', montcrane_hanse: 'Castelo do Monte da Garça' };
    titulo += ` · ${nomes[entrada.id]}`;
  }
  if (tipo === 'vineyardinfestation') guia = { capitulo: 'baw-inicio', passo: 5, listas: ['baw-vinhedos'] };
  if (tipo === 'stash') guia = passo(3, ['baw-corvo-bianco']);
  if (tipo === 'poi') {
    const descricoes = {
      't:poi.ducal.label': 'Converse com o camerlengo para receber ou cobrar tarefas de Cavaleiro de aluguel. A partida que concede Rei Bran possui outro marcador. Visitar o escritório não confirma todos os serviços ou a vitória em Gwent.',
      't:poi.reginald.label': 'Descoberta opcional ligada à restauração da estátua. Resolva a missão associada antes de procurar a interação. O efeito pode variar por versão; este ponto não promete um bônus permanente ou obrigatório para a platina.',
      't:poi.haremask.label': 'Objeto opcional da caçada de A Fera de Toussaint. Examine-o conforme os objetivos ativos; ele não representa uma carta, diagrama ou requisito separado da platina.',
      't:poi.tesham.label': 'Posição de coleta do equipamento de Tesham Mutna durante a visita com Regis. Examine os recipientes ao longo do percurso antes de sair. Há outros pontos do mesmo conjunto; recolher um recipiente não confirma todas as peças.',
      't:poi.hengaidth.label': 'Posição de coleta do equipamento Hen Gaidth. O acesso às passagens depende da rota escolhida na campanha. Salve antes de decidir e consulte o guia de finais; não é um diagrama de grão-mestre nem acesso garantido em todo desfecho.',
      't:poi.cake.label': 'Descoberta opcional no laboratório da missão Vire-se e encare o estranho. Explore os portais durante a investigação; examinar este local não desenvolve automaticamente uma mutação.',
    };
    texto = descricoes[entrada.label] ?? texto;
    if (entrada.id === 'ducal') guia = passo(7);
    if (entrada.label === 't:poi.hengaidth.label') guia = { capitulo: 'baw-finais', passo: 1, listas: [] };
    if (entrada.label === 't:poi.cake.label') guia = passo(4);
  }
  if (tipo === 'sidequest') {
    if (entrada.name === 'onlyone') { texto = 'Leia o aviso de Só pode haver um em Beauclair e procure o eremita no lago Lac Célavy. Confira as cinco virtudes no checklist e complete as pendentes. Volte ao lago para o desafio e confira Aerondight no inventário; este marcador representa o início publicado, não a posição do eremita.'; guia = passo(1, ['baw-virtudes'], ['virtude-aerondight']); }
    if (entrada.name === 'facethestrange') { texto = 'Receba e leia a carta entregue pelo mensageiro em Beauclair. Dar gorjeta é uma oportunidade de generosidade. Siga a busca de Moreau no Diário, conclua a investigação do laboratório e desenvolva uma mutação no menu de personagem.'; guia = passo(4, ['baw-virtudes'], ['virtude-generosidade']); }
    if (entrada.name === 'master') { texto = 'Converse com Lafargue em Beauclair e aceite as buscas das cinco escolas. Acompanhe cada caça e confira as receitas na fabricação. Os diagramas estão distribuídos por vários recipientes; a visita ao artesão não conclui os conjuntos.'; guia = passo(4, ['baw-diagramas']); }
    if (entrada.name === 'placelikehome') { texto = 'Leia o aviso ou procure Barnabás-Basílio em Corvo Bianco após receber a propriedade. Contrate as reformas, aguarde os prazos e confira os serviços concluídos. Este ponto de início não confirma todas as nove melhorias.'; guia = passo(3, ['baw-corvo-bianco']); }
    if (entrada.name === 'smittenkight') { texto = 'Leia o aviso e procure Guillaume na tenda dos médicos do torneio. Salve antes de se inscrever. Vença tiro, corrida e combates, continue na competição quando puder desistir e conclua a missão antes de Capture o castelo.'; guia = { capitulo: 'baw-inicio', passo: 4, listas: [] }; }
    if (entrada.name.startsWith('ww_')) { texto = 'Em Guerra dos Vinhos, investigue Coronata e Vermentino e leia as duas pistas de sabotagem antes de entregar qualquer propriedade isoladamente. Abra O deus na máquina e siga a resolução conjunta indicada no Diário. Este ponto é uma posição de início da cadeia, não todos os seus objetivos.'; guia = { capitulo: 'baw-inicio', passo: 5, listas: ['baw-vinhedos'], itens: entrada.name === 'ww_belgaard' ? ['vinhedos-iniciar'] : entrada.name === 'ww_consorting' ? ['vinhedos-consorting'] : ['vinhedos-investigar'] }; }
    if (entrada.name === 'gw_fear') { const iniciais = cartas.filter(([, , , grupo, origem]) => grupo === 'Blood and Wine' && origem.startsWith('Recebida com o baralho de Skellige de Monnier')); texto = 'Procure Monnier no terraço de O Faisão e aceite o baralho de Skellige. Confira as cartas entregues e depois vença os 19 adversários adicionais da missão. As cópias do baralho inicial continuam com marcação manual; recebê-las não registra uma partida ou vitória.'; guia = passo(5, [], iniciais.map(([chave]) => itemDaCarta(chave))); }
    if (entrada.name === 'gw_tournament') { texto = 'Leia o aviso do torneio e procure Monnier em O Faisão. Aceite o baralho, reúna as cartas adicionais e salve antes de se inscrever. O torneio exige a facção Skellige; ganhar as partidas é diferente de completar a missão de coleta das 19 cartas.'; guia = passo(5); }
    if (entrada.name === 'knightforhire') { texto = 'Leia o aviso na Ponte Plegmundo e procure o camerlengo em Beauclair. Resolva as tarefas que ele registrar e volte para receber o pagamento. Há bases, resgates e povoados nessa atividade; o total de marcadores do mapa não é o checklist das tarefas do contrato.'; guia = passo(7); }
    if (entrada.name.startsWith('vc_') || entrada.name.startsWith('bf') || entrada.name.startsWith('ff_')) guia = passo(7);
  }
  if (tipo === 'signpost' && entrada.name === 't:corvobianco') guia = passo(3, ['baw-corvo-bianco']);
  if (tipo === 'pid') texto = 'Derrote os guardas, recolha a chave quando necessária e liberte o prisioneiro. Converse após o resgate; a posição posterior de seu comércio fica em outro ponto.';
  if (entrada.liberate) texto += ' Disponível após libertar o local associado.';
  if (entrada.rescueFrom) texto += ' Este serviço depende de libertar o personagem no ponto de Pessoa em perigo correspondente.';
  if (entrada.cleared) texto += ' Este saque fica disponível após limpar a base hanseática associada.';
  if (entrada.uncleared) texto += ' Os inimigos associados podem deixar de aparecer depois de a base hanseática ser libertada.';
  if (tipo === 'banditcamp' && entrada.extraDesc === 't:banditcamp.ussar.desc') texto += ' Este encontro depende de os ovos não terem sido destruídos na missão bovina das ruínas.';
  return { titulo, texto, guia, chaveDoNome };
}
