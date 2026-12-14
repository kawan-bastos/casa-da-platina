// Extrai somente dados de missões do jogo base. Não incorpora scripts, terreno ou ícones externos.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import localizacao from '../conteudo/localizacao-do-mapa-witcher.json' with { type: 'json' };
import { descricoesDasMissoes, descricaoDoContrato, vinculoDaMissao, nomesDosJogadores, itensDosJogadores } from './conteudo-adicional-velen-novigrad.mjs';

const revisao = '76f436674a51e2b5a620d09ec82416b6f3ee7ee9';
const raiz = `https://raw.githubusercontent.com/msinger/witcher3map/${revisao}/`;
async function lerFonte(caminho, local) {
  if (local) return readFile(local, 'utf8');
  const resposta = await fetch(raiz + caminho);
  if (!resposta.ok) throw new Error(`Não foi possível ler a fonte: ${caminho}`);
  return resposta.text();
}
const arquivo = 'files/scripts/mapdata-velen.js';
const fonte = await lerFonte(arquivo, process.argv[2]);
const contexto = { window: {} };
runInNewContext((await lerFonte('files/scripts/quests.js', process.argv[3])) + '\nwindow.catalogo = quests;', contexto, { timeout: 1000 });
const catalogo = contexto.window.catalogo;
const grupos = [...fonte.matchAll(/^\t(\w+): \[/gm)];
const marcadores = [], excluidos = [], reaproveitados = [];
for (const tipo of ['contract', 'sidequest', 'gwentquest']) {
  const indiceDoGrupo = grupos.findIndex((grupo) => grupo[1] === tipo);
  const trecho = fonte.slice(grupos[indiceDoGrupo].index, grupos[indiceDoGrupo + 1].index);
  const entradas = runInNewContext('({' + trecho + '\n})', {}, { timeout: 1000 })[tipo];
  for (const [indice, entrada] of entradas.entries()) {
    const chave = tipo === 'gwentquest' ? entrada.quest : `${tipo}.${entrada.name}`;
    const [categoria, nome] = chave.split('.');
    const ficha = catalogo[categoria]?.find((quest) => quest.name === nome);
    if (!ficha) throw new Error(`Missão sem ficha: ${chave}`);
    if (entrada.hos || entrada.baw || entrada.mod || ficha.hos || ficha.baw || ficha.mod) { excluidos.push(chave); continue; }
    // O Barão e Jogo grande já possuem IDs salvos no conjunto anterior; não criar outra conclusão para eles.
    if (tipo === 'gwentquest' && entrada.name === 'baron' || chave === 'sidequest.stakes') { reaproveitados.push(tipo === 'gwentquest' ? `gwentquest.${entrada.name}` : chave); continue; }
    const titulo = localizacao.missoes[chave];
    if (!titulo) throw new Error(`Nome não conferido em português: ${chave}`);
    const condicoes = [];
    for (const item of [entrada, ficha]) for (const campo of ['notBefore', 'after', 'before', 'weakBefore']) {
      const valores = Array.isArray(item[campo]) ? item[campo] : [item[campo]];
      for (const valor of valores) {
        const nome = localizacao.missoes[valor]?.texto;
        if (!nome) continue;
        const texto = ['notBefore','after'].includes(campo) ? `Disponibilidade ligada a ${nome}.` : `Priorize antes de ${nome}.`;
        if (!condicoes.includes(texto)) condicoes.push(texto);
      }
    }
    const subterraneo = entrada.underground ? 'O ponto fica em interior ou subsolo; procure o acesso seguindo o Diário.' : '';
    let texto = tipo === 'contract' ? descricaoDoContrato(nome)
      : descricoesDasMissoes[chave] ?? `Neste ponto, procure a interação de ${titulo.texto}. Ative a missão no Diário e acompanhe os objetivos antes de marcar sua conclusão.`;
    let vinculo = vinculoDaMissao(chave, ficha.region);
    if (tipo === 'gwentquest') {
      texto = `Desafie ${nomesDosJogadores[entrada.name]} durante ${titulo.texto}. Confira a carta recebida no baralho; a marcação deste jogador é manual.`;
      if (entrada.afterPlayer) texto += ` A fonte indica jogar antes com ${nomesDosJogadores[entrada.afterPlayer]}.`;
      vinculo = { ...vinculo, itens: [...(vinculo?.itens ?? []), ...(itensDosJogadores[entrada.name] ? [itensDosJogadores[entrada.name]] : [])] };
    }
    texto = [...condicoes, texto, subterraneo].filter(Boolean).join(' ');
    const coordenadas = typeof entrada.coords?.[0] === 'number' ? [entrada.coords] : entrada.coords;
    if (!coordenadas?.length) throw new Error(`Ponto sem posição: ${tipo}[${indice}]`);
    for (const [numero, coordenada] of coordenadas.entries()) {
      const tipoEmPortugues = tipo === 'contract' ? 'contrato' : tipo === 'sidequest' ? 'missao' : 'gwent-de-missao';
      marcadores.push({ identificador: `velen-${tipoEmPortugues}-${indice + 1}-${numero + 1}`,
        titulo: `${tipo === 'gwentquest' ? `Gwent · ${nomesDosJogadores[entrada.name]}` : titulo.texto}${coordenadas.length > 1 ? ` · ponto ${numero + 1}` : ''}`,
        texto, camada: tipo === 'contract' ? 'contratos' : tipo === 'sidequest' ? 'missoes' : 'gwent',
        x: coordenada[1] * 64, y: (256 - coordenada[0]) * 64, coordenada_original: coordenada,
        referencia_original: `${tipo}[${indice}].coords[${numero}]`, fonte_complementar: `https://github.com/msinger/witcher3map/blob/${revisao}/${arquivo}`,
        chave_missao: chave, identificador_texto: titulo.identificador_texto, titulo_original: titulo.original,
        termos_busca: `${titulo.original} ${entrada.name} ${titulo.texto}`,
        ...(vinculo ? { guia: { ...vinculo, itens: vinculo.itens ?? [], rotulo: vinculo.rotulo ?? 'Ver no guia' } } : {}),
        conquistas: [], itens: [], spoiler: null });
    }
  }
}
await writeFile('conteudo/complemento-mapa-velen-novigrad.json', JSON.stringify({ fonte: {
  nome: 'Witcher 3 Map · continuação comunitária', autoria: 'untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores',
  revisao, endereco: `https://github.com/msinger/witcher3map/blob/${revisao}/${arquivo}`, licenca: 'CC BY-NC-SA 4.0',
  endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', consulta: '2026-12-14',
  alteracoes: 'Extração de contratos, missões secundárias e jogadores de Gwent de missão; exclusão de Hearts of Stone, Blood and Wine e mods por marcações da posição e do catálogo; pares planos originais preservados, textos e vínculos editoriais em português.',
}, excluidos: [...new Set(excluidos)], reaproveitados: [...new Set(reaproveitados)], marcadores }, null, 2) + '\n');
console.log(`${marcadores.length} posições complementares do jogo base adaptadas.`);
