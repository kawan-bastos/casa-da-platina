export type Configuracao = {
  sistema: string;
  processador: string;
  memoria: string;
  video: string;
  armazenamento: string;
  directX?: string;
  vram?: string;
};

export type RequisitosDaPlataforma = {
  plataforma: string;
  minimo: Configuracao;
  recomendado?: Configuracao;
  expansao?: { titulo: string; minimo: Configuracao };
  nota?: string;
};

const notaDoClienteWindows = 'O cliente Steam tem suporte a partir do Windows 10 de 64 bits.';
const notaDoClienteMac = 'O cliente Steam requer macOS 12 ou posterior.';

const minimoDeAShortHike = {
  processador: 'Intel ou AMD de dois núcleos, 2 GHz ou superior',
  memoria: '2 GB',
  video: 'Intel HD Graphics 4400 ou superior',
  armazenamento: '400 MB livres',
};

const cupheadNoMac = {
  sistema: 'OS X 10.11.x',
  processador: 'Intel Core i5 ou superior',
  memoria: '4 GB',
  video: 'Intel HD Graphics 4000 ou superior, com Metal',
  armazenamento: '4 GB livres',
};

export const requisitosDeSistema = new Map<number, readonly RequisitosDaPlataforma[]>([
  [1245620, [{
    plataforma: 'Windows',
    minimo: {
      sistema: 'Windows 10 de 64 bits',
      processador: 'Intel Core i5-8400 ou AMD Ryzen 3 3300X',
      memoria: '12 GB',
      video: 'GeForce GTX 1060 de 3 GB ou Radeon RX 580 de 4 GB',
      armazenamento: '60 GB livres',
      directX: '12',
    },
    recomendado: {
      sistema: 'Windows 10 ou 11 de 64 bits',
      processador: 'Intel Core i7-8700K ou AMD Ryzen 5 3600X',
      memoria: '16 GB',
      video: 'GeForce GTX 1070 de 8 GB ou Radeon RX Vega 56 de 8 GB',
      armazenamento: '60 GB livres',
      directX: '12',
    },
  }]],
  [292030, [{
    plataforma: 'Windows',
    minimo: {
      sistema: 'Windows 11 de 64 bits',
      processador: 'Intel Core i5-8400 ou AMD Ryzen 5 2600',
      memoria: '12 GB',
      video: 'GeForce GTX 1660, Radeon RX 5500 XT (8 GB) ou Intel Arc A580',
      vram: '6 GB',
      armazenamento: '60 GB livres em SSD',
    },
    recomendado: {
      sistema: 'Windows 11 de 64 bits',
      processador: 'Intel Core i7-8700K ou AMD Ryzen 5 3600X',
      memoria: '16 GB',
      video: 'GeForce RTX 2060 Super, Radeon RX 6600 XT ou Intel Arc B580',
      vram: '8 GB',
      armazenamento: '60 GB livres em SSD',
    },
  }]],
  [268910, [{
    plataforma: 'Windows',
    minimo: {
      sistema: 'Windows 7 de 64 bits',
      processador: 'Intel Core 2 Duo E8400 ou AMD Athlon 64 X2 6000+, a partir de 3 GHz',
      memoria: '3 GB',
      video: 'GeForce 9600 GT ou Radeon HD 3870 com 512 MB ou superior',
      armazenamento: '4 GB livres',
      directX: '11',
    },
    expansao: {
      titulo: 'The Delicious Last Course',
      minimo: {
        sistema: 'Windows 10 de 64 bits',
        processador: 'Intel Core 2 Duo E8400',
        memoria: '4 GB',
        video: 'Placa de vídeo com 2 GB de VRAM ou mais',
        armazenamento: '2 GB livres para a expansão',
        directX: '11',
      },
    },
    nota: notaDoClienteWindows,
  }, {
    plataforma: 'macOS',
    minimo: cupheadNoMac,
    expansao: { titulo: 'The Delicious Last Course', minimo: { ...cupheadNoMac, armazenamento: '2 GB livres para a expansão' } },
    nota: notaDoClienteMac,
  }]],
  [2124490, [{
    plataforma: 'Windows',
    minimo: {
      sistema: 'Windows 10 de 64 bits',
      processador: 'Intel Core i7-6700K ou AMD Ryzen 5 3600',
      memoria: '16 GB',
      video: 'GeForce GTX 1070 Ti, Radeon RX 5700 ou Intel Arc A750',
      armazenamento: '50 GB livres',
      directX: '12',
    },
    recomendado: {
      sistema: 'Windows 10 de 64 bits',
      processador: 'Intel Core i7-8700K ou AMD Ryzen 5 3600X',
      memoria: '16 GB',
      video: 'GeForce RTX 2080 ou Radeon RX 6800 XT',
      armazenamento: '50 GB livres',
      directX: '12',
    },
    nota: 'A loja recomenda SSD.',
  }]],
  [1055540, [{
    plataforma: 'Windows',
    minimo: { ...minimoDeAShortHike, sistema: 'Windows 7 SP1 ou posterior', directX: '11' },
    nota: notaDoClienteWindows,
  }, {
    plataforma: 'macOS',
    minimo: { ...minimoDeAShortHike, sistema: 'macOS 10.12 ou posterior' },
    nota: notaDoClienteMac,
  }, {
    plataforma: 'Linux',
    minimo: { ...minimoDeAShortHike, sistema: 'Ubuntu 16.04 de 64 bits ou posterior' },
  }]],
]);
