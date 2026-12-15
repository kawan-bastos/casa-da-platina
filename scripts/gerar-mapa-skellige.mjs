// Geração editorial dos dados incluídos; não baixa arte e não executa no computador do jogador.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import localizacao from '../conteudo/localizacao-mapa-skellige.json' with { type: 'json' };
import complemento from '../conteudo/complemento-mapa-skellige.json' with { type: 'json' };
import { categoriasDeSkellige, tiposDeSkellige, iconesDeSkellige, conteudoDeSkellige } from './conteudo-mapa-skellige.mjs';

const revisao = '76f436674a51e2b5a620d09ec82416b6f3ee7ee9';
const arquivo = 'files/scripts/mapdata-skellige.js';
const raiz = `https://raw.githubusercontent.com/msinger/witcher3map/${revisao}/`;
async function lerFonte(caminho, local) {
  if (local) return readFile(local, 'utf8');
  const resposta = await fetch(raiz + caminho);
  if (!resposta.ok) throw new Error(`Não foi possível obter a fonte de Skellige: ${caminho}`);
  return resposta.text();
}
const fonte = await lerFonte(arquivo, process.argv[2]);
const contexto = { window: {} };
runInNewContext((await lerFonte('files/scripts/quests.js', process.argv[3])) + '\nwindow.catalogo = quests;', contexto, { timeout: 1000 });
const catalogo = contexto.window.catalogo;
const blocos = [...fonte.matchAll(/^\t(\w+): \[/gm)];
const marcadores = [], excluidos = [], quantidades = {};
const nome = (chave) => {
  const texto = localizacao.textos[chave]?.texto;
  if (!texto) throw new Error(`Nome sem adaptação: ${chave}`);
  return texto;
};
function fichaDaMissao(chave) {
  const [tipo, nome] = chave?.split('.') ?? [];
  return catalogo[tipo]?.find((entrada) => entrada.name === nome);
}
for (const tipo of tiposDeSkellige) {
  const indiceDoBloco = blocos.findIndex((bloco) => bloco[1] === tipo);
  if (indiceDoBloco < 0) continue;
  const fim = blocos[indiceDoBloco + 1]?.index ?? fonte.indexOf('}; }; let calcInteriors');
  // Extrai somente literais dos tipos escolhidos, sem executar o motor, interiores ou funções externas.
  const entradas = runInNewContext('({' + fonte.slice(blocos[indiceDoBloco].index, fim) + '\n})', {}, { timeout: 1000 })[tipo];
  for (const [indice, entrada] of entradas.entries()) {
    const chave = ['contract', 'sidequest', 'event', 'treasurehunt'].includes(tipo) ? `${tipo}.${entrada.name}` : entrada.quest;
    const ficha = fichaDaMissao(chave);
    const referencia = `${tipo}[${indice}]`;
    const motivo = [entrada, ficha].some((e) => e?.disabled || e?.notInGame) ? 'Desativado ou inexistente na fonte'
      : [entrada, ficha].some((e) => e?.mod || e?.hos || e?.baw) ? 'Mod ou expansão fora da região'
      : entrada.extraDesc === 's:treasure.toodeep.desc' ? 'A fonte informa que só pode ser alcançado com mods'
      : entrada.desc === 's:shopkeeper.broken.desc' ? 'A fonte informa que o menu de comércio não funciona' : null;
    if (motivo) { excluidos.push({ referencia, motivo }); continue; }
    const coordenadas = typeof entrada.coords?.[0] === 'number' ? [entrada.coords] : entrada.coords;
    if (!coordenadas?.length) throw new Error(`Posição ausente na fonte: ${referencia}`);
    for (const [posicao, coordenada] of coordenadas.entries()) {
      const conteudo = conteudoDeSkellige(tipo, entrada, nome, posicao);
      const condicoes = [];
      if (ficha?.level) condicoes.push(`Nível sugerido: ${ficha.level}.`);
      for (const dados of [entrada, ficha]) for (const campo of ['notBefore', 'after', 'before', 'weakBefore', 'during']) {
        for (const valor of (Array.isArray(dados?.[campo]) ? dados[campo] : [dados?.[campo]])) {
          if (typeof valor !== 'string') continue;
          const tituloDaMissao = nome(`${valor}.label`);
          const aviso = campo === 'during' ? `Acesso durante ${tituloDaMissao}.`
            : ['before', 'weakBefore'].includes(campo) ? `Priorize antes de ${tituloDaMissao}.`
            : campo === 'after' ? `Disponível após ${tituloDaMissao}.` : `Avance ${tituloDaMissao} para liberar o acesso.`;
          if (!condicoes.includes(aviso)) condicoes.push(aviso);
        }
      }
      if (entrada.underground) condicoes.push('Ponto subterrâneo; procure a entrada da caverna ou passagem.');
      if (entrada.underwater) condicoes.push('Ponto submerso; observe o fôlego durante o mergulho.');
      let chaveDoNome = ['contract', 'sidequest', 'event', 'treasurehunt', 'gwentquest'].includes(tipo) ? `${tipo}.${entrada.name}.label`
        : tipo === 'signpost' ? `s:signpost.${entrada.name.split(':')[1]}.label`
        : tipo === 'harbor' ? `${entrada.name}.label` : typeof entrada.extraLabel === 'string' ? entrada.extraLabel : entrada.label;
      const localizado = typeof chaveDoNome === 'string' ? localizacao.textos[chaveDoNome] : undefined;
      const numero = (quantidades[tipo] ?? 0) + 1;
      quantidades[tipo] = numero;
      const precisaDeNumero = coordenadas.length > 1 || conteudo.titulo === categoriasDeSkellige[tipo][3]
        || ['pop', 'gwent', 'armorer', 'blacksmith'].includes(tipo);
      marcadores.push({ identificador: `skellige-${categoriasDeSkellige[tipo][2]}-${indice + 1}-${posicao + 1}`,
        titulo: conteudo.titulo + (precisaDeNumero ? ` · ${numero}` : ''),
        texto: [conteudo.texto, ...condicoes].join(' '), camada: categoriasDeSkellige[tipo][0],
        x: coordenada[1] * 64, y: (256 - coordenada[0]) * 64,
        coordenada_original: coordenada, referencia_original: `${referencia}.coords[${posicao}]`,
        tipo_icone: iconesDeSkellige[tipo] ?? tipo, titulo_original: localizado?.original ?? '',
        termos_busca: [localizado?.original, entrada.name, entrada.id, entrada.school, entrada.upgrade,
          ...(Array.isArray(entrada.extraLabel) ? entrada.extraLabel.map((c) => localizacao.textos[c]?.original) : [])].filter(Boolean).join(' '),
        ...(localizado?.identificador_texto ? { identificador_texto: localizado.identificador_texto } : {}),
        ...(chave ? { chave_missao: chave } : {}),
        ...(entrada.rescueFrom ? { resgate_original: entrada.rescueFrom } : {}),
        ...(entrada.entrances ? { entradas_originais: entrada.entrances } : {}),
        ...(conteudo.guia ? { guia: conteudo.guia } : {}), conquistas: [], itens: [], spoiler: null });
    }
  }
}
marcadores.push(...complemento.marcadores);
const categoriasUsadas = new Set(marcadores.map((ponto) => ponto.camada));
const camadas = [...new Map(Object.values(categoriasDeSkellige).filter(([id]) => categoriasUsadas.has(id))
  .map(([identificador, titulo]) => [identificador, { identificador, titulo }])).values()];
await writeFile('conteudo/mapa-skellige.json', JSON.stringify({
  fonte: { nome: 'Witcher 3 Map · Skellige', autoria: 'untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores',
    revisao, endereco: `https://github.com/msinger/witcher3map/blob/${revisao}/${arquivo}`,
    licenca: 'CC BY-NC-SA 4.0', endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', consulta: '2026-12-15',
    alteracoes: '717 posições anteriores preservadas; acréscimo do baú pessoal e de três posições complementares publicadas por root-BB, convertidas pelo procedimento de msinger. Descrições específicas de contratos e missões, vinte cópias de cartas ligadas às tavernas e vínculos individuais de lutas e contratos. Sem imagens, interiores, plantas, colmeias, tocos ou alteração do motor otimizado.' },
  localizacao: localizacao.fonte, fontes_complementares: [complemento.fonte, {
    endereco: `https://github.com/msinger/witcher3map/blob/${revisao}/files/scripts/cards.js`, revisao,
    licenca: 'CC BY-NC-SA 4.0', alteracoes: 'Relações de vinte cartas aos cinco taverneiros de Skellige, preservando as cópias e as chaves do checklist.'
  }], excluidos, quantidades, posicoes_complementares: complemento.marcadores.length,
  identificador: 'skellige', titulo: 'Skellige', camadas,
  regioes: [{ identificador: 'skellige', titulo: 'Skellige', imagem: '', largura: 16384, altura: 16384, marcadores }],
}, null, 2) + '\n');
console.log(`${marcadores.length} pontos de Skellige preparados. Distribuição: ${JSON.stringify(quantidades)}. ${excluidos.length} entradas excluídas.`);
