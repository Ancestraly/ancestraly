const test=require('node:test');
const assert=require('node:assert/strict');
const Vision=require('./vision');
const fs=require('node:fs');
const path=require('node:path');

test('Une seule suggestion de fruit ou légume suffisamment distincte',()=>{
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
 assert.equal(new Set(Vision.foods.map(f=>f.id)).size,22);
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
   assert.deepEqual(await Vision.predict(tf,net,new Uint8ClampedArray(224*224*4)),[]);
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
