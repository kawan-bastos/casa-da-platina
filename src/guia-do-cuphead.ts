import { capitulosDoCuphead, chefesBase, chefesDlc, fasesRunGun } from './capitulos-do-cuphead.ts';
import type { Conquista, Guia, ListaDeVerificacao, Pacote } from './pacotes';
export { capitulosDoCuphead } from './capitulos-do-cuphead.ts';
export const idSteamDoCuphead = 268910;
export const caminhoDoCuphead = '#/jogos/steam/268910';
export const slugDoCuphead = 'cuphead';
export const dlcDoCuphead = 'The Delicious Last Course';
export const idDaPlatinaDoCuphead = 'grand-uproar';
export const jogoDoCuphead = {
  identificador: 'guia-casa-cuphead-steam-268910', titulo: 'Cuphead',
  descricao: 'Cuphead e Mugman precisam recuperar contratos para pagar uma dívida com o Diabo. Explore as Ilhas Tinteiro, aprenda os padrões dos chefes e combine tiro, salto e parry em batalhas desenhadas à mão.',
  plataformas: ['Steam', 'Xbox', 'PlayStation'], id_aplicativo_steam: idSteamDoCuphead,
};
export const fontesDoCuphead = {
  steam: 'https://store.steampowered.com/app/268910/',
  dlc: 'https://store.steampowered.com/app/1117850/',
  listaSteam: 'https://steamcommunity.com/achievements/268910',
  listaPlayStation: 'https://www.playstationtrophies.org/game/cuphead/trophies/',
  listaXbox: 'https://www.trueachievements.com/game/Cuphead/achievements',
  roteiro: 'https://www.neoseeker.com/cuphead/walkthrough',
  dificuldade: 'https://www.playstationtrophies.org/forum/topic/317915-cuphead-trophy-guide-and-roadmap/',
  moedas: 'https://steamcommunity.com/sharedfiles/filedetails/?id=1171764485',
  reliquia: 'https://www.gamepressure.com/newsroom/what-does-broken-relic-do-in-cuphead/z146d3',
};
// Intervalo editorial para iniciantes, mais amplo que a estimativa de 15–20 h do roteiro de referência.
export const estimativasDoCuphead = { dificuldade: { minimo: 9 }, tempo: { minimo: 25, maximo: 50 } };
const imagensSteam = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/268910/';
export const arteDoCuphead = `${imagensSteam}library_hero.jpg?t=1709068852`;
export const capaDoCuphead = `${imagensSteam}library_600x900.jpg?t=1709068852`;
export const capturasDoCuphead = [
  'ss_e3096a5555cb77d88db165c83d5ef3a24af1354a',
  'ss_615455299355eaf552c638c7ea5b24a8b46e02dd',
  'ss_483fb089be0093beeef03525276803a9ca4f66a1',
].map((id, i) => ({ url: `${imagensSteam}${id}.jpg?t=1709068852`, descricao: `Captura oficial de Cuphead ${i + 1}: cenário e combate em animação desenhada à mão.` }));
export const edicoesDoCuphead = {
  steam: 'Steam · Windows e macOS', xbox: 'Xbox · One / Series X|S (retrocompatível)',
  playstation: 'PlayStation · PS4 / PS5 (retrocompatível)',
} as const;
export type PlataformaDoCuphead = keyof typeof edicoesDoCuphead;
export const chaveDaPlataformaDoCuphead = 'casa-da-platina:cuphead:plataforma-do-guia';
export const idsDeProgressoDoCuphead = {
  steam: jogoDoCuphead.identificador, xbox: 'guia-casa-cuphead-xbox', playstation: 'guia-casa-cuphead-ps4',
};
export function plataformaDoCupheadSalva(armazenamento: Pick<Storage, 'getItem'>): PlataformaDoCuphead {
  const valor = armazenamento.getItem(chaveDaPlataformaDoCuphead);
  return valor === 'xbox' || valor === 'playstation' ? valor : 'steam';
}

// Títulos do catálogo oficial em inglês; condições explicadas em português, sem inventar uma localização oficial.
const objetivos = [
  ['Taking Names', 'Vença seu primeiro chefe.', 'ilha-1', '0355g60'],
  ['A Walk in the Park', 'Vença os cinco chefes da Ilha I.', 'ilha-1', '8533gb5'],
  ['A Day at the Fair', 'Vença os cinco chefes da Ilha II.', 'ilha-2', 'e3bb4j1'],
  ['A Trip Downtown', 'Vença os sete chefes da Ilha III.', 'ilha-3', '4egg3jb'],
  ['Casino Night', 'Complete o cassino e vença King Dice.', 'cassino', '67jj6eg'],
  ['Swing You Sinner', 'Recuse o acordo e vença o Diabo.', 'cassino', 'bg550be'],
  ['Selling Out', 'Aceite entregar os contratos ao Diabo. Volte ao mesmo save para o outro desfecho.', 'cassino', 'g1dde88'],
  ['Put On a Show', 'Obtenha uma nota S: jogue um chefe no Expert e cumpra os critérios completos do resultado.', 'expert', 'd0665d5'],
  ['Sheriff', 'Obtenha A- ou melhor nos cinco chefes da Ilha I.', 'notas', 'j633j8d'],
  ['Boss', 'Obtenha A- ou melhor nos cinco chefes da Ilha II.', 'notas', '1744de4'],
  ['Mayor', 'Obtenha A- ou melhor nos sete chefes da Ilha III.', 'notas', '37bbedg'],
  ['King', 'Obtenha A- ou melhor em King Dice e no Diabo.', 'notas', '7011e6b'],
  ['Souls Saved', 'Conclua a campanha base no Regular (Normal no texto da conquista).', 'cassino', '57dd44e'],
  ['Beat The Devil At His Own Game', 'Vença todos os 19 chefes base no Expert, incluindo o cassino e o Diabo.', 'expert', '0355gg0'],
  ['Butter-and-Egg Man', 'Compre todos os itens originais do Empório do Porkrind. Itens do DLC não são exigidos.', 'cassino', '8533gg5'],
  ['Cutting Corners', 'Atravesse um atalho do mapa. A rota usa a passagem atrás da montanha da Ilha II.', 'coleta-2', 'e3bb441'],
  ['Ceramic Strike', 'Dê o golpe final num chefe com um ataque EX que gasta uma carta.', 'notas', '4egg33b'],
  ['Porcelain Power', 'Dê o golpe final num chefe com uma Super Art ofensiva de cinco cartas.', 'notas', '67jj66g'],
  ['Bravo Zulu P-26', 'Vença um chefe de avião causando dano somente com as balas do miniavião. Não use tiro normal, bombas, EX ou super.', 'notas', 'bg5500e'],
  ['Magician Lord', 'Conclua os três mausoléus e receba as três Super Arts do jogo base.', 'ilha-3', 'g1ddee8'],
  ['Perfect Run', 'Complete uma fase sem receber dano durante toda a tentativa.', 'notas', 'd066555'],
  ['Coffers Full', 'Recolha e guarde as 30 moedas das seis fases Run & Gun: cinco em cada uma.', 'coleta-3', 'j633jjd'],
  ['Bouncing Ball', 'Faça cinco parries seguidos antes de tocar o chão. Use o balão rosa de Funfair Fever.', 'coleta-2', '1744dd4'],
  ['Parry Persistance', 'Acumule 20 parries bem-sucedidos ao jogar.', 'ilha-1', '37bbeeg'],
  ['Parry Performance', 'Acumule 100 parries bem-sucedidos ao jogar.', 'notas', '7011eeb'],
  ['High Roller', 'Recolha as 40 moedas base, incluindo tutorial, NPCs, fases e quatro escondidas no mapa.', 'cassino', '0355g80'],
  ['Pacifist', 'Complete as seis Run & Gun sem matar inimigos e confira P em cada uma. Chefes não entram.', 'pacifista', '8533g85'],
  ['Rolling Sixes', 'Vença King Dice sem ser atingido. A rota segura faz toda a sequência do cassino sem dano.', 'notas', '6713b0e'],
  ['A Vacation in the Wilds', 'Vença os cinco chefes dos ingredientes da Ilha IV no Regular.', 'dlc-chefes', '5jjdeg6'],
  ['Ranger', 'Obtenha A- ou superior nos seis chefes da Ilha IV, incluindo Saltbaker.', 'dlc-final', '0ee57j6'],
  ['Alive and Kicking', 'Vença um chefe jogando como Ms. Chalice com Astral Cookie equipado.', 'dlc-final', '877310g'],
  ['Decadent', 'Vença dez chefes diferentes com Ms. Chalice. Os chefes do jogo base contam.', 'dlc-final', 'e55bdg7'],
  ['The Golden Touch', 'Dê o golpe final num chefe com uma das Super Arts ofensivas de Ms. Chalice.', 'dlc-final', '4ddg5bg'],
  ['The Latest Sensation', 'Vença um chefe usando uma das armas novas: Crackshot, Converge ou Twist-Up.', 'dlc-final', '611j031'],
  ['Checkmate', 'Vença os cinco campeões do Rei nos desafios individuais.', 'dlc-preparo', 'b11574d'],
  ['A King’s Admiration', 'Complete o King’s Gauntlet: os cinco campeões em sequência.', 'dlc-final', 'g44d070'],
  ['Compliments to the Chef', 'Conclua a missão da Ilha IV vencendo Chef Saltbaker.', 'dlc-chefes', 'dee6j8g'],
  ['Cooked to Perfection', 'Obtenha S num chefe da Ilha IV no Expert. Um S do jogo base não substitui este.', 'dlc-final', 'jgg3b16'],
  ['The High Hat', 'Vença um chefe da Ilha IV sem matar seus ajudantes. A rota usa Esther Winchester numa tentativa própria.', 'dlc-chefes', '1664510'],
  ['Hearty', 'Tenha nove vidas simultaneamente numa luta. Faça numa tentativa separada das notas.', 'dlc-final', '3ggb346'],
  ['A Horrible Night To Have a Curse', 'Resolva as pistas do cemitério e sobreviva ao pesadelo do Anjo e Demônio.', 'dlc-segredo', '7331jdd'],
  ['Paladin', 'Transforme Cursed Relic em Divine Relic vencendo chefes diferentes no Regular ou Expert com ela equipada.', 'dlc-segredo', '5jjdeb6'],
] as const;
export const idDoObjetivoCuphead = (titulo: string) => titulo.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-');
export const catalogoDoCuphead = objetivos.map(([titulo, texto, etapa, icone], i) => ({
  id: idDoObjetivoCuphead(titulo), titulo, ingles: titulo.replace('’', "'"), texto, etapa,
  dlc: i >= 28 ? dlcDoCuphead : null,
  icone: `https://m.exophase.com/steam/awards/s/${icone}.png`,
}));
const secretos = new Set(['swing-you-sinner', 'selling-out', 'bravo-zulu-p-26', 'cutting-corners', 'high-roller', 'pacifist', 'rolling-sixes', 'a-horrible-night-to-have-a-curse', 'paladin']);
export const podeOcultarConquistaDoCuphead = (id: string) => secretos.has(id);
export const iconesDoCuphead = { ...Object.fromEntries(catalogoDoCuphead.map(({ id, icone }) => [id, icone])),
  [idDaPlatinaDoCuphead]: 'https://m.exophase.com/psn/awards/s/0840781.png' };

function lista(id: string, titulo: string, itens: readonly string[], dlc: string | null = null): ListaDeVerificacao {
  return { identificador: id, titulo, dlc, itens: itens.map((texto, i) => ({ identificador: `${id}-${i + 1}`, texto, spoiler: null })) };
}
const descricoesDeMoedas = [
  ['Plataforma depois do primeiro toco. Vídeo 0:11.', 'Acima do segundo tronco inclinado. Vídeo 0:20.', 'Acima da bola de espinhos rosa sobre o tronco: faça parry. Vídeo 0:31.', 'Plataforma alta depois do grande vão. Vídeo 0:41.', 'Plataformas com plantas carnívoras após a máquina de bolotas. Vídeo 0:48.'],
  ['Acima do besouro rosa no trecho inicial. Vídeo 0:06.', 'Extremo direito da área baixa, atrás dos cogumelos. Vídeo 0:18.', 'Subida da árvore: atrás da folha à direita. Vídeo 0:32.', 'Saída superior da árvore: salte da folha do mosquito. Vídeo 0:42.', 'Desça à plataforma abaixo das folhas na travessia externa. Vídeo 0:59.'],
  ['Acima do trampolim no primeiro toldo. Vídeo 0:05.', 'Sobre as caixas depois do primeiro toldo. Vídeo 0:25.', 'Plataforma baixa do segundo grupo de alvos. Vídeo 0:32.', 'Depois dos canhões, abaixo da primeira caixa. Vídeo 0:44.', 'Acima do símbolo & nas plataformas SNACKS & TREATS. Vídeo 0:53.'],
  ['Meio do corredor inicial. Vídeo 0:08.', 'Corredor de estrelas com canhões: primeira moeda. Vídeo 0:15.', 'Mesmo corredor: segunda moeda, antes das esteiras. Vídeo 0:38.', 'Esteiras: imediatamente antes do primeiro trompete. Vídeo 0:45.', 'Diante do terceiro e último trompete. Vídeo 0:55.'],
  ['Primeira plataforma baixa após o segundo molusco.', 'Acima do segundo caranguejo da praia.', 'Acima da boia rosa no cais: faça parry.', 'Dentro da cabine do barco antes dos tentáculos.', 'No meio da viagem no polvo, acima da cabeça: use parry.'],
  ['Plataforma dourada após a segunda chama giratória. Vídeo 0:12.', 'Abaixo e à direita do pilar da cabra, após o primeiro rosto de pedra. Vídeo 0:24.', 'Perto do fim da descida do elevador. Vídeo 0:38.', 'Sob o arco após a primeira porta, depois do elevador. Vídeo 1:02.', 'Plataforma baixa com chama giratória, no meio da perseguição do ciclope. Vídeo 1:12.'],
];
const listasMoedas = fasesRunGun.map((fase, i) => lista(`moedas-fase-${i + 1}`, `Moedas · ${fase}`,
  descricoesDeMoedas[i].map((texto, j) => `${j + 1}/5 · ${texto} Guarde concluindo a fase; confira a sequência no passo e no vídeo de referência.`)));
const listasDoCuphead = [
  lista('moedas-iniciais', 'Moedas · tutorial e Mac', ['Tutorial na casa: recolha a moeda antes da saída.', 'Mac, maçã na ponte da Ilha I: moeda 1 da recompensa de três.', 'Mac: moeda 2 da mesma recompensa.', 'Mac: moeda 3 da mesma recompensa.']),
  ...listasMoedas,
  lista('moedas-mapa', 'Moedas · mapa e pedidos', [
    'Ilha I: atrás das árvores junto ao personagem machado, após os cinco chefes.',
    'Ilha II: Buster, malabarista; fale depois de quatro parries sem tocar o chão.',
    'Ilha II: Ginger, biscoito perto de Wally; fale depois de atravessar a montanha.',
    'Ilha II: atrás da caravana/cabana ao sul de Funhouse Frazzle.',
    'Ilha III: atrás do pequeno quiosque bege à esquerda da entrada de Cala Maria (High Seas Hi-Jinx!), na área atrás da loja. Vídeo no capítulo: 3:47.',
    'Inkwell Hell: atrás da decoração à esquerda da entrada do cassino.',
  ]),
  lista('notas-base', 'Notas A- ou superiores · 19 chefes base', chefesBase.map(([, nome, fase]) => `${nome} · ${fase}: A-, A, A+ ou S confirmado no resultado.`)),
  lista('expert-base', 'Expert · 19 chefes base', chefesBase.map(([, nome, fase]) => `${nome} · ${fase}: vitória com Expert selecionado.`)),
  lista('pacifista-base', 'Pacifista · seis notas P', fasesRunGun.map((fase) => `${fase}: conclua sem matar e confira P.`)),
  lista('super-artes', 'Super Arts · três mausoléus', ['Mausoleum I: primeira arte recebida.', 'Mausoleum II: segunda arte recebida.', 'Mausoleum III: terceira arte recebida.']),
  lista('moedas-dlc', 'Moedas · 16 da Ilha IV', [
    'Tutorial de Ms. Chalice: moeda acima dos obstáculos.',
    'Personagem do jornal: moeda 1 da recompensa de três.', 'Personagem do jornal: moeda 2.', 'Personagem do jornal: moeda 3.',
    'Passagem escondida atrás da loja: siga à esquerda atrás da padaria.',
    ...['Peões: moeda 1', 'Peões: moeda 2', 'Cavalo: moeda 1', 'Cavalo: moeda 2', 'Bispo: moeda 1', 'Bispo: moeda 2', 'Torre: moeda 1', 'Torre: moeda 2', 'Rainha: moeda 1', 'Rainha: moeda 2', 'Rainha: moeda 3'].map((t) => `Recompensa do Rei · ${t}.`),
  ], dlcDoCuphead),
  lista('notas-dlc', 'Notas A- ou superiores · seis chefes DLC', chefesDlc.map(([, nome, fase]) => `${nome} · ${fase}: A- ou melhor.`), dlcDoCuphead),
  lista('calice', 'Ms. Chalice · dez chefes diferentes', chefesBase.slice(0, 10).map(([, nome]) => `${nome}: vitória com Astral Cookie equipado.`), dlcDoCuphead),
  lista('reliquia', 'Relíquia · rota sugerida de purificação', chefesBase.slice(0, 8).map(([, nome]) => `${nome}: vitória Regular com Cursed Relic. Pare quando ela virar Divine Relic.`), dlcDoCuphead),
];
const listasPorEtapa: Record<string, string[]> = {
  fundamentos: ['moedas-iniciais'], 'ilha-1': ['super-artes'], 'coleta-1': ['moedas-fase-1', 'moedas-fase-2', 'moedas-mapa'],
  'ilha-2': ['super-artes'], 'coleta-2': ['moedas-fase-3', 'moedas-fase-4', 'moedas-mapa'],
  'ilha-3': ['super-artes'], 'coleta-3': ['moedas-fase-5', 'moedas-fase-6', 'moedas-mapa'],
  cassino: ['moedas-mapa'], notas: ['notas-base'], pacifista: ['pacifista-base'], expert: ['expert-base'],
  'dlc-preparo': ['moedas-dlc'], 'dlc-chefes': ['notas-dlc'], 'dlc-segredo': ['reliquia'], 'dlc-final': ['notas-dlc', 'calice'],
};
const listasPorObjetivo: Record<string, string[]> = {
  'coffers-full': listasMoedas.map(({ identificador }) => identificador),
  'high-roller': ['moedas-iniciais', ...listasMoedas.map(({ identificador }) => identificador), 'moedas-mapa'],
  'butter-and-egg-man': ['moedas-iniciais', ...listasMoedas.map(({ identificador }) => identificador), 'moedas-mapa'],
  sheriff: ['notas-base'], boss: ['notas-base'], mayor: ['notas-base'], king: ['notas-base'],
  'beat-the-devil-at-his-own-game': ['expert-base'], pacifist: ['pacifista-base'], 'magician-lord': ['super-artes'],
  ranger: ['notas-dlc'], decadent: ['calice'], paladin: ['reliquia'],
};
function montarGuia(plataforma: PlataformaDoCuphead): Guia {
  const conquistas: Conquista[] = catalogoDoCuphead.map(({ id, titulo, texto, dlc }) => ({
    identificador: id, titulo: plataforma === 'playstation' && id === 'a-kings-admiration' ? 'Endure' : titulo,
    texto, dlc, spoiler: null, listas: listasPorObjetivo[id] ?? [],
  }));
  if (plataforma === 'playstation') conquistas.push({ identificador: idDaPlatinaDoCuphead, titulo: 'Grand Uproar',
    texto: 'Obtenha todos os outros 28 troféus do jogo base. O DLC não é exigido para a platina.', dlc: null, spoiler: null, listas: [] });
  return {
    conquistas, listas: listasDoCuphead,
    etapas: capitulosDoCuphead.map(({ id, titulo, local, dlc }) => ({
      identificador: id, titulo, texto: local, dlc: dlc ? dlcDoCuphead : null, spoiler: null,
      pre_requisitos: [], alertas: [], listas: listasPorEtapa[id] ?? [],
      conquistas: [...catalogoDoCuphead.filter(({ etapa }) => etapa === id).map(({ id }) => id),
        ...(id === 'expert' && plataforma === 'playstation' ? [idDaPlatinaDoCuphead] : [])],
    })),
  };
}
export const guiasDoCuphead = { steam: montarGuia('steam'), xbox: montarGuia('xbox'), playstation: montarGuia('playstation') };
export const guiaPublicadoDoCuphead = {
  versao_esquema: 2,
  manifesto: { identificador: 'casa-da-platina-cuphead', versao_pacote: '1.0.0',
    fonte: { nome: 'Guia Casa da Platina', autoria: 'Casa da Platina', endereco: fontesDoCuphead.roteiro },
    licenca: { identificador: 'GPL-3.0-only', endereco: 'https://www.gnu.org/licenses/gpl-3.0.html' } },
  jogo: jogoDoCuphead, guia: guiasDoCuphead.steam, conteudos: [],
} satisfies Pacote;
