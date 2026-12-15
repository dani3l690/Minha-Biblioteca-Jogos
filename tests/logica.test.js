'use strict';
const assert = require('assert');
const L = require('../www/logica.js');
let passed = 0;
function t(name, fn) { fn(); passed++; console.log('ok -', name); }

const amostra = [
  { nome: 'Zelda-like Aventura', plataforma: 'Steam', genero: 'Aventura', preco_original_brl: 100, preco_promo_brl: 50, preco_status: 'encontrado' },
  { nome: 'Águia de Aço', plataforma: 'Epic', genero: 'Tiro', preco_original_brl: 200, preco_promo_brl: 200, preco_status: 'encontrado' },
  { nome: 'barco a vapor', plataforma: 'GOG', genero: 'Simulação', preco_original_brl: 0, preco_promo_brl: 0, preco_status: 'encontrado' },
  { nome: 'Sem Preço Um', plataforma: 'Xbox', genero: 'RPG', preco_original_brl: null, preco_promo_brl: null, preco_status: 'verificar' },
  { nome: 'Aardvark Sem Preço', plataforma: 'Epic', genero: 'Puzzle', preco_original_brl: null, preco_promo_brl: null, preco_status: 'verificar' },
];

t('busca ignora acento e caixa', () => {
  assert.deepStrictEqual(
    L.filtrarJogos(amostra, { busca: 'aguia' }).map(j => j.nome), ['Águia de Aço']);
  assert.deepStrictEqual(
    L.filtrarJogos(amostra, { busca: 'BARCO' }).map(j => j.nome), ['barco a vapor']);
  assert.strictEqual(L.filtrarJogos(amostra, { busca: 'xyz' }).length, 0);
});

t('filtro por plataforma e gênero (combinados)', () => {
  assert.strictEqual(L.filtrarJogos(amostra, { plataforma: 'Epic' }).length, 2);
  assert.strictEqual(L.filtrarJogos(amostra, { genero: 'Tiro' }).length, 1);
  assert.strictEqual(
    L.filtrarJogos(amostra, { plataforma: 'Epic', genero: 'Puzzle' }).length, 1);
  assert.strictEqual(
    L.filtrarJogos(amostra, { plataforma: 'todas', genero: 'todos' }).length, 5);
});

t('contarPor traz contagens ordenadas', () => {
  assert.deepStrictEqual(L.contarPor(amostra, 'plataforma')[0], { valor: 'Epic', total: 2 });
  assert.strictEqual(
    L.contarPor(amostra, 'genero').reduce((s, g) => s + g.total, 0), 5);
});

t('ordenação A-Z e Z-A', () => {
  const az = L.ordenarJogos(amostra, 'az').map(j => j.nome);
  assert.strictEqual(az[0], 'Aardvark Sem Preço');
  assert.deepStrictEqual(L.ordenarJogos(amostra, 'za').map(j => j.nome), az.slice().reverse());
});

t('ordenação por plataforma e gênero agrupa com desempate por nome', () => {
  const porPlat = L.ordenarJogos(amostra, 'plataforma').map(j => j.plataforma);
  assert.deepStrictEqual(porPlat, ['Epic', 'Epic', 'GOG', 'Steam', 'Xbox']);
  const porGen = L.ordenarJogos(amostra, 'genero').map(j => j.genero);
  assert.deepStrictEqual(porGen, ['Aventura', 'Puzzle', 'RPG', 'Simulação', 'Tiro']);
});

t('maior/menor valor: sem preço sempre por último', () => {
  const maior = L.ordenarJogos(amostra, 'maior-valor');
  assert.deepStrictEqual(maior.slice(0, 3).map(j => j.preco_promo_brl), [200, 50, 0]);
  assert.ok(maior.slice(3).every(j => !L.temPreco(j)));
  const menor = L.ordenarJogos(amostra, 'menor-valor');
  assert.deepStrictEqual(menor.slice(0, 3).map(j => j.preco_promo_brl), [0, 50, 200]);
  assert.ok(menor.slice(3).every(j => !L.temPreco(j)));
});

t('ordenar não altera o array original e critério inválido cai para A-Z', () => {
  const antes = amostra.map(j => j.nome);
  L.ordenarJogos(amostra, 'maior-valor');
  assert.deepStrictEqual(amostra.map(j => j.nome), antes);
  assert.strictEqual(L.ordenarJogos(amostra, 'lixo')[0].nome, 'Aardvark Sem Preço');
});

t('resumo soma só com preço e calcula economia', () => {
  const r = L.resumir(amostra);
  assert.deepStrictEqual(r.total, {
    jogos: 5, comPreco: 3, semPreco: 2, original: 300, promo: 250, economia: 50,
  });
  const epic = r.plataformas.find(p => p.plataforma === 'Epic');
  assert.deepStrictEqual(
    { jogos: epic.jogos, comPreco: epic.comPreco, semPreco: epic.semPreco, promo: epic.promo },
    { jogos: 2, comPreco: 1, semPreco: 1, promo: 200 });
});

t('formatarBRL e verificar', () => {
  assert.ok(L.formatarBRL(1234.5).includes('1.234,50'));
  assert.strictEqual(L.formatarBRL(null), 'verificar');
  assert.strictEqual(L.formatarBRL(0).includes('0,00'), true);
});

console.log(passed + ' testes de lógica passaram');
