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
    notes:['Les fèves sont torréfiées, broyées et conchées.','Les ingrédients issus du cacao représentent 85 % de la tablette.','La coopérative déclare une culture sous ombrage pour ce lot.']}
];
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
    (normalize([f.name,f.kind,f.id==='boeuf'?'bœuf viande':''].join(' ')).includes(q)||
    (f.code&&f.code===q.replace(/[ -]/g,''))));
}
if(typeof module!=='undefined')module.exports={foods,score,findFoods};
