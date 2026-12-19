// No camera frames leave this module. The lookup service accepts a GTIN only.
const Scan = (() => {
 const fields='code,product_name_fr,product_name,brands,quantity,ingredients_text_fr,ingredients_text,origins,labels,last_modified_t';
 function gtin(value){
   const code=String(value).replace(/[ -]/g,'');
   if(!/^(?:\d{8}|\d{12,13})$/.test(code)||/^0+$/.test(code))return null;
   let sum=0;
   for(let i=0;i<code.length;i++)sum+=Number(code[code.length-1-i])*(i%2?3:1);
   return sum%10===0?code:null;
 }
 function product(raw,code){
   if(!gtin(code)||raw?.status===0)return null;
   const p=raw?.product;
   if(!p||raw.status!==1||!gtin(p.code)||String(p.code).padStart(13,'0')!==code.padStart(13,'0'))throw Error('invalid-product');
   const clean=(v,n=240)=>typeof v==='string'?v.trim().slice(0,n):'';
   return {id:'off-'+code,code,external:true,type:'Emballés',color:'#f5e6d4',
     name:clean(p.product_name_fr)||clean(p.product_name)||'Produit sans nom',
     kind:clean(p.brands)||'Marque non indiquée',size:clean(p.quantity),
     ingredients:clean(p.ingredients_text_fr,5000)||clean(p.ingredients_text,5000),
     origins:clean(p.origins),labels:clean(p.labels,600),modified:Number(p.last_modified_t)||0};
 }
 function decoder(z){
   const f=z.BarcodeFormat;
   const hints=new Map([[z.DecodeHintType.POSSIBLE_FORMATS,[f.EAN_13,f.EAN_8,f.UPC_A]]]);
   const reader=new z.MultiFormatOneDReader(hints);
   return (rgba,w,h)=>{
     const source=new z.RGBLuminanceSource(new Int32Array(rgba.buffer,rgba.byteOffset,w*h),w,h);
     try{
       const result=reader.decode(new z.BinaryBitmap(new z.HybridBinarizer(source)),hints);
       return gtin(result.getText());
     }catch{return null}
   };
 }
 // The adapter must be chosen by the user before a photo is handed to it.
 async function identify(image,adapter){
   if(!adapter?.identify)throw Error('no-provider');
   const candidates=await adapter.identify(image);
   return candidates.filter(c=>typeof c.name==='string'&&c.name.trim()).slice(0,3)
     .map(c=>({name:c.name.trim().slice(0,120),requiresConfirmation:true}));
 }
 return {version:'0.01',fields,gtin,product,decoder,identify};
})();
if(typeof module!=='undefined')module.exports=Scan;
