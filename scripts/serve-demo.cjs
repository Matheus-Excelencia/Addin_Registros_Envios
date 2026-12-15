'use strict';
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const root=path.resolve(__dirname,'../public');
const explorerRoot=path.resolve(__dirname,'../local-demo');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
function resolveRequest(raw){
 let pathname;try{pathname=decodeURIComponent(new URL(raw,'http://127.0.0.1').pathname)}catch{return null}
 if(pathname==='/'||pathname==='/demo/')pathname='/demo/index.html';
 if(!/^\/(?:demo\/[a-zA-Z0-9_-]+\.html|demo\/office-mock\.js|[a-zA-Z0-9_-]+\.(?:js|css)|assets\/[a-zA-Z0-9_.-]+\.(?:svg|png|jpe?g|webp|ico|woff2))$/.test(pathname))return null;
 return path.join(root,pathname.slice(1));
}
function createServer(){return http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
 // This POST validates an in-memory draft only; no persistence or worksheet write.
 if(req.method==='POST'&&['/local-explorer/validate','/local-explorer/schema-review'].includes(req.url)){
  res.setHeader('Content-Type','application/json; charset=utf-8');
  if(req.headers.origin!=='http://'+req.headers.host||!/^127\.0\.0\.1:\d+$/.test(req.headers.host||'')||req.headers['content-type']!=='application/json'){res.writeHead(403);return res.end('{}')}
  try{let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>65536){res.writeHead(413);return res.end('{}')}chunks.push(chunk)}
   const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));const result=await (req.url==='/local-explorer/schema-review'?require('./schema-demo.cjs').schemaDemo(body):require('./mapping-demo.cjs').checkMapping(body));res.writeHead(200);return res.end(JSON.stringify(result));
  }catch{res.writeHead(400);return res.end(JSON.stringify({ok:false,message:'Não foi possível validar a configuração.'}))}
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/local-explorer/data'){
  res.setHeader('Content-Type','application/json; charset=utf-8');
  try{if(req.url.length>2048||[...url.searchParams.keys()].some(k=>!['sheet','table','header','scenario'].includes(k)||url.searchParams.getAll(k).length!==1))throw Error('invalid');const data=await require('./explorer-data.cjs').explore(url.searchParams);res.writeHead(200);return res.end(req.method==='HEAD'?undefined:JSON.stringify(data))}
  catch{res.writeHead(503);return res.end(req.method==='HEAD'?undefined:JSON.stringify({ok:false,code:'unavailable',message:'Motor local indisponível.'}))}
 }
 const local={'/local-explorer/':'explorer.html','/local-explorer/style.css':'style.css','/local-explorer/app.js':'app.js','/local-explorer/builder':'builder.html','/local-explorer/builder.js':'builder.js','/local-explorer/review':'review.html','/local-explorer/review.js':'review.js'}[url.pathname];
 if(typeof local==='string'&&['explorer.html','style.css','app.js','builder.html','builder.js','review.html','review.js'].includes(local)){
  try{const real=await fs.realpath(path.join(explorerRoot,local));if(!real.startsWith(explorerRoot+path.sep))throw Error('outside');const data=await fs.readFile(real);res.writeHead(200,{'Content-Type':mime[path.extname(real)]});return res.end(req.method==='HEAD'?undefined:data)}catch{res.writeHead(404);return res.end('Não disponível.')}
 }
 const file=resolveRequest(req.url);if(!file){res.writeHead(404);return res.end('Não disponível na homologação local.')}
 try{const real=await fs.realpath(file);if(!real.startsWith(root+path.sep))throw Error('outside');const data=await fs.readFile(real);res.writeHead(200,{'Content-Type':mime[path.extname(real)]||'application/octet-stream'});const body=path.relative(root,real)==='demo'+path.sep+'index.html'?data.toString('utf8').replace('</nav>','<a href="/local-explorer/" style="align-self:center;color:inherit;font-weight:700;padding:8px">Explorador de planilhas · Alpha.2</a><a href="/local-explorer/builder" style="align-self:center;color:inherit;font-weight:700;padding:8px">Criar formulário · Alpha.2</a></nav>'):data;res.end(req.method==='HEAD'?undefined:body)}catch{res.writeHead(404);res.end('Arquivo não encontrado.')}
})}
if(require.main===module){const server=createServer();server.on('error',e=>{console.error('Não foi possível iniciar o servidor local:',e.code);process.exitCode=1});server.listen(4173,'127.0.0.1',()=>console.log('Registra F2 — DEMO FICTÍCIA: http://127.0.0.1:4173/demo/ (Ctrl+C para encerrar)'))}
module.exports={createServer,resolveRequest};
