// Le dialogue photo est indépendant de la fiche en cours de saisie.
const LabelReader=(()=>{
  let active;
  const cameraOptions={video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1920}},audio:false};
  // Match the centred object-fit: cover preview. Gallery images keep their full frame.
  function cameraFrame(video){
    const w=video.videoWidth,h=video.videoHeight;
    const ratio=video.clientWidth/video.clientHeight;
    if(!Number.isFinite(ratio)||ratio<=0)throw Error('empty');
    const width=Math.min(w,h*ratio),height=Math.min(h,w/ratio);
    return frame(video,width,height,(w-width)/2,(h-height)/2);
  }
  function frame(source,w,h,x=0,y=0){
    const c=document.createElement('canvas');
    const scale=Math.min(1,2500/Math.max(w,h),Math.sqrt(4000000/(w*h)));
    c.width=Math.floor(w*scale);c.height=Math.floor(h*scale);
    if(!c.width||!c.height)throw Error('empty');
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(source,x,y,w,h,0,0,c.width,c.height);
    return c;
  }
  // Un seul moteur à la fois. Une réponse annulée ne doit pas rouvrir le dialogue.
  function read(canvas,region,finish){
    const [x,y,width,height]=(region||[0,0,1,1]).map((v,i)=>Math.floor(v*(i%2?canvas.height:canvas.width)));
    if(width<90||height<22)throw Error('small');
    const data=canvas.getContext('2d').getImageData(x,y,width,height).data;
    const pixels=new Uint8Array(width*height);
    for(let i=0,j=0;i<pixels.length;i++,j+=4)pixels[i]=(77*data[j]+150*data[j+1]+29*data[j+2])>>8;
    const worker=new Worker('ocr-worker.js');
    const timer=setTimeout(()=>end({error:true}),35000);
    let stopped=false;
    function end(result){
      if(stopped)return;
      stopped=true;clearTimeout(timer);worker.terminate();
      if(result)finish(result);
    }
    worker.onerror=()=>end({error:true});
    worker.onmessage=e=>end(e.data);
    try{worker.postMessage({pixels,width,height},[pixels.buffer])}
    catch(e){end();throw e}
    return ()=>end();
  }
  function isList(data){
    if(!data?.raw)return false;
    const {hasHeading,text}=LabelText.extract(data.raw);
    if(!/[a-zÀ-ÿ]{3}/i.test(text))return false;
    if(hasHeading)return true;
    const words=text.toLowerCase().match(/\b(?:farine|lait|eau|sucre|huile|cacao|sel|levure|amidon|gluten|beurre|soja|vinaigre|ferments|blé|oeufs?|noisettes?)\b/g);
    return data.confidence>=55&&new Set(words).size>=2&&/[,;•]/.test(text);
  }
  function open(image,accept,initial=null,asFood=null){
    active?.close();
    const sheet=$('#labelSheet');
    sheet.innerHTML=`<div class="modalHead"><h2 id="labelHeading">Lire l’étiquette</h2><button aria-label="Annuler la lecture" id="cancelLabel">${icon('close')}</button></div>
      <div class="inner">
        <p class="localNotice">Français · Lecture sur cet appareil</p>
        <video playsinline muted autoplay hidden></video>
        <div class="labelView" hidden><div class="cropBox" hidden></div></div>
        <p role="status" id="labelStatus"></p>
        <div id="cropButtons" hidden><button class="outline" id="rotateLabel">Tourner ↻</button><button class="outline" id="fullLabel">Tout cadrer</button></div>
        <button class="primary" id="takeLabel" hidden>Photographier</button>
        <button class="primary" id="runLabel" hidden>Lire les ingrédients</button>
        <div id="labelReview" hidden>
          <label>Ingrédients à vérifier<textarea id="labelDraft" rows="6" spellcheck="false"></textarea></label>
          <details><summary>Texte complet détecté ${icon('down')}</summary><p id="rawLabel"></p></details>
          <button class="primary" id="useLabel">Utiliser ce texte</button>
        </div>
        <div class="labelSources">
          <button class="outline" id="startLabel">${icon('scan')} Caméra</button>
          <button class="outline" id="importLabel">${icon('photo')} Galerie</button>
        </div>
        <input hidden type="file" id="labelFile" accept="image/*">
        <button class="text" id="asFood" hidden>Reconnaître plutôt l’aliment</button>
        <button class="text" id="typeLabel">Saisir à la main</button>
      </div>`;
    const find=s=>sheet.querySelector(s);
    const view=find('.labelView'),box=find('.cropBox'),video=find('video');
    const draft=find('#labelDraft'),review=find('#labelReview'),status=find('#labelStatus');
    let canvas,region,cancelRead,stream,serial=0,origin;
    function stop(){
      serial++;
      stream?.getTracks().forEach(t=>t.stop());stream=null;
      delete sheet.dataset.livePhoto;
      video.srcObject=null;video.hidden=true;find('#takeLabel').hidden=true;
      cancelRead?.();cancelRead=null;
      find('#runLabel').disabled=false;
      view.inert=false;
    }
    function close(){
      stop();
      active=null;sheet.oncancel=null;sheet.close();
      canvas?.remove();canvas=null;sheet.replaceChildren();
    }
    function done(text){
      close();
      accept(text);
    }
    function prepare(){
      view.classList.remove('reviewing');
      review.hidden=true;find('#runLabel').hidden=!canvas;find('#cropButtons').hidden=!canvas;
      view.hidden=!canvas;find('#asFood').hidden=!asFood||!canvas;
    }
    function reset(){
      region=null;origin=null;box.hidden=true;
      prepare();
      status.textContent='Glisse sur la photo pour isoler les ingrédients, ou lis la photo entière.';
    }
    function present(next){
      stop();canvas?.remove();canvas=next;
      view.prepend(canvas);reset();sheet.scrollTop=0;
    }
    function point(e){
      const r=canvas.getBoundingClientRect();
      return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))];
    }
    view.onpointerdown=e=>{
      if(!canvas||cancelRead||!review.hidden||!e.isPrimary)return;
      view.setPointerCapture(e.pointerId);origin=point(e);
    };
    view.onpointermove=e=>{
      if(!origin||!e.isPrimary)return;
      const [x,y]=point(e),[a,b]=origin;
      if(Math.abs(x-a)<0.04||Math.abs(y-b)<0.04)return;
      region=[Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b)];
      const [left,top,width,height]=region.map(v=>v*100+'%');
      Object.assign(box.style,{left,top,width,height});box.hidden=false;
      prepare();status.textContent='Vérifie que la zone contient toute la liste, y compris les traces.';
    };
    view.onlostpointercapture=()=>{origin=null};
    find('#fullLabel').onclick=reset;
    find('#rotateLabel').onclick=()=>{
      const next=document.createElement('canvas');
      next.width=canvas.height;next.height=canvas.width;
      const ctx=next.getContext('2d');
      ctx.translate(next.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(canvas,0,0);
      present(next);
    };
    function fail(message){
      stop();prepare();status.textContent=message;
    }
    find('#startLabel').onclick=async()=>{
      stop();const token=serial;
      status.textContent='Ouverture de la caméra…';
      try{
        const media=await navigator.mediaDevices.getUserMedia(cameraOptions);
        if(token!==serial||document.hidden){media.getTracks().forEach(t=>t.stop());return}
        stream=media;video.srcObject=media;video.hidden=false;
        view.hidden=true;review.hidden=true;find('#asFood').hidden=true;
        find('#runLabel').hidden=true;find('#cropButtons').hidden=true;
        sheet.dataset.livePhoto='';sheet.scrollTop=0;
        find('#takeLabel').hidden=false;
        status.textContent='Cadre la liste de près, à plat et sans reflet.';
        await video.play();
      }catch{if(token===serial)fail('Caméra indisponible. Essaie une photo de la galerie.')}
    };
    find('#takeLabel').onclick=()=>{
      if(video.readyState<2){status.textContent='Attends que la caméra soit prête.';return}
      try{present(cameraFrame(video))}
      catch{fail('Capture impossible. Essaie la galerie.')}
    };
    const fileInput=find('#labelFile');
    find('#importLabel').onclick=()=>{stop();prepare();status.textContent='Choisis une photo nette de l’étiquette.';fileInput.click()};
    fileInput.onchange=async()=>{
      const file=fileInput.files[0];fileInput.value='';
      if(!file)return;
      stop();const token=serial;
      if(file.size>20*1024*1024){fail('Choisis une photo de moins de 20 Mo.');return}
      let bitmap;
      try{
        bitmap=await createImageBitmap(file);
        if(token===serial)present(frame(bitmap,bitmap.width,bitmap.height));
      }catch{if(token===serial)fail('Photo illisible. Essaie une image JPEG ou PNG.')}
      finally{bitmap?.close()}
    };
    function reviewText(data){
      const result=LabelText.extract(data.raw);
      if(!/[a-zÀ-ÿ]{3}/i.test(result.text)){fail('Aucun texte lisible. Essaie une photo plus proche ou tourne l’image.');return}
      find('#rawLabel').textContent=data.raw;draft.value=result.text;
      status.textContent=[data.confidence<65?'Lecture incertaine.':'',result.warning,'Compare avec le paquet, surtout les quantités et les allergènes.'].filter(Boolean).join(' ');
      find('#runLabel').hidden=true;review.hidden=false;
      view.classList.add('reviewing');
      status.scrollIntoView({block:'nearest'});
    }
    find('#runLabel').onclick=()=>{
      if(!canvas||cancelRead)return;
      stop();const token=serial;
      try{
        status.textContent='Lecture en cours sur cet appareil…';
        view.inert=true;find('#cropButtons').hidden=true;find('#runLabel').disabled=true;
        cancelRead=read(canvas,region,data=>{
          if(token!==serial)return;
          if(data.error){fail('Lecture interrompue. Réessaie sur une zone plus petite ou saisis le texte.');return}
          stop();prepare();reviewText(data);
        });
      }catch(e){fail(e.message==='small'?'Zone trop petite. Cadre une liste plus large.':'Lecture indisponible. Réessaie ou saisis les ingrédients à la main.')}
    };
    find('#asFood').onclick=()=>{
      const photo=canvas;
      if(!photo||!asFood)return;
      close();asFood(photo);
    };
    find('#useLabel').onclick=()=>{
      const value=draft.value.trim();
      if(!value||value.length>5000){
        status.textContent='Garde uniquement la liste des ingrédients, entre 1 et 5 000 caractères.';
        draft.focus();return;
      }
      done(value);
    };
    find('#typeLabel').onclick=()=>done(null);
    find('#cancelLabel').onclick=close;
    sheet.oncancel=e=>{e.preventDefault();close()};
    active={close,suspend(){if(stream||cancelRead)fail('Lecture en pause. Reprends quand tu es prêt.')}};
    sheet.showModal();sheet.scrollTop=0;
    if(image){present(image);if(initial)reviewText(initial)}
    else status.textContent='Photographie uniquement la liste des ingrédients, de près et sans reflet.';
  }
  return {open,frame,cameraFrame,cameraOptions,read,isList,close(){if(!active)return false;active.close();return true},suspend(){active?.suspend()}};
})();
