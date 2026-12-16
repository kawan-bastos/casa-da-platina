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

const capturasDaGaleria: Readonly<Partial<Record<string, string>>> = { primeiraCaptura, segundaCaptura };

export function enderecoDaCapturaDoWitcher(arquivo: string) {
  return arquivo.startsWith('https://') ? arquivo
    : capturasDaGaleria[arquivo] ?? (import.meta.env.BASE_URL + 'guias/' + arquivo);
}
