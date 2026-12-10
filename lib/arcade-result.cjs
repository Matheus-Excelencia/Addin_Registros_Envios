'use strict';
const {createHmac,createHash,timingSafeEqual}=require('node:crypto');
function signature(board,points,id,time) {
  return createHmac('sha256',process.env.BLOB_READ_WRITE_TOKEN)
    .update(['resultado-sala-v1',process.env.VERCEL_ENV==='production'?'prod':'dev',board,points,id,time].join('|')).digest('hex');
}
function issueResult(code,room,seat) {
  if(!room.state.done||!room.state.points[seat]) return null;
  const id=createHash('sha256').update([code,room.created,seat].join(':')).digest('hex');
  const s=room.state;
  const board=s.version===2?['arc2',s.game,'online',s.count,...(s.game==='quiz'?[s.theme]:[])].join('-'):s.game+'-online';
  return [id,room.created,signature(board,s.points[seat],id,room.created)].join('.');
}
function verifyResult(board,points,proof) {
  if(typeof proof!=='string') return null;
  const match=/^([a-f0-9]{64})\.(\d{13})\.([a-f0-9]{64})$/.exec(proof);
  if(!match) return null;
  const [,id,time,sig]=match,age=Date.now()-Number(time);
  if(age<0||age>=86400000) return null;
  return timingSafeEqual(Buffer.from(sig),Buffer.from(signature(board,points,id,time)))?id:null;
}
module.exports={issueResult,verifyResult};
