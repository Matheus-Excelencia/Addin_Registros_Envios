'use strict';
// Mantém a lista de destinos públicos sem consultar ou baixar jogos externos.
const fs=require('node:fs'),path=require('node:path');
const {gzipSync,gunzipSync}=require('node:zlib');
const {allowed}=require('../public/retro/acervo.js');
const sites=require('../public/retro/catalogos.json');
const folder=path.join(__dirname,'../public/retro');
function read(){
  const index=JSON.parse(fs.readFileSync(path.join(folder,'indice.json'),'utf8'));
  const rows={};
  for(const part of index.parts){
    const batch=JSON.parse(gunzipSync(fs.readFileSync(path.join(folder,part))));
    Object.assign(rows,batch);
  }
  return rows;
}
function pack(data){
  const entries=Object.entries(data).sort(([a],[b])=>a<b?-1:a>b?1:0);
  const counts=sites.map(()=>0),urls=new Set(),parts=[];
  for(const [id,[title,links]] of entries){
    if(!/^[a-z0-9-]+$/.test(id)||!title||!links.length)throw Error(id);
    for(const item of links){
      if(!allowed(item,sites)||urls.has(item[1])||item.length!==4||item.slice(1).some(v=>typeof v!=='string'))throw Error(item[1]);
      counts[item[0]]++;urls.add(item[1]);
    }
  }
  const dir=path.join(folder,'indices');
  fs.mkdirSync(dir,{recursive:true});
  for(let i=0;i<entries.length;i+=6000){
    const part='indices/bloco-'+(parts.length+1)+'.idx';
    const batch=Object.fromEntries(entries.slice(i,i+6000));
    fs.writeFileSync(path.join(folder,part),gzipSync(JSON.stringify(batch),{level:9}));
    parts.push(part);
  }
  for(const old of fs.readdirSync(dir)){
    if(/^bloco-\d+\.idx$/.test(old)&&!parts.includes('indices/'+old))fs.unlinkSync(path.join(dir,old));
  }
  // Uma retirada também precisa excluir a referência ao player correspondente.
  const playerFile=path.join(folder,'players.json');
  if(fs.existsSync(playerFile)){
    const players=JSON.parse(fs.readFileSync(playerFile,'utf8'));
    const kept=Object.entries(players).filter(([url])=>urls.has(url));
    if(kept.length!==Object.keys(players).length){
      fs.writeFileSync(playerFile,JSON.stringify(Object.fromEntries(kept),null,2)+'\n');
    }
  }
  const index={parts,counts,titles:entries.length,links:urls.size};
  fs.writeFileSync(path.join(folder,'indice.json'),JSON.stringify(index,null,2)+'\n');
  return index;
}
if(require.main===module){
  const [, ,action,target]=process.argv;
  if(action==='exportar')console.log(JSON.stringify(read(),null,2));
  else if(action==='gerar')console.log(pack(JSON.parse(fs.readFileSync(target,'utf8'))));
  else if(action==='retirar'&&target){
    const data=read();
    let found=false;
    for(const [key,game] of Object.entries(data)){
      const len=game[1].length;
      game[1]=game[1].filter(e=>e[1]!==target);
      if(len!==game[1].length)found=true;
      if(key===target.replace(/^ext-/,'')||!game[1].length){delete data[key];found=true;}
    }
    if(!found)throw Error('Jogo ou link ausente.');
    console.log(pack(data));
  }else throw Error('Use exportar, gerar <arquivo.json> ou retirar <id ou URL>.');
}
module.exports={read,pack};
