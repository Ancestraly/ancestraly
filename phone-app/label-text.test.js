const test=require('node:test');
const assert=require('node:assert/strict');
const {extract}=require('./label-text');
const {analyse}=require('./ingredients');

test('Bloc français OCR, chiffres décimaux et traces sur plusieurs lignes',()=>{
  const raw='Pain 500 g\r\nINGRÉDIENTS : farine de BLÉ 62,\n5 %, eau, huile de\ncolza, levure. Peut contenir\ndes traces de LAIT, de SOJA et de SÉSAME.\nValeurs nutritionnelles pour 100 g';
  const result=extract(raw);
  assert.deepEqual(result,{
    text:'farine de BLÉ 62,5 %, eau, huile de colza, levure. Peut contenir des traces de LAIT, de SOJA et de SÉSAME.',
    hasHeading:true, warning:''
  });
  const parsed=analyse({ingredients:result.text});
  assert.deepEqual(parsed.ingredients.map(i=>i.nom),['farine de BLÉ 62,5 %','eau','huile de colza','levure']);
  assert.equal(parsed.traces,'Peut contenir des traces de LAIT, de SOJA et de SÉSAME.');
});

test('Choisir le français sans lui rattacher les autres listes',()=>{
  const raw='EN Ingredients: sugar, salt.\n[FR] INGREDIENTS : sucre, sel.\nDE Zutaten: Zucker, Salz.';
  assert.deepEqual(extract(raw),{text:'sucre, sel.',hasHeading:true,warning:''});
  assert.equal(extract('Ingredients: wheat. Ingrédients : farine. Ingredientes: harina.').text,'farine.');
  assert.match(extract('Ingredients: milk, sugar.').warning,/Langue/);
  assert.match(extract('Ingrédients : sel.\nIngrédients : sucre.').warning,/Plusieurs/);
});

test('Arrêt avant les mentions distinctes sans couper les matières grasses de la recette',()=>{
  for(const end of ['Conservation : au frais','À conserver au frais','Énergie 464 kJ',
    'À consommer de préférence avant le 08/01','Poids net 400 g','Déclaration nutritionnelle',
    'Informations nutritionnelles moyennes','Pour 100 ml','Après ouverture, conserver au frais']){
    const raw='Liste des ingrédients : matières grasses végétales (colza, soja), eau.\n'+end;
    assert.equal(extract(raw).text,'matières grasses végétales (colza, soja), eau.',end);
  }
  assert.equal(extract('Composition : pommes. Pour 100 g : 54 kcal.').text,'pommes.');
  assert.equal(extract('Composition nutritionnelle pour 100 g').hasHeading,false);
});

test('Signaler toute mention de traces exclue par le cadrage du bloc',()=>{
  for(const raw of ['Peut contenir du lait.\nIngrédients : eau.',
    'Ingrédients : eau. À conserver au frais.\nTraces de soja.']){
    const {text,warning}=extract(raw);
    assert.equal(text,'eau.');
    assert.match(warning,/traces/);
  }
});

test('Garder les formulations incertaines à relire sans deviner de valeurs',()=>{
  assert.equal(extract('Étiquette\nIngrédients : E322, 20% farine, lait 8. 7%.').text,'E322, 20% farine, lait 8.7%.');
  for(const raw of ['blé, eau, sel', 'Ingrédients : lait 1OO%', 'Ingrédients : lait (poudre, eau',
    'Ingrédients : sucre,', 'Ingrédients : '+ 'eau,'.repeat(1300)]){
    const result=extract(raw);
    assert.equal(result.text,raw.replace('Ingrédients : ',''));
    assert.ok(result.warning);
  }
  assert.equal(extract('blé, eau, sel').hasHeading,false);
});

test('Entrées vides et photo du tableau nutritionnel seul',()=>{
  assert.equal(globalThis.LabelText.extract,extract);
  for(const raw of [undefined,null,{},'','Ingrédients :','Valeurs nutritionnelles pour 100 g\nGlucides 67 g']){
    const result=extract(raw);
    assert.equal(result.text,'');
    assert.ok(result.warning);
  }
});
