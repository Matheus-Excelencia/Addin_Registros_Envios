'use strict';
(()=>{
 const $=id=>document.getElementById(id),scenario=$('scenario'),status=$('status'),error=$('error');
 let data=null,busy=false,theme='light';
 try{theme=localStorage.getItem('registros.theme')==='dark'?'dark':'light'}catch{}
 function applyTheme(){document.documentElement.dataset.theme=theme;$('theme').textContent=theme==='dark'?'Tema claro':'Tema escuro';$('theme').setAttribute('aria-pressed',String(theme==='dark'))}
 applyTheme();$('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';try{localStorage.setItem('registros.theme',theme)}catch{}applyTheme()};
 function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
 function col(n){let s='';for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s}
 const types={text:'Texto',integer:'Inteiro',decimal:'Decimal',currency:'Moeda',date:'Data',percent:'Porcentagem',time:'Horário',boolean:'Sim/Não'};
 const desc=c=>c?col(c.index)+' — '+c.header+' ('+(types[c.inferredType]||c.inferredType)+')':'Coluna indisponível';
 function controls(){scenario.disabled=busy;$('inspect').disabled=busy;$('confirm').disabled=busy;$('choices').inert=busy}
 function showError(s){error.textContent=s;error.hidden=!s}
 async function send(action,choices){busy=true;controls();showError('');try{const r=await fetch('/local-explorer/schema-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scenario:scenario.value,action,choices})});if(!r.ok)throw Error();return await r.json()}catch{showError('Consulta indisponível. Tente novamente.');return null}finally{busy=false;controls()}}
 function list(id,items){$(id).replaceChildren(...items.map(x=>el('li',x)))}
 function render(x){
  data=x;$('results').hidden=false;list('original',x.original.columns.map(desc));list('current',x.current?x.current.columns.map(desc):['Não foi possível confirmar a estrutura atual.']);list('details',x.messages);
  status.textContent=({compatible:'Estrutura compatível.',incompatible:'Estrutura alterada. Revise os vínculos.',blocked:'Validação bloqueada.',reviewed:'Vínculos revisados e estrutura revalidada.'})[x.status];
  $('questions').replaceChildren();$('choices').replaceChildren();$('repair').hidden=x.status!=='incompatible';
  for(const d of x.diagnostics||[]){const f=x.fields.find(f=>f.id===d.fieldId),box=el('fieldset');box.className='question';box.append(el('legend',f.label),el('p',d.affected?'Revisão necessária':'Sem alteração identificada'),el('p','Original: '+desc(d.original)),el('p','Atual na mesma posição: '+desc(d.current)));$('questions').append(box)}
  if(x.status==='incompatible')for(const f of x.fields){const box=el('fieldset');box.className='question';box.append(el('legend',f.label+' — '+(types[f.type]||f.type)));const select=el('select');select.id='column-'+f.id;const placeholder=el('option','Selecione uma coluna');placeholder.value='';select.append(placeholder);for(const c of x.current.columns){const o=el('option',desc(c));o.value=String(c.index);select.append(o)}const label=el('label','Coluna de destino');label.htmlFor=select.id;const check=el('input');check.type='checkbox';check.id='review-'+f.id;const ack=el('label','Conferi o tipo de resposta e aceito este vínculo');ack.className='check';ack.prepend(check);select.onchange=()=>{check.checked=false};box.append(label,select,ack);$('choices').append(box)}
  if(x.revised)list('current',x.revised.bindings.map(b=>x.fields.find(f=>f.id===b.fieldId).label+': '+desc(x.revised.columns.find(c=>c.index===b.columnIndex))));
 }
 scenario.onchange=()=>{data=null;$('results').hidden=true;$('repair').hidden=true;status.textContent='';showError('')};
 $('inspect').onclick=async()=>{if(busy)return;data=null;$('results').hidden=true;$('repair').hidden=true;status.textContent='';const x=await send('inspect');if(x?.ok)render(x);else if(x)showError(x.message)};
 $('confirm').onclick=async()=>{if(!data||busy)return;const choices=[];for(const f of data.fields){const s=$('column-'+f.id),c=$('review-'+f.id);if(s.value===''||!c.checked){showError('Escolha e confirme cada vínculo.');s.focus();return}choices.push({fieldId:f.id,columnIndex:Number(s.value),reviewedType:c.checked})}const x=await send('review',choices);if(x?.status==='reviewed'){render(x);$('inspect').focus()}else if(x?.status==='blocked'){render(x);$('inspect').focus()}else if(x)showError(x.message);else{data=null;$('results').hidden=true;$('repair').hidden=true;status.textContent='';$('inspect').focus()}};
})();
