import capa from './recursos/the-witcher-3/capa.jpg';
import destaque from './recursos/the-witcher-3/destaque.jpg';
import primeiraCaptura from './recursos/the-witcher-3/captura-01.jpg';
import segundaCaptura from './recursos/the-witcher-3/captura-02.jpg';
import terceiraCaptura from './recursos/the-witcher-3/captura-03.jpg';

export const imagensIncluidasDoWitcher = {
  capa,
  destaque,
};

export const fonteDasImagensDoWitcher = 'https://store.steampowered.com/app/292030/';

const imagensSteam = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/';
const capturasDaSteam = [
  { arquivo: '3a3f430982cc3bccac1633d3ea60a30bf3d1ae9e', descricao: 'Geralt usa a armadura da Escola do Lobo junto a uma construção de pedra.' },
  { arquivo: '78ecbfb8bc64b8e9d4a372f4a8ffa5069e9325d0', descricao: 'Moradores e cavaleiros passam por uma rua movimentada, em frente ao portão da cidade.' },
  { arquivo: '203487f667e4ac00baf482b1c93c87a2b830a6fc', descricao: 'Ciri apoia a mão em raízes retorcidas em um lugar escuro.' },
  { arquivo: 'bd815be52023e2632855e01d3d7ba813a0b8d1a3', descricao: 'Um urso ruge entre pinheiros, com montanhas ao fundo.' },
].map(({ arquivo, descricao }) => ({
  incluida: `${imagensSteam}${arquivo}/ss_${arquivo}.1920x1080.jpg?t=1797005586`, descricao,
}));

export const galeriaDoWitcher = [
  { incluida: primeiraCaptura, descricao: 'Geralt encara um grifo em um campo, com montanhas nevadas ao fundo.' },
  { incluida: segundaCaptura, descricao: 'Geralt lança fogo contra um leshen em uma floresta escura.' },
  { incluida: terceiraCaptura, descricao: 'Um veleiro passa perto da costa rochosa de Skellige.' },
  ...capturasDaSteam,
];

const capturasIncluidasNoRoteiro: Readonly<Partial<Record<string, string>>> = { primeiraCaptura, segundaCaptura };

export function enderecoDaCapturaDoWitcher(arquivo: string) {
  return arquivo.startsWith('https://') ? arquivo
    : capturasIncluidasNoRoteiro[arquivo] ?? (import.meta.env.BASE_URL + 'guias/' + arquivo);
}
