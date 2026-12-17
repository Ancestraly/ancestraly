// Référentiel de travail pour tester la lecture de la note. Données fictives.
const method='Démo 0.1';
const weights=[4,3,3];
const criteria=['Transformation','Composition','Mode de production'];
const grades=[['S',9],['A',8],['B',6.5],['C',5],['D',3],['F',0]];
const foods=[
  {id:'miel',name:'Miel de fleurs',kind:'Produits de la ruche',type:'Emballés',size:'250 g',code:'2000000000015',color:'#f9edcd',alt:'orange',
    points:[3.5,3,2],why:'Un seul ingrédient, extrait à froid et filtré.',trust:'Élevée',source:'Étiquette et fiche du rucher',ingredients:'100 % miel de fleurs.',
    notes:['Le miel a été extrait sans chauffage puis filtré. La filtration retire un demi-point dans cette grille.','Aucun ingrédient ajouté à la récolte.','Le producteur déclare plusieurs ruchers de plaine. Cette méthode donne un point de plus aux lots issus d’un seul rucher.']},
  {id:'orange',name:'Orange Navel',kind:'Fruits',type:'En vrac',size:'À la pièce',color:'#ffecd8',alt:'miel',
    points:[4,3,2.5],why:'Fruit entier, vendu sans transformation.',trust:'Moyenne',source:'Pancarte du marché et fiche du verger',ingredients:'Orange entière, variété Navel.',
    notes:['Le fruit est vendu entier.','Un seul aliment, sans ajout.','Culture en pleine terre avec irrigation. Le scénario suppose que la pancarte correspond à ce lot.']},
  {id:'yaourt',name:'Yaourt nature',kind:'Produits laitiers',type:'Emballés',size:'125 g',code:'2000000000022',color:'#e4eef8',alt:'choco',
    points:[3,3,1.5],why:'Du lait entier et des ferments, sans sucre ajouté.',trust:'Élevée',source:'Étiquette et fiche de la laiterie',ingredients:'Lait entier pasteurisé, ferments lactiques.',
    notes:['Le lait a été pasteurisé et fermenté.','Le lait et les ferments suffisent à la recette.','Lait de collecte de plusieurs élevages, avec une alimentation mixte.']},
  {id:'biscuit',name:'Cookies chocolat',kind:'Biscuits',type:'Emballés',size:'180 g',code:'2000000000039',color:'#f5e4d7',alt:'choco',
    points:[1.5,1,1.5],why:'Farine raffinée, sucre et sirop de glucose ajoutés.',trust:'Élevée',source:'Liste des ingrédients et fiche du fabricant',ingredients:'Farine de blé, sucre, beurre, chocolat, œufs, sirop de glucose, sel.',
    notes:['La farine raffinée et le sirop demandent plusieurs transformations.','Deux ingrédients sucrants entrent dans la recette.','Le blé provient de cultures conventionnelles et les œufs d’un élevage au sol.']},
  {id:'boeuf',name:'Entrecôte',kind:'Boucherie',type:'À la coupe',size:'Au poids',color:'#f8e1de',alt:'yaourt',
    points:[4,3,null],why:'Le mode d’élevage reste à préciser pour ce lot.',trust:'Incomplète',source:'Étiquette de la boucherie',ingredients:'Viande bovine, sans marinade.',
    notes:['Pièce de viande crue découpée au comptoir.','Aucun autre ingrédient déclaré.','Demande au boucher comment les animaux ont été élevés pour ce lot.']},
  {id:'choco',name:'Chocolat noir 85 %',kind:'Chocolats',type:'Emballés',size:'100 g',code:'2000000000046',color:'#f3ded0',alt:'biscuit',
    points:[2,2,2],why:'Une recette courte, avec 15 % de sucre ajouté.',trust:'Moyenne',source:'Étiquette et déclaration de la coopérative',ingredients:'Pâte de cacao, beurre de cacao, sucre.',
    notes:['Les fèves sont torréfiées, broyées et conchées.','Les ingrédients issus du cacao représentent 85 % de la tablette.','La coopérative déclare une culture sous ombrage pour ce lot.']},
  {id:'fruit',name:'Yaourt aux fruits',kind:'Produits laitiers',type:'Emballés',size:'125 g',code:'2000000000053',color:'#ffe5ec',
    points:[2,1.5,1.5],why:'La préparation de fruits contient du sucre et de l’amidon.',trust:'Élevée',source:'Fiche de la laiterie',ingredients:'Lait, fraise, sucre, amidon, ferments.',
    notes:['Le lait est pasteurisé puis fermenté. La préparation est cuite.','La recette contient du sucre ajouté et de l’amidon.','Le lait vient de plusieurs élevages.']},
  {id:'lait',name:'Chocolat au lait',kind:'Chocolats',type:'Emballés',size:'100 g',code:'2000000000060',color:'#f9e3ca',
    points:[1.5,0.5,0.5],why:'Le sucre est le premier ingrédient de cette tablette.',trust:'Moyenne',source:'Emballage et fiche du lot',ingredients:'Sucre, poudre de lait, beurre de cacao, pâte de cacao, lécithine.',
    notes:['Le lait est déshydraté et le cacao torréfié.','Le sucre domine la recette. Un émulsifiant est ajouté.','Le cacao provient d’une culture intensive en plein soleil.']},
  {id:'sable',name:'Sablés au beurre',kind:'Biscuits',type:'Emballés',size:'150 g',code:'2000000000077',color:'#fff1d2',
    points:[2,2,1.5],why:'Quatre ingrédients, dont du beurre et du sucre.',trust:'Élevée',source:'Fiche de la biscuiterie',ingredients:'Farine de blé, beurre, sucre, œufs.',
    notes:['Blé moulu, pâte pétrie puis cuite.','Un seul sucrant et aucun arôme ajouté.','Blé conventionnel et œufs de poules élevées au sol.']},
  {id:'pomme',name:'Pomme Gala',kind:'Fruits',type:'En vrac',size:'À la pièce',color:'#fbe6e1',
    points:[4,3,1.5],why:'Pomme entière issue d’un verger conventionnel.',trust:'Moyenne',source:'Pancarte du verger',ingredients:'Pomme Gala.',
    notes:['Vendue entière et non pelée.','Aucun ingrédient ajouté.','Le producteur déclare une culture conventionnelle irriguée.']},
  {id:'avocat',name:'Avocat Hass',kind:'Fruits',type:'En vrac',size:'À la pièce',color:'#e4f3cd',
    points:[4,3,0.5],why:'Fruit entier provenant d’une culture intensive irriguée.',trust:'Moyenne',source:'Fiche du verger',ingredients:'Avocat Hass.',
    notes:['Fruit entier.','Aucun ajout.','Le lot de démonstration provient d’une monoculture intensive irriguée.']},
  {id:'oeuf',name:'Œuf fermier',kind:'Œufs et viandes',type:'En vrac',size:'À la pièce',color:'#fff0cd',
    points:[4,3,3],why:'Œuf en coquille issu d’un élevage au pâturage.',trust:'Élevée',source:'Registre de la ferme',ingredients:'Œuf de poule.',
    notes:['Vendu dans sa coquille.','Un seul aliment.','Accès au pâturage documenté pour ce lot.']},
  {id:'carotte',name:'Carotte',kind:'Légumes',type:'En vrac',size:'Au poids',color:'#ffecd8',
    points:[4,3,2],why:'Racine entière, simplement brossée après récolte.',trust:'Moyenne',source:'Ardoise du maraîcher',ingredients:'Carotte entière.',
    notes:['Brossée, sans cuisson ni découpe.','Aucun ajout.','Culture de plein champ en rotation.']},
  {id:'saumon',name:'Saumon frais',kind:'Poissons',type:'À la coupe',size:'Au poids',color:'#ffe6db',
    points:[4,3,1],why:'Filet cru issu d’un élevage en bassin.',trust:'Élevée',source:'Fiche de la poissonnerie',ingredients:'Saumon cru.',
    notes:['Découpe du filet au comptoir.','Sans marinade.','Élevage en bassin avec aliments composés.']},
  {id:'amandes',name:'Amandes',kind:'Fruits à coque',type:'En vrac',size:'Au poids',color:'#f5e9d8',
    points:[3.5,3,1],why:'Amandes décortiquées, sans sel et non grillées.',trust:'Moyenne',source:'Fiche du fournisseur',ingredients:'Amandes.',
    notes:['Coque retirée mécaniquement.','Sans sel ni huile ajoutés.','Verger irrigué en monoculture.']}
];
const rawIds=new Set(['orange','boeuf','pomme','avocat','oeuf','carotte','saumon','amandes']);
function rankedFoods(pool){
  const value=f=>score(f.points).total??-1;
  return [...pool].sort((a,b)=>value(b)-value(a));
}
function alternatives(history){
  const ranked=rankedFoods(foods);
  return history.flatMap(id=>{
    const from=foods.find(f=>f.id===id);
    if(!from||rawIds.has(id))return [];
    const total=score(from.points).total;
    if(total===null)return [];
    const to=ranked.find(f=>f.kind===from.kind&&score(f.points).total>total);
    return to?[{from,to}]:[];
  });
}
function score(points){
  if(points.length!==weights.length||points.some((v,i)=>v!==null&&(!Number.isFinite(v)||v<0||v>weights[i])))throw Error('Critère hors barème');
  if(points.includes(null))return {total:null,rank:'?'};
  const total=Math.round(points.reduce((sum,v)=>sum+v,0)*10)/10;
  return {total,rank:grades.find(([,min])=>total>=min)[0]};
}
function normalize(s){
  return s.toLowerCase().replaceAll('œ','oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
}
function findFoods(pool,query,type='Tous'){
  const q=normalize(query);
  return pool.filter(f=>(type==='Tous'||f.type===type)&&
    (normalize([f.name,f.kind].join(' ')).includes(q)||
    (f.id==='boeuf'&&['boeuf','viande'].some(alias=>alias.startsWith(q)))||
    (f.code&&f.code===q.replace(/[ -]/g,''))));
}
if(typeof module!=='undefined')module.exports={foods,score,findFoods,rawIds,rankedFoods,alternatives};
