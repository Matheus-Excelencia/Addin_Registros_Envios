'use strict';
// Uma instância do binjgb por partida. O jogador nunca precisa selecionar um arquivo.
const RetroConsole = (() => {
  const buttons=['up','down','left','right','A','B','start','select'];
  const frames=2048, ticksPerSecond=4194304;
  function machine(core,rom,rate=48000){
    const size=(rom.length+32767)&~32767;
    const pointer=core._malloc(size);
    if(!pointer)throw Error('Memória insuficiente.');
    core.HEAPU8.fill(0,pointer,pointer+size);
    core.HEAPU8.set(rom,pointer);
    const e=core._emulator_new_simple(pointer,size,rate,frames,2);
    if(!e){core._free(pointer);throw Error('Cartucho inválido.');}
    // O núcleo consulta o controle por callback durante a leitura do registrador JOYP.
    const joypad=core._joypad_new();
    if(!joypad){core._emulator_delete(e);core._free(pointer);throw Error('Controle indisponível.');}
    core._emulator_set_default_joypad_callback(e,joypad);
    const held=new Set();
    let goal=core._emulator_get_ticks_f64(e);
    function input(pressed){
      for(const key of buttons){
        const down=pressed.has(key);
        if(down===held.has(key))continue;
        core['_set_joyp_'+key](e,Number(down));
        if(down)held.add(key);else held.delete(key);
      }
    }
    function step(ms,onAudio){
      goal+=Math.min(84,Math.max(0,ms))*ticksPerSecond/1000;
      let changed=false;
      for(let i=0;i<32;i++){
        const flags=core._emulator_run_until_f64(e,Math.floor(goal));
        if(flags&1)changed=true;
        if((flags&2)&&onAudio){
          const start=core._get_audio_buffer_ptr(e);
          onAudio(core.HEAPU8.subarray(start,start+2*frames));
        }
        if(flags&4)return changed;
      }
      throw Error('Emulação interrompida.');
    }
    function picture(){
      const start=core._get_frame_buffer_ptr(e);
      return core.HEAPU8.subarray(start,start+160*144*4);
    }
    // Reutilize a alocação do WASM. O IndexedDB recebe uma cópia independente a cada salvamento.
    let file;
    function state(saved){
      file ||= core._state_file_data_new(e);
      if(!file)throw Error('Não foi possível guardar o progresso.');
      const start=core._get_file_data_ptr(file),length=core._get_file_data_size(file);
      if(saved){
        if(saved.byteLength!==length)return false;
        core.HEAPU8.set(new Uint8Array(saved),start);
        const loaded=core._emulator_read_state(e,file);
        goal=core._emulator_get_ticks_f64(e);
        for(const b of buttons)core['_set_joyp_'+b](e,0);
        held.clear();
        return loaded===0;
      }
      core._emulator_write_state(e,file);
      return core.HEAPU8.slice(start,start+length);
    }
    function dispose(){
      if(file){core._file_data_delete(file);core._free(file);}
      core._joypad_delete(joypad);
      core._emulator_delete(e);
      core._free(pointer);
    }
    return {input,step,picture,state,dispose};
  }
  async function cartridge(game,signal){
    const response=await fetch('retro/jogos/'+game.id+'.cart',{signal});
    if(!response.ok)throw Error('Cartucho indisponível.');
    const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const digest=await crypto.subtle.digest('SHA-256',data);
    const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
    if(hash!==game.sha256)throw Error('O arquivo não passou na verificação.');
    return new Uint8Array(data);
  }
  let database;
  function storage(key,data){
    if(!database) database=new Promise((resolve,reject)=>{
      const request=indexedDB.open('registra.retro',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('partidas');
      request.onblocked=request.onerror=()=>reject(Error('Sem acesso ao armazenamento.'));
      request.onsuccess=()=>resolve(request.result);
    });
    return database.then(db=>new Promise((resolve,reject)=>{
      const tx=db.transaction('partidas',data===undefined?'readonly':'readwrite');
      const store=tx.objectStore('partidas');
      const task=data===undefined?store.get(key):store.put(data,key);
      tx.oncomplete=()=>resolve(task.result);
      tx.onabort=tx.onerror=()=>reject(Error('Sem acesso ao armazenamento.'));
    }));
  }
  return {machine,cartridge,storage,frames};
})();
if(typeof module!=='undefined')module.exports=RetroConsole;
