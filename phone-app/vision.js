// ImageNet indices exclude the model's background logit.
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
 const families=[
   ['meat','Viande','Bœuf, poulet'],
   ['fish','Poisson','Saumon, sardine, cabillaud, thon'],
   ['egg','Œuf','Œuf de poule en coquille'],
   ['cheese','Fromage','Nature ou fondu']
 ].map(([key,name,kind])=>({id:'raw-'+key,name,kind,type:'En vrac',generic:true,animal:true}));
 foods.push(...families);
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
 // Normalized MobileNet features + square-root RGB histogram. Last score = other.
 // These scores are not probabilities. They never enter the ranking engine.
 function classify(features,rgba,head){
   if(features.length!==1280||rgba.length!==224*224*4||head?.length!==1792*5)return [];
   const norm=Math.hypot(...features);
   if(!Number.isFinite(norm)||!norm)return [];
   const histogram=new Uint32Array(512);
   for(let i=0;i<rgba.length;i+=4)
     histogram[(rgba[i]>>5)*64+(rgba[i+1]>>5)*8+(rgba[i+2]>>5)]++;
   if(Math.max(...histogram)>.99*224*224)return [];
   const scores=[0,0,0,0,0];
   for(let i=0;i<1792;i++){
     const v=i<1280?features[i]/norm:Math.sqrt(histogram[i-1280]/(2*224*224));
     for(let k=0;k<5;k++)scores[k]+=head[i*5+k]*v/100000;
   }
   return select(scores);
 }
 function select(scores){
   if(scores.length!==5||!scores.every(Number.isFinite))return [];
   const [a,b]=[0,1,2,3,4].sort((i,j)=>scores[j]-scores[i]);
   if(a===4||scores[a]<.42)return [];
   const choice=i=>({name:families[i].name});
   if(scores[a]-scores[b]>=.16)return [choice(a)];
   if(a+b===1&&scores[b]>=.18&&scores[b]>Math.max(...scores.slice(2)))return [choice(a),choice(b)];
   return [];
 }
 async function predict(tf,net,rgba,head){
   const [probs,pool]=tf.tidy(()=>{
     const input=tf.browser.fromPixels({data:new Uint8Array(rgba.buffer,rgba.byteOffset,rgba.byteLength),width:224,height:224},3).toFloat().div(255).expandDims(0);
     const [features,logits]=net.execute(input,['module_apply_default/MobilenetV2/Logits/AvgPool',net.outputNodes[0]]);
     return [tf.softmax(logits.reshape([1001]).slice(1)),features];
   });
   try{
     const plant=suggest(await probs.data());
     return plant.length?plant:classify(await pool.data(),rgba,head);
   }finally{probs.dispose();pool.dispose()}
 }
 return {foods,families,suggest,predict,classify,select};
})();
if(typeof module!=='undefined')module.exports=Vision;
