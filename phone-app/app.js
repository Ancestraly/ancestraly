const $=s=>document.querySelector(s);
const paths={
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
const get=id=>foods.find(f=>f.id===id);
const num=v=>v===null?'—':String(v).replace('.',',');
const rank=r=>`<span class="rank r${r==='?'?'X':r}" aria-label="${r==='?'?'Rang en attente':'Rang '+r}">${r}</span>`;
const thumb=f=>`<span class="thumb" style="background:${f.color}">${artwork(f.id)}</span>`;
const tabs={historique:['clock','Historique'],recos:['compare','Recos'],scanner:['scan','Scanner'],classement:['trophy','Classement'],recherche:['search','Recherche']};
const input=$('#search input'), dialog=$('dialog');
let selected=foods[0],tab='scanner',type='Tous',matches=[],timer,temporary=false;
let data={history:[],likes:[],reports:[]};
try{
 const saved=JSON.parse(localStorage.getItem('ancestraly-demo-v1'));
 if(saved&&['history','likes','reports'].every(k=>Array.isArray(saved[k]))) data=saved;
}catch{temporary=true}
function save(){
 try{localStorage.setItem('ancestraly-demo-v1',JSON.stringify(data))}catch{temporary=true}
}
function toast(msg){
 const t=$('#toast');
 t.textContent=msg+(temporary?' · Session temporaire':'');t.classList.add('visible');
 clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('visible'),2800);
}
function visit(f){
 data.history=[f.id,...data.history.filter(id=>id!==f.id)];
 save();
}
function heart(){
 const yes=data.likes.includes(selected.id);
 return `aria-label="${yes?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${yes}">${icon('heart')}`;
}
function hero(animate=false){
 const f=selected,{rank:r,total}=score(f.points);
 $('#art').innerHTML=artwork(f.id);
 $('.heart').outerHTML='<button class="heart" data-action="like" '+heart()+'</button>';
 $('.dots').innerHTML=foods.filter((_,i)=>Math.abs(i-Math.max(2,Math.min(foods.length-3,foods.indexOf(f))))<=2).map(a=>`<button data-food="${a.id}" aria-label="Scanner ${a.name}" aria-pressed="${a===f}"></button>`).join('');
 $('.result').innerHTML=`<div class="summary"><div><h2>${f.name}</h2><p>${f.kind} · ${f.size}</p></div><div class="rating">${rank(r)}<strong>${num(total)}<small>/10</small></strong></div></div>
 <p class="reason">${f.why}</p>
 <div class="trust">${icon('check')} Fiabilité ${f.trust.toLowerCase()}</div>
 <button class="primary" data-action="details">Voir l’analyse ${icon('next')}</button>
 <button class="text barcode" data-action="code">${icon('barcode')} Saisir un code-barres</button>`;
 if(animate){
   const el=$('.stage');
   el.classList.remove('flash'); void el.offsetWidth;el.classList.add('flash');
 }
}
const sections=['Produits emballés','Aliments bruts'];
const pageTitles={historique:'Historique',favoris:'Favoris',recos:'Recommandations',classement:'Classements',recherche:'Recherche',scanner:'Scanner'};
const iconButton=(key,title,action)=>`<button class="tool" aria-label="${title}" data-action="${action}">${icon(key)}</button>`;
const note=f=>score(f.points).total===null?'À préciser':num(score(f.points).total)+'/10';
function row(f,index,editable=false){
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
 const pool=editing?(tab==='favoris'?data.likes:data.history).map(get).filter(Boolean):foods;
 matches=findFoods(pool,input.value,type);
 if(!pool.length){
   box.innerHTML=tab==='favoris'?emptyState('favoris','Tes favoris','Touche le cœur d’une fiche pour la retrouver ici.','recherche','Chercher un aliment'):
     emptyState('historique','Ton premier scan','Les aliments que tu consultes apparaîtront ici.','scanner','Essayer le scanner');
   return;
 }
 const title=tab==='historique'?'Dernières consultations':tab==='favoris'?'Enregistrés':input.value?'Résultats':'Aliments de démonstration';
 heading.innerHTML=`<h2>${title}</h2><span>${matches.length}</span>`;
 box.innerHTML=matches.map(f=>row(f,null,editing)).join('')||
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
 const [page,kind]=location.hash.slice(1).split('/');
 tab=Object.hasOwn(pageTitles,page)?page:page==='explorer'?'recherche':'historique';
 rawTier=tab==='classement'&&kind==='bruts';
 category=tab==='classement'&&kind&& !rawTier ?
   ['tous',...foods.filter(f=>!rawIds.has(f.id)).map(f=>f.kind)].find(k=>encodeURIComponent(k)===kind):null;
 if(dialog.open)dialog.close();
 $('.viewer').hidden=tab!=='scanner';
 $('.catalog').hidden=tab==='scanner';
 $('#search').hidden=tab!=='recherche';
 input.value='';type='Tous';
 const current=tab==='favoris'?'historique':tab;
 $('nav').innerHTML=Object.entries(tabs).map(([k,[symbol,title]])=>`<a href="#${k}" ${k===current?'aria-current="page"':''}><span>${icon(symbol)}</span>${title}</a>`).join('');
 const title=category?(category==='tous'?'Tous les produits':category):pageTitles[tab];
 const back=category||tab==='favoris';
 $('.heading').innerHTML=(back?iconButton('back','Retour','back'):'')+`<h1>${title}</h1>`+
   (tab==='historique'?iconButton('star','Favoris','favorites'):'')+iconButton('menu','Menu','menu');
 $('.segments').innerHTML=tab==='classement'&&!category?sections.map((s,i)=>`<button data-page="${i?'bruts':'produits'}" aria-pressed="${Boolean(i)===rawTier}">${s}</button>`).join(''):'';
 document.title='Ancestraly · '+title;
 filters();
 $('main').scrollTop=0;
}
function choose(f){
 selected=f;visit(f);hero(true);list();
 if(dialog.open)dialog.close();
 if(tab!=='scanner')location.hash='scanner';
 $('main').scrollTop=0;
}
function modal(title,body,back=false){
 dialog.innerHTML=`<div class="modalHead">${back?`<button data-action="details" aria-label="Retour à l’analyse">${icon('left')}</button>`:''}<h2 id="modalHeading">${title}</h2><button data-action="close" aria-label="Fermer">${icon('close')}</button></div><div class="inner">${body}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function details(){
 const f=selected,{rank:r,total}=score(f.points);
 visit(f);list();
 modal('Analyse',`<div class="summary">${thumb(f)}<div><h3>${f.name}</h3><p>${f.size}</p></div>${rank(r)}</div>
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
 modal('Simuler un scan',`<p>Entre un code de démonstration ou choisis un exemple. La caméra reste éteinte.</p>
 <form id="ean"><label>Code-barres<input name="code" inputmode="numeric" pattern="[0-9]{13}" maxlength="13" required placeholder="13 chiffres"></label>
 <div role="alert" id="codeError"></div><button class="primary">Analyser</button></form>
 ${foods.filter(f=>f.code).map(f=>`<button class="sample" data-code="${f.code}">${f.name}<small>${f.code}</small></button>`).join('')}`);
 $('#ean').onsubmit=e=>{
   e.preventDefault();const f=foods.find(a=>a.code===e.target.elements.code.value);
   if(f)choose(f);else $('#codeError').textContent='Code absent de la démo. Essaie un exemple ci-dessous.';
 };
}
function report(){
 modal('Signaler une erreur',`<h3>${selected.name}</h3><form id="report">
 <label>Que faut-il revoir ?<select name="topic"><option>Recette modifiée</option><option>Origine incorrecte</option><option>Produit mal identifié</option><option>Calcul de la note</option><option>Autre</option></select></label>
 <label>Correction et source<textarea name="note" required maxlength="600" rows="4" placeholder="Indique la différence et où la vérifier."></textarea></label>
 <p>Ce brouillon reste sur ce navigateur. Aucune information n’est envoyée.</p><button class="primary">Enregistrer le brouillon</button></form>`,true);
 $('#report').onsubmit=e=>{
   e.preventDefault();const {topic,note}=e.target.elements;
   if(!note.value.trim()){note.value='';note.reportValidity();return}
   data.reports.push({id:selected.id,topic:topic.value,note:note.value.trim()});save();details();dialog.scrollTop=dialog.scrollHeight;
 };
}
const actions={
 close:()=>dialog.close(),details,report,code:codeEntry,method:()=>methodInfo(false),scale:()=>methodInfo(true),
 guide:()=>modal('Mode d’emploi',`<h3>1. Choisis un aliment</h3><p>Utilise les flèches du scanner ou la liste. Le bouton code-barres propose des exemples à saisir sans téléphone.</p>
 <h3>2. Vérifie le classement</h3><p>Ouvre l’analyse et touche un critère pour comprendre ses points. Compare deux fiches, puis teste l’entrecôte pour voir une note en attente.</p>
 <h3>3. Garde une trace</h3><p>Le cœur enregistre tes favoris. Retrouve-les avec l’étoile de l’historique. Tes consultations et brouillons de correction restent dans ce navigateur.</p>
 <button class="primary" data-action="code">Simuler un scan ${icon('barcode')}</button><button class="text" data-action="method">Comprendre le barème</button>`),
 compare:()=>modal('Comparer avec…',foods.filter(f=>f!==selected).map(f=>`<button class="sample" data-compare="${f.id}">${thumb(f)}${f.name}${icon('right')}</button>`).join(''),true),
 reset:()=>{location.hash='recherche';navigate()},
 favorites:()=>{dialog.close();location.hash='favoris'},
 menu:()=>modal('Ancestraly',`<button class="sample" data-action="favorites">${icon('star')} Favoris ${icon('right')}</button>
 <button class="sample" data-action="method">${icon('info')} Barème ${icon('right')}</button>
 <button class="sample" data-action="guide">${icon('help')} Mode d’emploi ${icon('right')}</button>
 <p>Démo 0.3 · ${foods.length} fiches fictives<br>Les données restent sur cet appareil.</p>`),
 back:mobileBack,
 prev:()=>choose(foods[(foods.indexOf(selected)+foods.length-1)%foods.length]),
 next:()=>choose(foods[(foods.indexOf(selected)+1)%foods.length]),
 like:()=>{
  const id=selected.id,was=data.likes.includes(id);
  data.likes=was?data.likes.filter(a=>a!==id):[id,...data.likes];
  save();hero();list();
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
 if(d.action)actions[d.action]();
 else if(d.type){type=d.type;filters()}
 else if(d.page)location.hash=d.page==='bruts'?'classement/bruts':'classement';
 else if(d.category)location.hash='classement/'+encodeURIComponent(d.category);
 else if(d.inspect){selected=get(d.inspect);hero();details()}
 else if(d.swap){selected=get(d.swap);hero();compare(get(d.alt))}
 else if(d.food)choose(get(d.food));
 else if(d.compare)compare(get(d.compare));
 else if(d.code){$('#ean input').value=d.code;$('#codeError').textContent='';$('#ean input').focus()}
 else if(d.remove){
   const k=tab==='favoris'?'likes':'history';
   data[k]=data[k].filter(id=>id!==d.remove);save();list();hero();
 }else if(d.delete!==undefined){data.reports.splice(Number(d.delete),1);save();details()}
});
dialog.addEventListener('click',e=>{
 if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}
});
input.oninput=list;
$('#search').onsubmit=e=>{e.preventDefault();if(matches.length){input.blur();choose(matches[0])}};
window.addEventListener('hashchange',navigate);
function mobileBack(){
 if(dialog.open){
   if(dialog.querySelector('.modalHead [data-action="details"]'))details();
   else dialog.close();
   return true;
 }
 if(category||rawTier){location.replace('#classement');return true}
 if(tab!=='historique'){location.replace('#historique');return true}
 return false;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let start;
$('.stage').addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
$('.stage').addEventListener('touchend',e=>{
 if(!start)return;
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 start=null;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)actions[dx<0?'next':'prev']();
});
document.addEventListener('keydown',e=>{
 if(dialog.open||tab!=='scanner'||e.target===input)return;
 if(e.key==='ArrowRight')actions.next();
 if(e.key==='ArrowLeft')actions.prev();
});
hero();navigate();
