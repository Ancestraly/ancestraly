const test=require('node:test');
const assert=require('node:assert/strict');
const Vision=require('./vision');
const fs=require('node:fs');
const path=require('node:path');

test('Une seule suggestion végétale suffisamment distincte',()=>{
 const p=new Float32Array(1000);
 p[954]=.62;p[951]=.2;
 assert.deepEqual(Vision.suggest(p),[{name:'Banane'}]);
 p[954]=.48;p[951]=.45;
 assert.deepEqual(Vision.suggest(p),[]);
 p[954]=.35;p[951]=.12;
 assert.deepEqual(Vision.suggest(p),[]);
 p[954]=.01;p[947]=.85;
 assert.deepEqual(Vision.suggest(p),[]);
 p[947]=0;p[948]=.8;
 assert.deepEqual(Vision.suggest(p),[{name:'Pomme'}]);
 assert.equal(new Set(Vision.foods.map(f=>f.id)).size,26);
 assert.ok(Vision.foods.every(f=>f.generic&&!f.points&&!f.code));
});

test('Le modèle embarqué rejette une image vide et libère ses tenseurs',async()=>{
 const tf=require('./tf.js'),spec=require('./vision.json');
 const bytes=fs.readFileSync(path.join(__dirname,'vision.bin'));
 const net=await tf.loadGraphModel(tf.io.fromMemory({
   modelTopology:spec.modelTopology,weightSpecs:spec.weightsManifest[0].weights,
   weightData:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
 }));
 const before=tf.memory().numTensors;
 try{
   assert.equal(spec.userDefinedMetadata.animalHead.length,1792*5);
   assert.deepEqual(await Vision.predict(tf,net,new Uint8ClampedArray(224*224*4),spec.userDefinedMetadata.animalHead),[]);
   assert.equal(tf.memory().numTensors,before);
 }finally{net.dispose()}
});

test('Le worker démarre avec la politique de sécurité de l’application',async()=>{
 const vm=require('node:vm');
 const read=file=>fs.readFileSync(path.join(__dirname,file));
 const ctx=vm.createContext({setTimeout,TextEncoder,TextDecoder,console,performance},{
   codeGeneration:{strings:false,wasm:false}
 });
 ctx.self=ctx;
 ctx.WorkerGlobalScope=Object;
 ctx.importScripts=(...names)=>names.forEach(name=>vm.runInContext(read(name).toString(),ctx));
 ctx.fetch=async name=>{
   assert.ok(['vision.json','vision.bin'].includes(name));
   const bytes=read(name);
   return {
     json:async()=>JSON.parse(bytes),
     arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
   };
 };
 let answer;
 ctx.postMessage=message=>{answer=message};
 vm.runInContext(read('recognize.js').toString(),ctx);
 await vm.runInContext('self.onmessage({data:new Uint8ClampedArray(224*224*4)})',ctx);
 assert.equal(JSON.stringify(answer),'[]');
});

test('Quatre familles, hésitation viande/poisson et abstention hors périmètre',()=>{
 assert.deepEqual(Vision.families.map(f=>f.id),['raw-meat','raw-fish','raw-egg','raw-cheese']);
 const names=['Viande','Poisson','Œuf','Fromage'];
 for(let i=0;i<4;i++){
   const scores=[0,0,0,0,.2];scores[i]=.6;
   assert.deepEqual(Vision.select(scores),[{name:names[i]}]);
 }
 assert.deepEqual(Vision.select([.44,.46,.05,.1,.2]),[{name:'Poisson'},{name:'Viande'}]);
 for(const s of [[.33,.32,0,0,.12],[.1,.12,.43,.48,0],[.5,.4,0,0,.51],[0,0,NaN,0,0],[]])
   assert.deepEqual(Vision.select(s),[]);
});

test('Les photos de contrôle sont distinctes et ne servent pas à l’entraînement',()=>{
 const rows=require('./tools/photos.json');
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.equal(new Set(rows.map(r=>r.sha256)).size,rows.length);
 const train=rows.filter(r=>r.split==='train'),holdout=rows.filter(r=>r.split==='test');
 assert.equal(train.length,149);
 assert.equal(holdout.length,36);
 for(const label of ['meat','fish','egg','cheese','other']){
   assert.equal(holdout.filter(r=>r.label===label).length,label==='other'?12:6);
 }
 assert.ok(holdout.every(r=>!train.some(t=>t.author===r.author)));
});
