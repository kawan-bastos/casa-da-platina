// Preparação editorial; não baixa arte nem é executada no computador do jogador.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import localizacao from '../conteudo/localizacao-mapa-kaer-morhen.json' with { type: 'json' };
import { categoriasDeKaerMorhen, iconesDeKaerMorhen, conteudoDeKaerMorhen, nomeDeKaerMorhen } from './conteudo-mapa-kaer-morhen.mjs';

const revisao = '76f436674a51e2b5a620d09ec82416b6f3ee7ee9';
const raiz = `https://raw.githubusercontent.com/msinger/witcher3map/${revisao}/`;
async function lerFonte(caminho, local) {
  if (local) return readFile(local, 'utf8');
  const resposta = await fetch(raiz + caminho);
  if (!resposta.ok) throw new Error(`Não foi possível obter a fonte de Kaer Morhen: ${caminho}`);
  return resposta.text();
}
const fonte = await lerFonte('files/scripts/mapdata-kaer_morhen.js', process.argv[2]);
const contexto = { window: {} };
runInNewContext(await lerFonte('files/scripts/quests.js', process.argv[3]) + '\nwindow.catalogo=quests;', contexto, { timeout: 1000 });
const catalogo = contexto.window.catalogo;
const blocos = [...fonte.matchAll(/^\t(\w+): \[/gm)];
const marcadores = [], excluidos = [], quantidades = {};
const divergencias = [{ referencia: 'gwentquest[0].before', valor_fonte: 'mainquest.baby',
  tratamento: 'Não aplicado: Kaer Morhen é liberada durante Bebê feio; as referências de Gwent confirmam a partida em Não há lugar como o lar. O cartão prioriza antes da Ilha da Neblina, sem prazo contraditório.' },
{ referencia: 'sidequest.berengar.after', valor_fonte: 'mainquest.baby',
  tratamento: 'Acesso durante o retorno em Bebê feio, sem exigir sua conclusão. A orientação prioriza Vesemir antes da Ilha da Neblina e a conclusão antes do conselho da batalha.' }];
for (const [tipo, categoria] of Object.entries(categoriasDeKaerMorhen)) {
  const indiceDoBloco = blocos.findIndex(b => b[1] === tipo);
  if (indiceDoBloco < 0) continue;
  const fim = blocos[indiceDoBloco + 1]?.index ?? fonte.indexOf('\n}; };');
  // Extrai só os literais selecionados, sem executar o motor ou qualquer mapa de interior.
  const entradas = runInNewContext('({' + fonte.slice(blocos[indiceDoBloco].index, fim) + '\n})', {}, { timeout: 1000 })[tipo];
  for (const [indice, entrada] of entradas.entries()) {
    const chave = ['sidequest', 'event'].includes(tipo) ? `${tipo}.${entrada.name}` : entrada.quest;
    const [grupoDaMissao, nomeDaMissao] = chave?.split('.') ?? [];
    const ficha = catalogo[grupoDaMissao]?.find(e => e.name === nomeDaMissao);
    const referencia = `${tipo}[${indice}]`;
    const motivo = [entrada, ficha].some(e => e?.notInGame || e?.disabled) ? 'Desativado ou inexistente na fonte'
      : [entrada, ficha].some(e => e?.mod || e?.hos || e?.baw) ? 'Mod ou expansão fora da seleção' : null;
    if (motivo) { excluidos.push({ referencia, motivo }); continue; }
    const coordenadas = typeof entrada.coords?.[0] === 'number' ? [entrada.coords] : entrada.coords;
    if (!coordenadas?.length) throw new Error(`Posição ausente na fonte: ${referencia}`);
    const conteudo = conteudoDeKaerMorhen(tipo, entrada);
    const avisos = [];
    if (ficha?.level) avisos.push(`Nível sugerido: ${ficha.level}.`);
    for (const dados of [entrada, ficha]) for (const campo of ['notBefore', 'after', 'before', 'weakBefore', 'during']) {
      if (tipo === 'gwentquest' && campo === 'before' && dados?.[campo] === 'mainquest.baby') continue;
      if (tipo === 'sidequest' && entrada.name === 'berengar' && campo === 'after' && dados?.[campo] === 'mainquest.baby') continue;
      for (const valor of Array.isArray(dados?.[campo]) ? dados[campo] : [dados?.[campo]]) {
        if (typeof valor !== 'string') continue;
        const nome = nomeDeKaerMorhen(`${valor}.label`);
        const aviso = campo === 'during' ? `Serviço durante ${nome}.`
          : ['before', 'weakBefore'].includes(campo) ? `Priorize antes de ${nome}.`
          : campo === 'after' ? `Requer ${nome}.` : `A disponibilidade depende do avanço de ${nome}.`;
        if (!avisos.includes(aviso)) avisos.push(aviso);
      }
    }
    if (entrada.underground) avisos.push('Ponto subterrâneo; procure a entrada da caverna, não o terreno acima.');
    if (entrada.underwater) avisos.push('Ponto submerso; observe o fôlego durante o mergulho.');
    const localizado = localizacao.textos[conteudo.chaveDoNome];
    for (const [posicao, coordenada] of coordenadas.entries()) {
      quantidades[tipo] = (quantidades[tipo] ?? 0) + 1;
      const numerar = coordenadas.length > 1 || conteudo.titulo === categoria[3];
      marcadores.push({ identificador: `kaer-morhen-${categoria[2]}-${indice + 1}-${posicao + 1}`,
        titulo: conteudo.titulo + (numerar ? ` · ${quantidades[tipo]}` : ''), texto: [conteudo.texto, ...avisos].join(' '),
        camada: categoria[0], x: coordenada[1] * 64, y: (160 - coordenada[0]) * 64,
        coordenada_original: coordenada, referencia_original: `${referencia}.coords[${posicao}]`,
        tipo_icone: iconesDeKaerMorhen[tipo] ?? tipo, titulo_original: localizado?.original ?? '',
        termos_busca: [localizado?.original, entrada.name, entrada.id, entrada.groupId, entrada.entrances].filter(Boolean).join(' '),
        ...(localizado?.identificador_texto ? { identificador_texto: localizado.identificador_texto } : {}),
        ...(chave ? { chave_missao: chave } : {}), ...(entrada.entrances ? { entradas_originais: entrada.entrances } : {}),
        ...(entrada.groupId ? { grupo_original: entrada.groupId } : {}),
        ...(conteudo.guia ? { guia: conteudo.guia } : {}), conquistas: [], itens: [], spoiler: null });
    }
  }
}
const camadas = [...new Map(Object.values(categoriasDeKaerMorhen).map(([identificador, titulo]) => [identificador, { identificador, titulo }])).values()];
await writeFile('conteudo/mapa-kaer-morhen.json', JSON.stringify({ fonte: {
  nome: 'Witcher 3 Map · Kaer Morhen', autoria: 'untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores',
  revisao, endereco: `https://github.com/msinger/witcher3map/blob/${revisao}/files/scripts/mapdata-kaer_morhen.js`,
  licenca: 'CC BY-NC-SA 4.0', endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', consulta: '2026-12-15',
  alteracoes: 'Seleção de posições publicadas, exclusão de entrada inexistente, nomes em português, descrições próprias e vínculos ao guia/checklists. Nove posições de diagramas com caminhos específicos e doze receitas individuais, sem multiplicar o marcador do corpo com quatro receitas. Prazos contraditórios tratados com registro de divergência. Coordenadas planas e IDs preservados, sem imagens, interiores ou alteração do motor otimizado.'
}, localizacao: localizacao.fonte, excluidos, divergencias, quantidades,
  identificador: 'kaer-morhen', titulo: 'Kaer Morhen', camadas,
  regioes: [{ identificador: 'kaer-morhen', titulo: 'Kaer Morhen', imagem: '', largura: 8192, altura: 10240, marcadores }],
}, null, 2) + '\n');
console.log(`${marcadores.length} posições de Kaer Morhen preparadas. Distribuição: ${JSON.stringify(quantidades)}. ${excluidos.length} entrada excluída.`);
