// Ancestraly · Règles du référentiel alimentaire V0.1.
// Entrée : faits vérifiés à l'achat. Les identifiants, marques et codes ne participent jamais au calcul.
(function () {
  'use strict';
  const scale = 'SABCDFZ';
  const rules = new Map();

  // Une règle décrit une famille et les seules conditions nécessaires à son rang.
  function rule(products, conditions, rank, reason) {
    for (const product of products.split('|')) {
      if (!rules.has(product)) rules.set(product, []);
      rules.get(product).push({conditions, rank, reason});
    }
  }

  // V0.12. La variante avec lécithines reste limitée à ces céréales.
  rule('pain-de-mie', {fabrication:'industrielle', farine:'blé avec autres céréales ou graines', sucreAjoute:true, huile:'graines'}, 'F', 'L’ajout de céréales ou de graines ne modifie pas le rang de ce pain de mie industriel au blé avec sucre et huile de graines.');
  rule('cereales-petit-dejeuner', {forme:'petales-de-mais', sucreAjoute:true}, 'F', 'Les pétales de maïs avec sucre ajouté ont leur propre repère. Le sucre est déjà pris en compte.');
  rule('cereales-petit-dejeuner', {forme:'chocolatees', fabrication:'industrielle', sucreAjoute:true, emulsifiant:false}, 'F', 'Cette recette industrielle associe une base céréalière, du cacao ou du chocolat et du sucre ajouté.');
  rule('cereales-petit-dejeuner', {forme:'flocons-avoine', ajouts:false}, 'D', 'Ces flocons sont constitués uniquement d’avoine, sans ajout.');
  rule('melange-huiles', {base:'majorite-graines', raffinageGraines:'au-moins-une-industrielle'}, 'F', 'Les huiles de graines dépassent 50 % du mélange et au moins une de ces huiles a subi un raffinage industriel.');
  rule('melange-huiles', {base:'graines-seules', raffinageGraines:'aucun'}, 'D', 'Ce mélange contient uniquement des huiles de graines non raffinées. Les vitamines ajoutées seules ne changent pas le rang.');
  rule('cereales-petit-dejeuner', {forme:'chocolatees', fabrication:'industrielle', sucreAjoute:true, emulsifiant:'lecithines'}, 'F', 'Les lécithines sont le seul émulsifiant de ces céréales chocolatées industrielles sucrées. Ce cas précis reste F.');

  // Recettes de la V0.11, procédés déjà inclus dans le rang.
  rule('fruit', {forme:'jus-reconstitue-concentre', ajouts:false}, 'F', 'La reconstitution du jus à partir de concentré fixe le rang F, même sans sucre ajouté.');
  rule('fruit', {forme:'pur-jus-multifruit-industriel-pasteurise', ajouts:false}, 'C', 'Ce mélange de purs jus industriels pasteurisés garde le rang du pur jus d’un seul fruit.');
  rule('fruit', {forme:'jus-avec-vitamine-c', sucreAjoute:false}, 'D', 'La vitamine C figure dans les ingrédients comme seul ajout aux fruits. Ce repère exclut les jus à base de concentré.');
  rule('sardine', {preparation:'conserve', milieu:'sauce-tomate-simple'}, 'C', 'Le rang inclut la sauce tomate simple, avec ou sans huile de tournesol, sans sucre ni arôme ajouté.');

  // Recettes de la V0.10. Le sel facultatif ne modifie pas ces rangs.
  rule('sardine', {preparation:'conserve',milieu:'huile-d-olive'}, 'B', 'Sardines en conserve à l’huile d’olive, avec ou sans sel. Le rang reste celui du naturel.');
  rule('pain-de-mie', {fabrication:'industrielle',farine:'blé complet',sucreAjoute:true,huile:'graines'}, 'F', 'Le blé complet ne change pas le rang de ce pain de mie industriel avec sucre et huile de graines.');
  rule('pates-simples', {base:'semoule-de-ble-dur',oeufs:true}, 'D', 'La semoule de blé dur reste la base des pâtes aux œufs, sans farce ni sauce.');
  rule('pates-simples', {base:'semoule-complete-de-ble-dur',oeufs:false}, 'D', 'La semoule complète de blé dur garde le même rang que la semoule classique dans les pâtes simples.');
  rule('yaourt-enrichi', {nature:true,sucreAjoute:false,ajout:'poudre-ou-proteines-de-lait'}, 'D', 'Le lait en poudre ou les protéines de lait ajoutées distinguent ce yaourt de la recette lait et ferments.');

  // §1–3. Une ration ne suffit pas à documenter les conditions de vie.
  const pasture = {etat:'brut', elevage:'qualite-documentee'};
  rule('cote-de-boeuf', {...pasture, ration:'herbe'}, 'S', 'Côte brute, élevage de qualité documenté et alimentation à l’herbe.');
  rule('cote-de-boeuf', {...pasture, ration:'herbe-et-cereales'}, 'A', 'Élevage de qualité documenté. La ration mixte herbe et céréales coûte un rang.');
  rule('boeuf|cote-de-boeuf', {etat:'brut', elevage:'intensif'}, 'B', 'Bœuf brut issu d’un élevage intensif.');
  rule('poulet', {etat:'brut', elevage:'industriel'}, 'B', 'Poulet brut issu d’un élevage industriel.');
  const natural = {preparation:'nature'};
  rule('sardine|maquereau|saumon', {...natural, origine:'sauvage'}, 'S', 'Poisson sauvage présenté nature.');
  rule('huitre|moule', natural, 'S', 'Coquillage nature, sans préparation ajoutée.');
  rule('cabillaud|crevette|thon', {...natural, origine:'sauvage'}, 'A', 'Espèce classée A en provenance sauvage, nature.');
  rule('saumon', {...natural, origine:'elevage-qualite-documentee'}, 'A', 'Saumon nature issu d’un élevage de qualité documenté.');
  rule('saumon|crevette', {...natural, origine:'elevage-industriel'}, 'B', 'Produit nature issu d’un élevage industriel.');
  rule('thon|sardine', {preparation:'conserve', milieu:'au-naturel'}, 'B', 'Conserve au naturel. La mise en conserve est déjà prise en compte.');
  rule('sardine', {preparation:'conserve', milieu:'huile-de-tournesol'}, 'C', 'L’huile de tournesol coûte un rang par rapport à la conserve au naturel.');
  rule('poisson', {preparation:'panure-industrielle'}, 'D', 'Poisson vendu avec une panure industrielle.');
  rule('surimi', {preparation:'industrielle'}, 'F', 'Préparation industrielle à base de poisson.');
  function egg(elevage, rank, reason, extra = {}) {
    rule('oeuf', {forme:'coquille', espece:'poule', elevage, ...extra}, rank, reason);
  }
  egg('paturage', 'S', 'Accès au pâturage et alimentation diversifiée.', {alimentation:'diversifiee'});
  egg('fermier-qualite-documentee', 'S', 'Œuf fermier avec qualité d’élevage documentée.');
  egg('bio', 'A', 'Œuf en coquille issu d’un élevage biologique.');
  egg('plein-air', 'A', 'Œuf en coquille issu d’un élevage en plein air.');
  egg('sol-en-batiment', 'B', 'Poule élevée au sol en bâtiment.');
  egg('cage', 'C', 'Poule élevée en cage.');
  for (const espece of ['canard','caille']) {
    rule('oeuf', {forme:'coquille', espece, elevage:'qualite-documentee'}, 'S', 'Œuf en coquille avec qualité d’élevage documentée.');
  }
  for (const fraction of ['entier','blanc']) {
    rule('oeuf', {forme:'liquide', fraction, traitement:'pasteurisation'}, 'C', 'Préparation liquide pasteurisée à base d’œuf.');
  }
  rule('oeuf', {forme:'poudre'}, 'D', 'Œuf transformé en poudre.');

  // §4. Le traitement du lait a des effets différents selon le produit final.
  rule('fromage-nature|kefir|creme-fraiche', {traitementLait:'cru'}, 'A', 'Préparation au lait cru.');
  rule('fromage-nature', {traitementLait:'thermise'}, 'B', 'Fromage nature au lait thermisé.');
  rule('fromage-nature', {traitementLait:'pasteurise'}, 'B', 'Le lait pasteurisé coûte un rang par rapport au fromage au lait cru.');
  for (const [ration, rank, reason] of [
    ['herbe','S','Alimentation à l’herbe documentée.'],
    ['classique','A','Alimentation classique.']
  ]) {
    rule('lait', {matiereGrasse:'entier', traitementLait:'cru', ration}, rank, 'Lait cru entier. '+reason);
    rule('beurre', {traitementCreme:'crue', ration}, rank, 'Beurre de crème crue. '+reason);
  }
  rule('lait', {matiereGrasse:'entier', traitementLait:'pasteurise'}, 'B', 'Le lait entier pasteurisé perd un rang par rapport au lait cru classique.');
  rule('lait', {matiereGrasse:'entier', traitementLait:'uht'}, 'C', 'Le traitement UHT fait perdre un rang par rapport au lait entier pasteurisé.');
  rule('lait', {matiereGrasse:'ecreme', traitementLait:'uht'}, 'D', 'Le retrait de la matière grasse coûte un rang par rapport au lait entier UHT.');
  rule('yaourt-nature', {traitementLait:'cru', matiereGrasse:'entiere'}, 'A', 'Yaourt au lait cru avec toute sa matière grasse.');
  rule('yaourt-nature', {traitementLait:'cru', matiereGrasse:'demi-ecremee'}, 'B', 'Le demi-écrémage du lait cru coûte un rang.');
  rule('yaourt-nature', {traitementLait:'cru', matiereGrasse:'ecremee'}, 'C', 'L’écrémage du lait cru coûte deux rangs.');
  rule('yaourt-nature', {traitementLait:'pasteurise', ingredients:['lait','ferments']}, 'C', 'Yaourt nature composé de lait pasteurisé et de ferments.');
  rule('yaourt-aux-fruits', {fabrication:'industrielle', sucreAjoute:true}, 'D', 'Yaourt aux fruits industriel avec sucre ajouté, déjà pris en compte.');
  rule('skyr-nature|fromage-blanc-nature', {}, 'C', 'Repère propre aux préparations nature de skyr et de fromage blanc.');
  rule('fromage-fondu', {fabrication:'industrielle'}, 'D', 'Fromage fondu industriel.');
  rule('beurre', {traitementCreme:'pasteurisee'}, 'B', 'Beurre fabriqué à partir de crème pasteurisée.');
  rule('ghee', {fabrication:'traditionnelle'}, 'B', 'Beurre clarifié traditionnel, quel que soit son usage en cuisine.');
  rule('dessert-lacte', {transformation:'ultra-transforme'}, 'F', 'Dessert lacté ultra-transformé.');

  // §5–7. Ni la famille botanique seule ni une photo ne déterminent le rang.
  rule('mangue|papaye|orange|mandarine|ananas|pasteque|melon', {forme:'entier'}, 'S', 'Fruit entier de la sélection S.');
  rule('banane', {forme:'entier', maturite:'mure'}, 'S', 'Banane entière arrivée à maturité.');
  rule('noix-de-coco', {forme:'fraiche'}, 'S', 'Noix de coco fraîche.');
  rule('raisin|pomme|poire|peche|nectarine|fraise|framboise|myrtille|kiwi|cerise|avocat|datte', {forme:'entier'}, 'A', 'Repère du fruit entier vendu nature.');
  rule('figue', {forme:'fraiche'}, 'A', 'Figue fraîche.');
  rule('fruit', {forme:'seche', ajouts:false}, 'B', 'Fruit séché sans ajout. Le séchage est déjà pris en compte.');
  rule('fruit', {forme:'jus-fraichement-presse', ajouts:false}, 'B', 'Jus fraîchement pressé, sans ajout.');
  rule('fruit', {forme:'compote', sucreAjoute:false}, 'C', 'Fruit transformé en compote sans sucre ajouté.');
  rule('fruit', {forme:'pur-jus-industriel-pasteurise', ajouts:false}, 'C', 'Le pur jus industriel pasteurisé perd un rang par rapport au jus frais.');
  rule('fruit', {forme:'au-sirop'}, 'D', 'Fruit conservé dans du sirop.');
  rule('fruit', {forme:'nectar-industriel', sucreAjoute:true}, 'D', 'Nectar industriel avec sucre ajouté, déjà pris en compte.');
  rule('patate-douce|igname|manioc|taro|pomme-de-terre', {forme:'nature'}, 'A', 'Tubercule ou racine féculente vendu nature.');
  rule('topinambour', {forme:'nature'}, 'B', 'Topinambour vendu nature.');
  rule('pomme-de-terre', {forme:'puree-industrielle', pommeDeTerrePourcent:100}, 'C', 'Purée industrielle composée uniquement de pomme de terre.');
  rule('pomme-de-terre', {forme:'flocons-deshydrates'}, 'D', 'Pomme de terre déshydratée en flocons.');
  rule('pomme-de-terre', {forme:'frites-industrielles-prefrites', huile:'graines'}, 'D', 'Préfriture industrielle dans une huile de graines.');
  rule('pomme-de-terre', {forme:'chips-industrielles', reconstitue:false}, 'D', 'Chips industrielles en tranches de pomme de terre.');
  rule('pomme-de-terre', {forme:'chips-industrielles', reconstitue:true}, 'F', 'La reconstitution industrielle limite le rang à F.');
  rule('concombre|courgette|courge|potiron|butternut', {...natural, partieConsommee:'Fruit'}, 'A', 'Fruit de cucurbitacée présenté nature.');
  rule('tomate', {...natural, maturite:'mure'}, 'A', 'Tomate mûre vendue nature.');
  rule('poivron|aubergine', natural, 'C', 'Fruit de solanacée classé C dans sa forme nature.');
  rule('carotte', natural, 'A', 'Carotte nature, racine de réserve.');
  rule('betterave', natural, 'B', 'Betterave nature.');
  rule('radis', natural, 'C', 'Radis nature.');
  rule('oignon|ail', natural, 'D', 'Bulbe vendu nature.');
  rule('asperge|poireau|laitue|epinards|blettes|kale|chou-blanc|chou-rouge|choux-bruxelles|brocoli|chou-fleur', natural, 'D', 'Le référentiel classe cette partie du végétal en D à l’état nature.');
  rule('chou-blanc', {preparation:'lactofermentee'}, 'D', 'Le chou blanc conserve son rang après lactofermentation.');

  // §8–10. Les repères provisoires, notamment les pâtes de riz, ne donnent aucun rang.
  for (const ingredients of [['semoule-de-ble-dur'],['semoule-de-ble-dur','eau']]) {
    rule('pates-seches', {ingredients}, 'D', 'Pâtes simples à base de semoule de blé dur.');
  }
  rule('pates-seches', {ingredients:['farine-de-lentilles']}, 'D', 'Pâtes composées uniquement de farine de lentilles.');
  rule('haricot|pois', {...natural, partieConsommee:'Gousse immature'}, 'C', 'Gousse immature consommée entière.');
  rule('pois', {...natural, partieConsommee:'Graines immatures'}, 'C', 'Graines de pois encore immatures.');
  rule('lentille-verte|pois-chiche|haricot-rouge|haricot-blanc|haricot-noir|feve|arachide|soja', {...natural, partieConsommee:'Graines'}, 'D', 'Graines de légumineuse vendues nature.');
  rule('lentille-corail', {preparation:'décorticage'}, 'D', 'Lentilles corail décortiquées.');
  rule('soja', {...natural, partieConsommee:'Graines immatures'}, 'D', 'Soja consommé en graines immatures.');
  rule('soja', {preparation:'coagulation du lait de soja'}, 'D', 'Tofu issu de la coagulation du lait de soja.');
  for (const preparation of ['fermentation en grains','fermentation en pâte']) {
    rule('soja', {preparation}, 'C', 'La fermentation des graines de soja fait remonter leur rang de D à C.');
  }
  rule('soja', {preparation:'texturation des protéines'}, 'F', 'Protéines de soja texturées.');
  rule('pois-chiche', {preparation:'purée avec sésame'}, 'D', 'Purée de pois chiches avec sésame.');
  rule('arachide', {preparation:'broyage sans ajout'}, 'D', 'Arachides broyées sans ajout.');
  rule('steak-vegetal', {preparation:'formulation ultra-transformée'}, 'F', 'Préparation végétale ultra-transformée.');
  rule('tournesol|courge|chia|lin|sesame|chanvre', {...natural, groupeCulinaire:'Graines'}, 'D', 'Le rang concerne la graine consommée seule.');
  rule('sesame|amande', {preparation:'purée'}, 'D', 'Le broyage en purée conserve le rang du produit nature.');
  rule('macadamia|chataigne', natural, 'B', 'Fruit à coque nature de la sélection B.');
  rule('noisette|noix-de-grenoble|noix-de-pecan|noix-du-bresil|pistache', natural, 'C', 'Fruit à coque nature de la sélection C.');
  rule('amande|noix-de-cajou|pignon-de-pin', natural, 'D', 'Fruit à coque nature de la sélection D.');
  rule('quinoa|sarrasin|amarante', natural, 'D', 'Pseudo-céréale à l’état nature.');

  // §11. L’origine de la matière grasse et les procédés sont indépendants.
  rule('suif de bœuf|moelle de bœuf', {ration:'herbe'}, 'S', 'Alimentation du bovin à l’herbe documentée.');
  rule('suif de bœuf', {ration:'classique'}, 'A', 'Suif de bœuf issu d’une ration classique.');
  for (const [espece, rank] of [['agneau','A'],['canard','B'],['oie','B'],['poulet','C']]) {
    rule('graisse animale', {composition:'pure', espece}, rank, 'Graisse animale pure. Le rang dépend de l’espèce.');
  }
  rule('saindoux', {raffinage:'industriel'}, 'C', 'Saindoux raffiné industriellement.');
  rule('saindoux', {elevage:'plein air'}, 'B', 'Saindoux issu d’un porc élevé en plein air.');
  const seeds = ['noix','lin','sésame','colza','tournesol','arachide','soja','maïs','pépins de raisin','coton'];
  for (const matierePremiere of seeds) {
    rule('huile', {matierePremiere, raffinage:'aucun'}, 'D', 'Huile de graines vendue seule, sans raffinage.');
    rule('huile', {matierePremiere, raffinage:'industriel'}, 'F', 'Le raffinage industriel de cette huile de graines entraîne le rang F.');
  }
  for (const [matierePremiere, qualite, rank, refined] of [
    ['olive','vierge extra','B','C'], ['coco','vierge','B','C'], ['avocat','vierge','B'],
    ['palme','rouge non raffinée','C','D'], ['macadamia','vierge','C']
  ]) {
    rule('huile', {matierePremiere, raffinage:'aucun', qualite}, rank, 'Huile '+qualite+' vendue seule.');
    if (refined) {
      for (const raffinage of ['raffiné','industriel']) {
        rule('huile', {matierePremiere, raffinage}, refined, 'Huile de fruit raffinée. Le raffinage fait perdre un rang.');
      }
    }
  }
  rule('graisse', {hydrogenation:'partielle'}, 'Z', 'Hydrogénation partielle de la matière grasse confirmée.');
  rule('margarine|mélange de matières grasses à tartiner', {fabrication:'industrielle'}, 'F', 'Matière grasse industrielle à tartiner.');

  // §12. Une recette précise n’est reconnue que si les ingrédients discriminants concordent.
  rule('miel', {forme:'en rayon', traitementThermique:'aucun'}, 'S', 'Miel brut en rayon.');
  rule('miel', {production:'artisanale', traitementThermique:'aucun'}, 'S', 'Miel artisanal sans chauffage.');
  rule('miel', {production:'artisanale', traitementThermique:'chauffage'}, 'B', 'Le chauffage du miel artisanal fait passer son rang de S à B.');
  rule('miel', {production:'industrielle', traitementThermique:'pasteurisation'}, 'C', 'Miel industriel pasteurisé.');
  rule('sirop', {origine:'érable', pur:true}, 'B', 'Sirop d’érable pur.');
  rule('sirop', {origine:'agave'}, 'D', 'Sirop d’agave vendu seul.');
  rule('sirop', {composition:'glucose-fructose'}, 'F', 'Sirop de glucose-fructose vendu seul.');
  rule('sucre', {origine:'canne', forme:'complet'}, 'C', 'Sucre de canne complet.');
  rule('sucre', {origine:'coco'}, 'C', 'Sucre extrait du cocotier.');
  rule('sucre', {forme:'roux'}, 'D', 'Sucre roux.');
  rule('sucre', {forme:'blanc raffiné'}, 'D', 'Sucre blanc isolé et raffiné.');
  for (const cacaoPourcent of [70,85,100]) {
    rule('chocolat', {type:'noir', cacaoPourcent}, 'D', 'À '+cacaoPourcent+' % de cacao, le chocolat noir reste en D.');
  }
  rule('chocolat', {type:'au lait', recette:'classique'}, 'D', 'Chocolat au lait en tablette simple.');
  rule('chocolat', {type:'blanc', fabrication:'industrielle'}, 'F', 'Chocolat blanc industriel.');
  rule('bonbons|barre chocolatée', {fabrication:'industrielle'}, 'F', 'Confiserie industrielle.');
  rule('pâte à tartiner', {
    sucreAjoute:true, huileDePalme:true, noisettesPourcent:13, laitEcremeEnPoudrePourcent:8.7,
    cacaoMaigrePourcent:7.4, emulsifiants:true, vanilline:true
  }, 'F', 'Pâte à tartiner sucrée avec huile de palme, lait en poudre, émulsifiants et vanilline.');
  rule('pain-de-mie', {fabrication:'industrielle',farine:'blé',sucreAjoute:true,huile:'graines'}, 'F',
    'Pain de mie industriel à la farine de blé, avec sucre ajouté et huile de graines.');
  rule('pâte à tartiner', {
    sucreAjoute:true, huileDePalme:true, noisettesPourcent:13, laitEcremeEnPoudrePourcent:6.6,
    lactoserum:true, cacaoMaigrePourcent:7.4, emulsifiants:true, vanilline:true
  }, 'F', 'Pâte à tartiner sucrée avec huile de palme, lait en poudre à 6,6 % et lactosérum.');
  rule('gaufrette-fourree-enrobee', {
    chocolatLaitPourcent:31.5, noisettesPourcent:10.8, sucreAjoute:true, huileDePalme:true,
    farineDeBle:true, laitEnPoudre:true, emulsifiants:true
  }, 'F', 'Gaufrette fourrée avec sucre ajouté, huile de palme, farine de blé, lait en poudre et émulsifiants.');

  // §13. La potabilité est une condition d'entrée. Le moteur ne la prédit jamais.
  rule('eau', {potable:true, origine:'robinet', filtrationDomestique:false}, 'C', 'Eau du réseau sans filtration domestique.');
  rule('eau', {potable:true, origine:'robinet', filtrationDomestique:true}, 'B', 'Filtration domestique de l’eau du réseau confirmée.');
  rule('eau', {potable:true, conditionnement:'bouteille', materiau:'verre'}, 'A', 'Eau conditionnée en bouteille de verre.');
  rule('eau', {potable:true, conditionnement:'bouteille', materiau:'plastique'}, 'B', 'Eau conditionnée en bouteille plastique.');
  for (const origine of ['source','minérale naturelle']) {
    rule('eau', {potable:true, conditionnement:'hors bouteille', gazeuseNaturellement:false, origine}, 'S', 'Eau plate de source ou minérale naturelle hors bouteille.');
  }
  rule('eau', {potable:true, conditionnement:'hors bouteille', gazeuseNaturellement:true}, 'A', 'Eau naturellement gazeuse hors bouteille.');
  for (const type of ['vert','noir','matcha']) {
    rule('thé', {type, ajouts:false}, 'D', 'Thé nature sans ajout.');
  }
  rule('bière|vin|champagne|spiritueux|cocktail|boisson', {alcool:true}, 'Z', 'Boisson alcoolisée. Cette catégorie relève directement du rang Z.');

  const questions = {
    produit:'Quel aliment est vendu ?', traitementLait:'Le lait est-il cru, thermisé, pasteurisé ou UHT ?',
    traitementCreme:'La crème est-elle crue ou pasteurisée ?', matiereGrasse:'Le produit est-il entier, demi-écrémé ou écrémé ?',
    ration:'L’animal était-il nourri à l’herbe ou recevait-il aussi des céréales ?',
    elevage:'Quelles sont les conditions d’élevage documentées pour ce lot ?',
    alimentation:'La poule bénéficie-t-elle d’une alimentation diversifiée ?',
    origine:'Quelle est l’origine du produit ?', preparation:'Quelle préparation est indiquée pour cet aliment ?',
    forme:'Sous quelle forme cet aliment est-il vendu ?', maturite:'Le fruit est-il mûr ?',
    conditionnement:'L’eau a-t-elle été mise en bouteille ?', materiau:'La bouteille est-elle en verre ou en plastique ?',
    filtrationDomestique:'L’eau du robinet a-t-elle été filtrée à domicile ?', potable:'La potabilité de cette eau est-elle confirmée ?',
    gazeuseNaturellement:'L’eau est-elle naturellement gazeuse ?', raffinage:'Le fabricant indique-t-il si cette huile est raffinée ?',
    matierePremiere:'De quelle matière première provient la matière grasse ?', qualite:'Quelle qualité est indiquée sur l’étiquette ?',
    hydrogenation:'L’hydrogénation est-elle partielle ou totale ?', alcool:'La boisson contient-elle de l’alcool ?',
    traitementThermique:'Le miel a-t-il été chauffé ou pasteurisé ?', partieConsommee:'Quelle partie du végétal est consommée ?',
    reconstitue:'Les chips proviennent-elles de tranches entières ou d’une pâte reconstituée ?',
    groupeCulinaire:'S’agit-il de la chair ou des graines ?', milieu:'Quel est le liquide de couverture de la conserve ?',
    espece:'De quelle espèce s’agit-il ?', ingredients:'Quelle est la liste complète des ingrédients ?',
    cacaoPourcent:'Quel pourcentage de cacao est indiqué ?', sucreAjoute:'La recette contient-elle du sucre ajouté ?',
    ajouts:'La recette comporte-t-elle des ajouts ?', production:'La production est-elle artisanale ou industrielle ?',
    fabrication:'Quel mode de fabrication est indiqué ?', etat:'La viande est-elle vendue brute ?'
  };
  function missing(champ, question = questions[champ] || 'Peux-tu vérifier la recette et les procédés indiqués sur l’emballage ?') {
    return {rang:null, etat:'donnee-manquante', champ, question, raisons:['Il manque une information pour appliquer le référentiel.']};
  }
  function pending(reason = 'La méthode reste à préciser pour cette recette ou cette préparation.') {
    return {rang:null, etat:'methode-a-preciser', raisons:[reason]};
  }

  // §14. Les règles de base intègrent déjà certains procédés. Un plafond
  // n’attribue jamais de rang à lui seul et ne peut pas améliorer le résultat.
  const ceilings = [
    ['fritureIndustrielle','D','Friture industrielle'], ['aromeArtificiel','D','Arôme artificiel'],
    ['reconstitutionIndustrielle','F','Reconstitution industrielle'], ['edulcorantArtificiel','F','Édulcorant artificiel'],
    ['colorantArtificiel','F','Colorant artificiel'], ['siropGlucoseFructose','F','Sirop de glucose-fructose']
  ];
  function ceiling(f) {
    return ceilings.filter(([field])=>f?.[field]===true)
      .reduce((current,[,limit,label])=>!current||scale.indexOf(limit)>scale.indexOf(current.limit)?{limit,label}:current,null);
  }
  function adjust(f, base) {
    const raisons = [base.reason];
    let rang = base.rank;
    if (rang === 'Z') return {rang, etat:'decide', raisons};
    if (f.recetteAvecGraissePartiellementHydrogenee || f.hydrogenation === 'partielle') {
      return pending('L’effet d’une matière grasse partiellement hydrogénée sur une recette reste à préciser.');
    }
    if (f.hydrogenation === 'totale') return pending('Le rang de la matière grasse totalement hydrogénée reste à préciser.');
    if ((f.uht && f.traitementLait !== 'uht') ||
        (f.pasteurisation && !['pasteurise','pasteurisee','pasteurisation'].some(value=>Object.values(base.conditions).includes(value)) &&
          f.forme !== 'pur-jus-industriel-pasteurise') ||
        (f.raffinage && !base.conditions.raffinage && f.raffinage !== 'aucun' && f.forme !== 'blanc raffiné')) {
      return pending('Ce traitement n’est pas couvert par le repère du produit nature.');
    }
    if (f.epicesNaturelles || f.conservateur || (f.emulsifiant && f.emulsifiant!==base.conditions.emulsifiant) || (f.emulsifiants && !base.conditions.emulsifiants)) {
      return pending('L’effet des épices ou des additifs reste à préciser pour cette recette.');
    }
    if (f.miseEnConserve && f.preparation !== 'conserve') return pending('La mise en conserve coûte un ou deux rangs selon le produit.');
    if (f.sechageNaturel && f.forme !== 'seche') return pending('Le séchage naturel conserve le rang ou le réduit d’un niveau selon le produit.');
    if (f.sucreAjoute && (f.ajouts === false || f.cacaoPourcent === 100)) {
      return missing('sucreAjoute','Les mentions de composition se contredisent. L’étiquette confirme-t-elle un ajout de sucre ?');
    }
    if (f.sucreAjoute === true && !base.conditions.sucreAjoute && f.forme !== 'au-sirop' && f.produit !== 'chocolat') {
      if (rang === 'F') return pending('Le sucre ajouté ne suffit pas à décider du passage de F à Z.');
      rang = scale[scale.indexOf(rang)+1];
      raisons.push('Le sucre ajouté fait perdre un rang.');
    }
    for (const [field,limit,label] of ceilings) {
      if (f[field] === true) {
        if (scale.indexOf(rang)<scale.indexOf(limit)) rang = limit;
        raisons.push(label+' · le meilleur rang possible est '+limit+'.');
      }
    }
    return {rang, etat:'decide', raisons};
  }

  function equal(value, expected) {
    if (!Array.isArray(expected)) return value === expected;
    return Array.isArray(value) && value.length === expected.length &&
      expected.every((item,i)=>item === value[i]);
  }
  function grade(f) {
    if (!f || typeof f.produit !== 'string' || !f.produit.trim()) return missing('produit');
    if (f.decoupe || f.epluchage || f.forme === 'decoupee') return pending('L’effet de la découpe ou de l’épluchage avant la vente reste à préciser.');
    if (f.produit === 'datte' && (f.forme === 'entiere-sechee' || f.sechageNaturel)) {
      return pending('Le rang de la datte séchée reste à préciser.');
    }
    if (f.produit === 'entrecôte' && !f.elevage) return missing('elevage');
    if (f.produit === 'saumon' && f.origine === 'elevage' && !f.qualite) return missing('qualite', questions.elevage);
    if (f.produit === 'eau') {
      if (f.potable == null) return missing('potable');
      if (f.potable !== true) return pending('Aucun rang pour une eau non potable.');
      if (f.conditionnement == null && f.origine !== 'robinet') return missing('conditionnement');
      if (f.conditionnement === 'bouteille') {
        if (f.materiau == null) return missing('materiau');
        if (!['verre','plastique'].includes(f.materiau)) return pending();
      }
    }
    if (f.produit === 'huile' && f.raffinage && f.raffinage !== 'aucun' && f.qualite) {
      return missing('raffinage','Les mentions de qualité et de raffinage concordent-elles sur l’emballage ?');
    }
    if (f.produit === 'saumon' && !f.origine && f.preparation === 'nature') {
      return missing('origine','S’agit-il d’un saumon sauvage ou d’élevage ? Quelles conditions de production sont documentées ?');
    }

    // Les faits absents peuvent donner lieu à une question, jamais à une
    // hypothèse de rang. Une information contradictoire élimine la règle.
    if (f.produit==='pâte à tartiner' && f.laitEcremeEnPoudrePourcent===8.7 && f.lactoserum) return pending();
    const candidates = rules.get(f.produit) || [];
    let bestMissing = null;
    for (const base of candidates) {
      if (f.produit === 'eau' && f.conditionnement === 'bouteille' && base.conditions.conditionnement !== 'bouteille') continue;
      if (f.produit === 'eau' && f.origine === 'robinet' && f.conditionnement !== 'bouteille' && base.conditions.origine !== 'robinet') continue;
      const pairs = Object.entries(base.conditions);
      if (pairs.some(([key,val])=>f[key] != null && !equal(f[key],val))) continue;
      const absent = pairs.filter(([key])=>f[key] == null);
      if (absent.length) {
        if (!bestMissing || absent.length < bestMissing.length) bestMissing = absent;
        continue;
      }
      if (f.ajouts === true && !base.conditions.ajouts) return pending('Il faut examiner les ingrédients ajoutés à cette préparation.');
      return adjust(f,base);
    }
    return bestMissing ? missing(bestMissing[0][0]) : pending();
  }
  const api = Object.freeze({grade,ceiling});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AncestralyGrading = api;
})();
