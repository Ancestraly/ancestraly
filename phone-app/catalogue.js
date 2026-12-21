// Lots fictifs. Seuls leurs attributs alimentaires sont transmis au moteur.
const gradingEngine=typeof module!=='undefined'?require('./grading.js'):globalThis.AncestralyGrading;
const factsAdapter=typeof module!=='undefined'?require('./food-facts.js'):globalThis.AncestralyFacts;
const criteria=['Transformation','Composition','Mode de production'];
const grades=['S','A','B','C','D','F','Z'];
const foods=[
  {id:'miel',name:'Miel de fleurs',kind:'Produits de la ruche',type:'Emballés',size:'250 g',code:'2000000000015',color:'#f9edcd',alt:'orange',
    entrees:{"produit":"miel","production":"artisanale","traitementThermique":"aucun"},why:'Un seul ingrédient, extrait à froid et filtré.',trust:'Élevée',source:'Étiquette et fiche du rucher',ingredients:'100 % miel de fleurs.',
    notes:['Le miel a été extrait sans chauffage puis filtré.','Aucun ingrédient ajouté à la récolte.','Le producteur déclare une production artisanale sur plusieurs ruchers.']},
  {id:'orange',name:'Orange Navel',kind:'Fruits',type:'En vrac',size:'À la pièce',color:'#ffecd8',alt:'miel',
    entrees:{"produit":"orange","forme":"entier"},why:'Fruit entier, vendu sans transformation.',trust:'Moyenne',source:'Pancarte du marché et fiche du verger',ingredients:'Orange entière, variété Navel.',
    notes:['Le fruit est vendu entier.','Un seul aliment, sans ajout.','Culture en pleine terre avec irrigation. Le scénario suppose que la pancarte correspond à ce lot.']},
  {id:'yaourt',name:'Yaourt nature',kind:'Produits laitiers',type:'Emballés',size:'125 g',code:'2000000000022',color:'#e4eef8',alt:'choco',
    entrees:{"produit":"yaourt-nature","traitementLait":"pasteurise","ingredients":["lait","ferments"]},why:'Du lait entier et des ferments, sans sucre ajouté.',trust:'Élevée',source:'Étiquette et fiche de la laiterie',ingredients:'Lait entier pasteurisé, ferments lactiques.',
    notes:['Le lait a été pasteurisé et fermenté.','Le lait et les ferments suffisent à la recette.','Lait de collecte de plusieurs élevages, avec une alimentation mixte.']},
  {id:'biscuit',name:'Cookies chocolat',kind:'Biscuits',type:'Emballés',size:'180 g',code:'2000000000039',color:'#f5e4d7',alt:'choco',
    entrees:{"produit":"biscuit","type":"cookie","sucreAjoute":true},why:'Farine raffinée, sucre et sirop de glucose ajoutés.',trust:'Élevée',source:'Liste des ingrédients et fiche du fabricant',ingredients:'Farine de blé, sucre, beurre, chocolat, œufs, sirop de glucose, sel.',
    notes:['La farine raffinée et le sirop demandent plusieurs transformations.','Deux ingrédients sucrants entrent dans la recette.','Le blé provient de cultures conventionnelles et les œufs d’un élevage au sol.']},
  {id:'boeuf',name:'Entrecôte',kind:'Boucherie',type:'À la coupe',size:'Au poids',color:'#f8e1de',alt:'yaourt',
    entrees:{"produit":"entrecôte","etat":"brut","elevage":null,"ration":null},why:'Le mode d’élevage reste à préciser pour ce lot.',trust:'Incomplète',source:'Étiquette de la boucherie',ingredients:'Viande bovine, sans marinade.',
    notes:['Pièce de viande crue découpée au comptoir.','Aucun autre ingrédient déclaré.','Demande au boucher comment les animaux ont été élevés pour ce lot.']},
  {id:'choco',name:'Chocolat noir 85 %',kind:'Chocolats',type:'Emballés',size:'100 g',code:'2000000000046',color:'#f3ded0',alt:'biscuit',
    entrees:{"produit":"chocolat","type":"noir","cacaoPourcent":85},why:'Une recette courte, avec 15 % de sucre ajouté.',trust:'Moyenne',source:'Étiquette et déclaration de la coopérative',ingredients:'Pâte de cacao, beurre de cacao, sucre.',
    notes:['Les fèves sont torréfiées, broyées et conchées.','Les ingrédients issus du cacao représentent 85 % de la tablette.','La coopérative déclare une culture sous ombrage pour ce lot.']},
  {id:'fruit',name:'Yaourt aux fruits',kind:'Produits laitiers',type:'Emballés',size:'125 g',code:'2000000000053',color:'#ffe5ec',
    entrees:{"produit":"yaourt-aux-fruits","fabrication":"industrielle","sucreAjoute":true},why:'La préparation de fruits contient du sucre et de l’amidon.',trust:'Élevée',source:'Fiche de la laiterie',ingredients:'Lait, fraise, sucre, amidon, ferments.',
    notes:['Le lait est pasteurisé puis fermenté. La préparation industrielle est cuite.','La recette contient du sucre ajouté et de l’amidon.','Le lait vient de plusieurs élevages.']},
  {id:'lait',name:'Chocolat au lait',kind:'Chocolats',type:'Emballés',size:'100 g',code:'2000000000060',color:'#f9e3ca',
    entrees:{"produit":"chocolat","type":"au lait","recette":"classique"},why:'Le sucre est le premier ingrédient de cette tablette.',trust:'Moyenne',source:'Emballage et fiche du lot',ingredients:'Sucre, poudre de lait, beurre de cacao, pâte de cacao, lécithine.',
    notes:['Le lait est déshydraté et le cacao torréfié.','Le sucre domine la recette. Un émulsifiant est ajouté.','Le cacao provient d’une culture intensive en plein soleil.']},
  {id:'sable',name:'Sablés au beurre',kind:'Biscuits',type:'Emballés',size:'150 g',code:'2000000000077',color:'#fff1d2',
    entrees:{"produit":"biscuit","type":"sablé","sucreAjoute":true},why:'Quatre ingrédients, dont du beurre et du sucre.',trust:'Élevée',source:'Fiche de la biscuiterie',ingredients:'Farine de blé, beurre, sucre, œufs.',
    notes:['Blé moulu, pâte pétrie puis cuite.','Un seul sucrant et aucun arôme ajouté.','Blé conventionnel et œufs de poules élevées au sol.']},
  {id:'pomme',name:'Pomme Gala',kind:'Fruits',type:'En vrac',size:'À la pièce',color:'#fbe6e1',
    entrees:{"produit":"pomme","forme":"entier"},why:'Pomme entière issue d’un verger conventionnel.',trust:'Moyenne',source:'Pancarte du verger',ingredients:'Pomme Gala.',
    notes:['Vendue entière et non pelée.','Aucun ingrédient ajouté.','Le producteur déclare une culture conventionnelle irriguée.']},
  {id:'avocat',name:'Avocat Hass',kind:'Fruits',type:'En vrac',size:'À la pièce',color:'#e4f3cd',
    entrees:{"produit":"avocat","forme":"entier"},why:'Fruit entier provenant d’une culture intensive irriguée.',trust:'Moyenne',source:'Fiche du verger',ingredients:'Avocat Hass.',
    notes:['Fruit entier.','Aucun ajout.','Le lot de démonstration provient d’une monoculture intensive irriguée.']},
  {id:'oeuf',name:'Œuf fermier',kind:'Œufs et viandes',type:'En vrac',size:'À la pièce',color:'#fff0cd',
    entrees:{"produit":"oeuf","forme":"coquille","espece":"poule","elevage":"paturage","alimentation":"diversifiee"},why:'Œuf en coquille issu d’un élevage au pâturage.',trust:'Élevée',source:'Registre de la ferme',ingredients:'Œuf de poule.',
    notes:['Vendu dans sa coquille.','Un seul aliment.','Accès au pâturage et alimentation diversifiée documentés pour ce lot.']},
  {id:'carotte',name:'Carotte',kind:'Légumes',type:'En vrac',size:'Au poids',color:'#ffecd8',
    entrees:{"produit":"carotte","familleBotanique":"Apiacées","partieConsommee":"Racine de réserve","preparation":"nature"},why:'Racine entière, simplement brossée après récolte.',trust:'Moyenne',source:'Ardoise du maraîcher',ingredients:'Carotte entière.',
    notes:['Brossée, sans cuisson ni découpe.','Aucun ajout.','Culture de plein champ en rotation.']},
  {id:'saumon',name:'Saumon frais',kind:'Poissons',type:'À la coupe',size:'Au poids',color:'#ffe6db',
    entrees:{"produit":"saumon","origine":"elevage","preparation":"nature","qualite":null},why:'Filet cru issu d’un élevage en bassin.',trust:'Élevée',source:'Fiche de la poissonnerie',ingredients:'Saumon cru.',
    notes:['Découpe du filet au comptoir.','Sans marinade.','Élevage en bassin avec aliments composés.']},
  {id:'amandes',name:'Amandes',kind:'Fruits à coque',type:'En vrac',size:'Au poids',color:'#f5e9d8',
    entrees:{"produit":"amande","groupeCulinaire":"Fruits à coque","preparation":"nature"},why:'Amandes décortiquées, sans sel et non grillées.',trust:'Moyenne',source:'Fiche du fournisseur',ingredients:'Amandes.',
    notes:['Coque retirée mécaniquement.','Sans sel ni huile ajoutés.','Verger irrigué en monoculture.']}
];
const rawIds=new Set(['orange','boeuf','pomme','avocat','oeuf','carotte','saumon','amandes']);

// Recalculer depuis les faits à chaque lecture, y compris pour les fiches du cache.
// Une source externe ne peut jamais fournir directement un rang ni des entrées.
function assessment(f){
  const facts=f.generic||f.external?factsAdapter.extract(f):{entrees:f.entrees,indices:[]};
  const choices=facts.choix||[];
  const answer=choices.find(x=>x.valeur===f.precision);
  const inputs=answer?.entrees||facts.entrees;
  const result=inputs?gradingEngine.grade(inputs):{
    rang:null,etat:facts.etat||'donnee-manquante',raisons:[],question:facts.question
  };
  const family=f.external?(factsAdapter.family(f)||matchingReference({...result,inputs})?.kind):undefined;
  const confidence=!f.external?undefined:result.rang?
    (answer?'confirmed':facts.categoryEvidence?'indirect':'direct'):
    choices.length?'partial':'unknown';
  return {...result,inputs,family,blend:facts.blend,parts:facts.parts,inconsistentParts:facts.inconsistentParts,variant:facts.variant,confidence,ceiling:!result.rang?gradingEngine.ceiling(facts.mentions):null,indices:facts.indices||[],avertissement:facts.avertissement,
    choices,answer:answer?.libelle,question:result.question||(!answer?facts.question:undefined)};
}
// Ne lancer le modèle que pour une fiche ouverte, jamais pour calculer son
// rang, modifier une réponse ou choisir une recommandation.
function readableRecipe(f,result){
  if(!f.external||result.blend||result.parts||result.inconsistentParts||result.rang||result.choices.length||result.inputs||!result.family||
     !f.ingredients||f.ingredients.length>=5000||f.name.length>=240||
     /[^\p{Script=Latin}\P{L}]/u.test(f.ingredients+' '+f.name))return null;
  return true;
}
function recipeGap(f,result){
  if(!readableRecipe(f,result)||/\b(?:farce|fourrage)\b/i.test(f.ingredients))return null;
  const reader=typeof module!=='undefined'?require('./ingredients.js'):globalThis.AncestralyIngredients;
  return reader.compare(f,result.family);
}
function recipeHint(f,result){
  if(!readableRecipe(f,result))return null;
  const reader=typeof module!=='undefined'?require('./recipe-ai.js'):globalThis.RecipeAI;
  const hint=reader?.suggest(f.ingredients);
  if(result.family==='Pâtes'&&/\b(?:farce|fourrage)\b/i.test(f.ingredients)&&hint?.label!=='Pâtes farcies')return null;
  if(!hint||hint.family!==result.family)return null;
  return hint;
}
function foodRank(f){return assessment(f).rang||'?'}
function rankedFoods(pool){
  const order=[...grades,'?'];
  return pool.map(f=>({f,pos:order.indexOf(foodRank(f))})).sort((a,b)=>a.pos-b.pos).map(v=>v.f);
}
// Un repère est une idée d’achat, jamais une fiche, un prix ou une marque.
// Chaque jeu de faits est contrôlé contre le référentiel dans catalogue.test.js.
const suggestions=[
  [['pain-de-mie','pates-seches','pates-simples'],'Patate douce nature',{produit:'patate-douce',forme:'nature'},'Pour accompagner un repas, un tubercule entier à préparer à la place du pain ou des pâtes.'],
  [['pomme-de-terre'],'Pomme de terre nature',{produit:'pomme-de-terre',forme:'nature',surgeleSansAjout:false,familleBotanique:'Solanacées',partieConsommee:'Tubercule',preparation:'nature'},'Le tubercule à préparer, sans préfriture ni déshydratation.'],
  [['yaourt-aux-fruits','yaourt-nature','yaourt-enrichi'],'Yaourt nature',{produit:'yaourt-nature',traitementLait:'pasteurise',ingredients:['lait','ferments']},'Lait pasteurisé et ferments, sans préparation de fruits sucrée.'],
  [['lait'],'Lait entier pasteurisé',{produit:'lait',traitementLait:'pasteurise',matiereGrasse:'entier'},'Le lait garde sa matière grasse et ne subit pas de traitement UHT.'],
  [['huile','melange-huiles'],'Huile d’olive vierge extra',{produit:'huile',matierePremiere:'olive',raffinage:'aucun',qualite:'vierge extra'},'Une huile de fruit non raffinée. Vérifie la mention « vierge extra ».'],
  [['eau'],'Eau nature en verre',{produit:'eau',potable:true,conditionnement:'bouteille',materiau:'verre'},'À eau potable nature comparable, seul le matériau de la bouteille change.'],
  [['pâte à tartiner'],'Purée d’amandes',{produit:'amande',groupeCulinaire:'Fruits à coque',preparation:'purée'},'À tartiner, des amandes seules, sans sucre ni huile ajoutés.'],
  [['chocolat','barre chocolatée','gaufrette-fourree-enrobee'],'Chocolat noir 85 %',{produit:'chocolat',type:'noir',cacaoPourcent:85},'Pour une pause chocolatée, une tablette simple sans fourrage.'],
  [['sirop','sucre'],'Sirop d’érable pur',{produit:'sirop',origine:'érable',pur:true},'Pour sucrer, cherche un sirop composé uniquement d’érable.'],
  [['fruit','bonbons','cereales-petit-dejeuner'],'Pomme entière',{produit:'pomme',forme:'entier'},'Pour une collation sucrée, le fruit entier sans ajout.']
].map(([types,name,entrees,why])=>({types,name,entrees,why,reference:true}));

function alternatives(history,products={}){
  const ranked=rankedFoods(foods.filter(f=>!rawIds.has(f.id)));
  const scans=new Map(),best=new Map();
  for(const id of history){
    const f=products[id];
    if(!f?.external)continue;
    const a=assessment(f);
    if(!a.rang)continue;
    const type=a.inputs.produit,group=suggestions.find(s=>s.types.includes(type));
    if(!group)continue;
    // Pour deux scans, exiger un usage comparable, jamais une marque commune.
    const key=type.startsWith('yaourt-')?'yaourt':type;
    const item={f,key,group,pos:grades.indexOf(a.rang),why:a.raisons[0]};
    scans.set(id,item);
    if(!a.avertissement&&!/\bmiel\b/.test(normalize(f.name+' '+f.ingredients))&&
       (!best.has(key)||best.get(key).pos>item.pos))best.set(key,item);
  }
  return history.flatMap(id=>{
    const scan=scans.get(id);
    if(scan){
      const {f:from,key,pos,group}=scan,other=best.get(key);
      if(other&&other.pos<pos)return [{from,to:other.f,why:other.why}];
      const target=grades.indexOf(foodRank(group));
      return target>=0&&target<pos?[{from,to:group,why:group.why}]:[];
    }
    const from=ranked.find(f=>f.id===id);
    if(!from||foodRank(from)==='?')return [];
    const to=ranked.find(f=>f.kind===from.kind&&grades.indexOf(foodRank(f))<grades.indexOf(foodRank(from)));
    return to?[{from,to,why:to.why}]:[];
  });
}
function normalize(s){
  return s.toLowerCase().replaceAll('œ','oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
}
const foodLibrary=typeof module!=='undefined'?require('./library.js'):globalThis.AncestralyLibrary;
// Libellés autonomes pour les listes et les comparaisons sur mobile.
const shortNames={
  'ref-boeuf-herbe':'Côte de bœuf · élevage de qualité, à l’herbe',
  'ref-boeuf-mixte':'Côte de bœuf · élevage de qualité, herbe et céréales',
  'ref-boeuf-intensif':'Bœuf brut · élevage intensif'
};
const references=new Map(foodLibrary.items.map(f=>[f.id,shortNames[f.id]?{...f,name:shortNames[f.id]}:f]));
const families=[...new Set(foodLibrary.items.map(f=>f.kind))];
const alphabetical=[...references.values()].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
const words=text=>normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
const indexedWords=new Map(foodLibrary.items.map(f=>[f.id,words([f.name,f.kind,f.aliases].join(' '))]));
// L'ordre des champs n'importe pas. Les proportions, les ingrédients et leur ordre comptent.
function signature(entrees){
  return JSON.stringify(Object.entries(entrees).sort(([a],[b])=>a.localeCompare(b)));
}
const factsIndex=new Map();
for(const f of foodLibrary.items){
  for(const entry of [f.entrees,...(f.alternativesEntrees||[])])factsIndex.set(signature(entry),references.get(f.id));
}
function matchingReference(result){
  return result.rang&&result.inputs?factsIndex.get(signature(result.inputs)):undefined;
}
function findFoods(pool,query,type='Tous',family='',grade=''){
  const q=normalize(query),terms=words(q);
  const hits=pool.filter(f=>{
    if(type==='Ancestraly'&&!f.library)return false;
    if(type==='Mes fiches'&&!f.external)return false;
    if(type==='Démo'&&!foods.includes(f))return false;
    if(!['Tous','Ancestraly','Mes fiches','Démo'].includes(type)&&f.type!==type)return false;
    if(family&&(!f.library||f.kind!==family))return false;
    if(grade&&foodRank(f)!==grade)return false;
    if(!q)return true;
    if(f.library){
      const tokens=indexedWords.get(f.id);
      // « non raffinée » et « non filtrée » ne sont pas leurs contraires.
      if(terms.some(t=>t.startsWith('raffin')||t.startsWith('filtr'))){
        const e=f.entrees,negative=terms.includes('non')||terms.includes('sans');
        if(e.produit==='huile'&&terms.some(t=>t.startsWith('raffin'))&&negative!==(e.raffinage==='aucun'))return false;
        if(e.origine==='robinet'&&terms.some(t=>t.startsWith('filtr'))&&negative===e.filtrationDomestique)return false;
      }
      return terms.length>0&&terms.every(term=>tokens.some(word=>/^\d+$/.test(term)?word===term:word.startsWith(term)||
        (term.length>3&&term.endsWith('s')&&word===term.slice(0,-1))));
    }
    return normalize([f.name,f.kind].join(' ')).includes(q)||
      (f.id==='boeuf'&&['boeuf','viande'].some(alias=>alias.startsWith(q)))||
      (f.code&&f.code===q.replace(/[ -]/g,''));
  });
  if(q&&hits.some(f=>f.library)){
    const priority=f=>normalize(f.name)===q?0:normalize(f.name).startsWith(q)?1:2;
    hits.sort((a,b)=>priority(a)-priority(b));
  }
  return hits;
}
if(typeof module!=='undefined')module.exports={foods,grades,assessment,foodRank,findFoods,rawIds,rankedFoods,alternatives,suggestions,matchingReference,foodLibrary,recipeHint,recipeGap};
