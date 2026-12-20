import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [pastaErGuide, pastaAtlas, saida] = process.argv.slice(2);
if (!pastaErGuide || !pastaAtlas || !saida) {
  throw new Error('Uso: node scripts/gerar-mapa-exploracao-elden-ring.mjs <ER 100%> <fontes do atlas> <JSON de saída>');
}

const texto = (pasta, nome) => readFileSync(join(pasta, nome), 'utf8').replace(/^\uFEFF/, '');
const json = (pasta, nome) => JSON.parse(texto(pasta, nome));
const lerCompass = (nome) => {
  const arquivo = texto(pastaAtlas, `compass-${nome}.ts`);
  const codificado = arquivo.match(/JSON\.parse\(("(?:\\.|[^"\\])*")\)/);
  if (codificado) return JSON.parse(JSON.parse(codificado[1]));
  return arquivo.split(/\r?\n/).map((linha) => linha.trim()).filter((linha) => linha.startsWith('{'))
    .map((linha) => JSON.parse(linha.replace(/,$/, '')));
};

const nomesBasicos = ['Goods', 'Weapon', 'Protector', 'Accessory', 'Magic', 'Npc', 'Place', 'Gem', 'Arts'];
const normalizar = (valor) => valor.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
const chave = (valor) => String(valor).normalize('NFKD').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
const en = json(pastaAtlas, 'msg-engus-item.json');
const pt = json(pastaAtlas, 'msg-porbr-item.json');
const porNome = new Map();
for (const grupo of nomesBasicos) {
  const procurar = (lista) => Object.entries(lista).find(([arquivo]) => arquivo.endsWith(`\\${grupo}Name.fmg`))?.[1] ?? {};
  const fonte = procurar(en);
  const traduzidos = procurar(pt);
  for (const [id, nome] of Object.entries(fonte)) {
    if (nome && traduzidos[id]) porNome.set(normalizar(nome), traduzidos[id]);
  }
}
const nomesEditoriais = new Map([
  ["Dragon's Pit", 'Poço do Dragão'],
  ["Church of Benediction", 'Igreja da Bênção'],
  ["Rabbath's Rise", 'Torre de Rabbath'],
  ['Dryleaf Dane', 'Dane da Folha Seca'],
  ['Fire Knight Queelign', 'Cavaleiro do Fogo Queelign'],
  ['Jagged Peak Drake', 'Dragão do Pico Dentado'],
  ['Golden Hippopotamus', 'Hipopótamo Dourado'],
  ['Scadutree Avatar', 'Avatar da Umbrárvore'],
  ['Promised Consort Radahn', 'Radahn, Consorte Prometido'],
  ['Divine Beast Dancing Lion', 'Leão Dançante, Besta Divina'],
  ['Needle Knight Leda', 'Leda, Cavaleira da Agulha'],
  ['Ancient Dragon Senessax', 'Dragão Ancestral Senessax'],
  ['Walking Mausoleum', 'Mausoléu Ambulante'],
  ['Remembrance Coffin', 'Caixão das Lembranças'],
  ['Nomadic Merchant', 'Mercador Nômade'],
  ['Isolated Merchant', 'Mercador Isolado'],
  ['Hermit Merchant', 'Mercador Eremita'],
  ['Ghostflame Dragon', 'Dragão da Chama Fantasma'],
  ['Furnace Golem', 'Golem da Fornalha'],
].map(([original, traduzido]) => [normalizar(original), traduzido]));
const localizar = (nome) => porNome.get(normalizar(nome)) ?? nomesEditoriais.get(normalizar(nome)) ?? nome;

const complemento = json(pastaErGuide, 'map-extras.json');
const itensDoMapa = json(pastaErGuide, 'items.json');
const marcadoresDoJogo = lerCompass('markers');
const conversoes = Map.groupBy(lerCompass('world-map-legacy-conv'), (entrada) => entrada.srcMapId);
const mapa = json('.', 'conteudo/mapa-elden-ring.json').mapa;
mapa.camadas = mapa.camadas.filter(({ identificador }) => !['consumiveis', 'saque-de-inimigos'].includes(identificador));
const codigos = new Map([
  ['terras-intermedias', 'overworld'],
  ['subterraneo', 'underground'],
  ['capital-em-cinzas', 'ashen'],
  ['reino-das-sombras', 'dlc'],
]);
mapa.credito = 'Cartografia © FromSoftware e Bandai Namco. Blocos 2D do ER 100% a partir do Fextralife. Posições do jogo compiladas com ER 100%, Elden Ring Compass e CreateDDy.';

const ashen = {
  identificador: 'capital-em-cinzas', titulo: 'Leyndell, Capital em Cinzas', imagem: '', largura: 256, altura: 256,
  terreno: {
    fonte: 'capital-em-cinzas', visaoGeral: true, limites: { sul: -140, oeste: 80, norte: -66, leste: 158 },
    enquadramento: { sul: -119, oeste: 101, norte: -84, leste: 139 }, zoomMinimo: 0, zoomMaximo: 6,
  },
  marcadores: [],
};
if (!mapa.regioes.some(({ identificador }) => identificador === ashen.identificador)) {
  mapa.regioes.splice(mapa.regioes.findIndex(({ identificador }) => identificador === 'reino-das-sombras'), 0, ashen);
}
const regioes = new Map(mapa.regioes.map((regiao) => [codigos.get(regiao.identificador), regiao]));
for (const regiao of mapa.regioes) {
  regiao.marcadores = regiao.marcadores.filter(({ identificador }) => !identificador.startsWith('atlas-'));
  for (const ponto of regiao.marcadores) {
    if (!ponto.destinosNoMapa) continue;
    ponto.destinosNoMapa = ponto.destinosNoMapa.filter((id) => !id.startsWith('atlas-'));
    if (!ponto.destinosNoMapa.length) delete ponto.destinosNoMapa;
  }
}

const categorias = [
  ['masmorras', 'Masmorras e cárceres', 'acessos', 3],
  ['personagens', 'NPCs e missões', 'acessos', 4],
  ['mercadores', 'Mercadores e serviços', 'acessos', 3.5],
  ['mausoleus', 'Mausoléus e caixões', 'acessos', 3],
  ['armas-escudos', 'Armas e escudos', 'coletas', 4.25],
  ['armaduras', 'Armaduras', 'coletas', 4.5],
  ['talismas', 'Talismãs', 'coletas', 4.25],
  ['cinzas-da-guerra', 'Cinzas da Guerra', 'coletas', 4.25],
  ['cinzas-espirituais', 'Cinzas espirituais', 'coletas', 4.25],
  ['magias-e-encantos', 'Feitiços e encantos', 'coletas', 4.25],
  ['sementes-e-lagrimas', 'Sementes e lágrimas', 'coletas', 4],
  ['pedras-de-forja', 'Pedras de forja', 'coletas', 5],
  ['melhorias-e-chaves', 'Melhorias e itens-chave', 'coletas', 4.25],
  ['sinos-e-receitas', 'Sinos e livros de receitas', 'coletas', 4.5],
  ['fragmentos-do-mapa', 'Fragmentos do mapa', 'coletas', 3],
  ['chefes', 'Chefes', 'chefes', 3],
  ['gracas', 'Graças', 'gracas', 3.25],
  ['acessos', 'Locais e acessos', 'acessos', 3.25],
  ['coletas', 'Coletas e preparação', 'coletas', 4.5],
  ['fragmentos-da-umbrarvore', 'Fragmentos da Umbrárvore', 'coletas', 4],
  ['cinzas-espirituais-reverenciadas', 'Cinzas Espirituais Reverenciadas', 'coletas', 4],
];
const camadaPorId = new Map(mapa.camadas.map((camada) => [camada.identificador, camada]));
const zoomPorCamada = new Map();
for (const [identificador, titulo, tipoDeIcone, zoom] of categorias) {
  zoomPorCamada.set(identificador, zoom);
  if (!camadaPorId.has(identificador)) {
    const camada = { identificador, titulo, icone: camadaPorId.get(tipoDeIcone).icone };
    mapa.camadas.push(camada);
    camadaPorId.set(identificador, camada);
  }
}

const mediana = (valores) => [...valores].sort((a, b) => a - b)[Math.floor(valores.length / 2)];
const paresNativos = new Map([
  ['overworld', [0.0243471, 10.509, 0.0242553, 16.986]],
  ['underground', [0.0245218, 9.610, 0.0242570, 16.930]],
  ['ashen', [0.0243471, 10.509, 0.0242553, 16.986]],
  ['dlc', [0.0234175, -0.218, 0.0234188, 14.809]],
]);
const mapaNativo = { M00: 'overworld', M01: 'underground', M10: 'dlc' };
const pontuar = (a, b, x, z) => (x - a) ** 2 + (z - b) ** 2;
function origemNativa({ mapId, x, z }) {
  const grade = /^m(60|61)_(\d+)_(\d+)_\d([0-2])$/.exec(mapId);
  if (grade) {
    const [, tipo, coluna, linha, nivel] = grade;
    const lado = 256 * 2 ** Number(nivel);
    return {
      carta: tipo === '60' ? 'overworld' : 'dlc', x: x + (Number(coluna) + 0.5) * lado,
      z: z + (Number(linha) + 0.5) * lado,
    };
  }
  const ancoras = conversoes.get(mapId.slice(0, 9));
  if (!ancoras) return;
  const melhor = ancoras.reduce((a, b) => pontuar(a.srcX, a.srcZ, x, z) <= pontuar(b.srcX, b.srcZ, x, z) ? a : b);
  const carta = mapId.startsWith('m11_05') ? 'ashen' : mapaNativo[melhor.master];
  if (carta) return { carta, x: melhor.addX + x, z: melhor.addZ + z };
}

function projetarBruto(entrada) {
  const origem = origemNativa(entrada);
  if (!origem) return;
  const [escalaX, inicioX, escalaY, inicioY] = paresNativos.get(origem.carta);
  return { carta: origem.carta, x: inicioX + escalaX * (origem.x - 7168),
    y: inicioY + escalaY * (16640 - origem.z) };
}

const gracasDiretas = Map.groupBy(complemento.graces, ({ code, name }) => `${code}/${normalizar(name)}`);
const deslocamentos = new Map();
for (const ponto of marcadoresDoJogo.filter(({ category }) => category === 'grace')) {
  const base = projetarBruto(ponto);
  if (!base) continue;
  const gracas = gracasDiretas.get(`${base.carta}/${normalizar(ponto.displayName)}`);
  if (gracas?.length !== 1) continue;
  const [{ lng, lat }] = gracas;
  const dx = lng - base.x;
  const dy = -lat - base.y;
  const mapaLocal = ponto.mapId.slice(0, 9);
  if (Math.hypot(dx, dy) > 4 && mapaLocal !== 'm13_00_00') continue;
  const pares = deslocamentos.get(mapaLocal) ?? [];
  pares.push([dx, dy]);
  deslocamentos.set(mapaLocal, pares);
}
const correcoes = new Map([...deslocamentos].map(([id, diferencas]) =>
  [id, [mediana(diferencas.map(([x]) => x)), mediana(diferencas.map(([, y]) => y))]]));

function projetar(entrada) {
  const base = projetarBruto(entrada);
  if (!base) return;
  const [dx, dy] = correcoes.get(entrada.mapId.slice(0, 9)) ?? [0, 0];
  return { carta: base.carta, x: base.x + dx, y: base.y + dy };
}

const nomesDaCarta = new Map();
const ids = new Set();
function indexar(carta, ponto, nomes) {
  ids.add(ponto.identificador);
  for (const nome of new Set(nomes.map(normalizar).filter(Boolean))) {
    const indice = `${carta}/${nome}`;
    const lista = nomesDaCarta.get(indice) ?? [];
    lista.push(ponto);
    nomesDaCarta.set(indice, lista);
  }
}

for (const [carta, regiao] of regioes) {
  for (const ponto of regiao.marcadores) indexar(carta, ponto, [ponto.titulo, ponto.termos_busca ?? '']);
}
const contagem = { semPosicao: {}, foraDaCarta: {}, duplicados: {}, importados: {} };
const contar = (grupo, origem) => { grupo[origem] = (grupo[origem] ?? 0) + 1; };

const camadasDeLugar = new Set(['acessos', 'masmorras', 'mausoleus']);
const camadasDeColeta = new Set(categorias.map(([id, , tipo]) => tipo === 'coletas' ? id : '').filter(Boolean));
function jaMapeado({ carta, x, y }, nomes, camada, origem) {
  return nomes.map(normalizar).some((nome) => nomesDaCarta.get(`${carta}/${nome}`)?.some((anterior) => {
    const mesmaCamada = anterior.camada === camada;
    const ambosLocais = camadasDeLugar.has(anterior.camada) && camadasDeLugar.has(camada);
    const ambasColetas = camadasDeColeta.has(anterior.camada) && camadasDeColeta.has(camada);
    if (!mesmaCamada && !ambosLocais && !ambasColetas) return false;
    const distancia = Math.hypot(anterior.x - x, anterior.y - y);
    if (anterior.identificador.startsWith('atlas-cp-')) return distancia < 0.07 && mesmaCamada;
    if (origem === 'er' && anterior.identificador.startsWith('atlas-er-')) return distancia < 0.13 && mesmaCamada;
    return distancia < (camada === 'chefes' || camada === 'gracas' ? 1.3 : 0.65);
  }));
}

function inserir({ id, pos, nome, titulo, camada, texto: descricao, origem, quantidade, nomes = [] }) {
  if (!pos || !nome) {
    contar(contagem.semPosicao, origem);
    return;
  }
  const { carta, x, y } = pos;
  const regiao = regioes.get(carta);
  const limites = regiao?.terreno.limites;
  if (!limites || !Number.isFinite(x) || !Number.isFinite(y)
    || x < limites.oeste || x > limites.leste || -y < limites.sul || -y > limites.norte) {
    contar(contagem.foraDaCarta, origem);
    return;
  }
  const traduzido = titulo ?? localizar(nome);
  const formasDoNome = [...new Set([nome, traduzido, ...nomes].filter(Boolean))];
  if (jaMapeado(pos, [nome, traduzido], camada, origem) || ids.has(id)) {
    contar(contagem.duplicados, origem);
    return;
  }
  const ponto = {
    identificador: id, titulo: quantidade > 1 ? `${traduzido} (×${quantidade})` : traduzido, camada,
    x: Number(x.toFixed(5)), y: Number(y.toFixed(5)), texto: descricao,
    zoomDeAparicao: zoomPorCamada.get(camada),
    conquistas: [], itens: [], spoiler: null,
  };
  const textoIndexado = normalizar(`${ponto.titulo} ${descricao}`);
  const termosAdicionais = formasDoNome.filter((forma) => !textoIndexado.includes(normalizar(forma)));
  if (termosAdicionais.length) ponto.termos_busca = termosAdicionais.join(' ');
  regiao.marcadores.push(ponto);
  indexar(carta, ponto, formasDoNome);
  contar(contagem.importados, origem);
  return ponto;
}

const posicaoDireta = ({ code, lng, lat }) => ({ carta: code, x: lng, y: -lat });
const tipoDeLugar = (nome) => /catacomb|cave|tunnel|hero.s grave|side tomb|evergaol|gaol|ruined forge|dragon.s pit/i.test(nome)
  ? 'masmorras' : /mausoleum|remembrance duplication coffin/i.test(nome) ? 'mausoleus' : 'acessos';

const categoriasEr = new Map(Object.entries({
  armor: 'armaduras', weapon: 'armas-escudos', shield: 'armas-escudos', talisman: 'talismas',
  'ash-of-war': 'cinzas-da-guerra', 'spirit-ash': 'cinzas-espirituais', incantation: 'magias-e-encantos', sorcery: 'magias-e-encantos',
  'golden-seed': 'sementes-e-lagrimas', 'sacred-tear': 'sementes-e-lagrimas', 'crystal-tear': 'sementes-e-lagrimas',
  cookbook: 'sinos-e-receitas', 'bell-bearing': 'sinos-e-receitas',
  'map-fragment': 'fragmentos-do-mapa', 'scadutree-fragment': 'fragmentos-da-umbrarvore',
  'revered-spirit-ash': 'cinzas-espirituais-reverenciadas',
}));

for (const ponto of complemento.graces) {
  inserir({ id: `atlas-er-graca-${chave(ponto.code)}-${ponto.markerId}`, pos: posicaoDireta(ponto), nome: ponto.name,
    camada: 'gracas', texto: 'Ative a Graça para registrar o ponto de viagem rápida.', origem: 'er' });
}
for (const ponto of complemento.locations) {
  const camada = tipoDeLugar(ponto.name);
  inserir({ id: `atlas-er-local-${chave(ponto.code)}-${ponto.markerId}`, pos: posicaoDireta(ponto), nome: ponto.name, camada,
    texto: camada === 'masmorras' ? 'Entrada ou ponto de chegada da masmorra indicado na carta.' : 'Local de referência para exploração.', origem: 'er' });
}
for (const ponto of complemento.smithingStones) {
  inserir({ id: `atlas-er-forja-${chave(ponto.code)}-${ponto.markerId}`, pos: posicaoDireta(ponto), nome: ponto.name,
    camada: 'pedras-de-forja', texto: 'Material para melhorar equipamento. Confira também a altura e o acesso ao ponto no jogo.', origem: 'er' });
}
for (const item of itensDoMapa) {
  if (!item.map || item.category === 'ammo') continue;
  // As 75 unidades das bênçãos já têm posições e quantidades editoriais no mapa da DLC.
  if (item.category === 'scadutree-fragment' || item.category === 'revered-spirit-ash') continue;
  inserir({ id: `atlas-er-item-${chave(item.id)}`, pos: posicaoDireta(item.map), nome: item.name,
    camada: categoriasEr.get(item.category) ?? 'melhorias-e-chaves',
    texto: item.missable === true ? 'Item que pode ficar indisponível com o avanço da campanha.' : 'Posição de aquisição do item.',
    origem: 'er' });
}

const arquivosCreateddy = new Map([
  ['locations-dungeons', 'masmorras'], ['locations-evergaols', 'masmorras'], ['enemies-night_boss', 'chefes'],
  ['locations-mausoleum', 'mausoleus'], ['locations-mausoleum_coffin', 'mausoleus'], ['npc-merchant', 'mercadores'],
]);
function *catalogar(valor, carta = 'overworld') {
  if (Array.isArray(valor)) {
    for (const entrada of valor) yield *catalogar(entrada, carta);
  } else if (valor && typeof valor === 'object') {
    if (typeof valor.name_en === 'string' && Number.isFinite(valor.x) && Number.isFinite(valor.y)) {
      yield [valor, carta];
    } else {
      for (const [grupo, filhos] of Object.entries(valor)) yield *catalogar(filhos,
        grupo === 'underground' ? 'underground' : grupo === 'dlc' ? 'dlc' : carta);
    }
  }
}

const gracasCd = [...catalogar(json(pastaAtlas, 'cd-DATA-locations-graces.json'))];
const ajustesCd = new Map();
for (const carta of ['overworld', 'underground', 'dlc']) {
  const ancoras = gracasCd.flatMap(([ponto, codigo]) => {
    if (codigo !== carta) return [];
    const gracas = gracasDiretas.get(`${carta}/${normalizar(ponto.name_en)}`);
    return gracas?.length === 1 ? [[ponto.x, ponto.y, gracas[0].lng, -gracas[0].lat]] : [];
  });
  if (ancoras.length < 4) continue;
  const escala = [0, 1].map((eixo) => mediana(ancoras.flatMap((ponto, i) => ancoras.slice(0, i)
    .filter((vizinho) => Math.abs(vizinho[eixo] - ponto[eixo]) > 400)
    .map((vizinho) => (vizinho[eixo + 2] - ponto[eixo + 2]) / (vizinho[eixo] - ponto[eixo])))));
  const inicio = escala.map((valor, eixo) => mediana(ancoras.map((ponto) => ponto[eixo + 2] - ponto[eixo] * valor)));
  ajustesCd.set(carta, [escala, inicio]);
}

for (const [arquivo, camada] of arquivosCreateddy) {
  const registros = json(pastaAtlas, `cd-DATA-${arquivo}.json`);
  let numero = 0;
  for (const [ponto, carta] of catalogar(registros)) {
    numero += 1;
    const ajuste = ajustesCd.get(carta);
    if (!ajuste) continue;
    const [[sx, sy], [ox, oy]] = ajuste;
    const nome = ponto.name_en;
    const descricao = camada === 'chefes' ? 'Encontro disponível à noite. Use uma Graça para adiantar o horário.'
      : camada === 'mercadores' ? 'Converse com o mercador para consultar o estoque.'
        : camada === 'mausoleus' ? 'Local para duplicar lembranças, sujeito ao tipo de mausoléu ou caixão.'
          : 'Entrada indicada na carta. Siga o acesso no cenário.';
    inserir({ id: `atlas-cd-${chave(arquivo)}-${chave(ponto.id ?? numero)}`, pos: { carta, x: ox + sx * ponto.x, y: oy + sy * ponto.y },
      nome, camada, texto: descricao, origem: 'cd' });
  }
}

const encontrosNpc = new Map([
  [20000700, ['Cavaleiro do Fogo Queelign · invasão de Belurat', 'A partir do Pequeno Altar Privado, suba as escadas e atravesse o pátio da árvore. Queelign invade nessa área.']],
  [2047460700, ['Cavaleiro do Fogo Queelign · Igreja da Cruzada', 'Aproxime-se do altar da Igreja da Cruzada para enfrentar a invasão e obter a Chave da Sala de Oração.']],
  [2049440700, ['Dane da Folha Seca · duelo de Moorth', 'Com a missiva do monge, faça o gesto Que Vença o Melhor em frente a Dane nas Ruínas de Moorth para iniciar o duelo.']],
  [2047400499, ['Logur, a Garra da Besta', 'Procure Logur no bosque a sudeste da primeira Graça da Planície Sepulcral.']],
  [2047440360, ['Moonrithyll, Cavaleira Cariana', 'O encontro acontece nas escadarias do Castelo Ensis durante a subida para Rellana.']],
  [2052420300, ['Mão Enlouquecedora', 'Siga a trilha do Bosque Abissal a partir da saída das catacumbas. O encontro hostil acontece perto do caminho da floresta.']],
]);
const chefesComMarcadorEditorial = new Set([
  10010800, 12020390, 12080800, 12090800, 19000800, 30200810,
  20000800, 20010800, 21010800, 22000800, 25000800, 28000800,
  40000800, 40010800, 41000800, 41010800, 41020800, 43000800, 43010800,
  2044450800, 2044470800, 2045440800, 2046380800, 2046400800, 2046410800,
  2046450800, 2046460800, 2047390800, 2047450800, 2048380850, 2048440800,
  2049410800, 2049430800, 2049430850, 2049450800, 2049480800, 2051440800,
  2051450800, 2050480800, 2052430800, 2052480800, 2054390800, 2054390850,
]);
const chefes = lerCompass('bosses');
for (const ponto of chefes) {
  if (chefesComMarcadorEditorial.has(ponto.defeatFlagId)) continue;
  const nome = ponto.name;
  if (!nome) {
    contar(contagem.semPosicao, 'chefe-sem-nome');
    continue;
  }
  const dupla = ponto.defeatFlagId === 2052400800;
  inserir({ id: `atlas-cp-chefe-${ponto.defeatFlagId}`, pos: projetar(ponto), nome,
    titulo: dupla ? 'Dupla de Dragões do Pico Dentado' : undefined, camada: 'chefes',
    texto: dupla ? 'Do primeiro dragão, suba a trilha até os dois dragões que disputam a bacia. Depois do encontro, procure Igon antes de seguir para Senessax.'
      : 'Posição do encontro. A entrada e a arena podem estar em alturas diferentes nas masmorras.',
    origem: 'cp' });
}

for (const ponto of marcadoresDoJogo) {
  if (ponto.category !== 'grace' && ponto.category !== 'npc') continue;
  const nome = ponto.displayName?.trim();
  if (!nome || /^(dummy|test|unknown|\?+|none)$/i.test(nome)) continue;
  const encontro = ponto.category === 'npc' ? encontrosNpc.get(ponto.entityId) : undefined;
  const camada = encontro ? 'chefes' : ponto.category === 'grace' ? 'gracas' : /merchant/i.test(nome) ? 'mercadores' : 'personagens';
  inserir({ id: `atlas-cp-${ponto.category}-${ponto.entityId}-${chave(ponto.mapId.slice(0, 9))}`,
    pos: projetar(ponto), nome, titulo: encontro?.[0], camada,
    texto: encontro?.[1] ?? (camada === 'gracas' ? 'Ative a Graça para registrar o ponto de viagem rápida.'
      : 'A presença do personagem neste local depende da etapa da campanha ou da missão.'),
    origem: 'cp' });
}

const tiposDeItem = new Map([
  ['goods', 'goods'], ['weapon', 'weapons'], ['armor', 'armor'], ['talisman', 'talismans'],
  ['ash-of-war', 'ashes-of-war'],
]);
const catalogos = new Map([...tiposDeItem].map(([tipo, nome]) => [tipo, new Map(lerCompass(nome).map((item) => [item.id, item]))]));
const categoriasDeMunicao = new Set(['Arrow', 'Greatarrow', 'Bolt', 'Greatbolt']);
const gruposDeColeta = new Map();
for (const entrada of lerCompass('placements')) {
  if (entrada.source === 'enemy') continue;
  const item = catalogos.get(entrada.itemType)?.get(entrada.itemId);
  if (!item?.name || /^(dummy|test|unknown|\[.*\]|none)$/i.test(item.name) || entrada.quantity <= 0 || entrada.chance <= 0) continue;
  if (entrada.itemType === 'weapon' && categoriasDeMunicao.has(item.category)) continue;
  if (entrada.source === 'event' && (entrada.entityId === 0 || (entrada.x === 0 && entrada.z === 0))) {
    contar(contagem.semPosicao, 'eventos-sem-ancora');
    continue;
  }
  const codigo = [entrada.mapId.slice(0, 9), entrada.source, entrada.entityId,
    entrada.x.toFixed(2), entrada.y.toFixed(2), entrada.z.toFixed(2)].join('/');
  const registro = gruposDeColeta.get(codigo) ?? { posicao: entrada, itens: new Map() };
  const itemAnterior = registro.itens.get(item.name);
  if (!itemAnterior || itemAnterior.chance < entrada.chance) registro.itens.set(item.name, { ...entrada, nome: item.name });
  gruposDeColeta.set(codigo, registro);
}

const classesDeEquipamento = new Map([
  ['weapon', 'armas-escudos'], ['armor', 'armaduras'], ['talisman', 'talismas'], ['ash-of-war', 'cinzas-da-guerra'],
]);
function categoriaDoItem(item) {
  if (classesDeEquipamento.has(item.itemType)) return classesDeEquipamento.get(item.itemType);
  if (/^Map: /i.test(item.nome)) return 'fragmentos-do-mapa';
  if (/Smithing Stone/i.test(item.nome)) return 'pedras-de-forja';
  if (/Sacred Tear|Golden Seed|Crystal Tear|Cracked Tear|Hardtear|Bubbletear|Seed Tear/i.test(item.nome)) return 'sementes-e-lagrimas';
  if (/Bell Bearing|Cookbook/i.test(item.nome)) return 'sinos-e-receitas';
  if (/Ashes$/i.test(item.nome)) return 'cinzas-espirituais';
  if (/Glovewort|Larval Tear|Memory Stone|Whetblade|Stonesword Key|Deathroot/i.test(item.nome)) return 'melhorias-e-chaves';
}

const chance = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 });
for (const [codigo, grupo] of gruposDeColeta) {
  const pos = projetar(grupo.posicao);
  for (const [camada, lista] of Map.groupBy(grupo.itens.values(), categoriaDoItem)) {
    if (!camada) continue;
    const itens = lista.filter(({ nome }) => nome !== 'Scadutree Fragment' && nome !== 'Revered Spirit Ash'
      && (!pos || !jaMapeado(pos, [nome, localizar(nome)], camada, 'cp')));
    if (!itens.length) continue;
    const entrada = itens[0];
    const detalhes = itens.map((item) => {
      const quantidade = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const probabilidade = item.chance < 1 ? ` (${chance.format(item.chance)} de chance base)` : '';
      return localizar(item.nome) + quantidade + probabilidade;
    });
    const rotulo = entrada.source === 'event' ? 'Recompensa de evento' : 'Coleta no cenário';
    const nome = entrada.nome;
    const descricao = itens.length > 1 ? `${rotulo} · ${detalhes.join(', ')}.`
      : entrada.chance < 1 ? `${rotulo} · ${chance.format(entrada.chance)} de chance base.` : `${rotulo}.`;
    inserir({ id: `atlas-cp-saque-${chave(codigo.replaceAll('-', 'n'))}-${camada}`, pos, nome,
      titulo: itens.length > 1 ? `${localizar(nome)} e mais ${itens.length - 1}` : undefined,
      camada, texto: descricao, nomes: itens.flatMap((item) => [item.nome, localizar(item.nome)]),
      quantidade: itens.length === 1 ? entrada.quantity : undefined, origem: 'cp' });
  }
}

const referenciasEditoriais = [
  ['prole-enxertada', 'Grafted Scion', 'Prole Enxertada · Capela da Antecipação',
    itensDoMapa.find(({ id }) => id === 'weapon-ornamental-straight-sword')?.map,
    'Reencontre a Prole Enxertada na capela do começo do jogo. Use o portal do Precipício da Antecipação nos Quatro Campanários. A vitória rende a espada ornamental e o escudo com brasão de fera.'],
  ['lagrima-perdida', 'Stray Mimic Tear', 'Lágrima Imitadora Errante',
    itensDoMapa.find(({ id }) => id === 'spirit-ash-blackflame-monk-amon')?.map,
    'No Caminho Oculto da Árvore Sacra, desça pelo trecho quebrado do corrimão até a passarela invisível. Abra o acesso à arena e procure a Raiz da Morte no baú após a luta.'],
  ['crisol-campanarios', 'Crucible Knight', 'Cavaleiro do Crisol · desvio dos Quatro Campanários',
    itensDoMapa.find(({ id }) => id === 'talisman-mottled-necklace')?.map,
    'Use o portal do Céu Noturno Incessante nos Quatro Campanários. A posição indica o caminho do Colar Mosqueado. Continue descendo pelas saliências da ilha para encontrar o cavaleiro.'],
  ['acesso-final-em-cinzas', 'Elden Beast', 'Radagon e Fera Prístina · acesso em Leyndell',
    complemento.graces.find(({ code, name }) => code === 'ashen' && /Elden Throne/.test(name)),
    'O ponto indica o acesso do Trono Prístino. Depois de Hoarah Loux, atravesse a abertura da Térvore para enfrentar Radagon e a Fera Prístina.'],
];
for (const [id, nome, titulo, posicao, descricao] of referenciasEditoriais) {
  if (!posicao) throw new Error(`Referência editorial ausente: ${id}`);
  inserir({ id: `atlas-editorial-${id}`, pos: posicaoDireta(posicao), nome, titulo,
    camada: 'chefes', texto: descricao, origem: 'editorial' });
}

const porId = new Map(mapa.regioes.flatMap(({ marcadores }) => marcadores).map((ponto) => [ponto.identificador, ponto]));
const vinculosComORoteiro = {
  'atlas-er-item-crystal-tear-purifying-crystal-tear': {
    capitulo: 'mohgwyn', passo: 'mohg-sangue',
    texto: 'Derrote Eleonora na Segunda Igreja de Marika. Misture a lágrima ao frasco para se proteger do ritual de Mohg.',
  },
  'atlas-er-item-talisman-erdtree-s-favor-2': {
    capitulo: 'capital-cinzas', passo: 'favor-tervore',
    texto: 'Volte das Terras Proibidas pelo elevador. Procure o galho grosso no lado sul do pátio coberto de cinzas.',
    passosRelacionados: [{ capitulo: 'capital-cinzas', passo: 'conjuntos' }],
    conquistas: ['talismas-lendarios'], itens: ['favor-da-tervore-dois'],
  },
  'atlas-er-graca-ashen-7251': {
    capitulo: 'capital-cinzas', passo: 'hoarah',
    texto: 'Ative esta Graça após Maliketh. Tome a escadaria e o elevador ao sul para voltar ao Santuário da Térvore.',
  },
  'atlas-cp-chefe-11050850': {
    capitulo: 'capital-cinzas', passo: 'hoarah',
    texto: 'Enfrente Gideon no Santuário da Térvore. Após a luta, prossiga pelos Aposentos da Rainha até o Trono Prístino.',
  },
  'atlas-cp-chefe-11050800': {
    titulo: 'Godfrey e Hoarah Loux · Trono Prístino', capitulo: 'capital-cinzas', passo: 'hoarah',
    texto: 'Suba dos Aposentos da Rainha até o Trono Prístino. Godfrey assume a forma de Hoarah Loux na segunda fase.',
    conquistas: ['hoarah-loux'],
  },
  'atlas-editorial-acesso-final-em-cinzas': {
    capitulo: 'finais', passo: 'chefe-final',
  },
  'atlas-er-graca-ashen-7662': {
    titulo: 'Marika Fraturada · escolhas de final', termos_busca: 'Fractured Marika Marika Quebrada',
    capitulo: 'finais', passo: 'backup',
    texto: 'Ative a Graça após vencer Radagon e a Fera Prístina. Se for usar um backup, faça a cópia antes de tocar a estátua ou o sinal azul.',
    passosRelacionados: [
      { capitulo: 'finais', passo: 'lorde-pristino' },
      { capitulo: 'finais', passo: 'era-estrelas' },
      { capitulo: 'finais', passo: 'chama-frenetica' },
    ],
    conquistas: ['lorde-pristino', 'era-das-estrelas', 'chama-frenetica'],
    itens: ['decisoes-dos-finais', 'sinal-azul-liberado', 'fim-lorde-pristino', 'fim-era-estrelas', 'fim-chama-frenetica'],
  },
  'atlas-er-local-ashen-7674': {
    titulo: 'Entrada do esgoto · Capital em Cinzas',
    capitulo: 'finais', passo: 'chama-frenetica',
    texto: 'Depois de Maliketh, desça pelo bueiro aberto na avenida principal. Use as vigas para chegar ao corredor da Graça Subterrâneo à Beira da Estrada.',
  },
  'atlas-er-graca-ashen-7673': {
    titulo: 'Catedral dos Renegados · Capital em Cinzas',
    capitulo: 'finais', passo: 'chama-frenetica',
    texto: 'Da Graça na arena de Mohg, golpeie o altar atrás do baú para abrir a descida até a Proscrição da Chama Frenética.',
  },
  'atlas-er-graca-ashen-7672': {
    titulo: 'Proscrição da Chama Frenética · Capital em Cinzas',
    capitulo: 'finais', passo: 'chama-frenetica',
    texto: 'Abra a porta dos Três Dedos só quando estiver pronto para esse final. Depois de receber a Chama, volte à Graça de Marika Fraturada.',
  },
};
for (const [id, vinculo] of Object.entries(vinculosComORoteiro)) {
  const ponto = porId.get(id);
  if (!ponto) throw new Error(`Marcador do roteiro ausente: ${id}`);
  Object.assign(ponto, vinculo);
}

const ligar = (partida, chegada) => {
  const a = porId.get(partida);
  if (a && porId.has(chegada)) a.destinosNoMapa = [...new Set([...a.destinosNoMapa ?? [], chegada])];
};
const entradaCinzas = regioes.get('ashen').marcadores.find(({ titulo, termos_busca }) =>
  /Leyndell, Capital of Ash|Leyndell, Capital das Cinzas/i.test(`${titulo} ${termos_busca ?? ''}`));
if (entradaCinzas) {
  ligar('maliketh-grande-ponte', entradaCinzas.identificador);
  ligar(entradaCinzas.identificador, 'maliketh-grande-ponte');
}
ligar('dlc-dragao-pe-pico-dentado', 'atlas-cp-chefe-2052400800');
ligar('atlas-cp-chefe-2052400800', 'dlc-dragao-pe-pico-dentado');
ligar('atlas-cp-chefe-2052400800', 'dlc-senessax');
ligar('dlc-ruinas-moorth', 'atlas-cp-npc-2049440700-m61-49-44');
ligar('atlas-cp-npc-2049440700-m61-49-44', 'dlc-ruinas-moorth');
ligar('dlc-belurat-entrada', 'atlas-cp-npc-20000700-m20-00-00');
ligar('atlas-cp-npc-20000700-m20-00-00', 'dlc-belurat-entrada');
ligar('dlc-fragmento-umbrarvore-33', 'atlas-cp-npc-2047460700-m61-47-46');
ligar('atlas-cp-npc-2047460700-m61-47-46', 'dlc-fragmento-umbrarvore-33');
ligar('atlas-er-local-overworld-1221', 'atlas-editorial-prole-enxertada');
ligar('atlas-editorial-prole-enxertada', 'atlas-er-graca-overworld-1355');
ligar('atlas-er-graca-overworld-1355', 'atlas-editorial-prole-enxertada');
ligar('atlas-er-graca-overworld-1355', 'atlas-editorial-crisol-campanarios');
ligar('atlas-editorial-crisol-campanarios', 'atlas-er-graca-overworld-1355');
ligar('atlas-er-graca-overworld-2968', 'atlas-editorial-lagrima-perdida');
ligar('atlas-editorial-lagrima-perdida', 'atlas-er-graca-overworld-2968');
ligar('trono-pristino-leyndell', 'atlas-editorial-acesso-final-em-cinzas');
ligar('terras-proibidas-leyndell', 'atlas-er-item-talisman-erdtree-s-favor-2');
ligar('atlas-er-graca-ashen-7251', 'atlas-cp-chefe-11050850');
ligar('atlas-cp-chefe-11050850', 'atlas-cp-chefe-11050800');
ligar('atlas-cp-chefe-11050800', 'atlas-editorial-acesso-final-em-cinzas');
ligar('atlas-editorial-acesso-final-em-cinzas', 'atlas-er-graca-ashen-7662');
ligar('atlas-er-local-ashen-7674', 'atlas-er-graca-ashen-7552');
ligar('atlas-er-graca-ashen-7552', 'atlas-er-graca-ashen-7673');
ligar('atlas-er-graca-ashen-7673', 'atlas-er-graca-ashen-7672');
ligar('atlas-er-graca-ashen-7672', 'atlas-er-graca-ashen-7662');
ligar('esgoto-proscricao-chama', 'atlas-er-graca-ashen-7672');
const trilhaDasSentinelas = porId.get('dlc-sentinelas-terras-interiores');
if (trilhaDasSentinelas) {
  trilhaDasSentinelas.titulo = 'Trilha das Sentinelas da Árvore · Terras Interiores';
  trilhaDasSentinelas.camada = 'acessos';
  ligar(trilhaDasSentinelas.identificador, 'atlas-cp-chefe-2050470800');
  ligar(trilhaDasSentinelas.identificador, 'atlas-cp-chefe-2050480860');
}

writeFileSync(saida, JSON.stringify({ mapa }, null, 2) + '\n');
console.log(JSON.stringify({
  ...contagem, cartas: mapa.regioes.map(({ identificador, marcadores }) => [identificador, marcadores.length]),
  total: porId.size, correcoes: { farum: correcoes.get('m13_00_00'), cinzas: correcoes.get('m11_05_00') },
}, null, 2));
