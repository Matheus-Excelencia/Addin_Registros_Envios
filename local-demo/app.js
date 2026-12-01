'use strict';
(()=>{
 const $=id=>document.getElementById(id),sheet=$('sheet'),table=$('table'),candidate=$('candidate'),status=$('status'),error=$('error'),content=$('content'),result=$('result');
 const types={empty:'Vazio',text:'Texto',integer:'Inteiro',decimal:'Decimal',boolean:'Booleano',mixed:'Misto',currency:'Moeda',percent:'Porcentagem',date:'Data',time:'Horário',datetime:'Data e hora',duration:'Duração'};
 const confidence={none:'Indeterminada',low:'Baixa',medium:'Média',high:'Alta'};
 let epoch=0,theme='light';
 try{theme=localStorage.getItem('registros.theme')==='dark'?'dark':'light'}catch{}
 function applyTheme(){document.documentElement.dataset.theme=theme;$('theme').textContent=theme==='dark'?'Tema claro':'Tema escuro';$('theme').setAttribute('aria-pressed',String(theme==='dark'))}
 applyTheme();$('theme').addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';try{localStorage.setItem('registros.theme',theme)}catch{}applyTheme()});
 function option(select,value,text){const o=document.createElement('option');o.value=String(value);o.textContent=text;select.append(o)}
 function col(n){let s='';for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s}
 function td(row,value,header=false){const c=document.createElement(header?'th':'td');if(header)c.scope='col';c.textContent=String(value??'—');row.append(c)}
 async function request(params){const response=await fetch('/local-explorer/data?'+new URLSearchParams(params),{cache:'no-store'});if(!response.ok)throw Error('request');return response.json()}
 function begin(){const token=++epoch;result.setAttribute('aria-busy','true');status.textContent='Carregando consulta…';error.hidden=true;content.hidden=true;sheet.disabled=true;table.disabled=true;candidate.disabled=true;return token}
 function finish(token){if(token!==epoch)return;result.setAttribute('aria-busy','false');sheet.disabled=!sheet.options.length;table.disabled=!sheet.value;candidate.disabled=!candidate.options.length}
 function showError(message){status.textContent='Consulta não concluída.';error.textContent=message;error.hidden=false;content.hidden=true;$('geometry').textContent='';candidate.replaceChildren();$('columns').replaceChildren();$('preview').querySelector('thead').replaceChildren();$('preview').querySelector('tbody').replaceChildren()}
 function render(v,selectedTable){
  table.replaceChildren();option(table,'','Intervalo da aba');for(const t of v.metadata.tables)option(table,t.id,t.name);table.value=selectedTable;
  const g=v.region;$('geometry').textContent=g?col(g.startColumn)+(g.startRow+1)+' : '+col(g.startColumn+g.columnCount-1)+(g.startRow+g.rowCount)+' · '+g.rowCount+' linhas × '+g.columnCount+' colunas':'Aba sem intervalo utilizado';
  candidate.replaceChildren();for(const c of v.candidates)option(candidate,c.rowIndex,'Linha '+(c.rowIndex+1)+' — escore '+c.score+'/100');
  const h=v.selected;if(!h){status.textContent='Nenhum cabeçalho identificado nesta aba.';return}
  candidate.value=String(h.rowIndex);status.textContent='Estrutura disponível para inspeção. '+h.columns.length+' colunas sugeridas.';content.hidden=false;
  $('confidence').textContent='Confiança do cabeçalho: '+confidence[h.confidence]+'. Escore heurístico, não uma probabilidade. A seleção não confirma o mapeamento.';
  const warnings=[];if(v.truncated)warnings.push('Intervalo maior que a janela de análise; resultado parcial.');if(h.issues.includes('missing'))warnings.push('Há cabeçalhos ausentes.');if(h.issues.includes('duplicate'))warnings.push('Há cabeçalhos duplicados.');if(h.columns.some(c=>c.type==='mixed'||c.formatKinds.includes('unknown')))warnings.push('Existem tipos mistos ou formatos desconhecidos.');if(h.columns.some(c=>c.confidence==='low'||c.confidence==='none'))warnings.push('Algumas sugestões precisam de revisão.');
  $('warnings').textContent=warnings.join(' ');$('warnings').hidden=!warnings.length;
  $('columns').replaceChildren();for(const c of h.columns){const tr=document.createElement('tr');td(tr,col(c.columnIndex));td(tr,(c.header??'Sem cabeçalho')+(c.duplicate?' (duplicado)':''));td(tr,types[c.type]);td(tr,confidence[c.confidence]);td(tr,c.alternatives.map(x=>types[x]).join(', ')||'—');td(tr,c.sampleCount);$('columns').append(tr)}
  const head=$('preview').querySelector('thead'),body=$('preview').querySelector('tbody');head.replaceChildren();body.replaceChildren();const row=document.createElement('tr');for(const c of h.columns.slice(0,12))td(row,col(c.columnIndex),true);head.append(row);
  for(const values of v.preview){const tr=document.createElement('tr');for(const val of values)td(tr,typeof val==='boolean'?(val?'VERDADEIRO':'FALSO'):val);body.append(tr)}
  if(!v.preview.length){const tr=document.createElement('tr'),cell=document.createElement('td');cell.colSpan=Math.min(12,h.columns.length);cell.textContent='Sem linhas de amostra após este cabeçalho.';tr.append(cell);body.append(tr)}
 }
 async function load(fail=false,header=null,resetTable=false){
  const id=sheet.value,t=resetTable?'':table.value,token=begin();
  try{const params={sheet:id};if(t)params.table=t;if(header!==null)params.header=header;if(fail)params.scenario='failure';const r=await request(params);if(token!==epoch)return;if(!r.ok){showError(r.message);return}render(r.value,t)}
  catch{if(token===epoch)showError('Não foi possível consultar a demonstração local. Atualize a consulta.')}
  finally{finish(token)}
 }
 async function init(){const token=begin();try{const r=await request({});if(token!==epoch)return;if(!r.ok){showError(r.message);return}sheet.replaceChildren();for(const s of r.value.sheets)option(sheet,s.id,s.name);if(sheet.options.length){finish(token);await load(false,null,true)}else status.textContent='Nenhuma aba disponível.'}catch{if(token===epoch)showError('Motor local indisponível. Confira a compilação e reinicie o servidor.')}finally{finish(token)}}
 sheet.addEventListener('change',()=>load(false,null,true));table.addEventListener('change',()=>load());candidate.addEventListener('change',()=>load(false,candidate.value));$('reload').addEventListener('click',()=>sheet.options.length?load():init());$('fail').addEventListener('click',()=>sheet.options.length&&load(true));init();
})();