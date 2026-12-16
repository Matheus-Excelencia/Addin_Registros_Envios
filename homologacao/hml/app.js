'use strict';
(() => {
 const $=id=>document.getElementById(id), status=$('status'),error=$('error'), controls=['identify','sheet','metadata','inspect','table','inspect-table','window','row','column'].map($);
 const themeButton=$('theme-toggle');
 if(themeButton){
  const key='registra.hml.theme';
  const root=document.documentElement;
  const apply=theme=>{root.dataset.theme=theme;themeButton.textContent=theme==='dark'?'☀ Claro':'☾ Escuro';themeButton.setAttribute('aria-label',theme==='dark'?'Ativar tema claro':'Ativar tema escuro')};
  let saved;try{saved=localStorage.getItem(key)}catch{}
  apply(saved==='dark'||saved==='light'?saved:(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light'));
  themeButton.hidden=false;
  themeButton.addEventListener('click',()=>{const next=root.dataset.theme==='dark'?'light':'dark';apply(next);try{localStorage.setItem(key,next)}catch{}});
 }
 const engine=globalThis.RegistraInventory; let reader=null, busy=false, ready=false;
 const text=(id,value)=>{$(id).textContent=value};
 const clear=id=>$(id).replaceChildren();
 const node=(tag,value)=>{const n=document.createElement(tag);n.textContent=String(value);return n};
 const resetSelect=(id,label)=>{$(id).replaceChildren(new Option(label,''))};
 function clearDetails(){resetSelect('table','Selecione uma tabela');clear('geometry');clear('candidates')}
 function clearAll(){reader=null;text('scope','Não identificada');resetSelect('sheet','Selecione uma aba');clearDetails()}
 function refresh(){const has=ready&&!busy&&!!reader&&!!$('sheet').value;controls.forEach(el=>el.disabled=true);$('consent').disabled=busy;$('identify').disabled=!ready||busy||!$('consent').checked;$('sheet').disabled=!ready||busy||!reader;for(const id of ['metadata','inspect','window','row','column'])$(id).disabled=!has;$('table').disabled=!has||$('table').options.length<2;$('inspect-table').disabled=$('table').disabled||!$('table').value}
 function fail(message){error.hidden=false;error.textContent=message;status.textContent='Consulta interrompida.';clearAll()}
 function result(r){if(!r.ok){fail(engine.failureMessage(r.code));return null}return r.value}
 async function action(fn){if(busy||!ready)return;busy=true;refresh();error.hidden=true;status.textContent='Consultando o Excel…';try{await fn()}catch{fail('Não foi possível identificar ou consultar a pasta. Salve uma cópia de teste, verifique as permissões e tente novamente.')}finally{busy=false;refresh()}}
 async function fingerprint(){
  const doc=Office.context.document;
  const raw=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('timeout')),5000);
   try{if(typeof doc.getFilePropertiesAsync!=='function'){clearTimeout(timer);reject(Error('unavailable'));return}
    doc.getFilePropertiesAsync(r=>{clearTimeout(timer);if(r.status===Office.AsyncResultStatus.Succeeded)resolve(r.value?.url);else reject(Error('unavailable'))});
   }catch{clearTimeout(timer);reject(Error('unavailable'))}
  });
  if(typeof raw!=='string'||!raw||raw.length>8192||raw!==raw.trim())throw Error('unavailable');
  const url=new URL(raw);if(url.protocol!=='https:'||url.username||url.password)throw Error('unavailable');
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
 }
 const probe={isSetSupported:(n,v)=>Office.context.requirements.isSetSupported(n,v)};
 function metadata(m){
  clear('geometry');resetSelect('table','Selecione uma tabela');const u=m.used;
  $('geometry').append(node('p',u?'Área usada: linha '+(u.startRow+1)+', coluna '+(u.startColumn+1)+' · '+u.rowCount+' × '+u.columnCount:'Aba sem área utilizada.'));
  $('geometry').append(node('p',m.tables.length+' tabela(s) identificada(s).'));
  for(const t of m.tables){$('table').append(new Option(t.name,t.id));$('geometry').append(node('p',t.name+' · linha '+(t.startRow+1)+', coluna '+(t.startColumn+1)+' · '+t.rowCount+' × '+t.columnCount+' (sem totais)'))}
 }
 const types={empty:'Vazio',text:'Texto',integer:'Inteiro',decimal:'Decimal',boolean:'Booleano',mixed:'Misto',currency:'Moeda',percent:'Percentual',date:'Data',time:'Hora',datetime:'Data e hora',duration:'Duração'};
 function render(candidates,truncated){
  clear('candidates');const box=$('candidates');
  box.append(node('p',truncated?'Análise parcial: limite de 32 linhas e 64 colunas.':'Análise da janela selecionada.'));
  if(!candidates.length){box.append(node('p','Nenhum cabeçalho candidato encontrado.'));return}
  candidates.forEach((c,i)=>{const detail=document.createElement('details');detail.open=i===0;
   detail.append(node('summary',(i===0?'Sugestão inicial':'Alternativa')+' · linha '+(c.rowIndex+1)+(c.issues.length?' · revisar campos vazios/duplicados':'') ));
   const list=document.createElement('ul');for(const col of c.columns)list.append(node('li','Coluna '+(col.columnIndex+1)+': '+(col.header??'(sem cabeçalho)')+' — '+(types[col.type]??'Indefinido')+(col.duplicate?' · duplicado':'')+' · '+col.sampleCount+' amostra(s)'));
   detail.append(list);box.append(detail);
  });box.append(node('p','Sugestões apenas; nenhuma seleção confirmada ou gravada.'));
 }
 $('identify').addEventListener('click',()=>action(async()=>{
  clearAll();if(!$('consent').checked){status.textContent='Confirme que a pasta contém apenas dados fictícios.';return}
  reader=await engine.createBoundInventory(cb=>Excel.run(cb),fingerprint,probe);
  const v=result(await engine.inventoryWorkbook(reader));if(!v)return;
  text('scope',v.scope.id);for(const s of v.sheets)$('sheet').append(new Option(s.name,s.id));status.textContent=v.sheets.length+' aba(s) identificada(s). Selecione uma para continuar.';
 }));
 $('consent').addEventListener('change',()=>{if(!$('consent').checked&&!busy)clearAll();refresh()});
 $('sheet').addEventListener('change',()=>{clearDetails();refresh()});
 $('table').addEventListener('change',()=>{clear('candidates');refresh()});
 const consult=fn=>action(async()=>{clear('candidates');if(!$('consent').checked||!reader){fail('Confirme a pasta de teste e identifique-a novamente.');return}await fn()});
 $('metadata').addEventListener('click',()=>consult(async()=>{clearDetails();const v=result(await reader.describeSheet($('sheet').value));if(v){metadata(v);status.textContent='Estrutura identificada. Nenhuma célula consultada.'}}));
 $('inspect').addEventListener('click',()=>consult(async()=>{clearDetails();const v=result(await engine.inspectSheet(reader,$('sheet').value));if(v){metadata(v.metadata);render(v.candidates,v.truncated);status.textContent='Cabeçalhos analisados.'}}));
 $('inspect-table').addEventListener('click',()=>consult(async()=>{const v=result(await engine.inspectTable(reader,$('sheet').value,$('table').value));if(v){render(v.candidate?[v.candidate]:[],v.truncated);status.textContent='Tabela analisada.'}}));
 $('window').addEventListener('click',()=>consult(async()=>{const row=Number($('row').value),col=Number($('column').value);if(!Number.isInteger(row)||!Number.isInteger(col)||row<1||row>1048576||col<1||col>16384){status.textContent='Informe linha e coluna válidas.';return}const v=result(await engine.inspectWindow(reader,{worksheetId:$('sheet').value,startRow:row-1,startColumn:col-1,rowCount:Math.min(32,1048577-row),columnCount:Math.min(64,16385-col)}));if(v){render(v,true);status.textContent='Janela analisada.'}}));
 refresh();if(typeof Office==='undefined'||!engine){fail('Abra no Excel. Office.js ou motor indisponível.');return}
 Office.onReady().then(info=>{if(info.host!==Office.HostType.Excel||typeof Excel==='undefined'||typeof Excel.run!=='function'||!probe.isSetSupported('ExcelApi','1.4')){fail('ExcelApi 1.4 indisponível.');return}ready=true;status.textContent='Excel conectado. Confirme a pasta de teste.';refresh()}).catch(()=>fail('Office indisponível.'));
})();
