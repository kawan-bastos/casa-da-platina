// Adapta somente dados comunitários. Não baixa imagens nem ícones do jogo.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const revisao = '437241a978a13a1ca9114301d9ef887fadf4f260';
const raiz = `https://raw.githubusercontent.com/witcher3map/witcher3map/${revisao}/`;
const arquivo = 'assets/scripts/custom/mapdata-white_orchard.js';
const origem = `https://github.com/witcher3map/witcher3map/blob/${revisao}/${arquivo}`;
const resposta = process.argv[2] ? null : await fetch(raiz + arquivo);
if (resposta && !resposta.ok) throw new Error('Não foi possível consultar a fonte dos marcadores.');
const texto = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await resposta.text();
// O contexto isolado não oferece rede, arquivos ou funções do aplicativo à fonte.
const contexto = { window: {}, L: { latLng: () => null }, $: { t: (chave, opcoes) => opcoes?.sign ?? chave } };
runInNewContext(texto, contexto, { timeout: 1000 });
const dados = contexto.window.mapdata_white_orchard;
const categorias = {
  abandoned: ['locais-abandonados', 'Locais abandonados', 'Local abandonado', 'Elimine os monstros da área para permitir o retorno dos moradores. Confira a cena de repovoamento antes de marcar o local.'],
  armourer: ['servicos', 'Comércio e serviços', 'Willis · armeiro', 'Na vila de Pomar Branco, procure a forja de Willis. Converse com ele sobre o incêndio e conclua sua missão para liberar os serviços de armeiro amador.'],
  armourerstable: ['servicos', 'Comércio e serviços', 'Bancada de armeiro', 'Na guarnição nilfgaardiana, interaja com a bancada para receber o reforço temporário de armadura.'],
  banditcamp: ['acampamentos', 'Acampamentos de bandidos', 'Acampamento de bandidos', 'Aproxime-se com cuidado, elimine os bandidos e examine os baús com os sentidos de bruxo. Marque depois de conferir o saque.'],
  blacksmith: ['servicos', 'Comércio e serviços', 'Intendente · ferreiro', 'Na guarnição nilfgaardiana, procure o intendente para reparar equipamentos e fabricar espadas de nível amador.'],
  entrance: ['entradas', 'Entradas', 'Entrada subterrânea', 'Procure a abertura próxima ao ponto. Use os sentidos de bruxo e confira se o diário da missão pede uma passagem subterrânea.'],
  grindstone: ['servicos', 'Comércio e serviços', 'Pedra de amolar', 'Interaja com a pedra de amolar para receber um bônus temporário no dano das armas.'],
  guarded: ['tesouros', 'Tesouros', 'Tesouro guardado', 'Há um tesouro protegido por inimigos neste ponto. Confira o nível do guardião, limpe a área e procure o recipiente de saque com os sentidos de bruxo.'],
  gwent: ['gwent', 'Gwent', 'Aldert Geert · primeira partida', 'Antes de falar com Vesemir para sair de Pomar Branco, faça um save manual e vença o estudioso na taverna. Confira a carta de Zoltan Chivay na coleção. Aldert deixa a taverna quando a história avança; consulte as alternativas da sua edição no guia.'],
  herbalist: ['servicos', 'Comércio e serviços', 'Herbalista', 'Procure a herbalista para comprar ingredientes e fórmulas. O segundo ponto só recebe a comerciante depois que o local abandonado é libertado.'],
  hidden: ['tesouros', 'Tesouros', 'Tesouro escondido', 'Examine corpos, documentos e recipientes próximos com os sentidos de bruxo. Leia os documentos recolhidos e acompanhe a caça ao tesouro no diário.'],
  innkeep: ['gwent', 'Gwent', 'Elsa · cartas da taverna', 'Antes de conversar com Vesemir para deixar a região, faça um save manual, abra a loja de Elsa na taverna e compre todas as cartas disponíveis. Confira cada cópia no checklist. A taverneira sai quando a história avança; o guia explica a alternativa com Bram.'],
  monsternest: ['ninhos', 'Ninhos de monstros', 'Ninho de monstros', 'Derrote os monstros ao redor e leve uma bomba compatível, como Samum, para destruir o ninho. Interaja quando o jogo oferecer a ação e confira a destruição antes de marcar.'],
  notice: ['contratos', 'Contratos', 'Demônio do Poço · quadro de avisos', 'Na vila de Pomar Branco, leia o aviso do contrato Demônio do Poço. Ative o contrato no diário, fale com Odolan e siga a investigação até a Vila Abandonada. Marque este ponto ao concluir o contrato e receber a recompensa, não apenas ao ler o aviso.'],
  pop: ['locais-de-poder', 'Locais de Poder', 'Local de Poder', 'Segure o botão de interação diante da pedra até absorver o poder. A primeira absorção concede um ponto de habilidade. Para Poder para dar e vender, mantenha os bônus dos cinco sinais ativos ao mesmo tempo; visitar as seis pedras em momentos diferentes não comprova a conquista.'],
  poi: ['colecionaveis', 'Colecionáveis e descobertas', 'Descoberta', 'Confira o ponto com os sentidos de bruxo.'],
  shopkeeper: ['servicos', 'Comércio e serviços', 'Comerciante', 'Converse com o comerciante e examine o estoque antes de prosseguir.'],
  signpost: ['viagem', 'Viagem rápida', 'Placa de viagem rápida', 'Aproxime-se da placa para descobrir o ponto de viagem rápida. Use uma placa já descoberta para viajar a outra.'],
  smugglers: ['tesouros', 'Tesouros', 'Esconderijo de contrabandistas', 'Procure os recipientes de saque próximos à água. Confira o fôlego e a presença de monstros antes de mergulhar.'],
  spoils: ['tesouros', 'Tesouros', 'Despojos de guerra', 'Procure o saque na água e examine os recipientes com os sentidos de bruxo. Recupere o fôlego na superfície entre os mergulhos.'],
};
const placas = ['Vila Abandonada', 'Ponte Quebrada', 'Ponte da Canção Lamuriosa', 'Serraria', 'Moinho', 'Guarnição Nilfgaardiana', 'Ponte da Risada', 'Encruzilhada', 'Vau', 'Vila Saqueada'];
const pontos = [
  ['Campo de batalha', 'Examine os corpos e os recipientes no campo de batalha. O saque pode ajudar a conseguir dinheiro no início da campanha.'],
  ['Diagrama · espada de aço da Escola da Víbora', 'Nas ruínas ocupadas por bandidos, procure o baú com o diagrama da espada de aço e leia o relatório recolhido. Confira o diagrama no menu de fabricação.'],
  ['Diagrama · espada de prata da Escola da Víbora', 'No cemitério próximo ao Moinho, entre na cripta sob a capela. Quebre a porta com Aard ou golpes e examine os restos de Kolgrim. Recolha o diagrama e a carta; confira o diagrama no menu de fabricação.'],
  ['Caveira de cristal', 'Antes de deixar Pomar Branco, volte à área inicial próxima à Encruzilhada e procure o objeto no chão com os sentidos de bruxo. Confira a caveira de cristal no inventário antes de marcar.'],
];
const tipos = {
  abandoned: 'abandonado', armourer: 'armeiro', armourerstable: 'bancada', banditcamp: 'bandidos',
  blacksmith: 'ferreiro', entrance: 'entrada', grindstone: 'pedra-de-amolar', guarded: 'guardado', gwent: 'aldert',
  herbalist: 'herbalista', hidden: 'escondido', innkeep: 'elsa', monsternest: 'ninho', notice: 'quadro',
  pop: 'poder', poi: 'descoberta', shopkeeper: 'comerciante', signpost: 'placa', smugglers: 'contrabandistas', spoils: 'despojos',
};
const projetar = ([latitude, longitude]) => ({
  x: Number(((longitude + 180) / 360 * 4096).toFixed(3)),
  y: Number((-Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360)) / (2 * Math.PI) * 4096).toFixed(3)),
});
const marcadores = [];
for (const [tipo, entradas] of Object.entries(dados)) {
  if (!entradas.length) continue;
  const categoria = categorias[tipo];
  if (!categoria) throw new Error(`Categoria sem tradução: ${tipo}`);
  let numero = 0;
  for (const entrada of entradas) for (const coordenada of entrada.coords) {
    numero++;
    // Duas coordenadas quase coincidentes descrevem a mesma pedra junto à forja.
    if (tipo === 'grindstone' && numero === 2) continue;
    const [camada, , nome, descricao] = categoria;
    let titulo = `${nome} ${numero}`;
    let textoDoPonto = descricao;
    if (tipo === 'signpost') titulo = `Viagem rápida · ${placas[numero - 1]}`;
    if (tipo === 'pop') { const sinal = entrada.popupTitle.split('.').pop(); titulo = `Local de Poder · ${sinal[0].toUpperCase() + sinal.slice(1)}${numero === 1 ? ' (sudoeste)' : numero === 6 ? ' (leste)' : ''}`; }
    if (tipo === 'poi') [titulo, textoDoPonto] = pontos[numero - 1];
    if (['gwent', 'innkeep', 'notice', 'armourer', 'blacksmith', 'armourerstable'].includes(tipo)) titulo = nome;
    if (tipo === 'herbalist') { titulo = numero === 1 ? 'Tomira · herbalista' : 'Herbalista do santuário'; textoDoPonto = numero === 1 ? 'Procure Tomira na cabana a leste da Serraria durante a missão principal do grifo. Converse sobre a paciente para conhecer a missão secundária disponível e examine seu estoque de ingredientes.' : 'Liberte o local abandonado do santuário e espere o retorno dos moradores. Depois procure a herbalista que passa a vender ingredientes no local.'; }
    if (tipo === 'shopkeeper') { titulo = numero === 1 ? 'Bram · cartas e equipamentos' : 'Comerciante da Serraria'; textoDoPonto = numero === 1 ? 'Depois do resgate no início da história, Bram fica perto da Ponte da Canção Lamuriosa. Examine seu estoque; nas versões corrigidas, ele oferece as cartas perdidas da taverneira. Confira as alternativas da edição no guia e marque cada carta no checklist.' : 'Liberte o local abandonado próximo à Serraria e procure o comerciante que retorna. Ele vende ingredientes, pedras rúnicas e comida.'; }
    marcadores.push({ identificador: `pomar-${tipos[tipo]}-${numero}`,
      titulo, texto: textoDoPonto, camada, ...projetar(coordenada), coordenada_original: coordenada,
      referencia_original: `${tipo}[${entradas.indexOf(entrada)}]`, conquistas: [], itens: [], spoiler: null });
  }
}
const camadas = [...new Map(Object.values(categorias).map(([identificador, titulo]) => [identificador, { identificador, titulo }])).values()];
camadas.push({ identificador: 'missoes', titulo: 'Missões' });
for (const [base, identificador, titulo, textoDaMissao] of [
  ['Willis · armeiro', 'pomar-missao-forja', 'Willis · missão do incêndio', 'Na forja da vila, fale com Willis sobre o incêndio. Aceite investigar, faça um save manual e use os sentidos de bruxo atrás da forja para seguir as pistas. Confira a atualização no diário antes de retornar ao armeiro.'],
  ['Tomira · herbalista', 'pomar-missao-tomira', 'Tomira · paciente na cabana', 'Durante a busca pelos ingredientes para a caçada ao grifo, converse com Tomira sobre a mulher ferida na cabana. Faça um save manual antes de decidir como ajudar e acompanhe a missão no diário.'],
]) {
  const ponto = marcadores.find(({ titulo }) => titulo === base);
  marcadores.push({ ...ponto, identificador, titulo, texto: textoDaMissao, camada: 'missoes', fonte_complementar: 'https://www.gamebanshee.com/thewitcher3/walkthrough/location-whiteorchard.php' });
}
for (const ponto of marcadores.filter(({ referencia_original }) => !referencia_original.startsWith('signpost'))) {
  const placasDaRegiao = marcadores.filter(({ referencia_original }) => referencia_original.startsWith('signpost'));
  const proxima = placasDaRegiao.sort((a, b) => Math.hypot(a.x - ponto.x, a.y - ponto.y) - Math.hypot(b.x - ponto.x, b.y - ponto.y))[0];
  const horizontal = ponto.x - proxima.x;
  const vertical = ponto.y - proxima.y;
  const direcao = Math.hypot(horizontal, vertical) < 70 ? 'perto da'
    : Math.abs(horizontal) > Math.abs(vertical) * 2 ? horizontal > 0 ? 'a leste da' : 'a oeste da'
      : Math.abs(vertical) > Math.abs(horizontal) * 2 ? vertical > 0 ? 'ao sul da' : 'ao norte da'
        : `${vertical > 0 ? 'ao sud' : 'ao nord'}${horizontal > 0 ? 'este da' : 'oeste da'}`;
  ponto.texto += ` Referência de orientação: ${direcao} placa ${proxima.titulo.replace('Viagem rápida · ', '')}. A direção é aproximada; confira o terreno no jogo.`;
}
const resultado = { fonte: { nome: 'Witcher 3 Map', autoria: 'untamed0, mcarver e colaboradores', revisao, endereco: origem,
  licenca: 'CC BY-NC-SA 4.0', endereco_licenca: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  alteracoes: 'Seleção de Pomar Branco, projeção Mercator convertida para plano local, tradução e instruções em português, vínculos editoriais; removida uma pedra de amolar duplicada. Missões de Willis e Tomira usam a posição do serviço, com confirmação editorial adicional.', consulta: '2026-12-06' },
  identificador: 'pomar-branco', titulo: 'Pomar Branco', camadas,
  regioes: [{ identificador: 'pomar-branco', titulo: 'Pomar Branco', imagem: '', largura: 2560, altura: 2048, marcadores }] };
await mkdir('conteudo', { recursive: true });
await writeFile('conteudo/mapa-pomar-branco.json', JSON.stringify(resultado, null, 2) + '\n');
// Carta original de orientação: não reproduz a textura ou a cartografia extraída do jogo.
const nomes = new Map([[3, 'Ponte da Canção'], [4, 'Serraria'], [5, 'Moinho'], [6, 'Guarnição'], [8, 'Encruzilhada'], [10, 'Vila Saqueada'], [1, 'Vila Abandonada']]);
const referencias = marcadores.filter(({ referencia_original }) => referencia_original.startsWith('signpost')).flatMap((ponto) => {
  const numero = Number(ponto.identificador.split('-').pop());
  if (!nomes.has(numero)) return [];
  return [`<g transform="translate(${ponto.x},${ponto.y})"><circle r="24" fill="#25414b" stroke="#79adbb" stroke-width="4"/><text x="36" y="15">${nomes.get(numero)}</text></g>`];
});
const carta = `<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="2048" viewBox="0 0 2560 2048">
<title>Pomar Branco · carta esquemática</title><desc>Grade de orientação com placas de viagem rápida. Posições comunitárias; sem representação de estradas, rios ou relevo.</desc>
<defs><pattern id="grade" width="256" height="256" patternUnits="userSpaceOnUse"><path d="M256 0H0V256" fill="none" stroke="#29434b" stroke-width="3"/></pattern></defs>
<path fill="#142c34" d="M0 0h2560v2048H0z"/><path fill="url(#grade)" d="M0 0h2560v2048H0z"/>
<g fill="#88a3ac" font-family="sans-serif" font-size="40"><text x="70" y="105">POMAR BRANCO</text><text x="70" y="160" font-size="30">Carta esquemática · posições relativas</text><path d="M2390 220v-110m-25 40 25-40 25 40" stroke="#88a3ac" stroke-width="8" fill="none"/><text x="2375" y="85">N</text></g>
<g fill="#afc5cb" font-family="sans-serif" font-size="38" style="paint-order:stroke" stroke="#142c34" stroke-width="10" stroke-linejoin="round">${referencias.join('')}</g>
<text x="70" y="1990" fill="#88a3ac" font-family="sans-serif" font-size="30">Witcher 3 Map · untamed0, mcarver e colaboradores · adaptação Casa da Platina · CC BY-NC-SA 4.0</text>
</svg>`;
await mkdir('public/mapas', { recursive: true });
await writeFile('public/mapas/pomar-branco.svg', carta);
console.log(`${marcadores.length} marcadores adaptados.`);
