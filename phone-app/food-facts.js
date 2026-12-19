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
  function oilFacts(name,ingredients,labels) {
    const n=oil(simple(name)), i=oil(simple(ingredients));
    if (!n || !i || n.source!==i.source || (n.quality && i.quality && n.quality!==i.quality)) return conflict();
    const matierePremiere=n.source, quality=n.quality || i.quality;
    const refined=quality.startsWith('raffinée');
    if (/\b(?:hydrogenee|melange|aromatisee|non vierge)\b/.test(labels)
      || (refined && /\b(?:vierge|non raffinee)\b/.test(labels))
      || (!refined && /\braffinee\b/.test(labels.replace(/\bnon raffinee\b/g,'')))) return conflict();
    if (!quality) return ask('Quelle mention de raffinage ou de qualité figure sur cette huile ?');
    if (refined && !fruitOils.has(matierePremiere) && quality!=='raffinée industriellement')
      return ask('Le fabricant confirme-t-il un raffinage industriel de cette huile de graines ?');
    const entrees={produit:'huile',matierePremiere,raffinage:refined?(fruitOils.has(matierePremiere)?'raffiné':'industriel'):'aucun'};
    if (!refined && fruitOils.has(matierePremiere)) entrees.qualite=quality;
    return found(entrees,(/^[ao]/.test(matierePremiere)?'Huile d’':'Huile de ')+matierePremiere,quality);
  }

  function dairy(name,ingredients,labels) {
    const yogurt=/^yaourts? nature\b/.test(name);
    const cheese=/^(?:fromage nature|camembert|brie|comte)\b/.test(name);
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
    const n=rest(name), i=rest(simple(ingredients));
    if (yogurt) {
      if (!/^yaourts? nature(?: au lait)?$/.test(n) || !/^lait (?:et )?ferments(?: lactiques)?$/.test(i)) return conflict();
    } else if (cheese) {
      if (!/^(?:fromage nature|camembert|brie|comte)(?: au lait)?$/.test(n)
        || !/^lait(?: (?:ferments(?: lactiques)?|presure|sel|cultures lactiques))*$/.test(i)) return conflict();
    } else if (n!=='lait' || i!=='lait') return conflict();
    if (!traitementLait) return ask('Quel traitement du lait est indiqué sur l’étiquette ?');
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
  function industrial(name,ingredients,labels){
    const recipe=ingredients.replace(/ (?:peut contenir (?:des traces )?|traces de |may contain ).*$/,'');
    const claims=name+' '+labels+' '+recipe;
    const bread=/^(?:pains? de mie|100% mie)\b/.test(name);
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
      if(!/^farine de (?:ble|froment)\b/.test(recipe)||!/\bsucre\b/.test(recipe)||!/\bhuile de (?:colza|tournesol|soja)\b/.test(recipe)
        ||!/\b(?:levure|levain)\b/.test(recipe)||/\b(?:fourre|sandwich|garni|chocolat|brioche|pepites|conservateur|emulsifiant)\b/.test(name+' '+recipe))
        return unresolved('Seul le pain de mie industriel à la farine de blé, au sucre et à l’huile de graines a un repère pour cette recette.');
      const profile=/^farine de ble 62\.5% eau sucre huile de colza sel levure vinaigre gluten de ble farine de feves arome contient alcool extrait d acerola$/.test(recipe);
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
    const n=plain(name),i=plain(ingredients);
    if (/^(?:skyr|fromage blanc) nature$/.test(n)){
      if (/\b(?:vegan|vegetalien|sans lait|aromatise|sucre ajoute)\b/.test(labels)
        || !/^lait(?: de vache)?(?: entier| demi ecreme| ecreme)?(?: pasteurise)? (?:et )?ferments(?: lactiques)?(?: presure)?$/.test(i)) return conflict();
      return found({produit:n==='skyr nature'?'skyr-nature':'fromage-blanc-nature'},'Recette nature au lait et aux ferments');
    }
    if (/^beurre(?: doux)?(?: de creme pasteurisee)?$/.test(n)){
      if (/\b(?:vegan|vegetalien|sans lait|crue?|non pasteurisee?|sans pasteurisation)\b/.test(labels)
        || !/^creme(?: de lait)?(?: pasteurisee)?(?: ferments(?: lactiques)?)?$/.test(i)) return conflict();
      if (!/\bpasteurisee\b/.test(n+' '+i))
        return ask('La crème utilisée pour le beurre est-elle pasteurisée ?');
      return found({produit:'beurre',traitementCreme:'pasteurisee'},'Crème pasteurisée avant barattage');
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
  function read(fiche) {
    const name=normalize(fiche?.name);
    if (!name || name==='produit sans nom') return ask('Quel est le nom complet du produit ?');
    if (fiche.generic===true && !fiche.external && !fiche.ingredients) return animal(name)||whole(name);
    if (fiche.external!==true || fiche.generic) return ask('Sélectionne un aliment entier ou scanne un produit.');
    const labels=normalize(fiche.labels);
    const ingredients=normalize(fiche.ingredients).replace(/^ingredients? /,'');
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
    if (/\bhuile\b/.test(name)) return oilFacts(name,ingredients,labels);
    if (/^(?:lait|yaourts?|fromage|camembert|brie|comte)\b/.test(name)) {
      if (/\b(?:vegan|vegetalien|sans lait)\b/.test(labels)) return conflict();
      return dairy(name,ingredients,labels);
    }
    if (/^(?:tablette|chocolat)\b/.test(name)) {
      if (/\bsans sucre/.test(labels) && /\bsucre\b/.test(ingredients)) return conflict();
      return chocolate(name,ingredients);
    }
    if (/^(?:pates(?: seches)?|spaghettis?|coquillettes|penne(?: rigate)?|farfalle|fusilli|macaronis?)(?: n ?\d{1,3})?(?: de ble dur)?(?: bio)?$/.test(name)) {
      // Une mention de contact explicite en fin de liste reste visible sur
      // la fiche. Ne retirer ni allergène incorporé, ni suffixe inconnu.
      const recipe=ingredients.replace(/ peut contenir des traces (?:de |d )?(?:soja|moutarde|oeufs?)(?: (?:et )?(?:de |d )?(?:soja|moutarde|oeufs?))*$/,'');
      const wheat=simple(recipe).match(/^semoule(?: de qualite superieure)? de ble dur(?: de qualite superieure)?(?: bio)?( eau)?$/);
      if (!wheat || /\b(?:sans gluten|gluten free)\b/.test(labels)) return conflict();
      const items=['semoule-de-ble-dur'];
      if (wheat[1]) items.push('eau');
      return found({produit:'pates-seches',ingredients:items},'Semoule de blé dur'+(wheat[1]?' et eau':''));
    }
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
    return ask('Peux-tu préciser la recette et les procédés indiqués sur le produit ?');
  }
  function extract(fiche) {
    const result=read(fiche);
    const flags=modifiers(fiche);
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
  globalThis.AncestralyFacts={extract};
  if (typeof module!=='undefined') module.exports=globalThis.AncestralyFacts;
})();
