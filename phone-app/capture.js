// Both inputs use the selected mode. Discard frames and stale callbacks on exit.
const capture=(()=>{
 let stream,timeout,decode,generation=0,food=false,label=false,cancelInference;
 function status(title,message){
   $('#scanTitle').textContent=title;
   $('#scanStatus').textContent=message;
 }
 function stop(){
   generation++;
   cancelInference?.();
   clearTimeout(timeout);
   if(stream)stream.getTracks().forEach(t=>t.stop());
   stream=null;
   const video=$('#camera');
   video.srcObject=null;video.hidden=true;
   $('#aim').hidden=false;
   $('#pauseCamera').hidden=true;
   $('[data-action="camera"]').hidden=false;
   $('[data-action="shoot"]').hidden=true;
   $('.live').textContent=label?'Étiquette':food?'Analyse locale':'Code-barres';
   if(label)status('Lire les ingrédients','Cadre la liste en français, à plat et sans reflet.');
   else if(food)status('Identifier un aliment','Centre un seul fruit ou légume bien éclairé.');
   else status('Scanner un produit','Cadre le code-barres pour retrouver sa fiche.');
 }
 function mode(next){
   label=next==='label';food=next==='food';
   stop();
   $('.viewer').dataset.mode=next;
   for(const action of ['foodMode','barcodeMode','labelMode']){
     $('[data-action="'+action+'"]').setAttribute('aria-pressed',String(action===next+'Mode'));
   }
   $('.scanTools [data-action="code"]').hidden=food||label;
   $('[data-action="manualLabel"]').hidden=!label;
   $('[data-action="searchFood"]').hidden=!food;
   $('.noCode').hidden=food||label;
   $('[data-action="coverage"]').hidden=!food;
   $('#aim').innerHTML=icon(label?'pencil':food?'leaf':'barcode');
   $('.privacy').textContent=label?'Lecture hors ligne. Relis le texte avant de l’enregistrer.':food?'Analyse locale. L’appli ne conserve aucune photo.':
     'Tes photos restent ici. Le code donne accès à la fiche et à sa photo sur Open Food Facts.';
 }
 function identify(pixels){
   return new Promise((resolve,reject)=>{
     const worker=new Worker('recognize.js');
     const finish=result=>{
       clearTimeout(timeout);
       worker.terminate();
       cancelInference=null;
       if(Array.isArray(result))resolve(result);else reject(Error(result?.stage||'chargement'));
     };
     cancelInference=()=>finish([]);
     worker.onmessage=e=>finish(e.data);
     worker.onerror=()=>finish(null);
     timeout=setTimeout(()=>finish(null),20000);
     worker.postMessage(pixels,[pixels.buffer]);
   });
 }
 async function analyze(source,w,h){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=224;
   const ctx=canvas.getContext('2d'),side=Math.min(w,h);
   ctx.drawImage(source,(w-side)/2,(h-side)/2,side,side,0,0,224,224);
   const pixels=ctx.getImageData(0,0,224,224).data;
   stop();
   const token=generation;
   status('Analyse en cours…','Recherche sur cet appareil.');
   try{
     const [answer]=await Scan.identify(pixels,{identify});
     if(token!==generation||tab!=='scanner')return;
     const food=Vision.foods.find(f=>f.name===answer?.name);
     if(!food){
       status('Aliment non reconnu','Essaie une autre photo ou recherche par nom.');return;
     }
     confirmFood(food);
   }catch(error){
     if(token===generation)status('Analyse indisponible','Réessaie ou recherche par nom.');
   }
 }
 function shoot(){
   const video=$('#camera');
   if(!(food||label)||!stream)return;
   if(video.readyState<2){status('Caméra en préparation','Réessaie dans un instant.');return}
   if(label){readLabel(video,video.videoWidth,video.videoHeight);return}
   analyze(video,video.videoWidth,video.videoHeight).catch(()=>{stop();status('Capture impossible','Essaie depuis la galerie.')});
 }
 function readLabel(source,w,h){
   try{
     const image=LabelReader.frame(source,w,h);
     stop();
     LabelReader.open(image,text=>editProduct('',text));
   }catch{stop();status('Photo illisible','Réessaie ou saisis les ingrédients à la main.')}
 }
 function read(image,width,height,photo=false){
   decode??=Scan.decoder(ZXing);
   const canvas=document.createElement('canvas');
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const scale=Math.min(1,(photo?1800:1100)/Math.max(width,height));
   const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
   for(const angle of photo?[0,90,12,-12]:[0]){
     canvas.width=angle===90?h:w;
     canvas.height=angle===90?w:h;
     ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
     ctx.translate(canvas.width/2,canvas.height/2);
     ctx.rotate(angle*Math.PI/180);
     ctx.drawImage(image,-w/2,-h/2,w,h);
     // Sample multiple horizontal strips, including the edges of a photo.
     const rows=Math.max(1,Math.floor(canvas.height/(photo?15:7)));
     for(const pos of photo?[.5,.4,.6,.3,.7,.2,.8,.1,.9]:[.5,.43,.57]){
       const pixels=ctx.getImageData(0,Math.floor(canvas.height*pos-rows/2),canvas.width,rows);
       const code=decode(pixels.data,pixels.width,pixels.height);
       if(code)return code;
     }
   }
   return null;
 }
 async function start(){
   stop();
   const token=generation;
   const video=$('#camera');
   if(!navigator.mediaDevices?.getUserMedia){
     status('Caméra indisponible',label?'Choisis une photo ou saisis les ingrédients.':food?'Choisis une photo ou recherche par nom.':'Importe une photo du code ou saisis son numéro.');return;
   }
   status('Ouverture de la caméra…','Autorise la caméra pour scanner.');
   try{
     const media=await navigator.mediaDevices.getUserMedia(label?LabelReader.cameraOptions:{video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
     if(token!==generation||tab!=='scanner'||document.hidden||dialog.open){
       media.getTracks().forEach(t=>t.stop());return;
     }
     stream=media;video.srcObject=media;video.hidden=false;
     await video.play();
     if(token!==generation)return;
     $('#aim').hidden=true;$('#pauseCamera').hidden=false;$('[data-action="camera"]').hidden=true;
     if(label||food){
       $('[data-action="shoot"]').hidden=false;
       status(label?'Cadre les ingrédients':'Centre l’aliment','Appuie sur Photographier quand l’image est nette.');
       return;
     }
     $('.live').textContent='Lecture en cours';
     status('Vise le code-barres','Place les barres à la verticale, au centre du cadre.');
     let last=null;
     const frame=()=>{
       if(token!==generation)return;
       if(!media.getVideoTracks()[0]?.enabled||!media.active){stop();return}
       if(video.readyState>=2){
         const code=read(video,video.videoWidth,video.videoHeight);
         if(code&&code===last){stop();lookup(code);return}
         last=code;
       }
       timeout=setTimeout(frame,180);
     };
     frame();
   }catch(error){
     if(token!==generation)return;
     stop();
     status(error.name==='NotAllowedError'?'Accès caméra refusé':'Caméra indisponible',label?'Choisis une photo ou saisis les ingrédients.':food?'Choisis une photo ou recherche par nom.':'Tu peux réessayer, importer une photo ou saisir le numéro.');
   }
 }
 async function photo(file){
   if(!file)return;
   stop();
   const token=generation;
   let bitmap;
   try{
     if(file.size>20*1024*1024)throw Error('size');
     status('Lecture de la photo…',(food||label)?'Préparation sur cet appareil.':'Recherche du code-barres sur cet appareil.');
     bitmap=await createImageBitmap(file);
     if(token!==generation||document.hidden||tab!=='scanner')return;
     if(label){readLabel(bitmap,bitmap.width,bitmap.height);return}
     if(food){await analyze(bitmap,bitmap.width,bitmap.height);return}
     const code=read(bitmap,bitmap.width,bitmap.height,true);
     if(code){stop();lookup(code)}
     else status('Aucun code lisible','Recadre la photo sur le code ou choisis « Sans code-barres ».');
   }catch(error){
     if(token===generation)status('Photo illisible',error.message==='size'?'Choisis une image de moins de 20 Mo.':'Essaie une photo nette en JPEG ou PNG.');
   }finally{bitmap?.close()}
 }
 // Android also pauses the activity while asking for camera permission.
 function suspend(){if(stream||cancelInference)stop()}
 return {start,stop,photo,read,suspend,mode,shoot};
})();
