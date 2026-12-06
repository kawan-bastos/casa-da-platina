import assert from 'node:assert/strict';
import { test as testar } from 'node:test';
import { existsSync } from 'node:fs';
import catalogoSteam from '../conteudo/conquistas-the-witcher-3.json' with { type: 'json' };
import {
  colecionaveisDoCapituloDoWitcher, conquistaDaPlatina, etapaDaCartaDeZoltan, guardarEscolhaDoGuia, guiasDoWitcher,
  identificadoresDoProgressoDoGuia, lerEscolhaDoGuia, listaDaCartaDeZoltan,
} from '../src/guia-do-witcher.ts';
import { conquistasDoGuiaDesbloqueadas, idDoPilotoSteam } from '../src/vinculos-com-a-steam.ts';
import { capitulosDasExpansoes, capitulosDoWitcher } from '../src/capitulos-do-witcher.ts';

testar('cobre os catálogos por plataforma e preserva as chaves do AppID 292030', () => {
  for (const [plataforma, guia] of Object.entries(guiasDoWitcher)) {
    const grupos = [null, 'Hearts of Stone', 'Blood and Wine'].map((grupo) =>
      guia.conquistas.filter(({ dlc }) => dlc === grupo));
    assert.deepEqual(grupos.map((grupo) => grupo.length), [plataforma === 'playstation' ? 53 : 52, 13, 13]);
    const ids = guia.conquistas.map(({ identificador }) => identificador);
    assert.equal(new Set(ids).size, ids.length);
    if (plataforma === 'xbox') {
      assert.deepEqual(grupos.map((grupo) => grupo.reduce((total, item) => total + item.gamerscore, 0)), [1000, 500, 500]);
    }
    if (plataforma === 'playstation') {
      assert.deepEqual(guiasDoWitcher.playstation.conquistas.filter(({ grau }) => grau === 'Platina')
        .map(({ identificador, dlc }) => [identificador, dlc]), [[conquistaDaPlatina, null]]);
    }
  }
  assert.deepEqual(new Set(guiasDoWitcher.steam.conquistas.map((item) => item.identificador_conquista_steam)),
    new Set(catalogoSteam.map(({ identificador }) => identificador)));
});

testar('exibe os desbloqueios da Steam somente no guia Steam, inclusive sem data registrada', () => {
  const desbloqueios = { CARD_COLLECTOR: null, EP1_3: 123, EP2_13: 456 };
  const resultados = Object.entries(guiasDoWitcher).map(([plataforma, guia]) =>
    conquistasDoGuiaDesbloqueadas(guia, plataforma === 'steam' ? idDoPilotoSteam : undefined, desbloqueios).size);
  assert.deepEqual(resultados, [3, 0, 0]);
  assert.equal(conquistasDoGuiaDesbloqueadas(guiasDoWitcher.xbox, idDoPilotoSteam, desbloqueios).size, 0);
  assert.equal(conquistasDoGuiaDesbloqueadas(guiasDoWitcher.playstation, idDoPilotoSteam, desbloqueios).size, 0);
});

testar('resolve os vínculos de roteiro, conquistas e checklists em cada edição', () => {
  for (const guia of Object.values(guiasDoWitcher)) {
    const ids = new Set(guia.conquistas.map(({ identificador }) => identificador));
    const listas = new Set(guia.listas.map(({ identificador }) => identificador));
    const itens = guia.listas.flatMap((lista) => lista.itens.map(({ identificador }) => identificador));
    assert.equal(new Set(itens).size, itens.length);
    assert.deepEqual(new Set(guia.etapas.flatMap((etapa) => etapa.conquistas)), ids);
    assert.deepEqual(new Set(guia.etapas.flatMap((etapa) => etapa.listas)),
      new Set([...listas].filter((id) => !id.startsWith('gwent-cartas-'))));
    for (const conquista of guia.conquistas) {
      assert.ok(conquista.listas.every((id) => listas.has(id)), conquista.identificador);
    }
    for (const [etapa, aviso] of [
      ['preparacao', 'dificuldade-campanha'], ['novigrad', 'baile-gwent'], ['novigrad', 'passiflora'],
      ['antes-ilha', 'entrada-ilha'], ['final-campanha', 'dijkstra-dialogo'], ['hos-inicio', 'casamento-hos'],
      ['hos-inicio', 'leilao-hos'], ['hos-final', 'mundo-pintado'], ['baw-inicio', 'golyat'],
      ['baw-inicio', 'torneio-toussaint'], ['baw-inicio', 'vinhedos'], ['baw-finais', 'finais-baw'],
    ]) {
      assert.ok(guia.etapas.find(({ identificador }) => identificador === etapa)
        ?.alertas.some(({ identificador }) => identificador === aviso), aviso);
    }
  }
});

testar('mantém o progresso antigo da Steam e usa chaves próprias nas listas de console', () => {
  assert.equal(identificadoresDoProgressoDoGuia.steam, 'guia-casa-the-witcher-3-remastered-steam-292030');
  assert.equal(new Set(Object.values(identificadoresDoProgressoDoGuia)).size, 4);
  assert.equal(etapaDaCartaDeZoltan.identificador, 'conferir-carta-de-zoltan');
  assert.deepEqual(listaDaCartaDeZoltan.itens.map(({ identificador }) => identificador), [
    'checar-colecao-de-gwent', 'confirmar-carta-na-colecao',
  ]);
});

testar('recupera plataforma e edição salvas e usa Steam numa abertura sem preferência', () => {
  const dados = new Map();
  const armazenamento = { getItem: (chave) => dados.get(chave), setItem: (chave, valor) => dados.set(chave, valor) };
  assert.deepEqual(lerEscolhaDoGuia(armazenamento), { plataforma: 'steam', edicao: 'ps5' });
  guardarEscolhaDoGuia(armazenamento, 'playstation', 'ps4');
  assert.deepEqual(lerEscolhaDoGuia(armazenamento), { plataforma: 'playstation', edicao: 'ps4' });
  guardarEscolhaDoGuia(armazenamento, 'xbox', 'ps4');
  assert.deepEqual(lerEscolhaDoGuia(armazenamento), { plataforma: 'xbox', edicao: 'ps4' });
});

testar('oferece passos localizáveis e um percurso visual do início ao fim', () => {
  const capitulos = { ...capitulosDoWitcher, ...capitulosDasExpansoes };
  assert.deepEqual(Object.keys(capitulos), guiasDoWitcher.steam.etapas
    .filter(({ identificador }) => identificador !== etapaDaCartaDeZoltan.identificador)
    .map(({ identificador }) => identificador));
  for (const plataforma of Object.values(guiasDoWitcher)) {
    for (const [id, capitulo] of Object.entries(capitulos)) {
      assert.ok(capitulo.percurso.length >= 3 && capitulo.passos.length >= 3, id);
      assert.equal(new URL(capitulo.consulta.url).protocol, 'https:');
      assert.ok(capitulo.passos.some(({ imagem }) => imagem
        && existsSync(new URL(`../public/guias/${imagem.arquivo}`, import.meta.url))), id);
      for (const { titulo, onde, como, conquista, checklist } of capitulo.passos) {
        assert.ok(titulo && onde && como, id);
        if (id !== 'pomar-branco') assert.ok(como.split('\n').length >= 3, titulo);
        if (conquista) assert.ok(plataforma.conquistas.some(({ identificador }) => identificador === conquista), conquista);
        if (checklist) assert.ok(plataforma.listas.some(({ identificador }) => identificador === checklist), checklist);
      }
    }
  }
});

testar('oferece a coleção de Gwent nas três plataformas com uma marcação por cópia', () => {
  for (const guia of Object.values(guiasDoWitcher)) {
    const listas = guia.listas.filter(({ identificador }) => identificador.startsWith('gwent-cartas-'));
    const contar = (grupo) => listas.filter(({ titulo }) => titulo.endsWith(` · ${grupo}`))
      .reduce((total, lista) => total + lista.itens.length, 0);
    assert.deepEqual(['Jogo base', 'Hearts of Stone', 'Blood and Wine', 'Bônus'].map(contar), [199, 12, 43, 1]);
    const cartas = listas.flatMap(({ itens }) => itens);
    assert.equal(new Set(cartas.map(({ identificador }) => identificador)).size, cartas.length);
    assert.ok(cartas.every(({ identificador }) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(identificador)));
    assert.equal(cartas.filter(({ texto }) => texto.startsWith('Tempestade de Skellige')).length, 3);
    assert.ok(cartas.some(({ texto }) => texto.startsWith('Zoltan Chivay')));
  }
});

testar('pré-marca apenas as cópias iniciais da campanha e preserva as chaves das cartas localizadas', () => {
  for (const { listas } of Object.values(guiasDoWitcher)) {
    const cartas = listas.filter(({ identificador }) => identificador.startsWith('gwent-cartas-'))
      .flatMap(({ itens }) => itens);
    assert.equal(cartas.filter(({ automatico }) => automatico).length, 35);
    const porChave = new Map(cartas.map((carta) => [carta.identificador, carta]));
    const listrasAzuis = 'gwent-cartas-reinos-do-norte-jogo-base-blue-stripes-commando';
    assert.deepEqual([1, 2, 3].map((copia) => porChave.get(`${listrasAzuis}-${copia}-de-3`).automatico),
      [true, true, undefined]);
    assert.match(porChave.get(`${listrasAzuis}-3-de-3`).texto, /^Comando dos Listras Azuis.*Elsa/);
    const clima = 'gwent-cartas-neutras-e-especiais-jogo-base';
    assert.match(porChave.get(`${clima}-clear-weather-2-de-3`).texto, /^Tempo Claro/);
    assert.equal(porChave.get(`${clima}-clear-weather-2-de-3`).automatico, true);
    assert.equal(porChave.get(`${clima}-zoltan-chivay`).automatico, undefined);
    const berserker = porChave.get('gwent-cartas-skellige-blood-and-wine-berserker');
    assert.match(berserker.texto, /Recebida com o baralho de Skellige/);
    assert.equal(berserker.automatico, undefined);
  }
});

testar('explica onde jogar a primeira partida de Gwent, a recompensa e quando salvar', () => {
  const passos = capitulosDoWitcher['pomar-branco'].passos;
  assert.ok(passos[0].antes?.includes('Vesemir'));
  assert.match(passos[1].onde, /Elsa.*balcão/);
  assert.match(passos[1].como, /Isca.*Catapulta.*Comando dos Listras Azuis.*Caçador de Dragões Saqueadores de Crinfrid.*Foltest/);
  assert.equal(passos[1].imagem.arquivo, 'pomar-branco-taverna.svg');
  assert.deepEqual(passos.slice(1, 4).map(({ captura }) => captura), ['elsa', 'aldert', 'cartaDeZoltan']);
  assert.match(passos[2].onde, /estudioso sentado a uma mesa/);
  assert.match(passos[2].como, /vencer duas rodadas/);
  assert.match(passos[2].conferir, /Zoltan Chivay/);
  assert.match(passos[3].como, /combate corpo a corpo com força 5/);
  assert.equal(passos[3].checklist, 'carta-de-zoltan');
});

testar('liga os colecionáveis dos capítulos às cópias correspondentes no checklist', () => {
  for (const { etapas, listas } of Object.values(guiasDoWitcher)) {
    const porEtapa = new Map(etapas.map((etapa) => [etapa.identificador, colecionaveisDoCapituloDoWitcher(etapa)]));
    for (const grupos of porEtapa.values()) {
      for (const { identificador, itens } of grupos) {
        assert.ok(itens.every((item) => listas.find((lista) => lista.identificador === identificador)?.itens.includes(item)));
        assert.ok(itens.every(({ automatico }) => !automatico));
      }
    }
    const pomar = porEtapa.get('pomar-branco').flatMap(({ itens }) => itens);
    assert.equal(pomar.length, 7);
    assert.ok(pomar.some(({ texto }) => texto.startsWith('Zoltan Chivay')));
    assert.equal(porEtapa.get('hos-inicio')[0].itens[0].texto.split(' · ')[0], 'Vaca');
    const toussaint = porEtapa.get('baw-limpeza').filter(({ identificador }) => identificador.startsWith('gwent-cartas-'))
      .flatMap(({ itens }) => itens);
    assert.equal(toussaint.length, 43);
    assert.equal(toussaint.filter(({ texto }) => texto.includes(' · Vencer ')).length, 19);
  }
});
