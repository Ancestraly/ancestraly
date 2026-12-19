'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {grade} = require('./grading.js');
const ref = require('../referentiel/controle-v0.1.json');

// Les rangs attendus et les identifiants restent à l'extérieur du moteur.
const observations = ref.cas.map(({entrees})=>grade(structuredClone(entrees)));
const cases = new Map(ref.cas.map(c=>[c.id,c.entrees]));

test('référentiel complet · rangs, états et champs à demander', ()=>{
  assert.equal(cases.size,ref.cas.length);
  ref.cas.forEach(({id,attendu,entrees}, i)=>{
    const observed = observations[i];
    for (const [k,v] of Object.entries(attendu)) assert.equal(observed[k],v,id+' '+k);
    assert.ok(observed.raisons.length && observed.raisons.every(s=>typeof s==='string' && s.trim()),id);
    if (observed.etat==='donnee-manquante') assert.match(observed.question,/\?$/,id);
    assert.deepEqual(grade({...entrees,id:'faux',marque:'inconnue',code:'123',rang:'F'}),observed,id);
  });
});

test('comparaisons · un seul fait change entre les produits', ()=>{
  for (const {avant,apres,variation,rangs} of ref.comparaisons) {
    const left=cases.get(avant),right=cases.get(apres);
    assert.deepEqual(Object.keys({...left,...right}).filter(k=>left[k]!==right[k]),[variation],avant);
    assert.deepEqual([grade(left).rang,grade(right).rang],rangs,avant);
  }
});

test('invariants · conserver aussi le statut et les éventuelles questions', ()=>{
  for (const {cas,champHorsCalcul,valeurs,rang} of ref.invariants) {
    const f=cases.get(cas),base=grade(f);
    assert.equal(base.rang,rang,cas);
    for (const v of valeurs) assert.deepEqual(grade({...f,[champHorsCalcul]:v}),base,cas);
  }
});

test('plafonds non cumulatifs et aucun déclassement automatique de F vers Z', ()=>{
  for (const [field,limit] of Object.entries(ref.reglesTransversales.plafonds)){
    assert.equal(grade({...cases.get('pomme'),[field]:true}).rang,limit);
    assert.equal(grade({...cases.get('vin'),[field]:true}).rang,'Z');
    assert.equal(grade({produit:'inconnu',[field]:true}).rang,null);
  }
  const chips=grade({...cases.get('chips-reconstituees'),fritureIndustrielle:true,reconstitutionIndustrielle:true});
  assert.equal(chips.rang,'F');
  assert.equal(grade({...cases.get('pomme'),sucreAjoute:true}).rang,'B');
  assert.equal(grade({...cases.get('pomme'),sucreAjoute:true,colorantArtificiel:true}).rang,'F');
  assert.equal(grade({...cases.get('bonbons-industriels'),sucreAjoute:true}).rang,null);
  assert.equal(grade({...cases.get('nutella'),sucreAjoute:true}).rang,'F');
  assert.equal(grade({...cases.get('sardines-naturel'),miseEnConserve:true}).rang,'B');
  assert.equal(grade({...cases.get('fruits-seches'),sechageNaturel:true}).rang,'B');
});

test('données manquantes, procédés ouverts et changements de recette', ()=>{
  for (const f of [null,{}, {produit:'citron',forme:'entier'}, {produit:'pates-seches',ingredients:['riz','eau']},
    {...cases.get('kinder-bueno'),noisettesPourcent:9}, {...cases.get('nutella'),huileDePalme:false},
    {...cases.get('oeuf-paturage'),alimentation:null}, {...cases.get('banane-mure'),maturite:'verte'},
    {...cases.get('huile-tournesol'),raffinage:null}, {...cases.get('boeuf-herbe'),epicesNaturelles:true},
    {...cases.get('pomme'),miseEnConserve:true}, {...cases.get('pomme'),epluchage:true},
    {...cases.get('margarine'),recetteAvecGraissePartiellementHydrogenee:true},
    {...cases.get('eau-bouteille-verre'),materiau:'inédit'}, {...cases.get('eau-source'),potable:false},
    {...cases.get('chocolat-noir-100'),sucreAjoute:true}, {...cases.get('huile-tournesol'),hydrogenation:'totale'},
    {...cases.get('fromage-cru'),pasteurisation:true}, {...cases.get('lait-pasteurise'),uht:true}]) {
    assert.equal(grade(f).rang,null,JSON.stringify(f));
  }
});

test('descriptions redondantes et conditions de vente prioritaires', ()=>{
  assert.equal(grade({...cases.get('eau-bouteille-plastique'),origine:'source'}).rang,'B');
  assert.equal(grade({...cases.get('eau-bouteille-verre'),origine:'robinet',filtrationDomestique:false}).rang,'A');
  assert.equal(grade({...cases.get('fromage-pasteurise'),pasteurisation:true}).rang,'B');
  assert.equal(grade({...cases.get('lait-uht'),uht:true}).rang,'C');
  assert.equal(grade({...cases.get('huile-olive-raffinee'),miseSousVide:true}).rang,'C');
});

test('même moteur autonome dans la WebView, sans accès aux cas de contrôle', ()=>{
  const context={};
  vm.runInNewContext(fs.readFileSync(require.resolve('./grading.js'),'utf8'),context);
  const webResults=ref.cas.map(({entrees})=>context.AncestralyGrading.grade(entrees));
  assert.equal(JSON.stringify(webResults),JSON.stringify(observations));
});
