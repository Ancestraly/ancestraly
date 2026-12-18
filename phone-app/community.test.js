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
      value: '', dataset: {}, addEventListener() {}, scrollIntoView() {},
      classList: {add() {}, remove() {}},
      showModal() { this.open = true; }, close() { this.open = false; }
    });
    return nodes.get(selector);
  }
  const context = vm.createContext({
    window: {addEventListener() {}}, location: {hash: '#forum'},
    document: {body: element('body'), querySelector: element, querySelectorAll: () => [], addEventListener() {}},
    localStorage: {getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v)}
  });
  const run = script => vm.runInContext(script,context);
  for (const file of ['catalogue.js','aliments.js','app.js']) run(readFileSync(join(__dirname,file),'utf8'));
  function submit(selector,values) {
    const elements = Object.fromEntries(Object.entries(values).map(([k,value]) => [k,{value}]));
    element(selector).onsubmit({preventDefault() {}, target: {elements}});
  }
  return {run,submit,element};
}

test('L’accueil conserve ses quatre raccourcis et les découvertes après une consultation', () => {
  const {run} = launch();
  for (const id of [null,'biscuit','orange','yaourt','miel']) {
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

test('Le scanner est au centre et les thèmes suivis ouvrent les mêmes fils dans le forum', () => {
  const storage = new Map();
  const {run,element} = launch(storage);
  const links = [...element('nav').innerHTML.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(links,['accueil','communaute','scanner','forum','profil']);
  run('location.hash="#communaute";navigate();communityClick({dataset:{follow:"Recettes"}})');
  const next=launch(storage);
  assert.match(next.run('communityScreen()'),/Mes thèmes suivis/);
  assert.match(next.run('communityScreen()'),/data-thread="yaourt"/);
  assert.doesNotMatch(next.run('communityScreen()'),/data-thread="miel"/);
  next.run('communityClick({dataset:{group:"Recettes"}})');
  assert.equal(next.run('location.hash'),'forum');
  assert.match(next.run('forumScreen()'),/data-thread="yaourt"/);
  assert.doesNotMatch(next.run('forumScreen()'),/data-thread="miel"/);
  next.run('communityClick({dataset:{follow:"Recettes"}})');
  assert.match(next.run('communityScreen()'),/Discussions populaires/);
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
