// Lecture de l’étiquette uniquement. Les rangs restent du ressort de grading.js.
(() => {
  'use strict';
  const texte = valeur => typeof valeur === 'string' ? valeur : '';
  const normalise = s => s.toLowerCase().replaceAll('œ', 'oe').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  // Seul le composant principal détermine la famille, jamais un sous-ingrédient.
  const familles = [
    [/^(?:(?:filets?|miettes) de )?(?:sardines?|thon|saumon|maquereau|cabillaud|colin|poisson)\b/, 'Poisson', 'Vérifie le mode de conservation et le liquide de couverture.'],
    [/^(?:pur )?jus (?:de |d )?(?:pommes?|oranges?|raisins?|citrons?|ananas|clementines?|pamplemousses?)\b|^(?:oranges?|pommes?) pressees?\b/, 'Jus de fruit', 'Le pressage et la pasteurisation se vérifient séparément.'],
    [/^(?:semoule (?:complete |semi complete |de qualite superieure )?(?:de )?ble dur)\b/, 'Céréale', 'La semoule de blé dur constitue la base des pâtes. Les autres ingrédients peuvent changer le classement.'],
    [/^(?:coagulant microbien|enzyme coagulante)\b/, 'Coagulant', 'Il participe à la coagulation du lait.'],
    [/^ferments? d affinage\b/, 'Ferments', 'Ils interviennent pendant l’affinage du fromage.'],
    [/^(?:patates? douces?|ignames?|taro|manioc|topinambours?)\b/, 'Racine ou tubercule', 'La préparation se vérifie séparément.'],
    [/^(?:lentilles?|pois chiches?|haricots? (?:rouges?|blancs?|noirs?)|arachides?|cacahuetes?)\b/, 'Légumineuse', 'Le repère dépend de la graine et de sa préparation.'],
    [/^(?:graines? de )?(?:chia|lin|chanvre|tournesol|sesame)\b|^graines? de courge\b/, 'Graine', 'La graine entière se distingue de son huile et de sa purée.'],
    [/^(?:quinoa|amarante|sarrasin)\b/, 'Pseudo-céréale', 'La graine se classe selon sa préparation.'],
    [/^(?:chataignes?|noix (?:de macadamia|de pecan|du bresil|de grenoble))\b/, 'Fruit à coque', 'La variété et la préparation comptent dans le classement.'],
    [/^sirop d (?:erable|agave)\b/, 'Sucrant', 'La plante d’origine et la pureté du sirop distinguent les recettes.'],
    [/^presure\b/, 'Coagulant', 'Elle permet au lait de cailler.'],
    [/^creme(?: pasteurisee| crue)\b/, 'Laitier', 'La crème apporte la matière grasse du lait.'],
    [/^colorants?\b/, 'Colorant', 'Modifie la couleur du produit.'],
    [/^edulcorants?\b/, 'Édulcorant', 'Apporte une saveur sucrée.'],
    [/^epices?\b/, 'Épices', 'Assaisonnement de la recette.'],
    [/^ferments? (?:lactiques?|lactobacilles?)\b/, 'Ferments', 'Participent à la fermentation du lait.'],
    [/^pommes? de terre\b/, 'Tubercule', 'La forme et la préparation déterminent le repère applicable.'],
    [/^(?:amandes?|noix de cajou|pistaches?)\b/, 'Fruit à coque', 'La forme nature se distingue des recettes composées.'],
    [/^(?:pommes?|poires?|fraises?|myrtilles?|bananes?|peches?|abricots?|framboises?|mangues?)\b/, 'Fruit', 'La forme du fruit compte dans le classement.'],
    [/^(?:pate de cacao|masse de cacao)\b/, 'Cacao', 'Le pourcentage de cacao se vérifie sur la tablette.'],
    [/^(?:noisettes?|hazelnuts?)\b/, 'Fruit à coque', 'La noisette apporte notamment des matières grasses.'],
    [/^(?:cacao|cocoa powder)\b/, 'Cacao', 'Le cacao contribue au goût et à la couleur de la préparation.'],
    [/^(?:farines? de (?:ble|froment|seigle|riz|mais)|wheat flour|rye flour)\b/, 'Farine', 'Farine de céréale obtenue par mouture du grain.'],
    [/^farines? de (?:feves?|pois|lentilles?)\b/, 'Légumineuse', 'Farine obtenue à partir de graines de légumineuses.'],
    [/^(?:vinaigre|vinegar)\b/, 'Condiment', 'Le vinaigre apporte de l’acidité à la préparation.'],
    [/^extrait d acerola\b/, 'Extrait de fruit', 'L’acérola est un fruit. La recette en utilise un extrait.'],
    [/^(?:huile (?:de |d )?(?:palme|coco|olive|avocat)|palm oil)\b/, 'Lipides', 'Huile extraite d’un fruit. Le procédé d’extraction doit être vérifié séparément.'],
    [/^(?:huiles? de (?:colza|soja|tournesol|sesame|lin|pepins de raisin)|(?:rapeseed|canola|sunflower) oil)\b/, 'Lipides', 'Huile issue de graines.'],
    [/^(?:farines?|flours?|(?:whole )?wheat flour|rye flour)\b/, 'Farine', 'La farine provient de la mouture de grains ou de graines.'],
    [/^(?:gluten|wheat gluten)\b/, 'Gluten', 'Le gluten donne de l’élasticité à la pâte.'],
    [/^(?:levain|sourdough)\b/, 'Levain', 'Il sert à faire lever la pâte. La durée de fermentation reste inconnue.'],
    [/^(?:levure chimique|poudres? a lever|raising agents?|baking powder)\b/, 'Levée', 'Cet agent aide la pâte à gonfler.'],
    [/^(?:levure|yeast|baker s yeast)\b/, 'Levure', 'Elle aide la pâte à lever. La durée de fermentation reste inconnue.'],
    [/^(?:eau|water)\b/, 'Eau', 'Sa présence dans la recette ne précise ni son origine ni son traitement.'],
    [/^(?:sel|sea salt|salt)\b/, 'Sel', 'Le sel relève le goût et peut participer à la conservation.'],
    [/^(?:sucres?|sugar|cane sugar|dextrose|saccharose|fructose|glucose|sirop de (?:glucose|fructose|sucre|canne)|(?:glucose|corn) syrup)\b/, 'Sucrant', 'Cet ingrédient apporte une saveur sucrée.'],
    [/^(?:huiles?|matieres? grasses?|graisses?|(?:[a-z]+ ){0,4}oils?)\b/, 'Lipides', 'C’est une source de matière grasse. La mention d’une huile ne suffit pas à déduire son raffinage.'],
    [/^(?:lait de (?:coco|soja|riz)|lait d (?:amandes?|avoine)|(?:soy|oat|almond|coconut) milk|beurre de (?:cacao|cacahuetes?|karite)|cocoa butter)\b/, 'Végétal', 'Ce composant est d’origine végétale.'],
    [/^(?:lait|milk|(?:whole|skimmed) milk|beurre|butter|lactoserum|whey|fromage|yaourt|creme de lait)\b/, 'Laitier', 'Ce composant est issu du lait.'],
    [/^(?:oeufs?|eggs?|jaune d oeuf|blanc d oeuf)\b/, 'Œuf', 'L’œuf peut servir de liant dans la recette.'],
    [/^(?:amidon|starch|(?:corn|wheat|potato) starch)\b/, 'Amidon', 'L’amidon peut épaissir la préparation.'],
    [/^(?:ble|avoine|seigle|orge|mais|riz|semoule de ble|wheat|oats?|rye)\b/, 'Céréale', 'Le grain de cette céréale fournit la base de cet ingrédient.'],
    [/^(?:emulsifiants?|emulsifiers?|lecithines?|lecithin|e ?322|e ?471)\b/, 'Émulsifiant', 'Il aide les matières grasses et l’eau à rester mélangées.'],
    [/^(?:conservateurs?|preservatives?|propionate de calcium|e ?282)\b/, 'Conservateur', 'Il sert à prolonger la conservation du produit.'],
    [/^(?:aromes?|flavou?rings?|vanilline)\b/, 'Arôme', 'Ce composant apporte une saveur à la recette.'],
    [/^(?:e ?\d{3,4}[a-z]?)\b/, 'Additif', 'Le numéro E identifie un additif. Sa fonction doit être vérifiée.']
  ];

  const traitements = [
    [/\b(?:extrait[es]* a froid|premiere pression a froid)\b/, 'Extraction à froid'],
    [/\b(?:fraichement presse[es]*|(?:oranges?|pommes?) pressees)\b/, 'Pressage'],
    [/\b(?:affine[es]* \d+ mois|\d+ mois d affinage)\b/, 'Affinage'],
    [/\b(?:friture industrielle|frits? industriellement|frites? industriellement)\b/, 'Friture industrielle'],
    [/\b(?:reconstitution industrielle|reconstitue[es]* industriellement)\b/, 'Reconstitution industrielle'],
    [/\b(?:deshydrate[es]*|deshydratation)\b/, 'Déshydratation'],
    [/\b(?:mise? en conserve|en conserve)\b/, 'Mise en conserve'],
    [/\b(?:thermise[es]*|thermisation)\b/, 'Thermisation'],
    [/\b(?:prefrit[es]*|prefriture)\b/, 'Préfriture'],
    [/\b(?:uht|ultra haute temperature)\b/, 'Traitement UHT'],
    [/\b(?:pasteurise[es]*|pasteuri[sz]ed|pasteurisation)\b/, 'Pasteurisation'],
    [/\b(?:partiellement hydrogene[es]*|partially hydrogenated|hydrogenation partielle)\b/, 'Hydrogénation partielle'],
    [/\b(?:totalement hydrogene[es]*|fully hydrogenated|hydrogenation totale)\b/, 'Hydrogénation totale'],
    [/\b(?:raffine[es]*|refined|raffinage)\b/, 'Raffinage'],
    [/\b(?:surgele[es]*|surgelation|deep frozen)\b/, 'Surgélation'],
    [/\b(?:sous vide|vacuum packed)\b/, 'Mise sous vide'],
    [/\b(?:en poudre|powdered|milk powder)\b/, 'Forme en poudre'],
    [/\b(?:fermente[es]*|fermented|fermentation)\b/, 'Fermentation'],
    [/\b(?:seche[es]*|dried)\b/, 'Séchage']
  ];

  // Un seul parcours, même pour une liste très imbriquée ou mal refermée.
  function decoupe(source) {
    const morceaux = [];
    let debut = 0, profondeur = 0;
    for (let i = 0; i < source.length; i++) {
      const c = source[i];
      if ('([{'.includes(c)) profondeur++;
      if (')]}'.includes(c) && profondeur) profondeur--;
      if (profondeur || !',;•\n.'.includes(c)) continue;
      if ((c === ',' || c === '.') && /\d/.test(source[i-1]) && /\d/.test(source[i+1])) continue;
      morceaux.push(source.slice(debut, i));
      debut = i + 1;
    }
    morceaux.push(source.slice(debut));
    return morceaux.map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  // Lecture éditoriale. Aucun effet n’est additionné au rang de la recette.
  function influence(base,famille) {
    if (/\b(?:sans|ni|aucun|pas|without|no|free)\b/.test(base)) return;
    if (/^sirop de glucose fructose\b/.test(base)) return 'Plafond F';
    if (/^aromes? artificiels?\b/.test(base)) return 'Plafond D';
    if (/^(?:colorants?|edulcorants?) artificiels?\b/.test(base)) return 'Plafond F';
    if (/^huiles? de (?:colza|soja|tournesol|sesame|lin|pepins de raisin|mais|arachide)\b|^(?:rapeseed|canola|sunflower) oil\b/.test(base))
      return 'Défavorable · huile de graines';
    if (famille==='Céréale'||/^(?:farines? de (?:ble|froment|seigle|riz|mais)|wheat flour|rye flour)\b/.test(base))
      return 'Défavorable · céréale';
    if (famille==='Sucrant') return 'Défavorable si ajouté';
    if (famille==='Graine') return 'Défavorable · graine';
    if (famille==='Sel') return 'Neutre';
    if (famille==='Épices') return 'Légèrement défavorable';
    if (['Émulsifiant','Conservateur','Additif','Colorant','Édulcorant'].includes(famille)) return 'Selon la substance';
    if (famille==='Lipides') return 'Selon l’origine et le procédé';
    if (famille==='Laitier') return 'Selon le traitement du lait';
    if (famille==='Arôme') return /\bnaturel[s]?\b/.test(base)?'Effet non isolé':'Type à vérifier';
  }
  const effets={
    'Pressage':'La pasteurisation reste à vérifier',
    'Extraction à froid':'Vérifie aussi la qualité de l’huile',
    'Affinage':'Le traitement du lait reste à vérifier',
    'Traitement UHT':'Très défavorable selon la famille',
    'Pasteurisation':'Défavorable selon la famille',
    'Raffinage':'Défavorable selon la matière première',
    'Friture industrielle':'Plafond D',
    'Reconstitution industrielle':'Plafond F',
    'Mise sous vide':'Neutre',
    'Surgélation':'Neutre sans ajout',
    'Mise en conserve':'Un à deux rangs de moins selon la recette',
    'Hydrogénation partielle':'Z pour la graisse seule. Effet sur une recette à préciser.'
  };
  function decrire(nom) {
    const base = normalise(nom.split(/[(\[{]/, 1)[0].replace(/^\d+(?:[,.]\d+)?\s*%\s*/, ''));
    const regle = familles.find(([motif]) => motif.test(base));
    if (regle) return {nom, famille:regle[1], detail:regle[2], influence:influence(base,regle[1])};
    const ouverture = nom.search(/[(\[{]/);
    if (ouverture >= 0 && /[,;]/.test(nom.slice(ouverture))) {
      return {nom, famille:'Composé', detail:'Les composants indiqués entre parenthèses ou crochets font partie de cet ingrédient.'};
    }
    return {nom, famille:'À préciser', detail:'La fonction exacte de cet ingrédient reste à préciser.'};
  }

  function analyse(fiche) {
    const ingredients = [], procedes = [];
    const reperes = new Set();
    const nettoyer = s => s.replaceAll('_', '').replace(/\bu\.h\.t\.?/gi, 'UHT');
    function relever(indice) {
      const mots = normalise(indice);
      if (/\b(?:sans|non|pas|aucune?|ni|no|not|without|free)\b/.test(mots)) return;
      for (const [motif, nom] of traitements) {
        if (!reperes.has(nom) && motif.test(mots)) {
          procedes.push({nom, indice});
          reperes.add(nom);
        }
      }
      const indetermine = 'Hydrogénation de type non précisé';
      if (/\b(?:hydrogene[es]*|hydrogenated|hydrogenation)\b/.test(mots)
          && !/\b(?:partiellement|totalement|partially|fully|partielle|totale)\b/.test(mots)
          && !reperes.has(indetermine)) {
        procedes.push({nom:indetermine, indice});
        reperes.add(indetermine);
      }
    }
    relever(nettoyer(texte(fiche?.name).slice(0, 240)));
    const source = nettoyer(texte(fiche?.ingredients).slice(0, 5000))
      .replace(/^\s*(?:ingr[ée]dients?|composition)\b\s*:?\s*/i, '').trim();
    const avertissement = source.search(/\b(?:peut (?:aussi |[ée]galement )?contenir\b|(?:sans |aucune? |pas de )?traces? (?:[ée]ventuelles? )?(?:de\b|d['’]|of\b)|traces?\s*:|may (?:also )?contain\b)/i);
    const traces = avertissement < 0 ? '' : source.slice(avertissement).trim();
    const recette = avertissement < 0 ? source : source.slice(0, avertissement);
    for (const morceau of decoupe(recette)) {
      const mots = normalise(morceau);
      if (!mots || /^(?:sans|aucune?|ni|dont sucres|contient des sucres naturellement|without|no|contains no|sugar free|preservative free)\b/.test(mots)) continue;
      relever(morceau);
      if (/^(?:(?:conditionne|emballe|mis) sous vide|vacuum packed|produit (?:pasteurise|surgele|fermente))\b/.test(mots)) continue;
      const item=decrire(morceau);
      const contenu=morceau.match(/[(\[{](.*)[)\]}]/);
      if(contenu&&/[,;•]/.test(contenu[1])){
        item.composants=decoupe(contenu[1]).map(decrire);
      }
      ingredients.push(item);
    }
    return {ingredients, procedes, traces};
  }
  // Comparaison descriptive seulement. Aucun ingrédient n'est retiré pour
  // tenter d'obtenir un rang. Garder les mentions dans leur composant.
  function compare(fiche,famille){
    const liste=analyse(fiche).ingredients;
    const items=[];
    for(const item of liste){
      const parentName=item.nom.split(/[(\[{]/,1)[0].trim();
      if(/\b(?:sans|non|aucune?|ni|pas|no|not|without|free|traces?|peut contenir)\b/.test(normalise(parentName)))continue;
      for(const part of [item,...(item.composants||[])]){
        const nom=part.nom.split(/[(\[{]/,1)[0].trim();
        const mots=normalise(nom.replace(/^\d+(?:[,.]\d+)?\s*%\s*/,''));
        if(!mots||/\b(?:sans|non|aucune?|ni|pas|no|not|without|free|traces?|peut contenir)\b/.test(mots))continue;
        items.push({nom,mots,parent:part===item?'':parentName});
      }
    }
    const match=motif=>items.find(i=>motif.test(i.mots));
    const sucre=match(/^(?:sucre(?! naturellement)|saccharose|dextrose|sirop de (?:sucre|glucose|fructose))\b/);
    const ajout=match(/^(?:aromes?|edulcorants?|colorants?|conservateurs?|emulsifiants?|lecithines?|epaississants?|stabilisants?|amidon|texturant|correcteur d acidite|acidifiants?)\b/);
    function ecart(titre,raison,...indices){
      const preuves=[...new Set(indices.filter(Boolean))].slice(0,3).map(({nom,parent})=>({nom,parent}));
      return {titre,raison,preuves};
    }
    if(famille==='Pain de mie'){
      const ble=match(/^farines? (?:complete |semi complete )?de (?:ble|froment)\b/);
      if(!ble)return;
      const huile=match(/^huile de (?:tournesol|colza|soja)\b/);
      const mention=fiche.name.match(/\bsans\s+sucres?\s+ajout[ée]s?\b/i);
      if(mention)return ecart(sucre?'Deux mentions à vérifier':'Pain annoncé sans sucres ajoutés',
        sucre?'Le nom annonce une recette sans sucres ajoutés. Vérifie la liste sur le paquet avant de corriger la fiche.':
          'Les pains de mie classés contiennent du sucre ajouté. Cette mention sur le paquet change la comparaison.',
        {nom:mention[0],parent:'Nom du produit'},sucre,ble);
      if(!sucre||!huile)return ecart('Recette à vérifier',
        'Pour comparer ce pain aux recettes industrielles, vérifie '+(!sucre&&!huile?'le sucre ajouté et l’huile de graines':!sucre?'le sucre ajouté':'l’huile de graines')+
        '. Un ingrédient non repéré peut être présent.',ble,huile,sucre);
      if(ajout)return ecart('Pain de mie avec ajouts',
        'Blé, sucre et huile de graines sont repérés. Il reste à vérifier les autres ingrédients et la fabrication de ce pain.',sucre,huile,ajout);
    }
    if(famille==='Yaourts'){
      const lait=match(/^(?:lait(?! (?:de coco|de soja|d amande|d avoine|de riz))|yaourt|ferments? lactiques?)\b/);
      const fruit=match(/^(?:preparations? (?:a base de |de |aux )?fruits?|fraises?|framboises?|myrtilles?|peches?|abricots?|mangues?|bananes?)\b/);
      if(lait&&(sucre||fruit||ajout))return ecart('Un écart avec le yaourt nature',
        'Le repère du yaourt nature couvre le lait, les ferments et certaines variantes enrichies. Ces ajouts changent la recette.',sucre,fruit,ajout);
    }
    if(famille==='Jus et nectars'){
      const jus=match(/^(?:pur )?jus\b/);
      const autre=match(/^(?:(?:jus (?:concentre )?de )?(?:carottes?|betteraves?|gingembre|tomates?|celeri)|puree|pulpe|sirop)\b/);
      if(jus&&(sucre||autre||ajout))return ecart('Autres ingrédients dans le jus',
        'Les jus de référence sont sans sucre ajouté. Seule la vitamine C est prévue comme ajout. Vérifie ces autres composants.',sucre,autre,ajout);
    }
    if(famille==='Poissons'){
      const poisson=match(/^(?:filets? de )?sardines?\b/);
      const garniture=match(/^(?:(?:(?:pulpe|rondelle|zestes?|jus(?: concentre)?) (?:de |d ))?(?:citrons?|olives?|cornichons?|basilic|echalotes?|oignons?|poivrons?|herbes?|carottes?)|huile de soja)\b/);
      const preparation=match(/^(?:filets? de )?sardines? (?:precuites?|frites?|marinees?|fumees?)\b/);
      if(poisson&&(preparation||garniture||sucre||ajout))return ecart('Une autre recette de sardines',
        'Les conserves de référence sont au naturel, à l’huile ou à la tomate simple. Cette préparation en diffère.',preparation,garniture,sucre,ajout);
    }
    if(famille==='Pâtes'){
      const base=match(/^(?:semoule|farine|pate alimentaire|nouilles?)\b/);
      const autre=match(/^(?:puree|pommes? de terre|fecule|soupe|sauce|tofu|proteines? de pois|(?:farine de )?(?:quinoa|lentilles?|pois chiches?|riz)|huile|concentre de tomates?)\b/);
      if(base&&autre&&base!==autre)return ecart('Pâtes à recette composée',
        'Les pâtes simples de référence sont à la semoule de blé dur, parfois complète ou accompagnée d’œufs. Cette recette contient aussi d’autres ingrédients.',autre,base);
    }
    return null;
  }
  globalThis.AncestralyIngredients = {analyse,effets,compare};
  if (typeof module !== 'undefined') module.exports = globalThis.AncestralyIngredients;
})();
