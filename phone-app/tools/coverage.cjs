// Compare deux instantanés de l'application sur le même lot OFF, sans requête réseau.
const {readFileSync}=require('node:fs');
const {join,resolve}=require('node:path');
const {createHash}=require('node:crypto');

function benchmark(rows,root){
  const scan=require(join(root,'scanner.js'));
  const {assessment,recipeHint,recipeGap}=require(join(root,'catalogue.js'));
  const seen=new Set();
  return rows.map(p=>{
    const code=scan.gtin(p.code);
    if(!code||seen.has(code.padStart(13,'0')))throw Error('GTIN invalide ou dupliqué '+p.code);
    seen.add(code.padStart(13,'0'));
    const f=scan.product({status:1,product:p},code);
    if(!f)throw Error('Produit non reconnu '+code);
    const a=assessment(f);
    const confirmations=a.rang?[]:a.choices.filter(c=>assessment({...f,precision:c.valeur}).rang);
    const actionable=confirmations.length>0;
    const status=a.rang?'auto':actionable?'confirmation':a.etat==='methode-a-preciser'?'regle':'attente';
    // Contrôles de sensibilité sur les classements automatiques uniquement.
    const mutations=['','Caramel, '+f.ingredients,f.ingredients+', caramel'];
    const probes=a.rang?mutations:[];
    const stale=confirmations.some(c=>mutations.some(ingredients=>assessment({...f,ingredients,precision:c.valeur}).rang));
    const retained=probes.filter(ingredients=>assessment({...f,ingredients}).rang).length;
    const gap=recipeGap?.(f,a);
    if(gap&&(a.rang||a.choices.length||a.parts||a.blend||!gap.preuves.length))throw Error('Écart incohérent '+code);
    const hint=gap?null:recipeHint?.(f,a);
    if(a.parts&&(hint||a.rang||a.choices.length))throw Error('Décomposition incohérente '+code);
    if(hint&&(a.blend||a.rang||a.choices.length||a.family!==hint.family||hint.evidence.some(w=>!f.ingredients.includes(w))))
      throw Error('Suggestion incohérente '+code);
    return {code,name:f.name,rank:a.rang,status,profile:a.inputs?.produit,family:a.family,confirmationChecks:confirmations.length*mutations.length,stale,
      gap:gap?.titre,mentions:gap?.preuves,suggestion:hint?.label,evidence:hint?.evidence,variant:a.variant,
      oilCount:a.blend?.components.length,seedPercent:a.blend?.seedPercent,
      parts:a.parts?.map(({label,percent})=>({label,percent})),
      confidence:a.confidence,question:a.question,checks:probes.length,retained};
  });
}
function counts(rows,key){
  const totals={};
  for(const row of rows)totals[row[key]??'inconnu']=(totals[row[key]??'inconnu']||0)+1;
  return totals;
}
if(require.main===module){
  const [, , file,baseline]=process.argv;
  if(!file)throw Error('Usage: node tools/coverage.cjs sample.json [dossier-version-précédente]');
  const source=readFileSync(file);
  const rows=JSON.parse(source.toString('utf8').replace(/^\uFEFF/,''));
  if(!Array.isArray(rows)||rows.length!==500)throw Error('500 produits attendus');
  const current=benchmark(rows,resolve(__dirname,'..'));
  const summary={sha256:createHash('sha256').update(source).digest('hex'),total:rows.length,
    withIngredients:rows.filter(p=>(p.ingredients_text_fr||p.ingredients_text||'').trim()).length,
    confirmationChecks:current.reduce((sum,r)=>sum+r.confirmationChecks,0),
    staleConfirmations:current.filter(x=>x.stale).map(x=>x.code),
    diagnostics:counts(current.filter(x=>x.gap),'gap'),
    oilBreakdowns:current.filter(x=>x.oilCount).length,
    breakdowns:current.filter(x=>x.parts).length,
    perturbations:current.reduce((sum,r)=>sum+r.checks,0),
    retainedAfterMutation:current.filter(x=>x.retained).map(x=>x.code),
    current:counts(current,'status'),grades:counts(current.filter(x=>x.rank),'rank'),
    profiles:counts(current.filter(x=>x.rank),'profile'),families:counts(current,'family')};
  if(baseline){
    const previous=benchmark(rows,resolve(baseline));
    const groups=require('./sample08.cjs').groups;
    let offset=0;
    summary.byGroup={};
    for(const [i,key] of groups.entries()){
      const end=offset+(i<2?84:83);
      if(!rows.slice(offset,end).every(p=>p.categories_tags?.includes('en:'+key)))
        throw Error('Les groupes diffèrent du lot produit par sample08.cjs');
      summary.byGroup[key]={previous:counts(previous.slice(offset,end),'status'),current:counts(current.slice(offset,end),'status')};
      offset=end;
    }
    const open=x=>x.status==='attente'||x.status==='regle';
    const blocked=current.filter((x,i)=>open(previous[i]));
    summary.followUp={initial:blocked.length,now:counts(blocked,'status'),
      withHint:blocked.filter(x=>x.suggestion).length,
      hints:counts(blocked.filter(x=>x.suggestion),'suggestion'),
      variants:counts(blocked.filter(x=>x.variant),'variant'),
      withBreakdown:blocked.filter(x=>x.parts).length,
      withOilBreakdown:blocked.filter(x=>open(x)&&x.oilCount).length,
      withGap:blocked.filter(x=>x.gap).length,
      withoutHint:blocked.filter(x=>open(x)&&!x.gap&&!x.suggestion&&!x.parts&&!x.oilCount).length,
      lostConfirmations:current.filter((x,i)=>previous[i].status==='confirmation'&&open(x)).map(x=>x.code)};
    summary.previous=counts(previous,'status');
    summary.previousStaleConfirmations=previous.filter(x=>x.stale).map(x=>x.code);
    const newChoices=current.filter((x,i)=>open(previous[i])&&x.status==='confirmation');
    summary.newConfirmationChecks=newChoices.reduce((sum,r)=>sum+r.confirmationChecks,0);
    summary.staleNewConfirmations=newChoices.filter(x=>x.stale).map(x=>x.code);
    summary.added=current.filter((x,i)=>x.rank&&!previous[i].rank).length;
    summary.changed=current.filter((x,i)=>previous[i].rank&&previous[i].rank!==x.rank).map(x=>x.code);
  }
  if(process.argv[4])require('node:fs').writeFileSync(process.argv[4],JSON.stringify({summary,current},null,2)+'\n');
  console.log(JSON.stringify(summary,null,2));
}
module.exports={benchmark};
