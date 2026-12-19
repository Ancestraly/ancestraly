const assert = require('node:assert/strict');
const test = require('node:test');
const {extract} = require('./food-facts.js');
const {product} = require('./scanner.js');
const vision = require('./vision.js');
const cases = require('../referentiel/controle-v0.1.json').cas;
const facts = id => cases.find(c=>c.id===id).entrees;
function scan(name,ingredients,labels,code='3017620422003',brands='Marque de test') {
  return extract(product({status:1,product:{code,product_name_fr:name,ingredients_text_fr:ingredients,labels,brands}},code));
}
function expectUnknown(...args) {
  const result=scan(...args);
  assert.equal(result.entrees,null,JSON.stringify(args));
  assert.ok(result.question);
}

test('Les faits extraits de fiches françaises concordent avec les entrées de référence',()=>{
  for (const [id,name,ingredients] of [
    ['lait-uht','Lait entier UHT','Lait entier'],
    ['lait-uht','Lait entier stérilisé U.H.T.','100 % LAIT de vache entier.'],
    ['lait-ecreme-uht','Lait écrémé UHT','_Lait_ écrémé'],
    ['lait-pasteurise','Lait entier','Lait entier pasteurisé'],
    ['yaourt-pasteurise','Yaourt nature','Lait pasteurisé, ferments lactiques'],
    ['fromage-cru','Camembert au lait cru','Lait cru de vache, sel, ferments, présure'],
    ['pates-ble','Pâtes','Semoule de BLÉ dur, eau.'],
    ['huile-olive','Huile d’olive vierge extra',"Huile d'olive extra vierge 100 %"],
    ['huile-olive-raffinee','Huile d’olive raffinée','Huile d’olive'],
    ['huile-tournesol','Huile de tournesol non raffinée','Huile de tournesol'],
    ['huile-tournesol-raffinee','Huile de tournesol','Huile de tournesol raffinée industriellement'],
    ['chocolat-noir-85','Chocolat noir 85 %','Pâte de cacao, sucre, beurre de cacao'],
    ['chocolat-noir-100','Chocolat noir 100% cacao','Pâte de cacao'],
    ['chocolat-lait','Chocolat au lait','Sucre, poudre de lait, beurre de cacao, pâte de cacao'],
    ['biere','Bière blonde 5,2% vol.','Eau, malt d’orge, houblon'],
    ['graisse-hydrogenee-partielle','Graisse partiellement hydrogénée','Graisse partiellement hydrogénée'],
    ['graisse-hydrogenee-totale','Graisse totalement hydrogénée','Graisse totalement hydrogénée'],
    ['graisse-hydrogenee-inconnue','Graisse hydrogénée','Graisse hydrogénée'],
    ['compote','Compote de pommes sans sucres ajoutés','Pommes 100%'],
    ['the-vert','Thé vert','100 % thé vert'],
    ['amande','Amandes','Amandes 100 %']
  ]) {
    const result=scan(name,ingredients);
    assert.deepEqual(result.entrees,facts(id),id);
    assert.ok(result.indices.length);
    assert.ok(!('rang' in result));
  }
});
test('Les ingrédients priment sur les codes et marques, sans reconnaître à tort une nouvelle recette',()=>{
  const recipe='Sucre, huile de palme, NOISETTES (13%), LAIT écrémé en poudre (8,7%), cacao maigre (7,4%), émulsifiants : lécithines [SOJA], vanilline.';
  const a=scan('Pâte à tartiner',recipe);
  assert.deepEqual(a.entrees,facts('nutella'));
  assert.deepEqual(scan('Autre marque',recipe,'','96385074','Autre'),a);
  expectUnknown('Nutella',recipe.replace('13%','14%'));
  expectUnknown('Nutella','Sucre, huile de palme, noisettes, cacao');
  expectUnknown('Nutella',recipe,'Sans huile de palme');
  expectUnknown('Biscuits fourrés',recipe);
});
test('Sur une recette divergente, la fiche explique pourquoi le rang reste en attente',()=>{
  const result=scan('Nutella','Sucre, huile de palme, NOISETTES 13%, cacao maigre 7,4%, LAIT écrémé en poudre 6,6%, LACTOSERUM en poudre, émulsifiants: lécithines [SOJA), vanilline. Sans gluten.');
  assert.equal(result.entrees,null);
  assert.match(result.question,/6,6 %.*lactosérum.*8,7 %/);
  assert.doesNotMatch(result.question,/nutella/i);
});
test('Les pâtes numérotées distinguent les traces de contact d’un ingrédient ajouté',()=>{
  for (const name of ['Spaghetti n°5','Penne Rigate N°73']) {
    const composition='Semoule de BLÉ dur. Peut contenir des traces de SOJA et de MOUTARDE.';
    assert.deepEqual(scan(name,composition).entrees,{produit:'pates-seches',ingredients:['semoule-de-ble-dur']});
    expectUnknown(name,'Semoule de blé dur, soja et moutarde');
    expectUnknown(name,composition+' Œufs incorporés.');
    expectUnknown(name,composition.replace('dur.', 'dur, huile.'));
  }
});
test('L’avertissement lait cru reste visible même sur les compositions non classées',()=>{
  for (const [name,ingredients] of [['Fromage nature','Lait cru entier, sel, présure'],['Yaourt nature','Lait entier cru, ferments lactiques'],['Tarte','Farine, fromage au lait de vache cru']])
    assert.match(scan(name,ingredients).avertissement,/lait cru/);
  assert.equal(scan('Lait entier UHT','Lait entier').avertissement,undefined);
});
test('Pas de traitement ou de composition déduits d’un indice ambigu ou contradictoire',()=>{
  for (const args of [
    ['Pomme',''],['Fraise','Fraises, sucre'],['Yaourt nature','Lait et ferments'],
    ['Yaourt nature','Lait pasteurisé, sucre, ferments lactiques'],
    ['Yaourt nature','Lait non pasteurisé, ferments lactiques'],
    ['Lait écrémé UHT','Lait entier'],['Lait entier','Lait'],['Lait entier','Lait cru entier'],
    ['Lait cru','Lait stérilisé'],['Lait entier UHT','Lait entier pasteurisé'],
    ['Lait entier UHT','Lait entier','Demi-écrémé'],['Lait entier','Lait en poudre UHT'],
    ['Gâteaux au lait cru','Lait cru'],['Fromage nature','Lait thermisé et lait pasteurisé'],
    ['Huile de tournesol','Huile de tournesol raffinée'],['Huile de tournesol','Huile de tournesol'],
    ['Huile de lin non raffinée','Huile de lin raffinée'],['Huile d’olive','Huile de coco vierge'],
    ['Huile d’olive extra vierge','Huile d’olive, huile de tournesol'],
    ['Huile d’olive extra vierge','Huile d’olive','Raffinée'],
    ['Pâtes complètes','Semoule de blé dur'],['Penne','Semoule de blé dur, œufs'],
    ['Pâtes','Semoule de blé dur','Sans gluten'],['Pâtes aux légumes','Semoule de blé dur, eau'],
    ['Chocolat noir 100 %','Pâte de cacao, sucre'],['Chocolat noir 85 %','Pâte de cacao, noisettes, sucre'],
    ['Biscuits au chocolat noir 85 %','Pâte de cacao, sucre'],['Chocolat noir','Pâte de cacao, sucre'],
    ['Bière sans alcool','Malt, eau'],['Bière blonde 0,0 %','Malt, eau'],
    ['Bière blonde 5 %','Malt, eau','Sans alcool'],['Vin rouge 12 %','Pommes'],
    ['Bonbons','Sucre, graisse partiellement hydrogénée'],['Produit sans nom','Lait entier UHT']
  ]) expectUnknown(...args);
  assert.equal(extract({name:'Orange'}).entrees,null);
  assert.equal(extract(null).entrees,null);
});
test('La confirmation photo et la recherche en vrac partagent les mêmes repères, sans deviner la maturité',()=>{
  const byName=name=>extract(vision.foods.find(f=>f.name===name));
  for (const [name,id] of [['Orange','orange'],['Pomme','pomme'],['Figue','figue'],['Courge butternut','butternut'],['Citron','citron'],['Chou-fleur','chou-fleur']])
    assert.deepEqual(byName(name).entrees,facts(id));
  for (const name of ['Banane','Chou','Grenade','Pomme cannelle','Artichaut']) {
    assert.equal(byName(name).entrees,null);
    assert.ok(byName(name).question);
  }
  assert.equal(vision.foods.filter(f=>extract(f).entrees).length,14);
});
