import catalogo from '../conteudo/catalogo-dos-guias.json' with { type: 'json' };
import mapaDeEldenRing from '../conteudo/mapa-elden-ring.json' with { type: 'json' };
import acessosDeLimgrave from '../conteudo/midias/elden-ring/limgrave-acessos.png?no-inline';
import chefesDeLimgrave from '../conteudo/midias/elden-ring/limgrave-chefes.png?no-inline';
import coletasDeLimgrave from '../conteudo/midias/elden-ring/limgrave-coletas.png?no-inline';
import esquemaDeLimgrave from '../conteudo/midias/elden-ring/limgrave-esquema-v1.png?no-inline';
import gracasDeLimgrave from '../conteudo/midias/elden-ring/limgrave-gracas.png?no-inline';
import { lerMapaCompleto, type MapaIncluido } from './mapa-online';
import { raizDasMidiasOficiais } from './midias-dos-guias-oficiais';

const dadosDeEldenRing = lerMapaCompleto(mapaDeEldenRing);
const versaoDeEldenRing = catalogo.guias.find(({ id }) => id === 'elden-ring')?.mapa?.versao;
export const mapasOficiaisIncluidos = new Map<string, MapaIncluido>(dadosDeEldenRing && versaoDeEldenRing
  ? [['elden-ring', { versao: versaoDeEldenRing, dados: dadosDeEldenRing }]] : []);

const midiasIncluidas = new Map<string, string>([
  ['elden-ring/limgrave-acessos.png', acessosDeLimgrave],
  ['elden-ring/limgrave-chefes.png', chefesDeLimgrave],
  ['elden-ring/limgrave-coletas.png', coletasDeLimgrave],
  ['elden-ring/limgrave-esquema-v1.png', esquemaDeLimgrave],
  ['elden-ring/limgrave-gracas.png', gracasDeLimgrave],
].map(([arquivo, recurso]) => [raizDasMidiasOficiais + arquivo, recurso] as const));

export function midiaDoMapaOficial(endereco: string) {
  return midiasIncluidas.get(endereco) ?? endereco;
}
