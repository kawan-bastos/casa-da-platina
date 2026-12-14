// Relações editoriais: navegar não conclui pontos, checklists ou conquistas.
const inicio = (passo, listas = [], itens = []) => ({ capitulo: 'hos-inicio', passo, listas, itens });
const final = (passo, listas = [], itens = []) => ({ capitulo: 'hos-final', passo, listas, itens });
const listaDeOfier = ['hos-ofier-lista'];
const listaDaVaca = 'gwent-cartas-neutras-e-especiais-hearts-of-stone';

export const categoriasDeHeartsOfStone = {
  abandoned: ['locais-abandonados', 'Local abandonado'], banditcamp: ['acampamentos', 'Acampamento dos cavaleiros caídos'],
  blacksmith: ['servicos', 'Encantador de Runas'], boat: ['barcos', 'Barco'], entrance: ['entradas', 'Entrada'],
  event: ['missoes', 'Sem rastros · continuação'], guarded: ['tesouros', 'Tesouro guardado'], gwent: ['gwent', 'Gwent'],
  herbalist: ['servicos', 'Herbalista'], monsternest: ['ninhos', 'Ninho de monstros'], pid: ['pessoas-em-perigo', 'Pessoa em perigo'],
  poi: ['colecionaveis', 'Objeto de missão'], shopkeeper: ['servicos', 'Comerciante'], sidequest: ['missoes', 'Missão'],
  signpost: ['viagem', 'Placa de viagem rápida'], treasure: ['tesouros', 'Recipiente de saque'], treasurehunt: ['tesouros', 'Caça ao tesouro'],
};

export const prefixosDeHeartsOfStone = {
  abandoned: 'abandonado', banditcamp: 'cavaleiros', blacksmith: 'encantador', boat: 'barco', entrance: 'entrada',
  event: 'encontro', guarded: 'guardado', gwent: 'gwent', herbalist: 'herbalista', monsternest: 'ninho',
  pid: 'pessoa-em-perigo', poi: 'colecionavel', shopkeeper: 'comerciante', sidequest: 'missao', signpost: 'placa',
  treasure: 'saque', treasurehunt: 'caca-ao-tesouro',
};

const missoes = {
  avid: 'No leilão dos Borsodi, converse com o conhecedor de arte antes dos lances. Compre a pintura indicada e acompanhe a venda em Novigrad pelo Diário.',
  midnight: 'Continue o encontro com Shani depois da festa. Procure algo para animá-la com os sentidos de bruxo e salve antes das escolhas do diálogo.',
  rose: 'Fale com a mulher na Propriedade Garin e investigue o desaparecimento. Siga as pistas do Diário até os cavaleiros caídos; salve antes do esconderijo.',
  taxman: 'Encontro com o cobrador em Oxenfurt, condicionado ao dinheiro de Geralt. Responda às perguntas e confira o resultado no Diário; visitar o local não garante o encontro.',
  trace: 'Converse com o herbalista sobre o aprendiz desaparecido. Examine as pistas antes de aceitar uma conclusão e entregar a investigação.',
  rc_western: 'Fale sobre cavalos com o mercador ofieri no Moinho Superior. Salve antes da corrida, vença e confira a sela recebida antes de marcar o ponto.',
  en_s: 'Procure o Encantador de Runas no Moinho Superior. Confira a doação solicitada antes de pagar; ela inicia a instalação da oficina, sem liberar todas as melhorias.',
  en_q: 'Depois da primeira doação, procure a picareta e investigue os depósitos de jade indicados no Diário. Volte ao encantador com o material e confira os serviços liberados.',
};
const tesouros = {
  shores: 'Converse com o mercador ofieri no Moinho Superior e procure os quatro diagramas seguindo o Diário. Leve-os para tradução; fabricar a armadura e obter a sela são tarefas separadas.',
  legacy: 'Referência do leilão dos Borsodi. Arremate a estatueta, mande desmontá-la e leia o testamento para seguir até as Ruínas do Castelo Arnskrone. Este ponto não indica o baú final.',
  redemption: 'Investigue a caverna com os sentidos de bruxo, recolha e leia o documento encontrado. Siga a caça ao tesouro pelo Diário e confira o recipiente antes de concluir.',
};

export function conteudoDeHeartsOfStone(tipo, entrada, numero, nome) {
  let titulo = categoriasDeHeartsOfStone[tipo][1];
  let texto;
  let guia;
  let icone = tipo;
  let camada = categoriasDeHeartsOfStone[tipo][0];
  if (tipo === 'banditcamp') {
    titulo += ` · ${numero + 1}`;
    texto = 'Derrote os cavaleiros caídos e saqueie o baú do acampamento. Confira as duas ações antes de concluir este ponto; a conquista exige os oito acampamentos e é acompanhada separadamente.';
    guia = final(4, ['hos-cavaleiros-lista'], [`hos-cavaleiros-${numero + 1}`]);
  } else if (tipo === 'signpost') {
    titulo = nome(`v:signpost.${entrada.name.split(':')[1]}.label`);
    texto = 'Aproxime-se para descobrir a placa e use-a para viajar entre locais conhecidos.';
    if (entrada.name === 'v:brun') { texto += ' Brunwich dá acesso à área do casamento; salve antes de iniciar a festa.'; guia = inicio(2, ['hos-casamento-lista']); }
    if (entrada.name === 'v:voneverec') { texto += ' Referência de chegada à propriedade; acompanhe Cenas de um casamento pelo Diário. A placa não é uma das oito memórias.'; guia = final(1, ['hos-memorias-lista']); }
    if (entrada.name === 'v:mill') { texto += ' Procure os viajantes ofieris e o Encantador de Runas nas proximidades.'; guia = final(3, listaDeOfier); }
  } else if (tipo === 'sidequest' || tipo === 'treasurehunt') {
    titulo = nome(`${tipo}.${entrada.name}.label`);
    texto = tipo === 'sidequest' ? missoes[entrada.name] : tesouros[entrada.name]
      ?? 'Recolha e leia as pistas deste ponto. Ative a caça ao tesouro no Diário, siga seus objetivos e confira o saque antes de concluir.';
    if (entrada.name === 'rc_western') guia = final(3, listaDeOfier, ['ofier-sela']);
    if (entrada.name === 'shores') guia = final(3, listaDeOfier, ['ofier-diagramas']);
    if (entrada.name === 'legacy') guia = inicio(4, ['hos-leilao-lista'], ['leilao-estatueta']);
    if (entrada.name === 'avid') guia = inicio(4, ['hos-leilao-lista'], ['leilao-pintura']);
    if (entrada.name === 'midnight') guia = inicio(2, ['hos-casamento-lista']);
    if (entrada.name === 'rose') guia = { ...final(4, ['hos-cavaleiros-lista']), rotulo: 'Ver a preparação para os cavaleiros caídos' };
  } else if (tipo === 'poi') {
    if (entrada.id === 'card.neutral.cow') {
      titulo = 'Carta de Gwent · Vaca'; icone = 'gwent'; camada = 'gwent';
      texto = 'No celeiro do casamento de Brunwich, suba a escada até o sótão e pilhe a carta. Confira Vaca no baralho; a marcação do mapa e a coleção do guia são independentes.';
      guia = inicio(3, [listaDaVaca], [`${listaDaVaca}-cow`]);
    } else {
      titulo = nome(entrada.label);
      texto = entrada.quest === 'mainquest.deadman'
        ? 'Objeto ligado ao engolidor de fogo durante Festa bem morta. Investigue com os sentidos de bruxo e siga o objetivo do Diário antes de encerrar a festa.'
        : 'Objeto encontrado na propriedade durante Cenas de um casamento. Recolha-o quando o Diário permitir e confira o inventário. Este objeto não equivale a restaurar uma memória do Mundo Pintado.';
      guia = entrada.quest === 'mainquest.deadman' ? inicio(2, ['hos-casamento-lista']) : undefined;
    }
  } else if (tipo === 'gwent') {
    titulo = `Gwent · ${nome(entrada.extraLabel)}`;
    const shani = entrada.id === 'shaniGwent';
    texto = shani
      ? 'Desafie Shani em sua clínica de Oxenfurt e confira a carta Olgierd von Everec após vencer. A presença dela depende da história; priorize a partida enquanto estiver disponível.'
      : 'Desafie Olgierd na taverna Alquimia em Oxenfurt, depois da missão inicial e antes de Cenas de um casamento. Vença e confira a carta Sapo no baralho.';
    const lista = `gwent-cartas-${shani ? 'neutras-e-especiais' : 'monstros'}-hearts-of-stone`;
    guia = final(5, [lista], [`${lista}-${shani ? 'olgierd-von-everec' : 'toad'}`]);
  } else if (tipo === 'blacksmith') {
    titulo = nome('v:blacksmith.rune.label');
    texto = 'Dulla kh’Amanni, no Moinho Superior. Conclua as missões do encantador e a busca por jade para liberar os serviços. Confira o custo de cada melhoria antes de pagar; as doações não fabricam o equipamento ofieri.';
  } else if (tipo === 'event') {
    texto = 'Continuação de Sem rastros. Investigue o local e confronte as pistas antes de voltar ao herbalista; salve antes da decisão final.'; icone = 'sidequest';
  } else if (tipo === 'entrance') {
    texto = 'Acesso a uma passagem ou caverna. A entrada pode depender da missão ativa; siga o Diário para alcançar os objetivos no interior.';
    if (entrada.during === 'mainquest.evil') { titulo = 'Entrada dos esgotos de Oxenfurt'; guia = inicio(1); }
    if (entrada.groupId === 'everec_crypt') { titulo = 'Entrada da cripta dos Von Everec'; guia = inicio(2, ['hos-casamento-lista']); }
    if (entrada.notBefore === 'treasurehunt.shores') { titulo = 'Entrada do esconderijo · diagramas ofieris'; guia = final(3, listaDeOfier, ['ofier-diagramas']); }
    if (entrada.groupId === 'spider_cave') titulo = 'Entrada da caverna das aranhas';
  } else if (tipo === 'treasure') {
    texto = 'Examine os recipientes com os sentidos de bruxo e confira o saque. Este ponto registra o recipiente, sem concluir automaticamente a missão da área.';
  } else if (tipo === 'guarded') {
    texto = 'Confira o nível dos inimigos, prepare-se para o combate e examine o recipiente guardado antes de concluir.';
  } else if (tipo === 'abandoned') {
    texto = 'Elimine a ameaça e confira o retorno dos moradores antes de concluir este local.';
  } else if (tipo === 'monsternest') {
    texto = 'Derrote os monstros e leve uma bomba compatível. Interaja com o ninho e confirme sua destruição antes de marcar este ponto.';
  } else if (tipo === 'pid') {
    texto = 'Derrote os guardas, procure a chave nos corpos e liberte o prisioneiro. Converse com ele para confirmar o resgate.';
  } else if (tipo === 'boat') {
    texto = 'Local de embarcação indicado pela fonte. Confira se o barco ainda está disponível na sua partida antes de planejar a travessia.';
  } else if (tipo === 'herbalist') {
    texto = 'Consulte ingredientes e fórmulas com o herbalista. O estoque e a presença podem depender do avanço da partida.';
  } else if (tipo === 'shopkeeper') {
    texto = 'Consulte o estoque do comerciante. A visita ao vendedor não confirma uma compra ou coleta.';
    if (entrada.routes) texto += ' Este vendedor percorre uma rota; o ponto representa uma posição de referência, não acompanhamento em tempo real.';
  }
  if (entrada.liberate) texto += ' O serviço depende de libertar o local e do retorno dos moradores.';
  if (entrada.underground) texto += ' Ponto em interior ou subsolo; procure o acesso indicado no Diário, pois o terreno mostra a superfície.';
  if (entrada.underwater) texto += ' O recipiente fica debaixo d’água; observe o fôlego e os inimigos ao mergulhar.';
  return { titulo, texto, guia, icone, camada };
}
