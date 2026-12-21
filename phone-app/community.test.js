const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

// Exercer les gestionnaires avec un stockage isolé et sans navigateur.
function launch(storage = new Map()) {
  const nodes = new Map();
  function element(selector) {
    if (!nodes.has(selector)) nodes.set(selector, {
      value: '', dataset: {}, setAttribute(k,v) {this[k]=v}, addEventListener() {}, scrollIntoView() {},
      replaceChildren(child) {this.child=child},
      classList: {add() {}, remove() {}},
      showModal() { this.open = true; }, close() { this.open = false; }
    });
    return nodes.get(selector);
  }
  const context = vm.createContext({
    AbortController,
    window: {addEventListener() {}}, location: {hash: '#forum'}, setTimeout() {}, clearTimeout() {},
    document: {body: element('body'), querySelector: element, querySelectorAll: () => [], addEventListener() {}},
    localStorage: {getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v)}
  });
  const run = script => vm.runInContext(script,context);
  for (const file of ['grading.js','food-facts.js','recipe-ai.js','library.js','catalogue.js','aliments.js','ingredients.js','scanner.js','vision.js','label-text.js','label-reader.js','capture.js','app.js']) run(readFileSync(join(__dirname,file),'utf8'));
  function submit(selector,values) {
    const elements = Object.fromEntries(Object.entries(values).map(([k,value]) => [k,{value}]));
    element(selector).onsubmit({preventDefault() {}, target: {elements}});
  }
  return {run,submit,element};
}

test('L’accueil conserve ses quatre raccourcis et les découvertes après une consultation', () => {
  const {run} = launch();
  for (const id of [null,'fruit','orange','yaourt','miel']) {
    if (id) run(`visit(get('${id}'))`);
    const home = run('homeScreen()');
    const links = [...home.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(links.slice(0,5),['classement/bruts','historique','recos','classement','recherche']);
    assert.match(home,/À explorer/);
    assert.equal(home.includes('Vus récemment'),Boolean(id));
    assert.equal(home.includes('1 alternative'),Boolean(id));
    const items = [...home.matchAll(/data-inspect="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(items).size,4+run('data.history.length'));
    assert.equal(items.length,new Set(items).size);
  }
});

test('Un produit réel rejoint les favoris et l’historique sans devenir un exemple noté', async () => {
  const storage=new Map();
  const {run,element}=launch(storage);
  run(`location.hash="#scanner"; navigate();
    fetch=async()=>({ok:true,json:async()=>({source:'network',payload:{status:1,product:{
       code:'3017620422003',product_name_fr:'Crème <test>',ingredients_text:'lait & sucre'}}})})`);
  await run('lookup("3017620422003")');
  assert.match(element('dialog').innerHTML,/Crème &lt;test&gt;/);
  assert.match(element('dialog').innerHTML,/En attente/);
  run('actions.like()');
  const next=launch(storage);
  assert.equal(next.run('data.likes[0]'),'off-3017620422003');
  assert.equal(next.run('data.history[0]'),'off-3017620422003');
  assert.match(next.run('homeScreen()'),/Crème &lt;test&gt;/);
  assert.equal(next.run('alternatives(data.history).length'),0);
  next.run('let calls=0;fetch=async()=>{calls++;throw Error("offline")}');
  await next.run('lookup("3017620422003")');
  assert.equal(next.run('calls'),0);
  assert.match(next.element('dialog').innerHTML,/Fiche enregistrée/);
  await next.run('lookup("3017620422003",true)');
  assert.equal(next.run('calls'),1);
  assert.match(next.element('dialog').innerHTML,/Actualisation impossible/);
  await next.run('lookup("96385074")');
  assert.match(next.element('dialog').innerHTML,/Recherche indisponible/);
});

test('Une absence confirmée ouvre la contribution sans inventer de fiche',async()=>{
  const {run,element}=launch();
  run('fetch=async()=>({ok:true,json:async()=>({payload:{status:0}})})');
  await run('lookup("96385074")');
  assert.match(element('dialog').innerHTML,/Proposer cet aliment/);
  assert.equal(run('data.history.length'),0);
});

test('Le même code produit est réévalué après actualisation et dans les listes',async()=>{
  const {run,element}=launch();
  run(`let composition='Semoule de BLÉ dur. Peut contenir des traces de SOJA et de MOUTARDE.';
    fetch=async()=>({ok:true,json:async()=>({source:'network',payload:{status:1,product:{
       code:'8076800195057',product_name_fr:'Spaghetti n°5',ingredients_text_fr:composition}}})})`);
  await run('lookup("8076800195057")');
  assert.match(element('dialog').innerHTML,/Rang D"/);
  assert.match(element('dialog').innerHTML,/Semoule de blé dur/);
  run('actions.like();location.hash="#classement/scans";navigate()');
  assert.match(element('.list').innerHTML,/Rang D"/);
  await run('composition="Semoule de blé dur, œufs";lookup("8076800195057",true)');
  assert.match(element('dialog').innerHTML,/Rang D"/);
  assert.match(element('dialog').innerHTML,/œufs dans la recette/);
  await run('composition="Semoule de blé dur, œufs, sauce tomate";lookup("8076800195057",true)');
  assert.match(element('dialog').innerHTML,/En attente/);
  assert.doesNotMatch(element('.list').innerHTML,/Rang D"/);
  assert.equal(run("data.likes.length"),1);
});

test('Une précision locale est réversible et expire si la fiche change',async()=>{
  const storage=new Map(),{run,element}=launch(storage);
  run(`let composition='Eau de source';
    fetch=async()=>({ok:true,json:async()=>({source:'network',payload:{status:1,product:{
      code:'3274080005003',product_name_fr:'Eau de source',ingredients_text:composition}}})})`);
  await run('lookup("3274080005003")');
  assert.match(element('dialog').innerHTML,/Bouteille en verre/);
  assert.equal(run('foodRank(selected)'),'?' );
  run('actions.clarify({dataset:{value:"verre"}})');
  assert.match(element('.analysisPanel').outerHTML,/Rang A"/);
  assert.equal(launch(storage).run('foodRank(get("off-3274080005003"))'),'A');
  run('actions.clarify({dataset:{}})');
  assert.equal(run('foodRank(selected)'),'?' );
  run('actions.clarify({dataset:{value:"plastique"}})');
  await run('lookup("3274080005003",true)');
  assert.equal(run('foodRank(selected)'),'B');
  await run('composition="Eau de source, arôme";lookup("3274080005003",true)');
  assert.equal(run('selected.precision'),undefined);
  assert.equal(run('foodRank(selected)'),'?' );
});

test('Le scanner est au centre et les thèmes suivis ouvrent les mêmes fils dans le forum', () => {
  const storage = new Map();
  const {run,element} = launch(storage);
  const links = [...element('nav').innerHTML.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(links,['accueil','communaute','scanner','forum','profil']);
  run('communityClick({dataset:{follow:"Recettes"}})');
  const next=launch(storage);
  next.run('communityClick({dataset:{topic:"Suivis"}})');
  assert.match(next.run('forumScreen()'),/data-thread="yaourt"/);
  assert.doesNotMatch(next.run('forumScreen()'),/data-thread="miel"/);
  next.run('communityClick({dataset:{follow:"Recettes"}})');
  assert.match(next.run('forumScreen()'),/Choisir les thèmes/);
});

test('Communauté permet de reprendre les anciens signalements et les quatre types de contribution', () => {
  const old={likes:[],history:[],reports:[{id:'miel',topic:'Autre',note:'Avant'}]};
  const storage=new Map([['ancestraly-demo-v1',JSON.stringify(old)]]);
  const {run,submit,element}=launch(storage);
  run('location.hash="#communaute";navigate();communityClick({dataset:{edit:"0"}})');
  assert.match(element('dialog').innerHTML,/Avant/);
  submit('#contribution',{subject:'miel',note:'Après',topic:'Autre'});
  for(const kind of ['food','fix','origin','idea']){
    run(`contribute('${kind}')`);
    submit('#contribution',{subject:['fix','origin'].includes(kind)?'boeuf':'<titre>',note:'<exemple>'});
  }
  const next=launch(storage);
  assert.equal(next.run('data.reports.length'),5);
  assert.equal(next.run('data.reports[0].note'),'Après');
  assert.equal(next.run('data.reports[3].id'),'boeuf');
  assert.equal(next.run('data.history.length'),0);
  const html=next.run('communityScreen()');
  assert.match(html,/&lt;titre&gt;/);
  assert.doesNotMatch(html,/data-thread/);
  assert.ok(html.indexOf('href="#forum"')>html.lastIndexOf('data-edit'));
  next.run('communityClick({dataset:{discard:"4"}})');
  assert.equal(next.run('data.reports.length'),4);
});

test('Un fil et sa réponse restent lisibles après relance et le texte reste échappé', () => {
  const storage = new Map();
  const {run,submit,element} = launch(storage);
  run('compose()');
  submit('#newTopic',{subject:'Test <miel>',body:'Mon message',topic:'Recettes'});
  assert.match(element('.list').innerHTML,/Test &lt;miel&gt;/);
  run('thread(local.posts[0].id)');
  submit('#answer',{reply:'Mon avis <b>ici</b>'});
  const next = launch(storage);
  next.run('thread(local.posts[0].id)');
  assert.match(next.element('dialog').innerHTML,/Mon avis &lt;b&gt;ici&lt;\/b&gt;/);
  assert.equal(next.run('local.posts.length'),1);
});

test('Le vote est réversible et le profil conserve les fils enregistrés', () => {
  const storage = new Map();
  const {run} = launch(storage);
  run('const post=allPosts()[0]; const vote=()=>communityClick({dataset:{vote:post.id,value:"1"}})');
  const score = run('tally(post)');
  assert.equal(run('vote(); tally(post)'),score+1);
  assert.equal(run('vote(); tally(post)'),score);
  run('communityClick({dataset:{pin:post.id}})');
  assert.equal(launch(storage).run('local.pins[0]'),run('post.id'));
});

test('La migration conserve les favoris et les notifications lues restent lues', () => {
  const storage = new Map([['ancestraly-demo-v1',JSON.stringify({likes:['miel'],history:[],reports:[]})]]);
  const {run} = launch(storage);
  run('actions.readAll()');
  const next = launch(storage);
  assert.equal(next.run('data.likes[0]'),'miel');
  assert.ok(next.run('notices().every(n=>local.read.includes(n.key))'));
  next.run('visit(foods.find(f=>alternatives([f.id]).length))');
  assert.ok(next.run('notices().some(n=>n.route==="recos"&&!local.read.includes(n.key))'));
});

test('La confirmation ouvre la fiche générique sans inventer une variété ni une note',()=>{
  const storage=new Map(), {run,element}=launch(storage);
  run('location.hash="#scanner"; navigate(); actions.foodMode(); confirmFood(get("raw-948"))');
  assert.equal(run('data.history.length'),0);
  assert.match(element('dialog').innerHTML,/Confirmer et voir la fiche/);
  assert.doesNotMatch(element('dialog').innerHTML,/Gala|Score ancestral/);
  run('choose(get("raw-948"))');
  const confirmed=element('dialog').innerHTML;
  assert.match(confirmed,/Rang A"/);
  assert.doesNotMatch(confirmed,/Gala|\/10/);
  run('actions.like()');
  const fresh=launch(storage);
  assert.equal(fresh.run('data.likes[0]'), 'raw-948');
  assert.equal(fresh.run('data.history[0]'), 'raw-948');
  fresh.run('choose(get("raw-948")); actions.like(); details()');
  assert.equal(fresh.element('dialog').innerHTML,confirmed);
  assert.match(fresh.run('homeScreen()'),/Pomme/);
});

test('Le changement de mode annule une analyse et ignore la photo en attente', async()=>{
  const {run,element}=launch();
  run(`location.hash="#scanner";navigate();actions.foodMode();
    var resolveBitmap,closed=false;
    globalThis.createImageBitmap=()=>new Promise(r=>resolveBitmap=r);
    var pending=capture.photo({size:12});
    actions.barcodeMode();
    resolveBitmap({close(){closed=true}})`);
  await run('pending');
  assert.equal(run('closed'),true);
  assert.equal(element('#scanTitle').textContent,'Scanner un produit');
  assert.equal(element('[data-action="searchFood"]').hidden,true);
  assert.equal(run('data.history.length'),0);
});

test('Pain de mie avec photo, traces séparées, formulation incomplète et visuel filtré',async()=>{
  const {run,element}=launch();
  run(`fetch=async()=>({ok:true,json:async()=>({source:'network',payload:{status:1,product:{
    code:'3228857000852',product_name_fr:'Pain de mie 100% mie nature',brands:'Harrys',quantity:'500g',
    ingredients_text_fr:'Farine de BLÉ 62,5%, eau, sucre, huile de colza. Peut contenir du lait en poudre.',
    image_front_url:'https://images.openfoodfacts.org/images/products/322/885/700/0852/front_fr.270.400.jpg'
  }}})})`);
  await run('lookup("3228857000852")');
  const html=element('dialog').innerHTML;
  assert.match(html,/front_fr\.270\.400\.jpg/);
  assert.match(html,/Règle en attente/);
  assert.doesNotMatch(html,/Repère correspondant/);
  assert.match(html,/Harrys/);
  assert.match(html,/500g/);
  assert.match(html,/Ingrédients <span>4/);
  assert.match(html,/class="traces">Peut contenir/);
  assert.doesNotMatch(html,/Forme en poudre/);
  assert.equal(run('foodRank(selected)'),'?' );
  assert.doesNotMatch(run('selected.image=selected.imageThumb="https://invalid.invalid/track"; thumb(selected)'),/<img/);
});

test('Code absent, saisie privée, échappement, réouverture et récupération de la fiche publique',async()=>{
  const storage=new Map();
  const {run,submit,element}=launch(storage);
  run('fetch=async()=>({ok:true,json:async()=>({payload:{status:0}})})');
  await run('lookup("96385074")');
  assert.match(element('dialog').innerHTML,/Créer ma fiche/);
  run('actions.newProduct({dataset:{gtin:"96385074"}})');
  submit('#productForm',{name:'Pain de mie <br>',kind:'" & <img>',size:'',ingredients:'Lait pasteurisé, <script>.'});
  const html=element('dialog').innerHTML;
  assert.doesNotMatch(html,/<script>|<img>|Open Food Facts/);
  assert.match(html,/Pasteurisation/);
  assert.match(html,/Fiche personnelle/);
  const next=launch(storage);
  next.run('fetch=async()=>{throw Error("offline")}');
  await next.run('lookup("96385074")');
  assert.match(next.element('dialog').innerHTML,/Pain de mie &lt;br&gt;/);
  next.run(`fetch=async()=>({ok:true,json:async()=>({payload:{status:1,product:{
    code:'96385074',product_name_fr:'Spaghetti',quantity:'250 g',ingredients_text_fr:'Semoule de BLÉ dur.'
  }}})})`);
  await next.run('lookup("96385074",true)');
  assert.equal(next.run('selected.size'),'250 g');
  assert.equal(next.run('selected.name'),'Pain de mie <br>');
  assert.equal(next.run('data.history.length'),1);
  next.run('actions.editProduct()');
  assert.match(next.element('dialog').innerHTML,/Rétablir la fiche/);
  next.run('actions.undoProduct()');
  assert.equal(next.run('selected.name'),'Spaghetti');
  assert.equal(next.run('foodRank(selected)'),'D');
});

test('Une modification locale recalcule le rang et ne masque pas les autres mises à jour',async()=>{
  const {run,submit}=launch();
  run(`let quantite='250 g';
    fetch=async()=>({ok:true,json:async()=>({payload:{status:1,product:{code:'8076800195057',
      product_name_fr:'Spaghetti',brands:'Test',quantity:quantite,ingredients_text_fr:''}}})})`);
  await run('lookup("8076800195057")');
  assert.equal(run('foodRank(selected)'),'?' );
  run('actions.editProduct()');
  submit('#productForm',{name:'Spaghetti',kind:'Test',size:'250 g',ingredients:'Semoule de blé dur.'});
  assert.equal(run('foodRank(selected)'),'D');
  await run('quantite="500 g";lookup("8076800195057",true)');
  assert.equal(run('selected.size'),'500 g');
  assert.equal(run('foodRank(selected)'),'D');
  run('actions.undoProduct()');
  assert.equal(run('foodRank(selected)'),'?' );
  assert.equal(run('selected.size'),'500 g');
});

test('Les chips changent de recette sans hériter de la confirmation du paquet précédent',async()=>{
  const {run,element}=launch();
  run(`let recette='Pommes de terre, huile de colza, sel';
    fetch=async()=>({ok:true,json:async()=>({payload:{status:1,product:{
      code:'96385074',product_name_fr:'Chips',ingredients_text_fr:recette}}})})`);
  await run('lookup("96385074")');
  assert.match(element('dialog').innerHTML,/tranches entières/);
  run('actions.clarify({dataset:{value:"tranches"}})');
  assert.equal(run('foodRank(selected)'),'D');
  await run('recette="Flocons de pommes de terre, huile de colza, farine de riz";lookup("96385074",true)');
  assert.equal(run('foodRank(selected)'),'?' );
  assert.match(element('dialog').innerHTML,/pâte reconstituée/);
  run('actions.clarify({dataset:{value:"pate"}})');
  assert.equal(run('foodRank(selected)'),'F');
  run('actions.clarify({dataset:{}})');
  assert.equal(run('foodRank(selected)'),'?' );
});

test('Étiquette sans code, relecture avant la création, modification et historique local',()=>{
  const storage=new Map();
  const {run,submit,element}=launch(storage);
  run('actions.foodMode()');
  assert.equal(element('.viewer').dataset.mode,'food');
  assert.match(element('#scanStatus').textContent,/ingrédients/);
  run('editProduct("", "Texte </textarea><img> à relire")');
  assert.match(element('dialog').innerHTML,/Texte &lt;\/textarea&gt;&lt;img&gt; à relire/);
  assert.equal(run('data.history.length'),0);
  const fields={name:'Spaghetti',kind:'',size:'',ingredients:'Semoule de blé dur.'};
  submit('#productForm',fields);
  const id=run('selected.id');
  assert.match(id,/^label-/);
  assert.match(element('dialog').innerHTML,/Sans code-barres/);
  assert.doesNotMatch(element('dialog').innerHTML,/data-lookup=|Open Food Facts/);
  assert.equal(run('foodRank(selected)'),'D');
  run('actions.editProduct()');
  submit('#productForm',{...fields,ingredients:'Semoule de blé dur, huile.'});
  assert.equal(run('selected.id'),id);
  assert.equal(run('foodRank(selected)'),'?' );
  assert.equal(run('data.history.length'),1);
  const saved=launch(storage);
  assert.equal(saved.run('get(data.history[0]).ingredients'),'Semoule de blé dur, huile.');
  assert.doesNotMatch(storage.get('ancestraly-demo-v1'),/data:image|à relire/);
  assert.equal(run('Object.hasOwn(actions,"labelMode")'),false);
  run('actions.barcodeMode()');
  assert.equal(element('.viewer').dataset.mode,'barcode');
});

test('Deux modes seulement, Photo choisit un lecteur et laisse la confirmation à l’utilisateur',async()=>{
  const html=readFileSync(join(__dirname,'index.html'),'utf8');
  assert.deepEqual([...html.matchAll(/data-action="(\w+Mode)"[^>]*>([^<]+)/g)].map(m=>m[2]),['Code-barres','Photo']);
  const {run,element}=launch();
  run(`
    location.hash='#scanner';navigate();actions.foodMode();
    const seen=[], image={width:350,height:180};
    let stripes=false,draft=null,proposal='Banane',ocr='Ingrédients : farine, eau, sucre.';
    createImageBitmap=async()=>({...image,close(){}});
    LabelReader.frame=()=>image;
    LabelReader.open=(img,accept,result,asFood)=>{draft={img,result,asFood}};
    LabelReader.read=(img,region,finish)=>{
      seen.push('ocr');Promise.resolve().then(()=>finish({raw:ocr,confidence:95}));return ()=>{};
    };
    document.createElement=()=>({getContext:()=>({drawImage(){},getImageData(){
      const data=new Uint8Array(224*224*4);
      if(stripes)for(let i=1;i<data.length;i+=8)data[i]=255;
      return {data};
    }})});
    Scan.identify=async()=>{seen.push('fruit');return proposal?[{name:proposal}]:[]};
  `);
  await run('capture.photo({})');
  assert.equal(run('seen.join()'),'fruit');
  assert.match(element('dialog').innerHTML,/Banane/);
  assert.equal(run('$("#capturedPhoto").child===image'),true);
  run('$("#readInstead").onclick()');
  assert.equal(run('draft.img===image'),true);
  await run('draft=null;seen.length=0;stripes=true;capture.photo({})');
  assert.equal(run('seen.join()'),'ocr');
  assert.equal(run('draft.result.raw'),run('ocr'));
  await run('draft.asFood(image)');
  assert.equal(run('seen.join()'),'ocr,fruit');
  await run('dialog.close();draft=null;seen.length=0;proposal=null;stripes=false;capture.photo({})');
  assert.equal(run('seen.join()'),'fruit,ocr');
  assert.equal(run('draft.img===image'),true);
  await run('ocr="Une publicité";capture.photo({})');
  assert.match(element('dialog').innerHTML,/Photo à préciser/);
  assert.equal(run('data.history.length'),0);
});

test('Le cadrage Photo suit le viseur en portrait et paysage sans recadrer la galerie',()=>{
  const {run}=launch();
  run(`
    let args;
    document.createElement=()=>({getContext:()=>({fillRect(){},drawImage(src,...params){args=params}})});
    const camera={videoWidth:1200,videoHeight:1600,clientWidth:400,clientHeight:800};
    LabelReader.cameraFrame(camera);
  `);
  assert.deepEqual([...run('args')],[200,0,800,1600,0,0,800,1600]);
  run('camera.clientWidth=800;camera.clientHeight=400;LabelReader.cameraFrame(camera)');
  assert.deepEqual([...run('args')],[0,500,1200,600,0,0,1200,600]);
  run('LabelReader.frame({},1200,1600)');
  assert.deepEqual([...run('args')],[0,0,1200,1600,0,0,1200,1600]);
});

test('Retour ferme le plein écran Photo, libère la caméra et laisse le scanner ouvert',async()=>{
  const {run,element}=launch();
  await run(`
    location.hash='#scanner';navigate();actions.foodMode();
    let stopped=false;
    navigator={mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){stopped=true}}]})}};
    $('#camera').play=async()=>{};
    actions.camera();
  `);
  assert.equal(element('.viewer').dataset.livePhoto,'');
  assert.equal(run('mobileBack()'),true);
  assert.equal(run('stopped'),true);
  assert.equal(run('tab'),'scanner');
  assert.equal(element('.viewer').dataset.livePhoto,undefined);
  assert.equal(element('#camera').hidden,true);
  run('actions.barcodeMode()');
  assert.equal(element('#pauseCamera').textContent,'Pause');
});

test('La confirmation industrielle actualise les recos, le retrait et la correction les invalident',()=>{
  const {run,element,submit}=launch();
  run('editProduct("3228857000852")');
  const values={name:'Pain de mie <img>',kind:'Maison',size:'500g',ingredients:'Farine de blé, levure, huile de tournesol, sucre, sel'};
  submit('#productForm',values);
  assert.equal(run('recommendations().length'),0);
  run('actions.clarify({dataset:{value:"industrielle"}})');
  assert.match(element('.analysisPanel').outerHTML,/Patate douce/);
  assert.match(element('.labelPanel').outerHTML,/Sucre ajouté · déjà pris en compte/);
  assert.match(element('.analysisPanel').outerHTML,/Rang F/);
  run('location.hash="#recos";navigate();actions.alerts()');
  for(const node of ['.list','dialog']){
    assert.match(element(node).innerHTML,/Pain de mie &lt;img&gt;/);
    assert.doesNotMatch(element(node).innerHTML,/<img>/);
  }
  run('dialog.close();details();actions.clarify({dataset:{}})');
  assert.doesNotMatch(element('.analysisPanel').outerHTML,/Patate douce/);
  assert.doesNotMatch(element('.labelPanel').outerHTML,/déjà pris en compte/);
  run('actions.clarify({dataset:{value:"industrielle"}});actions.editProduct()');
  submit('#productForm',{...values,ingredients:'Farine de blé, sel'});
  assert.equal(run('recommendations().length'),0);
  assert.equal(run('foodRank(selected)'),'?');
});

test('Le comparateur garde les précautions indépendantes des rangs',()=>{
  const {run,element}=launch();
  run('selected=get("miel");compare({name:"Fromage au lait cru",ingredients:"Lait cru, ferments, sel",kind:"Test",external:true,id:"test"})');
  assert.match(element('dialog').innerHTML,/Pas de miel avant un an/);
  assert.match(element('dialog').innerHTML,/Le lait cru peut contenir/);
  assert.match(element('dialog').innerHTML,/Rang S/);
});

test('Photo animale, confirmation sans rang, deux lots et historique sans réutiliser la réponse',()=>{
 const storage=new Map(),{run,element}=launch(storage);
 run('confirmFood(get("raw-fish"),get("raw-meat"))');
 assert.match(element('dialog').innerHTML,/Viande ou poisson/);
 assert.equal(run('data.history.length'),0);
 assert.equal(run('animalProfiles.length'),20);
 run('choose(get("raw-egg"));actions.like()');
 assert.equal(run('foodRank(selected)'),'?' );
 run('actions.clarify({dataset:{value:"boeuf-herbe"}})');
 assert.equal(run('foodRank(selected)'),'?' );
 run('actions.clarify({dataset:{value:"oeuf-bio"}})');
 assert.equal(run('foodRank(selected)'),'A');
 run('choose(get("raw-egg"))');
 assert.equal(run('foodRank(selected)'),'?' );
 run('actions.clarify({dataset:{value:"oeuf-cage"}})');
 assert.equal(run('foodRank(selected)'),'C');
 const fresh=launch(storage);
 assert.deepEqual([...fresh.run('data.history.map(get).map(foodRank)')],['C','A']);
 assert.equal(fresh.run('foodRank(get(data.likes[0]))'),'A');
 assert.equal(fresh.run('foodRank(get("raw-egg"))'),'?' );
});

test('La confirmation du traitement du fromage active la précaution uniquement si nécessaire',()=>{
 const {run,element}=launch();
 run('choose(get("raw-cheese"));actions.clarify({dataset:{value:"fromage-cru"}})');
 assert.match(element('dialog').innerHTML,/Rang A"/);
 assert.match(element('dialog').innerHTML,/Précaution sanitaire/);
 run('actions.clarify({dataset:{}})');
 assert.equal(run('foodRank(selected)'),'?' );
 run('actions.clarify({dataset:{value:"fromage-pasteurise"}})');
 assert.match(element('dialog').innerHTML,/Rang B"/);
 assert.doesNotMatch(element('dialog').innerHTML,/Précaution sanitaire/);
});

test('Catalogue hors ligne, pagination, filtres, favoris et comparateur après redémarrage',()=>{
  const storage=new Map();
  const {run,element}=launch(storage);
  run('location.hash="#recherche/base";navigate()');
  assert.equal(run('matches.length'),239);
  const rows=()=>element('.list').innerHTML.match(/data-inspect=/g)?.length;
  assert.equal(rows(),24);
  run('actions.more()');
  assert.equal(rows(),48);
  element('#familyFilter').onchange({target:{value:'Viandes'}});
  element('#rankFilter').onchange({target:{value:'S'}});
  assert.equal(rows(),1);
  assert.equal(run('matches[0].id'),'ref-boeuf-herbe');
  run('choose(matches[0]);actions.like()');
  assert.match(element('dialog').innerHTML,/data-compare="ref-boeuf-mixte"/);
  assert.doesNotMatch(element('dialog').innerHTML,/fictif|undefined/);
  const next=launch(storage);
  assert.equal(next.run('get(data.likes[0]).id'),'ref-boeuf-herbe');
  assert.equal(next.run('get(data.history[0]).library'),true);
  assert.equal(next.run('Object.keys(data.products).length'),0);
  next.run('choose(get(data.likes[0]));actions.compare()');
  next.element('#compareSearch').value='mixte boeuf';
  next.element('#compareSearch').oninput();
  assert.match(next.element('#compareResults').innerHTML,/data-compare="ref-boeuf-mixte"/);
  next.run('compare(get("ref-boeuf-mixte"))');
  assert.match(next.element('dialog').innerHTML,/Rang S.*Rang A/s);
});

test('Un produit saisi sur le téléphone rejoint Mes fiches et conserve le lien vers le repère',()=>{
  const storage=new Map();
  const {run,element,submit}=launch(storage);
  run('location.hash="#recherche";navigate();type="Mes fiches";filters();editProduct("")');
  submit('#productForm',{name:'Lait entier UHT',kind:'Test',ingredients:'Lait entier UHT.',size:'1 L'});
  assert.match(element('dialog').innerHTML,/data-inspect="ref-lait-uht"/);
  assert.equal(run('matches.length'),1);
  const next=launch(storage);
  next.run('location.hash="#recherche";navigate();type="Mes fiches";filters()');
  assert.equal(next.run('matches[0].name'),'Lait entier UHT');
  next.run('choose(get("ref-beurre-cru"))');
  assert.match(next.element('dialog').innerHTML,/Précaution sanitaire/);
  next.run('compare(get("ref-miel-brut"))');
  assert.match(next.element('dialog').innerHTML,/Pas de miel/);
  next.run('report()');
  assert.match(next.element('dialog').innerHTML,/value="ref-beurre-cru" selected/);
});

test('La confirmation du lait est locale, réversible et invalidée par une nouvelle catégorie',async()=>{
  const storage=new Map(),{run,element}=launch(storage);
  run(`let tags=['en:cheeses'];
    fetch=async()=>({ok:true,json:async()=>({source:'network',payload:{status:1,product:{
      code:'96385074',product_name_fr:'Comté AOP 12 mois',ingredients_text_fr:'Lait, sel, ferments, présure',categories_tags:tags}}})})`);
  await run('lookup("96385074")');
  assert.match(element('dialog').innerHTML,/À confirmer/);
  run('actions.clarify({dataset:{value:"fromage-cru"}})');
  assert.match(element('.analysisPanel').outerHTML,/Avec ta précision/);
  assert.match(element('.analysisPanel').outerHTML,/Précaution sanitaire/);
  assert.equal(launch(storage).run('foodRank(get("off-96385074"))'),'A');
  run('actions.clarify({dataset:{}})');
  assert.equal(run('foodRank(selected)'),'?' );
  run('actions.clarify({dataset:{value:"fromage-pasteurise"}})');
  assert.equal(run('foodRank(selected)'),'B');
  await run('tags=[];lookup("96385074",true)');
  assert.equal(run('foodRank(selected)'),'?' );
  assert.equal(run('selected.precision'),undefined);
});

test('Le modèle local propose une lecture vérifiable sans écrire de rang ni de suggestion dans la fiche',()=>{
  const storage=new Map(),{run,element,submit}=launch(storage);
  run('editProduct("")');
  submit('#productForm',{name:'Raviolis ricotta',kind:'Test',size:'',ingredients:'Pâte (semoule de blé dur, eau, œufs), farce (fromage, épinards, sel). Peut contenir du soja.'});
  const html=element('dialog').innerHTML;
  assert.match(html,/Lecture IA · sur cet appareil/);
  assert.match(html,/Pâtes farcies/);
  assert.match(html,/<mark>farce<\/mark>/i);
  assert.doesNotMatch(html,/<mark>soja<\/mark>/);
  assert.equal(run('foodRank(selected)'),'?' );
  assert.doesNotMatch(storage.get('ancestraly-demo-v1'),/Pâtes farcies|recipeHint|evidence/);
  run('actions.editProduct()');
  submit('#productForm',{name:'Spaghetti',kind:'Test',size:'',ingredients:'Semoule de blé dur'});
  assert.equal(run('foodRank(selected)'),'D');
  assert.doesNotMatch(element('dialog').innerHTML,/Lecture IA/);
});

test('Les indices locaux échappent le texte et ne suppriment jamais la précaution',()=>{
  const {run}=launch();
  const panel=run(`hintPanel({ingredients:"<script>texte</script> œufs"},{label:"<img>",explanation:"a & b",evidence:["œufs"]})`);
  assert.doesNotMatch(panel,/<img>|<script>/);
  assert.match(panel,/&lt;img&gt;|&lt;script&gt;/);
  assert.match(panel,/<mark>œufs<\/mark>/);
  const html=run(`analysisPanel({external:true,name:"Raviolis",ingredients:"Semoule de blé dur, œufs, farce au fromage au lait cru"})`);
  assert.match(html,/Précaution sanitaire/);
});

test('Les cinq recettes de la V0.10 rejoignent leur repère depuis une fiche locale',()=>{
  for(const [name,ingredients,answer,rank,id] of [
    ['Sardines à l’huile d’olive','Sardines, huile d’olive, sel','conserve','B','sardines-olive'],
    ['Pain de mie complet','Farine de blé, eau, farine complète de blé, sucre, huile de colza, sel, levure','industrielle','F','pain-mie-industriel-complet'],
    ['Penne aux œufs','Semoule de blé dur, œufs',null,'D','pates-oeufs'],
    ['Penne complètes','Semoule complète de blé dur',null,'D','pates-ble-complet'],
    ['Yaourt nature','Lait entier, protéines de lait, ferments lactiques',null,'D','yaourt-enrichi']
  ]){
    const storage=new Map(),{run,element,submit}=launch(storage);
    run('editProduct("")');
    submit('#productForm',{name,ingredients,kind:'Test',size:''});
    if(answer){
      assert.equal(run('foodRank(selected)'),'?',name);
      run('actions.clarify({dataset:{value:"'+answer+'"}})');
    }
    assert.equal(run('foodRank(selected)'),rank,name);
    const panel=answer?element('.analysisPanel').outerHTML:element('dialog').innerHTML;
    assert.ok(panel.includes('data-inspect="ref-'+id+'"'),name);
    assert.doesNotMatch(panel,/Lecture IA · sur cet appareil/);
    const next=launch(storage);
    next.run('choose(get(data.history[0]))');
    assert.equal(next.run('foodRank(selected)'),rank,name);
  }
});

test('Les proportions de pâte et de farce sont lues séparément et disparaissent après correction',()=>{
  const storage=new Map(),{run,element,submit}=launch(storage);
  run('editProduct("")');
  submit('#productForm',{name:'Raviolis ricotta',kind:'Test',size:'',
    ingredients:'Farce 60 % (ricotta 40 %, épinards, fromage à pâte dure), Pâte 40 % (semoule, œufs 20 %). Traces de soja.'});
  const html=element('dialog').innerHTML;
  assert.match(html,/Pâtes farcies/);
  assert.match(html,/Farce<\/span><b>60 %/);
  assert.match(html,/Pâte<\/span><b>40 %/);
  assert.match(html,/width:60%/);
  assert.doesNotMatch(html,/Lecture IA|Pâtes aux œufs/);
  assert.equal(run('foodRank(selected)'),'?' );
  assert.doesNotMatch(storage.get('ancestraly-demo-v1'),/pastaParts|"parts"/);
  run('actions.editProduct()');
  submit('#productForm',{name:'Penne',kind:'Test',size:'',ingredients:'Semoule de blé dur, œufs'});
  assert.equal(run('foodRank(selected)'),'D');
  assert.doesNotMatch(element('dialog').innerHTML,/pastaParts/);
});

test('Les proportions inconnues ou incohérentes ne produisent aucune répartition inventée',()=>{
  const {run}=launch();
  const panel=ingredients=>run('analysisPanel({external:true,name:"Raviolis",ingredients:'+JSON.stringify(ingredients)+'})');
  const html=panel('Farce 60 % (fromage au lait cru <img>), pâte (semoule de blé dur, œufs 15 %)');
  assert.match(html,/Part non indiquée/);
  assert.match(html,/Précaution sanitaire/);
  assert.match(html,/&lt;img&gt;/);
  assert.doesNotMatch(html,/partBar|<img>|Lecture IA/);
  const mismatch=panel('Pâte 70 % (semoule, œufs), farce 45 % (ricotta)');
  assert.match(mismatch,/incohérentes/);
  assert.doesNotMatch(mismatch,/partBar|Lecture IA/);
  const reverse=panel('53% fourrage aux épinards (ricotta, pâte d’ail), 47% pâtes aux œufs (farine, œuf)');
  assert.match(reverse,/Farce<\/span><b>53 %/);
  assert.match(reverse,/Pâte<\/span><b>47 %/);
});

test('Après confirmation du multifruit, un changement de recette annule la précision',()=>{
  const {run,element,submit}=launch();
  const edit=ingredients=>submit('#productForm',{name:'Pur jus multifruit',kind:'Test',size:'',ingredients});
  run('editProduct("")');
  edit('Jus de pomme, jus de raisin');
  assert.equal(run('foodRank(selected)'),'?' );
  run('actions.clarify({dataset:{value:"multifruit-pasteurise"}})');
  assert.equal(run('foodRank(selected)'),'C');
  assert.match(element('.analysisPanel').outerHTML,/data-inspect="ref-jus-multifruit"/);
  run('actions.editProduct()');
  edit('Jus de pomme, jus de raisin, purée de mangue');
  assert.equal(run('foodRank(selected)'),'?' );
  assert.equal(run('selected.precision'),undefined);
});

test('Le détail des huiles survit à la réouverture et la confirmation expire après modification',()=>{
  const storage=new Map(),{run,element,submit}=launch(storage);
  run('editProduct("")');
  submit('#productForm',{name:'Mélange de 3 huiles',kind:'Test',size:'',
    ingredients:'Huile de colza 45%, huile de tournesol 35%, huile d’olive vierge extra 20%, vitamine D.'});
  const html=element('dialog').innerHTML;
  assert.match(html,/Huiles de graines<\/span><strong>80 %/);
  assert.match(html,/Huiles ·/);
  assert.doesNotMatch(html,/Lecture IA|data-value="melange-non-raffine"/);
  assert.equal(run('foodRank(selected)'),'?' );
  run('actions.clarify({dataset:{value:"melange-industriel"}})');
  assert.equal(run('foodRank(selected)'),'F');
  assert.match(element('.analysisPanel').outerHTML,/data-inspect="ref-melange-huiles-graines-raffinees"/);
  const reopened=launch(storage);
  reopened.run('choose(get(data.history[0]))');
  assert.equal(reopened.run('foodRank(selected)'),'F');
  reopened.run('actions.editProduct()');
  reopened.submit('#productForm',{name:'Mélange de 3 huiles',kind:'Test',size:'',
    ingredients:'Huile de colza 25%, huile de tournesol 25%, huile d’olive vierge extra 50%.'});
  assert.equal(reopened.run('selected.precision'),undefined);
  assert.equal(reopened.run('foodRank(selected)'),'?' );
  assert.match(reopened.element('dialog').innerHTML,/Huiles de graines<\/span><strong>50 %/);
});

test('Les céréales chocolatées avec E322 rejoignent le repère après confirmation',()=>{
  const {run,element,submit}=launch();
  run('editProduct("")');
  submit('#productForm',{name:'Céréales chocolatées',kind:'Test',size:'',
    ingredients:'Farine de blé, cacao, sucre, E322, sel'});
  run('actions.clarify({dataset:{value:"industrielle"}})');
  assert.equal(run('foodRank(selected)'),'F');
  assert.match(element('.analysisPanel').outerHTML,/data-inspect="ref-cereales-chocolatees"/);
  assert.match(element('.analysisPanel').outerHTML,/Lécithines comme seul émulsifiant/);
});

test('Le diagnostic garde la provenance des ajouts et disparaît après correction',()=>{
  const storage=new Map(),{run,element,submit}=launch(storage);
  run('editProduct("")');
  submit('#productForm',{name:'Yaourt aux baies',kind:'Test',size:'',
    ingredients:'Lait cru entier, garniture <test> (myrtilles, sucre de canne), ferments lactiques. Traces de soja.'});
  const html=element('dialog').innerHTML;
  assert.match(html,/Un écart avec le yaourt nature/);
  assert.match(html,/garniture &lt;test&gt; · sucre de canne/);
  assert.match(html,/Le lait cru peut contenir/);
  assert.doesNotMatch(html,/<test>|Lecture IA|Aucune règle ne couvre/);
  assert.doesNotMatch(storage.get('ancestraly-demo-v1'),/gapEvidence|Un écart avec/);
  run('actions.editProduct()');
  submit('#productForm',{name:'Yaourt nature',kind:'Test',size:'',ingredients:'Lait entier pasteurisé, ferments lactiques'});
  assert.equal(run('foodRank(selected)'),'C');
  assert.doesNotMatch(element('dialog').innerHTML,/gapEvidence|sucre de canne/);
});
