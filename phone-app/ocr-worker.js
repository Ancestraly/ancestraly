// Une seule photo par worker. Le navigateur libère le moteur à la fermeture.
'use strict';
importScripts('tesseract.js');
async function bytes(file){
  const response=await fetch(file);
  if(!response.ok)throw Error('resource');
  return new Uint8Array(await response.arrayBuffer());
}
self.onmessage=async({data:{pixels,width,height}})=>{
  try{
    if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||
      width>2500||height>2500||width*height>4000000||pixels.length!==width*height)throw Error('image');
    const [core,lang]=await Promise.all([bytes('ocr.bin'),bytes('fra.bin')]);
    const t=await TesseractCore({wasmBinary:core,print(){},printErr(){}});
    t.FS.writeFile('fra.traineddata',lang);
    const api=new t.TessBaseAPI();
    const ptr=t._malloc(pixels.length);
    if(!ptr)throw Error('allocation');
    try{
      if(api.Init(null,'fra',1)!==0)throw Error('language');
      api.SetPageSegMode(6); // Un seul bloc de texte
      t.HEAPU8.set(pixels,ptr);
      api.SetImage(ptr,width,height,1,width);
      api.SetSourceResolution(300);
      const raw=api.GetUTF8Text().trim();
      self.postMessage({raw,confidence:api.MeanTextConf()});
    }finally{
      api.End();
      t.destroy(api);
      t._free(ptr);
    }
  }catch{self.postMessage({error:true})}
};
