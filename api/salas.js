'use strict';
const { randomBytes, randomInt, createHash }=require('node:crypto');
const { get, head, put, BlobNotFoundError, BlobPreconditionFailedError }=require('@vercel/blob');
const Mesa=require('../public/jogos/mesa-regras.js');
const { issueResult }=require('../lib/arcade-result.cjs');
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const digest=value=>createHash('sha256').update(value).digest('hex');
const lifetime=86400000;
const roomPath=code=>(process.env.VERCEL_ENV==='production'?'fliperama/producao/':'fliperama/')+'salas/v1/'+code+'.json';
const issue=()=>randomBytes(24).toString('hex');
const fail=(status,message)=>Object.assign(new Error(message),{status});
async function read(code,forWrite) {
  const path=roomPath(code);
  let etag=null;
  if(forWrite) {
    try {etag=(await head(path)).etag;}
    catch(e) {if(e instanceof BlobNotFoundError) throw fail(404,'Sala não encontrada.');throw e;}
  }
  const file=await get(path,{access:'private',useCache:false});
  if(!file) throw fail(404,'Sala não encontrada.');
  const room=await new Response(file.stream).json();
  if(Date.now()-room.created>lifetime) throw fail(410,'Essa sala expirou. Crie outra para jogar.');
  return {room,etag};
}
async function save(code,room,etag) {
  await put(roomPath(code),JSON.stringify(room),{access:'private',addRandomSuffix:false,allowOverwrite:!!etag,
    ...(etag?{ifMatch:etag}:{}),ttlDays:1,contentType:'application/json'});
}
function snapshot(room,seat,code) {
  return {revision:room.revision,closed:!!room.closed,waiting:room.seats.length<2,seat,game:room.state.game,proof:issueResult(code,room,seat),state:Mesa.view(room.state,seat)};
}
async function handle(b) {
  if(!b || !Mesa.games.includes(b.game)) throw fail(400,'Escolha um jogo válido.');
  if(b.action==='create') {
    for(let i=0;i<5;i++) {
      const code=Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join(''), token=issue();
      const room={created:Date.now(),revision:0,seats:[digest(token)],state:Mesa.create(b.game)};
      try { await save(code,room);return {...snapshot(room,0,code),code,token}; }
      catch(e) {if(!/already exists/i.test(e.message) && !(e instanceof BlobPreconditionFailedError)) throw e;}
    }
    throw fail(503,'Tente criar outra sala.');
  }
  const {code,token}=b;
  if(typeof code!=='string'|| !/^[A-HJ-NP-Z2-9]{6}$/.test(code)) throw fail(400,'Confira as seis letras ou números do código.');
  const {room,etag}=await read(code,b.action!=='read');
  if(room.state.game!==b.game) throw fail(404,'Este código pertence a outro jogo.');
  // O cliente gera a chave do convidado antes de entrar, para poder repetir um pedido interrompido.
  if(typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token)) throw fail(403,'Acesso à sala inválido.');
  let seat=room.seats.indexOf(digest(token));
  if(b.action==='join' && seat===-1) {
    if(room.closed) throw fail(410,'A sala foi encerrada.');
    if(room.seats.length===2) throw fail(409,'Esta sala já tem dois jogadores.');
    seat=1; room.seats.push(digest(token));
  } else {
    if(seat<0) throw fail(403,'Este aparelho não participa da sala.');
    if(b.action==='read'||b.action==='join') return snapshot(room,seat,code);
    if(b.action==='leave') {
      if(room.closed || room.state.done) return snapshot(room,seat,code);
      room.closed=true;
    } else {
      if(room.closed) throw fail(410,'A sala foi encerrada.');
      if(b.action!=='move' || room.seats.length!==2) throw fail(400,'Aguarde os dois jogadores.');
      if(b.revision!==room.revision) throw fail(409,'A sala mudou. Confira a jogada atual.');
      if(!Mesa.move(room.state,seat,b.move)) throw fail(422,'Essa jogada não está disponível.');
    }
  }
  room.revision++;
  try {await save(code,room,etag);} catch(e) {
    if(e instanceof BlobPreconditionFailedError) throw fail(409,'Outra jogada chegou primeiro. Tente de novo.');
    throw e;
  }
  return snapshot(room,seat,code);
}
module.exports=async function salas(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') {res.setHeader('Allow','POST');return res.status(405).end();}
  const origin=req.headers.origin,host=req.headers.host;
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'') ||
    (origin && origin!=='https://'+host && origin!=='http://'+host)) return res.status(403).end();
  try {return res.json(await handle(req.body));}
  catch(e) {if(!e.status) console.error('Sala indisponível',e.name);return res.status(e.status||503).json({error:e.status?e.message:'Sala indisponível. Tente novamente.'});}
};
