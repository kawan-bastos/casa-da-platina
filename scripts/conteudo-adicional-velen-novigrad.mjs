// Instruções editoriais para os pontos cuja posição vem da continuação comunitária.
export const descricoesDasMissoes = {
  'sidequest.dangerous': 'Fale com Zoltan no Alecrim & Tomilho. Recupere as cartas seguindo o Diário e salve antes de escolher a recompensa: aceite as cartas para a coleção.',
  'sidequest.matter': 'Encontre Triss e acompanhe o preparo para o baile dos Vegelbud. Salve antes de entrar na festa e vença as três partidas de Gwent antes de seguir com ela.',
  'sidequest.wanted': 'Acompanhe a investigação em Est Tayiar pelo Diário. Guarde um save antes de decidir o destino dos objetos e concluir a conversa da missão.',
  'sidequest.eyeforeye': 'Fale com Roche e aceite ajudar Ves. Salve antes do confronto e elimine os inimigos próximos a ela para mantê-la viva.',
  'sidequest.reason': 'Salve antes de aceitar as decisões finais da trama política. Confira as missões preparatórias no guia e siga o Diário até a resolução de Motivo de Estado.',
  'sidequest.magiclamp': 'Acompanhe Keira nas ruínas e resolva a sequência de braseiros indicada pelas inscrições. Confira a atualização da missão antes de sair.',
  'sidequest.invitation': 'Aceite o convite de Keira depois da exploração das ruínas e procure a feiticeira em sua cabana para continuar a sequência.',
  'sidequest.towerful': 'Fale com Keira para investigar a torre da Ilha Tarrafa. Examine os locais pedidos com a lâmpada mágica e salve antes das decisões sobre a maldição.',
  'sidequest.favor': 'Volte a Keira depois da investigação da torre. Siga as pistas da encomenda no Diário e conclua o encontro para continuar sua sequência de missões.',
  'sidequest.masterarmor': 'Converse na forja do Poleiro do Corvo e acompanhe a busca de ferramentas e os pedidos de Yoana. A fabricação de mestre depende da conclusão dessa sequência.',
  'sidequest.dumplings': 'Procure Hattori em Novigrad e acompanhe sua negociação. Salve antes dos confrontos; conclua a sequência para liberar os serviços de ferreiro mestre.',
  'sidequest.rc_perch': 'Inscreva-se nas corridas do Poleiro do Corvo. Salve antes da prova, atravesse os portões em ordem e controle o vigor de Carpeado.',
  'sidequest.rc_derby': 'Procure o organizador das corridas Vegelbud. Salve antes das provas decisivas e acompanhe o convite para a sequência de Novigrad.',
  'sidequest.ff_velen': 'Desafie os lutadores indicados no Diário. Salve antes de apostar, vença as lutas regionais e procure a final quando for liberada.',
  'sidequest.ff_novigrad': 'Siga os desafios de Punhos da Fúria em Novigrad. Salve antes de cada aposta e acompanhe a liberação do campeão pelo Diário.',
  'sidequest.gw_city': 'Desafie Vimme Vivaldi e siga as indicações da missão para os próximos jogadores. Confira as cartas após cada vitória, antes de avançar a trama política.',
  'sidequest.gw_velen': 'Desafie os jogadores de Velen indicados no Diário. Priorize o Barão enquanto ele estiver disponível e confira as cartas conquistadas no baralho.',
  'sidequest.crookback': 'Encontre o grupo na aldeia indicada pelo Diário e acompanhe o retorno ao Pântano Retorcido. Guarde um save antes de prosseguir com a resolução da história do Barão.',
  'sidequest.cabaret': 'Procure Dandelion no Alecrim & Tomilho e acompanhe os preparativos do estabelecimento pelo Diário. Confira a conclusão antes de seguir a investigação posterior.',
  'sidequest.sins': 'Acompanhe Dandelion ao Hospital Vilmerius e investigue com Joachim. Examine as pistas antes de concluir quem é o culpado; salve antes das acusações.',
  'sidequest.nobleman': 'Leve a estatueta à Triss quando ela ainda estiver disponível em Novigrad. Consulte o Diário para confirmar a conversa e a conclusão.',
  'sidequest.soldier': 'Converse com Triss sobre a estatueta e acompanhe a investigação. Faça isso enquanto ela estiver disponível em Novigrad.',
  'sidequest.practicum': 'Este contato no continente oferece uma indicação para alquimia avançada. A missão continua em Skellige; siga o Diário antes de planejar a viagem.',
  'sidequest.eternal': 'Investigue o Abismo do Diabo e acompanhe os objetivos do sacerdote. Salve antes de entrar na mina; este conteúdo depende da versão atualizada do jogo base.',
};

export const itensDosContratos = {
  jenny: 'contrato-jenny', brother: 'contrato-missing-brother', tracks: 'contrato-mysterious-tracks', patrol: 'contrato-patrol',
  phantom: 'contrato-trade-route', shrieker: 'contrato-shrieker', swamp: 'contrato-swamp-thing', griffin: 'contrato-griffin-highlands',
  merry: 'contrato-merry-widow', mystery: 'contrato-byways', wood: 'contrato-woodland-beast', deadly: 'contrato-deadly-delights',
  doors: 'contrato-doors', elusive: 'contrato-elusive-thief', lord: 'contrato-lord-wood', drunk: 'contrato-oxenfurt-drunk',
  apiarian: 'contrato-apiarian', creature: 'contrato-oxenfurt-forest', white: 'contrato-white-lady',
  honorton: 'contrato-honorton',
};

const cuidadosDosContratos = {
  shrieker: 'Confira a caverna indicada na investigação e prepare um meio de forçar o monstro a sair.',
  mystery: 'Continue investigando depois do primeiro combate: o encerramento completo exige encontrar Sarasti e concluir a entrega.',
  swamp: 'Confira as ilusões e os acessos da investigação. Se faltar o recurso necessário, avance a sequência de Keira antes de retornar.',
  griffin: 'Este contrato está ligado à sequência de Yoana e dos mestres armeiros; confira os objetivos pedidos pela forja.',
  honorton: 'Investigue o que aconteceu na aldeia antes de decidir como agir. Salve antes de encerrar o encontro ligado ao contrato.',
  deadly: 'Investigue as mortes e salve antes de decidir o destino da criatura. O desfecho escolhido não se resume a vencer um combate.',
  wood: 'Siga as pistas do ataque à caravana e salve antes da decisão sobre os responsáveis.',
};

export function descricaoDoContrato(nome) {
  return ['Ponto associado ao contrato: acompanhe no Diário o contratante e as pistas até resolver o caso.',
    cuidadosDosContratos[nome], 'Marque manualmente depois de concluir a entrega. A visita ao ponto não comprova o contrato.'].filter(Boolean).join(' ');
}

export function vinculoDaMissao(chave, regiao) {
  const [tipo, nome] = chave.split('.');
  if (tipo === 'contract') return { capitulo: regiao === 'velen' ? 'velen' : 'novigrad', passo: regiao === 'velen' ? 4 : 7,
    listas: ['contratos-base'], itens: itensDosContratos[nome] ? [itensDosContratos[nome]] : [], rotulo: 'Ver a preparação para contratos' };
  if (['magiclamp', 'invitation', 'towerful', 'favor'].includes(nome)) return { capitulo: 'velen', passo: 2, listas: ['aliados-kaer-morhen'], itens: [] };
  if (['rc_perch', 'ff_velen'].includes(nome)) return { capitulo: 'velen', passo: 5, listas: [nome === 'rc_perch' ? 'corridas-base' : 'lutas-base'], itens: [] };
  if (nome === 'matter') return { capitulo: 'novigrad', passo: 1, listas: ['gwent-risco'], itens: ['gwent-baile-dandelion','gwent-baile-milva','gwent-baile-bruxa'] };
  if (nome === 'dangerous') return { capitulo: 'novigrad', passo: 3, listas: ['gwent-risco'], itens: ['gwent-zoltan-isengrim','gwent-zoltan-natalis','gwent-zoltan-fringilla'] };
  if (['wanted', 'eyeforeye'].includes(nome)) return { capitulo: 'novigrad', passo: 4, listas: ['rota-regicida'], itens: [] };
  if (nome === 'reason') return { capitulo: 'final-campanha', passo: 2, listas: ['rota-regicida'], itens: [] };
  if (['rc_derby', 'ff_novigrad'].includes(nome)) return { capitulo: 'novigrad', passo: 6, listas: [nome === 'rc_derby' ? 'corridas-base' : 'lutas-base'], itens: [] };
  if (nome === 'gw_city' || nome === 'gw_pals' || nome === 'gw_inn') return { capitulo: 'novigrad', passo: 8, listas: ['gwent-regioes'], itens: [nome === 'gw_city' ? 'gwent-cidade-grande' : nome === 'gw_pals' ? 'gwent-velhos-amigos' : 'gwent-taverneiros'] };
  if (nome === 'gw_velen') return { capitulo: 'velen', passo: 1, listas: ['gwent-regioes'], itens: ['gwent-velen-regiao'] };
  return undefined;
}

export const nomesDosJogadores = {
  vivaldi: 'Vimme Vivaldi', dijkstra: 'Sigismund Dijkstra', serenity: 'Marquesa Serenity', merchant: 'Comerciante Scoia’tael',
  zoltan: 'Zoltan Chivay', roche: 'Vernon Roche', thaler: 'Thaler', innkeep: 'Taverneiro da Encruzilhada', stjepan: 'Stjepan',
  olivier: 'Olivier', baron: 'Barão Sanguinário', boatwright: 'Barqueiro de Oreton', haddy: 'Haddy', sage: 'Velho sábio de Benek', lambert: 'Lambert',
};

export const itensDosJogadores = { dijkstra: 'gwent-dijkstra', roche: 'gwent-roche', thaler: 'gwent-thaler', lambert: 'gwent-lambert', baron: 'gwent-barone' };
