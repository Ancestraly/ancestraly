'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { suggest } = require('./recipe-ai.js');
const { render } = require('./tools/train_recipe.cjs');

const samples = [
  ['Pâtes', 'Pâtes farcies', 'Pâte (semoule de blé dur, eau, œufs), farce (fromage, épinards, sel)'],
  ['Pâtes', 'Semoule de blé complète', 'Semoule de BLÉ dur complète bio'],
  ['Pâtes', 'Pâtes aux œufs', 'Semoule de BLÉ dur 78 %, ŒUFS entiers 22 %.'],
  ['Yaourts', 'Lait fermenté avec poudre ou protéines', 'Lait entier, protéines de lait, ferments lactiques'],
  ['Yaourts', 'Lait fermenté sucré', 'Lait, sucre, ferments lactiques, vanille'],
  ['Poissons', 'Poisson à l’huile d’olive', 'Filets de thon blanc, huile d’olive, sel marin'],
  ['Poissons', 'Poisson en sauce ou mariné', 'Maquereaux, sauce tomate, eau, sel'],
  ['Pain de mie', 'Pain aux graines ou aux céréales', 'Farine de blé, eau, levure, graines de lin, sel'],
  ['Pain de mie', 'Pain à la farine complète', 'Farine de blé complète, eau, levure boulangère, sel'],
  ['Huiles', 'Mélange d’huiles', 'Huiles de colza et de tournesol'],
  ['Jus et nectars', 'Boisson à base de concentré', 'Jus de pomme 100 % à base de concentré de pomme'],
  ['Jus et nectars', 'Boisson multifruit', 'Jus de pomme et jus de poire, vitamine C']
];

test('Modèle reproductible et autonome en contexte navigateur sans DOM', () => {
  const source = fs.readFileSync(require.resolve('./recipe-ai.js'),'utf8').replaceAll('\r\n','\n');
  assert.equal(render(),source);
  assert.ok(Buffer.byteLength(source) < 100000);
  const page = {};
  vm.runInNewContext(source,page);
  for (const [,,s] of samples) assert.deepEqual(JSON.parse(JSON.stringify(page.RecipeAI.suggest(s))),suggest(s));
});

test('Douze profils, termes cités à l’identique et aucune notation', () => {
  for (const [family,label,text] of samples) {
    const prediction = suggest(text);
    assert.equal(prediction?.label,label,text);
    assert.equal(prediction.family,family);
    assert.deepEqual(Object.keys(prediction).sort(),['evidence','explanation','family','label']);
    assert.ok(prediction.explanation.length > 10);
    assert.ok(prediction.evidence.length >= 2);
    for (const term of prediction.evidence) assert.ok(text.includes(term),term);
  }
});

test('Les avertissements et mentions de traces ne servent jamais d’indices', () => {
  for (const suffix of ['Traces d’œufs','Peut contenir des œufs','Fabriqué dans un atelier utilisant des œufs','Présence possible d’œufs','May contain œufs']) {
    assert.equal(suggest('Semoule de blé dur. '+suffix),null,suffix);
    const base = 'Jus de pomme et jus de poire';
    assert.deepEqual(suggest(base+'. '+suffix),suggest(base));
  }
});

test('Abstention sur les ambiguïtés, négations, hors sujet et entrées malformées', () => {
  for (const text of [
    null,undefined,1234,{},[], '','  ', 'œuf '.repeat(1300), 'ordinateur portable et son chargeur',
    'Semoule de blé dur sans œufs','Eau, sucre, acide citrique','Pur jus de pomme',
    'Jus de pomme et jus de pomme','Lait entier, ferments lactiques','Lait entier, ferments lactiques, sans sucre',
    'Huile d’olive et huile d’olive','Sardines, huile de colza, olives, sel',
    'Lait de vache, ferments lactiques, poudre de cacao','Thon à l’huile de tournesol, sel',
    'Semoule de blé dur, œufs, farce au fromage et ricotta'
  ]) assert.equal(suggest(text),null,String(text));
});
