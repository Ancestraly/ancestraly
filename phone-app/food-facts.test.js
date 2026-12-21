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
  const result=scan('Nutella','Sucre, huile de palme, NOISETTES 13%, cacao maigre 7,9%, LAIT écrémé en poudre 6,6%, LACTOSERUM en poudre, émulsifiants: lécithines [SOJA), vanilline. Sans gluten.');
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
    ['Pâtes complètes','Semoule de blé dur'],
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

const {assessment}=require('./catalogue');
for (const [id,name,values] of [
  ['raw-meat','Viande',['boeuf-herbe','boeuf-mixte','boeuf-intensif','poulet-industriel']],
  ['raw-fish','Poisson',['saumon-sauvage','saumon-qualite','saumon-industriel','sardine-sauvage','cabillaud-sauvage','thon-sauvage']],
  ['raw-egg','Œuf',['oeuf-paturage','oeuf-fermier','oeuf-bio','oeuf-plein-air','oeuf-sol','oeuf-cage']],
  ['raw-cheese','Fromage',['fromage-cru','fromage-thermise','fromage-pasteurise','fromage-fondu']]
]) {
  test(name+' en photo reste sans rang avant confirmation et suit les cas de contrôle V0.1',()=>{
    const item={id,name,generic:true};
    const pending=assessment(item);
    assert.equal(pending.rang,null);
    assert.ok(pending.question);
    assert.deepEqual(pending.choices.map(c=>c.valeur),values);
    for (const precision of values) {
      const expected=cases.find(t=>t.id===precision);
      const confirmed=assessment({...item,precision});
      assert.deepEqual(confirmed.inputs,expected.entrees,precision);
      assert.equal(confirmed.rang,expected.attendu.rang,precision);
      assert.ok(confirmed.answer && !confirmed.question,precision);
    }
    const precision=name==='Œuf'?'fromage-cru':'oeuf-cage';
    assert.equal(assessment({...item,precision,entrees:facts(precision)}).rang,null);
    for(const override of [{ingredients:'Sucre'},{external:true},{generic:false}]){
      assert.equal(assessment({...item,...override,precision:values[0]}).rang,null);
    }
  });
}
const analyze=(name,ingredients,precision,labels)=>assessment({external:true,name,ingredients,precision,labels});
test('Les recettes courtes concordent avec les données et le rang du référentiel',()=>{
  for(const [id,name,ingredients=name] of [
    ['skyr','Skyr nature','Lait écrémé pasteurisé, ferments lactiques'],
    ['fromage-blanc','Fromage blanc nature','Lait entier, ferments lactiques, présure'],
    ['beurre-pasteurise','Beurre doux','Crème de lait pasteurisée, ferments lactiques'],
    ['beurre-pasteurise','Beurre de crème pasteurisée','Crème'],
    ['compote','Compote de poires sans sucres ajoutés','100 % poire'],
    ['compote','Compote d’abricots','Abricots 100 %'],
    ['pates-lentilles','Fusilli de lentilles corail','100% farine de lentilles corail'],
    ['puree-flocons','Flocons de pommes de terre déshydratés','Pommes de terre déshydratées'],
    ['patate-douce','Patates douces'],['igname','Igname'],['taro','Taro'],['manioc','Manioc'],['topinambour','Topinambours'],
    ['lentilles-vertes','Lentilles vertes bio','Lentilles vertes'],['pois-chiches','Pois chiches'],
    ['haricots-rouges','Haricots rouges'],['haricots-noirs','Haricots noirs'],['haricots-blancs','Haricots blancs'],
    ['cacahuetes','Cacahuètes'],['beurre-cacahuete','Beurre de cacahuète','Cacahuètes 100%'],
    ['puree-amandes','Purée d’amandes','100 % amandes'],['tahini','Tahin','Graines de sésame'],
    ['chia','Graines de chia'],['lin','Graines de lin'],['sesame','Graines de sésame'],
    ['tournesol','Graines de tournesol'],['courge-graines','Graines de courge'],['chanvre','Graines de chanvre'],
    ['cajou','Noix de cajou'],['macadamia','Noix de macadamia'],['chataigne','Châtaignes'],
    ['noix-grenoble','Noix de Grenoble'],['pecan','Noix de pécan'],['noix-bresil','Noix du Brésil'],
    ['quinoa','Quinoa'],['amarante','Amarante'],['sarrasin','Sarrasin'],
    ['sucre-canne-complet','Sucre de canne complet'],['sucre-coco','Sucre de coco'],['sucre-roux','Sucre roux'],
    ['sucre-blanc','Sucre blanc raffiné'],['sirop-erable','Sirop d’érable','100% sirop d’érable'],
    ['sirop-agave','Sirop d’agave'],['sirop-glucose-fructose','Sirop de glucose-fructose']
  ]){
    const result=scan(name,ingredients);
    assert.deepEqual(result.entrees,facts(id),name);
    assert.ok(result.indices.length);
    assert.equal(analyze(name,ingredients).rang,cases.find(c=>c.id===id).attendu.rang,name);
  }
  assert.equal(analyze('Pommes de terre','Pommes de terre').rang,'A');
  assert.equal(scan('Pommes de terre','Pommes de terre').entrees.surgeleSansAjout,undefined);
});
test('Une recette enrichie ou un traitement non établi ne reprend pas le rang nature',()=>{
  for(const args of [
    ['Beurre doux','Crème'],['Beurre cru','Crème pasteurisée'],['Beurre doux','Crème pasteurisée','Non pasteurisée'],
    ['Skyr nature','Lait, ferments, sucre'],['Skyr vanille','Lait, ferments'],
    ['Fromage blanc nature','Lait, ferments','Sans lait'],['Compote de poires','Pommes'],
    ['Compote de poires','Poires, sucre'],['Compote de poires','Poires 90%'],
    ['Fusilli de lentilles corail','Farine de lentilles vertes'],['Pâtes de lentilles','Farine de lentilles, blé'],
    ['Noix de cajou','Noix de cajou, sel'],['Noix de cajou','Noix de cajou','Grillées'],
    ['Tahin','Sésame, huile'],['Beurre de cacahuètes','Arachides, sucre'],
    ['Pommes de terre pelées','Pommes de terre'],['Pois chiches','Pois chiches, eau'],
    ['Sucre blanc','Sucre blanc'],['Sucre blanc raffiné','Sucre blanc raffiné','Non raffiné'],
    ['Sirop d’érable','Sirop d’érable, eau'],['Dattes séchées','Dattes séchées']
  ])expectUnknown(...args);
});
test('Les procédés industriels explicites plafonnent sans fixer de rang ni compter les traces',()=>{
  const check=ingredients=>analyze('Recette',ingredients);
  assert.equal(check('Farine, friture industrielle').ceiling.limit,'D');
  const result=check('Farine, friture industrielle, reconstitution industrielle');
  assert.equal(result.ceiling.limit,'F');
  assert.equal(result.rang,null);
  for(const suffix of ['sans friture industrielle','non issu de reconstitution industrielle',
    'Traces : colorant artificiel','Traces éventuelles de sirop de glucose-fructose',
    'Peut également contenir des arômes artificiels','May also contain E471, colorant artificiel'])
    assert.equal(check('Farine. '+suffix).ceiling,null,suffix);
});
const bread='Farine de BLÉ 62,5%, eau, sucre, huile de colza, sel, levure, vinaigre, gluten de BLÉ, farine de fèves, arôme (contient alcool), extrait d’acérola.';
const hazelnut='Sucre, huile de palme, noisettes 13%, cacao maigre 7,4%, lait écrémé en poudre 6,6%, lactosérum en poudre, émulsifiants : lécithines [SOJA], vanilline. Sans gluten.';
const wafer='Chocolat au LAIT_31,5%, sucre, huile de palme, farine de blé, noisettes 10,8%, lait écrémé en poudre 8,5%, lait en poudre 5,5%, chocolat noir 1,5%, cacao maigre, lécithines, carbonate acide de sodium, sel, vanilline.';

test('Recettes complètes, traces et synonymes sans dépendance au code ni à la marque',()=>{
  for(const [id,name,ingredients] of [
    ['pain-mie-industriel-ble','Pain de mie 100% mie nature',bread],
    ['tartiner-lactoserum','Autre marque',hazelnut],
    ['kinder-bueno','Gaufrette fourrée',wafer],
    ['kinder-bueno','Autre marque',wafer.replace('lécithines','E322')]
  ]){
    const text=ingredients+' Peut contenir des traces de soja.';
    assert.deepEqual(scan(name,text).entrees,facts(id));
    assert.equal(analyze(name,text).rang,'F');
  }
});
test('Une recette modifiée, un emballage contradictoire ou un fourrage seul ne suffit pas',()=>{
  for(const [n,i,l] of [
    ['Pain de mie',bread.replace('sucre','miel')],['Pain de mie',bread,'Sans sucres ajoutés'],
    ['Pain de mie',bread.replace('colza','olive')],['Pain de mie artisanal',bread],
    ['Pâte à tartiner',hazelnut,'Sans huile de palme'],['Pâte à tartiner',hazelnut.replace('6,6','6,7')],
    ['Chocolat blanc',hazelnut],['Gaufrette',wafer.replace('10,8','11')],['Biscuits fourrés',wafer],
    ['Bonbons industriels','Sucre, gélatine, huile partiellement hydrogénée'],
    ['Yaourt aux fruits industriel','Lait, sucre, arôme fraise, ferments'],
    ['Chips de pomme de terre','Pommes de terre, huile de colza, protéine de lait, arôme']
  ])assert.equal(analyze(n,i,'industrielle',l).rang,null,n);
  const biscuit=analyze('Biscuits','Pâte à tartiner 40% ('+hazelnut+'), farine de blé, sucre.');
  assert.equal(biscuit.etat,'methode-a-preciser');
  assert.match(biscuit.question,/fourrage/);
});
test('Confirmer la fabrication quand la composition seule est insuffisante',()=>{
  for(const [name,ingredients,id] of [
    ['Bonbons','Sucre, gélatine, arôme','bonbons-industriels'],
    ['Barre chocolatée','Chocolat au lait, sucre, caramel','barres-chocolatees'],
    ['Chocolat blanc','Sucre, beurre de cacao, lait en poudre','chocolat-blanc'],
    ['Poisson pané','Filets de colin, chapelure, huile','poisson-pane'],
    ['Surimi','Chair de poisson, amidon de blé','surimi'],
    ['Yaourt à la fraise','Lait, fraise, sucre, ferments lactiques','yaourt-fruits'],
    ['Pain de mie','Farine de blé, levure, huile de tournesol, sucre, sel','pain-mie-industriel-ble']
  ]){
    assert.equal(analyze(name,ingredients).rang,null);
    assert.deepEqual(analyze(name,ingredients).choices[0].entrees,facts(id),id);
    assert.equal(analyze(name,ingredients,'industrielle').rang,cases.find(c=>c.id===id).attendu.rang);
    assert.equal(analyze(name,ingredients,'inconnu').rang,null);
  }
});
test('Chips en tranches et reconstituées, plafond le plus strict, pas de rang sans base',()=>{
  const sliced='Pommes de terre, huile de tournesol, sel';
  const paste='Flocons de pommes de terre, farine de maïs, huile de colza, sel';
  assert.equal(analyze('Chips',sliced,'tranches').rang,'D');
  assert.equal(analyze('Chips',paste,'pate').rang,'F');
  assert.equal(analyze('Chips',paste,'tranches').rang,null);
  assert.equal(analyze('Chips reconstituées',sliced,'tranches').rang,null);
  const flags=analyze('Biscuits','Farine, arôme artificiel, sirop de glucose-fructose.');
  assert.equal(flags.rang,null);
  assert.equal(flags.ceiling.limit,'F');
  assert.equal(analyze('Biscuits','Farine, sans colorants artificiels. Peut contenir du sirop de glucose-fructose.').ceiling,null);
  assert.equal(analyze('Poisson pané industriel','Colin, panure, colorant artificiel').rang,'F');
  for(const term of ['E282','propionate de calcium','E471','émulsifiant'])
    assert.equal(analyze('Poisson pané industriel','Colin, panure, '+term).rang,null);
});

test('Les formats et marques ne remplacent jamais la lecture des ingrédients',()=>{
  const text='Semoule de BLÉ dur de qualité supérieure. Peut contenir du soja, de la moutarde et de l’œuf.';
  for(const kind of ['Marque A','Marque B']){
    const product={external:true,kind,name:kind+' Penne Rigate No 66 500 g',ingredients:text};
    const a=assessment(product);
    assert.equal(a.rang,'D');
    assert.equal(a.family,'Pâtes');
    assert.equal(a.confidence,'direct');
    for(const ingredients of [text+' Œufs incorporés.','Semoule de blé dur, lait','Semoule de blé dur, سكر','Semoule semi-complète de blé dur'])
      assert.equal(assessment({...product,ingredients}).rang,null);
    assert.equal(assessment({...product,labels:'Sans gluten'}).rang,null);
  }
  assert.equal(analyze('Pâtes pipe rigate 1 kg','Semoule de blé dur, eau').rang,'D');
  assert.equal(analyze('Pain de mie nature',bread.replace('62,5','63').replace('colza','tournesol')+' Peut contenir des traces de graines de sésame et de moutarde.').rang,'F');
  assert.equal(analyze('Pain de mie complet',bread,'industrielle').rang,null);
  assert.equal(analyze('Pain de mie nature',bread.replace('sucre','miel'),'industrielle').rang,null);
});
test('Les laitages vendus en rayon exigent une recette nature et un procédé vérifiable',()=>{
  for(const [name,recipe,rank] of [
    ['Comté AOP 18 mois','Lait cru de vache, ferments lactiques et d’affinage, sel, présure animale','A'],
    ['Emmental râpé','Lait pasteurisé, sel, ferments, présure','B'],
    ['Beurre doux de baratte 250g','Crème de lait pasteurisée, ferments lactiques','B'],
    ['Beurre demi-sel','Crème pasteurisée, sel de mer 2 %, ferments lactiques','B'],
    ['Skyr','Lait écrémé, ferments lactiques (lait)','C'],
    ['Yaourt chèvre nature','Lait entier de chèvre pasteurisé, ferments lactiques (lait)','C']
  ])assert.equal(analyze(name,recipe).rang,rank,name);
  for(const [name,recipe] of [
    ['Comté AOP','Lait cru, amidon de pomme de terre, présure'],
    ['Emmental râpé','Lait pasteurisé, sel, antiagglomérant'],
    ['Beurre doux','Crème pasteurisée, sel'],
    ['Beurre doux','Crème pasteurisée, huile de colza'],
    ['Yaourt chèvre nature','Lait de vache pasteurisé, ferments']
  ])assert.equal(analyze(name,recipe).rang,null,name);
  assert.equal(analyze('Yaourt nature','Lait entier, ferments','cru-ecremee').rang,null);
  assert.equal(analyze('Yaourt nature','Lait et ferments','cru-entiere').rang,'A');
  assert.equal(analyze('Beurre doux','Crème','creme-pasteurisee').rang,'B');
});
test('Une catégorie peut corroborer une conserve sans suffire à reconnaître sa recette',()=>{
  const fish={external:true,name:'Sardines au naturel',ingredients:'Sardines (poisson, Sardina pilchardus), eau, sel'};
  assert.equal(assessment(fish).confidence,'partial');
  assert.equal(assessment({...fish,precision:'conserve'}).rang,'B');
  const tin={...fish,categories:['en:canned-sardines']};
  assert.equal(assessment(tin).confidence,'indirect');
  assert.equal(assessment(tin).rang,'B');
  assert.equal(assessment({...tin,original:{}}).rang,null);
  for(const ingredients of ['Sardines, huile de tournesol, sel','Sardines, eau, citron, sel','Thon, eau, sel','Eau, sucre'])
    assert.equal(assessment({...tin,ingredients}).rang,null);
  assert.equal(analyze('Thon en conserve au naturel','Thon albacore, eau, sel').rang,'B');
  assert.equal(analyze('Sardines en conserve','Sardines, huile de tournesol, sel').rang,'C');
  const cocoa=assessment({external:true,name:'Cacao',ingredients:'Sucre, cacao en poudre',categories:['en:fruit-juices']});
  assert.equal(cocoa.family,undefined);
  assert.equal(cocoa.confidence,'unknown');
});
test('Jus et huiles distinguent la préparation confirmée et les variantes hors périmètre',()=>{
  const juice='Jus d’orange sans pulpe';
  assert.equal(analyze(juice,'Oranges pressées 100%').rang,null);
  assert.equal(analyze(juice,'Oranges pressées 100%','presse').rang,'B');
  assert.equal(analyze(juice,'Jus d’orange','jus-pasteurise').rang,'C');
  for(const recipe of ['Jus de pomme','Jus d’orange à base de concentré','Jus d’orange, sucre','Jus d’orange, antioxydant'])
    assert.equal(analyze(juice,recipe,'presse').rang,null);
  assert.equal(analyze('Huile d’olive','Huile d’olive','extra').rang,'B');
  assert.equal(analyze('Huile d’olive','Huile d’olive et huile de tournesol','extra').rang,null);
  assert.equal(analyze('Huile de colza','Huile de colza','raffinage-industriel').rang,'F');
  assert.equal(analyze('Huile d’olive vierge extra bouteille 1L','Huile d’olive extra vierge, origine Espagne').rang,'B');
});

test('Lecture de formats et variantes simples sans généraliser à la recette enrichie',()=>{
  for(const [name,recipe,rank] of [
    ['Capellini 500g EU','Semoule de BLÉ dur. Peut contenir des traces de soja.','D'],
    ['Filets de sardine en conserve au naturel','Filets de sardines (Poisson - Sardina pilchardus), eau, sel.','B'],
    ['Sardines en conserve à l’huile de tournesol','Sardines, huile de tournesol, sel. Zone de pêche FAO : océan Atlantique Nord et Centre-Est.','C'],
    ['Skyr','Lait écrémé, ferments lactiques, enzyme coagulante d’origine microbienne','C'],
    ['Coconut oil','Huile de noix de coco raffinée','C'],
    ['Aceite de oliva virgen extra','Huile d’olive','B'],
    ['Huile vierge extra biologique','Huile d’olive vierge extra bio','B']
  ]){
    assert.equal(analyze(name,recipe).rang,rank,name);
    assert.equal(analyze(name,recipe+', sucre').rang,null,name);
  }
  expectUnknown('Huile vierge extra biologique','Huile de tournesol');
  expectUnknown('Coconut oil','Huile de noix raffinée');
  expectUnknown('Filets de sardine en conserve','Filets de sardines, huile de tournesol, citron, sel');
  expectUnknown('Sardines à la tomate','Sardines, concentré de tomate, huile de tournesol, sel');
  expectUnknown('Avoines','Semoule de blé dur');
  assert.equal(assessment({external:true,name:'Avoines',ingredients:'Semoule de blé dur',categories:['en:dry-pastas']}).confidence,'indirect');
});
test('Pressé ne veut pas dire fraîchement pressé',()=>{
  for(const [name,recipe] of [
    ['100% oranges pressées sans pulpe format familial 1,5 L','Jus d’orange'],
    ['Jus de citron de Sicile','Jus de citron issu de l’agriculture biologique'],
    ['Pamplemousses roses','Jus de pamplemousses roses'],
    ['Jus frais clémentines pressées','Jus de clémentines']
  ]){
    assert.equal(analyze(name,recipe).rang,null);
    assert.equal(analyze(name,recipe,'presse').rang,'B');
    assert.equal(analyze(name,recipe,'jus-pasteurise').rang,'C');
    assert.equal(analyze(name,recipe+', vitamine C','presse').rang,null);
  }
});
test('La lecture IA exige une famille compatible et laisse la décision au moteur',()=>{
  const {recipeHint}=require('./catalogue.js');
  const f={external:true,name:'Raviolis',ingredients:'Pâte (semoule de blé dur, eau, œufs), farce (fromage, épinards, sel)'};
  const a=assessment(f);
  assert.equal(a.rang,null);
  assert.equal(recipeHint(f,a).label,'Pâtes farcies');
  assert.deepEqual(assessment(f),a);
  for(const override of [{family:'Fromages'},{family:undefined},{choices:[{}]},{rang:'A'},{inputs:{}}])
    assert.equal(recipeHint(f,{...a,...override}),null);
  assert.equal(recipeHint({...f,ingredients:f.ingredients+' سكر'},a),null);
});

test('Sardines à l’huile d’olive, la variante simple reste distincte des sauces et du tournesol',()=>{
  const name='Sardines à l’huile d’olive';
  const base='Sardines (Sardina pilchardus), huile d’olive vierge extra 29%, sel';
  const plain=analyze(name,base);
  assert.equal(plain.rang,null);
  assert.match(plain.question,/conserve/);
  assert.equal(analyze(name,base,'conserve').rang,'B');
  assert.equal(analyze('Sardines en conserve',base).rang,'B');
  const off=assessment({external:true,name,ingredients:base,categories:['en:canned-sardines']});
  assert.equal(off.rang,'B');
  assert.deepEqual(off.inputs,facts('sardines-olive'));
  for(const other of [base+', citron',base+', huile de tournesol',base+', tomates',base.replace('Sardines','Sardines frites')]){
    assert.equal(analyze(name,other,'conserve').rang,null);
    assert.equal(analyze(name,other).rang,null);
  }
  assert.equal(analyze('Sardines au naturel',base,'conserve').rang,null);
  assert.equal(analyze('Sardines en conserve','Sardines, huile de tournesol, sel').rang,'C');
});

test('Les pâtes aux œufs et les pâtes complètes ont deux profils distincts malgré le même D',()=>{
  const eggs='Semoule de blé dur, eau, œufs frais 19,36 %';
  const wheat='Semoule complète de blé dur. Peut contenir des traces d’œufs et de soja.';
  for(const [name,recipe,id] of [
    ['Penne',eggs,'pates-oeufs'],['Tagliatelles aux œufs frais',eggs,'pates-oeufs'],
    ['Torsades complètes',wheat,'pates-ble-complet'],['Spaghetti blé complet bio','Semoule de blé dur complet, eau','pates-ble-complet']
  ]){
    const a=analyze(name,recipe);
    assert.deepEqual(a.inputs,facts(id));
    assert.equal(a.rang,'D');
    assert.equal(analyze(name,recipe+', sauce tomate').rang,null);
  }
  for(const [name,recipe,labels] of [
    ['Penne',eggs,'Sans œufs'],['Penne',wheat,'Sans gluten'],['Pâtes aux œufs',wheat],
    ['Pâtes complètes',eggs],['Pâtes','Semoule de blé dur, œufs, farce au fromage'],
    ['Pâtes','Semoule complète de blé dur, quinoa'],['Lasagnes à la bolognaise',eggs],
    ['Penne','Semoule semi-complète de blé dur'],['Nouilles en nid','Farine de blé tendre, œufs']
  ])assert.equal(analyze(name,recipe,undefined,labels).rang,null,name+' '+recipe);
});

test('Yaourt nature enrichi, le D exige un ajout laitier explicite et une recette simple',()=>{
  for(const addition of ['lait écrémé en poudre','poudre de lait entier','protéines de lait']){
    const recipe='Lait entier pasteurisé, '+addition+', ferments lactiques';
    const a=analyze('Yaourt nature',recipe);
    assert.deepEqual(a.inputs,facts('yaourt-enrichi'));
    assert.equal(a.rang,'D');
    for(const extra of ['sucre','amidon','crème','arôme','édulcorant','fraise'])
      assert.equal(analyze('Yaourt nature',recipe+', '+extra).rang,null,extra);
    assert.equal(analyze('Yaourt à la vanille',recipe).rang,null);
  }
  for(const addition of ['lait concentré ou en poudre','lait concentré','protéines de soja','lait partiellement réhydraté, protéines de lait'])
    assert.equal(analyze('Yaourt nature','Lait, '+addition+', ferments lactiques').rang,null,addition);
});

test('Le pain de mie complet et les variantes multicéréales correspondent à des repères distincts',()=>{
  const recipe='Farine complète de blé, eau, sucre de canne, huile de colza, sel, levure';
  const name='Pain de mie complet';
  const pending=analyze(name,recipe);
  assert.equal(pending.rang,null);
  assert.deepEqual(pending.choices.map(c=>c.valeur),['industrielle']);
  const confirmed=analyze(name,recipe,'industrielle');
  assert.equal(confirmed.rang,'F');
  assert.deepEqual(confirmed.inputs,facts('pain-mie-industriel-complet'));
  assert.equal(analyze('Pain de mie industriel au blé complet',recipe).rang,'F');
  for(const extra of ['farine de seigle','graines de lin'])
    assert.deepEqual(analyze(name,recipe+', '+extra,'industrielle').inputs,facts('pain-mie-multicereales'));
  for(const extra of ['avoine','conservateur','émulsifiant','fourrage'])
    assert.equal(analyze(name,recipe+', '+extra,'industrielle').rang,null,extra);
  for(const other of ['sucre de canne','huile de colza','complète'])
    assert.equal(analyze(name,recipe.replace(other,''),'industrielle').rang,null,other);
  assert.equal(analyze(name,recipe,'industrielle','Artisanal').rang,null);
});

test('Jus reconstitué, distinguer la recette du nom commercial et du concentré seul',()=>{
  const name='Jus de pomme';
  for(const recipe of ['100 % jus de pomme à base de concentré','Jus de pomme à base de jus de pomme concentré','Jus de pomme 100 % à partir de concentré de pomme']){
    const result=analyze(name,recipe);
    assert.deepEqual(result.inputs,facts('jus-concentre'));
    assert.equal(result.rang,'F');
    assert.equal(result.choices.length,0);
  }
  for(const recipe of ['Concentré de pomme','Jus d’orange à base de concentré','Jus de pomme à base de concentré de poire',
    'Jus de pomme à base de concentré, sucre','Jus de pomme à base de concentré, vitamine C','Jus de pomme à base de concentré 50%, eau'])
    assert.equal(analyze(name,recipe).rang,null,recipe);
  assert.equal(analyze('Pur jus de pomme','Jus de pomme à base de concentré').rang,null);
  assert.equal(analyze('Jus de pomme à base de concentré','Jus de pomme','presse').rang,null);
  const anonymous={external:true,name:'Exemple',kind:'Exemple',ingredients:'Jus de pomme à base de concentré',categories:['en:fruit-juices']};
  assert.equal(assessment(anonymous).confidence,'indirect');
  assert.equal(assessment({...anonymous,original:{}}).rang,null);
});

test('Les jus multifruits exigent un procédé vérifié, la vitamine C doit être dans les ingrédients',()=>{
  const name='Pur jus multifruit',recipe='Jus de pomme et jus de poire';
  const precision='multifruit-pasteurise';
  assert.deepEqual(analyze(name,recipe).choices.map(c=>c.valeur),[precision]);
  assert.equal(analyze(name,recipe).rang,null);
  assert.equal(analyze(name,recipe,precision).rang,'C');
  assert.deepEqual(analyze(name+' industriel pasteurisé',recipe).inputs,facts('jus-multifruit'));
  assert.equal(analyze('Jus de pomme','Jus de pomme',undefined,'Riche en vitamine C').rang,null);
  for(const [title,ingredients] of [
    ['Jus de pomme','Pommes pressées, vitamine C'],['Jus pomme et poire',recipe+', vitamine C'],
    ['Jus de pomme et framboise','Pommes pressées 91%, framboises 8%, vitamine C']
  ]){
    const a=analyze(title,ingredients);
    assert.equal(a.rang,'D');
    assert.deepEqual(a.inputs,facts('jus-vitamine-c'));
  }
  for(const extra of ['sucre','vitamine E','eau','arôme','purée de banane','jus de carotte','jus de pomme à base de concentré','édulcorant']){
    for(const suffix of ['',', vitamine C'])
      assert.equal(analyze(name,recipe+', '+extra+suffix,precision).rang,null,extra+suffix);
  }
  for(const title of ['Smoothie pomme poire','Jus de banane','Jus de pomme','Jus orange et poire'])
    assert.equal(analyze(title,recipe+', vitamine C').rang,null,title);
  assert.equal(analyze(name,recipe,precision,'Non pasteurisé').rang,null);
  assert.equal(analyze(name,'Jus de pomme et jus de pomme',precision).rang,null);
});

test('Le nectar sucré industriel suit son propre repère D, sans double pénalité',()=>{
  const name='Nectar de pêche',recipe='Eau, purée de pêche 50 %, sucre';
  assert.equal(analyze(name,recipe).rang,null);
  assert.equal(analyze(name,recipe,'industrielle').rang,'D');
  assert.deepEqual(analyze('Nectar industriel de pêche',recipe).inputs,facts('nectar-sucre'));
  for(const other of ['Eau, purée de pêche','Eau, purée de poire, sucre',recipe+', édulcorant'])
    assert.equal(analyze(name,other,'industrielle').rang,null);
  assert.equal(analyze(name,recipe,'industrielle','Sans sucres ajoutés').rang,null);
});

test('La conserve de sardines à la tomate tolère seulement la sauce validée',()=>{
  const name='Sardines à la tomate',recipe='Sardines 78 %, eau, concentré de tomate, huile de tournesol, sel, poivre';
  assert.equal(analyze(name,recipe).rang,null);
  assert.deepEqual(analyze(name,recipe,'conserve').inputs,facts('sardines-tomate'));
  assert.equal(analyze('Sardines en conserve à la sauce tomate','Sardines, sauce tomate (tomates, eau, vinaigre, épices)').rang,'C');
  for(const extra of ['sucre','arôme naturel','huile d’olive','gomme xanthane','conservateur','citron'])
    assert.equal(analyze(name,recipe+', '+extra,'conserve').rang,null,extra);
  assert.equal(analyze(name,recipe,'conserve','Sans huile').rang,null);
  assert.equal(analyze('Sardines au naturel',recipe,'conserve').rang,null);
  assert.equal(analyze('Sardines à l’ancienne','Sardines frites, huile de tournesol, huile d’olive, sel','conserve').rang,null);
});

test('Le seuil des mélanges porte sur toutes les huiles de graines et seulement leur raffinage',()=>{
  const name='Mélange de 3 huiles';
  const base='Huile de colza raffinée industriellement 30%, huile de soja 20,001%, huile d’olive 49,999%, vitamine D';
  const above=analyze(name,base);
  assert.equal(above.blend.seedPercent,50.001);
  assert.equal(above.rang,'F');
  assert.deepEqual(above.inputs,facts('melange-huiles-graines-raffinees'));
  for(const [soy,olive] of [['20','50'],['19','51'],['24','51'],['0','70'],['5','40']]){
    const a=analyze(name,base.replace('20,001',soy).replace('49,999',olive),'melange-industriel');
    assert.equal(a.rang,null);
    assert.deepEqual(a.choices,[]);
  }
  const fruit=analyze('Mélange d’huiles','Huile de colza vierge 80 %, huile d’olive raffinée industriellement 20 %');
  assert.equal(fruit.rang,null);
  assert.equal(fruit.choices.length,0);
  assert.equal(analyze('Mélange d’huiles','Huile de lin non raffinée, huile de colza vierge').rang,'D');
});

test('Les choix possibles dépendent du procédé, du type d’huile et de la composition complète',()=>{
  const name='Huile de table',base='Huile de soja 95 %, huile de maïs 5 %, provitamine A';
  assert.equal(analyze(name,base).rang,null);
  assert.deepEqual(analyze(name,base).choices.map(c=>c.valeur),['melange-industriel','melange-non-raffine']);
  assert.equal(analyze(name,base,'melange-industriel').rang,'F');
  assert.deepEqual(analyze(name,base,'melange-non-raffine').inputs,facts('melange-huiles-graines-vierges'));
  for(const quality of ['raffinée','désodorisée','']){
    const recipe='80% huile de colza '+quality+', 20% huile d’olive vierge extra';
    const a=analyze(name,recipe);
    assert.equal(a.rang,null);
    assert.equal(a.blend.seedPercent,80);
    assert.deepEqual(a.choices.map(c=>c.valeur),['melange-industriel']);
    assert.equal(analyze(name,recipe,'melange-non-raffine').rang,null);
  }
  for(const extra of ['arôme naturel','huile essentielle de coriandre','vitamine D, sucre','émulsifiant E471','au M'])
    assert.equal(analyze(name,base+', '+extra,'melange-industriel').rang,null);
  assert.equal(analyze('Huile d’olive',base,'melange-industriel').rang,null);
  assert.equal(analyze(name,'Huile de maïs, vitamine D').blend,undefined);
  assert.equal(analyze(name,'Huile de colza, huile d’olive','melange-industriel').rang,null);
  const flavoured=analyze(name,'Huile de colza 47%, huile de tournesol 43%, Oléisol® (huile de tournesol à haute teneur en acide oléique) 5%, huile de lin 5%, huile essentielle de coriandre, vitamine D');
  assert.equal(flavoured.blend.components.length,4);
  assert.equal(flavoured.choices.length,0);
  assert.equal(flavoured.rang,null);
});

test('Les flocons nature, corn flakes sucrés et céréales chocolatées restent distincts',()=>{
  const oat='Flocons d’avoine bio';
  assert.deepEqual(analyze(oat,'100 % flocons d’avoine').inputs,facts('flocons-avoine'));
  assert.equal(analyze(oat,'Avoine complète. Traces de lait.').rang,'D');
  for(const list of ['Avoine 80 %','Flocons d’avoine, miel','Flocons d’avoine, sucre','Avoine, graines de courge'])
    assert.equal(analyze(oat,list).rang,null,list);
  const flakes='Maïs, sucre, extrait de malt d’orge, sel, fer, vitamine B6';
  assert.deepEqual(analyze('Corn flakes',flakes).inputs,facts('corn-flakes-sucres'));
  assert.equal(analyze('Corn flakes',flakes,undefined,'Sans sucre ajouté').rang,null);
  assert.equal(analyze('Corn flakes','Maïs, sel').rang,null);
  assert.equal(analyze('Barre aux céréales',flakes).rang,null);
  const base='Farine de blé complet, sucre, cacao maigre en poudre, sel';
  const name='Céréales chocolatées';
  assert.deepEqual(analyze(name,base,'industrielle').inputs,facts('cereales-chocolatees'));
  assert.equal(analyze(name,base).rang,null);
  for(const emulsifier of ['émulsifiant : lécithines','E322','lécithine de soja']){
    const a=analyze(name+' industrielles',base+', '+emulsifier);
    assert.equal(a.rang,'F');
    assert.deepEqual(a.inputs,facts('cereales-chocolatees-lecithines'));
  }
  for(const extra of ['E471','E322, E471','émulsifiant','conservateur','noisettes','fourrage au lait'])
    assert.equal(analyze(name,base+', '+extra,'industrielle').rang,null,extra);
  assert.equal(analyze(name,'Blé, cacao','industrielle').rang,null);
  assert.equal(analyze(name,base,'industrielle','Artisanal').rang,null);
  assert.equal(analyze(name,base,'industrielle','Sans gluten').rang,null);
});

test('Pain de mie aux graines, une trace ou une promesse sur le paquet ne suffisent pas',()=>{
  const name='Pain de mie multicéréales',base='Farine de blé, eau, farine de seigle, graines de lin, huile de colza, sucre, sel, levure';
  assert.equal(analyze(name,base).rang,null);
  assert.deepEqual(analyze(name,base,'industrielle').inputs,facts('pain-mie-multicereales'));
  for(const word of ['sucre','huile de colza','levure','farine de seigle, graines de lin'])
    assert.equal(analyze(name,base.replace(word,''),'industrielle').rang,null,word);
  assert.equal(analyze(name,base+', émulsifiant : lécithine','industrielle').rang,null);
  assert.equal(analyze(name,base.replace('farine de seigle, graines de lin,','')+'. Peut contenir des traces de graines de lin.','industrielle').rang,null);
  assert.equal(analyze('Pain au levain',base,'industrielle').rang,null);
});

test('Huiles groupées, le nombre de composants et les noms doivent concorder',()=>{
  const recipe='Huiles végétales (colza 60 %, tournesol 40 %)';
  assert.equal(analyze('Mélange de 2 huiles',recipe,'melange-non-raffine').rang,'D');
  assert.equal(analyze('Mélange de 3 huiles',recipe,'melange-non-raffine').rang,null);
  assert.equal(analyze('Huile de colza et olive',recipe,'melange-industriel').rang,null);
  assert.equal(analyze('Huile de table',recipe+', huile essentielle de coriandre','melange-industriel').rang,null);
});

test('Un nom commercial ambigu exige composition, catégorie précise et confirmation',()=>{
  const fish={external:true,name:'Sardines du cap',ingredients:'Sardines, huile d’olive vierge extra, sel',
    categories:['en:canned-sardines','en:sardines-in-olive-oil']};
  const oil={external:true,name:'Huile d’olive sélection du moulin',ingredients:'Huile d’olive vierge extra',
    categories:['en:extra-virgin-olive-oils']};
  for(const f of [fish,oil]){
    const a=assessment(f);
    assert.equal(a.rang,null);
    assert.equal(a.choices.length,1);
    const confirmed={...f,precision:a.choices[0].valeur};
    assert.equal(assessment(confirmed).rang,'B');
    for(const override of [{ingredients:'Caramel, '+f.ingredients},{ingredients:f.ingredients+', citron'},
      {categories:[]},{original:{...f}},{name:f.name+' au piment'},{name:f.name+' sans huile'}]){
      assert.equal(assessment({...confirmed,...override}).rang,null);
    }
  }
  for(const name of ['Sardines du cap','Sardines à l’huile d’olive']){
    const a=assessment({...fish,name,categories:[...fish.categories,'en:sardines-in-sunflower-oil']});
    assert.equal(a.rang,null);
    assert.deepEqual(a.choices,[]);
  }
});

test('Les précisions de provenance restent bornées et les ajouts visibles',()=>{
  const entries=[
    ['Sardines en conserve','Sardines, huile d’olive vierge extra, sel. Tous ces ingrédients sont d’origine portugaise excepté l’huile d’olive vierge extra qui provient de Grèce. Zone de pêche FAO 27 Océan Atlantique Nord-Est'],
    ['Huile vierge de coco','Huile vierge de noix de coco bio conforme aux standards du commerce équitable (100% du total des ingrédients d’origine agricole)']
  ];
  for(const [name,recipe] of entries){
    assert.equal(analyze(name,recipe).rang,'B');
    assert.equal(analyze(name,recipe+', vanille').rang,null);
    assert.equal(analyze(name,recipe.replace(/huile/i,'huile de soja, huile')).rang,null);
  }
});

test('Farines regroupées et seigle du levain demandent la fabrication industrielle',()=>{
  const name='Pain 100% mie complet';
  const base='Farines 60% (farine complète de blé 40%, farine de blé 20%), eau, huile de colza, sucre, levure, sel';
  for(const extra of ['farine de seigle maltée','levain (eau, farines de blé 4% et de seigle, levures)']){
    const recipe=base+', '+extra;
    assert.equal(analyze(name,recipe).rang,null);
    assert.equal(analyze(name,recipe,'industrielle').rang,'F');
    for(const changed of [recipe+', caramel',recipe.replace('sucre, ',''),recipe.replace('colza','palme')])
      assert.equal(analyze(name,changed,'industrielle').rang,null);
  }
});

test('Les écarts sont rattachés à des ingrédients et ne fournissent aucun rang',()=>{
  const {recipeGap}=require('./catalogue.js');
  for(const [name,ingredients,proof] of [
    ['Yaourt aux baies','Lait entier, préparation (framboises, sucre de canne), ferments lactiques','sucre de canne'],
    ['Sardines au jardin','Sardines, eau, pulpe de citron 4 %, sel','pulpe de citron 4 %'],
    ['Penne sport','Semoule de blé dur, protéines de pois 12,5 %','protéines de pois 12,5 %'],
    ['Pain de mie sans sucres ajoutés','Farine de blé, huile de colza, levure, sel','sans sucres ajoutés'],
    ['Jus du jardin','Jus de pomme, jus de carotte, jus de citron','jus de carotte']
  ]){
    const f=Object.freeze({name,ingredients,external:true});
    const a=assessment(f);
    assert.equal(a.rang,null);
    const gap=recipeGap(f,a);
    assert.ok(gap?.preuves.some(p=>p.nom===proof),name);
    assert.equal(gap.rang,undefined);
    assert.equal(assessment(f).rang,null);
    for(const change of [{rang:'F'},{choices:[{}]},{parts:[]},{blend:{}},{inputs:{}}])
      assert.equal(recipeGap(f,{...a,...change}),null);
  }
});

test('Les traces, négations, textes tronqués et mélanges de langues restent hors comparaison',()=>{
  const {recipeGap}=require('./catalogue.js');
  for(const tail of ['sans sucre, sans arôme','peut contenir des traces de sucre','sucre naturellement présent',
    'sucre, '+ 'a'.repeat(5000),'sucre, سكر']){
    const f={external:true,name:'Yaourt du jour',ingredients:'Lait, ferments lactiques, '+tail};
    assert.equal(recipeGap(f,assessment(f)),null);
  }
});

test('Confirmer la fabrication ne couvre pas un ingrédient inconnu du pain blanc',()=>{
  const base='Farine de blé 60 %, eau, huile de colza, sucre, levure, sel, correcteur d’acidité (acétates de sodium), arôme naturel (alcool)';
  assert.equal(analyze('Pain de mie',base,'industrielle').rang,'F');
  for(const extra of ['caramel','pâte de noisette','sirop de riz','huile de palme'])
    assert.equal(analyze('Pain de mie',base+', '+extra,'industrielle').rang,null);
});
