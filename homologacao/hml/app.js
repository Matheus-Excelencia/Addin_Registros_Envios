'use strict';
(()=> {
 const button=document.getElementById('check'),status=document.getElementById('status'),error=document.getElementById('error'),details=document.getElementById('details');
 const fail=()=>{status.textContent='Ambiente não confirmado.';error.hidden=false;error.textContent='Office.js ou Excel indisponível. Abra o suplemento no Excel Web de teste.';button.disabled=true;details.replaceChildren()};
 const add=(label,value)=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;details.append(dt,dd)};
 if(typeof Office==='undefined'||typeof Office.onReady!=='function'){fail();return}
 Office.onReady().then(info=>{
  if(info.host!==Office.HostType.Excel){fail();return}
  status.textContent='Excel identificado. Verifique os requisitos.';button.disabled=false;
  button.addEventListener('click',()=>{
   details.replaceChildren();error.hidden=true;
   try{const supported=Office.context.requirements.isSetSupported('ExcelApi','1.4')===true;
    add('Host','Excel');add('ExcelApi 1.4',supported?'Disponível':'Indisponível');add('IdentityAPI 1.3',Office.context.requirements.isSetSupported('IdentityAPI','1.3')===true?'Disponível (SSO não configurado)':'Indisponível');
    status.textContent=supported?'Requisitos básicos observados. Nenhuma célula consultada.':'Requisito ExcelApi indisponível.';
   }catch{fail()}
  });
 }).catch(fail);
})();
