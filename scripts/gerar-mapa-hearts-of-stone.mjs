// Prepara o conteúdo incluído; não executa testes, não baixa arte e não roda no computador do jogador.
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import localizacao from '../conteudo/localizacao-mapa-hearts-of-stone.json' with { type: 'json' };
import { categoriasDeHeartsOfStone, prefixosDeHeartsOfStone, conteudoDeHeartsOfStone } from './conteudo-mapa-hearts-of-stone.mjs';

const revisao = '76f436674a51e2b5a620d09ec82416b6f3ee7ee9';
const raiz = `https://raw.githubusercontent.com/msinger/witcher3map/${revisao}/`;
const arquivo = 'files/scripts/mapdata-velen.js';
async function lerFonte(caminho, local) {
  if (local) return readFile(local, 'utf8');
  const resposta = await fetch(raiz + caminho);
  if (!resposta.ok) throw new Error(`Não foi possível ler a fonte de Hearts of Stone: ${caminho}`);
  return resposta.text();
}
const fonte = await lerFonte(arquivo, process.argv[2]);
const contexto = { window: {} };
runInNewContext((await lerFonte('files/scripts/quests.js', process.argv[3])) + '\nwindow.catalogo = quests;', contexto, { timeout: 1000 });
const catalogo = contexto.window.catalogo;
const grupos = [...fonte.matchAll(/^\t(\w+): \[/gm)];
const marcadores = [], excluidos = [];
const nome = (chave) => {
  const texto = localizacao.textos[chave]?.texto;
  if (!texto) throw new Error(`Nome sem adaptação: ${chave}`);
  return texto;
};
function fichaDaMissao(chave) {
  const [tipo, nome] = chave?.split('.') ?? [];
  return catalogo[tipo]?.find((entrada) => entrada.name === nome);
}
for (const tipo of Object.keys(categoriasDeHeartsOfStone)) {
  let ordem = 0;
  const grupo = grupos.findIndex((entrada) => entrada[1] === tipo);
  if (grupo < 0) throw new Error(`Bloco ausente: ${tipo}`);
  const fim = grupos[grupo + 1]?.index ?? fonte.indexOf('}; }; let calcInteriors');
  const entradas = runInNewContext('({' + fonte.slice(grupos[grupo].index, fim) + '\n})', {}, { timeout: 1000 })[tipo];
  for (const [indice, entrada] of entradas.entries()) {
    const chave = catalogo[tipo] ? `${tipo}.${entrada.name}` : entrada.quest;
    const ficha = fichaDaMissao(chave);
    if (!entrada.hos && !ficha?.hos) continue;
    const referencia = `${tipo}[${indice}]`;
    if (entrada.mod || entrada.baw || ficha?.mod || ficha?.baw) { excluidos.push(referencia); continue; }
    const coordenadas = typeof entrada.coords?.[0] === 'number' ? [entrada.coords] : entrada.coords;
    if (!coordenadas?.length) throw new Error(`Posição ausente na fonte: ${referencia}`);
    for (const [numero, coordenada] of coordenadas.entries()) {
      ordem++;
      const conteudo = conteudoDeHeartsOfStone(tipo, entrada, numero, nome);
      const condicoes = [];
      for (const dados of [entrada, ficha]) for (const campo of ['notBefore', 'after', 'before', 'weakBefore', 'during']) {
        const valores = Array.isArray(dados?.[campo]) ? dados[campo] : [dados?.[campo]];
        for (const valor of valores) {
          const texto = localizacao.textos[`${valor}.label`]?.texto;
          if (!texto) continue;
          const aviso = campo === 'during' ? `Disponível durante ${texto}.`
            : ['before', 'weakBefore'].includes(campo) ? `Priorize antes de ${texto}.` : `Disponibilidade ligada a ${texto}.`;
          if (!condicoes.includes(aviso)) condicoes.push(aviso);
        }
      }
      const chaveDoNome = ['sidequest','treasurehunt'].includes(tipo) ? `${chave}.label`
        : tipo === 'signpost' ? `v:signpost.${entrada.name.split(':')[1]}.label` : entrada.extraLabel ?? entrada.label;
      const nomeDaFonte = localizacao.textos[chaveDoNome];
      const tituloGenerico = conteudo.titulo === categoriasDeHeartsOfStone[tipo][1];
      marcadores.push({ identificador: `hos-${prefixosDeHeartsOfStone[tipo]}-${indice + 1}-${numero + 1}`,
        titulo: conteudo.titulo + (tituloGenerico && !['blacksmith','pid','event'].includes(tipo) ? ` · ${ordem}` : ''),
        texto: ['Hearts of Stone.', ...condicoes, conteudo.texto].join(' '), camada: conteudo.camada,
        x: coordenada[1] * 64, y: (256 - coordenada[0]) * 64, coordenada_original: coordenada,
        referencia_original: `${referencia}.coords[${numero}]`, tipo_icone: conteudo.icone,
        expansao: 'Hearts of Stone', titulo_original: nomeDaFonte?.original ?? '',
        termos_busca: ['Hearts of Stone HoS', nomeDaFonte?.original, entrada.id, entrada.name].filter(Boolean).join(' '),
        ...(nomeDaFonte?.identificador_texto ? { identificador_texto: nomeDaFonte.identificador_texto } : {}),
        ...(chave ? { chave_missao: chave } : {}),
        ...(conteudo.guia ? { guia: { ...conteudo.guia, rotulo: conteudo.guia.rotulo ?? 'Ver no guia' } } : {}),
        conquistas: [], itens: [], spoiler: null });
    }
  }
}
await writeFile('conteudo/mapa-hearts-of-stone.json', JSON.stringify({ fonte: {
  nome: 'Witcher 3 Map · Hearts of Stone', autoria: 'untamed0, BaHTsIzBEdEvi (root-BB), msinger, mcarver, Gerignak e colaboradores',
  revisao, endereco: `https://github.com/msinger/witcher3map/blob/${revisao}/${arquivo}`,
  licenca: 'CC BY-NC-SA 4.0', endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', consulta: '2026-12-14',
  alteracoes: 'Seleção de posições explícitas de Hearts of Stone por marcador ou ficha de missão; mods e Blood and Wine excluídos. Coordenadas preservadas, textos próprios em português, nomes selecionados conferidos por ID, relações editoriais sem sincronização de conclusão.'
}, localizacao: localizacao.fonte, excluidos, camadas: [{identificador: 'barcos', titulo:'Barcos'}], marcadores }, null, 2) + '\n');
console.log(`${marcadores.length} posições de Hearts of Stone preparadas.`);
