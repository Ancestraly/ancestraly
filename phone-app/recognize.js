// Dedicated worker. Terminating it cancels inference and releases model and pixels.
// TF.js 4.22 assigns this global in strict mode. Declare it to avoid its eval fallback under CSP.
var regeneratorRuntime;
self.onmessage=async({data})=>{
 let stage='moteur';
 try{
   importScripts('tf.js','vision.js');
   stage='calcul';
   await tf.setBackend('cpu');
   stage='fichiers';
   const spec=await (await fetch('vision.json')).json();
   const weightData=await (await fetch('vision.bin')).arrayBuffer();
   stage='modèle';
   const model=await tf.loadGraphModel(tf.io.fromMemory({
     modelTopology:spec.modelTopology,weightSpecs:spec.weightsManifest[0].weights,weightData
   }));
   stage='image';
   self.postMessage(await Vision.predict(tf,model,data,spec.userDefinedMetadata?.animalHead));
 }catch(error){console.warn('Photo',stage,error.message);self.postMessage({stage})}
};
