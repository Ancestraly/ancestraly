// Dev only. Use the same frozen, quantized backbone as the Android worker.
const fs=require('node:fs'),path=require('node:path');
const tf=require('../tf.js'),Vision=require('../vision.js'),spec=require('../vision.json');
const rows=require('./photos.json'),[root,mode]=process.argv.slice(2);
const bytes=fs.readFileSync(path.join(__dirname,'../vision.bin'));
async function main(){
 const net=await tf.loadGraphModel(tf.io.fromMemory({
   modelTopology:spec.modelTopology,weightSpecs:spec.weightsManifest[0].weights,
   weightData:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
 }));
 for(const row of rows){
   const file=path.join(root,row.id+'.rgba');
   const rgba=new Uint8Array(fs.readFileSync(file));
   if(mode==='extract'&&row.split==='train'){
     const embedding=tf.tidy(()=>{
       const input=tf.browser.fromPixels({data:rgba,width:224,height:224},3).toFloat().div(255).expandDims(0);
       return net.execute(input,'module_apply_default/MobilenetV2/Logits/AvgPool').dataSync();
     });
     fs.writeFileSync(file+'.f32',Buffer.from(embedding.buffer,embedding.byteOffset,embedding.byteLength));
   }
   if(mode==='evaluate'&&row.split==='test'){
     const choices=await Vision.predict(tf,net,rgba,spec.userDefinedMetadata.animalHead);
     console.log(row.id,row.label,choices.map(c=>c.name).join('/')||'-');
   }
 }
 net.dispose();
}
main().catch(e=>{console.error(e);process.exitCode=1});
