const assert = require('node:assert/strict');
const test = require('node:test');
const {analyse} = require('./ingredients.js');

test('Pain de mie, proportions et ordre de la recette, mentions absentes et traces', () => {
  const fiche = {
    name:'Pain de mie sans sucres ajoutés',
    ingredients:'Ingrédients : farine de _blé_ 57,2 %, eau, levain (eau, farine de seigle), huile de colza, gluten de blé, levure, sel, émulsifiant : E471. Sans conservateurs. Peut contenir des traces de lait et de soja.'
  };
  const {ingredients, procedes, traces} = analyse(fiche);
  assert.deepEqual(ingredients.map(i => i.famille), ['Farine', 'Eau', 'Levain', 'Lipides', 'Gluten', 'Levure', 'Sel', 'Émulsifiant']);
  assert.equal(ingredients[0].nom, 'farine de blé 57,2 %');
  assert.equal(ingredients[2].nom, 'levain (eau, farine de seigle)');
  assert.ok(ingredients.every(i => i.detail && !('tier' in i)));
  assert.deepEqual(procedes, []);
  assert.equal(traces, 'Peut contenir des traces de lait et de soja.');
});

test('Les sous-ingrédients restent associés à leur composant, même sur plusieurs niveaux', () => {
  const {ingredients, procedes} = analyse({ingredients:'Garniture 20 % [cacao, chocolat (sucre, beurre de cacao), lait en poudre] ; eau\n2.5% sucre, sel.'});
  assert.deepEqual(ingredients.map(i => i.nom), ['Garniture 20 % [cacao, chocolat (sucre, beurre de cacao), lait en poudre]', 'eau', '2.5% sucre', 'sel']);
  assert.equal(ingredients[0].famille, 'Composé');
  assert.equal(ingredients[2].famille, 'Sucrant');
  assert.deepEqual(procedes, [{nom:'Forme en poudre', indice:ingredients[0].nom}]);
});

test('Les procédés exigent une indication explicite hors des traces', () => {
  const {ingredients, procedes} = analyse({
    name:'Pain de mie',
    ingredients:'Farine de blé, huile non hydrogénée, sucre non raffiné, levain, lait non pasteurisé. Sans sucres ajoutés, sans conservateur. Traces de lait en poudre.'
  });
  assert.equal(ingredients.length, 5);
  assert.deepEqual(procedes, []);
  assert.deepEqual(analyse({name:'Lait U.H.T.', ingredients:'Lait entier UHT.'}).procedes, [{nom:'Traitement UHT', indice:'Lait UHT'}]);
  assert.deepEqual(analyse({ingredients:'Lait pasteurisé, huile de colza raffinée.'}).procedes, [
    {nom:'Pasteurisation', indice:'Lait pasteurisé'}, {nom:'Raffinage', indice:'huile de colza raffinée'}
  ]);
});

test('Hydrogénation générique, partielle et totale restent distinctes', () => {
  const {procedes} = analyse({ingredients:'Huile hydrogénée, huile partiellement hydrogénée, huile totalement hydrogénée'});
  assert.deepEqual(procedes.map(p => p.nom), ['Hydrogénation de type non précisé', 'Hydrogénation partielle', 'Hydrogénation totale']);
});

test('Étiquette anglaise simple et absence de confusion entre laitier et végétal', () => {
  const {ingredients, procedes, traces} = analyse({ingredients:'Ingredients: wheat flour, water, partially hydrogenated soybean oil, yeast, coconut milk, cocoa butter. No added sugar. May contain milk, soy.'});
  assert.deepEqual(ingredients.map(i => i.famille), ['Farine', 'Eau', 'Lipides', 'Levure', 'Végétal', 'Végétal']);
  assert.deepEqual(procedes, [{nom:'Hydrogénation partielle', indice:'partially hydrogenated soybean oil'}]);
  assert.equal(traces, 'May contain milk, soy.');
});

test('Données absentes ou inhabituelles et exposition de la même API au navigateur', () => {
  assert.equal(globalThis.AncestralyIngredients.analyse, analyse);
  for (const fiche of [undefined, null, {}, {ingredients:{}}, {ingredients:'Sans sucres ajoutés. Sans conservateur.'}]) {
    assert.deepEqual(analyse(fiche), {ingredients:[], procedes:[], traces:''});
  }
  assert.deepEqual(analyse({ingredients:'('.repeat(20000)}).ingredients, []);
  assert.equal(analyse({ingredients:'Mélange ' + '('.repeat(20000)}).ingredients[0].nom.length, 5000);
});

test('Un qualificatif reste attaché à son ingrédient, une mention de conditionnement reste séparée', () => {
  const {ingredients, procedes} = analyse({ingredients:'Lait sans lactose, beurre de cacahuètes. Conditionné sous vide.'});
  assert.equal(ingredients[0].nom, 'Lait sans lactose');
  assert.equal(ingredients[1].famille, 'Végétal');
  assert.equal(ingredients.length, 2);
  assert.deepEqual(procedes, [{nom:'Mise sous vide', indice:'Conditionné sous vide'}]);
});

test('Lecture de la recette, sous-ingrédients et plafonds explicites hors traces',()=>{
  const {ingredients,procedes}=analyse({ingredients:'Farine de blé, huile de colza, sel, arôme naturel, garniture (sucre, chocolat, émulsifiant E322), colorant artificiel, sans friture industrielle. Traces : lait UHT.'});
  assert.deepEqual(ingredients.map(i=>i.influence),['Défavorable · céréale','Défavorable · huile de graines','Neutre','Effet non isolé',undefined,'Plafond F']);
  assert.deepEqual(ingredients[4].composants.map(c=>c.nom),['sucre','chocolat','émulsifiant E322']);
  assert.equal(ingredients[4].composants[2].influence,'Selon la substance');
  assert.deepEqual(procedes,[]);
  assert.equal(analyse({ingredients:'Huile de palme'}).ingredients[0].influence,'Selon l’origine et le procédé');
  assert.equal(analyse({ingredients:'Arôme artificiel'}).ingredients[0].influence,'Plafond D');
  assert.deepEqual(analyse({ingredients:'Reconstitution industrielle, friture industrielle, lait thermisé, lait déshydraté, préfriture, mise en conserve'}).procedes.map(p=>p.nom),
    ['Reconstitution industrielle','Friture industrielle','Thermisation','Déshydratation','Préfriture','Mise en conserve']);
});

test('Le détail des produits de rayon sépare procédé, aliment et liquide de couverture',()=>{
  const fish=analyse({name:'Sardines en conserve',ingredients:'Sardines (Sardina pilchardus), huile de tournesol, sel.'});
  assert.equal(fish.ingredients[0].famille,'Poisson');
  assert.equal(fish.ingredients[1].famille,'Lipides');
  assert.equal(fish.procedes[0].nom,'Mise en conserve');
  const oil=analyse({ingredients:'Huile d’olive vierge extra extraite à froid'});
  assert.equal(oil.procedes[0].nom,'Extraction à froid');
  assert.match(oil.ingredients[0].detail,/fruit/);
  const juice=analyse({ingredients:'Oranges pressées, jus de pomme'});
  assert.deepEqual(juice.ingredients.map(i=>i.famille),['Jus de fruit','Jus de fruit']);
  assert.deepEqual(juice.procedes.map(p=>p.nom),['Pressage']);
});
