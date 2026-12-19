const assert=require('node:assert/strict');
const test=require('node:test');
const scan=require('./scanner.js');
const z=require('./zxing.js');

test('La version affichée et les deux clients Open Food Facts suivent le manifeste Android',()=>{
 const read=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,name),'utf8');
 assert.match(scan.version,/^0\.\d{2}$/);
 assert.ok(read('android/AndroidManifest.xml').includes('android:versionName="'+scan.version+'"'));
 assert.ok(read('android/ProductLookup.java').includes('Ancestraly/'+scan.version+' '));
 assert.ok(read('serve.cjs').includes('Scan.version'));
 assert.ok(read('index.html').includes('<body data-palette="braise">'));
});

// Synthetic EAN-13, EAN-8 or UPC-A image with quiet zones and guard bars.
function fixture(code,scale=4){
 const left=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
 const right=left.map(s=>s.replace(/[01]/g,c=>1-c));
 const even=right.map(s=>[...s].reverse().join(''));
 const parity=['000000','001011','001101','001110','010011','011001','011100','010101','010110','011010'];
 if(code.length===12)code='0'+code;
 const short=code.length===8;
 const flags=short?'0000':parity[code[0]];
 const digits=short?code:code.slice(1);
 const first=[...flags].map((x,i)=>(x==='1'?even:left)[digits[i]]).join('');
 const last=[...digits.slice(flags.length)].map(c=>right[c]).join('');
 const bars='0'.repeat(16)+'101'+first+'01010'+last+'101'+'0'.repeat(16);
 const w=bars.length*scale,h=34*scale;
 const rgba=new Uint8ClampedArray(w*h*4).fill(255);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(bars[Math.floor(x/scale)]==='1')rgba.fill(0,(y*w+x)*4,(y*w+x)*4+3);
 }
 return {rgba,w,h};
}
test('Décodage des pixels EAN-8, EAN-13 et UPC-A avec contrôle de clé',()=>{
 const decode=scan.decoder(z);
 for(const code of ['3017620422003','96385074','036000291452']){
   const {rgba,w,h}=fixture(code);
   const result=decode(rgba,w,h);
   assert.equal(result?.padStart(13,'0'),code.padStart(13,'0'));
 }
 const bad=fixture('3017620422004');
 assert.equal(decode(bad.rgba,bad.w,bad.h),null);
});
test('Les numéros de mauvaise longueur ou invalides ne partent pas vers le catalogue',()=>{
 for(const bad of ['00000000','3017620422004','3017620422','abc','12345678901234'])assert.equal(scan.gtin(bad),null);
 assert.equal(scan.gtin('3017 6204-22003'),'3017620422003');
});
test('Fiche attribuée au bon code, français prioritaire, aucune note inventée',()=>{
 const code='3017620422003';
 const raw={status:1,product:{code,product_name:'Original',product_name_fr:'Français',points:[4,3,3]}};
 assert.equal(scan.product(raw,code).name,'Français');
 assert.equal(scan.product(raw,code).points,undefined);
 assert.throws(()=>scan.product(raw,'96385074'));
 assert.equal(scan.product({status:0},code),null);
});
test('Sans fournisseur, aucune photo ne part. Les suggestions IA exigent confirmation.',async()=>{
 await assert.rejects(scan.identify('mock'),/no-provider/);
 const suggestions=await scan.identify('mock',{identify:async()=>[{name:'orange',points:[4,3,3]}]});
 assert.deepEqual(suggestions,[{name:'orange',requiresConfirmation:true}]);
});
module.exports=fixture;
