const {test} = require('node:test');
const assert = require('node:assert/strict');
const {foods, score, findFoods, rawIds, rankedFoods, alternatives} = require('./catalogue.js');

test('Les six rangs changent au seuil prévu', () => {
  for (const [value, rank] of [[0,'F'],[2.9,'F'],[3,'D'],[4.9,'D'],[5,'C'],[6.4,'C'],[6.5,'B'],[7.9,'B'],[8,'A'],[8.9,'A'],[9,'S'],[10,'S']]) {
    const points = [Math.min(value,4), Math.max(0, Math.min(3,value-4)), Math.max(0,value-7)];
    assert.deepEqual(score(points),{total:value,rank});
  }
});

test('Les valeurs hors barème sont refusées', () => {
  for (const points of [[1,2],[-1,0,1],[5,1,1],[1,4,0],[1,2,4],[null,NaN,2],[4,'3',3]]) {
    assert.throws(() => score(points),/hors barème/);
  }
});

test('Une information manquante suspend le classement', () => {
  for (const points of [[null,1,2],[4,null,3],[4,3,null]]) {
    assert.deepEqual(score(points),{total:null,rank:'?'});
  }
});

test('Le catalogue contient quinze fiches distinctes et expliquées', () => {
  assert.equal(foods.length,15);
  assert.equal(new Set(foods.map(f=>f.id)).size,15);
  for (const f of foods) {
    assert.equal(f.notes.length,3);
    assert.ok(f.notes.every(Boolean) && f.source && f.why && f.trust);
    assert.equal(score(f.points).rank,({miel:'A',orange:'S',boeuf:'?',yaourt:'B',choco:'C',fruit:'C',lait:'F',sable:'C',pomme:'A',avocat:'B',oeuf:'S',carotte:'S',saumon:'A',amandes:'B',biscuit:'D'})[f.id]);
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
  assert.equal(raw.at(-1).id,'boeuf');
  assert.equal(raw[0].id,'oeuf');
  assert.equal(foods[0].id,'miel');
});
test('Les recos suivent les consultations et restent dans la même catégorie',()=>{
  const pairs=alternatives(['fruit','biscuit','lait','boeuf','orange','unknown','miel']);
  assert.deepEqual(pairs.map(p=>p.to.id),['yaourt','sable','choco']);
  assert.ok(pairs.every(({from,to})=>from.kind===to.kind&&score(from.points).total<score(to.points).total));
  assert.deepEqual(alternatives([]),[]);
});
