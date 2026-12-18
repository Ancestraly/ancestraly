// Camera and gallery share the same decoder. Discard frames after use.
const capture=(()=>{
 let stream,timeout,decode,generation=0;
 function status(title,message){
   $('#scanTitle').textContent=title;
   $('#scanStatus').textContent=message;
 }
 function stop(){
   generation++;
   clearTimeout(timeout);
   if(stream)stream.getTracks().forEach(t=>t.stop());
   stream=null;
   const video=$('#camera');
   video.srcObject=null;video.hidden=true;
   $('#aim').hidden=false;
   $('#pauseCamera').hidden=true;
   $('[data-action="camera"]').hidden=false;
   $('.live').textContent='Code-barres';
   status('Scanner un produit','Cadre le code-barres pour retrouver sa fiche.');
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
     status('Caméra indisponible','Importe une photo du code ou saisis son numéro.');return;
   }
   status('Ouverture de la caméra…','Autorise la caméra pour scanner.');
   try{
     const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
     if(token!==generation||tab!=='scanner'||document.hidden||dialog.open){
       media.getTracks().forEach(t=>t.stop());return;
     }
     stream=media;video.srcObject=media;video.hidden=false;
     await video.play();
     if(token!==generation)return;
     $('#aim').hidden=true;$('#pauseCamera').hidden=false;$('[data-action="camera"]').hidden=true;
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
     status(error.name==='NotAllowedError'?'Accès caméra refusé':'Caméra indisponible','Tu peux réessayer, importer une photo ou saisir le numéro.');
   }
 }
 async function photo(file){
   if(!file)return;
   stop();
   const token=generation;
   let bitmap;
   try{
     if(file.size>20*1024*1024)throw Error('size');
     status('Lecture de la photo…','Recherche du code-barres sur cet appareil.');
     bitmap=await createImageBitmap(file);
     if(token!==generation)return;
     const code=read(bitmap,bitmap.width,bitmap.height,true);
     if(code){stop();lookup(code)}
     else status('Aucun code lisible','Recadre la photo sur le code ou choisis « Sans code-barres ».');
   }catch(error){
     if(token===generation)status('Photo illisible',error.message==='size'?'Choisis une image de moins de 20 Mo.':'Essaie une photo nette en JPEG ou PNG.');
   }finally{bitmap?.close()}
 }
 function suspend(){if(stream)stop()}
 return {start,stop,photo,read,suspend};
})();
