const {test} = require('node:test');
const assert = require('node:assert/strict');
const {foods, grades, foodRank, assessment, findFoods, rawIds, rankedFoods, alternatives} = require('./catalogue.js');

test('Rangs du catalogue selon les faits, sans barème numérique', () => {
  assert.deepEqual(grades,['S','A','B','C','D','F','Z']);
  assert.equal(foods.length,15);
  assert.equal(new Set(foods.map(f=>f.id)).size,15);
  const expected={miel:'S',orange:'S',boeuf:'?',yaourt:'C',choco:'D',fruit:'D',lait:'D',sable:'?',pomme:'A',avocat:'A',oeuf:'S',carotte:'A',saumon:'?',amandes:'D',biscuit:'?'};
  for (const f of foods) {
    assert.equal(f.notes.length,3);
    assert.ok(f.notes.every(Boolean) && f.source && f.why && f.trust);
    assert.equal(foodRank(f),expected[f.id],f.id);
    assert.ok(assessment(f).raisons.length>0);
    assert.equal(foodRank({...f,id:'autre',name:'Autre',code:null}),expected[f.id]);
    assert.ok(!('points' in f));
  }
});

test('Chaque code fictif possède une clé EAN-13 correcte et retrouve un seul produit', () => {
  const packed=foods.filter(f=>f.type==='Emballés');
  assert.equal(packed.length,7);
  for (const f of packed) {
    assert.match(f.code,/^[0-9]{13}$/);
    const sum=[...f.code].reduce((s,c,i)=>s+Number(c)*(i%2===0?1:3),0);
    assert.equal(sum%10,0);
    assert.deepEqual(findFoods(foods, f.code),[f]);
  }
  assert.deepEqual(findFoods(foods,'0000000000000'),[]);
});

test('Les précisions de l’étiquette complètent uniquement les champs manquants',()=>{
  const yogurt={external:true,name:'Yaourt nature',ingredients:'Lait cru et ferments lactiques'};
  const fat={external:true,name:'Graisse hydrogénée',ingredients:'Graisse hydrogénée'};
  assert.deepEqual([undefined,'entiere','demi-ecremee','ecremee','S'].map(precision=>foodRank({...yogurt,precision})),['?','A','B','C','?']);
  assert.deepEqual([undefined,'partielle','totale'].map(precision=>foodRank({...fat,precision})),['?','Z','?']);
  assert.equal(foodRank({...yogurt,ingredients:'Lait pasteurisé et ferments lactiques',precision:'entiere'}),'C');
  assert.equal(foodRank({...fat,ingredients:'Graisse végétale',precision:'partielle',rang:'Z',entrees:{produit:'graisse',hydrogenation:'partielle'}}),'?');
});

test('La recherche accepte accents, ligatures et filtres sans code', () => {
  for (const query of ['entrecote','BŒUF','boeuf','viande']) {
    assert.deepEqual(findFoods(foods,query,'À la coupe').map(f=>f.id),['boeuf']);
    assert.deepEqual(findFoods(foods,query,'Emballés'),[]);
  }
  assert.deepEqual(findFoods(foods,'','En vrac').map(f=>f.id),['orange','pomme','avocat','oeuf','carotte','amandes']);
  assert.deepEqual(findFoods(foods,'chocolat').map(f=>f.id),['biscuit','choco','lait']);
  assert.deepEqual(findFoods(foods,'oeuf').map(f=>f.id),['oeuf']);
});

test('La tier list ne mélange pas les aliments bruts et les produits emballés',()=>{
  const raw=rankedFoods(foods.filter(f=>rawIds.has(f.id)));
  assert.equal(raw.length,8);
  assert.ok(raw.every(f=>!f.code));
  assert.deepEqual(raw.slice(-2).map(f=>f.id),['boeuf','saumon']);
  assert.deepEqual(raw.slice(0,2).map(f=>f.id),['orange','oeuf']);
  assert.equal(foods[0].id,'miel');
});
test('Les recos suivent les consultations et restent dans la même catégorie',()=>{
  const pairs=alternatives(['fruit','biscuit','lait','boeuf','orange','unknown','miel']);
  assert.deepEqual(pairs.map(p=>p.to.id),['yaourt']);
  assert.ok(pairs.every(({from,to})=>from.kind===to.kind&&grades.indexOf(foodRank(from))>grades.indexOf(foodRank(to))));
  assert.deepEqual(alternatives([]),[]);
});

test('Les idées à chercher correspondent aux cas décidés du référentiel sans rang codé dans la recommandation',()=>{
  const {suggestions}=require('./catalogue.js');
  const controls=require('../referentiel/controle-v0.1.json').cas;
  for(const item of suggestions){
    const ref=controls.find(t=>require('node:util').isDeepStrictEqual(t.entrees,item.entrees));
    assert.ok(ref?.attendu.rang,item.name);
    assert.equal(foodRank(item),ref.attendu.rang);
    assert.equal(item.id,undefined);
  }
});

test('Les scans privilégient un produit mieux classé de même usage, sans confondre la marque et le type',()=>{
  const item=(id,name,ingredients)=>({external:true,kind:'Même marque',id,name,ingredients});
  const products={
    a:item('a','Lait entier UHT','Lait entier UHT'),
    b:item('b','Lait entier pasteurisé','Lait entier pasteurisé'),
    c:item('c','Patate douce','Patate douce'),
    d:item('d','Lait','Lait')
  };
  const swaps=alternatives(['a','b','c','d'],products);
  assert.deepEqual(swaps.map(s=>[s.from.id,s.to.id]),[['a','b']]);
  assert.equal(alternatives(['a','c'],products)[0].to.reference,true);
  products.a.ingredients='Lait entier UHT, sucre';
  assert.deepEqual(alternatives(['a','b','c','d'],products),[]);
});

test('Recherche dans les repères par nom, variante, famille et rang',()=>{
  const {foodLibrary:{items}}=require('./catalogue.js');
  const ids=(query,family,grade)=>findFoods(items,query,'Ancestraly',family,grade).map(f=>f.id);
  assert.deepEqual(ids('cote boeuf grass-fed'),['ref-boeuf-herbe']);
  assert.deepEqual(ids('blé pâtes'),['ref-pates-ble','ref-pates-oeufs','ref-pates-ble-complet']);
  assert.deepEqual(ids('oeufs'),ids('Œuf'));
  assert.deepEqual(ids('myrtilles'),['ref-fraise']);
  assert.deepEqual(ids('noir 85'),['ref-chocolat-noir-85']);
  assert.deepEqual(ids('boeuf','Viandes','B'),['ref-boeuf-intensif']);
  assert.deepEqual(ids('huile tournesol raffinée'),['ref-huile-noix-raffinee']);
  assert.deepEqual(ids('huile tournesol non raffinée'),['ref-huile-tournesol']);
  assert.deepEqual(ids('robinet filtrée'),['ref-eau-robinet-filtree']);
  assert.deepEqual(ids('eau robinet non filtree'),['ref-eau-robinet-non-filtree']);
  assert.equal(ids('', '', 'S').length,27);
  assert.deepEqual(ids('3017620422003'),[]);
  assert.equal(ids('pomme')[0],'ref-pomme');
  assert.equal(findFoods([...foods,...items],'','Démo').length,foods.length);
});

test('Les faits exacts de chaque variante renvoient à leur repère, sans déduction de marque',()=>{
  const {matchingReference,foodLibrary:{items}}=require('./catalogue.js');
  for(const f of items){
    for(const entry of [f.entrees,...f.alternativesEntrees]){
      const entrees=Object.fromEntries(Object.entries(entry).reverse());
      assert.equal(matchingReference(assessment({entrees}))?.id,f.id);
    }
  }
  assert.equal(matchingReference(assessment({name:'Nutella',code:'3017620422003',external:true,ingredients:''})),undefined);
  assert.equal(matchingReference(assessment({name:'Lait',external:true,ingredients:'Lait entier UHT.'})).id,'ref-lait-uht');
});
