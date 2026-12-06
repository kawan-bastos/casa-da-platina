import assert from 'node:assert/strict';
import { test } from 'node:test';
import { urlDoIconeDaConquista } from '../src/url-do-icone-da-conquista.ts';
import { iconesDoCuphead } from '../src/guia-do-cuphead.ts';

test('preserva as 43 URLs oficiais cadastradas para Cuphead, incluindo a platina PS4', () => {
  assert.equal(Object.keys(iconesDoCuphead).length, 43);
  for (const url of Object.values(iconesDoCuphead)) assert.equal(urlDoIconeDaConquista(url, 268910), url);
});
test('preserva nomes de arquivo Steam e URLs completas do AppID correspondente', () => {
  for (const id of [292030, 2124490, 268910]) {
    const url = `https://shared.fastly.steamstatic.com/community_assets/images/apps/${id}/abcdef.jpg`;
    assert.equal(urlDoIconeDaConquista('abcdef.jpg', id), url);
    assert.equal(urlDoIconeDaConquista(url, id), url);
  }
  const psn = 'https://m.exophase.com/psn/awards/s/0840781.png?abc';
  assert.equal(urlDoIconeDaConquista(psn, 268910), psn);
});
test('recusa origens e protocolos fora das fontes dos ícones', () => {
  for (const url of [null, '', 'javascript:alert(1)', '//example.com/a.png', 'https://example.com/a.png',
    'https://m.exophase.com/other/a.png', 'https://shared.fastly.steamstatic.com/community_assets/images/apps/1/a.png']) {
    assert.equal(urlDoIconeDaConquista(url, 268910), null);
  }
});
