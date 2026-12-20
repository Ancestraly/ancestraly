'use strict';
const fs = require('node:fs');
const path = require('node:path');
const reference = require('../../referentiel/controle-v0.1.json');

// Un identifiant stable par décision éditoriale, dans l’ordre des familles
// du référentiel. Les autres cas du même libellé enrichissent la recherche.
const families = {
  'Viandes': 'boeuf-herbe boeuf-mixte boeuf-intensif poulet-industriel',
  'Poissons et fruits de mer': `sardine-sauvage maquereau-sauvage saumon-sauvage huitres moules cabillaud-sauvage
    crevettes-sauvages thon-sauvage saumon-qualite saumon-industriel crevettes-industrielles sardines-naturel
    thon-naturel sardines-olive sardines-tomate sardines-tournesol poisson-pane surimi`,
  'Œufs': `oeuf-paturage oeuf-fermier oeuf-bio oeuf-plein-air oeuf-sol oeuf-cage oeuf-caille oeuf-canard
    oeuf-liquide blanc-liquide oeuf-poudre`,
  'Produits laitiers': `lait-cru-herbe lait-cru lait-pasteurise lait-uht lait-ecreme-uht kefir-cru
    yaourt-cru-entier yaourt-cru-demi yaourt-cru-ecreme yaourt-pasteurise yaourt-enrichi yaourt-fruits skyr
    fromage-blanc fromage-cru fromage-thermise fromage-pasteurise fromage-fondu beurre-cru-herbe
    beurre-cru beurre-pasteurise creme-crue ghee dessert-lacte`,
  'Fruits': `mangue papaye banane-mure orange mandarine pasteque melon ananas noix-coco raisin pomme poire
    peche fraise kiwi cerise figue avocat dattes fruits-seches jus-frais compote pur-jus jus-multifruit jus-vitamine-c jus-concentre fruits-sirop nectar-sucre`,
  'Tubercules et racines': `patate-douce igname pomme-de-terre manioc taro topinambour pomme-de-terre-surgelee
    puree-industrielle puree-flocons frites-prefrites chips-classiques chips-reconstituees`,
  'Autres végétaux': `concombre courgette courge tomate-mure poivron aubergine carotte betterave radis oignon
    ail asperge poireau laitue epinards blettes kale chou-blanc choux-bruxelles brocoli chou-fleur choucroute`,
  'Céréales et pains': 'pates-ble pates-oeufs pates-ble-complet pain-mie-industriel-ble pain-mie-industriel-complet pain-mie-multicereales corn-flakes-sucres cereales-chocolatees flocons-avoine',
  'Légumineuses': `haricots-verts pois-mange-tout petits-pois lentilles-vertes lentilles-corail pates-lentilles
    pois-chiches haricots-rouges haricots-blancs haricots-noirs feves cacahuetes soja edamame tofu tempeh
    miso houmous beurre-cacahuete soja-texture steak-vegetal`,
  'Graines, noix et pseudo-céréales': `tournesol courge-graines chia lin sesame chanvre tahini macadamia
    chataigne noisette noix-grenoble pecan noix-bresil pistache amande cajou pignons puree-amandes quinoa
    sarrasin amarante`,
  'Matières grasses': `suif-herbe moelle-herbe suif graisse-agneau graisse-canard graisse-oie graisse-poulet
    saindoux-plein-air saindoux-raffine huile-olive huile-coco huile-avocat huile-palme huile-macadamia
    huile-olive-raffinee huile-coco-raffinee huile-palme-raffinee huile-noix huile-lin huile-sesame huile-colza
    huile-tournesol huile-arachide huile-soja huile-mais huile-pepins-raisin huile-coton huile-noix-raffinee
    melange-huiles-graines-raffinees melange-huiles-graines-vierges margarine melange-tartiner graisse-hydrogenee-partielle`,
  'Sucres et confiseries': `miel-rayon miel-brut miel-chauffe miel-pasteurise sirop-erable sucre-canne-complet
    sucre-coco sirop-agave sucre-roux sucre-blanc sirop-glucose-fructose chocolat-noir-100 chocolat-noir-85
    chocolat-noir-70 chocolat-lait chocolat-blanc nutella tartiner-lactoserum kinder-bueno bonbons-industriels
    barres-chocolatees`,
  'Boissons': `eau-robinet-non-filtree eau-robinet-filtree eau-bouteille-verre eau-bouteille-plastique
    eau-source eau-minerale eau-gazeuse the-vert the-noir the-matcha biere vin spiritueux champagne cocktail-alcoolise`
};

function keywords({id, entrees: e}) {
  return [id.replaceAll('-', ' '), e.produit.replaceAll('-', ' '), e.familleBotanique, e.partieConsommee,
    e.groupeCulinaire, e.espece, e.ration === 'herbe' && 'herbe grass fed grass-fed',
    e.produit === 'huile' && 'huile ' + e.matierePremiere,
    id === 'ghee' && 'beurre clarifié', id === 'poulet-industriel' && 'volaille',
    ['boeuf','cote-de-boeuf','poulet'].includes(e.produit) && 'viande'];
}

function buildLibrary(ref = reference) {
  const decided = new Map();
  const groups = new Map();
  for (const c of ref.cas) {
    if (c.attendu.etat !== 'decide') continue;
    decided.set(c.id, c);
    if (!groups.has(c.libelle)) groups.set(c.libelle, []);
    groups.get(c.libelle).push(c);
  }
  const items = [];
  for (const [kind, ids] of Object.entries(families)) {
    for (const id of ids.split(/\s+/)) {
      const c = decided.get(id);
      if (!c) throw new Error('Repère absent ou non décidé : ' + id);
      const variants = groups.get(c.libelle);
      if (!variants) throw new Error('Repère déjà inclus : ' + id);
      groups.delete(c.libelle);
      const aliases = [...new Set(variants.flatMap(keywords).filter(Boolean))].join(' ');
      const alternativesEntrees = variants.filter(v => v.id !== id).map(v => v.entrees);
      const item = {id:'ref-' + id, name:c.libelle, kind, library:true, entrees:c.entrees, alternativesEntrees, aliases};
      if (c.source) {
        item.source = c.source;
        item.consultation = c.consultation;
        if (c.marche) item.marche = c.marche;
      }
      items.push(item);
    }
  }
  if (groups.size) throw new Error('Décisions sans famille : ' + [...groups.keys()].join(', '));
  return {version:ref.version, items};
}

function render() {
  const {version, items} = buildLibrary();
  return `// Généré par node tools/build_library.cjs depuis le référentiel alimentaire.
(function () {
  'use strict';
  const library = {version:${JSON.stringify(version)}, items:[
${items.map(item => '    ' + JSON.stringify(item)).join(',\n')}
  ]};
  if (typeof module !== 'undefined') module.exports = library;
  else globalThis.AncestralyLibrary = library;
})();
`;
}

if (require.main === module) fs.writeFileSync(path.join(__dirname, '../library.js'), render());
module.exports = {buildLibrary, render};
