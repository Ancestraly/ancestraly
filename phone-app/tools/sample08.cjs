'use strict';
// Hors APK. Usage : node tools/sample08.cjs <dossier des six réponses JSON OFF>
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {gtin} = require('../scanner.js');

const groups = ['pastas','yogurts','canned-sardines','sliced-breads','vegetable-oils','fruit-juices'];
const fields = 'code,product_name_fr,product_name,brands,ingredients_text_fr,ingredients_text,categories_tags,quantity,labels,countries_tags,origins,last_modified_t';
const url = group => 'https://world.openfoodfacts.org/api/v2/search?countries_tags=en:france&categories_tags=en:' + group +
  '&fields=' + fields + '&page_size=100&page=1&sort_by=unique_scans_n';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function select(pages) {
  const seen = new Set(), sample = [], counts = {};
  groups.forEach((g,i) => {
    const goal = i < 2 ? 84 : 83;
    counts[g] = 0;
    for (const p of pages[g].products) {
      const code = gtin(p.code);
      if (!code || code !== p.code || seen.has(code.padStart(13,'0'))) continue;
      if (!p.categories_tags?.includes('en:'+g) || !p.countries_tags?.includes('en:france')) continue;
      if (!p.product_name_fr?.trim() || !p.ingredients_text_fr?.trim()) continue;
      seen.add(code.padStart(13,'0'));
      sample.push(p);
      if (++counts[g] === goal) break;
    }
    if (counts[g] !== goal) throw Error('Effectif insuffisant pour '+g);
  });
  return {sample, counts};
}

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir) {
    for (const g of groups) console.log(g+'.json',url(g));
  } else {
    const sources = {}, pages = {};
    for (const g of groups) {
      const raw = fs.readFileSync(path.join(dir,g+'.json'));
      sources[g] = {url:url(g), sha256:sha256(raw)};
      pages[g] = JSON.parse(raw);
    }
    const {sample, counts} = select(pages);
    const out = JSON.stringify(sample,null,2)+'\n';
    const report = {source:'Contributeurs Open Food Facts · ODbL · https://world.openfoodfacts.org/data',
      sources, counts, sha256:sha256(out)};
    fs.writeFileSync(path.join(dir,'sample.json'),out);
    fs.writeFileSync(path.join(dir,'sample-sources.json'),JSON.stringify(report,null,2)+'\n');
    console.log(counts, sample.length, report.sha256);
  }
}
module.exports = {select, groups, url};
