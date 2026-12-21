// Traduction prudente des fiches françaises en faits. Aucun rang, code-barres
// ou nom de marque dans ces règles. Le moteur vérifie les faits séparément.
(() => {
  'use strict';
  const text = value => typeof value === 'string' ? value : '';
  function normalize(value) {
    return text(value).toLowerCase().replaceAll('œ','oe').replace(/\bu\.h\.t\b\.?/g,'uht').normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'').replace(/(\d),(\d)/g,'$1.$2')
      .replace(/[^a-z0-9%.]+/g,' ').replace(/\.(?!\d)/g,' ')
      .replace(/\s+%/g,'%').replace(/\s+/g,' ').trim();
  }
  const ask = question => ({entrees:null, indices:[], question});
  const found = (entrees,...indices) => ({entrees,indices});
  const conflict = () => ask('Le nom et la composition ne permettent pas de retenir une recette unique. Que dit l’emballage ?');
  const simple = s => s.replace(/^100% | 100%$/g,'').trim();

  // Référentiel V0.1, §1–4. Une image ne renseigne ni l’élevage ni les
  // traitements. Les valeurs des choix reprennent les identifiants de contrôle.
  function animal(name) {
    const choice=(valeur,libelle,entrees)=>({valeur,libelle,entrees});
    const profiles=(question,...choix)=>({...ask(question),choix});
    if(name==='viande'){
      const cote={produit:'cote-de-boeuf',etat:'brut',elevage:'qualite-documentee'};
      return profiles('Pour cette viande brute sans préparation, quel élevage peux-tu confirmer ? Pour la côte, vérifie aussi la ration sur la durée.',
        choice('boeuf-herbe','Côte de bœuf · élevage de qualité documenté, ration à l’herbe',{...cote,ration:'herbe'}),
        choice('boeuf-mixte','Côte de bœuf · élevage de qualité documenté, herbe et céréales',{...cote,ration:'herbe-et-cereales'}),
        choice('boeuf-intensif','Bœuf · élevage intensif',{produit:'boeuf',etat:'brut',elevage:'intensif'}),
        choice('poulet-industriel','Poulet · élevage industriel',{produit:'poulet',etat:'brut',elevage:'industriel'}));
    }
    if(name==='poisson'){
      const fish=(id,label,produit,origine)=>choice(id,label,{produit,origine,preparation:'nature'});
      return profiles('Pour ce poisson nature, frais ou surgelé sans ajout, quelle espèce et quelle origine peux-tu confirmer ?',
        fish('saumon-sauvage','Saumon sauvage','saumon','sauvage'),
        fish('saumon-qualite','Saumon · élevage de qualité documenté','saumon','elevage-qualite-documentee'),
        fish('saumon-industriel','Saumon · élevage industriel','saumon','elevage-industriel'),
        fish('sardine-sauvage','Sardine sauvage','sardine','sauvage'),
        fish('cabillaud-sauvage','Cabillaud sauvage','cabillaud','sauvage'),
        fish('thon-sauvage','Thon sauvage','thon','sauvage'));
    }
    if(name==='oeuf'){
      const egg=(id,label,elevage,extra)=>choice(id,label,{produit:'oeuf',forme:'coquille',espece:'poule',elevage,...extra});
      return profiles('Pour cet œuf de poule en coquille, quel mode d’élevage peux-tu vérifier ?',
        egg('oeuf-paturage','Pâturage et alimentation diversifiée','paturage',{alimentation:'diversifiee'}),
        egg('oeuf-fermier','Élevage fermier de qualité documentée','fermier-qualite-documentee'),
        egg('oeuf-bio','Bio','bio'),
        egg('oeuf-plein-air','Plein air','plein-air'),
        egg('oeuf-sol','Au sol en bâtiment','sol-en-batiment'),
        egg('oeuf-cage','En cage','cage'));
    }
    if(name==='fromage'){
      return profiles('Quelle mention figure sur le fromage ? La cuisson de la pâte ne suffit pas à connaître le traitement du lait.',
        choice('fromage-cru','Fromage nature · lait cru',{produit:'fromage-nature',traitementLait:'cru'}),
        choice('fromage-thermise','Fromage nature · lait thermisé',{produit:'fromage-nature',traitementLait:'thermise'}),
        choice('fromage-pasteurise','Fromage nature · lait pasteurisé',{produit:'fromage-nature',traitementLait:'pasteurise'}),
        choice('fromage-fondu','Fromage fondu industriel',{produit:'fromage-fondu',fabrication:'industrielle'}));
    }
  }

  // Pour les végétaux entiers, ni la maturité ni l’origine ne sont déduites.
  const fruits = new Set('orange pomme poire ananas citron fraise mandarine cerise mangue papaye kiwi framboise raisin avocat peche nectarine myrtille'.split(' '));
  const plants = new Map([
    ['brocoli',['Brassicacées','Boutons floraux et tiges']],
    ['chou fleur',['Brassicacées','Inflorescence immature compacte','chou-fleur']],
    ['concombre',['Cucurbitacées','Fruit']],
    ['courgette',['Cucurbitacées','Fruit']],
    ['courge butternut',['Cucurbitacées','Fruit','butternut']],
    ['courge poivree',['Cucurbitacées','Fruit','courge']],
    ['courge spaghetti',['Cucurbitacées','Fruit','courge']],
    ['poivron',['Solanacées','Fruit']],
    ['carotte',['Apiacées','Racine de réserve']]
  ]);
  function whole(name) {
    if (fruits.has(name)) return found({produit:name,forme:'entier'}, 'Fruit entier nature');
    if (name==='figue') return found({produit:'figue',forme:'fraiche'},'Figue fraîche entière');
    if (name==='banane') return ask('La banane est-elle mûre ?');
    if (name==='chou') return ask('De quel type de chou s’agit-il ?');
    if (plants.has(name)) {
      const [familleBotanique,partieConsommee,produit=name] = plants.get(name);
      return found({produit,familleBotanique,partieConsommee,preparation:'nature'},partieConsommee,familleBotanique);
    }
    return ask('Cet aliment entier n’a pas encore de repère applicable.');
  }

  // Les deux champs doivent concerner la même matière grasse. Aucun mot
  // résiduel n’est accepté (mélange, aromatisation, procédé incertain…).
  const oils = new Map(['olive','avocat','coco','palme','macadamia','tournesol','colza','noix','lin','sésame',
    'arachide','soja','maïs','pépins de raisin','coton'].map(s=>[normalize(s),s]));
  const fruitOils = new Set(['olive','avocat','coco','palme','macadamia']);
  function oil(s) {
    const source = s.match(/\b(?:pepins de raisin|olive|avocat|coco|palme|macadamia|tournesol|colza|noix|lin|sesame|arachide|soja|mais|coton)\b/g);
    if (source?.length!==1 || !/\bhuile\b/.test(s)) return null;
    const terms = s.replace(source[0],' ').replace(/\b(?:huile|d|de|biologique|bio|100%|pure)\b/g,' ')
      .replace(/\s+/g,' ').trim();
    const qualities = new Map([
      ['',''],['vierge','vierge'],['extra vierge','vierge extra'],['vierge extra','vierge extra'],
      ['raffinee','raffinée'],['raffinee industriellement','raffinée industriellement'],
      ['non raffinee','non raffinée'],['rouge non raffinee','rouge non raffinée']
    ]);
    if (!qualities.has(terms)) return null;
    return {source: oils.get(source[0]),quality:qualities.get(terms)};
  }
  // Mélanges vendus seuls. Les proportions sont traitées en millièmes de
  // pourcentage pour que 50 % ne puisse jamais franchir le seuil par arrondi.
  function bottledBlend(name,recipe,labels,tags){
    const named=/^(?:melange (?:de |d )?(?:\d+ )?)?huiles?\b/.test(name);
    if(!named&&!tags.includes('en:vegetable-oils'))return;
    if(/\b(?:vinaigrette|sauce|margarine|mayonnaise|poisson|tartiner|boisson)\b/.test(name))return;
    if(!/^(?:melange d )?(?:\d+(?:\.\d+)?% )?huiles?\b/.test(recipe))return;
    const list=recipe.replace(/^melange d /,'').replace(/ produits issus de l agriculture biologique$/,'')
      .replace(/ oleisol(?: quot)? huile de tournesol a haute teneur en acide oleique /g,' huile de tournesol oleique ')
      .replace(/ (?:et|puis) huile /g,' huile ');
    const components=[];
    const token=/^(huile )?(?:de |d )?(pepins de raisin|tournesol|colza|soja|mais|olive|lin|sesame|arachide|noix|coton|coco|avocat|palme|macadamia)(?: (non raffinee|raffinee industriellement|raffinee|vierge extra|vierge|desodorisee|oleique))?(?= |$)/;
    const grouped=/^huiles (?:vegetales )?/;
    let rest=list.replace(grouped,'');
    // Un taux avant la première huile établit le format de la liste.
    const prefix=/^\d+(?:\.\d+)?% /.test(rest);
    while(rest){
      const amount=/^(\d+(?:\.\d{1,3})?)%(?: |$)/;
      const before=prefix&&amount.exec(rest);
      const item=before?rest.slice(before[0].length):rest;
      const m=token.exec(item);
      if(!m||(!m[1]&&!grouped.test(list)))break;
      rest=item.slice(m[0].length).trimStart();
      const after=!prefix&&amount.exec(rest);
      if(after)rest=rest.slice(after[0].length);
      if(grouped.test(list))rest=rest.replace(/^et (?=[a-z])/,'');
      const percent=before?.[1]||after?.[1];
      components.push({source:oils.get(m[2]),quality:m[3]||'',units:percent?Math.round(Number(percent)*1000):null});
    }
    if(new Set(components.map(c=>c.source)).size<2)return;
    const allKnown=components.every(c=>c.units!==null);
    const total=components.reduce((s,c)=>s+(c.units||0),0);
    if(components.some(c=>c.units===0)||total>100000||(allKnown&&total!==100000)||(!allKnown&&total===100000))
      return ask('Les proportions des huiles ne concordent pas. Vérifie les pourcentages sur la bouteille.');
    const seeds=components.filter(c=>!fruitOils.has(c.source));
    const onlySeeds=seeds.length===components.length;
    const seedUnits=seeds.reduce((sum,c)=>sum+(c.units||0),0);
    const blend={components,seedPercent:allKnown?seedUnits/1000:null};
    const pending=question=>({...ask(question),blend,etat:'methode-a-preciser'});
    const declared=name.match(/\b(?:pepins de raisin|olive|avocat|coco|palme|macadamia|tournesol|colza|noix|lin|sesame|arachide|soja|mais|coton)\b/g)||[];
    const count=/\b(\d+) huiles\b/.exec(name);
    if((count&&Number(count[1])!==components.length)||declared.some(key=>!components.some(c=>c.source===oils.get(key)))||
      (declared.length===1&&!/\b(?:melange|huiles|et)\b/.test(name))||/\b(?:dolive|pure|100%|sans|aromatisee|hydrogenee)\b/.test(name))
      return {...ask('Le nom et la liste des huiles ne concordent pas. Vérifie la bouteille.'),blend};
    if(rest&&!/^(?:pro)?vitamines? [ade](?:3)?(?: (?:et )?(?:(?:pro)?vitamines? )?[ade]3?)*$/.test(rest))
      return pending('La liste contient un ajout ou une mention à vérifier. Le barème couvre les huiles seules ou avec des vitamines.');
    if(/\b(?:hydrogenee|aromatisee|raffinees?|vierges?)\b/.test(name+' '+labels))
      return pending('Vérifie le procédé de chaque huile séparément.');
    if(seeds.some(c=>c.quality==='vierge extra'))return pending('Vérifie la qualité de chaque huile de graines.');
    if(!seeds.length)return pending('Ce mélange ne contient pas d’huile de graines identifiée.');
    if(!onlySeeds&&seedUnits<=50000){
      if(!allKnown)return {...ask('Quelles proportions d’huiles de graines indique la bouteille ?'),blend};
      return pending('Les huiles de graines ne dépassent pas 50 % du mélange. Cette recette reste à classer.');
    }
    const industrial={produit:'melange-huiles',base:'majorite-graines',raffinageGraines:'au-moins-une-industrielle'};
    const natural={produit:'melange-huiles',base:'graines-seules',raffinageGraines:'aucun'};
    const virgin=c=>['vierge','non raffinee'].includes(c.quality);
    const indices=[onlySeeds?'Uniquement des huiles de graines':'Plus de 50 % d’huiles de graines'];
    if(rest)indices.push('Vitamines déclarées, sans autre ajout');
    if(!named)indices.push('Huiles végétales selon la catégorie Open Food Facts');
    const result={blend,indices,categoryEvidence:!named};
    if(seeds.some(c=>c.quality==='raffinee industriellement'))return {...result,entrees:industrial};
    if(seeds.every(virgin))return onlySeeds?{...result,entrees:natural}:pending('Mélange de graines non raffinées et d’huile de fruit à classer séparément.');
    const choix=[{valeur:'melange-industriel',libelle:'Au moins une huile de graines raffinée industriellement',entrees:industrial}];
    if(onlySeeds&&!seeds.some(c=>['raffinee','desodorisee'].includes(c.quality)))
      choix.push({valeur:'melange-non-raffine',libelle:'Toutes les huiles de graines sont non raffinées',entrees:natural});
    return {...ask('Quel procédé est confirmé pour les huiles de graines ?'),...result,choix};
  }

  function oilFacts(name,ingredients,labels) {
    const tidy=s=>simple(s
      .replace(/\bnoix de coco\b/g,'coco')
      .replace(/^huiles? (?:d )?olives?\b/,'huile d olive').replace(/\bvierges extra\b/,'vierge extra')
      .replace(/ conforme aux standards du commerce equitable 100% du total des ingredients d origine agricole$/,'')
      .replace(/ variete d olives (?:koroneiki|arbequina|picual|picholine)$/,'')
      .replace(/ (?:ingredient )?issue? de l agriculture biologique\b/,'')
      .replace(/ (?:origine |d )?(?:espagne|italie|france|ue|grece|tunisie|portugal)$/,'')
      .replace(/ (?:extraite a froid|premiere pression a froid|de categorie superieure(?: obtenue directement des olives et uniquement par des procedes mecaniques)?)$/,''));
    // La qualité et la matière première restent obligatoires pour une huile vierge extra.
    if(/^huile (?:vierge extra|extra vierge)(?: biologique| bio)?$/.test(name)&&
       /^huile d olive (?:vierge extra|extra vierge)(?: bio| biologique)?$/.test(tidy(ingredients)))
      name='huile d olive vierge extra';
    const n=oil(tidy(name).replace(/ (?:bouteille|classico|intense|douce|fruitee?|delicato|vivace|non filtree|(?:sans|zero) residus? de pesticides?)$/,'')), i=oil(tidy(ingredients));
    if (!n || !i || n.source!==i.source || (n.quality && i.quality && n.quality!==i.quality)) return conflict();
    const matierePremiere=n.source, quality=n.quality || i.quality;
    const refined=quality.startsWith('raffinée');
    if (/\b(?:hydrogenee|melange|aromatisee|non vierge)\b/.test(labels)
      || (refined && /\b(?:vierge|non raffinee)\b/.test(labels))
      || (!refined && /\braffinee\b/.test(labels.replace(/\bnon raffinee\b/g,'')))) return conflict();
    if (!quality){
      const question='Quelle mention de raffinage ou de qualité figure sur cette huile ?';
      if(/\b(?:raffinee|vierge|non raffinee)\b/.test(labels))return ask(question);
      if(matierePremiere==='olive')return {...ask(question),choix:[
        {valeur:'extra',libelle:'Vierge extra',entrees:{produit:'huile',matierePremiere,raffinage:'aucun',qualite:'vierge extra'}},
        {valeur:'raffinee',libelle:'Raffinée',entrees:{produit:'huile',matierePremiere,raffinage:'raffiné'}}
      ]};
      if(!fruitOils.has(matierePremiere))return {...ask(question),choix:[
        {valeur:'non-raffinee',libelle:'Non raffinée',entrees:{produit:'huile',matierePremiere,raffinage:'aucun'}},
        {valeur:'raffinage-industriel',libelle:'Raffinage industriel documenté',entrees:{produit:'huile',matierePremiere,raffinage:'industriel'}}
      ]};
      return ask(question);
    }
    if (refined && !fruitOils.has(matierePremiere) && quality!=='raffinée industriellement')
      return ask('Le fabricant confirme-t-il un raffinage industriel de cette huile de graines ?');
    const entrees={produit:'huile',matierePremiere,raffinage:refined?(fruitOils.has(matierePremiere)?'raffiné':'industriel'):'aucun'};
    if (!refined && fruitOils.has(matierePremiere)) entrees.qualite=quality;
    return found(entrees,(/^[ao]/.test(matierePremiere)?'Huile d’':'Huile de ')+matierePremiere,quality);
  }

  const cheeseName=/^(?:fromage nature|camembert|brie|comte|emmental|gruyere|reblochon|tomme|mozzarella|cheddar|roquefort|parmesan|morbier)\b/;
  function dairy(name,ingredients,labels) {
    name=name.replace(/^yaourts? (?:au lait de |de |au |)(chevre|brebis) nature$/,'yaourt nature $1');
    const animalMilk=type=>[...type.matchAll(/\b(vache|chevre|brebis)\b/g)].map(m=>m[1]);
    if(new Set(animalMilk(name+' '+ingredients)).size>1)return conflict();
    if(/^yaourts? nature (chevre|brebis)$/.test(name)){
      const species=name.split(' ').pop();
      if(!ingredients.includes('de '+species))return conflict();
      name='yaourt nature';
      ingredients=ingredients.replace('de '+species,'').replace(/^(?:99\.\d+% )?lait\b/,'lait')
        .replace(/\borigine france\b/,'').replace(/ferments lactiques lait$/,'ferments lactiques').replace(/\s+/g,' ').trim();
    }
    name=name.replace(/^yog(?:h)?ourts?\b/,'yaourt').replace(/^yaourts? (?:natures|au lait nature)\b/,'yaourt nature');
    if(cheeseName.test(name)){
      name=name.replace(/\b(?:aop|aoc|affine (?:pendant )?\d+ mois|\d+ mois(?: d affinage)?|rape|en tranches|portion|meule|doux)\b/g,' ').replace(/\s+/g,' ').trim();
      ingredients=ingredients.replace(/\b(?:ferments lactiques et d affinage|ferments lactiques et ferments d affinage|ferments d affinage|ferment lactique|ferments lactiques dont lait)\b/g,'ferments lactiques')
        .replace(/\b(?:enzyme coagulante|coagulant microbien|coagulant|presure animale)\b/g,'presure');
    }
    const yogurt=/^yaourts? nature\b/.test(name);
    const cheese=cheeseName.test(name);
    const treatment=/\b(?:cru|pasteurise|thermise|uht)\b/g;
    const types=new Set((name+' '+ingredients).match(treatment));
    if (types.size>1) return conflict();
    const [traitementLait]=types;
    if (traitementLait && (labels.match(treatment)||[]).some(t=>t!==traitementLait)) return conflict();
    if (/\b(?:sans|non) (?:pasteurisation|pasteurise|uht|lait cru)\b/.test(labels)
      || (traitementLait!=='uht' && /\bsterilise\b/.test(name+' '+ingredients))) return conflict();
    // « demi-écrémé » doit se lire avant « écrémé ».
    const fat=/\b(?:demi ecreme|ecreme|entier)\b/g;
    const fats=new Set((name+' '+ingredients).match(fat));
    if (fats.size>1 || (fats.size && (labels.match(fat)||[]).some(t=>!fats.has(t)))) return conflict();
    const [mg]=fats;
    const rest=s=>s.replace(treatment,' ').replace(fat,' ')
      .replace(/\b(?:bio|biologique|sterilise|de vache)\b/g,' ').replace(/\s+/g,' ').trim();
    const n=rest(name), i=rest(simple(ingredients)).replace(/^lait 100%$/,'lait').replace(/\bferment lactique\b/,'ferments lactiques');
    if (yogurt) {
      if (!/^yaourts? nature(?: au lait)?$/.test(n) || !/^lait (?:et )?ferments(?: lactiques)?$/.test(i)) return conflict();
    } else if (cheese) {
      if (!['','au lait','au lait de brebis','au lait de chevre'].includes(n.replace(cheeseName,'').trim())
        || !/^lait(?: (?:ferments(?: lactiques)?|presure|sel|cultures lactiques))*$/.test(i)) return conflict();
    } else if (n!=='lait' || i!=='lait') return conflict();
    if (!traitementLait) {
      const question='Quel traitement du lait est indiqué sur l’étiquette ?';
      if((labels.match(treatment)||[]).length||/\b(?:microfiltre|sterilise)\b/.test(labels))return ask(question);
      if(cheese)return {...ask(question),indices:['Fromage nature, recette simple'],choix:animal('fromage').choix.slice(0,3)};
      if(yogurt){
        const base={produit:'yaourt-nature',ingredients:['lait','ferments']};
        const choix=[{valeur:'pasteurise',libelle:'Lait pasteurisé',entrees:{...base,traitementLait:'pasteurise'}}];
        const fats=[['entier','entiere','entier'],['demi ecreme','demi-ecremee','demi-écrémé'],['ecreme','ecremee','écrémé']];
        for(const [key,matiereGrasse,label] of fats)if(!mg||mg===key)
          choix.push({valeur:'cru-'+matiereGrasse,libelle:'Lait cru '+label,entrees:{...base,traitementLait:'cru',matiereGrasse}});
        return {...ask(question),indices:['Lait et ferments'],choix};
      }
      if(mg==='entier')return {...ask(question),choix:['pasteurise','uht'].map(t=>({
        valeur:t,libelle:t==='uht'?'UHT':'Pasteurisé',entrees:{produit:'lait',traitementLait:t,matiereGrasse:'entier'}
      }))};
      return ask(question);
    }
    const indices=['Lait '+({uht:'UHT',cru:'cru',pasteurise:'pasteurisé',thermise:'thermisé'})[traitementLait]];
    if (mg) indices.push(({entier:'Entier',ecreme:'Écrémé','demi ecreme':'Demi-écrémé'})[mg]);
    if (cheese) return found({produit:'fromage-nature',traitementLait},...indices);
    if (yogurt) {
      const entrees={produit:'yaourt-nature',traitementLait,ingredients:['lait','ferments']};
      if (traitementLait==='cru') entrees.matiereGrasse=({entier:'entiere',ecreme:'ecremee','demi ecreme':'demi-ecremee'})[mg] || null;
      return found(entrees,...indices,'Lait et ferments');
    }
    if (!mg) return ask('Le lait est-il entier, demi-écrémé ou écrémé ?');
    if (traitementLait==='cru') return ask('Quelle alimentation du troupeau est documentée pour ce lait cru ?');
    return found({produit:'lait',traitementLait,matiereGrasse:mg.replace(' ','-')},...indices);
  }

  // La recette chiffrée permet de reconnaître le profil d'une pâte à
  // tartiner sans indexer un code ou une marque. Refuser les reformulations.
  const spread=/^sucre huile de palme noisettes? 13% lait ecreme en poudre 8\.7% cacao maigre(?: en poudre)? 7\.4% emulsifiants? (?:lecithines? (?:de )?soja|e ?322) vanilline(?: sans gluten)?$/;
  // Comparer la recette entière. Un fourrage à l’intérieur d’un biscuit
  // ne suffit jamais à reconnaître le produit fini.
  const spreadVariant=/^sucre huile de palme noisettes? 13% cacao maigre(?: en poudre)? 7\.4% lait ecreme en poudre 6\.6% lactoserum en poudre emulsifiants? (?:lecithines? (?:de )?soja|e ?322) vanilline(?: sans gluten)?$/;
  const wafer=/^chocolat au lait 31\.5% sucre huile de palme farine de ble noisettes? 10\.8% lait ecreme en poudre 8\.5% lait en poudre 5\.5% chocolat noir 1\.5% cacao maigre (?:emulsifiants? )?(?:lecithines?|e ?322) carbonate acide de sodium sel vanilline$/;
  // Mentions explicites de la liste d'ingrédients. Le moteur reste seul
  // responsable de l'effet d'un plafond ou d'un procédé sur la recette.
  function modifiers(fiche){
    if(!fiche?.external||!text(fiche.ingredients)||fiche.ingredients.length>=5000)return {};
    const flags={};
    const raw=fiche.ingredients.split(/\b(?:peut (?:aussi |[ée]galement )?contenir\b|traces? (?:[ée]ventuelles? )?(?:de\b|d['’]|of\b)|traces?\s*:|may (?:also )?contain\b)/i)[0];
    for(const part of raw.split(/[,;•\n.]/)){
      const term=normalize(part);
      if(/\b(?:sans|non|aucune?|ni|pas|no|not|without|free)\b/.test(term))continue;
      if(/\bfriture industrielle\b/.test(term))flags.fritureIndustrielle=true;
      if(/\breconstitution industrielle\b/.test(term))flags.reconstitutionIndustrielle=true;
      if(/\bsirop de glucose fructose\b/.test(term))flags.siropGlucoseFructose=true;
      if(/\baromes? artificiels?\b/.test(term))flags.aromeArtificiel=true;
      if(/\bcolorants? artificiels?\b/.test(term))flags.colorantArtificiel=true;
      if(/\bedulcorants? artificiels?\b/.test(term))flags.edulcorantArtificiel=true;
      if(/\b(?:conservateurs?|propionate de calcium|e ?282)\b/.test(term))flags.conservateur=true;
      if(/\b(?:emulsifiants?|lecithines?|e ?322|e ?471)\b/.test(term))flags.emulsifiants=true;
    }
    return flags;
  }
  function breakfast(name,recipe,labels,tags){
    const oats=/^(?:(?:petits|gros|fins) )?flocons d avoine(?: nature| complets?| complete| bio| biologiques?| sans gluten| fins| 100%)*$/.test(simple(name));
    const corn=/^(?:corn ?flakes|petales de mais)(?: sucres?| nature| original| bio| dores au four| enrichis en vitamines et fer)*$/.test(name);
    const cocoa=/^(?:cereales|boules|petales|billes)(?: du petit dejeuner| pour le petit dejeuner)?(?: chocolatees?| au (?:chocolat|cacao)| sucrees?| industrielles?)*$/.test(name);
    const indirect=!cocoa&&tags.some(t=>t==='en:chocolate-cereals'||t==='en:chocolate-breakfast-cereals')&&!/\b(?:barres?|biscuits?|muesli|granola|fourre[es]*|sans|nature|avoine|maison)\b/.test(name);
    if(!oats&&!corn&&!cocoa&&!indirect)return;
    const list=recipe.replace(/ (?:ingredients? )?issu(?:e|es|s)? de l agriculture biologique$/,'')
      .replace(/\b\d+(?:\.\d+)?%/g,' ').replace(/\s+/g,' ').trim();
    if(oats){
      if(/\b(?!100%)\d+(?:\.\d+)?%/.test(recipe)||!/^(?:flocons d |flocons de )?avoine(?: complete)?(?: bio| biologique)?$/.test(list)||/\b(?:sucre ajoute|aromatise|chocolat)\b/.test(labels))return conflict();
      return found({produit:'cereales-petit-dejeuner',forme:'flocons-avoine',ajouts:false},'Avoine seule, sans ajout déclaré');
    }
    const claims=name+' '+labels;
    if(!/\bsucre\b/.test(list)||/\b(?:sans sucres?|sans ajout de sucres?|no added sugar|sugar free)\b/.test(claims)
      ||/\b(?:sans gluten|gluten free)\b/.test(claims)&&/\b(?:ble|orge)\b/.test(list))return conflict();
    const base=list.replace(/\b(?:sucre(?: de canne)?|sel|extrait de malt d orge|fer|niacine|riboflavine|thiamine|acide folique|vitamines? (?:b\d+|d)|b\d+|d(?! orge\b| avoine\b))\b/g,' ').replace(/\s+/g,' ').trim();
    if(corn){
      if(!/^(?:petales de |semoule de |farine de )?mais$/.test(base))return conflict();
      return found({produit:'cereales-petit-dejeuner',forme:'petales-de-mais',sucreAjoute:true},'Pétales de maïs','Sucre dans les ingrédients');
    }
    if(!/^(?:(?:farine|semoule|flocons) de )?(?:ble|riz|mais|avoine)\b/.test(list)
      ||!/\b(?:chocolat|cacao)\b/.test(list)||/\b(?:artisanal[es]*|non industriel[les]*|maison)\b/.test(claims))return conflict();
    const rest=base.replace(/\b(?:(?:farine|semoule|flocons) (?:de |d )|(?:ble|orge|riz|mais|avoine)(?: complet| malte[es]*)?|(?:chocolat|cacao)(?: maigre)?(?: en poudre)?|sirop de glucose|huile de (?:tournesol|colza)|carbonate de calcium|aromes? naturels?)\b/g,' ').replace(/\s+/g,' ').trim();
    const lecithin=/^(?:emulsifiants? )?(?:lecithines?(?: de (?:soja|tournesol))?|e ?322)$/.test(rest);
    if(rest&&!lecithin)return {...ask('Un autre ingrédient ou émulsifiant demande une vérification.'),etat:'methode-a-preciser'};
    const entrees={produit:'cereales-petit-dejeuner',forme:'chocolatees',fabrication:'industrielle',sucreAjoute:true,emulsifiant:lecithin?'lecithines':false};
    const indices=['Base céréalière avec cacao ou chocolat','Sucre ajouté'];
    if(lecithin)indices.push('Lécithines comme seul émulsifiant');
    if(indirect)indices.push('Céréales chocolatées selon la catégorie Open Food Facts');
    if(/\bindustrielles?\b/.test(name))return {...found(entrees,...indices),categoryEvidence:indirect};
    return {...ask('Ces céréales chocolatées sont-elles de fabrication industrielle ?'),indices,
      choix:[{valeur:'industrielle',libelle:'Confirmer la fabrication industrielle',entrees}]};
  }

  function industrial(name,ingredients,labels){
    name=name.replace(/^pain 100% mie\b/,'100% mie');
    const recipe=ingredients;
    const claims=name+' '+labels+' '+recipe;
    const bread=/^(?:pains? (?:de )?mie|100% mie)\b/.test(name);
    const chips=/^chips(?: de pommes? de terre)?(?: nature| classiques?| salees?| au sel(?: de mer)?| industrielles?| reconstituees?| en tranches)*$/.test(name);
    const candy=/^bonbons?(?: gelifies?| acidules?| aux fruits| industriels?)*$/.test(name);
    const bar=/^barres? chocolatees?(?: industrielles?)?$/.test(name);
    const white=/^(?:tablette de )?chocolat blanc(?: industriel)?$/.test(name);
    const yogurt=/^yaourts? (?:aux fruits|aux fraises|a la fraise|a la peche|a l abricot)(?: sucres?| industriels?)*$/.test(name);
    const fish=/^(?:poissons? panes?|filets? de poisson panes?)(?: industriels?)?$/.test(name);
    const surimi=/^(?:batonnets? de )?surimi(?: industriel)?$/.test(name);
    const isWafer=wafer.test(recipe);
    const variant=spreadVariant.test(recipe);
    if(/\bbiscuits?\b/.test(name)&&/\bpate a tartiner\b/.test(recipe))
      return {...ask('Le fourrage est une partie du biscuit. Le barème du biscuit complet reste à préciser.'),etat:'methode-a-preciser'};
    const originalSpread=spread.test(recipe);
    if(!bread&&!chips&&!candy&&!bar&&!white&&!yogurt&&!fish&&!surimi&&!isWafer&&!variant&&!originalSpread)return;
    const unresolved=question=>({...ask(question),etat:'methode-a-preciser'});
    if(/\b(?:sans sucres?|sans ajout de sucres?|no added sugar|sugar free)\b/.test(claims)&&/\b(?:sucre|sirop de glucose)\b/.test(recipe)
      || /\b(?:sans gluten|gluten free|no gluten)\b/.test(claims)&&/\b(?:ble|froment)\b/.test(recipe)
      || /\b(?:sans huile de palme|sans palme|palm oil free|no palm oil)\b/.test(claims)&&/\bhuile de palme\b/.test(recipe)
      || /\b(?:sans lait|vegan|vegetalien)\b/.test(claims)&&/\blait\b/.test(recipe))return conflict();
    if(/\b(?:hydrogene[es]*|hydrogenation)\b/.test(recipe))return unresolved('Une matière grasse hydrogénée est mentionnée. Son effet sur la recette entière reste à préciser.');
    if(isWafer||variant||originalSpread){
      if(bread||chips||candy||bar||white||yogurt||fish||surimi)return conflict();
      if(/\b(?:biscuits?|gateaux?|glaces?|cereales?|crepes?|croissants?|pains?|sans|boissons?|yaourt|tablette|vegan)\b/.test(name))return conflict();
      if(isWafer){
        if(/\b(?:pate a tartiner|chocolat blanc|confiture)\b/.test(name))return conflict();
        return found({produit:'gaufrette-fourree-enrobee',chocolatLaitPourcent:31.5,noisettesPourcent:10.8,
          sucreAjoute:true,huileDePalme:true,farineDeBle:true,laitEnPoudre:true,emulsifiants:true},
          'Chocolat au lait 31,5 % et noisettes 10,8 %','Farine de blé, lait en poudre, lécithines et huile de palme');
      }
      if(/\b(?:gaufrettes?|barres?|chocolat noir|lait|fromage|huile|the|pomme|orange|jus)\b/.test(name))return conflict();
      if(originalSpread)return found({produit:'pâte à tartiner',sucreAjoute:true,huileDePalme:true,noisettesPourcent:13,
        laitEcremeEnPoudrePourcent:8.7,cacaoMaigrePourcent:7.4,emulsifiants:true,vanilline:true},
        'Noisettes 13 %, lait en poudre 8,7 %, cacao maigre 7,4 %','Sucre, huile de palme, lécithines et vanilline');
      return found({produit:'pâte à tartiner',sucreAjoute:true,huileDePalme:true,noisettesPourcent:13,
        laitEcremeEnPoudrePourcent:6.6,lactoserum:true,cacaoMaigrePourcent:7.4,emulsifiants:true,vanilline:true},
        'Noisettes 13 %, cacao maigre 7,4 %','Lait écrémé en poudre 6,6 % avec lactosérum','Sucre, huile de palme et lécithines');
    }
    const artisan=/\b(?:artisanal(?:e|es|s)?|fait maison|non industriel(?:le)?|sans fabrication industrielle|sans transformation industrielle|pas industriel(?:le)?)\b/.test(claims);
    const factory=/\bindustriel(?:s|le|les)?\b/.test(name);
    function confirm(entrees,indices,automatic=false){
      if(artisan)return ask('Ce repère concerne la fabrication industrielle. Quelle fabrication indique l’emballage ?');
      if(factory||automatic)return found(entrees,...indices);
      return {...ask('Ce repère concerne les produits industriels. Peux-tu confirmer la fabrication de ce produit ?'),
        indices,choix:[{valeur:'industrielle',libelle:'Confirmer la fabrication industrielle',entrees}]};
    }
    if(bread){
      // Seules des céréales ou graines déclarées dans la recette comptent.
      const grains=recipe.replace(/ ingredients? issus? de l agriculture biologique(?: ingredients? issus? du commerce equitable francais)?$/,'');
      const list=retailRecipe(grains)
        .replace(/^farines \d+(?:\.\d+)?% (?=farine (?:complete )?de ble )/,'')
        .replace(/\bfarines de ble \d+(?:\.\d+)?% et de seigle\b/g,'farine de ble farine de seigle')
        .replace(/\b\d+(?:\.\d+)?%/g,' ').replace(/\s+/g,' ').trim();
      if(/\b(?:graines? de (?:lin|tournesol|millet|sesame|courge|pavot|chia)|(?:farine|flocons|semoule) (?:de |d )(?:seigle|avoine|mais|orge|epeautre|riz|millet))\b/.test(list)){
        const plainName=/^(?:pains? (?:de )?mie|100% mie)(?: industriel[s]?| au ble(?: complet)?| bio| complet| grandes? tranches| petites? tranches| au| aux| a la farine complete| multi ?cereales| graines| et| \d+| cereales| sandwich| seigle| avoine| mais)*$/;
        const rest=list.replace(/\b(?:farines? (?:complete )?(?:de |d )(?:ble|seigle|orge|avoine|mais|epeautre|riz|millet)(?: complet| maltee(?: torrefiee)?)?|(?:son|gluten|flocons|germe) de ble|flocons (?:de seigle|d avoine)|graines? de (?:lin(?: brun| jaune)?|tournesol|millet|sesame|courge|pavot|chia)(?: decortiquees)?|huile de (?:tournesol|colza|soja)|eau|sucre(?: de canne(?: roux)?)?|levures?(?: desactivee)?|levain(?: de ble)?|et de seigle|sel|vinaigre(?: de cidre)?|arome(?: naturel)?(?: contient alcool)?|extrait d acerola|agent de traitement de la farine acide ascorbique)\b/g,'').trim();
        if(rest||!plainName.test(name)||!/^farine (?:complete )?de ble\b/.test(list)
          ||!/\b(?:levure|levain)\b/.test(list)||!/\bsucre\b/.test(list)||!/\bhuile\b/.test(list)
          ||/\b(?:sans huile|sans graines|fourre|garni)\b/.test(claims))
          return unresolved('Vérifie les céréales, les graines, le sucre, les huiles et les autres ajouts de ce pain de mie.');
        return confirm({produit:'pain-de-mie',fabrication:'industrielle',farine:'blé avec autres céréales ou graines',sucreAjoute:true,huile:'graines'},
          ['Base de blé avec plusieurs céréales ou des graines','Sucre et huile de graines','Levure ou levain']);
      }
      if(/\b(?:multi ?cereales|cereales|graines?|seigle|avoine|orge|millet|epeautre)\b/.test(name))
        return ask('Quelles autres céréales ou graines sont déclarées dans la liste des ingrédients ?');
      if(/\bfarine (?:complete de ble|de ble complet)\b/.test(recipe)){
        const plainName=/^pains? (?:de )?mie(?: (?:industriels?|complets?|au ble complet|a la farine complete(?: de ble)?|bio|biologique|grandes? tranches))*$/;
        const list=recipe.replace(/ (?:ingredient issu de l agriculture )?biologique$/,'')
          .replace(/ \d+(?:\.\d+)?%/g,'');
        const flour=/^farine (?:complete de ble|de ble(?: complet)?)\b/;
        const rest=list.replace(/\b(?:farine (?:complete de ble|de ble(?: complet)?)|eau|sucre(?: de canne)?|huile de (?:colza|tournesol|soja)|(?:gluten|son) de ble|arome naturel de vanille(?: contient alcool)?|sel|levure|levain(?: de ble)?|vinaigre)\b/g,'').trim();
        if(!plainName.test(name)||!flour.test(list)||rest||!/\bsucre\b/.test(list)||list.match(/\bhuile\b/g)?.length!==1
          ||!/\b(?:levure|levain)\b/.test(list)||/\b(?:multicereales|seigle|avoine|sans huile)\b/.test(labels))
          return unresolved('Vérifie les farines, le sucre, l’huile de graines et les autres ajouts de ce pain de mie complet.');
        return confirm({produit:'pain-de-mie',fabrication:'industrielle',farine:'blé complet',sucreAjoute:true,huile:'graines'},
          ['Farine complète de blé dans la recette','Sucre et huile de graines','Levure ou levain']);
      }
      if(!/^farine de (?:ble|froment)\b/.test(recipe)||!/\bsucre\b/.test(recipe)||!/\bhuile de (?:colza|tournesol|soja)\b/.test(recipe)
        ||!/\b(?:levure|levain)\b/.test(recipe)||/\b(?:fourre|sandwich|garni|chocolat|brioche|pepites|conservateur|emulsifiant)\b/.test(name+' '+recipe))
        return unresolved('Seul le pain de mie industriel à la farine de blé, au sucre et à l’huile de graines a un repère pour cette recette.');
      // Même profil quelle que soit la marque. Des graines, une deuxième
      // céréale ou une garniture changent la recette et demandent un arbitrage.
      if(/\b(?:seigle|orge|avoine|graines|fourr[es]*|garnis?|cereales|complet[es]*|miel|noix|beurre|olives?)\b/.test(name+' '+recipe))
        return unresolved('Cette variante de pain de mie contient une autre base ou une garniture à examiner.');
      // Une confirmation de fabrication ne valide pas les ingrédients inconnus.
      const remainder=list.replace(/\b(?:farine de (?:ble|froment|feves?)|eau|sucre(?: de canne(?: roux)?)?|huile de (?:colza|tournesol|soja)|levure|levain(?: de ble)?|sel|vinaigre|gluten de ble|correcteur d acidite(?: acetates de sodium)?|arome(?: naturel)?(?: (?:contient )?alcool)?|extrait d acerola)\b/g,'').trim();
      if(remainder)return unresolved('Certains ingrédients sortent de la recette de pain de mie de référence.');
      const profile=/^farine de ble (?:\d+(?:\.\d+)?% )?eau (?:sucre huile de (?:colza|tournesol|soja)|huile de (?:colza|tournesol|soja) sucre) sel (?:levure vinaigre|vinaigre levure) (?:gluten de ble farine de feves?|farine de feves? gluten de ble) arome contient alcool extrait d acerola$/.test(recipe);
      return confirm({produit:'pain-de-mie',fabrication:'industrielle',farine:'blé',sucreAjoute:true,huile:'graines'},
        ['Farine de blé en tête de liste','Sucre et huile de graines',profile?'Formulation complète du repère':'Levure ou levain'],profile);
    }
    if(chips){
      const rebuilt=/^(?:pommes? de terre deshydratees?|flocons? de pommes? de terre|puree de pommes? de terre deshydratee)\b/.test(recipe);
      const sliced=/^(?:tranches? de )?pommes? de terre(?: \d+(?:\.\d+)?%)? huile de (?:tournesol|colza|olive)(?: \d+(?:\.\d+)?%)?(?: sel(?: de mer)?(?: \d+(?:\.\d+)?%)?)?$/.test(recipe);
      if(!sliced&&!(rebuilt&&/\b(?:farine|amidon|fecule)\b/.test(recipe)&&/\bhuiles?\b/.test(recipe)))return ask('La base est-elle faite de pommes de terre en tranches ou de flocons avec de la farine ou de l’amidon ?');
      if(rebuilt&&/\btranches\b/.test(name)||sliced&&/\breconstituees\b/.test(name))return conflict();
      const entrees={produit:'pomme-de-terre',forme:'chips-industrielles',reconstitue:rebuilt};
      const indices=[rebuilt?'Base déshydratée avec farine ou amidon':'Pommes de terre, huile et éventuellement sel'];
      if(artisan)return conflict();
      if(factory&&(rebuilt||/\btranches\b/.test(claims)))return found(entrees,...indices);
      return {...ask('Quelle fabrication confirme ton paquet de chips ?'),indices,choix:[{valeur:rebuilt?'pate':'tranches',
        libelle:rebuilt?'Industrielles, pâte reconstituée':'Industrielles, tranches entières',entrees}]};
    }
    const sweet=/\b(?:sucre|sirop de glucose)\b/.test(recipe);
    if(candy&&sweet&&/\b(?:gelatine|pectine|gelifiant|amidon|acidifiant|aromes?)\b/.test(recipe))
      return confirm({produit:'bonbons',fabrication:'industrielle'},['Confiserie sucrée avec gélifiant, amidon, acidifiant ou arôme']);
    if(bar&&sweet&&/\b(?:chocolat|cacao)\b/.test(recipe))
      return confirm({produit:'barre chocolatée',fabrication:'industrielle'},['Barre de confiserie avec chocolat ou cacao et sucre']);
    if(white&&sweet&&/\bbeurre de cacao\b/.test(recipe)&&/\blait\b/.test(recipe)&&!/\b(?:fourr|pate de cacao|noisette)/.test(recipe))
      return confirm({produit:'chocolat',type:'blanc',fabrication:'industrielle'},['Chocolat blanc au beurre de cacao, lait et sucre']);
    if(yogurt&&sweet&&/^lait\b/.test(recipe)&&/\bferments\b/.test(recipe)&&/\b(?:fruits?|fraises?|peches?|abricots?)\b/.test(recipe)&&!/\b(?:aromes?|soja|coco|amande|avoine)\b/.test(recipe))
      return confirm({produit:'yaourt-aux-fruits',fabrication:'industrielle',sucreAjoute:true},['Lait, ferments, fruits et sucre ajouté']);
    if(fish&&/\b(?:poisson|colin|cabillaud|merlu)\b/.test(recipe)&&/\b(?:panure|chapelure)\b/.test(recipe))
      return confirm({produit:'poisson',preparation:'panure-industrielle'},['Poisson et panure déclarés']);
    if(surimi&&/\bpoisson\b/.test(recipe)&&/\b(?:amidon|fecule|sorbitol)\b/.test(recipe))
      return confirm({produit:'surimi',preparation:'industrielle'},['Préparation à base de poisson']);
    return ask('La composition ne confirme pas le type de produit. Peux-tu vérifier la liste complète ?');
  }
  function chocolate(name,ingredients) {
    const dark=name.match(/^(?:tablette (?:de )?)?chocolat noir (70|85|100)%(?: (?:de )?cacao)?$/);
    const milk=/^(?:tablette (?:de )?)?chocolat au lait(?: classique)?$/.test(name);
    if (!milk && !dark) return ask('Quel est le type de tablette et son pourcentage de cacao ?');
    // Le pourcentage de pâte de cacao seule n’est pas le pourcentage total.
    const extra=ingredients
      .replace(/\b(?:pate de cacao|beurre de cacao|cacao(?: maigre)? en poudre|sucre(?: de canne)?|extrait (?:naturel )?de vanille|vanille|emulsifiants? lecithines?(?: de)? (?:soja|tournesol))\b/g,' ')
      .replace(/\s+/g,' ').trim();
    if (!/\b(?:pate de cacao|cacao(?: maigre)? en poudre)\b/.test(ingredients)) return conflict();
    if (milk) {
      if (!/^(?:poudre de lait|lait(?: entier| ecreme)? en poudre)$/.test(extra) || !/\bsucre\b/.test(ingredients)) return conflict();
      return found({produit:'chocolat',type:'au lait',recette:'classique'},'Tablette au lait','Cacao, lait et sucre');
    }
    const cacaoPourcent=Number(dark[1]);
    if (extra || /\bsucre\b/.test(ingredients)===(cacaoPourcent===100)) return conflict();
    return found({produit:'chocolat',type:'noir',cacaoPourcent},'Chocolat noir',cacaoPourcent+' % de cacao');
  }

  // Recettes courtes, vérifiées en entier. Chaque extraction crée ses propres
  // entrées pour que les modificateurs d'une fiche ne contaminent pas la suivante.
  const plainFoods = [
    [/^amandes?$/, 'amande'], [/^noisettes?$/, 'noisette'], [/^pistaches?$/, 'pistache'],
    [/^chataignes?$/, 'chataigne'], [/^noix de macadamia$/, 'macadamia'],
    [/^noix de cajou$/, 'noix-de-cajou'], [/^noix de pecan$/, 'noix-de-pecan'],
    [/^noix du bresil$/, 'noix-du-bresil'], [/^noix de grenoble$/, 'noix-de-grenoble']
  ];
  const legumes = new Map([
    ['lentilles vertes','lentille-verte'],['pois chiches','pois-chiche'],
    ['haricots rouges','haricot-rouge'],['haricots blancs','haricot-blanc'],['haricots noirs','haricot-noir'],
    ['cacahuetes','arachide'],['arachides','arachide']
  ]);
  const roots = new Map([
    ['patates douces','patate-douce'],['patate douce','patate-douce'],['ignames','igname'],['igname','igname'],
    ['manioc','manioc'],['taro','taro'],['topinambours','topinambour'],['topinambour','topinambour']
  ]);
  const sweeteners = new Map([
    ['sirop d erable',{produit:'sirop',origine:'érable',pur:true}],
    ['sirop d agave',{produit:'sirop',origine:'agave'}],
    ['sirop de glucose fructose',{produit:'sirop',composition:'glucose-fructose'}],
    ['sucre de canne complet',{produit:'sucre',origine:'canne',forme:'complet'}],
    ['sucre de coco',{produit:'sucre',origine:'coco'}],
    ['sucre roux',{produit:'sucre',forme:'roux'}],
    ['sucre blanc raffine',{produit:'sucre',forme:'blanc raffiné'}]
  ]);
  const fabacee=(produit,preparation)=>({produit,familleBotanique:'Fabacées',partieConsommee:'Graines',preparation});
  function pantry(name,ingredients,labels){
    const plain=s=>simple(s).replace(/ (?:bio|biologique|biologiques)$/,'');
    const n=plain(name),i=plain(ingredients).replace(/ferments lactiques lait$/,'ferments lactiques');
    if (/^(?:skyr(?: nature| nature 0%| 0%)?|fromage blanc nature)$/.test(n)){
      if (/\b(?:vegan|vegetalien|sans lait|aromatise|sucre ajoute)\b/.test(labels)
        || !/^lait(?: de vache)?(?: entier| demi ecreme| ecreme)?(?: pasteurise)? (?:et )?ferments(?: lactiques)?(?: presure| enzyme coagulante d origine microbienne(?: selon approvisionnement)?)?$/.test(i)) return conflict();
      return found({produit:n.startsWith('skyr')?'skyr-nature':'fromage-blanc-nature'},'Recette nature au lait et aux ferments');
    }
    if (/^beurre(?: doux| demi sel| sale| de baratte| de creme pasteurisee| pasteurise| 82% mg| 82% de matiere grasse| extra fin| gastronomique)*$/.test(n)){
      const cream=i.replace(/\b(?:de lait de vache|de lait|de vache|origine france)\b/g,' ').replace(/\s+/g,' ').trim();
      if (/\b(?:vegan|vegetalien|sans lait|crue?|non pasteurisee?|sans pasteurisation)\b/.test(labels)
        || !/^creme(?: pasteurisee)?(?: (?:ferments?(?: lactiques?)?|sel(?: de mer)?(?: \d+(?:\.\d+)?%)?))*$/.test(cream)
        || (/\bdoux\b/.test(n)&&/\bsel\b/.test(cream))) return conflict();
      const entrees={produit:'beurre',traitementCreme:'pasteurisee'};
      if (!/\bpasteurisee?\b/.test(n+' '+cream))
        return {...ask('La crème utilisée pour le beurre est-elle pasteurisée ?'),choix:[{valeur:'creme-pasteurisee',libelle:'Oui, crème pasteurisée',entrees}]};
      return found(entrees,'Crème pasteurisée avant barattage');
    }
    const compote=n.match(/^compote (?:de |d )?(pommes?|poires?|peches?|abricots?|fraises?|bananes?|mangues?)(?: sans sucres? ajoutes?)?$/);
    if (compote){
      if (compote[1].replace(/s$/,'')!==i.replace(/s$/,'') || /\b(?:sucree|avec sucre)\b/.test(labels))return conflict();
      return found({produit:'fruit',forme:'compote',sucreAjoute:false},'Compote de fruits','Un seul fruit, sans ajout');
    }
    if (/^(?:pates(?: seches)?|penne|fusilli|torsades) (?:de |aux )?lentilles(?: corail| vertes)?$/.test(n)){
      if (!/^farine de lentilles(?: corail| vertes)?$/.test(i)
        || /\bcorail\b/.test(n+' '+i) && /\bvertes\b/.test(n+' '+i))return conflict();
      return found({...fabacee('pates-seches','farine façonnée en pâtes'),ingredients:['farine-de-lentilles']},'Farine de lentilles seule');
    }
    if (/^flocons de pommes de terre deshydrates$/.test(n) && /^(?:flocons de pommes de terre deshydrates|pommes de terre deshydratees)$/.test(i))
      return found({produit:'pomme-de-terre',forme:'flocons-deshydrates'},'Pomme de terre déshydratée en flocons');
    if (/\b(?:grille[es]*|torrefie[es]*|frit[es]*|sale[es]*|en conserve|precuit[es]*|pele[es]*|epluche[es]*|decoupe[es]*)\b/.test(labels))return;
    if (/^(?:beurre|puree) (?:de cacahuetes?|d arachides?)$/.test(n) && /^(?:cacahuetes?|arachides?)$/.test(i))
      return found(fabacee('arachide','broyage sans ajout'),'Arachides broyées sans ajout');
    if (/^(?:tahini|tahin|puree de sesame)$/.test(n) && /^(?:graines de )?sesame$/.test(i))
      return found({produit:'sesame',groupeCulinaire:'Graines',preparation:'purée'},'Sésame en purée sans ajout');
    if (/^puree d amandes?$/.test(n) && /^amandes?$/.test(i))
      return found({produit:'amande',groupeCulinaire:'Fruits à coque',preparation:'purée'},'Amandes en purée sans ajout');
    const nut=plainFoods.find(([pattern])=>pattern.test(n)&&pattern.test(i));
    if (nut)return found({produit:nut[1],groupeCulinaire:'Fruits à coque',preparation:'nature'},'Fruits à coque nature');
    if (n!==i)return;
    const seed=n.match(/^graines de (chia|lin|chanvre|tournesol|courge|sesame)$/);
    if (seed)return found({produit:seed[1],groupeCulinaire:'Graines',preparation:'nature'},'Graines seules, sans ajout');
    if (/^(?:quinoa|sarrasin|amarante)$/.test(n))
      return found({produit:n,groupeCulinaire:'Pseudo-céréales',preparation:'nature'},'Pseudo-céréale nature');
    if (legumes.has(n))return found(fabacee(legumes.get(n),'nature'),'Graines de légumineuse nature');
    if (roots.has(n))return found({produit:roots.get(n),forme:'nature'},'Tubercule ou racine nature');
    if (/^pommes? de terre$/.test(n))
      return found({produit:'pomme-de-terre',forme:'nature',familleBotanique:'Solanacées',partieConsommee:'Tubercule',preparation:'nature'},'Tubercule nature');
    if (sweeteners.has(n)){
      if (/\b(?:sans sucres?|melange)\b/.test(labels)||n==='sucre blanc raffine'&&/\bnon raffine\b/.test(labels))return conflict();
      return found({...sweeteners.get(n)},'Sucrant vendu seul, sans mélange');
    }
  }
  // Le nom situe la famille. Un tag collaboratif seul peut orienter l'affichage,
  // jamais donner le rang, le traitement du lait ou le mode de fabrication.
  const groups=[
    ['Pain de mie',/\b(?:pains? (?:de )?mie|100% mie)\b/,['en:sliced-breads','en:sandwich-breads']],
    ['Pâtes',/^(?:pates|spaghettis?|spaghettini|lasagnes?|torti|raviolis?|ravioles?|tortellini|tortelloni|girasoli|pipe rigate|penne|macaronis?|fusilli|coquillettes?|torsades|nouilles|tagliatelles?|linguine|farfalle|tortiglioni|rigatoni|capellini)\b/,['en:pastas','en:dry-pastas']],
    ['Fromage blanc et skyr',/^(?:fromage blanc|skyr)\b/,['fr:fromages-blancs','en:skyrs']],
    ['Fromages',/^(?:fromage|comte|emmental|camembert|brie|gruyere|reblochon|tomme|mozzarella|cheddar|roquefort|parmesan|morbier)\b/,['en:cheeses']],
    ['Beurre',/^beurre(?: doux| demi sel| sale| de creme| cru|$)/, ['en:butters']],
    ['Yaourts',/^(?:yaourts?|yogourts?|yogurts?)\b/,['en:yogurts','en:plain-yogurts']],
    ['Œufs',/^oeufs?\b/,['en:eggs']],
    ['Compotes',/\bcompotes?\b/,['en:compotes']],
    ['Jus et nectars',/^(?:pur |100% )?(?:jus|nectar)\b/,['en:fruit-juices','en:fruit-nectars']],
    ['Poissons',/^(?:filets? de |miettes de )?(?:thon|sardines?|saumon|maquereaux?|surimi|poissons?)\b/,['en:fishes','en:canned-fishes']],
    ['Chips',/^chips\b/,['en:potato-crisps']],
    ['Céréales du petit-déjeuner',/^(?:flocons d avoine|corn ?flakes|petales de mais|cereales)\b/,['en:breakfast-cereals','en:chocolate-cereals']],
    ['Huiles',/^(?:melange (?:de |d )?(?:\d+ )?)?huiles?\b/,['en:vegetable-oils']],
    ['Pâtes à tartiner',/^pate a tartiner\b/,['en:chocolate-spreads','en:hazelnut-spreads']],
    ['Chocolat et confiseries',/^(?:tablette|chocolat|bonbons?|barres? chocolatees?)\b/,['en:chocolates','en:candies']],
    ['Laits',/^lait\b/,['en:milks']],
    ['Eaux',/^eau\b/,['en:waters']],
    ['Biscuits',/^biscuits?\b/,['en:biscuits']],
  ];
  function family(fiche){
    const name=normalize(fiche.name);
    const tags=Array.isArray(fiche.categories)&&!fiche.original?fiche.categories:[];
    const display=retailName(name,fiche.kind);
    const direct=groups.find(([,pattern])=>pattern.test(display));
    if(direct)return direct[0];
    const hint=groups.find(([, ,keys])=>keys.some(k=>tags.includes(k)));
    if(!hint)return;
    const support={'Jus et nectars':/\b(?:jus|oranges? pressees?)\b/,'Pâtes':/\b(?:semoule|farine|pates|farce)\b/,
      'Poissons':/\b(?:sardines?|thon|saumon|poisson)\b/,'Yaourts':/\b(?:lait|yaourt|ferments)\b/,
      'Pain de mie':/\bfarine\b/,'Céréales du petit-déjeuner':/\b(?:ble|riz|mais|avoine)\b/,'Huiles':/^huiles?\b/,'Fromages':/\blait\b/,'Beurre':/\bcreme\b/,
      'Eaux':/^eau\b/,'Laits':/^lait\b/,'Compotes':/\b(?:pommes?|poires?|fruits?)\b/};
    if(support[hint[0]]?.test(normalize(fiche.ingredients)))return hint[0];
  }

  function retailName(name,brands){
    // Retirer uniquement le format et une marque déclarée en bordure, jamais
    // un qualificatif de recette comme « complet », « fourré » ou « sans ».
    const short=name.replace(/^(?:pet )?\d+(?:\.\d+)? ?(?:kg|g|ml|cl|l) /,'')
      .replace(/ (?:format familial |bouteille de )?(?:\d+ x ?)?\d+(?:\.\d+)? ?(?:kg|g|ml|cl|l)(?: eu)?$/,'');
    for(const brand of text(brands).split(',').map(normalize)){
      if(brand.length<3||/\b(?:sans|non|bio|artisanal|complet|sucre|frais|cru|industriel|vegan|aux|avec|ble|lait|fromage|chocolat|huile|fourre|arome|oeufs?|soja|amandes?|beurre|pasteurise|sel|ecreme|entier|raffinee)\b/.test(brand))continue;
      if(short.startsWith(brand+' '))return short.slice(brand.length+1);
      if(short.endsWith(' '+brand))return short.slice(0,-brand.length-1);
    }
    return short;
  }
  function retailRecipe(ingredients){
    // Une liste de traces fermée permet de conserver tout suffixe incertain.
    ingredients=ingredients.replace(/ conditionne(?:e|s|es)? sous atmosphere protectrice$/,'').replace(/ zone de peche fao (?:\d{1,2} )?(?:ocean )?(?:atlantique|pacifique|indien)(?: (?:nord|sud|et|centre|est|ouest))*$/,'');
    return ingredients.replace(/ (?:peut (?:aussi |egalement )?contenir (?:(?:des )?traces )?|traces (?:eventuelles )?)(?:(?:(?:et |ou )?(?:de la |de l |de |d |du |des )?(?:soja|moutarde|oeufs?|lupin|(?:graines? de )?sesame|lait|fruits (?:a )?coque|gluten|celeri|arachides?|poissons?|mollusques?|crustaces?))(?: |$))+$/,'');
  }
  function pasta(name,recipe,labels){
    const shape=/^(?:pates? (?:alimentaires? |seches? )?)?(?:spaghettis?|spaghettini|spaghettoni|torti|pipe rigate|lasagnes?|coquillettes?|penne(?: rigate)?|farfalle|fusilli|macaronis?|tagliatelles?|linguine|tortiglioni|rigatoni|capellini|pennes|torsades|papillons|serpentini|pates(?: seches| alimentaires)?)(?: no? ?\d{1,3})?(?: (?:de |au |au pur )?ble dur)?(?: (?:qualite superieure|bio|biologiques?|collezione|cuisson rapide|\d{1,2} minutes))*$/;
    const core=name.replace(/ (?:bio|biologiques?)$/,'').replace(/ pates alimentaires de semoule et de ble dur$/,'')
      .replace(/ (?:aux oeufs(?: frais)?|all uovo|(?:au )?ble complet(?: integral)?|completes?)$/,'');
    if(shape.test(core)||core==='nouilles en nid'||core==='pates fraiches'){
      const claims=name+' '+labels;
      const complete=/^semoule (?:complete de ble dur|de ble dur complet)(?: issue de l agriculture biologique| bio)?(?: eau)?$/.test(recipe);
      const eggs=/^semoule (?:de qualite superieure )?de ble dur(?: de qualite superieure)?(?: eau)? oeufs?(?: frais)?(?: issus de poules elevees en plein air)?(?: \d+(?:\.\d+)?%)?(?: eau)?(?: sel)?$/.test(recipe);
      if(complete||eggs){
        if(/\b(?:sans gluten|gluten free|sans ble|semi completes?|fourrees?|farcies?|multicereales)\b/.test(claims)
          ||eggs&&/\b(?:completes?|sans oeufs?|vegan|vegetalien|egg free)\b/.test(claims)
          ||complete&&/\b(?:aux oeufs|all uovo)\b/.test(claims))return conflict();
        return found({produit:'pates-simples',base:complete?'semoule-complete-de-ble-dur':'semoule-de-ble-dur',oeufs:eggs},
          complete?'Semoule complète de blé dur':'Semoule de blé dur et œufs dans la recette');
      }
    }
    if(!shape.test(name))return;
    if(/\b(?:sans gluten|gluten free|sans ble|completes?|aux oeufs|fourrees?|fraiches?)\b/.test(labels))return conflict();
    const wheat=simple(recipe.replace(/ contient du gluten$/,'')).match(/^semoule(?: de qualite superieure| superieure)? (?:de |de pur )?ble dur(?: de qualite superieure)?(?: bio| biologique| issue de l agriculture biologique)?( eau)?$/);
    if(!wheat)return conflict();
    const items=['semoule-de-ble-dur'];
    if(wheat[1])items.push('eau');
    return found({produit:'pates-seches',ingredients:items},'Semoule de blé dur'+(wheat[1]?' et eau':''));
  }

  function oliveOnly(tags){
    return !tags.some(t=>/sardines-(?:in|with|au|a)-/.test(t)&&
      !['en:sardines-in-oil','en:sardines-in-olive-oil','fr:sardines-a-l-ancienne'].includes(t));
  }
  function cannedFish(name,recipe,labels,categories){
    function conserve(entrees,indices){
      if(/\b(?:conserve|boite)\b/.test(name))return found(entrees,...indices,'Conserve indiquée');
      if(categories.includes(entrees.produit==='thon'?'en:canned-tunas':'en:canned-sardines'))
        return {...found(entrees,...indices,'Conserve selon la catégorie Open Food Facts'),categoryEvidence:true};
      return {...ask('Le poisson est-il vendu en conserve ?'),indices,choix:[{valeur:'conserve',libelle:'Oui, en conserve',entrees}]};
    }
    const tomato=/^(?:conserve de |boite de )?(?:filets? de )?sardines?(?: en conserve| en boite)?(?: a la tomate| (?:en |a la )?sauce tomate)?(?: en conserve| en boite)?(?: sans huile)?$/;
    if(tomato.test(name)&&/\btomates?\b/.test(recipe)){
      const listed=recipe.replace(/\b\d+(?:\.\d+)?%/g,' ').replace(/\s+/g,' ').trim();
      const oil=listed.includes('huile de tournesol');
      const plain=/^(?:filets? de )?sardines?(?: poissons?| sardina pilchardus)?(?: (?:eau|sauce tomate|tomates?|concentre de tomates?|puree de tomates?|huile de tournesol|sel|vinaigre(?: d alcool)?|poivre|paprika|piment|epices(?: naturelles)?))+$/;
      if(!plain.test(listed)||/\b(?:sans conserve|au naturel|huile d olive|frites?|marinees?|fumees?|fraiches?|surgelees?)\b/.test(labels)
        ||oil&&/\b(?:sans huile|without oil)\b/.test(name+' '+labels))return conflict();
      return conserve({produit:'sardine',preparation:'conserve',milieu:'sauce-tomate-simple'},
        ['Sardines et tomate, sans sucre ni arôme ajouté',oil?'Huile de tournesol':'Sans huile déclarée']);
    }
    const olive=/^(?:conserve de |boite de )?(?:filets? de )?sardines?(?: (?:entieres|de bretagne|a l ancienne|fraicheur extra|sans aretes|sans peau|label rouge|genereuses|bio|en conserve|en boite|(?:a l )?huile (?:d )?olive(?: vierge(?: extra)?)?))*$/;
    if(olive.test(name)&&oliveOnly(categories)&&!/\b(?:sans huile|sans conserve|au naturel|huile de tournesol|frites?|marinees?|fumees?|fraiches?|surgelees?)\b/.test(labels)){
      const listed=recipe.replace(/ tous ces ingredients sont d origine (?:francaise|espagnole|portugaise) excepte l huile d olive vierge extra qui provient (?:d espagne|d italie|de grece|du portugal)$/,'')
        .replace(/ zone de peche indiquee sur la tranche$/,'').replace(/ sel poissons?$/,' sel')
        .replace(/ \d+(?:\.\d+)?% des ingredients(?: agricoles| d origine agricole)? sont issus de l agriculture biologique(?: certifie par [a-z]{2} bio \d+)?$/,'')
        .replace(/ l huile d olive /,' huile d olive ');
      const plain=/^(?:\d+(?:\.\d+)?% )?(?:filets? de )?sardines?(?: (?:sardina pilchardus|poissons?|fraiches?(?: extra)?|\d+(?:\.\d+)?%))* huile d olive(?: vierge(?: extra)?| extra vierge)?(?: bio)?(?: \d+(?:\.\d+)?%)?(?: (?:\d+(?:\.\d+)?% )?sel(?: de mer| marin)?)?$/;
      if(plain.test(listed))return conserve({produit:'sardine',preparation:'conserve',milieu:'huile-d-olive'},
        ['Sardines et huile d’olive, avec ou sans sel']);
    }
    const match=name.match(/^(?:conserve de |boite de )?(?:filets? de |miettes de |emiettes? de )?(thon|sardines?)(?: (?:blanc|germon|albacore|listao|entier|entieres|sans aretes|sans peau|au naturel|nature|(?:a l )?huile de tournesol|en conserve|en boite))*$/);
    if(!match)return;
    const produit=match[1]==='thon'?'thon':'sardine';
    recipe=recipe.replace(/^(filets de )?sardines? poisson sardina pilchardus/,'$1sardines sardina pilchardus').replace(/ sel poissons?$/,' sel');
    const meat=/^(?:filets? de |miettes de )?(thon|sardines?)(?: (?:blanc|germon|albacore|listao|entier|thunnus albacares|katsuwonus pelamis|sardina pilchardus|thunnus alalunga|\d+(?:\.\d+)?%))* (eau(?: de source)?|huile de tournesol)(?: \d+(?:\.\d+)?%)?(?: sel(?: de mer| marin| de cuisine)?(?: \d+(?:\.\d+)?%)?)?$/.exec(recipe);
    if(!meat||!meat[1].startsWith(produit))return conflict();
    const nature=meat[2].startsWith('eau');
    if((!nature&&produit==='thon')||(!nature&&/\bau naturel\b/.test(name))||(nature&&/\bhuile\b/.test(name))||
       /\b(?:frais|fraiches?|surgeles?|fumes?|marines?|sans conserve)\b/.test(labels))return conflict();
    const entrees={produit,preparation:'conserve',milieu:nature?'au-naturel':'huile-de-tournesol'};
    const indices=[nature?'Poisson et eau, sans huile ajoutée':'Sardines et huile de tournesol'];
    return conserve(entrees,indices);
  }
  // Exiger une liste fermée de fruits. Les pourcentages ne suffisent jamais
  // pour transformer une purée, un nectar ou une boisson en pur jus.
  function juiceFruits(value){
    const fruits=new Set();
    let rest=value;
    while(rest){
      const part=/^(?:(?:et )?(?:pur )?jus )?(?:(?:et )?(?:de |d )?)?(fruit de la passion|baies de cassis|ananas|cassis|orange|citron|clementine|pamplemousse|pomme|poire|peche|mangue|raisin|framboise|myrtille|canneberge|cranberry|fraise|abricot|mandarine|cerise|kiwi)s?(?: blancs?)?(?: pressees?| presses?)?(?: \d+(?:\.\d+)?%)?(?: |$)/.exec(rest);
      if(!part)return;
      fruits.add(part[1].replace('baies de ','').replace('cranberry','canneberge'));
      rest=rest.slice(part[0].length);
    }
    return fruits;
  }
  function juiceVariant(name,recipe,labels,tags,brands){
    if(!/\b(?:jus|nectar|apfelsaft)\b/.test(name+' '+recipe))return;
    const claims=name+' '+labels;
    const concentrated=tags.some(t=>t.endsWith('-juices-from-concentrate'));
    const unprocessed=/\b(?:non pasteurise|sans pasteurisation|fraichement presse|artisanal)\b/.test(claims);
    const brandOnly=tags.includes('en:fruit-juices')&&text(brands).split(',').some(b=>normalize(b)===name);
    const indirect=result=>({...result,categoryEvidence:true,indices:[...result.indices,'Jus de fruits selon la catégorie Open Food Facts']});
    const sweetened=/\b(?:avec sucres? ajoutes?|sweetened|sucre ajoute|aromatise|edulcorant)\b/.test(labels.replace(/\bsans sucres? ajoutes?\b/g,''));
    // Le mot « concentré » dans un nom ou une catégorie ne prouve pas une reconstitution.
    const source=recipe.replace(/^(jus (?:de |d )?[a-z]+) 100% a /,'$1 a ')
      .replace(/concentre de jus (de |d )([a-z]+)$/,'concentre $1$2');
    const reconstituted=/^(?:100% )?jus (?:de |d )?(orange|pomme|raisin|ananas|citron|clementine|pamplemousse)s? (?:reconstitue )?a (?:base|partir) de (?:jus (?:d |de )?)?(?:(orange|pomme|raisin|ananas|citron|clementine|pamplemousse)s? )?concentre(?: de jus| (?:de |d )([a-z]+))?(?: teneur en fruits 100%| 100%)?$/.exec(source);
    if(reconstituted){
      const fruit=reconstituted[1];
      const title=name.replace(/^100% /,'').replace(/ (?:reconstitue )?a (?:base|partir) de concentre$/,'')
        .replace(/^jus a base de concentre /,'jus ').replace(/^apfelsaft aus apfelsaftkonzentrat$/,'jus de pomme');
      const explicit=title==='jus de '+fruit||title==='jus d '+fruit||title==='jus '+fruit;
      const short=title===fruit&&tags.includes('en:fruit-juices');
      if(sweetened||unprocessed||/\b(?:pur jus|pure juice|not from concentrate|sans concentre|nectar)\b/.test(claims)
        ||reconstituted.slice(2).some(f=>f&&f!==fruit)||!(explicit||short||brandOnly))return conflict();
      const result=found({produit:'fruit',forme:'jus-reconstitue-concentre',ajouts:false},'Jus à base de concentré dans les ingrédients','Aucun autre ajout déclaré');
      return explicit?result:indirect(result);
    }
    const nectar=/^nectar (?:industriel )?(?:de |d )?(peche|poire|abricot|orange|mangue|pomme)s?(?: industriel)?(?: sucre)?$/.exec(name);
    if(nectar){
      const list=recipe.replace(/ \d+(?:\.\d+)?%/g,'');
      const base=/^(eau )?(?:jus|puree) (?:de |d )?([a-z]+?)s? (eau )?sucre(?: de canne)?$/.exec(list);
      if(!base||base[2]!==nectar[1]||!(base[1]||base[3])||unprocessed||concentrated
        ||/\b(?:sans sucres?|no added sugar|sugar free)\b/.test(labels))return conflict();
      const entrees={produit:'fruit',forme:'nectar-industriel',sucreAjoute:true};
      const indices=['Nectar avec eau et sucre ajouté'];
      if(/\bindustriel\b/.test(name))return found(entrees,...indices);
      return {...ask('Ce nectar est-il de fabrication industrielle ?'),indices,choix:[{valeur:'industrielle',libelle:'Confirmer la fabrication industrielle',entrees}]};
    }
    const vitamin=/ vitamine c$/.test(recipe);
    const body=recipe.replace(/ vitamine c$/,'').replace(/^(?:100% )?(?:pur )?jus de fruits /,'').replace(/ pasteurise$/,'');
    const fruits=juiceFruits(body);
    if(!fruits?.size||(!vitamin&&fruits.size===1))return;
    if(sweetened||concentrated||unprocessed||/\b(?:concentres?|from concentrate|nectar|reconstitue|smoothie|puree|multivitamines|sans vitamine c)\b/.test(claims))return conflict();
    const title=name.replace(/^(?:100% )?(?:pur )?jus /,'').replace(/(?: (?:pasteurise|industriel|avec vitamine c|vitamine c|bio))+$/,'');
    const multi=/^(?:multifruits?|multi fruits?|de fruits|de plusieurs fruits)$/.test(title);
    const count=/^de (\d+) fruits presses /.exec(title);
    if(count&&Number(count[1])!==fruits.size)return conflict();
    const named=juiceFruits(title.replace(/^de \d+ fruits presses /,''));
    const matches=multi?fruits.size>=2:named?.size&&[...named].every(f=>fruits.has(f))&&(named.size>1||fruits.size===1);
    if(!matches||!/\bjus\b/.test(name)||(!vitamin&&/\bvitamine c\b/.test(name))
      ||(!count&&!/\b(?:jus|pressees?|presses?)\b/.test(recipe)))return conflict();
    const indices=[fruits.size>1?'Plusieurs fruits identifiés':'Jus d’un seul fruit'];
    if(vitamin)return found({produit:'fruit',forme:'jus-avec-vitamine-c',sucreAjoute:false},...indices,'Vitamine C dans la liste des ingrédients, sans autre ajout déclaré');
    const entrees={produit:'fruit',forme:'pur-jus-multifruit-industriel-pasteurise',ajouts:false};
    indices.push('Aucun ajout déclaré');
    if(/\bindustriel\b/.test(name)&&/\bpasteurise\b/.test(name+' '+recipe))return found(entrees,...indices,'Fabrication industrielle et pasteurisation indiquées');
    return {...ask('Ton emballage confirme-t-il un pur jus multifruit industriel pasteurisé ?'),indices,
      choix:[{valeur:'multifruit-pasteurise',libelle:'Pur jus multifruit industriel pasteurisé',entrees}]};
  }

  function fruitDrink(name,recipe,labels,tags,brands){
    const variant=juiceVariant(name,recipe,labels,tags,brands);
    if(variant)return variant;
    const tidy=s=>simple(s.replace(/ (?:issu de l agriculture biologique|bio)\b/,'').replace(/ (?:avec|sans) pulpe\b/,'').replace(/ (?:trouble|nature)$/,'').replace(/^((?:orange|pomme)s?) pressees?$/,'jus de $1'));
    // « Pressées » seul ne documente ni la fraîcheur ni la pasteurisation.
    name=name.replace(/ de sicile(?: bio)?$/,'').replace(/^pj (orange|pomme)(?: sans pulpe)? pet$/,'jus de $1')
      .replace(/^jus frais (oranges|clementines|pommes) pressees$/,'jus de $1 frais');
    name=tidy(simple(name)).replace(/^pur jus jus /,'pur jus ');
    recipe=tidy(simple(recipe.replace(/ ingredient issu de l agriculture biologique$/,'')))
      .replace(/^(?:\d+(?: 1 2)? )?(oranges|pommes) pressees$/,'jus de $1')
      .replace(/pamplemousses roses$/,'pamplemousses');
    if(/^(oranges|pommes|clementines|pamplemousses roses)$/.test(name)&&
       /^(?:pur )?jus (?:de |d )?/.test(recipe))name='jus de '+name.replace(/ roses$/,'');
    const m=/^(?:(?:pur|100% pur|100%) )?jus (?:de |d )?(orange|pomme|raisin|ananas|citron|clementine|pamplemousse)s?(?: (?:pur jus|pasteurise|frais|fraichement presse|industriel|bio|100%))*$/.exec(name);
    if(!m)return;
    if(tags.some(t=>t.endsWith('-juices-from-concentrate'))||/\b(?:from concentrate|avec sucres? ajoutes?|sweetened)\b/.test(labels))return conflict();
    const i=/^(?:pur )?jus (?:de |d )?(orange|pomme|raisin|ananas|citron|clementine|pamplemousse)s?(?: pasteurise)?$/.exec(simple(recipe));
    if(!i||m[1]!==i[1]||/\b(?:concentre|sucre ajoute|nectar|aromatise|reconstitue|non pasteurise|sans pasteurisation)\b/.test(labels.replace(/\bsans sucres? ajoutes?\b/g,'')))return conflict();
    const pressed=/\bfraichement presse\b/.test(name);
    const heated=/\bpasteurise\b/.test(name+' '+recipe);
    if(pressed&&(heated||/\bpasteurise\b/.test(labels)))return conflict();
    const indices=['Jus d’un seul fruit, sans ajout déclaré'];
    const frais={produit:'fruit',forme:'jus-fraichement-presse',ajouts:false};
    const pur={produit:'fruit',forme:'pur-jus-industriel-pasteurise',ajouts:false};
    if(pressed)return found(frais,...indices,'Pressage frais indiqué');
    if(heated&&/\bindustriel\b/.test(name))return found(pur,...indices,'Pasteurisation et fabrication industrielle');
    const choix=[];
    if(!heated&&!/\b(?:industriel|pasteurise)\b/.test(name+' '+labels))choix.push({valeur:'presse',libelle:'Fraîchement pressé, sans traitement',entrees:frais});
    if(!/\b(?:artisanal|fraichement presse)\b/.test(labels))choix.push({valeur:'jus-pasteurise',libelle:'Pur jus industriel pasteurisé',entrees:pur});
    return {...ask('Quel procédé est indiqué pour ce jus ?'),indices,choix};
  }

  function enrichedYogurt(name,recipe,labels,tags){
    const named=/^(?:yaourts?|yogourts?|yogurts?) (?:brasses? )?natures?(?: (?:au lait entier|sans sucres?(?: ajoutes?)?|brasses?|bio))*$/.test(name);
    if(!named&&!(tags.includes('en:plain-yogurts')&&/^[a-z]+ nature sans sucre$/.test(name)
      &&!/\b(?:skyr|kefir|creme|dessert|soja|fromage|boisson)\b/.test(name)))return;
    if(!/\b(?:poudre|proteines?)\b/.test(recipe))return;
    const list=recipe.replace(/ issus de l agriculture biologique$/,'')
      .replace(/\b(?:quot|bio)\b|\b\d+(?:\.\d+)?%/g,' ').replace(/\s+/g,' ').trim();
    const plain=/^lait(?: frais| pasteurise)?(?: entier| demi ecreme| ecreme)?(?: pasteurise)? (?:poudre de lait(?: ecreme| entier)?|lait(?: ecreme| entier)? en poudre|proteines? de lait) ferments lactiques(?: selectionnes)?(?: lait)?$/;
    if(!plain.test(list)||/\bau lait entier\b/.test(name)&&/^lait (?:frais |pasteurise )?(?:demi )?ecreme\b/.test(list)
      ||/\b(?:sans lait|vegan|vegetalien|lait cru|aromatise|aux fruits|sans lait en poudre|sans poudre de lait)\b/.test(labels))return conflict();
    const result=found({produit:'yaourt-enrichi',nature:true,sucreAjoute:false,ajout:'poudre-ou-proteines-de-lait'},
      list.includes('poudre')?'Lait en poudre ajouté':'Protéines de lait ajoutées','Ferments lactiques, sans sucre ajouté');
    if(!named){
      result.categoryEvidence=true;
      result.indices.push('Yaourt nature selon la catégorie Open Food Facts');
    }
    return result;
  }

  // Les pourcentages internes (œufs, ricotta…) ne décrivent pas la part
  // de chaque section. Ne lire que les deux en-têtes et ne rien déduire par différence.
  function filledPasta(fiche){
    if(family(fiche)!=='Pâtes')return;
    const source=fiche.ingredients.replaceAll('_','')
      .replace(/Allergènes\s*:\s*voir ingrédients en gras\.\s*Peut contenir [^.]+\.(?=\s*P[aâ]te\s*\d+\s*%)/i,'')
      .replace(/\*Biologique&quot;\s*$/i,'')
      .split(/\b(?:traces? (?:de|d['’]|éventuelles)|peut (?:aussi |également )?contenir)\b/i)[0].trim();
    const header=/(?:^|[,;.\s])(?:(\d{1,3}(?:[.,]\d+)?)\s*%\s*)?\b(p[aâ]tes?|farce|fourrage)\b(?:\s*(\d{1,3}(?:[.,]\d+)?)\s*%)?(?=\s*[:(]|\s+aux?\b)/gi;
    const matches=[...source.matchAll(header)];
    if(matches.length!==2||!matches.some(m=>m[1]||m[3]))return;
    const parts=matches.map((m,i)=>{
      const label=/^p/i.test(m[2])?'Pâte':'Farce';
      const percent=m[1]||m[3];
      const raw=source.slice(m.index+m[0].length,matches[i+1]?.index).trim().replace(/^:\s*/,'')
        .replace(/\.?\s*Pourcentages exprimés sur le produit total\.?$/i,'').replace(/[,;.\s]+$/,'');
      const detail=/^\((?:[^()]|\([^()]*\))*\)$/.test(raw)?raw.slice(1,-1):raw;
      return {label,percent:percent?Number(percent.replace(',','.')):null,detail};
    });
    if(parts[0].label===parts[1].label||parts.some(p=>!p.detail))return;
    const total=parts.reduce((sum,p)=>sum+(p.percent||0),0);
    if(matches.some(m=>m[1]&&m[3])||parts.some(p=>p.percent!==null&&(p.percent<=0||p.percent>=100))
      ||parts.every(p=>p.percent!==null)&&Math.abs(total-100)>0.001)
      return {...ask('Les proportions de pâte et de farce semblent incohérentes. Vérifie les deux pourcentages sur l’emballage.'),inconsistentParts:true};
    return {...ask('Le rang des pâtes simples ne couvre pas la garniture. La recette complète reste à classer.'),
      etat:'methode-a-preciser',parts};
  }

  // Nom commercial imparfait. Exiger une catégorie spécifique ET la recette
  // complète du lecteur habituel. Seul l'utilisateur peut confirmer le produit.
  function commercial(name,recipe,labels,tags){
    if(!tags.length||/\b(?:sans|non|pas|ni|avec|aux|et|saveur|arom\w*|melange|sauce|citron|tomates?|epice\w*|piment\w*|herbes?|ail|basilic|marin\w*|frit\w*|precuit\w*|fum\w*|fraich\w*|surgele\w*|naturel|raffin\w*|hydrogen\w*|tournesol|soja|colza)\b/.test(name.replace(/\bsans (?:aretes|peau)\b/g,'')))return;
    function verify(facts,product,question,valeur,libelle){
      if(facts?.entrees?.produit!==product)return;
      return {...ask(question),indices:[...facts.indices,'Nom commercial à vérifier'],choix:[{valeur,libelle,entrees:facts.entrees}]};
    }
    if(tags.includes('en:canned-sardines')&&tags.includes('en:sardines-in-olive-oil')
      &&oliveOnly(tags)
      &&/\bsardines?\b/.test(name)&&!/\b(?:thon|saumon|maquereau|beurre|palme|coco|legumes?|vinaigre|citron\w*|oignons?|echalotes?|pesto|moutarde|peppers?|lemon|spicy|smoked|sunflower)\b/.test(name+' '+labels)){
      const facts=cannedFish('sardines a l huile d olive',recipe,labels,tags);
      if(facts?.entrees?.milieu==='huile-d-olive')return verify(facts,'sardine',
        'Le nom est ambigu. La boîte contient-elle uniquement des sardines à l’huile d’olive, avec ou sans sel, sans autre préparation ?',
        'sardines-olive','Oui, conserve simple à l’huile d’olive');
    }
    if(!tags.includes('en:canned-sardines')&&tags.includes('en:extra-virgin-olive-oils')&&/^huile (?:d )?olive\b/.test(name)
      &&!/\b(?:coco|palme|avocat|noix|sesame|truffe|infusee|vierge(?! extra))\b/.test(name)
      &&!tags.some(t=>/(?:flavou?red|refined|blended|sunflower|rapeseed|coconut)-oils/.test(t))){
      const facts=oilFacts('huile d olive',recipe,labels);
      if(facts.entrees?.qualite==='vierge extra')return verify(facts,'huile',
        'Le nom est ambigu. La bouteille indique-t-elle uniquement de l’huile d’olive vierge extra, sans ajout ?',
        'olive-extra','Oui, huile d’olive vierge extra pure');
    }
  }

  function read(fiche) {
    const name=fiche?.external?retailName(normalize(fiche.name),fiche.kind):normalize(fiche?.name);
    if (!name || name==='produit sans nom') return ask('Quel est le nom complet du produit ?');
    if (fiche.generic===true && !fiche.external && !fiche.ingredients) return animal(name)||whole(name);
    if (fiche.external!==true || fiche.generic) return ask('Sélectionne un aliment entier ou scanne un produit.');
    const labels=normalize(fiche.labels);
    const ingredients=retailRecipe(normalize(fiche.ingredients).replace(/^(?:ingredients?|composition) /,''));
    if (/[^\p{Script=Latin}\P{L}]/u.test(fiche.ingredients+' '+fiche.name))return ask('La liste contient du texte que le lecteur français ne sait pas interpréter. Peux-tu vérifier la recette en français ?');
    if (!ingredients) return ask('Quels ingrédients et procédés figurent sur l’emballage ?');
    if (fiche.name.length>=240 || fiche.ingredients.length>=5000) return ask('La fiche semble tronquée. Peux-tu vérifier l’étiquette complète ?');
    if (/^eau (?:de source|minerale naturelle)(?: plate| gazeuse)?$/.test(simple(ingredients))
      && !/\b(?:aromatisee|sirop|citron|jus|sucre|saveur|soda|boisson)\b/.test(name+' '+labels)) {
      return {...ask('Tu confirmes une eau potable nature, sans ajout ? Choisis sa bouteille d’origine.'),
        choix:['verre','plastique'].map(materiau=>({
          valeur:materiau,libelle:'Bouteille en '+materiau,
          entrees:{produit:'eau',potable:true,conditionnement:'bouteille',materiau}
        }))};
    }
    const tags=Array.isArray(fiche.categories)&&!fiche.original?fiche.categories:[];
    if(/\b(?:farce|fourrage)\b/.test(ingredients)){
      const filled=filledPasta(fiche);
      if(filled)return filled;
    }
    const blend=bottledBlend(name,ingredients,labels,tags);
    if(blend)return blend;
    const cereal=breakfast(name,ingredients,labels,tags);
    if(cereal)return cereal;
    const enriched=enrichedYogurt(name,ingredients,labels,tags);
    if(enriched)return enriched;
    if(tags.includes('en:dry-pastas')&&name==='avoines'){
      const durum=pasta('pates',ingredients,labels);
      if(durum?.entrees)return {...durum,categoryEvidence:true,indices:[...durum.indices,'Pâtes sèches selon la catégorie Open Food Facts']};
    }
    const translated={'coconut oil':'huile de coco','aceite de oliva virgen extra':'huile d olive vierge extra'};
    if(Object.hasOwn(translated,name))return oilFacts(translated[name],ingredients,labels);
    const seed=name.match(/^(?:fleur|coeur) de (colza|tournesol)$/);
    if(seed&&simple(ingredients)==='huile de '+seed[1])return oilFacts(simple(ingredients),ingredients,labels);
    const packaged=cannedFish(name,ingredients,labels,tags)||fruitDrink(name,ingredients,labels,tags,fiche.kind);
    if(packaged)return packaged;
    if(tags.includes('en:canned-sardines')){
      const candidate=commercial(name,ingredients,labels,tags);
      if(candidate)return candidate;
    }
    const complex=industrial(name,ingredients,labels);
    if(complex)return complex;
    const basic=pantry(name,ingredients,labels);
    if(basic)return basic;
    const fat=/^(?:graisse|huile)(?: vegetale)?(?: de (?:soja|palme|tournesol))? (partiellement |totalement |entierement )?hydrogenee$/;
    if (fat.test(name) && simple(ingredients)===name) {
      const qualifier=name.match(fat)[1];
      const hydrogenation=qualifier ? (qualifier==='partiellement '?'partielle':'totale') : null;
      return found({produit:'graisse',hydrogenation},'Graisse hydrogénée',hydrogenation?'Hydrogénation '+hydrogenation:'Degré inconnu');
    }
    if (/\bpate a tartiner\b/.test(name) ||
      /^sucre huile de palme noisettes?\b/.test(ingredients) && /\bcacao\b/.test(ingredients)) {
      const milk=ingredients.match(/\blait ecreme en poudre (\d+(?:\.\d+)?)%/);
      if (milk && milk[1]!=='8.7' && /\blactoserum\b/.test(ingredients)) {
        return {...ask('La recette indique '+milk[1].replace('.',',')+' % de lait écrémé en poudre et du lactosérum. Les repères couvrent 6,6 % avec lactosérum ou 8,7 % sans lactosérum. Vérifie aussi les autres proportions.'),
          indices:['Pâte à tartiner · recette différente du repère']};
      }
      return ask('Les proportions de noisettes, de lait en poudre et de cacao correspondent-elles à la recette de ton pot ?');
    }
    if (/\bhuile\b/.test(name)){
      const facts=oilFacts(name,ingredients,labels);
      if(facts.entrees||facts.choix)return facts;
      return commercial(name,ingredients,labels,tags)||facts;
    }
    if (cheeseName.test(name)||/^(?:lait|yaourts?|yoghourts?|yogourts?|fromage)\b/.test(name)) {
      if (/\b(?:vegan|vegetalien|sans lait)\b/.test(labels)) return conflict();
      return dairy(name,ingredients,labels);
    }
    if (/^(?:tablette|chocolat)\b/.test(name)) {
      if (/\bsans sucre/.test(labels) && /\bsucre\b/.test(ingredients)) return conflict();
      return chocolate(name,ingredients);
    }
    const noodles=pasta(name,ingredients,labels);
    if(noodles)return noodles;
    if (/^(?:the vert|the noir|matcha)(?: nature)?$/.test(name) && simple(ingredients)===name.replace(/ nature$/,'')) {
      return found({produit:'thé',type:name.replace(/^the | nature$/g,''),ajouts:false},'Thé seul');
    }
    if (/^(?:biere(?: blonde| brune| blanche| ambree)?|vin(?: rouge| blanc| rose)?|champagne)(?: avec alcool)? \d{1,2}(?:\.\d+)?%(?: vol)?$/.test(name)) {
      const percent=Number(name.match(/[\d.]+(?=%)/)[0]);
      if (/\b(?:sans alcool|alcohol free|non alcoholic|desalcoolise|desalcoolisee|zero)\b|\b0(?:\.0+)?%/.test(labels+' '+ingredients)
        || !(percent>0 && percent<100)) return conflict();
      if (name.startsWith('biere') ? !/\b(?:malt|orge|houblon)\b/.test(ingredients) : !/\b(?:vin|raisins?|sulfites?)\b/.test(ingredients)) return conflict();
      const produit=name.startsWith('biere')?'bière':name.split(' ')[0];
      return found({produit,alcool:true},'Teneur en alcool indiquée dans le nom');
    }
    if (name===simple(ingredients) && /^(?:orange|pomme|fraise|poire|avocat|kiwi|mandarine|citron|peche|mangue|carotte|courgette|concombre|poivron)s?$/.test(name))
      return whole(name.replace(/s$/,''));
    const knownFamily=family(fiche);
    if(knownFamily)return {...ask('Aucune règle ne couvre cette recette avec les informations disponibles. Vérifie le nom et les ingrédients sur l’emballage.'),etat:'methode-a-preciser'};
    return ask('Peux-tu préciser la recette et les procédés indiqués sur le produit ?');
  }
  function extract(fiche) {
    const result=read(fiche);
    const flags=modifiers(fiche);
    const candidate=result.entrees||result.choix?.[0]?.entrees;
    // Le lecteur des céréales vérifie la liste entière avant d’accepter E322.
    if(candidate?.produit==='cereales-petit-dejeuner'&&candidate.emulsifiant==='lecithines')delete flags.emulsifiants;
    if(Object.keys(flags).length){
      result.mentions=flags;
      for(const choice of result.choix||[])Object.assign(choice.entrees,flags);
      // Les tablettes simples ont une liste fermée, lécithines incluses.
      if(result.entrees&&result.entrees.composition!=='glucose-fructose'&&(result.entrees.produit!=='chocolat'||result.entrees.type==='blanc'))
        Object.assign(result.entrees,flags);
    }
    // L'utilisateur peut uniquement compléter un fait absent parmi les choix
    // prévus pour la recette courante. Une réponse ne fournit jamais un rang.
    const e=result.entrees;
    if (e?.produit==='yaourt-nature' && e.traitementLait==='cru' && e.matiereGrasse===null) {
      result.choix=[['entiere','Entier'],['demi-ecremee','Demi-écrémé'],['ecremee','Écrémé']].map(([valeur,libelle])=>({
        valeur,libelle,entrees:{...e,matiereGrasse:valeur}
      }));
    }
    if (e?.produit==='graisse' && e.hydrogenation===null) {
      result.choix=['partielle','totale'].map(valeur=>({
        valeur,libelle:'Hydrogénation '+valeur,entrees:{...e,hydrogenation:valeur}
      }));
    }
    const rawMilk=/\blait (?:de (?:vache|brebis|chevre) )?(?:(?:entier|demi ecreme|ecreme) )?cru\b/;
    const selected=result.choix?.find(c=>c.valeur===fiche?.precision);
    if (selected?.entrees.traitementLait==='cru' || result.entrees?.traitementLait==='cru' || [fiche?.name,fiche?.ingredients].some(s=>rawMilk.test(normalize(s)))) {
      result.avertissement='Le lait cru peut contenir des microbes dangereux. La pasteurisation réduit ce risque (CDC).';
    }
    return result;
  }
  globalThis.AncestralyFacts={extract,family};
  if (typeof module!=='undefined') module.exports=globalThis.AncestralyFacts;
})();
