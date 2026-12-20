'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {buildLibrary, render} = require('./tools/build_library.cjs');
const {grade} = require('./grading.js');
const reference = require('../referentiel/controle-v0.1.json');
const library = require('./library.js');
const {items} = library;

test('bibliothèque · génération reproductible et lecture dans le navigateur sans Node', () => {
  const script = fs.readFileSync(require.resolve('./library.js'), 'utf8').replaceAll('\r\n', '\n');
  assert.equal(script, render(), 'Régénérer avec node tools/build_library.cjs');
  assert.deepEqual(library, buildLibrary());
  const context = {};
  vm.runInNewContext(script, context);
  assert.deepEqual(structuredClone(context.AncestralyLibrary), library);
  assert.equal(library.version, '0.1');
  assert.equal(library.version, reference.version);
});

test('bibliothèque · 233 décisions distinctes, 13 familles et 4 sources de recette', () => {
  assert.equal(items.length, 233);
  assert.equal(new Set(items.map(f => f.id)).size, 233);
  assert.equal(new Set(items.map(f => f.name)).size, 233);
  assert.equal(new Set(items.map(f => f.kind)).size, 13);
  assert.equal(items.filter(f => f.source).length, 4);
  for (const f of items) {
    const c = reference.cas.find(c => 'ref-' + c.id === f.id);
    assert.ok(c && f.library === true && f.aliases.trim() && f.kind.trim(), f.id);
    assert.equal(f.name, c.libelle);
    assert.deepEqual(f.entrees, c.entrees);
    for (const field of ['source','consultation','marche']) assert.equal(f[field], c[field]);
    assert.doesNotMatch(JSON.stringify(f), /"(?:code|barcode|rang|grade|score|attendu|raisons)":/);
  }
});

test('bibliothèque · 248 cas décidés couverts, rang calculé identique au sein de chaque repère', () => {
  const observations = items.map(f => {
    const inputs = [f.entrees, ...f.alternativesEntrees];
    return {f, inputs, results:inputs.map(e => grade(structuredClone(e)))};
  });
  const decided = reference.cas.filter(c => c.attendu.etat === 'decide');
  assert.equal(decided.length, 248);
  assert.equal(reference.cas.length - decided.length, 21);
  assert.equal(items.filter(f => f.alternativesEntrees.length).length, 5);
  assert.equal(observations.flatMap(o => o.inputs).length, decided.length);
  for (const {f, inputs, results} of observations) {
    const matches = decided.filter(c => c.libelle === f.name);
    assert.equal(inputs.length, matches.length, f.id);
    assert.equal(new Set(results.map(r => r.rang)).size, 1, f.id);
    for (const c of matches) {
      const i = inputs.findIndex(e => JSON.stringify(e) === JSON.stringify(c.entrees));
      assert.ok(i >= 0, c.id);
      assert.equal(results[i].etat, 'decide', c.id);
      assert.equal(results[i].rang, c.attendu.rang, c.id);
    }
  }
});

test('bibliothèque · recherche des variantes et des synonymes', () => {
  const aliases = id => items.find(f => f.id === 'ref-' + id).aliases;
  for (const term of ['boeuf','viande','grass fed','grass-fed']) assert.ok(aliases('boeuf-herbe').includes(term));
  assert.doesNotMatch(aliases('boeuf-mixte'), /grass/);
  assert.match(aliases('fraise'), /myrtille/);
  assert.match(aliases('courge'), /butternut/);
  assert.match(aliases('huile-noix-raffinee'), /huile tournesol/);
});

test('bibliothèque · une nouvelle décision ou un retrait doit être revu', () => {
  const cas = reference.cas.filter(c => c.id !== 'pomme');
  assert.throws(() => buildLibrary({...reference, cas}), /non décidé.*pomme/);
  const addition = {...reference.cas.find(c => c.id === 'pomme'), id:'nouveau', libelle:'Nouveau'};
  assert.throws(() => buildLibrary({...reference, cas:[...reference.cas, addition]}), /sans famille.*Nouveau/);
});
