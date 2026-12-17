// Petites illustrations originales. Le même dessin sert de vignette et de vue agrandie.
function artwork(id) {
  if(id==='miel')return '<img src="miel.svg" alt="" draggable="false">';
  const line=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const p='art-'+id+'-'+(++artwork.serial);
  const variant=id;
  id=({fruit:'yaourt',lait:'choco',sable:'biscuit'})[id]||id;
  const defs = [
    ['sun','#ffdb62','#ff8a08','#c84700'],['leaf','#b2cf52','#4b8728','#154421'],
    ['cake','#ffda86','#d59140','#934b1d'],['meat','#f9a394','#cf493f','#92231e'],
    ['choc','#ae623e','#723c24','#482317'],['cream','#fff','#f8f6e8','#c0bba9'],
    variant==='fruit'?['blue','#fa89ac','#bb3d6c','#692342']:['blue','#6298d8','#355790','#17325a'],
    ['red','#ff9f74','#df3a28','#8b1622'],['nut','#eaad67','#ac5426','#672c18']
  ].map(([k,a,b,c])=>'<radialGradient id="'+p+k+'" cx="32%" cy="24%" r="80%"><stop stop-color="'+a+'"/><stop offset=".65" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>').join('');
  const g=k=>'url(#'+p+k+')';
  let food = '';
  if(id==='orange'){
    const fruit='<circle cx="158" cy="189" r="115" fill="'+g('sun')+'"/>'+line(100,i=>{
      const a=i*2.4,r=Math.sqrt(i)*11;
      return '<circle cx="'+(158+r*Math.sin(a))+'" cy="'+(189+r*Math.cos(a))+'" r="'+(i%4*.4+.4)+'" fill="'+(i%3?'#ae4000':'#fff4aa')+'" opacity=".32"/>'
    });
    food=fruit+'<path d="M142 84Q157 52 133 25" stroke="#674319" stroke-width="9" fill="none"/><path d="M147 57Q215 -17 299 83Q192 101 147 57" fill="'+g('leaf')+'"/><path d="M149 57Q208 43 287 79" fill="none" stroke="#a9be51" stroke-width="3"/><g transform="translate(246 230) rotate(25) scale(.91 1)"><circle r="99" fill="'+g('sun')+'"/><circle r="93" fill="#ffefc0"/>'+line(10,i=>'<g transform="rotate('+36*i+')"><path d="M-1 -8L-26 -80Q0 -92 24 -80L2 -8Z" fill="'+g('sun')+'"/><path d="M0 -20L-9 -71 M5 -37L13 -69" stroke="#fff2a1" opacity=".65" stroke-width="3"/></g>')+'</g>';
  }
  if(id==='biscuit'){
    const cookie='<circle r="108" fill="#9e5524"/><circle cy="-6" r="107" fill="'+g('cake')+'" stroke="#c67926" stroke-width="3"/>'+line(55,i=>{
      const x=Math.sin(2.4*i)*Math.sqrt(i)*13, y=Math.cos(2.4*i)*Math.sqrt(i)*13-5;
      return '<circle cx="'+x+'" cy="'+y+'" r="'+(i%3===0?8+i%6:2.5)+'" fill="'+(i%3===0?g('choc'):'#ad682e')+'"/>'
    });
    food='<g transform="translate(134 151)">'+cookie+'</g><g transform="translate(223 214) rotate(65)">'+cookie+'</g>'
  }
  if(id==='yaourt'){
    food='<g transform="rotate(6 180 180)"><path d="M57 77L91 287Q97 311 180 311T269 287L303 77" fill="'+g('cream')+'"/><path d="M70 154Q182 178 290 154L275 251Q183 276 85 251Z" fill="'+g('blue')+'"/><ellipse cx="180" cy="79" rx="137" ry="37" fill="#bcc3ce"/><ellipse cx="180" cy="74" rx="137" ry="36" fill="'+g('blue')+'" stroke="#eee" stroke-width="4"/><g text-anchor="middle" fill="#fffdf3" font-family="Georgia"><text x="180" y="214" font-size="46">Yaourt</text><text x="180" y="242" letter-spacing="3" font-size="17">NATURE</text><path d="M147 74h66" stroke="white" stroke-width="6"/></g></g>'
  }
  if(id==='boeuf'){
    food='<g transform="rotate(-32 180 180)"><path d="M25 168Q7 38 172 64Q343 63 332 196Q321 274 183 253Q147 249 80 273Q29 286 25 168" fill="#79302a"/><path d="M25 161Q7 31 172 57Q343 56 332 189Q321 267 183 246Q147 242 80 266Q29 279 25 161" fill="'+g('meat')+'" stroke="#ffdabe" stroke-width="13"/><path d="M43 101Q135 88 133 140T101 252M129 183Q177 120 212 150T321 166M164 151Q129 99 180 60M187 145L218 105L267 89M170 241L217 157M195 225L281 185M76 226L125 187M100 210L75 152" fill="none" stroke="#ffd2bb" stroke-width="6"/></g>'
  }
  if(id==='choco'){
    food='<g transform="translate(181 177) rotate(19)"><rect x="-94" y="-146" width="188" height="292" rx="6" fill="#502518"/>'+line(15,i=>'<rect x="'+(i%3*60-88)+'" y="'+(Math.floor(i/3)*57-141)+'" width="55" height="52" rx="5" stroke="#b6724f" stroke-width="3" fill="'+g('choc')+'"/>')+'<rect x="-97" y="-42" width="194" height="192" fill="#844030"/><rect x="-97" y="-51" width="194" height="190" fill="#eab99b"/><g text-anchor="middle" fill="#57251a" font-family="Georgia"><text y="17" font-size="38">Chocolat</text><text y="47" font-size="21" font-style="italic">noir</text><text y="108" font-size="43">85 %</text></g></g>'
  }
  if(variant==='fruit')food=food.replace('NATURE','FRAISE');
  if(variant==='lait')food=food.replace('85 %','35 %').replace('noir','au lait').replace('#eab99b','#b8e4ed');
  if(variant==='sable')food=food.replaceAll(g('choc'),'#d09144');
  if(id==='pomme')food=`<path d="M180 94Q53 30 48 164Q42 236 107 306Q135 327 178 305Q242 341 278 277Q350 115 256 84Q219 76 180 94" fill="${g('red')}"/><path d="M181 112Q179 65 144 32" stroke="#57361b" stroke-width="14" fill="none"/><path d="M174 75Q194 1 286 41Q244 92 174 75" fill="${g('leaf')}"/><path d="M84 178Q81 126 116 118" stroke="#ffe0bd" stroke-width="14" stroke-linecap="round" fill="none" opacity=".65"/>`;
  if(id==='avocat')food=`<g transform="rotate(26 180 180)"><path d="M116 88C141 4 216 4 245 88L293 213C329 359 39 359 69 213Z" fill="#36652c" stroke="#194d30" stroke-width="14"/><path d="M126 93C152 21 207 21 235 93L279 214C307 333 52 333 81 214Z" fill="#cee876" stroke="#a1c545" stroke-width="10"/><ellipse cx="180" cy="219" rx="65" ry="70" fill="${g('nut')}" stroke="#f6f5aa" stroke-width="12"/></g>`;
  if(id==='oeuf')food=`<ellipse cx="122" cy="181" rx="92" ry="133" transform="rotate(-20 122 181)" fill="${g('cake')}"/><g transform="rotate(21 230 190)"><ellipse cx="229" cy="190" rx="97" ry="130" fill="${g('cream')}" stroke="#ddb888" stroke-width="8"/><circle cx="227" cy="215" r="64" fill="${g('sun')}"/><path d="M190 200Q197 178 216 178" stroke="#ffed96" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
  if(id==='carotte')food=`<g transform="rotate(38 180 180)"><path d="M181 102Q49 -7 166 32L182 77Q147 -25 212 11L195 77Q285 -1 242 68Z" fill="${g('leaf')}"/><path d="M110 128C104 64 262 66 249 140L192 322Q178 351 166 321Z" fill="${g('sun')}"/><path d="M119 145h53m-32 58h31m26-24h38m-50 67h26" fill="none" stroke="#c96312" stroke-width="9" stroke-linecap="round"/></g>`;
  if(id==='saumon')food=`<g transform="rotate(-21 180 180)"><path d="M30 116L211 71L331 155L299 254L81 281L30 201Z" fill="#394e4c"/><path d="M30 112L211 71L331 155L293 221L82 248L30 201Z" fill="#fa815a" stroke="#da5b3b" stroke-width="6"/>${line(5,i=>'<path d="M'+(50+40*i)+' '+(108-7*i)+'q26 62 70 68l-13 65" stroke="#ffd9bc" stroke-width="10" fill="none"/>')}</g>`;
  if(id==='amandes')food=[[120,125,20],[232,123,-26],[87,231,-45],[188,234,32],[274,229,4]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -88C-135 123 135 123 0 -88" fill="${g('nut')}" stroke="#89461d" stroke-width="5"/><path d="M-5 -54Q-45 22 -17 47M1 -40Q-11 9 2 44" fill="none" stroke="#ffd591" stroke-width="5"/></g>`).join('');
  return '<svg aria-hidden="true" viewBox="0 0 360 360"><defs>'+defs+'</defs><ellipse cx="180" cy="319" rx="120" ry="13" opacity=".16"/>'+food+'</svg>'
}
artwork.serial=0;

// Illustrations des états vides. Chaque dessin reprend un aliment du catalogue.
function mascot(key){
  const fruit=key==='recos'?'avocat':key==='favoris'?'pomme':'orange';
  return `<div class="mascot" aria-hidden="true"><div>${artwork(fruit)}</div>
    <svg viewBox="0 0 220 170">
      <path d="M22 104Q6 86 21 63M15 124L30 120M183 41L199 24M193 57L213 56" fill="none" stroke="#799453" stroke-linecap="round" stroke-width="4"/>
      <path fill="#f1b643" d="M37 18q3 14 14 14-11 0-14 15-2-15-13-15 11 0 13-14M187 104q3 11 12 11-9 0-12 12-2-12-11-12 9 0 11-11"/>
    </svg></div>`;
}
