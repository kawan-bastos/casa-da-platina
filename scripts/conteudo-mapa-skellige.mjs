// Textos editoriais; posições e condições vêm da revisão comunitária declarada no gerador.
import { categoriasDeVelen } from './textos-velen-novigrad.mjs';
import cartas from '../conteudo/cartas-de-gwent.json' with { type: 'json' };
import { cartasDosTaverneirosDeSkellige, descricoesDosContratosDeSkellige, descricoesDasMissoesDeSkellige } from './descricoes-mapa-skellige.mjs';

export const categoriasDeSkellige = {
  ...Object.fromEntries(Object.entries(categoriasDeVelen).filter(([tipo]) => !['armourer', 'armourerstable', 'brothel'].includes(tipo))),
  armorer: categoriasDeVelen.armourer,
  armorerstable: categoriasDeVelen.armourerstable,
  boat: ['barcos', 'Barcos', 'barco', 'Barco', 'Procure a embarcação junto à margem. A disponibilidade depende do estado do barco; este ponto não registra uma viagem.'],
  contract: ['contratos', 'Contratos', 'contrato', 'Contrato', 'Leia o aviso ou fale com o contratante indicado. Ative a missão no Diário, investigue as pistas e volte para receber a recompensa quando solicitado.'],
  event: ['eventos', 'Encontros', 'encontro', 'Encontro', 'Procure o personagem ou acontecimento indicado e observe a situação antes de agir. A disponibilidade pode depender do avanço da campanha.'],
  gwentquest: ['gwent', 'Gwent', 'gwent-missao', 'Gwent de missão', 'Salve antes da partida e vença o adversário. Confira a carta recebida no baralho antes de concluir este ponto.'],
  scavengerhunt: ['colecionaveis', 'Colecionáveis e descobertas', 'diagrama', 'Diagrama de bruxo', 'Use os sentidos de bruxo para encontrar e saquear o recipiente com o diagrama. Confira a receita na fabricação; recolher o diagrama não fabrica o equipamento.'],
  sidequest: ['missoes', 'Missões', 'missao', 'Missão secundária', 'Procure o início da atividade neste local e acompanhe os objetivos no Diário. Salve antes de escolhas ou combates e marque o ponto depois de conferir o resultado.'],
  treasure: ['tesouros', 'Tesouros', 'recipiente', 'Recipiente de saque', 'Examine o recipiente com os sentidos de bruxo e recolha o saque. Este marcador representa um recipiente ou conjunto local, sem concluir automaticamente uma missão.'],
  treasurehunt: ['tesouros', 'Tesouros', 'caca-ao-tesouro', 'Caça ao tesouro', 'Examine o contato, documento ou objeto que inicia a caça. Leia a pista e siga o Diário até o tesouro; este ponto pode indicar o início da busca, não o baú final.'],
  stash: ['servicos', 'Comércio e serviços', 'bau-pessoal', 'Baú pessoal · Porto de Kaer Trolde', 'Use o baú no quarto de Yennefer na Taverna Novo Porto para guardar equipamentos. É armazenamento pessoal, sem saque ou missão a concluir; a marcação deste ponto registra apenas que você o encontrou.'],
};

export const tiposDeSkellige = Object.keys(categoriasDeSkellige);
export const iconesDeSkellige = { armorer: 'armourer', armorerstable: 'armourerstable', event: 'sidequest', gwentquest: 'gwent', scavengerhunt: 'poi', treasure: 'hidden', treasurehunt: 'hidden', stash: 'hidden' };
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/u, '');
function itemDaCarta(chave) {
  const carta = cartas.find(([original]) => original === chave);
  if (!carta) throw new Error(`Carta sem entrada no checklist: ${chave}`);
  return `gwent-cartas-${normalizar(carta[2])}-${normalizar(carta[3])}-${normalizar(carta[0])}`;
}
const recompensas = {
  ermion: ['Leshen', 'Leshen'], gremist: ['Mysterious Elf', 'Elfo misterioso'], crach: ['Draug', 'Draug'],
  sjusta: ['Yaevinn', 'Yaevinn'], lugos: ['Vampire: Katakan', 'Vampiro: Katakan'],
};
const itensDosContratos = { dragon: 'contrato-dragon', groom: 'contrato-groom', missing: 'contrato-missing-son',
  muire: 'contrato-muire', eldberg: 'contrato-eldberg', beast: 'contrato-strange-beast',
  miners: 'contrato-missing-miners', wanted: 'contrato-most-wanted', heart: 'contrato-woodland-spirit' };
const itensDasCorridas = { ps_fayrlund: 'corrida-fayrlund', ps_fyresdal: 'corrida-fyresdal', ps_trolde: 'corrida-kaer-trolde', ps_goddess: 'corrida-deusa' };
const escolas = { feline: 'Gato', griffin: 'Grifo', ursine: 'Urso', wolven: 'Lobo' };
const graus = { '#': '', basic: 'básico', enhanced: 'aprimorado', superior: 'superior', mastercrafted: 'obra-prima' };
const pecas = { armor: 'armadura', boots: 'botas', gauntlets: 'manoplas', trousers: 'calças', steelSword: 'espada de aço', silverSword: 'espada de prata', crossbow: 'besta' };
const passo = (numero, listas = [], itens = []) => ({ capitulo: 'skellige', passo: numero, listas, itens });

export function conteudoDeSkellige(tipo, entrada, nome, posicao = 0) {
  const categoria = categoriasDeSkellige[tipo];
  let titulo = categoria[3], texto = categoria[4], guia;
  if (['contract', 'sidequest', 'event', 'treasurehunt'].includes(tipo)) titulo = nome(`${tipo}.${entrada.name}.label`);
  if (tipo === 'signpost') titulo = nome(`s:signpost.${entrada.name.split(':')[1]}.label`);
  if (tipo === 'harbor') titulo = `Porto · ${nome(`${entrada.name}.label`)}`;
  if (['alchemy', 'herbalist', 'innkeep', 'shopkeeper'].includes(tipo) && entrada.extraLabel) {
    titulo = (Array.isArray(entrada.extraLabel) ? entrada.extraLabel : [entrada.extraLabel]).map(nome).join(' · ');
  }
  if (['armorer', 'blacksmith'].includes(tipo) && entrada.extraLabel) titulo += ` · ${nome(entrada.extraLabel).toLocaleLowerCase('pt-BR')}`;
  if (tipo === 'gwent') titulo += ` · ${nome(entrada.extraLabel)}`;
  if (tipo === 'pop') titulo += ` · ${nome(entrada.extraLabel)}`;
  if (tipo === 'signpost' && entrada.name === 's:kaerTroldeHarbor') {
    texto = 'Descubra a placa do Porto de Kaer Trolde e siga o Diário para reencontrar Yennefer. Esta é uma referência de chegada e viagem rápida, sem concluir a história regional.';
    guia = passo(1);
  }
  if (tipo === 'scavengerhunt') {
    const itens = Array.isArray(entrada.items) ? entrada.items : [entrada.items];
    const peca = itens.length === 4 ? 'conjunto de armadura' : pecas[itens[0]];
    if (!peca || !escolas[entrada.school] || graus[entrada.upgrade] === undefined) throw new Error(`Diagrama sem adaptação: ${entrada.id}`);
    titulo = `Diagrama: ${peca} do ${escolas[entrada.school]}${graus[entrada.upgrade] ? ` · ${graus[entrada.upgrade]}` : ''}`;
    texto = itens.length === 4 ? `Recolha os diagramas de armadura, manoplas, calças e botas da Escola do ${escolas[entrada.school]} no recipiente indicado. Confira as quatro receitas na fabricação.` : categoria[4];
    guia = { capitulo: 'limpeza-base', passo: 3, listas: [] };
  }
  if (tipo === 'gwentquest') {
    const recompensa = recompensas[entrada.name];
    titulo = `Gwent · ${nome(`gwentquest.${entrada.name}.label`)}`;
    texto = `Vença este adversário em Gwent: à la Skellige e confira ${recompensa[1]} no baralho. Salve antes da partida.`;
    if (entrada.name === 'lugos') texto += ' Priorize Lugos antes de avançar Preparativos de batalha, pois ele pode ficar indisponível.';
    guia = passo(3, ['gwent-regioes'], ['gwent-skellige-regiao', itemDaCarta(recompensa[0])]);
  }
  if (tipo === 'gwent') guia = passo(3, ['gwent-regioes']);
  if (tipo === 'innkeep' && entrada.sells?.includes('gwent')) {
    const chaves = cartasDosTaverneirosDeSkellige[entrada.id] ?? [];
    const nomes = chaves.map((chave) => cartas.find(([original]) => original === chave)?.[1]);
    texto = `Confira no estoque: ${nomes.join(', ')}. Compre as cópias que faltam e compare o baralho com os itens vinculados. A partida de Gwent é um ponto separado.`;
    guia = passo(3, ['gwent-regioes'], chaves.map(itemDaCarta));
  }
  if (tipo === 'alchemy' && entrada.extraLabel === 's:alchemy.gremist.label') {
    texto = 'Procure Gremist em Gedyneith. Seus serviços e a partida de Gwent dependem de concluir Estágio em Alquimia Avançada.';
    guia = passo(3, ['gwent-regioes']);
  }
  if (tipo === 'contract') {
    texto = descricoesDosContratosDeSkellige[entrada.name] ?? texto;
    guia = { capitulo: 'limpeza-base', passo: 2, listas: ['contratos-base'], itens: itensDosContratos[entrada.name] ? [itensDosContratos[entrada.name]] : [] };
    if (entrada.name === 'heart') {
      texto = 'Investigue No coração da floresta em Fayrlund. Salve antes de escolher entre Sven e Harald. Para Espírito do bosque, siga a rota de Sven e derrote o leshen; consulte o guia antes da decisão.';
      guia = passo(4, ['contratos-base'], [itensDosContratos.heart]);
    }
  }
  if (tipo === 'monsternest') guia = passo(5);
  if (tipo === 'sidequest') {
    if (['gambit', 'possession', 'undvik', 'coronation'].includes(entrada.name)) guia = passo(2, ['aliados-kaer-morhen']);
    if (entrada.name === 'gambit') texto = 'Depois de ajudar Cerys e Hjalmar, volte a Kaer Trolde. Salve antes do banquete e aceite investigar com um deles. A rota de Cerys permite acessar o Local de Poder da passagem secreta.';
    if (entrada.name === 'undvik') texto = 'Procure Hjalmar em Undvik e acompanhe a investigação. Explore os caminhos e resolva os encontros antes de enfrentar o gigante; veja no guia a preparação dos aliados.';
    if (entrada.name === 'therapy') {
      texto = 'Fale com o druida perto de Gedyneith. Assuste Egill nas três rotinas usando a fogueira e Aard nos objetos próximos. Volte ao contratante e confira a carta Iorveth.';
      guia = passo(3, ['gwent-regioes', 'gwent-risco'], ['gwent-terapia', 'gwent-shock-therapy', itemDaCarta('Iorveth')]);
    }
    if (entrada.name === 'practicum') {
      texto = 'Fale com Gremist em Gedyneith e cumpra as tarefas do Diário. Concluir a missão libera a partida dele em Gwent: à la Skellige.';
      guia = passo(3, ['gwent-regioes']);
    }
    if (entrada.name === 'gw_skellige') {
      texto = 'Leia o aviso e enfrente Arminho, Gremist, Crach, Sjusta e Lugos seguindo o Diário. Cada um dá uma carta; a conclusão da sequência concede Emhyr var Emreis — a Chama Branca.';
      guia = passo(3, ['gwent-regioes'], ['gwent-skellige-regiao', itemDaCarta('Emhyr var Emreis: The White Flame')]);
    }
    if (itensDasCorridas[entrada.name]) {
      texto = entrada.name === 'ps_goddess' ? 'Vença as três provas anteriores para liberar a final em Larvik. Salve antes de correr, gerencie o vigor e confirme a vitória no Diário.' : 'Fale com o organizador, salve antes da prova e vença a corrida. Gerencie o vigor do cavalo e confirme a vitória no Diário.';
      guia = passo(5, ['corridas-base'], [itensDasCorridas[entrada.name]]);
    }
    if (['ff_skellige', 'ff_champion'].includes(entrada.name)) {
      texto = entrada.name === 'ff_champion' ? 'Conclua as cadeias de lutas de Velen, Novigrad e Skellige. Em Hov, resolva Mestre da Arena e siga o Diário para desafiar o campeão dos campeões.' : 'Procure o organizador e vença os adversários indicados no Diário para liberar o combate com Olaf. Este ponto é uma referência de início, não identifica uma luta numerada do checklist.';
      guia = passo(5, ['lutas-base'], entrada.name === 'ff_champion' ? ['luta-campeao-campeoes'] : []);
      if (entrada.name === 'ff_skellige') {
        if (posicao === 0) texto = 'Leia o aviso no Porto de Kaer Trolde para iniciar a cadeia. Vença Valgard, Einar e Grim em qualquer ordem; depois, o Diário indica a arena de Olaf perto do Porto Urialla. Este ponto é o quadro, não uma luta individual.';
        if (posicao === 1) {
          titulo = 'Punhos da Fúria · Valgard';
          texto = 'Procure Valgard diante da Taverna Novo Porto, no Porto de Kaer Trolde. Salve antes de apostar. Se aceitar perder uma rodada a pedido dele, desafie-o novamente e vença para avançar na cadeia.';
          guia = passo(5, ['lutas-base'], ['luta-skellige-1']);
        }
        if (posicao === 2) {
          titulo = 'Punhos da Fúria · Grim';
          texto = 'Procure Grim a oeste de Arinbjorn. Converse com o organizador, salve antes da aposta e vença o combate. As três lutas iniciais podem ser feitas em qualquer ordem; a final contra Olaf só abre depois delas.';
          guia = passo(5, ['lutas-base'], ['luta-skellige-3']);
        }
      }
    }
    texto = descricoesDasMissoesDeSkellige[entrada.name] ?? texto;
  }
  if (tipo === 'pop' && entrada.id === 'quenPopTrolde') {
    texto = 'Local de Poder na passagem secreta de Kaer Trolde, acessível ao investigar com Cerys em A aposta do Rei. Absorva Quen durante o percurso; a outra rota não abre essa passagem.';
    guia = passo(2);
  }
  if (tipo === 'pop' && entrada.id === 'igniPopSunstone') texto = 'Local de Poder na cripta de A Pedra Solar. Avance essa missão para acessar o caminho e absorva Igni. O ícone está sobre a posição subterrânea; não indica acesso pelo alto.';
  if (tipo === 'poi') {
    titulo = nome(entrada.label);
    const especificos = {
      's:poi.gship.label': 'Navio que a fonte registra surgindo brevemente depois da 1h da madrugada no relógio do jogo. Observe o mar; este ponto é uma descoberta opcional.',
      's:poi.poem.label': 'Examine o corpo e leia o poema com o enigma. Use a pista para procurar o tesouro; o corpo e o recipiente final são pontos diferentes.',
      's:poi.birna.label': 'Referência de Birna Bran após o desfecho da investigação com Cerys em A aposta do Rei. Sua presença depende dessa escolha; não há coleta obrigatória neste ponto.',
      's:poi.dowry.label': 'Recolha o objeto ligado a O preço da honra e acompanhe os objetivos no Diário. A coleta deste item não encerra a missão sozinha.',
      's:poi.nail.label': 'Recolha os pregos para entregar a Octo durante O Senhor de Undvik. Os vários pontos são posições de coleta publicadas pela fonte.',
      's:poi.octo.label': 'Converse com Octo durante O Senhor de Undvik para obter informações. Este marcador localiza o personagem, sem confirmar recrutamento de aliados.',
      's:poi.horn.label': 'Procure a corneta no recipiente indicado. Ao usá-la, você pode derrubar sereias em voo; confira o item no inventário antes de concluir o ponto.',
    };
    texto = especificos[entrada.label] ?? texto;
    if (['s:poi.nail.label', 's:poi.octo.label'].includes(entrada.label)) guia = passo(2);
  }
  if (tipo === 'treasure' && entrada.extraDesc === 's:treasure.solution.desc') texto = 'Recipiente indicado pelo poema do enigma. Recolha o saque e confira o inventário; o corpo que guarda a pista fica em outro ponto.';
  if (entrada.liberate) texto += ' Disponível depois de libertar o local abandonado associado.';
  if (tipo === 'pid') {
    titulo += entrada.id === 'blacksmith_pid' ? ' · ferreiro' : ' · herbalista';
    texto = 'Derrote os guardas, procure a chave nos corpos e abra a cela. Converse com o prisioneiro depois de soltá-lo; seu comércio e sua partida de Gwent ficam em outros pontos.';
  }
  if (entrada.rescueFrom) texto += ' Este personagem só aparece depois de ser libertado no ponto de Pessoa em perigo correspondente.';
  if (entrada.routes?.length && tipo === 'shopkeeper') texto += ' Vendedor itinerante: a posição é uma referência da rota, não uma presença fixa.';
  if (entrada.cleared) texto += ' O aparecimento depende de resolver o local associado; confira os inimigos ou o resgate antes de procurá-lo.';
  return { titulo, texto, guia };
}
