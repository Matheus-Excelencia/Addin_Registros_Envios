'use strict';
(() => {
 const $=id=>document.getElementById(id), status=$('status'),error=$('error'), controls=['identify','sheet','metadata','inspect','table','inspect-table','window','row','column'].map($);
 const engine=globalThis.RegistraInventory, mapping=globalThis.RegistraMapping, schema=globalThis.RegistraSchema; let reader=null, scope=null, draft=null, baseline=null, nextId=null, busy=false, ready=false;
 const text=(id,value)=>{$(id).textContent=value};
 const clear=id=>$(id).replaceChildren();
 const node=(tag,value)=>{const n=document.createElement(tag);n.textContent=String(value);return n};
 const resetSelect=(id,label)=>{$(id).replaceChildren(new Option(label,''))};
 function clearDetails(){clearDraft();resetSelect('table','Selecione uma tabela');clear('geometry');clear('candidates')}
 function clearAll(){reader=null;scope=null;text('scope','Não identificada');resetSelect('sheet','Selecione uma aba');clearDetails()}
 function refresh(){const has=ready&&!busy&&!draft&&!!reader&&!!$('sheet').value;controls.forEach(el=>el.disabled=true);$('consent').disabled=busy;$('identify').disabled=!ready||busy||!!draft||!$('consent').checked;$('sheet').disabled=!ready||busy||!!draft||!reader;for(const id of ['metadata','inspect','window','row','column'])$(id).disabled=!has;$('table').disabled=!has||$('table').options.length<2;$('inspect-table').disabled=$('table').disabled||!$('table').value;for(const el of $('candidates').querySelectorAll('button'))el.disabled=!has;refreshEditor()}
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
 function render(candidates,truncated,tableId=null){
  clear('candidates');const box=$('candidates');
  box.append(node('p',truncated?'Análise parcial: limite de 32 linhas e 64 colunas.':'Análise da janela selecionada.'));
  if(!candidates.length){box.append(node('p','Nenhum cabeçalho candidato encontrado.'));return}
  candidates.forEach((c,i)=>{const detail=document.createElement('details');detail.open=i===0;
   detail.append(node('summary',(i===0?'Sugestão inicial':'Alternativa')+' · linha '+(c.rowIndex+1)+(c.issues.length?' · revisar campos vazios/duplicados':'') ));
   const list=document.createElement('ul');for(const col of c.columns)list.append(node('li','Coluna '+(col.columnIndex+1)+': '+(col.header??'(sem cabeçalho)')+' — '+(types[col.type]??'Indefinido')+(col.duplicate?' · duplicado':'')+' · '+col.sampleCount+' amostra(s)'));
   const choose=node('button','Usar esta linha como cabeçalho');choose.type='button';choose.addEventListener('click',()=>selectHeader(c.rowIndex,tableId));detail.append(list,choose);box.append(detail);
  });box.append(node('p','Sugestões apenas; nenhuma seleção confirmada ou gravada.'));
 }

 // MAP-002: ephemeral mapping, never a write authorization.
 const fieldTypes={...types,'long-text':'Texto longo','single-choice':'Escolha única','multi-choice':'Múltipla escolha'};
 function clearDraft(){clearReview();draft=null;nextId=null;$('mapping').hidden=true;clear('mapping-fields');clear('mapping-issues');text('mapping-destination','');text('mapping-state','')}
 function refreshEditor(){
  const active=!!draft&&!busy&&ready&&$('consent').checked, editable=active&&draft.state==='draft';
  for(const el of $('mapping-fields').querySelectorAll('input,select,button'))el.disabled=!editable;
  $('mapping-add').disabled=!editable||draft.fields.length>=draft.destination.columns.length;
  $('mapping-confirm').disabled=!editable||mapping.validateDraft(draft).length>0;
  $('mapping-discard').disabled=!active;
  $('review-edit').disabled=!active||!baseline;$('review-ack').disabled=!active||!baseline;$('review-confirm').disabled=!active||!baseline||!$('review-ack').checked;
 }
 function validateEditor(){
  clear('mapping-issues');if(!draft)return;
  const issues=mapping.validateDraft(draft);
  for(const issue of issues){const i=draft.fields.findIndex(f=>f.id===issue.fieldId);$('mapping-issues').append(node('li',(i<0?'':'Pergunta '+(i+1)+': ')+mapping.mappingMessage(issue.code)))}
  text('mapping-state',draft.state==='confirmed'?'Mapeamento confirmado nesta sessão. Nenhum dado gravado.':issues.length?'Revise as pendências para confirmar.':'Rascunho válido. Confirme para reconsultar a estrutura.');
  refreshEditor();
 }
 function selectHeader(headerRow,tableId){
  if(draft||!reader||!scope||!$('consent').checked)return;
  return action(async()=>{
   const dest=result(await mapping.selectDestination(reader,{scope,worksheetId:$('sheet').value,tableId,headerRow}));if(!dest)return;
   if(dest.columns.length!==dest.region.columnCount){status.textContent='Destino com colunas fora do limite de análise. Escolha uma tabela ou região de até 64 colunas.';return}
   draft=mapping.createDraft(dest);nextId=mapping.createFieldIdSequence();
   text('mapping-destination',dest.worksheetName+(dest.tableName?' · '+dest.tableName:'')+' · linha '+(dest.headerRow+1)+' · '+dest.columns.length+' coluna(s)');
   $('mapping').hidden=false;renderFields();status.textContent='Destino selecionado. Configure as perguntas abaixo.';
  });
 }
 function updateField(id,patch){
  if(busy||!draft||draft.state!=='draft')return;
  draft=mapping.editDraft(draft,draft.fields.map(f=>f.id===id?{...f,...patch}:f));validateEditor();
 }
 function renderFields(){
  clear('mapping-fields');if(!draft)return;
  draft.fields.forEach((f,i)=>{
   const card=document.createElement('fieldset');card.className='mapping-field';card.append(node('legend','Pergunta '+(i+1)));
   const label=node('label','Nome da pergunta'), input=document.createElement('input');input.type='text';input.value=f.label;input.maxLength=1024;input.id=f.id+'-label';label.htmlFor=input.id;
   input.addEventListener('input',()=>updateField(f.id,{label:input.value}));
   const columnLabel=node('label','Coluna de destino'),column=document.createElement('select');column.id=f.id+'-column';columnLabel.htmlFor=column.id;column.append(new Option('Selecione uma coluna',''));
   for(const c of draft.destination.columns){const option=new Option('Coluna '+(c.columnIndex+1)+' · '+(c.header??'(sem cabeçalho)')+' · '+(types[c.type]??'Indefinido'),String(c.columnIndex));option.disabled=!c.header||c.duplicate;column.append(option)}
   column.value=f.columnIndex<0?'':String(f.columnIndex);
   const typeLabel=node('label','Tipo de resposta'),type=document.createElement('select');type.id=f.id+'-type';typeLabel.htmlFor=type.id;
   for(const t of mapping.FIELD_TYPES)type.append(new Option(fieldTypes[t]??t,t));type.value=f.type;
   const required=document.createElement('input');required.type='checkbox';required.checked=f.required;required.id=f.id+'-required';
   const requiredLabel=node('label','Resposta obrigatória');requiredLabel.htmlFor=required.id;
   const reviewed=document.createElement('input');reviewed.type='checkbox';reviewed.checked=f.reviewedType;reviewed.id=f.id+'-review';
   const reviewLabel=node('label','Revisei e aceito o tipo de resposta escolhido');reviewLabel.htmlFor=reviewed.id;
   column.addEventListener('change',()=>{const c=draft.destination.columns.find(c=>String(c.columnIndex)===column.value);reviewed.checked=false;updateField(f.id,{columnIndex:c?c.columnIndex:-1,reviewedType:false})});
   type.addEventListener('change',()=>{reviewed.checked=false;updateField(f.id,{type:type.value,reviewedType:false})});
   required.addEventListener('change',()=>updateField(f.id,{required:required.checked}));
   reviewed.addEventListener('change',()=>updateField(f.id,{reviewedType:reviewed.checked}));
   const remove=node('button','Remover pergunta');remove.type='button';remove.addEventListener('click',()=>{if(busy||draft?.state!=='draft')return;draft=mapping.editDraft(draft,draft.fields.filter(x=>x.id!==f.id));renderFields()});
   card.append(label,input,columnLabel,column,typeLabel,type,required,requiredLabel,reviewed,reviewLabel,remove);$('mapping-fields').append(card);
  });validateEditor();
 }
 $('mapping-add').addEventListener('click',()=>{
  if(busy||draft?.state!=='draft'||draft.fields.length>=draft.destination.columns.length)return;
  draft=mapping.editDraft(draft,[...draft.fields,{id:nextId(),label:'',type:'text',required:false,columnIndex:-1,reviewedType:false}]);renderFields();
 });
 $('mapping-discard').addEventListener('click',()=>{if(busy||!draft)return;clearDraft();clear('candidates');status.textContent='Mapeamento descartado. Analise o destino novamente.';refresh()});
 $('mapping-confirm').addEventListener('click',()=>{
  if(!draft||draft.state!=='draft'||!reader||!$('consent').checked||mapping.validateDraft(draft).length)return;
  return action(async()=>{const confirmed=result(await mapping.confirmDraft(reader,draft));if(!confirmed)return;draft=confirmed;validateEditor();if(renderReview())status.textContent='Estrutura reconsultada e mapeamento confirmado somente em memória.'});
 });

 // MAP-003: structural evidence only; no storage, submit action or prewrite token.
 function clearReview(){baseline=null;$('review').hidden=true;$('review-ack').checked=false;clear('review-preview');clear('review-bindings');text('review-state','')}
 function renderReview(){
  clearReview();const snap=schema.snapshotDraft(draft);
  if(!snap.ok){fail('Não foi possível revisar toda a estrutura. Verifique se todos os cabeçalhos do destino são únicos e preenchidos.');return false}
  baseline=snap.value;
  for(const f of draft.fields){
   const c=baseline.columns.find(c=>c.index===f.columnIndex);
   $('review-bindings').append(node('li',f.label+' → coluna '+(c.index+1)+' · '+c.header+' · '+(fieldTypes[f.type]??f.type)+(f.required?' · obrigatória':' · opcional')));
   const label=node('label',f.label+(f.required?' *':''));label.htmlFor='preview-'+f.id;
   let input;
   if(f.type==='long-text'){input=document.createElement('textarea');input.rows=3}
   else if(['boolean','single-choice','multi-choice'].includes(f.type)){
    input=document.createElement('select');
    if(f.type==='boolean'){input.append(new Option('Selecione…',''),new Option('Sim','true'),new Option('Não','false'))}
    else{input.append(new Option('Opções ainda não configuradas',''));input.multiple=f.type==='multi-choice'}
   }else{
    input=document.createElement('input');input.type=({integer:'number',decimal:'number',currency:'number',percent:'number',date:'date',time:'time'})[f.type]??'text';
    if(f.type==='integer')input.step='1';else if(input.type==='number')input.step='any';
    if(f.type==='currency')input.placeholder='R$';else if(f.type==='percent')input.placeholder='%';
   }
   input.id=label.htmlFor;input.disabled=true;$('review-preview').append(label,input);
  }
  $('review').hidden=false;text('review-state','Revise o formulário e confirme para realizar duas novas consultas independentes.');refreshEditor();return true;
 }
 $('review-edit').addEventListener('click',()=>{if(busy||!baseline||!draft)return;clearReview();draft=mapping.editDraft(draft,draft.fields);renderFields();status.textContent='Mapeamento reaberto para edição.'});
 $('review-ack').addEventListener('change',()=>{text('review-state','Confirme a estrutura para obter uma nova verificação.');refreshEditor()});
 $('review-confirm').addEventListener('click',()=>{
  if(busy||!baseline||!draft||!reader||!$('consent').checked||!$('review-ack').checked)return;
  return action(async()=>{
   text('review-state','Revalidando a estrutura…');$('review-ack').checked=false;
   const r=await schema.revalidateSchema(reader,baseline);
   if(r.status!=='compatible'){
    const messages=r.issues.map(i=>(r.status==='blocked'?schema.observationMessage(i.code):schema.schemaMessage(i.code))+(i.columnIndex===undefined?'':' Coluna '+(i.columnIndex+1)+'.'));
    fail('Revisão interrompida. '+messages.join(' ')+' Identifique e mapeie novamente.');return;
   }
   text('review-state','Revisão concluída: estrutura compatível nas duas consultas. Resultado válido apenas como evidência desta sessão.');
   status.textContent='MAP-003 revalidado. Nenhuma gravação realizada.';
  });
 });
 $('identify').addEventListener('click',()=>action(async()=>{
  clearAll();if(!$('consent').checked){status.textContent='Confirme que a pasta contém apenas dados fictícios.';return}
  reader=await engine.createBoundInventory(cb=>Excel.run(cb),fingerprint,probe);
  const v=result(await engine.inventoryWorkbook(reader));if(!v)return;
  scope=v.scope;text('scope',v.scope.id);for(const s of v.sheets)$('sheet').append(new Option(s.name,s.id));status.textContent=v.sheets.length+' aba(s) identificada(s). Selecione uma para continuar.';
 }));
 $('consent').addEventListener('change',()=>{if(!$('consent').checked&&!busy)clearAll();refresh()});
 $('sheet').addEventListener('change',()=>{clearDetails();refresh()});
 $('table').addEventListener('change',()=>{clear('candidates');refresh()});
 const consult=fn=>action(async()=>{clear('candidates');if(!$('consent').checked||!reader){fail('Confirme a pasta de teste e identifique-a novamente.');return}await fn()});
 $('metadata').addEventListener('click',()=>consult(async()=>{clearDetails();const v=result(await reader.describeSheet($('sheet').value));if(v){metadata(v);status.textContent='Estrutura identificada. Nenhuma célula consultada.'}}));
 $('inspect').addEventListener('click',()=>consult(async()=>{clearDetails();const v=result(await engine.inspectSheet(reader,$('sheet').value));if(v){metadata(v.metadata);render(v.candidates,v.truncated);status.textContent='Cabeçalhos analisados.'}}));
 $('inspect-table').addEventListener('click',()=>consult(async()=>{const v=result(await engine.inspectTable(reader,$('sheet').value,$('table').value));if(v){render(v.candidate?[v.candidate]:[],v.truncated,$('table').value);status.textContent='Tabela analisada.'}}));
 $('window').addEventListener('click',()=>consult(async()=>{const row=Number($('row').value),col=Number($('column').value);if(!Number.isInteger(row)||!Number.isInteger(col)||row<1||row>1048576||col<1||col>16384){status.textContent='Informe linha e coluna válidas.';return}const v=result(await engine.inspectWindow(reader,{worksheetId:$('sheet').value,startRow:row-1,startColumn:col-1,rowCount:Math.min(32,1048577-row),columnCount:Math.min(64,16385-col)}));if(v){render(v,true);status.textContent='Janela analisada.'}}));
 refresh();if(typeof Office==='undefined'||!engine||!mapping||!schema){fail('Abra no Excel. Office.js ou motor indisponível.');return}
 Office.onReady().then(info=>{if(info.host!==Office.HostType.Excel||typeof Excel==='undefined'||typeof Excel.run!=='function'||!probe.isSetSupported('ExcelApi','1.4')){fail('ExcelApi 1.4 indisponível.');return}ready=true;status.textContent='Excel conectado. Confirme a pasta de teste.';refresh()}).catch(()=>fail('Office indisponível.'));
})();
