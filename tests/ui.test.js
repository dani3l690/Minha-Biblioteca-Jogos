'use strict';
/* Sintaxe dos JS + presença dos elementos/recursos exigidos no index.html. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
let passed = 0;
function t(name, fn) { fn(); passed++; console.log('ok -', name); }
const www = path.join(__dirname, '..', 'www');
const html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');

t('sintaxe JS válida: dados.js, logica.js e script inline', () => {
  new vm.Script(fs.readFileSync(path.join(www, 'dados.js'), 'utf8'));
  new vm.Script(fs.readFileSync(path.join(www, 'logica.js'), 'utf8'));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.strictEqual(inline.length, 1);
  new vm.Script(inline[0]);
});

t('index.html é pt-BR, mobile-first e sem dependências externas', () => {
  assert.ok(html.includes('lang="pt-BR"'));
  assert.ok(html.includes('name="viewport"'));
  assert.ok(html.includes('<script src="dados.js"></script>'));
  assert.ok(html.includes('<script src="logica.js"></script>'));
  assert.ok(!/(src|href)="https?:\/\//.test(html),
    'nenhum recurso externo além das capas (que vêm dos dados)');
});

t('controles: busca, plataforma, gênero, ordenação e limpar filtros', () => {
  for (const id of ['busca', 'chips-plataforma', 'genero', 'ordenacao', 'limpar']) {
    assert.ok(html.includes('id="' + id + '"'), 'faltou #' + id);
  }
  for (const valor of ['az', 'za', 'plataforma', 'genero', 'maior-valor', 'menor-valor']) {
    assert.ok(html.includes('value="' + valor + '"'), 'faltou ordenação ' + valor);
  }
  assert.ok(html.includes('Limpar filtros'));
});

t('resumo, cards com capa lazy, placeholder e notas', () => {
  assert.ok(html.includes('Quanto você tem em jogo'));
  assert.ok(html.includes('loading="lazy"'));
  assert.ok(html.includes('onerror="this.remove()"'), 'erro de capa cai no placeholder');
  assert.ok(html.includes('placeholder'));
  assert.ok(html.includes('15/12/2026'));
  assert.ok(html.includes('Base limpa'));
  assert.ok(html.includes('verificar'));
});

t('capacitor.config.json e workflow no padrão esperado', () => {
  const raiz = path.join(__dirname, '..');
  const cap = JSON.parse(fs.readFileSync(path.join(raiz, 'capacitor.config.json'), 'utf8'));
  assert.strictEqual(cap.appId, 'com.minhabibliotecajogos.app');
  assert.strictEqual(cap.webDir, 'www');
  const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
  assert.ok(/^\^6\./.test(pkg.dependencies['@capacitor/core']));
  const wf = fs.readFileSync(
    path.join(raiz, '.github', 'workflows', 'build-apk.yml'), 'utf8');
  for (const trecho of ['npm ci', 'npm test', 'cap add android',
    'assembleDebug', 'upload-artifact']) {
    assert.ok(wf.includes(trecho), 'workflow sem: ' + trecho);
  }
});

console.log(passed + ' testes de UI passaram');
