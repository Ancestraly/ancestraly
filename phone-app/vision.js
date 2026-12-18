// ImageNet indices exclude the model's background logit. Only suggest whole foods.
const Vision=(()=>{
 const labels={
   936:'Chou',937:'Brocoli',938:'Chou-fleur',939:'Courgette',940:'Courge spaghetti',
   941:'Courge poivrée',942:'Courge butternut',943:'Concombre',944:'Artichaut',
   945:'Poivron',946:'Cardon',948:'Pomme',949:'Fraise',950:'Orange',951:'Citron',
   952:'Figue',953:'Ananas',954:'Banane',955:'Fruit du jacquier',956:'Pomme cannelle',
   957:'Grenade',987:'Maïs'
 };
 const foods=Object.entries(labels).map(([index,name])=>({
   id:'raw-'+index,name,type:'En vrac',generic:true,kind:index>=948&&index<=957?'Fruit':'Légume'
 }));
 function suggest(probabilities){
   if(probabilities.length!==1000)return [];
   let best=-1,second=0;
   for(let i=0;i<1000;i++){
     const p=probabilities[i];
     if(!Number.isFinite(p)||p<0||p>1)return [];
     if(best<0||p>probabilities[best]){
       if(best>=0)second=probabilities[best];
       best=i;
     }else second=Math.max(second,p);
   }
   const p=probabilities[best];
   return labels[best]&&p>=.45&&p-second>=.20?[{name:labels[best]}]:[];
 }
 async function predict(tf,net,rgba){
   const probs=tf.tidy(()=>{
     const input=tf.browser.fromPixels({data:new Uint8Array(rgba.buffer,rgba.byteOffset,rgba.byteLength),width:224,height:224},3).toFloat().div(255).expandDims(0);
     return tf.softmax(net.predict(input).reshape([1001]).slice(1));
   });
   try{return suggest(await probs.data())}
   finally{probs.dispose()}
 }
 return {foods,suggest,predict};
})();
if(typeof module!=='undefined')module.exports=Vision;
