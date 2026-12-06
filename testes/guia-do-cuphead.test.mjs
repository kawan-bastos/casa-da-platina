import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { videosDoCuphead } from '../src/midias-do-cuphead.ts';
import {
  capitulosDoCuphead, catalogoDoCuphead, caminhoDoCuphead, guiasDoCuphead, idsDeProgressoDoCuphead,
  idSteamDoCuphead, plataformaDoCupheadSalva,
} from '../src/guia-do-cuphead.ts';

test('Cuphead separa 28 objetivos base e 14 DLC, com platina exclusiva do PlayStation', () => {
  assert.equal(caminhoDoCuphead, `#/jogos/steam/${idSteamDoCuphead}`);
  assert.deepEqual(Object.values(guiasDoCuphead).map(g => g.conquistas.length), [42, 42, 43]);
  assert.equal(guiasDoCuphead.playstation.conquistas.find(c=>c.identificador === 'a-kings-admiration').titulo, 'Endure');
  for (const [plataforma, g] of Object.entries(guiasDoCuphead)) {
    assert.equal(g.conquistas.filter(c => !c.dlc).length, plataforma === 'playstation' ? 29 : 28);
    assert.equal(g.conquistas.filter(c => c.dlc).length, 14);
    assert.equal(g.conquistas.some(c => c.identificador === 'grand-uproar'), plataforma === 'playstation');
  }
});
test('os vídeos dos passos têm alternativa permitida no navegador nativo', () => {
  const rust = readFileSync(new URL('../src-tauri/src/main.rs', import.meta.url), 'utf8');
  const titulos = new Set(capitulosDoCuphead.flatMap(c=>c.passos.map(p=>p.titulo)));
  for (const [titulo, video] of Object.entries(videosDoCuphead)) {
    assert.ok(titulos.has(titulo), titulo);
    assert.ok(rust.includes(`"${video.video}"`), video.video);
    assert.ok(video.canal && Number.isInteger(video.inicio) && video.inicio >= 0);
  }
});
test('Cuphead mantém vínculos íntegros entre conquistas, capítulos, listas e itens', () => {
  for (const g of Object.values(guiasDoCuphead)) {
    const conquistas = new Set(g.conquistas.map(c => c.identificador));
    const listas = new Set(g.listas.map(l => l.identificador));
    const itens = g.listas.flatMap(l => l.itens.map(i => i.identificador));
    assert.equal(conquistas.size, g.conquistas.length);
    assert.equal(new Set(itens).size, itens.length);
    assert.deepEqual(new Set(g.etapas.flatMap(e => e.conquistas)), conquistas);
    assert.deepEqual(new Set(g.etapas.flatMap(e => e.listas)), listas);
    for (const id of g.conquistas.flatMap(c => c.listas)) assert.ok(listas.has(id), id);
  }
});
test('Cuphead oferece uma entrada por moeda e preserva as três tarefas de habilidade separadas', () => {
  const listas = guiasDoCuphead.steam.listas;
  const base = listas.filter(l => l.identificador.startsWith('moedas-') && !l.dlc);
  assert.equal(base.flatMap(l => l.itens).length, 40);
  assert.equal(listas.find(l => l.identificador === 'moedas-dlc').itens.length, 16);
  assert.equal(base.filter(l => l.identificador.startsWith('moedas-fase')).length, 6);
  assert.ok(base.filter(l => l.identificador.startsWith('moedas-fase')).every(l => l.itens.length === 5));
  assert.equal(listas.find(l => l.identificador === 'notas-base').itens.length, 19);
  assert.equal(listas.find(l => l.identificador === 'expert-base').itens.length, 19);
  assert.equal(listas.find(l => l.identificador === 'pacifista-base').itens.length, 6);
  assert.equal(listas.find(l => l.identificador === 'notas-dlc').itens.length, 6);
});
test('Cuphead isola plataforma e edição sem reutilizar a chave de outro jogo', () => {
  assert.equal(new Set(Object.values(idsDeProgressoDoCuphead)).size, 3);
  assert.ok(Object.values(idsDeProgressoDoCuphead).every(id => id.includes('cuphead')));
  for (const p of ['steam', 'xbox', 'playstation']) assert.equal(plataformaDoCupheadSalva({getItem:()=>p}), p);
  assert.equal(plataformaDoCupheadSalva({getItem:()=> 'ps5'}), 'steam');
});
test('Cuphead fornece roteiro executável, mídia local válida e ícones em todos os objetivos Steam', () => {
  assert.equal(capitulosDoCuphead.length, 15);
  for (const c of capitulosDoCuphead) {
    assert.ok(c.local && c.alerta && c.passos.length >= 3, c.id);
    for (const p of c.passos) {
      assert.ok(p.onde && p.conferir && p.como.split('\n').length >= 3, p.titulo);
      if (p.imagem) assert.ok(existsSync(new URL(`../public/guias/cuphead/${p.imagem}`, import.meta.url)));
      if (p.video) assert.ok(/^[\w-]{11}$/.test(p.video.video) && p.video.inicio >= 0);
    }
  }
  assert.ok(catalogoDoCuphead.every(c => c.icone.startsWith('https://m.exophase.com/steam/awards/')));
});
test('Cuphead antecipa Regular, escolhas recuperáveis e combinação de cemitério variável', () => {
  const texto = capitulosDoCuphead.flatMap(c=>c.passos.map(p=>p.como)).join('\n');
  assert.match(capitulosDoCuphead[0].alerta, /Simple.*não entrega/);
  assert.match(texto, /mesmo espaço de save/);
  assert.match(texto, /não em relação ao túmulo que você acabou/);
  assert.match(texto, /Não conte repetição do mesmo chefe/);
  assert.match(texto, /Não tente impor S a todas as lutas/);
  const rust = readFileSync(new URL('../src-tauri/src/comandos_de_rastreamento_steam.rs', import.meta.url),'utf8');
  assert.match(rust, /JOGOS: \[u32; 3\].*ID_CUPHEAD/);
});
