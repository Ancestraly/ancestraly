'use strict';
// Corpus synthétique français. Aucune marque, donnée OFF ou décision de rang.
// Reconstruire depuis phone-app avec node tools/train_recipe.cjs.
const fs = require('node:fs');
const path = require('node:path');

// Les groupes de mots sont des conditions d'affichage après prédiction.
// Ils servent aussi à montrer les termes effectivement trouvés sur la fiche.
const classes = [
  {
    family:'Pâtes',label:'Pâtes farcies',
    explanation:'Vérifie séparément les ingrédients de la pâte et ceux de la farce.',
    require:['farce garniture','semoule pate ravioli','ble dur oeuf'],
    examples:[
      'Farce ricotta, épinards, sel. Pâte semoule de blé dur, œufs frais.',
      'Pâte aux œufs, semoule, eau. Farce au bœuf, oignon, fromage, huile, sel.',
      'Farce tomate, mozzarella, chapelure, basilic. Pâte de blé et œufs.',
      'Semoule de blé dur, eau, œuf, garniture de légumes, fromage frais et crème.',
      'Raviolis, pâte de farine de blé, farce à la viande, sauce tomate.'
    ]
  },
  {
    family:'Pâtes',label:'Semoule de blé complète',
    explanation:'Vérifie si la semoule est complète, semi-complète ou mélangée à une autre farine.',
    require:['semoule','ble','complete complet integrale integral'],
    examples:[
      'Semoule intégrale de blé dur biologique',
      'Semoule complète de blé dur',
      'Semoule de blé dur complet, eau',
      'Semoule semi-complète de blé dur, poudre de légumes',
      'Semoule de blé dur semi complète issue de l’agriculture biologique'
    ]
  },
  {
    family:'Pâtes',label:'Pâtes aux œufs',
    explanation:'Cherche la proportion d’œufs dans la pâte et vérifie si elle contient une farce.',
    require:['semoule','ble','oeuf'],
    examples:[
      'Semoule de blé dur, œufs frais',
      'Semoule de blé dur de qualité supérieure, eau, œuf entier',
      'Œufs frais, semoule de blé dur, eau',
      'Semoule de blé, œufs de poules élevées en plein air',
      'Semoule de blé tendre, œufs, eau'
    ]
  },
  {
    family:'Yaourts',label:'Lait fermenté avec poudre ou protéines',
    explanation:'Cherche le lait en poudre ou les protéines ajoutées en plus des ferments.',
    require:['lait yaourt','ferment yaourt bifidus','poudre proteine'],
    phrases:['lait poudre','lait ecreme poudre','lait entier poudre','poudre lait','proteine lait','proteine laitiere'],
    examples:[
      'Lait entier, poudre de lait écrémé, ferments lactiques',
      'Yaourt au lait de vache, protéines de lait, crème, ferments',
      'Lait écrémé, lait en poudre, amidon, ferment lactique, vanille',
      'Lait entier pasteurisé, protéines de lait, ferments lactiques, crème',
      'Lait de vache, poudre de lait, ferments lactiques et bifidus'
    ]
  },
  {
    family:'Yaourts',label:'Lait fermenté sucré',
    explanation:'Distingue le sucre dans la base laitière de celui d’une préparation aux fruits.',
    require:['lait yaourt','ferment yaourt bifidus','sucre sirop'],
    examples:[
      'Lait entier, sucre, ferments lactiques, arôme vanille',
      'Lait, préparation de fruits, fraises, sucre, pectine, ferments lactiques',
      'Lait de vache, sucre, arôme, épaississant, ferment lactique',
      'Yaourt, crème, sirop de glucose, abricots, sucre, ferments',
      'Lait frais, sucre, poudre de lait écrémé, amidon, arômes, ferments'
    ]
  },
  {
    family:'Poissons',label:'Poisson à l’huile d’olive',
    explanation:'Vérifie si l’huile d’olive est le seul liquide de couverture et si le poisson est en conserve.',
    require:['sardine thon maquereau','huile','olive'],
    phrases:['huile olive','huile vierge olive','huile vierge extra olive'],
    examples:[
      'Sardines, huile d’olive, sel',
      'Filets de sardine, huile d’olive vierge extra, sel marin',
      'Thon albacore, huile d’olive, sel',
      'Sardines Sardina pilchardus, huile d’olive vierge, sel de mer',
      'Maquereaux, huile d’olive, citron et sel'
    ]
  },
  {
    family:'Poissons',label:'Poisson en sauce ou mariné',
    explanation:'Vérifie la composition de la sauce ou de la marinade qui accompagne le poisson.',
    require:['sardine thon maquereau','sauce marinade tomate vinaigre moutarde'],
    examples:[
      'Sardines, sauce tomate, eau, concentré de tomates, huile de tournesol, sel',
      'Maquereau, marinade, eau, vinaigre, sucre, sel et épices',
      'Thon, sauce à la tomate, oignons, sel',
      'Sardines, eau, vinaigre, citron, sel, herbes',
      'Filets de maquereaux, moutarde, eau, vinaigre, sel'
    ]
  },
  {
    family:'Pain de mie',label:'Pain aux graines ou aux céréales',
    explanation:'Repère les graines, le son ou les autres céréales qui complètent la farine de base.',
    require:['farine','levain levure','graine son seigle avoine orge'],
    examples:[
      'Farine de blé, eau, graines de lin et de tournesol, levure, sel',
      'Farines de seigle et de blé, eau, levain de blé, son, sel',
      'Farine de blé, graines, flocons d’avoine, levure, huile de colza, sucre et sel',
      'Farine de blé, son de blé, gluten, eau, huile de colza, levure et sucre',
      'Farine de blé, levain, graines de sésame, orge, eau, sel, vinaigre'
    ]
  },
  {
    family:'Pain de mie',label:'Pain à la farine complète',
    explanation:'Regarde la part de farine complète et celle des autres farines dans la recette.',
    require:['farine','levure levain','complete complet integrale integral'],
    examples:[
      'Farine complète de blé, eau, levure, huile de colza, sel',
      'Farine de blé complète, farine de blé, levain, huile de tournesol, sucre, sel',
      'Farine intégrale, eau, levure et sel',
      'Farine de blé, farine complète de blé, eau, huile de colza, levure, gluten de blé et arôme',
      'Farine de blé complet, levain, son de blé, sel'
    ]
  },
  {
    family:'Huiles',label:'Mélange d’huiles',
    explanation:'Vérifie les proportions et le traitement de chaque huile du mélange.',
    require:['huile','colza tournesol lin olive soja noix mais arachide','colza tournesol lin olive soja noix mais arachide'],
    examples:[
      'Huiles végétales de colza, tournesol, soja en proportions variables',
      'Huile de tournesol, huile de colza, vitamine E',
      'Huiles de colza, de noix et de lin',
      'Huile de colza raffinée, huile d’olive vierge extra',
      'Huiles de maïs, tournesol et arachide'
    ]
  },
  {
    family:'Jus et nectars',label:'Boisson à base de concentré',
    explanation:'Vérifie la teneur en jus et les éventuels ajouts d’eau ou de sucre.',
    require:['jus','concentre concentree','orange pomme citron ananas raisin fruit poire peche mangue'],
    examples:[
      'Jus de pomme à base de concentré',
      'Eau, jus d’orange à base de concentré, sucre, arômes',
      'Jus de fruits à base de concentrés de pomme et de raisin',
      'Jus de citron issu de concentré, antioxydant',
      'Jus d’ananas reconstitué à partir de jus concentré'
    ]
  },
  {
    family:'Jus et nectars',label:'Boisson multifruit',
    explanation:'Vérifie la part de chaque fruit et la présence de jus, de purées ou de sucre ajouté.',
    require:['jus pressee presse','orange pomme citron ananas raisin poire peche mangue fraise banane framboise','orange pomme citron ananas raisin poire peche mangue fraise banane framboise'],
    examples:[
      'Jus de pomme, jus de raisin, purée de mangue',
      'Jus d’orange et d’ananas, purée de banane, jus de citron',
      'Pommes pressées, pêches et poires, vitamine C',
      'Jus de pomme, fraise, framboise',
      'Jus de fruits, pomme et poire'
    ]
  },
  {
    // Exemples négatifs. Le modèle apprend à rejeter aussi des recettes voisines.
    examples:[
      'Lait entier, ferments lactiques','Lait en poudre, sucre, huile de palme, noisettes, cacao',
      'Farine de blé, œufs, sucre, beurre, chocolat, levure','Pâte à tartiner, noisettes, lait, cacao, sucre',
      'Huile d’olive vierge extra','Semoule de blé dur et eau','Sardines au naturel, eau, sel',
      'Jus de pomme','Crème et ferments','Sauce tomate, huile d’olive, sucre, basilic',
      'Eau, sucre, sirop de glucose, arôme et colorant','Lait pasteurisé, crème, sucre et chocolat',
      'Farine de blé, eau, levure, sel, sucre, huile de colza','Pur jus d’orange sans pulpe',
      'Sardines, huile de tournesol, sel','Riz, légumes, œufs et soja'
    ]
  }
];

// Même préparation pour l'apprentissage et l'inférence. Les indices conservent
// l'orthographe imprimée, alors que le modèle travaille en minuscules sans accents.
function words(source) {
  const tokens=[];
  if(typeof source!=='string'||source.length>=5000)return tokens;
  for(const [text] of source.matchAll(/[\p{L}\p{M}]+/gu)){
    const key=text.toLowerCase().replaceAll('œ','oe').normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'').replace(/^maquereaux$/,'maquereau')
      .replace(/^(?!sans$|mais$|ananas$|bifidus$)([a-z]{3,})s$/,'$1');
    if(['trace','may','peut','peuvent','susceptible','atelier','allergene','fabrique','contamination','presence','contient','nutritionnelle'].includes(key))break;
    if(['sans','non','aucun','aucune','ni','pas','excepte','exempt','without','free'].includes(key))return [];
    if(key.length>=3&&!['des','les','une','sur','par','aux','ingredient','composition'].includes(key))tokens.push([key,text]);
  }
  return tokens;
}

function features(tokens) {
  const unique=new Set();
  for(let i=0;i<tokens.length;i++){
    const key=tokens[i][0];
    unique.add(key);
    if(i)unique.add(tokens[i-1][0]+' '+key);
  }
  return [...unique];
}

function train(){
  const groups=classes.map(c=>c.examples.map(s=>features(words(s))));
  const docs=groups.flat();
  const counts=new Map();
  for(const doc of docs)for(const term of doc)counts.set(term,(counts.get(term)||0)+1);
  const vocabulary=[...counts].map(([key,df])=>[key,Number((1+Math.log((1+docs.length)/(1+df))).toFixed(5))]);
  const indexes=new Map(vocabulary.map(([key],i)=>[key,i]));
  const profiles=groups.map((group,i)=>{
    const center=new Map();
    for(const doc of group){
      const ids=doc.map(k=>indexes.get(k));
      const length=Math.hypot(...ids.map(id=>vocabulary[id][1]));
      for(const id of ids)center.set(id,(center.get(id)||0)+vocabulary[id][1]/length);
    }
    const norm=Math.hypot(...center.values());
    const {examples,...meta}=classes[i];
    return {...meta,weights:[...center].map(([id,w])=>[id,Number((w/norm).toFixed(5))])};
  });
  return {vocabulary,profiles};
}

function createReader({vocabulary,profiles}){
  const indexes=new Map(vocabulary.map(([key],i)=>[key,i]));
  function suggest(source){
    const tokens=words(source);
    if(tokens.length<3)return null;
    const terms=features(tokens);
    const matched=new Set(terms.map(k=>indexes.get(k)).filter(id=>id!==undefined));
    if(matched.size<3||matched.size/terms.length<0.24)return null;
    const norm=Math.hypot(...[...matched].map(id=>vocabulary[id][1]));
    let winner,first=0,second=0;
    for(const profile of profiles){
      let sum=0;
      for(const [id,w] of profile.weights)if(matched.has(id))sum+=vocabulary[id][1]*w;
      const score=sum/norm;
      if(score>first){second=first;first=score;winner=profile}
      else if(score>second)second=score;
    }
    if(!winner?.label||first<0.36||first-second<0.055)return null;
    // Deux ingrédients séparés, comme « huile de colza, olives », ne suffisent pas.
    const sequence=' '+tokens.map(([key])=>key).join(' ')+' ';
    if(winner.phrases&&!winner.phrases.some(p=>sequence.includes(' '+p+' ')))return null;
    const proof=new Map();
    for(const group of winner.require){
      const choices=group.split(' ');
      const item=tokens.find(([key])=>choices.includes(key)&&!proof.has(key));
      if(!item)return null;
      proof.set(...item);
    }
    return {family:winner.family,label:winner.label,evidence:[...proof.values()],explanation:winner.explanation};
  }
  return {suggest};
}

function render(){
  const model=train();
  return [
    '// Généré par node tools/train_recipe.cjs. Modèle TF-IDF à centroïdes, lecture locale.',
    '(() => {',"'use strict';",words.toString(),features.toString(),createReader.toString(),
    'const reader=createReader({vocabulary:'+JSON.stringify(model.vocabulary)+',profiles:[',
    ...model.profiles.map(p=>JSON.stringify(p)+','),
    ']});',
    "if(typeof module!=='undefined')module.exports=reader;",
    'else globalThis.RecipeAI=reader;',
    '})();',''
  ].join('\n').replaceAll('\r\n','\n');
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'..','recipe-ai.js'),render());
module.exports={render};
