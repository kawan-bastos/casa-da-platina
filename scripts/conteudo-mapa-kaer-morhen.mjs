// Textos próprios e relações por identidade; posições vêm da revisão comunitária fixada.
import { categoriasDeVelen } from './textos-velen-novigrad.mjs';
import localizacao from '../conteudo/localizacao-mapa-kaer-morhen.json' with { type: 'json' };

export const categoriasDeKaerMorhen = {
  alchemy: categoriasDeVelen.alchemy,
  armorer: categoriasDeVelen.armourer,
  armorerstable: categoriasDeVelen.armourerstable,
  boat: ['barcos', 'Barcos', 'barco', 'Barco', 'Procure a embarcação junto à margem. Sua disponibilidade depende da campanha e do estado do barco; marcar o ponto não registra uma viagem.'],
  entrance: categoriasDeVelen.entrance,
  event: ['eventos', 'Encontros', 'encontro', 'Encontro', 'Investigue o local e confira os objetos antes de concluir este ponto.'],
  grindstone: categoriasDeVelen.grindstone,
  guarded: categoriasDeVelen.guarded,
  gwentquest: ['gwent', 'Gwent', 'gwent-missao', 'Gwent de missão', 'Vença o adversário e confira a carta no baralho antes de marcar o ponto.'],
  pop: categoriasDeVelen.pop,
  poi: categoriasDeVelen.poi,
  scavengerhunt: ['colecionaveis', 'Colecionáveis e descobertas', 'diagrama', 'Diagrama de bruxo', 'Examine o recipiente com os sentidos de bruxo e recolha o diagrama. Confira a receita na fabricação; recolher a receita não fabrica o equipamento.'],
  sidequest: ['missoes', 'Missões', 'missao', 'Missão secundária', 'Ative a missão no Diário e confira os objetivos antes de concluir o ponto.'],
  signpost: categoriasDeVelen.signpost,
  stash: ['servicos', 'Comércio e serviços', 'bau-pessoal', 'Baú pessoal · Kaer Morhen', 'Use o baú na fortaleza para guardar equipamentos. É armazenamento pessoal, sem saque ou missão a concluir; a marcação registra apenas que você encontrou o serviço.'],
  treasure: ['tesouros', 'Tesouros', 'recipiente', 'Recipiente de saque', 'Examine o recipiente com os sentidos de bruxo e recolha o saque. Este ponto não confirma automaticamente uma missão ou receita específica.'],
};

export const iconesDeKaerMorhen = {
  armorer: 'armourer', armorerstable: 'armourerstable', event: 'sidequest', gwentquest: 'gwent',
  scavengerhunt: 'poi', stash: 'hidden', treasure: 'hidden',
};

export function nomeDeKaerMorhen(chave) {
  const texto = localizacao.textos[chave]?.texto;
  if (!texto) throw new Error(`Nome de Kaer Morhen sem adaptação: ${chave}`);
  return texto;
}

const descricoesDasMissoes = {
  berengar: 'Antes de partir para a Ilha da Neblina, leia as notas no baú junto à muralha oeste do pátio intermediário e fale com Vesemir. Siga o Diário até a caverna, derrote o chort e recolha o diagrama de Tor’haerne. Conclua antes do conselho de A Batalha de Kaer Morhen.',
  greenhouse: 'Investigue a anomalia no vale a sudeste da fortaleza. Use o Olho de Nehaleni para encontrar a carta e leia as instruções. Ative dois monólitos com Igni e o terceiro com Aard, derrote o chort e retorne depois de pelo menos dois dias para encerrar a missão.',
  slayer: 'Examine o corpo de afogador perto da Cabana do lago. Siga os outros corpos pela margem com os sentidos de bruxo até a caverna. Derrote o troll, procure a carta no covil e leia-a para concluir a investigação.',
  bastion: 'Leve a lâmpada mágica recebida de Keira. Nas ruínas do Bastião, elimine as aparições e use a lâmpada nos vestígios do treinamento. Procure os restos no alto da torre, examine-os com a lâmpada e siga o Diário para dar-lhes sepultura.',
  forge: 'Leia o livro Monstrum, volume 2, na base da torre onde Yennefer se hospeda. Leve-o à Mina de ferro e use-o no pedestal após vencer o elemental. Investigue a câmara, enfrente o ifrit e use o Olho de Nehaleni na ilusão para alcançar os baús.',
};
const itensDasMissoes = {
  berengar: 'kaer-morhen-espada-berengar', greenhouse: 'kaer-morhen-efeito-estufa', slayer: 'kaer-morhen-exterminador',
  bastion: 'kaer-morhen-bastiao', forge: 'kaer-morhen-forja',
};
const pecas = { armor: 'armadura', boots: 'botas', gauntlets: 'manoplas', trousers: 'calças', steelSword: 'espada de aço', silverSword: 'espada de prata' };
const graus = { basic: 'básico', enhanced: 'aprimorado', superior: 'superior' };
const orientacaoRegional = (itens = []) => ({ capitulo: 'antes-ilha', passo: 5, listas: ['kaer-morhen-atividades'], itens });

export function conteudoDeKaerMorhen(tipo, entrada) {
  const categoria = categoriasDeKaerMorhen[tipo];
  let titulo = categoria[3], texto = categoria[4], guia;
  let chaveDoNome = typeof entrada.extraLabel === 'string' ? entrada.extraLabel : entrada.label;
  if (tipo === 'signpost') chaveDoNome = `k:signpost.${entrada.name.split(':')[1]}.label`;
  if (['sidequest', 'event', 'gwentquest'].includes(tipo)) chaveDoNome = `${tipo}.${entrada.name}.label`;
  if (chaveDoNome) titulo = nomeDeKaerMorhen(chaveDoNome);
  if (tipo === 'pop') {
    titulo = `Local de Poder · ${nomeDeKaerMorhen(entrada.extraLabel)}`;
    texto = 'Absorva Igni no caminho entre a caverna da montanha e o Círculo dos Elementos, durante a exploração de O teste final com Lambert. A primeira absorção concede um ponto de habilidade; o bônus do sinal é temporário.';
  }
  if (tipo === 'sidequest') {
    texto = descricoesDasMissoes[entrada.name];
    if (!texto) throw new Error(`Missão de Kaer Morhen sem descrição: ${entrada.name}`);
    guia = orientacaoRegional([itensDasMissoes[entrada.name]]);
  }
  if (tipo === 'alchemy') {
    texto = 'Keira oferece alquimia na preparação de A Batalha de Kaer Morhen se você a enviou para a fortaleza ao concluir sua história em Velen. Esta é uma presença de missão; não conte com ela como comerciante permanente após a batalha nas versões atuais.';
    guia = { capitulo: 'final-campanha', passo: 1, listas: ['aliados-kaer-morhen'], itens: ['aliados-passo-2'] };
  }
  if (tipo === 'armorer') {
    titulo = `Zoltan Chivay · armeiro ${nomeDeKaerMorhen('craftlevel.amateur').toLocaleLowerCase('pt-BR')}`;
    texto = 'Se foi convidado em Irmãos de guerra: Novigrad, Zoltan oferece serviços de armeiro durante a preparação da batalha. Use-o para reparos e comércio; seu grau amador não permite fabricar todo equipamento de bruxo. Não é um comerciante permanente da região.';
    guia = { capitulo: 'final-campanha', passo: 1, listas: ['aliados-kaer-morhen'], itens: ['aliados-passo-5'] };
  }
  if (tipo === 'gwentquest') {
    titulo = 'Gwent · Lambert';
    texto = 'Avance Gwent: Velhos Amigos com Zoltan e Roche. Em Kaer Morhen, aproveite a oportunidade de jogar com Lambert, inclusive em Não há lugar como o lar. Salve antes da partida e confira Triss Merigold no baralho. Priorize antes da Ilha da Neblina; o ponto não indica uma presença permanente.';
    guia = { capitulo: 'antes-ilha', passo: 4, listas: ['gwent-risco', 'gwent-regioes'],
      itens: ['gwent-lambert', 'gwent-velhos-amigos', 'gwent-cartas-neutras-e-especiais-jogo-base-triss-merigold'] };
  }
  if (tipo === 'event') {
    texto = 'Explore a caverna ao norte do Bastião. Derrote os monstros, examine os antigos instrumentos e leia o registro da Prova das Ervas. É uma atividade sem entrada própria no Diário; confira os objetos e a experiência recebida antes de marcá-la.';
    guia = orientacaoRegional(['kaer-morhen-trilha-ecos']);
  }
  if (tipo === 'poi') {
    const descricoes = {
      'k:poi.deadDog.label': 'Descoberta opcional ligada ao encontro com Yennefer em Não há lugar como o lar, após manter o romance em O último desejo. A presença depende dessas escolhas. Não há colecionável ou requisito da platina neste ponto.',
      'k:poi.earring.label': 'Examine os restos da cama lançada para fora da fortaleza por Yennefer. Recolha o brinco e confira-o no inventário; você pode devolvê-lo a Triss quando o diálogo estiver disponível. É um encontro opcional, sem carta ou conquista associada.',
      'k:poi.graveyard.label': 'Cemitério próximo à fortaleza. Explore as sepulturas como descoberta opcional; visitar o local não conclui missão, coleta ou requisito da platina.',
      'k:poi.leoGrave.label': 'Túmulo de Leo, bruxo do primeiro jogo. É uma referência de exploração e memória, sem missão ou colecionável obrigatório.',
    };
    texto = descricoes[entrada.label];
  }
  if (tipo === 'scavengerhunt') {
    const itens = Array.isArray(entrada.items) ? entrada.items : [entrada.items];
    const grau = graus[entrada.upgrade], peca = itens.length === 4 ? 'conjunto de armadura' : pecas[itens[0]];
    if (!peca || !grau || entrada.school !== 'wolven') throw new Error(`Diagrama sem adaptação: ${entrada.id}`);
    titulo = `Diagrama: ${peca} do Lobo · ${grau}`;
    if (itens.length === 4) texto = 'O ponto indica o corpo na caverna sob a antiga torre de sinalização. Na torre, encontre e encaixe o cristal que falta e energize os cristais com Aard para abrir o portal. Recolha no corpo as quatro receitas: armadura, botas, manoplas e calças do Lobo. Confira todas na fabricação.';
    if (entrada.id === 'wolvenSteelSwordDiag') texto = 'Examine o corpo nas ruínas do Bastião e recolha a receita da espada de aço do Lobo. Prepare-se para aparições e confira o diagrama na fabricação.';
    if (entrada.id === 'wolvenSilverSwordDiag') texto = 'Investigue a Torre de vigia em ruínas e examine o corpo com os sentidos de bruxo. Recolha a receita da espada de prata do Lobo e confira-a na fabricação.';
    guia = { capitulo: 'limpeza-base', passo: 3, listas: [] };
  }
  if (tipo === 'signpost' && entrada.name === 'k:kaerMorhen') {
    texto = 'Descubra a placa da fortaleza ao chegar a Kaer Morhen durante Bebê feio. O mapa representa a região explorável da campanha; o tutorial inicial não libera a viagem por todo o vale.';
    guia = orientacaoRegional();
  }
  return { titulo, texto, guia, chaveDoNome };
}
