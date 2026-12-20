const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const host = '127.0.0.1';
const port = 49177;
const Scan = require('./scanner.js');
const files = ['index.html','app.js','style.css','miel.svg','contours.svg','grain.svg','logo.png','grading.js','food-facts.js','recipe-ai.js','library.js','catalogue.js','aliments.js','scanner.js','ingredients.js','vision.js','capture.js','label-text.js','label-reader.js','ocr-worker.js','tesseract.js','ocr.bin','fra.bin','zxing.js','tf.js','vision.json','vision.bin','recognize.js'];
const cache=new Map();
async function product(res,code,refresh){
  const saved=cache.get(code);
  const send=(source,payload)=>res.writeHead(payload?200:503,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({source,payload}));
  if(saved&&!refresh&&Date.now()-saved.at<86400000)return send('cache',saved.body);
  try{
    const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields='+Scan.fields,{
      headers:{'User-Agent':'Ancestraly/'+Scan.version+' (local preview; app.ancestraly.mobile)'},redirect:'error',signal:AbortSignal.timeout(9000)
    });
    if(![200,404].includes(r.status))throw Error('lookup');
    const body=await r.json();
    if(Scan.product(body,code)){
      cache.set(code,{at:Date.now(),body});
      if(cache.size>200)cache.delete(cache.keys().next().value);
    }else cache.delete(code);
    send('network',body);
  }catch{send(saved?'stale':'unavailable',saved?.body)}
}
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.bin':'application/octet-stream'};
http.createServer((req,res) => {
  const name = req.url === '/' ? 'index.html' : req.url.slice(1);
  const match=/^product\/(\d{8,13})(\?refresh=1)?$/.exec(name);
  if(req.headers.host===host+':'+port && req.method==='GET' && match && Scan.gtin(match[1]) &&
    req.headers['sec-fetch-site']==='same-origin')return product(res,match[1],!!match[2]);
  if (req.headers.host !== host + ':' + port || !['GET','HEAD'].includes(req.method) || !files.includes(name)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, name), (error, body) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': types[path.extname(name)] + (name.endsWith('.png') || name.endsWith('.bin') ? '' : '; charset=utf-8'),
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': name==='ocr-worker.js' ? "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'" :
        "default-src 'self'; img-src 'self' https://images.openfoodfacts.org/images/products/; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
    });
    res.end(body);
  });
}).listen(port,host,() => console.log('Ancestraly · http://' + host + ':' + port + '/'));
