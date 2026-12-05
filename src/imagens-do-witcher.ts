import capa from './recursos/the-witcher-3/capa.jpg';
import destaque from './recursos/the-witcher-3/destaque.jpg';
import primeiraCaptura from './recursos/the-witcher-3/captura-01.jpg';
import segundaCaptura from './recursos/the-witcher-3/captura-02.jpg';
import terceiraCaptura from './recursos/the-witcher-3/captura-03.jpg';

export const imagensIncluidasDoWitcher = {
  capa,
  destaque,
  capturas: [primeiraCaptura, segundaCaptura, terceiraCaptura],
};

export const fonteDasImagensDoWitcher = 'https://store.steampowered.com/app/292030/';

const pastaDeCapturasDoGuia = `${import.meta.env.BASE_URL}guias/`;
const autorDoTrailer = 'Bandai Namco Europe · CC BY 3.0';
const trailerDeHeartsOfStone = 'https://commons.wikimedia.org/wiki/File:The_Witcher_3_Wild_Hunt_-_Hearts_of_Stone_unveiled_(Video_trailer_English).webm';

export const capturasDosPassos = {
  elsa: {
    url: 'https://wicher3-1.up.seesaa.net/image/2016-02-11_00007.jpg',
    descricao: 'Elsa, de vestido verde-escuro e lenço marrom, ao lado da lareira da taverna.',
    legenda: 'Elsa é a taverneira de vestido verde e lenço marrom. Fale com ela no balcão para abrir a loja de cartas.',
    credito: 'CD PROJEKT RED · imagem no guia Wicher3',
    fonte: 'https://wicher3-1.seesaa.net/article/433696858.html',
    largura: 1280,
    altura: 800,
  },
  aldert: {
    url: 'https://cdn.mos.cms.futurecdn.net/DyEgjihUZNbqx3XAbRUzSd.jpg',
    descricao: 'Aldert Geert, de chapéu escuro de aba larga e gola listrada, sentado diante de cartas de Gwent.',
    legenda: 'Reconheça Aldert pelo chapéu de aba larga e pela gola listrada. Procure-o sentado a uma mesa no salão da taverna.',
    credito: 'CD PROJEKT RED · imagem na GamesRadar+',
    fonte: 'https://www.gamesradar.com/games-like-hearthstone/',
    largura: 1920,
    altura: 1080,
  },
  cartaDeZoltan: {
    url: 'https://static1.millenium.org/articles/9/19/52/19/%40/1453539-zoltan-chivay-article_m-1.jpg',
    descricao: 'Carta Zoltan Chivay, com força 5, ícone de espada de combate corpo a corpo e um anão barbudo segurando uma espada.',
    legenda: 'Confirme o nome Zoltan Chivay, a força 5 e o ícone de combate corpo a corpo. A arte pode variar com o conjunto visual de Gwent.',
    credito: 'CD PROJEKT RED · imagem no guia Millenium',
    fonte: 'https://www.millenium.org/guide/195219.html',
    largura: 559,
    altura: 775,
  },
  inventario: {
    url: pastaDeCapturasDoGuia + 'captura-inventario.jpg',
    descricao: 'Inventário com os espaços de consumíveis abaixo do equipamento de Geralt.',
    legenda: 'Procure os espaços de consumíveis na parte inferior do equipamento. A imagem mostra a interface original em inglês.',
    credito: autorDoTrailer,
    fonte: 'https://commons.wikimedia.org/wiki/File:The_Witcher_3_Wild_Hunt_-_Inventory.jpg',
    largura: 960,
    altura: 576,
  },
  grifo: {
    url: primeiraCaptura,
    descricao: 'Geralt encara um grifo com asas abertas, cabeça de ave e garras.',
    legenda: 'Use a captura para reconhecer um grifo. O Diário da missão indica o local da caçada em Pomar Branco.',
    credito: 'CD PROJEKT RED · Steam',
    fonte: fonteDasImagensDoWitcher,
    largura: 1920,
    altura: 1080,
  },
  barao: {
    url: pastaDeCapturasDoGuia + 'captura-barao.jpg',
    descricao: 'Barão Sanguinário com barba grisalha e roupa vermelha.',
    legenda: 'Este é o Barão Sanguinário. Use o marcador da missão para chegar à residência dele no Poleiro do Corvo.',
    credito: autorDoTrailer,
    fonte: 'https://commons.wikimedia.org/wiki/File:The_Witcher_3_Wild_Hunt_-_Bloody_Baron.jpg',
    largura: 1920,
    altura: 1080,
  },
  leshen: {
    url: segundaCaptura,
    descricao: 'Leshen com crânio de cervo, chifres e corpo de madeira.',
    legenda: 'Reconheça o leshen pelos chifres, pelo crânio e pelo corpo de madeira. Para o troféu, siga as pistas da rota de Sven em Fayrlund.',
    credito: 'CD PROJEKT RED · Steam',
    fonte: fonteDasImagensDoWitcher,
    largura: 1920,
    altura: 1080,
  },
  sapo: {
    url: pastaDeCapturasDoGuia + 'captura-principe-sapo.jpg',
    descricao: 'Príncipe Sapo, o monstro de olhos amarelados dos esgotos de Oxenfurt.',
    legenda: 'Este é o primeiro chefe do contrato. Quando o Diário levar ao confronto com o Príncipe Sapo, salve antes de entrar.',
    credito: autorDoTrailer,
    fonte: trailerDeHeartsOfStone,
    largura: 1280,
    altura: 720,
  },
  shani: {
    url: pastaDeCapturasDoGuia + 'captura-shani-casamento.jpg',
    descricao: 'Shani, de cabelo ruivo, dança com Geralt no salão enfeitado do casamento.',
    legenda: 'Reconheça Shani pelo cabelo ruivo. Já no salão do casamento, confira a dança e as outras atividades antes de ir falar com Gaunter.',
    credito: autorDoTrailer,
    fonte: trailerDeHeartsOfStone,
    largura: 1280,
    altura: 720,
  },
  contos: {
    url: pastaDeCapturasDoGuia + 'captura-mundo-dos-contos.jpg',
    descricao: 'Geralt no Mundo dos Contos, cercado por cogumelos gigantes e personagens dos contos.',
    legenda: 'Os cogumelos gigantes ajudam a reconhecer o Mundo dos Contos. Quando chegar à aldeia, salve antes de falar com a menina dos fósforos.',
    credito: 'CD PROJEKT RED · Steam',
    fonte: 'https://store.steampowered.com/app/378648/The_Witcher_3_Wild_Hunt__Blood_and_Wine/',
    largura: 1920,
    altura: 1080,
  },
};
