const $=s=>document.querySelector(s);
const paths={
 photo:'M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
 people:'M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4 20a7.5 6 0 0 1 15 0M18 5a3.5 3.5 0 0 1 0 6.5M19 14a5 5 0 0 1 3.5 5M5 5a3.5 3.5 0 0 0 0 6.5M4 14a5 5 0 0 0-3 5',
 home:'M3 10.4 12 3l9 7.4V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z',
 forum:'M18 10a7.5 7.5 0 0 1-10.6 6.8L3 18l1.2-4A7.5 7.5 0 1 1 18 10Zm2.3-.1A6.5 6.5 0 0 1 21 18l.6 3.5L18 20.3a7 7 0 0 1-7-1',
 profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 bell:'M6 9a6 6 0 0 1 12 0c0 6 2.5 6 2.5 8H3.5C3.5 15 6 15 6 9Zm4 11q2 2.5 4 0',
 bookmark:'M6 3h12v18l-6-4-6 4Z',
 up:'m5 11 7-7 7 7m-7-6v15',plus:'M4 12h16M12 4v16',
 pencil:'M4 16 16.8 3.2a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L8 20l-5 1ZM15 5l4 4',
 leaf:'M12 22V10M12 15Q1 15 2 4Q13 4 12 15M12 12Q12 2 22 2Q22 12 12 12',
 scan:'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M3 12h18',
 trophy:'M8 5h13M8 12h13M8 19h13M3 4v2m-1 5h2l-2 2h2m-2 5h2l-1 1 1 1H2',
 star:'M12 2l3.1 6.4 7.1 1-5.2 5.1 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5.2-5.1 7.1-1z',
 menu:'M12 4v.5M12 12v.5M12 20v.5',
 back:'M20 12H4m7-7-7 7 7 7',
 clock:'M3 11a9 9 0 1 1 1.7 6M3 5v6h5m4-4v5l3 2',
 heart:'M20 5.5C17 2.5 13.5 4 12 6.2 10.5 4 7 2.5 4 5.5S2.5 13 5 15.4L12 22l7-6.6C21.5 13 23 8.5 20 5.5Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.3 9a2.8 2.8 0 1 1 4.7 2c-1.6 1-2 1.2-2 2.6m0 3v.2',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 barcode:'M3 5v14m4-14v14m3-14v14m4-14v14m2-14v14m5-14v14',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',next:'M4 12h16m-7-7 7 7-7 7',
 down:'M5 9l7 7 7-7',close:'M5 5l14 14M19 5 5 19',
 check:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5ZM8.5 11.6l2.4 2.4 4.6-5',
 mark:'M5 21V4Q9 1 13 4T21 4V14Q17 17 13 14T5 14',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 compare:'M3 7h17l-4-4m5 14H4l4 4'
};
const icon=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=id=>foods.find(f=>f.id===id)||Vision.foods.find(f=>f.id===id)||data.products[id];
const num=v=>v===null?'—':String(v).replace('.',',');
const rank=r=>`<span class="rank r${r==='?'?'X':r}" aria-label="${r==='?'?'Rang en attente':'Rang '+r}">${r}</span>`;
const thumb=f=>f.generic?`<span class="thumb packaged">${icon("leaf")}</span>`:f.external?`<span class="thumb packaged">${icon("barcode")}</span>`:`<span class="thumb" style="background:${f.color}">${artwork(f.id)}</span>`;
const tabs={accueil:['home','Accueil'],communaute:['people','Communauté'],scanner:['scan','Scanner'],forum:['forum','Forum'],profil:['profile','Profil']};
const input=$('#search input'), dialog=$('dialog');
let selected=foods[0],tab='scanner',type='Tous',matches=[],timer,temporary=false;
let data={history:[],likes:[],reports:[]};
try{
 const saved=JSON.parse(localStorage.getItem('ancestraly-demo-v1'));
 if(saved&&['history','likes','reports'].every(k=>Array.isArray(saved[k]))) data=saved;
}catch{temporary=true}
data.products??={};
function save(){
 const keep=new Set([...data.history,...data.likes,...data.reports.map(r=>r.id)]);
 for(const id of Object.keys(data.products))if(!keep.has(id))delete data.products[id];
 try{localStorage.setItem('ancestraly-demo-v1',JSON.stringify(data))}catch{temporary=true}
}
function toast(msg){
 const t=$('#toast');
 t.textContent=msg+(temporary?' · Session temporaire':'');t.classList.add('visible');
 clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('visible'),2800);
}
function visit(f){
 data.history=[f.id,...data.history.filter(id=>id!==f.id)];
 save();updateBell();
}
function heart(){
 const yes=data.likes.includes(selected.id);
 return `aria-label="${yes?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${yes}">${icon('heart')}`;
}
const sections=['Produits emballés','Aliments bruts'];
const pageTitles={...Object.fromEntries(Object.entries(tabs).map(([id,[,title]])=>[id,title])),historique:'Historique',favoris:'Favoris',recos:'Recommandations',classement:'Classements',recherche:'Recherche'};
const iconButton=(key,title,action)=>`<button class="tool" aria-label="${title}" data-action="${action}">${icon(key)}</button>`;
const note=f=>score(f.points).total===null?'À préciser':num(score(f.points).total)+'/10';
function row(f,index,editable=false){
 if(f.external||f.generic)return `<div class="item"><button class="row" data-inspect="${f.id}">${thumb(f)}
 <span class="name">${escapeHTML(f.name)}<small>${escapeHTML(f.kind)} · ${f.generic?'Fiche générique':'Open Food Facts'}</small></span>${icon('right')}</button>
 ${editable?`<button class="remove" data-remove="${f.id}" aria-label="Retirer ${escapeHTML(f.name)}">${icon(tab==='favoris'?'star':'trash')}</button>`:''}</div>`;
 const r=score(f.points).rank;
 return `<div class="item"><button class="row" data-inspect="${f.id}">
 ${index?'<b class="position">'+index+'</b>':''}${thumb(f)}
 <span class="name">${f.name}<small>${f.kind} · ${f.size}</small></span>
 <span class="rowScore">${rank(r)}<small>${note(f)}</small></span>${editable?'':icon('right')}</button>
 ${editable?`<button class="remove" data-remove="${f.id}" aria-label="Retirer ${f.name}">${icon(tab==='favoris'?'star':'trash')}</button>`:''}</div>`;
}
function emptyState(key,title,description,link,label){
 return `<div class="blank">${mascot(key)}<h2>${title}</h2><p>${description}</p>
 <a href="#${link}">${label} ${icon('next')}</a>
 ${key==='historique'?'<svg class="hint" viewBox="0 0 94 78" aria-hidden="true"><path d="M22 4C-7 54 72 22 55 71" stroke-dasharray="6 7"/><path d="M46 57L55 72L69 61"/></svg>':''}</div>`;
}
function list(){
 if(tab==='scanner')return;
 const box=$('.list'),heading=$('.listTitle');
 heading.innerHTML='';
 if(tab==='accueil'){box.innerHTML=homeScreen();return}
 if(tab==='communaute'){box.innerHTML=communityScreen();return}
 if(tab==='forum'){box.innerHTML=forumScreen();return}
 if(tab==='profil'){box.innerHTML=profileScreen();return}
 if(tab==='classement'){
   box.innerHTML=rankings();
   return;
 }
 if(tab==='recos'){
   const swaps=alternatives(data.history);
   box.innerHTML=swaps.length?`<p class="caption">Alternatives mieux notées dans la même catégorie · Démo</p>`+swaps.map(({from,to})=>{
     const diff=score(to.points).total-score(from.points).total;
     return `<button class="swap" data-swap="${from.id}" data-alt="${to.id}">
       <span class="pair">${thumb(from)}<span>${from.name}<small>${note(from)}</small></span>${rank(score(from.points).rank)}</span>
       <span class="pair">${thumb(to)}<span>${to.name}<small>${note(to)}</small></span>${rank(score(to.points).rank)}</span>
       <span class="swapWhy">${to.why}</span><b>Comparer · +${num(diff)} ${diff<2?'point':'points'} ${icon('next')}</b></button>`;
   }).join(''):emptyState('recos','Aucune alternative pour l’instant','Consulte les cookies au chocolat pour découvrir une autre recette de biscuit.','recherche','Explorer les aliments');
   return;
 }
 const editing=tab!=='recherche';
 const pool=editing?(tab==='favoris'?data.likes:data.history).map(get).filter(Boolean):[...Object.values(data.products),...Vision.foods,...foods];
 matches=findFoods(pool,input.value,type);
 if(!pool.length){
   box.innerHTML=tab==='favoris'?emptyState('favoris','Tes favoris','Touche le cœur d’une fiche pour la retrouver ici.','recherche','Chercher un aliment'):
     emptyState('historique','Ton premier scan','Les aliments que tu consultes apparaîtront ici.','scanner','Essayer le scanner');
   return;
 }
 const title=tab==='historique'?'Dernières consultations':tab==='favoris'?'Enregistrés':input.value?'Résultats':'Catalogue local et exemples';
 heading.innerHTML=`<h2>${title}</h2><span>${matches.length}</span>`;
 const code=!editing&&Scan.gtin(input.value);
 box.innerHTML=(code?`<button class="outline" data-lookup="${code}">Rechercher le code ${code}</button>`:'')+matches.map(f=>row(f,null,editing)).join('')||
   `<div class="empty">${icon('search')}<h3>Aucun résultat</h3><p>Essaie un autre nom ou retire les filtres.</p><button data-action="reset" class="outline">Voir tous les aliments</button></div>`;
}
function rankings(){
 if(category){
   const items=rankedFoods(foods.filter(f=>!rawIds.has(f.id)&&(category==='tous'||f.kind===category)));
   return items.map((f,i)=>row(f,i+1)).join('');
 }
 if(!rawTier){
   const packed=foods.filter(f=>!rawIds.has(f.id));
   return `<button class="tierIntro" data-page="bruts"><span><strong>Tier list des aliments bruts</strong><small>Fruits, œufs, viandes et plus</small></span>${artwork('avocat')}${icon('right')}</button>`+
     ['tous',...new Set(packed.map(f=>f.kind))].map(k=>{
       const items=k==='tous'?packed:packed.filter(f=>f.kind===k);
       return `<button class="category" data-category="${k}">${thumb(items[0])}<span>${k==='tous'?'Tous les produits':k}</span><small>${items.length}</small>${icon('right')}</button>`;
     }).join('')+`<p class="caption">Classement de démonstration · ${packed.length} produits</p>`;
 }
 const raw=rankedFoods(foods.filter(f=>rawIds.has(f.id)));
 return `<div class="tierTitle"><h2>Tier list</h2><button class="text" data-action="method">${icon('info')} Barème</button></div>`+
  [...grades.map(([r])=>r),'?'].map(r=>{
    const group=raw.filter(f=>score(f.points).rank===r);
    const label=r==='?'?'En attente':r;
    return `<div class="tier r${r==='?'?'X':r}"><strong>${label}</strong><div>${group.map(f=>
      `<button data-inspect="${f.id}" aria-label="${f.name} · ${note(f)}">${artwork(f.id)}<span>${f.name.replace('Orange Navel','Orange').replace('Œuf fermier','Œuf').replace('Avocat Hass','Avocat').replace('Pomme Gala','Pomme').replace('Saumon frais','Saumon')}</span></button>`
    ).join('')||'<small>—</small>'}</div></div>`;
  }).join('')+'<p class="caption">Lots fictifs · Touche un aliment pour comprendre son rang.</p>';
}
function filters(){
 $('.filters').innerHTML=tab==='recherche'?['Tous','Emballés','En vrac','À la coupe'].map(t=>`<button data-type="${t}" aria-pressed="${type===t}">${t}</button>`).join(''):'';
 list();
}
let rawTier=false,category=null;
function navigate(){
 if(tab==='scanner')capture.stop();
 const [page,kind]=location.hash.slice(1).split('/');
 tab=Object.hasOwn(pageTitles,page)?page:page==='explorer'?'recherche':'accueil';
 document.body.dataset.tab=tab;
 if(tab==='accueil'&&['braise','ocre'].includes(kind))document.body.dataset.palette=kind;
 if(tab==='accueil'&&kind==='vert')delete document.body.dataset.palette;
 rawTier=tab==='classement'&&kind==='bruts';
 category=tab==='classement'&&kind&& !rawTier ?
   ['tous',...foods.filter(f=>!rawIds.has(f.id)).map(f=>f.kind)].find(k=>encodeURIComponent(k)===kind):null;
 if(dialog.open)dialog.close();
 $('.viewer').hidden=tab!=='scanner';
 $('.catalog').hidden=tab==='scanner';
 $('#search').hidden=tab!=='recherche';
 input.value='';type='Tous';
 const current=Object.hasOwn(tabs,tab)?tab:tab==='favoris'?'profil':'accueil';
 $('nav').innerHTML=Object.entries(tabs).map(([k,[symbol,title]])=>`<a href="#${k}" ${k===current?'aria-current="page"':''}><span>${icon(symbol)}</span>${title}</a>`).join('');
 const title=category?(category==='tous'?'Tous les produits':category):pageTitles[tab];
 const back=!Object.hasOwn(tabs,tab);
 $('.heading').innerHTML=(back?iconButton('back','Retour','back'):'')+
   (tab==='accueil'?`<h1 class="wordmark">${icon('leaf')}Ancestraly</h1>`:`<h1>${title}</h1>`)+
   (tab==='historique'?iconButton('star','Favoris','favorites'):'')+
   (tab==='forum'?iconButton('plus','Créer une discussion','compose'):'')+
   iconButton('bell','Notifications','alerts');
 updateBell();
 $('.segments').innerHTML=tab==='classement'&&!category?sections.map((s,i)=>`<button data-page="${i?'bruts':'produits'}" aria-pressed="${Boolean(i)===rawTier}">${s}</button>`).join(''):'';
 document.title='Ancestraly · '+title;
 filters();
 $('main').scrollTop=0;
}
function choose(f){selected=f;details()}
function modal(title,body,back=false){
 if(tab==='scanner')capture.stop();
 dialog.innerHTML=`<div class="modalHead">${back?`<button data-action="details" aria-label="Retour à l’analyse">${icon('left')}</button>`:''}<h2 id="modalHeading">${title}</h2><button data-action="close" aria-label="Fermer">${icon('close')}</button></div><div class="inner">${body}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function confirmFood(food){
 modal('Photo · Analyse locale',`<div class="summary">${thumb(food)}<div><h3>${food.name} ?</h3><p>Suggestion à confirmer</p></div></div>
 <p>Est-ce bien l’aliment sur la photo ?</p>
 <button class="primary" data-food="${food.id}">Confirmer et voir la fiche</button>
 <button class="outline" data-action="noCode">Corriger par nom</button>
 <button class="text" data-action="close">Reprendre une photo</button>`);
}
function details(){
 if(selected.generic){
   const f=selected;
   visit(f);list();
   modal('Fiche générique',`<div class="summary">${thumb(f)}<div><h3>${f.name}</h3><p>${f.kind} · En vrac</p></div></div>
   <button class="text saveFood" data-action="like" ${heart()} ${data.likes.includes(f.id)?'Retirer des favoris':'Ajouter aux favoris'}</button>
   <div class="section"><h3>Score ancestral</h3><b>En attente</b></div>
   <p>Pour évaluer ce lot, il manque des informations sur son origine et son mode de production. Une photo seule ne suffit pas.</p>
   <button class="outline" data-action="origin">Documenter l’origine</button>
   ${data.reports.filter(d=>d.id===f.id).map(d=>`<div class="source"><b>Brouillon local · ${escapeHTML(d.topic)}</b><p>${escapeHTML(d.note)}</p></div>`).join('')}
   <button class="primary" data-action="again">Scanner un autre aliment</button>`);
   return;
 }
 if(selected.external){externalDetails();return}
 const f=selected,{rank:r,total}=score(f.points);
 visit(f);list();
 modal('Exemple · Analyse',`<div class="summary">${thumb(f)}<div><h3>${f.name}</h3><p>${f.size}</p></div>${rank(r)}</div>
 <button class="text saveFood" data-action="like" ${heart()} ${data.likes.includes(f.id)?'Retirer des favoris':'Ajouter aux favoris'}</button>
 <p>${f.why}</p><div class="section"><h3>Score ancestral</h3><b>${total===null?'En attente':num(total)+' / 10'}</b></div>
 ${criteria.map((c,i)=>`<details><summary>${c}<b>${num(f.points[i])} / ${weights[i]}</b>${icon('down')}</summary><p>${f.notes[i]}</p></details>`).join('')}
 <button class="text" data-action="scale">${icon('info')} Barème indicatif · ${method}</button>
 <h3>Composition</h3><p>${f.ingredients}</p>
 <div class="source"><b>${icon('check')} Fiabilité ${f.trust.toLowerCase()}</b><p>${f.source} · Exemple fictif${f.code?'<br>Code de démonstration '+f.code:''}</p></div>
 <button class="outline" data-action="compare">${icon('compare')} Comparer avec un autre aliment</button>
 <button class="text" data-action="report">${icon('mark')} Signaler une erreur</button>
 ${data.reports.filter(d=>d.id===f.id).map(d=>`<div class="source"><b>Brouillon local · ${escapeHTML(d.topic)}</b><p>${escapeHTML(d.note)}</p><button class="text" data-delete="${data.reports.indexOf(d)}">Supprimer le brouillon</button></div>`).join('')}`);
}
function compare(other){
 const items=[selected,other];
 modal('Comparer',`<div class="comparison">${items.map(f=>{const s=score(f.points);return `<div>${thumb(f)}<h3>${f.name}</h3>${rank(s.rank)} <b>${num(s.total)} / 10</b><p>${f.why}</p></div>`}).join('')}</div>
 ${criteria.map((c,i)=>`<div class="versus"><b>${num(selected.points[i])}</b>${c} / ${weights[i]}<b>${num(other.points[i])}</b></div>`).join('')}
 <div class="versus"><b>${selected.trust}</b>Fiabilité<b>${other.trust}</b></div>
 <button class="primary" data-food="${other.id}">Voir la fiche · ${other.name}</button><button class="text" data-action="compare">Changer d’aliment</button>`,true);
}
function methodInfo(back){
 modal('Le score ancestral',`<p>La note illustre la proximité avec le profil ancestral du manifeste. Elle ne mesure pas un effet sur ta santé.</p>
 <h3>Barème de démonstration</h3><p>Transformation sur 4, composition sur 3 et mode de production sur 3. La somme donne une note sur 10. Si un critère manque, la note reste en attente.</p>
 <div class="scale">${grades.map(([r,min])=>`<div>${rank(r)}<small>≥ ${num(min)}</small></div>`).join('')}</div>
 <h3>Fiabilité des données</h3><p>Elle dépend des sources disponibles et reste séparée de la note. Une déclaration à confirmer donne une fiabilité moyenne.</p>
 <div class="source"><b>${method} · Données fictives</b><p>Les fiches, leurs codes et leurs justificatifs sont des exemples. Les points et les seuils restent à valider.</p></div>
 <button class="text" data-action="guide">Comment tester l’application ?</button>`,back);
}
function codeEntry(){
 modal('Code-barres',`<form id="ean"><label>Numéro du produit<input name="code" inputmode="numeric" maxlength="20" required placeholder="8, 12 ou 13 chiffres"></label>
 <div role="alert" id="codeError"></div><button class="primary">Rechercher</button></form>
 <p>Seul le code est transmis à Open Food Facts. Pour essayer, utilise ce produit réel.</p>
 <button class="sample" data-code="3017620422003">Nutella <small>3017620422003</small></button>`);
 $('#ean').onsubmit=e=>{
   e.preventDefault();
   const code=Scan.gtin(e.target.elements.code.value);
   if(code)lookup(code);
   else $('#codeError').textContent='Code invalide. Vérifie les chiffres et la clé de contrôle.';
 };
 $('#ean input').focus();
}
function noCode(){
 modal('Sans code-barres',`<p>Recherche par nom parmi les aliments et les produits enregistrés.</p>
 <label>Aliment<input type="search" id="rawSearch" placeholder="Orange, œuf, bœuf…" autocomplete="off"></label>
 <div id="rawResults"></div><button class="outline" data-contribute="food">Proposer un aliment</button>`);
 const field=$('#rawSearch');
 field.oninput=()=>{
   const pool=field.value?[...Vision.foods,...foods,...Object.values(data.products)]:[...Vision.foods,...foods.filter(f=>rawIds.has(f.id))];
   $('#rawResults').innerHTML=findFoods(pool,field.value).map(f=>row(f)).join('')||'<p>Aucun aliment trouvé sur cet appareil.</p>';
 };
 field.oninput();field.focus();
}
let lookupId=0;
async function lookup(code,refresh=false){
 if(!Scan.gtin(code))return;
 const demo=foods.find(f=>f.code===code);
 if(demo){choose(demo);return}
 modal('Recherche',`<p id="looking">Consultation d’Open Food Facts…</p><p>${escapeHTML(code)}</p>`);
 const request=++lookupId;
 const current=()=>request===lookupId&&dialog.open&&$('#looking');
 const controller=new AbortController();
 const limit=setTimeout(()=>controller.abort(),13000);
 try{
   const response=await fetch('/product/'+code+(refresh?'?refresh=1':''),{signal:controller.signal,cache:'no-store'});
   if(!response.ok)throw Error('lookup');
   const {payload,source}=await response.json();
   if(!current())return;
   const f=Scan.product(payload,code);
   if(!f){
     modal('Produit inconnu',`<p>Le code ${code} est valide. Open Food Facts ne connaît pas encore ce produit.</p>
      <button class="primary" data-action="suggestFood" data-gtin="${code}">Proposer cet aliment</button>
      <button class="outline" data-action="code">Vérifier le numéro</button>`);
     return;
   }
   data.products[f.id]=f;
   selected=f;externalDetails(source);
 }catch{
   if(!current())return;
   const saved=data.products['off-'+code];
   if(saved){selected=saved;externalDetails('stale');return}
   modal('Recherche indisponible',`<p>Impossible de joindre Open Food Facts pour le code ${escapeHTML(code)}. Vérifie ta connexion.</p>
     <button class="primary" data-lookup="${code}">Réessayer</button><button class="outline" data-action="noCode">Rechercher sur cet appareil</button>`);
 }finally{clearTimeout(limit)}
}
function externalDetails(source='cache'){
 const f=selected;
 visit(f);list();
 const updated=f.modified?new Date(f.modified*1000).toLocaleDateString('fr-FR'):'';
 const label=source==='stale'?'Actualisation impossible · Fiche enregistrée':source==='cache'?'Fiche enregistrée':'Fiche récupérée';
 modal('Produit',`<div class="summary">${thumb(f)}<div><h3>${escapeHTML(f.name)}</h3><p>${escapeHTML([f.kind,f.size].filter(Boolean).join(' · '))}</p></div></div>
 <button class="text saveFood" data-action="like" ${heart()} ${data.likes.includes(f.id)?'Retirer des favoris':'Ajouter aux favoris'}</button>
 <div class="source"><b>${label}</b><p>Open Food Facts · ODbL<br>${f.code}${updated?' · Mise à jour du '+updated:''}</p></div>
 <div class="section"><h3>Score ancestral</h3><b>En attente</b></div>
 <p>Les critères de transformation, de composition et de production restent à vérifier.</p>
 <h3>Ingrédients</h3><p>${escapeHTML(f.ingredients||'Non renseignés')}</p>
 <h3>Origine déclarée</h3><p>${escapeHTML(f.origins||'Non renseignée')}</p>
 ${f.labels?`<h3>Labels déclarés</h3><p>${escapeHTML(f.labels)}</p>`:''}
 <button class="outline" data-lookup="${f.code}">Actualiser la fiche</button>
 <button class="text" data-action="report">${icon('pencil')} Proposer une correction</button>
 <button class="primary" data-action="again">Scanner un autre produit</button>`);
}
const contributions={
 food:['plus','Proposer un aliment','Un produit manque au catalogue ?','Nom de l’aliment','Composition, origine et source'],
 fix:['pencil','Corriger une fiche','Recette, origine ou erreur de calcul','Aliment concerné','Correction et source'],
 origin:['mark','Documenter une origine','Lieu, producteur ou mode d’élevage','Aliment concerné','Provenance du lot et justificatif'],
 idea:['forum','Proposer une idée','Une amélioration pour Ancestraly','Titre de ton idée','Que souhaites-tu améliorer ?']
};
function report(){contribute('fix',-1,true)}
function contribute(kind,index=-1,fromFood=false){
 const draft=data.reports[index];
 const [,title,,subject,description]=contributions[kind];
 const linked=kind==='fix'||kind==='origin';
 const id=draft?.id||(fromFood?selected.id:'');
 const options=['Recette modifiée','Origine incorrecte','Produit mal identifié','Calcul de la note','Autre'];
 const field=linked?`<select name="subject" required><option value="">Choisir un aliment</option>${[...Vision.foods,...foods,...Object.values(data.products)].map(f=>`<option value="${f.id}" ${f.id===id?'selected':''}>${escapeHTML(f.name)}</option>`).join('')}</select>`
   :`<input name="subject" required maxlength="100" value="${escapeHTML(draft?.subject||'')}">`;
 modal(title,`<form id="contribution">
 <label>${subject}${field}</label>
 ${kind==='fix'?`<label>Que faut-il revoir ?<select name="topic">${options.map(t=>`<option ${draft?.topic===t?'selected':''}>${t}</option>`).join('')}</select></label>`:''}
 <label>${description}<textarea name="note" required maxlength="900" rows="4" placeholder="${kind==='idea'?'Décris ton besoin et ta solution.':'Précise où vérifier ces informations.'}">${escapeHTML(draft?.note||'')}</textarea></label>
 <p>Brouillon local. Évite les coordonnées et les informations personnelles.</p>
 <button class="primary">Enregistrer le brouillon</button></form>
 ${draft?`<button class="text" data-discard="${index}">${icon('trash')} Supprimer le brouillon</button>`:''}`,fromFood);
 $('#contribution').onsubmit=e=>{
   e.preventDefault();
   const {subject,topic,note}=e.target.elements;
   if(!validField(subject)||!validField(note))return;
   const record={kind,topic:topic?.value||title,note:note.value.trim()};
   if(linked)record.id=subject.value;
   else record.subject=subject.value.trim();
   if(draft)data.reports[index]=record;
   else data.reports.push(record);
   save();
   if(fromFood){selected=get(record.id);details();dialog.scrollTop=dialog.scrollHeight}
   else {dialog.close();list();toast('Brouillon enregistré')}
 };
}
const actions={
 camera:capture.start,stopCamera:capture.stop,noCode,
 barcodeMode:()=>capture.mode(false),foodMode:()=>capture.mode(true),
 coverage:()=>modal('Photo IA',`<p>Le scanner peut proposer ${Vision.foods.length} aliments. Choisis-en un pour voir sa fiche ou photographie-le seul, bien éclairé.</p>${Vision.foods.map(f=>row(f)).join('')}`),
 shoot:capture.shoot,searchFood:noCode,origin:()=>contribute('origin',-1,true),
 photo:()=>{capture.stop();$('#photo').click()},
 again:()=>{dialog.close();if(tab==='scanner')capture.start();else location.hash='scanner'},
 suggestFood:button=>{contribute('food');$('#contribution textarea').value='Code-barres '+button.dataset.gtin+'\n'},
 close:()=>dialog.close(),details,report,code:codeEntry,method:()=>methodInfo(false),scale:()=>methodInfo(true),
 guide:()=>modal('Mode d’emploi',`<h3>1. Choisis un aliment</h3><p>Active la caméra, importe une photo ou saisis le code. Sans code-barres, choisis Photo IA pour identifier un fruit ou un légume, confirme la suggestion ou cherche par nom. Seul le numéro du produit est envoyé à Open Food Facts.</p>
 <h3>2. Vérifie le classement</h3><p>Ouvre l’analyse et touche un critère pour comprendre ses points. Compare deux fiches, puis teste l’entrecôte pour voir une note en attente.</p>
 <h3>3. Garde une trace</h3><p>Le cœur enregistre tes favoris. Retrouve-les dans Profil. Tes consultations et brouillons de correction restent dans ce navigateur.</p>
 <button class="primary" data-action="code">Saisir un code ${icon('barcode')}</button><button class="text" data-action="method">Comprendre le barème</button>`),
 compare:()=>modal('Comparer avec…',foods.filter(f=>f!==selected).map(f=>`<button class="sample" data-compare="${f.id}">${thumb(f)}${f.name}${icon('right')}</button>`).join(''),true),
 reset:()=>{location.hash='recherche';navigate()},
 favorites:()=>{dialog.close();location.hash='favoris'},
 menu:()=>modal('Ancestraly',`<button class="sample" data-action="favorites">${icon('star')} Favoris ${icon('right')}</button>
 <button class="sample" data-action="method">${icon('info')} Barème ${icon('right')}</button>
 <button class="sample" data-action="guide">${icon('help')} Mode d’emploi ${icon('right')}</button>
 <p>Démo 0.6.0 · ${foods.length} fiches fictives<br>Les codes produits sont transmis à Open Food Facts.</p>`),
 back:mobileBack,
 like:()=>{
  const id=selected.id,was=data.likes.includes(id);
  data.likes=was?data.likes.filter(a=>a!==id):[id,...data.likes];
  save();list();
  if(dialog.open){
    $('.saveFood').outerHTML='<button class="text saveFood" data-action="like" '+heart()+(was?' Ajouter aux favoris':' Retirer des favoris')+'</button>';
  }
  toast(was?'Retiré des favoris':'Ajouté aux favoris');
 }
};
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link&&link.hash===location.hash){e.preventDefault();navigate();return}
 const button=e.target.closest('button');
 if(!button)return;
 const d=button.dataset;
 if(d.action)actions[d.action](button);
 else if(d.lookup)lookup(d.lookup,true);
 else if(d.type){type=d.type;filters()}
 else if(d.page)location.hash=d.page==='bruts'?'classement/bruts':'classement';
 else if(d.category)location.hash='classement/'+encodeURIComponent(d.category);
 else if(d.inspect){selected=get(d.inspect);details()}
 else if(d.swap){selected=get(d.swap);compare(get(d.alt))}
 else if(d.food)choose(get(d.food));
 else if(d.compare)compare(get(d.compare));
 else if(d.code){$('#ean input').value=d.code;$('#codeError').textContent='';$('#ean input').focus()}
 else if(d.remove){
   const k=tab==='favoris'?'likes':'history';
   data[k]=data[k].filter(id=>id!==d.remove);save();list();updateBell();
 }else if(d.delete!==undefined){data.reports.splice(Number(d.delete),1);save();details()}
 else communityClick(button);
});
dialog.addEventListener('click',e=>{
 if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}
});
input.oninput=list;
$('#search').onsubmit=e=>{e.preventDefault();input.blur();const code=Scan.gtin(input.value);if(code)lookup(code);else if(matches.length)choose(matches[0])};
window.addEventListener('hashchange',navigate);
function mobileBack(){
 if(dialog.open){
   if(dialog.querySelector('.modalHead [data-action="details"]'))details();
   else dialog.close();
   return true;
 }
 if(category||rawTier){location.replace('#classement');return true}
 if(tab==='favoris'){location.replace('#profil');return true}
 if(tab!=='accueil'){location.replace('#accueil');return true}
 return false;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('#photo').onchange=e=>{const file=e.target.files[0];e.target.value='';capture.photo(file)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)capture.suspend()});
window.addEventListener('pagehide',capture.stop);
// Forum de démonstration. Les données saisies restent dans le stockage de l’appareil.
const samples=[
 {id:'miel',author:'Inès',topic:'Étiquettes',votes:24,title:'Comment reconnaître un miel chauffé ?',body:'Mon pot indique seulement « extrait à froid ». Est-ce que ça dit quelque chose sur la mise en pot ?',replies:[['Léo','Je demande à l’apiculteur la température utilisée pour la mise en pot.'],['Maya','Sur mon pot, le numéro du lot m’a permis de retrouver la fiche du rucher.']]},
 {id:'oeuf',author:'Noé',topic:'Producteurs',votes:17,title:'Que demander à la ferme quand on achète ses œufs ?',body:'J’achète en direct ce week-end. Quels détails vous aident à choisir ?',replies:[['Lina','Je demande la date de ponte et comment les poules accèdent au parcours extérieur.']]},
 {id:'yaourt',author:'Jade',topic:'Recettes',votes:12,title:'Avec quoi parfumer un yaourt nature ?',body:'Je cherche une idée pour varier les petits déjeuners.',replies:[['Romy','Des zestes d’orange et quelques amandes grillées !']]},
 {id:'boeuf',author:'Malik',topic:'Producteurs',votes:9,title:'D’où vient la viande à la coupe ?',body:'Quelle information permet de retrouver la ferme derrière un lot ?',replies:[]}
];
const topics=[...new Set(samples.map(p=>p.topic))];
let topic='Tous',sortMode='populaire';
const local=data.community??={name:'',posts:[],votes:{},comments:{},pins:[],read:[]};
local.following??=[];
const allPosts=()=>[...local.posts,...samples];
const byId=id=>allPosts().find(p=>p.id===id);
const author=p=>escapeHTML(p.mine?(local.name||'Moi'):p.author);
const tally=p=>p.votes+(local.votes[p.id]||0);
const replies=p=>[...p.replies,...(local.comments[p.id]||[]).map(t=>[local.name||'Moi',t])];
function homeScreen(){
 const recent=data.history.map(get).filter(Boolean).slice(0,4);
 const picks=foods.filter(f=>!recent.includes(f)).slice(0,4);
 const preview=items=>`<div class="recent">${items.map(f=>`<button data-inspect="${f.id}">${thumb(f)}${f.external||f.generic?'':rank(score(f.points).rank)}<span>${escapeHTML(f.name)}</span></button>`).join('')}</div>`;
 const count=alternatives(data.history).length;
 const post=allPosts()[0];
 return `<a href="#classement/bruts" class="feature">
   <div><small>À DÉCOUVRIR</small><h2>Le top des<br>aliments bruts</h2><span>Voir la tier list ${icon('next')}</span></div>
   <div class="produce" aria-hidden="true">${artwork('orange')}${artwork('avocat')}${artwork('oeuf')}</div>
 </a>
 <div class="shortcuts" role="group" aria-label="Accès rapides">
   <a href="#historique">${icon('clock')}<strong>Historique</strong><small>Derniers aliments vus</small></a>
   <a href="#recos">${icon('compare')}<strong>Recos</strong><small>${count?count+' alternative'+(count>1?'s':''):'Comparer les produits'}</small></a>
   <a href="#classement">${icon('trophy')}<strong>Classement</strong><small>Par catégorie</small></a>
   <a href="#recherche">${icon('search')}<strong>Recherche</strong><small>Nom ou code-barres</small></a>
 </div>
 <div class="blockTitle"><h2>À explorer</h2><a href="#recherche">Tout voir ${icon('right')}</a></div>
 ${preview(picks)}
 ${recent.length?`<div class="blockTitle"><h2>Vus récemment</h2><a href="#historique">Historique ${icon('right')}</a></div>
 ${recent.length<3?recent.map(f=>row(f)).join(''):preview(recent)}`:''}
 <div class="blockTitle"><h2>Dans le forum</h2><a href="#forum">Tout voir ${icon('right')}</a></div>
 ${postPreview(post)}`;
}
function postPreview(post){
 return `<button class="teaser" data-thread="${post.id}"><span class="byline">${avatar(post)}${author(post)} · ${escapeHTML(post.topic)}</span><strong>${escapeHTML(post.title)}</strong></button>`;
}
function communityScreen(){
 const drafts=data.reports.map((d,index)=>`<button class="contribution" data-edit="${index}">
   ${icon('pencil')}<span><strong>${escapeHTML(get(d.id)?.name||d.subject||'Fiche')}</strong>
   <small>${escapeHTML(d.topic)}</small></span>${icon('right')}</button>`).reverse();
 return `<div class="contributeIntro"><h2>Contribuer à Ancestraly</h2>
   <p>Enrichis le catalogue ou propose une amélioration.</p></div>
 <div class="group">${Object.entries(contributions).map(([kind,[symbol,title,hint]],i)=>`
   <button class="contribution" data-contribute="${kind}"><span class="avatar tone${i}">${icon(symbol)}</span>
   <span><strong>${title}</strong><small>${hint}</small></span>${icon('right')}</button>`).join('')}</div>
 <div class="blockTitle"><h2>Mes brouillons (${drafts.length})</h2></div>
 ${drafts.length?`<div class="group">${drafts.join('')}</div>`:''}
 <p class="demoNote">Tes contributions restent sur cet appareil. Rien n’est envoyé pour le moment.</p>
 <a class="contribution forumLink" href="#forum">${icon('forum')}<span><strong>Forum</strong><small>Échanger avec la communauté</small></span>${icon('right')}</a>`;
}
function themePicker(){
 const posts=allPosts();
 const groups=topics.map((name,i)=>{
   const active=local.following.includes(name);
   const count=posts.filter(p=>p.topic===name).length;
   return `<div class="circleRow">
    <button data-group="${name}"><span class="avatar tone${i}">${icon(['barcode','leaf','heart'][i])}</span>
     <span><strong>${name}</strong><small>${count} discussion${count>1?'s':''}</small></span></button>
    <button data-follow="${name}" aria-pressed="${active}" aria-label="Suivre ${name}">${active?'Suivi':'Suivre'}</button>
   </div>`;
 }).join('');
 modal('Mes thèmes',`<p>Choisis les thèmes à retrouver dans le filtre « Suivis ».</p>${groups}`);
}
function avatar(p){
 return `<span class="avatar tone${topics.indexOf(p.topic)}">${escapeHTML(Array.from(p.mine?local.name||'Moi':p.author)[0].toUpperCase())}</span>`;
}
function profileScreen(){
 const name=local.name||'Mon profil';
 const mine=allPosts().filter(p=>p.mine||local.comments[p.id]?.length).length;
 const item=(key,label,count,attr)=>`<button class="profileItem" ${attr}>${icon(key)}<strong>${label}</strong><small>${count}</small>${icon('right')}</button>`;
 return `<div class="identity"><span class="avatar">${local.name?escapeHTML(Array.from(name)[0].toUpperCase()):icon('profile')}</span>
 <div><h2>${escapeHTML(name)}</h2><small>Profil local</small></div>${iconButton('pencil','Modifier le pseudo','rename')}</div>
 <div class="group">${item('heart','Favoris',data.likes.length,'data-action="favorites"')}
 ${item('clock','Historique',data.history.length,'data-route="historique"')}
 ${item('compare','Recommandations',alternatives(data.history).length,'data-route="recos"')}</div>
 <div class="group">${item('forum','Mes discussions',mine,'data-action="mine"')}
 ${item('bookmark','Discussions enregistrées',local.pins.length,'data-action="pinned"')}</div>
 <div class="group">${item('info','Barème','','data-action="method"')}${item('help','Mode d’emploi','','data-action="guide"')}</div>
 <p class="caption">Ancestraly 0.6.0 · Catalogue mixte<br>Codes produits consultés via Open Food Facts.</p>`;
}
function postActions(p){
 const pinned=local.pins.includes(p.id);
 const vote=(v,label)=>`<button data-vote="${p.id}" data-value="${v}" aria-label="${label}" aria-pressed="${local.votes[p.id]===v}">${icon('up')}</button>`;
 return `<div class="socialActions"><span>${vote(1,'Vote positif')}<b>${tally(p)}</b>${vote(-1,'Vote négatif')}</span>
 <button data-thread="${p.id}" aria-label="Voir les réponses">${icon('forum')} ${replies(p).length}</button>
 <button data-pin="${p.id}" aria-pressed="${pinned}" aria-label="${pinned?'Retirer des enregistrements':'Enregistrer la discussion'}">${icon('bookmark')}</button></div>`;
}
function forumScreen(){
 const filtered=allPosts().filter(p=>topic==='Suivis'?local.following.includes(p.topic):topic==='Tous'||p.topic===topic);
 if(sortMode==='populaire')filtered.sort((a,b)=>tally(b)-tally(a));
 return `<p class="demoNote">Forum de démo · Échanges sur cet appareil uniquement</p>
 <div class="topicRow">${['Tous',...topics].map(t=>`<button data-topic="${t}" aria-pressed="${t===topic}">${t}</button>`).join('')}</div>
 <div class="sortRow">${['populaire','récent'].map((m,i)=>`<button data-sort="${m}" aria-pressed="${sortMode===m}">${i?'Récents':'Populaires'}</button>`).join('')}
 <button data-topic="Suivis" aria-pressed="${topic==='Suivis'}">Suivis</button>
 ${iconButton('people','Mes thèmes','themes')}</div>
 ${filtered.length?'':'<button class="outline" data-action="themes">Choisir les thèmes à suivre</button>'}
 ${filtered.map(p=>`<article class="discussion"><button class="readPost" data-thread="${p.id}">
 <span class="byline">${avatar(p)}${author(p)} · ${escapeHTML(p.topic)}</span>
 <strong>${escapeHTML(p.title)}</strong><span class="excerpt">${escapeHTML(p.body)}</span></button>
 ${postActions(p)}</article>`).join('')}`;
}
function thread(id){
 const p=byId(id);
 if(!p)return;
 modal('Discussion',`<div class="byline">${avatar(p)}${author(p)} · ${escapeHTML(p.topic)}</div>
 <h3 class="threadTitle">${escapeHTML(p.title)}</h3><p class="postBody">${escapeHTML(p.body)}</p>
 ${postActions(p)}<form id="answer"><label>Ta réponse<textarea name="reply" rows="2" maxlength="800" required placeholder="Ajouter un commentaire…"></textarea></label>
 <button class="primary">Répondre sur cet appareil</button></form>
 <div id="replies">${replies(p).reverse().map(([name,t])=>`<div class="reply"><b>${escapeHTML(name)}</b><p>${escapeHTML(t)}</p></div>`).join('')}</div>`);
 $('#answer').onsubmit=e=>{
   e.preventDefault();
   const field=e.target.elements.reply;
   if(!validField(field))return;
   (local.comments[id]??=[]).push(field.value.trim());
   save();list();thread(id);$('#replies').scrollIntoView({block:'nearest'});
 };
}
function validField(field){
 if(field.value.trim())return true;
 field.value='';field.reportValidity();return false;
}
function compose(){
 modal('Nouvelle discussion',`<form id="newTopic"><label>Thème<select name="topic">${topics.map(t=>`<option ${t===topic?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>Titre<input name="subject" required maxlength="100" placeholder="Ta question"></label>
 <label>Message<textarea rows="4" name="body" maxlength="1200" required placeholder="Donne un peu de contexte…"></textarea></label>
 <p>Cette discussion reste sur ton appareil.</p><button class="primary">Créer la discussion</button></form>`);
 $('#newTopic').onsubmit=e=>{
   e.preventDefault();
   const {subject,body,topic:choice}=e.target.elements;
   if(!validField(subject)||!validField(body))return;
   local.posts.unshift({id:'local-'+Date.now(),mine:true,topic:choice.value,title:subject.value.trim(),body:body.value.trim(),votes:0,replies:[]});
   sortMode='récent';topic='Tous';save();dialog.close();list();$('main').scrollTop=0;
 };
}
function collection(saved){
 const posts=allPosts().filter(p=>saved?local.pins.includes(p.id):p.mine||local.comments[p.id]?.length);
 modal(saved?'Discussions enregistrées':'Mes discussions',posts.map(p=>
   `<button class="sample" data-thread="${p.id}">${escapeHTML(p.title)} ${icon('right')}</button>`).join('')||
   '<p>Aucune discussion pour le moment.</p><button class="outline" data-route="forum">Explorer le forum</button>');
}
function notices(){
 return [
   ...alternatives(data.history).map(({from,to})=>({key:from.id,icon:'compare',title:'Une alternative pour '+from.name,body:to.name+' · '+note(to),route:'recos'})),
   {key:'bruts',icon:'trophy',title:'La tier list est disponible',body:'Découvre les huit aliments bruts.',route:'classement/bruts'},
   {key:'forum',icon:'forum',title:'Bienvenue sur le forum',body:'Explore les discussions de démonstration.',route:'forum'}
 ];
}
function updateBell(){
 const unread=notices().filter(n=>!local.read.includes(n.key)).length;
 document.querySelectorAll('[data-action="alerts"]').forEach(el=>{
   el.classList.toggle('unread',unread>0);
   el.title=unread?unread+' non lues':'Notifications';
 });
}
function alerts(){
 modal('Notifications',notices().map(n=>`<button class="alertRow ${local.read.includes(n.key)?'':'fresh'}" data-notice="${n.key}">${icon(n.icon)}
 <span><b>${n.title}</b><small>${n.body}</small></span>${icon('right')}</button>`).join('')+
 (notices().some(n=>!local.read.includes(n.key))?'<button class="text" data-action="readAll">Tout marquer comme lu</button>':'<p>Tout est lu.</p>'));
}
function rename(){
 modal('Modifier le pseudo',`<form id="rename"><label>Pseudo<input name="nickname" value="${escapeHTML(local.name)}" maxlength="24" required autocomplete="off"></label>
 <p>Ce pseudo apparaît sur tes discussions et réponses locales.</p><button class="primary">Enregistrer</button></form>`);
 $('#rename').onsubmit=e=>{
   e.preventDefault();const field=e.target.elements.nickname;
   if(!validField(field))return;
   local.name=field.value.trim();save();dialog.close();list();
 };
}
Object.assign(actions,{compose,alerts,rename,themes:themePicker,pinned:()=>collection(true),mine:()=>collection(false),
 readAll:()=>{local.read=[...new Set([...local.read,...notices().map(n=>n.key)])];save();updateBell();alerts()}
});
function communityClick(button){
 const d=button.dataset;
 if(d.route){dialog.close();location.hash=d.route}
 else if(d.contribute)contribute(d.contribute);
 else if(d.edit!==undefined)contribute(data.reports[d.edit].kind||'fix',Number(d.edit));
 else if(d.discard!==undefined){data.reports.splice(Number(d.discard),1);save();dialog.close();list()}
 else if(d.group){topic=d.group;dialog.close();list()}
 else if(d.follow){
   local.following=local.following.includes(d.follow)?local.following.filter(t=>t!==d.follow):[...local.following,d.follow];
   save();list();if(dialog.open)themePicker();
 }
 else if(d.topic){topic=d.topic;list()}
 else if(d.sort){sortMode=d.sort;list()}
 else if(d.thread){
   if(dialog.open&&$('#answer'))$('#answer textarea').focus();
   else thread(d.thread);
 }
 else if(d.notice){
   const n=notices().find(n=>n.key===d.notice);
   if(!n)return;
   if(!local.read.includes(n.key))local.read.push(n.key);
   save();updateBell();dialog.close();location.hash=n.route;
 }else if(d.vote||d.pin){
   const id=d.vote||d.pin;
   if(d.pin)local.pins=local.pins.includes(id)?local.pins.filter(k=>k!==id):[id,...local.pins];
   else local.votes[id]=local.votes[id]===Number(d.value)?0:Number(d.value);
   save();
   if(dialog.open)button.closest('.socialActions').outerHTML=postActions(byId(id));
   list();
 }
}

navigate();
