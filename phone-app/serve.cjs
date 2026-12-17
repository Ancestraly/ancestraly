const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const host = '127.0.0.1';
const port = 49177;
const files = ['index.html','app.js','style.css','miel.svg','contours.svg','grain.svg','logo.png','catalogue.js','aliments.js'];
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
http.createServer((req,res) => {
  const name = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (req.headers.host !== host + ':' + port || !['GET','HEAD'].includes(req.method) || !files.includes(name)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, name), (error, body) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type': types[path.extname(name)] + (name.endsWith('.png') ? '' : '; charset=utf-8'),
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
    });
    res.end(body);
  });
}).listen(port,host,() => console.log('Ancestraly · http://' + host + ':' + port + '/'));
