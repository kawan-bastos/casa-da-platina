// Geração editorial dos dados incluídos; não baixa arte nem executa no aplicativo.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import localizacao from '../conteudo/localizacao-mapa-toussaint.json' with { type: 'json' };
import { categoriasDeToussaint, iconesDeToussaint, conteudoDeToussaint, nomeDeToussaint } from './conteudo-mapa-toussaint.mjs';

const revisao = '76f436674a51e2b5a620d09ec82416b6f3ee7ee9';
const raiz = `https://raw.githubusercontent.com/msinger/witcher3map/${revisao}/`;
async function lerFonte(caminho, local) {
  if (local) return readFile(local, 'utf8');
  const resposta = await fetch(raiz + caminho);
  if (!resposta.ok) throw new Error(`Não foi possível obter a fonte de Toussaint: ${caminho}`);
  return resposta.text();
}
const fonte = await lerFonte('files/scripts/mapdata-toussaint.js', process.argv[2]);
const contexto = { window: {} };
runInNewContext(await lerFonte('files/scripts/quests.js', process.argv[3]) + '\nwindow.catalogo=quests;', contexto, { timeout: 1000 });
const catalogo = contexto.window.catalogo;
const blocos = [...fonte.matchAll(/^\t(\w+): \[/gm)];
const marcadores = [], excluidos = [], quantidades = {};
for (const [tipo, categoria] of Object.entries(categoriasDeToussaint)) {
  const indiceDoBloco = blocos.findIndex(b => b[1] === tipo);
  if (indiceDoBloco < 0) continue;
  const fim = blocos[indiceDoBloco + 1]?.index ?? fonte.indexOf('\n}; };');
  // Somente os literais escolhidos, sem motor externo, interiores ou recursos naturais.
  const entradas = runInNewContext('({' + fonte.slice(blocos[indiceDoBloco].index, fim) + '\n})', {}, { timeout: 1000 })[tipo];
  for (const [indice, entrada] of entradas.entries()) {
    const chave = ['contract', 'sidequest', 'event', 'treasurehunt'].includes(tipo) ? `${tipo}.${entrada.name}` : entrada.quest;
    const [grupo, nome] = chave?.split('.') ?? [];
    const ficha = catalogo[grupo]?.find(e => e.name === nome);
    const referencia = `${tipo}[${indice}]`;
    // Blood and Wine é o escopo desta região; não excluir o campo baw como em Skellige.
    const motivo = [entrada, ficha].some(e => e?.disabled || e?.notInGame) ? 'Desativado ou inexistente na fonte'
      : [entrada, ficha].some(e => e?.mod || e?.hos) ? 'Mod ou outra expansão fora da seleção'
      : entrada.label === '#__t:poi.photo__' ? 'A fonte informa que a fotografia fica fora da área jogável do mapa' : null;
    if (motivo) { excluidos.push({ referencia, motivo }); continue; }
    const coordenadas = typeof entrada.coords?.[0] === 'number' ? [entrada.coords] : entrada.coords;
    if (!coordenadas?.length) throw new Error(`Posição ausente na fonte: ${referencia}`);
    const conteudo = conteudoDeToussaint(tipo, entrada);
    const avisos = [];
    if (ficha?.level) avisos.push(`Nível sugerido: ${ficha.level}.`);
    for (const dados of [entrada, ficha]) for (const campo of ['notBefore', 'after', 'before', 'notAfter', 'weakBefore', 'during']) {
      for (const valor of Array.isArray(dados?.[campo]) ? dados[campo] : [dados?.[campo]]) {
        if (typeof valor !== 'string') continue;
        const nome = nomeDeToussaint(`${valor}.label`);
        const aviso = campo === 'during' ? `Acesso durante ${nome}.` : ['before', 'notAfter', 'weakBefore'].includes(campo)
          ? `Priorize antes de concluir ${nome}.` : campo === 'after' ? `Disponível após ${nome}.` : `A disponibilidade depende do avanço de ${nome}.`;
        if (!avisos.includes(aviso)) avisos.push(aviso);
      }
    }
    if (entrada.underground) avisos.push('Ponto subterrâneo; procure a entrada da caverna ou passagem, não o terreno acima.');
    if (entrada.underwater) avisos.push('Ponto submerso; observe o fôlego durante o mergulho.');
    const chaveDoNome = conteudo.chaveDoNome ?? (typeof entrada.extraLabel === 'string' ? entrada.extraLabel : undefined);
    const localizado = localizacao.textos[chaveDoNome];
    for (const [posicao, coordenada] of coordenadas.entries()) {
      quantidades[tipo] = (quantidades[tipo] ?? 0) + 1;
      const numerar = coordenadas.length > 1 || conteudo.titulo === categoria[3] || ['armorer', 'blacksmith'].includes(tipo);
      marcadores.push({ identificador: `toussaint-${categoria[2]}-${indice + 1}-${posicao + 1}`,
        titulo: conteudo.titulo + (numerar ? ` · ${quantidades[tipo]}` : ''), texto: [conteudo.texto, ...avisos].join(' '),
        camada: categoria[0], expansao: 'Blood and Wine', x: coordenada[1] * 64, y: (144 - coordenada[0]) * 64,
        coordenada_original: coordenada, referencia_original: `${referencia}.coords[${posicao}]`,
        tipo_icone: iconesDeToussaint[tipo] ?? tipo, titulo_original: localizado?.original ?? '',
        termos_busca: ['Blood and Wine', 'BaW', localizado?.original, localizado?.original_localizacao, entrada.name, entrada.id, entrada.groupId,
          ...(Array.isArray(entrada.extraLabel) ? entrada.extraLabel.map(c => localizacao.textos[c]?.original) : [])].filter(Boolean).join(' '),
        ...(localizado?.identificador_texto ? { identificador_texto: localizado.identificador_texto } : {}),
        ...(chave ? { chave_missao: chave } : {}), ...(entrada.entrances ? { entradas_originais: entrada.entrances } : {}),
        ...(entrada.rescueFrom ? { resgate_original: entrada.rescueFrom } : {}), ...(entrada.groupId ? { grupo_original: entrada.groupId } : {}),
        ...(conteudo.guia ? { guia: conteudo.guia } : {}), conquistas: [], itens: [], spoiler: null });
    }
  }
}
const categoriasUsadas = new Set(marcadores.map(p => p.camada));
const camadas = [...new Map(Object.values(categoriasDeToussaint).filter(([id]) => categoriasUsadas.has(id))
  .map(([identificador, titulo]) => [identificador, { identificador, titulo }])).values()];
await writeFile('conteudo/mapa-toussaint.json', JSON.stringify({ fonte: {
  nome: 'Witcher 3 Map · Toussaint', autoria: 'untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores',
  revisao, endereco: `https://github.com/msinger/witcher3map/blob/${revisao}/files/scripts/mapdata-toussaint.js`,
  licenca: 'CC BY-NC-SA 4.0', endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', consulta: '2026-12-15',
  alteracoes: 'Seleção de posições planas publicadas, exclusão de entradas inexistentes e fotografia fora da área jogável, nomes selecionados e redação própria em português. Blood and Wine explícito em cada ponto, 19 cartas relacionadas por identidade do vendedor com numeração anterior preservada, vínculos aos passos e checklists existentes. Sem interiores, recursos naturais, imagens ou alteração do motor otimizado.'
}, localizacao: localizacao.fonte, excluidos, quantidades,
  identificador: 'toussaint', titulo: 'Toussaint', camadas,
  regioes: [{ identificador: 'toussaint', titulo: 'Toussaint', imagem: '', largura: 9216, altura: 9216, marcadores }],
}, null, 2) + '\n');
console.log(`${marcadores.length} posições de Toussaint preparadas. Distribuição: ${JSON.stringify(quantidades)}. ${excluidos.length} entradas excluídas.`);
