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
// A fresh photo always starts from the family, never from a previous answer.
const animalProfiles=Vision.families.flatMap(f=>assessment(f).choices.map(c=>({
 ...f,id:f.id+'-'+c.valeur,familyId:f.id,precision:c.valeur,kind:c.libelle
})));
const get=id=>references.get(id)||animalProfiles.find(f=>f.id===id)||foods.find(f=>f.id===id)||Vision.foods.find(f=>f.id===id)||data.products[id];
const rank=r=>`<span class="rank r${r==='?'?'X':r}" aria-label="${r==='?'?'Rang en attente':'Rang '+r}">${r}</span>`;
function productPhoto(f,large=false){
 const url=Scan.safeImage(large?f.image:f.imageThumb,f.code)||Scan.safeImage(large?f.imageThumb:f.image,f.code);
 const image=url?`<img src="${escapeHTML(url)}" alt="${large?'Emballage de '+escapeHTML(f.name):''}" referrerpolicy="no-referrer" loading="${large?'eager':'lazy'}">`:'';
 return `<span class="thumb packaged productPhoto">${icon('barcode')}${large?'<small>Sans photo</small>':''}${image}</span>`;
}
document.addEventListener('error',e=>{
 if(e.target.matches?.('.productPhoto img'))e.target.remove();
},true);
const productSource=f=>f.localOnly?'Fiche personnelle':f.original?'Fiche complétée':'Open Food Facts';
const libraryArt={orange:'orange',pomme:'pomme',avocat:'avocat',carotte:'carotte','cote-de-boeuf':'boeuf',boeuf:'boeuf',miel:'miel','yaourt-nature':'yaourt','yaourt-enrichi':'yaourt',chocolat:'choco',amande:'amandes',oeuf:'oeuf',saumon:'saumon'};
const foodSymbols={
 poulet:'🍗',huitre:'🦪',crevette:'🍤',lait:'🥛','fromage-nature':'🧀','fromage-fondu':'🧀',beurre:'🧈',
 mangue:'🥭',banane:'🍌',mandarine:'🍊',pasteque:'🍉',melon:'🍈',ananas:'🍍','noix-de-coco':'🥥',
 raisin:'🍇',poire:'🍐',peche:'🍑',fraise:'🍓',kiwi:'🥝',cerise:'🍒','patate-douce':'🍠','pomme-de-terre':'🥔',
 concombre:'🥒',courge:'🎃',tomate:'🍅',poivron:'🫑',aubergine:'🍆',oignon:'🧅',ail:'🧄',brocoli:'🥦',
 'pates-seches':'🍝','pates-simples':'🍝','pain-de-mie':'🍞','melange-huiles':'🫗','cereales-petit-dejeuner':'🥣',arachide:'🥜',tournesol:'🌻',chataigne:'🌰',bonbons:'🍬',
 eau:'💧','thé':'🍵','bière':'🍺',vin:'🍷',champagne:'🍾',cocktail:'🍹'
};
const familySymbols={'Poissons et fruits de mer':'🐟','Produits laitiers':'🥛','Tubercules et racines':'🥔','Autres végétaux':'🌱','Légumineuses':'🫘','Graines, noix et pseudo-céréales':'🌾','Sucres et confiseries':'🍬','Boissons':'🥤'};
function libraryThumb(f){
 const art=libraryArt[f.entrees.produit];
 return `<span class="thumb refThumb" aria-hidden="true">${art?artwork(art):foodSymbols[f.entrees.produit]||familySymbols[f.kind]||icon('bookmark')}</span>`;
}
const thumb=f=>f.library?libraryThumb(f):f.generic?`<span class="thumb packaged">${icon(f.animal?"photo":"leaf")}</span>`:f.external?productPhoto(f):`<span class="thumb" style="background:${f.color}">${artwork(f.id)}</span>`;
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
const note=f=>foodRank(f)==='?'?'En attente':'Rang '+foodRank(f);
function row(f,index,editable=false){
 const meta=f.library?'Ancestraly':f.animal?(f.precision?'Précision confirmée':'À préciser'):f.generic?'Entier, nature':f.external?productSource(f):'Exemple · '+f.size;
 return `<div class="item"><button class="row" data-inspect="${f.id}">
 ${index?'<b class="position">'+index+'</b>':''}${thumb(f)}
 <span class="name">${escapeHTML(f.name)}<small>${escapeHTML(f.kind)} · ${meta}</small></span>
 ${rank(foodRank(f))}${editable?'':icon('right')}</button>
 ${editable?`<button class="remove" data-remove="${f.id}" aria-label="Retirer ${escapeHTML(f.name)}">${icon(tab==='favoris'?'star':'trash')}</button>`:''}</div>`;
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
   const swaps=recommendations();
   box.innerHTML=swaps.length?`<p class="caption">Mieux classés selon Ancestraly · Vérifie les ingrédients et allergènes avant de remplacer un produit.</p>`+swaps.map(({from,to,why})=>`
     <button class="swap" data-swap="${escapeHTML(from.id)}">
       <span class="pair">${thumb(from)}<span>${escapeHTML(from.name)}<small>${from.external?'Ton produit':'Démo'}</small></span>${rank(foodRank(from))}</span>
       <span class="pair">${suggestionIcon(to)}<span>${escapeHTML(to.name)}<small>${suggestionSource(to)}</small></span>${rank(foodRank(to))}</span>
       <span class="swapWhy">${escapeHTML(why)}</span><b>Comparer ${icon('next')}</b></button>`).join(''):
     emptyState('recos','Aucune alternative pour l’instant','Tes suggestions apparaîtront ici quand un produit aura une alternative mieux classée.','scanner','Scanner un produit');
   return;
 }
 const editing=tab!=='recherche';
 const pool=editing?(tab==='favoris'?data.likes:data.history).map(get).filter(Boolean):searchPool();
 matches=findFoods(pool,input.value,type,familyFilter,rankFilter);
 if(!pool.length){
   box.innerHTML=tab==='favoris'?emptyState('favoris','Tes favoris','Touche le cœur d’une fiche pour la retrouver ici.','recherche','Chercher un aliment'):
     emptyState('historique','Ton premier scan','Les aliments que tu consultes apparaîtront ici.','scanner','Essayer le scanner');
   return;
 }
 const title=tab==='historique'?'Dernières consultations':tab==='favoris'?'Enregistrés':input.value?'Résultats':type==='Mes fiches'?'Sur cet appareil':type==='Démo'?'Exemples fictifs':familyFilter||type==='Ancestraly'?'Repères Ancestraly':'Catalogue local';
 heading.innerHTML=`<h2>${title}</h2><span>${matches.length}</span>`;
 const code=!editing&&Scan.gtin(input.value);
 const create=type==='Mes fiches'?'<button class="outline createEntry" data-action="newProduct" data-gtin="">'+icon('plus')+' Créer une fiche</button>':'';
 const shown=editing?matches:matches.slice(0,pageLimit);
 const more=shown.length<matches.length?`<button class="outline" data-action="more">Voir plus · ${matches.length-shown.length} restants</button>`:'';
 const result=shown.map(f=>row(f,null,editing)).join('');
 box.innerHTML=create+((code&&!matches.length?`<button class="outline" data-scan="${code}">Rechercher le code ${code}</button>`:'')+result+more||
   (type==='Mes fiches'&&!Object.keys(data.products).length?emptyState('barcode','Aucune fiche enregistrée','Scanne un produit ou crée ta première fiche sans code-barres.','scanner','Ouvrir le scanner'):
   `<div class="empty">${icon('search')}<h3>Aucun résultat</h3><p>Essaie un autre nom ou retire les filtres.</p><button data-action="reset" class="outline">Voir tous les aliments</button></div>`));
}
function rankings(){
 if(category){
   const items=rankedFoods(category==='scans'?Object.values(data.products):foods.filter(f=>!rawIds.has(f.id)&&(category==='tous'||f.kind===category)));
   return items.map((f,i)=>row(f,foodRank(f)==='?'?null:i+1)).join('')||emptyState('historique','Aucun produit enregistré','Scanne un code-barres pour retrouver sa fiche ici.','scanner','Scanner');
 }
 if(!rawTier){
   const packed=foods.filter(f=>!rawIds.has(f.id));
   return `<button class="tierIntro" data-page="bruts"><span><strong>Tier list des aliments bruts</strong><small>Fruits, œufs, viandes et plus</small></span>${artwork('avocat')}${icon('right')}</button>`+
     `<a class="category" href="#recherche/base">${icon("search")}<span>Repères Ancestraly</span><small>${references.size}</small>${icon("right")}</a>`+
     `<button class="category" data-category="scans">${icon('barcode')}<span>Mes produits scannés</span><small>${Object.keys(data.products).length}</small>${icon('right')}</button>`+
     ['tous',...new Set(packed.map(f=>f.kind))].map(k=>{
       const items=k==='tous'?packed:packed.filter(f=>f.kind===k);
       return `<button class="category" data-category="${k}">${thumb(items[0])}<span>${k==='tous'?'Tous les exemples':k}</span><small>${items.length}</small>${icon('right')}</button>`;
     }).join('')+`<p class="caption">Classement de démonstration · ${packed.length} produits</p>`;
 }
 const raw=rankedFoods(foods.filter(f=>rawIds.has(f.id)));
 return `<div class="tierTitle"><h2>Tier list</h2><button class="text" data-action="method">${icon('info')} Barème</button></div>`+
  [...grades,'?'].map(r=>{
    const group=raw.filter(f=>foodRank(f)===r);
    const label=r==='?'?'En attente':r;
    return `<div class="tier r${r==='?'?'X':r}"><strong>${label}</strong><div>${group.map(f=>
      `<button data-inspect="${f.id}" aria-label="${f.name} · ${note(f)}">${artwork(f.id)}<span>${f.name.replace('Orange Navel','Orange').replace('Œuf fermier','Œuf').replace('Avocat Hass','Avocat').replace('Pomme Gala','Pomme').replace('Saumon frais','Saumon')}</span></button>`
    ).join('')||'<small>—</small>'}</div></div>`;
  }).join('')+'<p class="caption">Lots fictifs · Touche un aliment pour comprendre son rang.</p>';
}
const pageSize=24;
let familyFilter='',rankFilter='',pageLimit=pageSize;
function searchPool(){
 return [...Object.values(data.products),...alphabetical,...Vision.foods,...foods];
}
function refreshResults(){pageLimit=pageSize;list()}
function filters(){
 const box=$('.filters');
 box.innerHTML='';
 if(tab==='recherche'){
   const formats=['Emballés','En vrac','À la coupe'];
   const showFamilies=['Tous','Ancestraly',...formats].includes(type);
   box.innerHTML=`<div class="sources">${['Tous','Ancestraly','Mes fiches','Démo'].map(t=>`<button data-type="${t}" aria-pressed="${type===t||(t==='Tous'&&formats.includes(type))}">${t}</button>`).join('')}</div>
    ${showFamilies?`<select id="familyFilter" aria-label="Famille ou format"><option value="">Toutes les familles</option>
      <optgroup label="Repères Ancestraly">${families.map(k=>`<option${familyFilter===k?' selected':''}>${escapeHTML(k)}</option>`).join('')}</optgroup>
      ${type!=='Ancestraly'?`<optgroup label="Autres fiches par format">${formats.map(k=>`<option${type===k?' selected':''}>${k}</option>`).join('')}</optgroup>`:''}</select>`:''}
    <select id="rankFilter" aria-label="Rang"><option value="">Tous les rangs</option>${[...grades,...(type==='Ancestraly'?[]:['?'])].map(r=>`<option value="${r}"${rankFilter===r?' selected':''}>${r==='?'?'En attente':'Rang '+r}</option>`).join('')}</select>`;
   if(showFamilies)$('#familyFilter').onchange=e=>{
     const v=e.target.value;
     familyFilter=families.includes(v)?v:'';
     if(type!=='Ancestraly')type=formats.includes(v)?v:'Tous';
     refreshResults();
   };
   $('#rankFilter').onchange=e=>{rankFilter=e.target.value;refreshResults()};
 }
 refreshResults();
}
let rawTier=false,category=null;
function navigate(){
 LabelReader.close();
 if(tab==='scanner')capture.stop();
 const [page,kind]=location.hash.slice(1).split('/');
 tab=Object.hasOwn(pageTitles,page)?page:page==='explorer'?'recherche':'accueil';
 document.body.dataset.tab=tab;
 if(tab==='accueil'&&['braise','ocre'].includes(kind))document.body.dataset.palette=kind;
 if(tab==='accueil'&&kind==='vert')delete document.body.dataset.palette;
 rawTier=tab==='classement'&&kind==='bruts';
 category=tab==='classement'&&kind&& !rawTier ?
   ['scans','tous',...foods.filter(f=>!rawIds.has(f.id)).map(f=>f.kind)].find(k=>encodeURIComponent(k)===kind):null;
 if(dialog.open)dialog.close();
 $('.viewer').hidden=tab!=='scanner';
 $('.catalog').hidden=tab==='scanner';
 $('#search').hidden=tab!=='recherche';
 input.value='';type=tab==='recherche'&&kind==='base'?'Ancestraly':'Tous';familyFilter='';rankFilter='';
 const current=Object.hasOwn(tabs,tab)?tab:tab==='favoris'?'profil':'accueil';
 $('nav').innerHTML=Object.entries(tabs).map(([k,[symbol,title]])=>`<a href="#${k}" ${k===current?'aria-current="page"':''}><span>${icon(symbol)}</span>${title}</a>`).join('');
 const title=category==='scans'?'Mes produits scannés':category?(category==='tous'?'Tous les exemples':category):pageTitles[tab];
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
function confirmFood(food,other){
 const prompt=other?'Quel aliment as-tu photographié ?':food.animal?'Confirme la famille. La photo ne suffit pas pour donner un rang.':'Est-ce bien cet aliment entier, nature et sans ajout ?';
 modal('Photo',`<div id="capturedPhoto"></div><div class="summary"><div><h3>${other?'Viande ou poisson':food.name} ?</h3><p>Suggestion à confirmer</p></div></div>
 <p>${prompt}</p>
 <button class="${other?'outline':'primary'}" data-food="${food.id}">${food.animal?food.name+' · Préciser':'Confirmer et voir la fiche'}</button>
 ${other?`<button class="outline" data-food="${other.id}">${other.name} · Préciser</button>`:''}
 <button class="outline" data-action="noCode">Corriger par nom</button>
 <button class="text" id="readInstead">Lire les ingrédients sur cette photo</button>
 <button class="text" data-action="again">Reprendre une photo</button>`);
}
function recommendations(){return alternatives(data.history,data.products)}
function suggestionIcon(f){return f.reference?`<span class="thumb packaged">${icon('search')}</span>`:thumb(f)}
function suggestionSource(f){return f.library?'Repère Ancestraly':f.reference?'Idée à chercher · Repère V0.1':f.external?'Déjà dans ton historique':'Exemple fictif'}
function recommendationPanel(f){
 const swap=recommendations().find(s=>s.from.id===f.id);
 if(!swap)return '';
 const {to,why}=swap;
 return `<button class="betterChoice" data-swap="${escapeHTML(f.id)}">
   <small>${suggestionSource(to)}</small><span class="pair">${escapeHTML(to.name)}${rank(foodRank(to))}</span>
   <span>${escapeHTML(why)}</span><b>Comparer ${icon('next')}</b></button>`;
}
function precautions(f,avertissement){
 const safety=new Set([avertissement].filter(Boolean));
 const label=normalize(f.name+' '+(f.ingredients||''));
 if(/\bmiel\b/.test(label))safety.add('Pas de miel avant un an (Anses).');
 if(/\blait (?:entier )?cru\b/.test(label)||f.entrees?.traitementLait==='cru'||f.entrees?.traitementCreme==='crue')safety.add('Le lait cru peut contenir des microbes dangereux. La pasteurisation réduit ce risque (CDC).');
 return [...safety].map(t=>`<aside class="precaution">${icon('info')}<span><b>Précaution sanitaire</b> ${escapeHTML(t)}</span></aside>`).join('');
}
function confidenceLine(result){
 const evidence={
   direct:['Confiance forte','La composition et les mentions correspondent à une règle Ancestraly.'],
   indirect:['Confiance modérée','Une catégorie Open Food Facts complète les indices de la recette. Vérifie-la sur l’emballage.'],
   confirmed:['Avec ta précision','Le rang dépend de ta réponse et de la composition déclarée.'],
   partial:['À confirmer','Il manque une précision avant de classer ce produit.'],
   unknown:['Confiance indéterminée','Les données ou les règles disponibles ne permettent pas de conclure.']
 }[result.confidence];
 if(!evidence)return '';
 const [label,explanation]=evidence;
 return `<details class="confidence"><summary><span>${escapeHTML(result.family||'Produit')} · <b>${label}</b></span>${icon('down')}</summary>
   <p>${explanation}</p></details>`;
}
function hintPanel(f,hint){
 if(!hint)return '';
 // Les indices correspondent à des mots du texte original. Les traces restent
 // accessibles sous la liste des ingrédients, hors du passage surligné.
 const words=new Set(hint.evidence.map(normalize));
 const recipe=f.ingredients.split(/\b(?:traces?|peut contenir|may contain)\b/i)[0];
 const highlighted=recipe.split(/([\p{L}\p{M}]+)/gu).map(part=>
   words.has(normalize(part))?'<mark>'+escapeHTML(part)+'</mark>':escapeHTML(part)
 ).join('');
 return `<aside class="recipeHint">
   <small>${icon('search')} Lecture IA · sur cet appareil</small>
   <h4>${escapeHTML(hint.label)} ?</h4>
   <p>${escapeHTML(hint.explanation)}</p>
   <details><summary>Voir les indices ${icon('down')}</summary>
     <p>${highlighted}</p><small>Cette suggestion ne fixe pas le rang.</small>
   </details>
 </aside>`;
}
function pastaPanel(parts){
 if(!parts)return '';
 const complete=parts.every(p=>p.percent!==null);
 return `<aside class="pastaParts">
   <h4>Pâtes farcies</h4>
   ${complete?`<div class="partBar" aria-hidden="true"><i style="width:${parts[0].percent}%"></i></div>`:''}
   ${parts.map(p=>`<details><summary><span>${p.label}</span><b>${p.percent===null?'Part non indiquée':p.percent.toLocaleString('fr-FR')+' %'}</b>${icon('down')}</summary>
      <p>${escapeHTML(p.detail)}</p></details>`).join('')}
 </aside>`;
}
function blendPanel(blend){
 if(!blend)return '';
 const quality={'non raffinee':'non raffinée','raffinee industriellement':'raffinée industriellement',
   raffinee:'raffinée',desodorisee:'désodorisée',oleique:'haut oléique'};
 const part=n=>n===null?'Part inconnue':n.toLocaleString('fr-FR')+' %';
 return `<aside class="blendPanel">
   <h4>Les huiles du mélange</h4>
   ${blend.components.map(c=>`<div class="oilShare">
     <span>${escapeHTML(c.source)}<small>${escapeHTML(quality[c.quality]||c.quality||'Procédé non indiqué')}</small></span>
     <b>${part(c.units===null?null:c.units/1000)}</b>
     ${c.units===null?'':`<i aria-hidden="true" style="--share:${c.units/1000}%"></i>`}
   </div>`).join('')}
   ${blend.seedPercent===null?'':`<div class="oilTotal"><span>Huiles de graines</span><strong>${part(blend.seedPercent)}</strong></div>`}
 </aside>`;
}
function gapPanel(gap){
 if(!gap)return '';
 return `<aside class="recipeHint gap">
   <small>${icon('search')} Lecture de la recette</small>
   <h4>${escapeHTML(gap.titre)}</h4>
   <p>${escapeHTML(gap.raison)}</p>
   <div class="gapEvidence">${gap.preuves.map(({nom,parent})=>`<span>${parent?escapeHTML(parent)+' · ':''}${escapeHTML(nom)}</span>`).join('')}</div>
 </aside>`;
}
function analysisPanel(f){
 const result=assessment(f);
 const {rang,etat,raisons,question,indices,avertissement}=result;
 const title=rang?'Rang Ancestraly':etat==='methode-a-preciser'?'Règle en attente':'En attente';
 const details=raisons?.filter(Boolean)||[];
 const ref=!f.library&&(f.external||f.generic)&&matchingReference(result);
 const source=f.library?'Repère Ancestraly · V'+foodLibrary.version:f.external?(f.original||f.localOnly?productSource(f)+' · Sur cet appareil':'Données collaboratives · Vérifie ton emballage'):f.animal?(f.precision?'D’après ta précision':'Famille à préciser'):f.generic?'Aliment entier, nature · Repère générique':'Lot fictif · Exemple';
 const gap=recipeGap(f,result);
 const hint=gap?null:recipeHint(f,result);
 const message=question||(!rang&&details.length===0?'La fiche ne permet pas encore de déterminer un rang.':'');
 return `<div class="analysisPanel"><section class="assessment r${rang||'X'}">
   <div class="assessmentHead">${rank(rang||'?')}<div><h3>${title}</h3><small>${source}</small></div></div>
   ${gap?'':confidenceLine(result)}
   ${details.map(t=>`<p>${escapeHTML(t)}</p>`).join('')}
   ${!gap&&message&&!details.includes(message)?`<p class="missing">${escapeHTML(message)}</p>`:''}
   ${blendPanel(result.blend)}
   ${pastaPanel(result.parts)}
   ${gapPanel(gap)}
   ${hintPanel(f,hint)}
   ${result.ceiling?`<p class="limit"><strong>${escapeHTML(result.ceiling.label)}</strong> · Au mieux ${result.ceiling.limit} selon le barème. Le rang final reste ouvert.</p>`:''}
   ${result.answer?`${f.animal?'':`<p>Ta précision · ${escapeHTML(result.answer)}</p>`}<button class="text" data-action="clarify">Retirer ma précision</button>`:
     result.choices.length?`<div class="clarifications${f.animal?' familyOptions':''}">${result.choices.map(x=>`<button data-action="clarify" data-value="${x.valeur}">${escapeHTML(x.libelle)}</button>`).join('')}</div><small>${f.animal?'En cas de doute, laisse le rang en attente.':'Facultatif · D’après ton emballage'}</small>`:''}
   ${indices.length?`<details><summary>Informations retenues ${icon('down')}</summary><ul>${indices.map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul></details>`:''}
   <button class="text" data-action="scale">${icon('info')} Comprendre les rangs</button>
 </section>${precautions(f,avertissement)}
 ${ref?`<button class="sample refLink" data-inspect="${ref.id}">${icon('bookmark')}<span><small>Repère correspondant</small>${escapeHTML(ref.name)}</span>${icon('right')}</button>`:''}
 ${f.external&&rang?recommendationPanel(f):''}</div>`;
}
function referenceNotes(f){
 const e=f.entrees;
 const botany=[e.familleBotanique,e.partieConsommee].filter(Boolean).join(' · ');
 const group=p=>({'cote-de-boeuf':'boeuf','pates-simples':'pates-seches','melange-huiles':'huile','yaourt-enrichi':'yaourt-nature'})[p]||p;
 const similar=alphabetical.filter(x=>x!==f&&group(x.entrees.produit)===group(e.produit)&&
   (e.produit!=='huile'||[x.entrees,...x.alternativesEntrees].some(v=>[e,...f.alternativesEntrees].some(u=>u.matierePremiere===v.matierePremiere))));
 return `${botany?`<div class="source"><b>Botanique</b><p>${escapeHTML(botany)}</p></div>`:''}
 ${f.source?`<div class="source"><b>Recette de référence</b><p>${escapeHTML(f.source.split('/')[2])} · ${escapeHTML(f.consultation)}<br>Vérifie la recette sur ton emballage.</p></div>`:''}
 ${similar.length?`<h3>Comparer les variantes</h3>${similar.slice(0,3).map(x=>`<button class="sample refLink" data-compare="${x.id}">${rank(foodRank(x))}<span>${escapeHTML(x.name)}</span>${icon('compare')}</button>`).join('')}`:''}
 <button class="text" data-action="report">${icon('mark')} Signaler une erreur</button>`;
}
function details(){
 if(selected.external){externalDetails();return}
 const f=selected;
 visit(f);list();
 const title=f.library?'Base Ancestraly':f.animal?'Fiche aliment':f.generic?'Fiche générique':'Exemple · Analyse';
 modal(title,`<div class="summary">${thumb(f)}<div><h3>${escapeHTML(f.name)}</h3><p>${f.library||f.animal?escapeHTML(f.kind):f.generic?f.kind+' · En vrac':f.size}</p></div></div>
 <button class="text saveFood" data-action="like" ${heart()} ${data.likes.includes(f.id)?'Retirer des favoris':'Ajouter aux favoris'}</button>
 ${analysisPanel(f)}
 ${f.library?referenceNotes(f):f.generic?`<button class="outline" data-action="origin">Documenter l’origine</button>`:`
 <h3>Composition</h3><p>${escapeHTML(f.ingredients)}</p>
 ${criteria.map((c,i)=>`<details><summary>${c}${icon('down')}</summary><p>${escapeHTML(f.notes[i])}</p></details>`).join('')}
 <div class="source"><b>${icon('check')} Fiabilité ${f.trust.toLowerCase()}</b><p>${f.source} · Exemple fictif${f.code?'<br>Code de démonstration '+f.code:''}</p></div>
 <button class="text" data-action="report">${icon('mark')} Signaler une erreur</button>`}
 <button class="outline" data-action="compare">${icon('compare')} Comparer avec un autre aliment</button>
 ${data.reports.filter(d=>d.id===f.id).map(d=>`<div class="source"><b>Brouillon local · ${escapeHTML(d.topic)}</b><p>${escapeHTML(d.note)}</p><button class="text" data-delete="${data.reports.indexOf(d)}">Supprimer le brouillon</button></div>`).join('')}
 ${f.generic?'<button class="primary" data-action="again">Scanner un autre aliment</button>':''}`);
}
function compare(other){
 const items=[selected,other];
 modal('Comparer',`<div class="comparison">${items.map(f=>{
   const a=assessment(f);
   return `<div>${suggestionIcon(f)}<h3>${escapeHTML(f.name)}</h3>${rank(a.rang||'?')}<p>${escapeHTML(a.raisons?.[0]||a.question||'En attente')}</p><small>${f.external?productSource(f):f.animal?escapeHTML(f.kind):f.generic?'Aliment entier':suggestionSource(f)}</small>${precautions(f,a.avertissement)}</div>`;
 }).join('')}</div>
 ${other.reference?`<p class="caption">${escapeHTML(other.why)} Ce repère décrit un type d’aliment. Vérifie la composition du produit choisi.</p><button class="primary" data-action="details">Retour au produit</button>`:`<button class="primary" data-food="${other.id}">Voir la fiche · ${escapeHTML(other.name)}</button>`}<button class="text" data-action="compare">Changer d’aliment</button>`,true);
}
function methodInfo(back){
 modal('Les rangs Ancestraly',`<p>Du plus proche au plus éloigné de nos préférences alimentaires.</p>
 <div class="scale">${grades.map(r=>rank(r)).join('')}</div>
 <h3>Comment le rang est choisi</h3><p>L’application compare le produit à nos repères selon sa composition, ses transformations et son mode de production. Par exemple, pour le lait entier classique, le lait cru est A, le pasteurisé B et l’UHT C.</p>
 <h3>Comment lire les ingrédients</h3><p>Le sel est neutre. Un sucre ajouté peut coûter un rang si la recette de référence ne le compte pas déjà. Un plafond indique le meilleur rang possible. Si plusieurs plafonds se cumulent, seul le plus strict s’applique.</p>
 <h3>Pourquoi un point d’interrogation ?</h3><p>Une information manque ou la recette n’a pas encore de règle. Un rang en attente ne pénalise pas le produit.</p>
 <div class="source"><b>Référentiel alimentaire V0.1</b><p>Le rang exprime une préférence éditoriale. Il ne mesure ni les bénéfices pour la santé ni la sécurité d’un produit. La pasteurisation du lait réduit les risques microbiens.</p></div>
 <button class="text" data-action="guide">Comment tester l’application ?</button>`,back);
}
function codeEntry(){
 modal('Code-barres',`<form id="ean"><label>Numéro du produit<input name="code" inputmode="numeric" maxlength="20" required placeholder="8, 12 ou 13 chiffres"></label>
 <div role="alert" id="codeError"></div><button class="primary">Rechercher</button></form>
 <p>Le code et la photo du produit sont recherchés sur Open Food Facts. Essaie un exemple.</p>
 <button class="sample" data-code="3228857000852">Pain de mie <small>3228857000852</small></button>
 <button class="sample" data-code="8076800195057">Spaghetti n°5 <small>8076800195057</small></button>
 <button class="sample" data-code="80052760">Kinder Bueno <small>80052760</small></button>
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
   const pool=field.value?searchPool():[...Vision.families,...Vision.foods.filter(f=>!f.animal),...foods.filter(f=>rawIds.has(f.id))];
   $('#rawResults').innerHTML=findFoods(pool,field.value).map(f=>row(f)).join('')||'<p>Aucun aliment trouvé sur cet appareil.</p>';
 };
 field.oninput();field.focus();
}
let lookupId=0;
async function lookup(code,refresh=false){
 if(!Scan.gtin(code))return;
 const savedProduct=data.products['off-'+code];
 if(!refresh&&savedProduct){choose(savedProduct);return}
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
     const saved=data.products['off-'+code];
     if(saved){selected=saved;externalDetails(saved.localOnly?'local':'stale');return}
     modal('Produit inconnu',`<p>Le code ${code} est valide. Open Food Facts ne connaît pas encore ce produit.</p>
      <button class="primary" data-action="newProduct" data-gtin="${code}">Créer ma fiche sur cet appareil</button>
      <button class="outline" data-action="suggestFood" data-gtin="${code}">Proposer cet aliment</button>
      <button class="outline" data-action="code">Vérifier le numéro</button>`);
     return;
   }
   selected=data.products[f.id]=mergeProduct(f,data.products[f.id]);
   externalDetails(source);
 }catch{
   if(!current())return;
   const saved=data.products['off-'+code];
   if(saved){selected=saved;externalDetails('stale');return}
   modal('Recherche indisponible',`<p>Impossible de joindre Open Food Facts pour le code ${escapeHTML(code)}. Vérifie ta connexion.</p>
     <button class="primary" data-lookup="${code}">Réessayer</button><button class="outline" data-action="newProduct" data-gtin="${code}">Créer ma fiche sur cet appareil</button><button class="outline" data-action="noCode">Rechercher sur cet appareil</button>`);
 }finally{clearTimeout(limit)}
}
const editableFields=['name','kind','size','ingredients'];
function applyEdits(base,values){
 if(editableFields.every(k=>values[k]===base[k]))return base;
 const original=Object.fromEntries(editableFields.map(k=>[k,base[k]]));
 const result={...base,...values,original};
 delete result.precision;
 return result;
}
function mergeProduct(f,previous){
 if(!previous)return f;
 if(previous.original){
   const values=Object.fromEntries(editableFields.map(k=>[k,previous[k]===previous.original[k]?f[k]:previous[k]]));
   f=applyEdits(f,values);
 }
 if(previous.precision && JSON.stringify(f.categories)===JSON.stringify(previous.categories) && [...editableFields,'labels','modified'].every(k=>f[k]===previous[k]))f.precision=previous.precision;
 return f;
}
function baseProduct(f){
 const {original,precision,...base}=f;
 return {...base,...original};
}
function editProduct(code,text=null,existing=null){
 const current=existing||(code?data.products['off-'+code]:null);
 const f=current||(code?{...Scan.product({status:1,product:{code}},code),localOnly:true}:{
   id:'label-'+Date.now()+'-'+Math.random().toString(36).slice(2),external:true,localOnly:true,code:'',
   name:'',kind:'',size:'',ingredients:'',labels:'',origins:'',type:'Emballés',color:'#f5e6d4'
 });
 modal(current?'Modifier ma fiche':'Créer ma fiche',`<p>${code?`Code ${escapeHTML(code)} · `:'Sans code-barres · '}Tes saisies restent sur cet appareil. Vérifie le nom et la liste complète avant l’analyse.</p>
 <form id="productForm">
 <label>Nom du produit<input required name="name" maxlength="240" value="${escapeHTML(f.name==='Produit sans nom'?'':f.name)}" placeholder="Pain de mie nature"></label>
 <label>Marque<input name="kind" maxlength="240" value="${escapeHTML(f.kind==='Marque non indiquée'?'':f.kind)}"></label>
 <label>Quantité<input name="size" maxlength="240" value="${escapeHTML(f.size)}" placeholder="500 g"></label>
 <button type="button" class="outline readLabel" data-action="attachLabel">${icon('photo')} Lire une étiquette</button>
 <label>Ingrédients<textarea name="ingredients" ${code?'':'required'} maxlength="5000" rows="6" placeholder="Farine de blé, eau…">${escapeHTML(text??f.ingredients)}</textarea></label>
 <button class="primary">Enregistrer et analyser</button></form>
 ${f.original&&!f.localOnly?'<button class="text" data-action="undoProduct">Rétablir la fiche Open Food Facts</button>':''}`,!!current);
 $('#productForm').onsubmit=e=>{
   e.preventDefault();
   const fields=e.target.elements;
   if(!validField(fields.name))return;
   const values=Object.fromEntries(editableFields.map(k=>[k,fields[k].value.trim()]));
   if(!code&&!validField(fields.ingredients))return;
   if(!values.kind)values.kind='Marque non indiquée';
   selected=data.products[f.id]=applyEdits(baseProduct(f),values);
   if(f.precision&&editableFields.every(k=>f[k]===selected[k]))selected.precision=f.precision;
   externalDetails();
 };
}
function ingredientLine(i,inputs){
 let effect=i.influence||'Effet non isolé';
 if(i.famille==='Sucrant'&&inputs?.sucreAjoute&&effect==='Défavorable si ajouté')effect='Sucre ajouté · déjà pris en compte';
 if(i.famille==='Sucrant'&&['sucre','sirop'].includes(inputs?.produit))effect='Sucrant vendu seul';
 const family=i.famille&&normalize(i.nom)!==normalize(i.famille)?`<small>${escapeHTML(i.famille)}</small>`:'';
 const nested=i.composants?.map(c=>`<p>${escapeHTML(c.nom)} · ${escapeHTML(c.influence||c.famille)}</p>`).join('');
 return `<li><div><strong>${escapeHTML(i.nom)}</strong>${family}</div>
   <span class="influence">${escapeHTML(effect)}</span>
   <p>${escapeHTML(i.detail)}</p>
   ${nested?`<details><summary>Dans cet ingrédient ${icon('down')}</summary>${nested}</details>`:''}</li>`;
}
function labelPanel(f){
 const {ingredients,procedes,traces}=AncestralyIngredients.analyse(f);
 const result=assessment(f);
 const count=ingredients.length;
 return `<section class="labelPanel">
 <h3>Ingrédients${count?` <span>${count}</span>`:''}</h3>
 ${count?`<p class="readingGuide">Le rang Ancestraly porte sur la recette entière. Les effets ci-dessous ne s’additionnent pas.</p><ol>${ingredients.map(i=>ingredientLine(i,result.rang?result.inputs:null)).join('')}</ol>`:'<p>Liste indisponible. Ajoute la composition depuis ton emballage.</p>'}
 ${traces?`<p class="traces">${escapeHTML(traces)}</p>`:''}
 ${f.ingredients?`<details><summary>Lire la liste originale ${icon('down')}</summary><p>${escapeHTML(f.ingredients)}</p></details>`:''}
 <h3>Procédés repérés</h3>
 ${procedes.length?procedes.map(p=>`<div class="process"><strong>${escapeHTML(p.nom)}</strong><span class="influence">${escapeHTML(AncestralyIngredients.effets[p.nom]||'Selon la recette')}</span><small>« ${escapeHTML(p.indice)} »</small></div>`).join(''):'<p>Aucun procédé identifié dans les mentions disponibles.</p>'}
 </section>`;
}
function externalDetails(source='cache'){
 const f=selected;
 visit(f);list();
 const updated=f.modified?new Date(f.modified*1000).toLocaleDateString('fr-FR'):'';
 const label=f.localOnly?'Fiche personnelle':source==='network'?'Fiche récupérée':'Fiche enregistrée';
 modal('Produit',`<div class="summary productHead">${productPhoto(f,true)}<div><small>${escapeHTML(f.kind)}</small><h3>${escapeHTML(f.name)}</h3><p>${escapeHTML(f.size||'Quantité non indiquée')}</p></div></div>
 <div class="productTools"><button class="text saveFood" data-action="like" ${heart()} ${data.likes.includes(f.id)?'Retirer des favoris':'Ajouter aux favoris'}</button>
 <button class="text" data-action="editProduct">${icon('pencil')} ${f.ingredients?'Modifier':'Compléter'}</button></div>
 ${source==='stale'?'<p role="status">Actualisation impossible · Fiche enregistrée</p>':''}
 ${analysisPanel(f)}
 ${labelPanel(f)}
 <button class="outline" data-action="compare">${icon('compare')} Comparer avec un autre aliment</button>
 ${f.localOnly?'':`<h3>Origine déclarée</h3><p>${escapeHTML(f.origins||'Non renseignée')}</p>
 ${f.labels?`<h3>Labels déclarés</h3><p>${escapeHTML(f.labels)}</p>`:''}`}
 <div class="source"><b>${label}</b><p>${escapeHTML(f.code||'Sans code-barres')}${updated?' · Mise à jour du '+updated:''}
 ${f.localOnly?'':`<br>Contributeurs Open Food Facts · ODbL${f.image||f.imageThumb?'<br>Photo · CC BY-SA 3.0':''}`}
 ${f.original&&!f.localOnly?'<br>Tes saisies locales sont prioritaires.':''}</p></div>
 ${f.code?`<button class="outline" data-lookup="${f.code}">Actualiser la fiche</button>`:''}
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
 const options=['Recette modifiée','Origine incorrecte','Produit mal identifié','Calcul du rang','Autre'];
 const field=linked?`<select name="subject" required><option value="">Choisir un aliment</option>${[...alphabetical,...Vision.foods,...foods,...animalProfiles.filter(p=>p.id===id||data.history.includes(p.id)),...Object.values(data.products)].map(f=>`<option value="${f.id}" ${f.id===id?'selected':''}>${escapeHTML(f.precision&&f.animal?f.kind:f.name)}</option>`).join('')}</select>`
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
 newProduct:button=>editProduct(button.dataset.gtin),
 editProduct:()=>editProduct(selected.code,null,selected),
 attachLabel:()=>{
   const field=$('#productForm textarea');
   LabelReader.open(null,text=>{
     if(!field.isConnected)return;
     if(text!==null)field.value=text;
     field.focus();field.scrollIntoView({block:'center'});
   });
 },
 undoProduct:()=>{
   selected=data.products[selected.id]=baseProduct(selected);
   externalDetails();
 },
 clarify:button=>{
   const value=button.dataset.value;
   if(selected.animal){
     const family=selected.familyId||selected.id;
     const next=value?animalProfiles.find(p=>p.familyId===family&&p.precision===value):get(family);
     if(!next)return;
     // A saved contribution concerns its original profile even when the displayed choice changes.
     const previous=selected.id;
     data.history=data.history.filter(id=>id!==previous);
     data.likes=[...new Set(data.likes.map(id=>id===previous?next.id:id))];
     choose(next);return;
   }
   if(!selected.external)return;
   if(value && assessment(selected).choices.some(x=>x.valeur===value))selected.precision=value;
   else delete selected.precision;
   save();list();updateBell();
   $('.analysisPanel').outerHTML=analysisPanel(selected);
   $('.labelPanel').outerHTML=labelPanel(selected);
 },
 camera:capture.start,stopCamera:capture.stop,noCode,
 barcodeMode:()=>capture.mode('barcode'),foodMode:()=>capture.mode('food'),
 coverage:()=>modal('Photo',`<p>Cadre un seul aliment ou une liste d’ingrédients en français. Confirme toujours la suggestion.</p>
 <h3>Familles à préciser</h3><p>La photo ne révèle ni l’élevage, ni l’origine, ni le traitement du lait.</p>
 ${Vision.families.map(f=>row(f)).join('')}<h3>Fruits et légumes</h3>${Vision.foods.filter(f=>!f.animal).map(f=>row(f)).join('')}`),
 shoot:capture.shoot,searchFood:noCode,origin:()=>contribute('origin',-1,true),
 photo:()=>{capture.stop();$('#photo').click()},
 again:()=>{dialog.close();if(tab==='scanner')capture.start();else location.hash='scanner'},
 suggestFood:button=>{contribute('food');$('#contribution textarea').value='Code-barres '+button.dataset.gtin+'\n'},
 close:()=>dialog.close(),details,report,code:codeEntry,method:()=>methodInfo(false),scale:()=>methodInfo(true),
 guide:()=>modal('Mode d’emploi',`<h3>1. Choisis un aliment</h3><p>Active la caméra, importe une photo ou saisis le code. Le code-barres sert à récupérer la fiche et sa photo sur Open Food Facts. En mode Photo, cadre un seul aliment ou la liste des ingrédients. Pour la viande, le poisson, les œufs et les fromages, précise uniquement les faits vérifiables. Confirme l’aliment ou relis le texte proposé. Tes prises de vue restent sur cet appareil.</p>
 <h3>2. Vérifie le classement</h3><p>Lis les raisons du rang. Compare deux fiches, puis ouvre l’entrecôte pour voir un rang en attente.</p>
 <h3>3. Garde une trace</h3><p>Le cœur enregistre tes favoris. Retrouve-les dans Profil. Tes consultations et brouillons de correction restent dans ce navigateur.</p>
 <button class="primary" data-action="code">Saisir un code ${icon('barcode')}</button><button class="text" data-action="method">Comprendre le barème</button>`),
 compare:()=>{
   modal('Comparer avec…','<label>Nom ou code-barres<input id="compareSearch" type="search" placeholder="Lait, pomme, pain…" autocomplete="off"></label><div id="compareResults"></div>',true);
   const field=$('#compareSearch');
   const pool=[...animalProfiles.filter(p=>data.history.includes(p.id)),...searchPool()].filter(f=>f.id!==selected.id);
   let limit=30;
   function showMatches(){
     const results=findFoods(pool,field.value);
     $('#compareResults').innerHTML=results.slice(0,limit).map(f=>`<button class="sample refLink" data-compare="${f.id}">${thumb(f)}<span>${escapeHTML(f.familyId?f.kind:f.name)}<small>${f.library?'Ancestraly':f.external?productSource(f):f.generic?'Aliment générique':'Exemple'}</small></span>${rank(foodRank(f))}</button>`).join('')+(results.length>limit?'<button class="outline" id="moreComparisons">Voir plus</button>':'')||'<p>Aucun résultat</p>';
     if(results.length>limit)$('#moreComparisons').onclick=()=>{limit+=30;showMatches()};
   }
   field.oninput=()=>{limit=30;showMatches()};
   showMatches();
 },
 more:()=>{pageLimit+=pageSize;list()},
 reset:()=>{location.hash='recherche';navigate()},
 favorites:()=>{dialog.close();location.hash='favoris'},
 menu:()=>modal('Ancestraly',`<button class="sample" data-action="favorites">${icon('star')} Favoris ${icon('right')}</button>
 <button class="sample" data-action="method">${icon('info')} Barème ${icon('right')}</button>
 <button class="sample" data-action="guide">${icon('help')} Mode d’emploi ${icon('right')}</button>
 <p>Prototype V${Scan.version} · ${references.size} repères · ${foods.length} fiches fictives<br>Fiches et photos via Open Food Facts.</p>`),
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
 else if(d.scan)lookup(d.scan);
 else if(d.type){type=d.type;familyFilter='';rankFilter='';filters()}
 else if(d.page)location.hash=d.page==='bruts'?'classement/bruts':'classement';
 else if(d.category)location.hash='classement/'+encodeURIComponent(d.category);
 else if(d.inspect){selected=get(d.inspect);details()}
 else if(d.swap){
   const swap=recommendations().find(s=>s.from.id===d.swap);
   if(swap){selected=swap.from;compare(swap.to)}
 }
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
input.oninput=refreshResults;
$('#search').onsubmit=e=>{e.preventDefault();input.blur();const code=Scan.gtin(input.value);if(code)lookup(code);else if(matches.length)choose(matches[0])};
window.addEventListener('hashchange',navigate);
function mobileBack(){
 if(LabelReader.close()||capture.exitPhoto())return true;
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
document.addEventListener('visibilitychange',()=>{if(document.hidden){capture.suspend();LabelReader.suspend()}});
window.addEventListener('pagehide',()=>{capture.stop();LabelReader.close()});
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
 const picks=['orange','avocat','oeuf-fermier','pomme','carotte','miel-brut','chocolat-noir-85','yaourt-pasteurise'].map(id=>get('ref-'+id)).filter(f=>f&&!recent.includes(f)).slice(0,4);
 const preview=items=>`<div class="recent">${items.map(f=>`<button data-inspect="${f.id}">${thumb(f)}${rank(foodRank(f))}<span>${escapeHTML(f.familyId?f.kind:f.name)}</span></button>`).join('')}</div>`;
 const count=recommendations().length;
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
 <div class="blockTitle"><h2>À explorer</h2><a href="#recherche/base">Tout voir ${icon('right')}</a></div>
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
 ${item('compare','Recommandations',recommendations().length,'data-route="recos"')}</div>
 <div class="group">${item('forum','Mes discussions',mine,'data-action="mine"')}
 ${item('bookmark','Discussions enregistrées',local.pins.length,'data-action="pinned"')}</div>
 <div class="group">${item('info','Barème','','data-action="method"')}${item('help','Mode d’emploi','','data-action="guide"')}</div>
  <p class="caption">Ancestraly V${Scan.version} · Catalogue mixte<br>Codes produits consultés via Open Food Facts.</p>`;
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
   ...recommendations().map(({from,to})=>({key:from.id,icon:'compare',title:'Une alternative pour '+from.name,body:to.name+' · '+note(to),route:'recos'})),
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
 <span><b>${escapeHTML(n.title)}</b><small>${escapeHTML(n.body)}</small></span>${icon('right')}</button>`).join('')+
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
