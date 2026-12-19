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

  // La recherche sans code et la confirmation photo portent sur un aliment
  // entier, nature. Ni le degré de maturité ni l’origine ne sont déduits.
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
  const spread=/^sucre huile de palme noisettes? 13% lait ecreme en poudre 8\.7% cacao maigre(?: en poudre)? 7\.4% emulsifiants? lecithines? (?:de )?soja vanilline$/;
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

  function read(fiche) {
    const name=normalize(fiche?.name);
    if (!name || name==='produit sans nom') return ask('Quel est le nom complet du produit ?');
    if (fiche.generic===true && !fiche.external && !fiche.ingredients) return whole(name);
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
    if (/\b(?:pains? de mie|100 ?%? mie (?:nature|complet|sans croute))\b/.test(name)) {
      return {...ask('Le barème du pain de mie reste à préciser. Tu peux déjà examiner les ingrédients et les procédés indiqués.'),etat:'methode-a-preciser'};
    }
    if (spread.test(ingredients)) {
      if (/\b(?:sans|biscuits?|barres?|gateaux?|glaces?|gaufrettes?|vegan|veganes?|crepes?|croissants?|tablette|lait|fromage|yaourt|huile|the|pomme|orange|jus|chocolat noir)\b/.test(name)
        || /\b(?:sans huile de palme|sans sucre|sans lait|vegan|vegetalien|palm oil free)\b/.test(labels)) return conflict();
      return found({produit:'pâte à tartiner',sucreAjoute:true,huileDePalme:true,noisettesPourcent:13,
        laitEcremeEnPoudrePourcent:8.7,cacaoMaigrePourcent:7.4,emulsifiants:true,vanilline:true},
        'Noisettes 13 %, lait en poudre 8,7 %, cacao maigre 7,4 %','Sucre, huile de palme, lécithines et vanilline');
    }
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
        return {...ask('La recette indique '+milk[1].replace('.',',')+' % de lait écrémé en poudre et du lactosérum. Le repère prévoit 8,7 % et aucun lactosérum. Vérifie la recette de ton pot.'),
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
    if (/^compote (?:de )?pommes?(?: sans sucres? ajoutes?)?$/.test(name) && /^pommes?$/.test(simple(ingredients)))
      return found({produit:'fruit',forme:'compote',sucreAjoute:false},'Compote de pommes','Pommes seules');
    if (name===simple(ingredients) && /^(?:amandes?|noisettes?|pistaches?)$/.test(name))
      return found({produit:name.replace(/s$/,''),groupeCulinaire:'Fruits à coque',preparation:'nature'},'Fruits à coque nature');
    if (name===simple(ingredients) && /^(?:orange|pomme|fraise|poire|avocat|kiwi|mandarine|citron|peche|mangue|carotte|courgette|concombre|poivron)s?$/.test(name))
      return whole(name.replace(/s$/,''));
    return ask('Peux-tu préciser la recette et les procédés indiqués sur le produit ?');
  }
  function extract(fiche) {
    const result=read(fiche);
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
    if (result.entrees?.traitementLait==='cru' || [fiche?.name,fiche?.ingredients].some(s=>rawMilk.test(normalize(s)))) {
      result.avertissement='Le lait cru peut contenir des microbes dangereux. La pasteurisation réduit ce risque (CDC).';
    }
    return result;
  }
  globalThis.AncestralyFacts={extract};
  if (typeof module!=='undefined') module.exports=globalThis.AncestralyFacts;
})();
