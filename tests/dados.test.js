'use strict';
/* Valida www/dados.js contra os números conhecidos da base limpa de 2026-12-15. */
const assert = require('assert');
const dados = require('../www/dados.js');
const L = require('../www/logica.js');
let passed = 0;
function t(name, fn) { fn(); passed++; console.log('ok -', name); }
const jogos = dados.jogos;

t('748 jogos na base limpa', () => {
  assert.strictEqual(jogos.length, 748);
});

t('contagens por plataforma: Epic 432, Steam 142, GOG 148, Xbox 26', () => {
  const contagens = Object.fromEntries(
    L.contarPor(jogos, 'plataforma').map(c => [c.valor, c.total]));
  assert.deepStrictEqual(contagens, { Epic: 432, Steam: 142, GOG: 148, Xbox: 26 });
});

t('totais batem: original R$ 52.489,72 e promo R$ 38.730,64', () => {
  const r = L.resumir(jogos);
  assert.strictEqual(r.total.original, 52489.72);
  assert.strictEqual(r.total.promo, 38730.64);
  assert.strictEqual(r.total.economia, 13759.08);
});

t('699 com preço, 49 sem preço (verificar), 699 com capa', () => {
  const r = L.resumir(jogos);
  assert.strictEqual(r.total.comPreco, 699);
  assert.strictEqual(r.total.semPreco, 49);
  assert.strictEqual(jogos.filter(j => j.preco_status === 'verificar').length, 49);
  assert.strictEqual(jogos.filter(j => j.capa_url).length, 699);
});

t('resumo por plataforma soma o total', () => {
  const r = L.resumir(jogos);
  const soma = campo => Math.round(
    r.plataformas.reduce((s, p) => s + p[campo], 0) * 100) / 100;
  assert.strictEqual(soma('jogos'), 748);
  assert.strictEqual(soma('original'), r.total.original);
  assert.strictEqual(soma('promo'), r.total.promo);
  assert.strictEqual(soma('comPreco'), 699);
  assert.strictEqual(soma('semPreco'), 49);
});

t('todo jogo tem nome, plataforma e gênero; promo nunca maior que original', () => {
  for (const j of jogos) {
    assert.ok(j.nome && j.plataforma && j.genero, JSON.stringify(j));
    if (L.temPreco(j)) {
      assert.ok(j.preco_original_brl >= j.preco_promo_brl, j.nome);
      assert.ok(j.preco_fonte, 'sem fonte: ' + j.nome);
    } else {
      assert.strictEqual(j.preco_status, 'verificar', j.nome);
    }
    if (j.capa_url) assert.ok(/^https:\/\//.test(j.capa_url), j.nome);
  }
});

t('busca/filtro/ordenação funcionam na base real', () => {
  const doom = L.filtrarJogos(jogos, { busca: 'doom' });
  assert.ok(doom.length >= 1 && doom.every(j => /doom/i.test(j.nome)));
  assert.strictEqual(L.filtrarJogos(jogos, { plataforma: 'Xbox' }).length, 26);
  const maior = L.ordenarJogos(jogos, 'maior-valor');
  assert.ok(L.temPreco(maior[0]));
  assert.ok(maior.slice(-49).every(j => !L.temPreco(j)),
    'os 49 sem preço devem fechar a lista de maior valor');
  const menor = L.ordenarJogos(jogos, 'menor-valor');
  assert.ok(menor.slice(-49).every(j => !L.temPreco(j)),
    'os 49 sem preço devem fechar a lista de menor valor');
});

console.log(passed + ' testes de dados passaram');
