'use strict';
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const root=path.resolve(__dirname,'../public');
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
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
 const file=resolveRequest(req.url);if(!file){res.writeHead(404);return res.end('Não disponível na homologação local.')}
 try{const real=await fs.realpath(file);if(!real.startsWith(root+path.sep))throw Error('outside');const data=await fs.readFile(real);res.writeHead(200,{'Content-Type':mime[path.extname(real)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:data)}catch{res.writeHead(404);res.end('Arquivo não encontrado.')}
})}
if(require.main===module){const server=createServer();server.on('error',e=>{console.error('Não foi possível iniciar o servidor local:',e.code);process.exitCode=1});server.listen(4173,'127.0.0.1',()=>console.log('Registra F1 — DEMO FICTÍCIA: http://127.0.0.1:4173/demo/ (Ctrl+C para encerrar)'))}
module.exports={createServer,resolveRequest};
