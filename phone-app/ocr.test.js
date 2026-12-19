'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const {inflateSync}=require('node:zlib');
const {extract}=require('./label-text');
const {assessment}=require('./catalogue');
const read=file=>fs.readFileSync(join(__dirname,file));
async function runWorker(data){
  const messages=[],requests=[];
  const ctx=vm.createContext({setTimeout,clearTimeout,TextEncoder,TextDecoder,console,performance,
    location:{href:'https://local.invalid/ocr-worker.js'}},{codeGeneration:{strings:false,wasm:true}});
  ctx.self=ctx;
  ctx.postMessage=message=>messages.push(message);
  ctx.importScripts=name=>{
    assert.equal(name,'tesseract.js');
    vm.runInContext(read(name).toString(),ctx);
  };
  ctx.fetch=async name=>{
    requests.push(name);
    assert.ok(['ocr.bin','fra.bin'].includes(name));
    const b=read(name);
    return {ok:true,arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
  };
  vm.runInContext(read('ocr-worker.js').toString(),ctx);
  await ctx.onmessage({data});
  assert.equal(messages.length,1);
  return {answer:messages[0],requests};
}
test('OCR hors ligne dans un worker isolé, étiquette française et analyse après validation',async()=>{
  // Échantillon synthétique gris 8 bits, quatre lignes de texte, jamais embarqué dans l’APK.
  const pixels=inflateSync(read('fixtures/ingredients-fr.gray.deflate'));
  const {answer,requests}=await runWorker({width:1080,height:330,pixels});
  assert.deepEqual(requests,['ocr.bin','fra.bin']);
  assert.match(answer.raw,/Ingrédients.*farine de blé 62,5 %/);
  const label=extract(answer.raw);
  assert.equal(label.hasHeading,true);
  assert.match(label.text,/traces de soja/);
  assert.equal(assessment({name:'Pain de mie',ingredients:label.text,external:true}).rang,'F');
});
test('Une image non conforme est refusée avant le chargement du modèle',async()=>{
  const {answer,requests}=await runWorker({width:100,height:100,pixels:new Uint8Array(1)});
  assert.equal(answer.error,true);
  assert.deepEqual(requests,[]);
});
test('Les ressources OCR sont disponibles dans les deux versions et le calcul WASM est limité au worker',()=>{
  const build=read('android/build.py').toString(),server=read('serve.cjs').toString();
  for(const name of ['ocr-worker.js','tesseract.js','ocr.bin','fra.bin','label-text.js','label-reader.js']){
    for(const src of [build,server])assert.ok(src.includes("'"+name+"'"),name);
  }
  for(const src of [server,read('android/MainActivity.java').toString()]){
    assert.match(src,/ocr-worker\.js.*wasm-unsafe-eval/);
    assert.doesNotMatch(src,/'unsafe-eval'/);
  }
});
