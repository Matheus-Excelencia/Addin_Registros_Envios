'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const game = document.body.dataset.game;
  const triage = game === 'triagem';
  const mode = $('mode'), start = $('start'), status = $('status'), panel = $('ticket');
  const choices = Array.from(document.querySelectorAll('[data-choice]'));
  const channels = ['E-mail','SMS','URA'];
  const messages = [
    ['Assunto e corpo da mensagem','Uma oferta com botão de resposta','Mensagem com cópia e anexo','Comunicado enviado à caixa de entrada'],
    ['Texto curto para o celular','Código recebido por mensagem de texto','Lembrete escrito no número móvel','Mensagem curta sem áudio'],
    ['Ligação com voz gravada','Menu telefônico com opções','Chamada com aviso em áudio','Mensagem de voz automática']
  ];
  const fields = [
    ['Empresa',['Aurora','Lume','Orion','Atlas']],
    ['Canal',channels],
    ['Lote',['147','174','417','471']],
    ['Envios',['126','162','216','261']]
  ];
  const key = () => game+'-'+mode.value;
  const format = n => n + (n === 1 ? ' acerto' : ' acertos');
  const ranking = sharedRanking(key(),format);
  let record = Fliperama.record(key(),format);
  let phase='ready', points=0, mistakes=0, answer, next, bag=[], previousCue='';
  const clock = Desafios.relogio($('clock'),()=>judge(-1));
  function drawTriage(level) {
    if (!bag.length) bag=Desafios.embaralhar([0,1,2]);
    answer=bag.pop();
    const variants=messages[answer];
    const pool=variants.slice(0,Math.min(variants.length,level+1)).filter(x=>x!==previousCue);
    previousCue=pool[Desafios.sorteio(pool.length)];
    $('ticket-body').textContent=previousCue;
    $('ticket-tag').textContent='Solicitação de envio';
  }
  function drawCheck(level) {
    answer=Desafios.sorteio(2);
    const rows=Desafios.embaralhar([...fields]).slice(0,Math.min(4,1+level));
    const changed=Desafios.sorteio(rows.length);
    const table=document.createElement('table');
    const headings=table.createTHead().insertRow();
    for (const name of ['Campo','Planilha','Registro']) {
      const th=document.createElement('th'); th.scope='col'; th.textContent=name; headings.append(th);
    }
    const body=table.createTBody();
    rows.forEach(([label,values],i)=>{
      const index=Desafios.sorteio(values.length);
      const other=answer===1 && changed===i ? (index+1+Desafios.sorteio(values.length-1))%values.length : index;
      const row=body.insertRow();
      for (const text of [label,values[index],values[other]]) row.insertCell().textContent=text;
    });
    $('ticket-tag').textContent='Conferência de lote';
    $('ticket-body').replaceChildren(table);
  }
  function enable(on) { choices.forEach(b=>b.disabled=!on); }
  function hud() {
    $('score').textContent=points; $('lives').textContent=(3-mistakes)+' de 3 chances';
    $('level').textContent=1+Math.floor(points/5);
  }
  function issue() {
    phase='play'; enable(true); panel.classList.remove('right','wrong'); hud();
    const level=1+Math.floor(points/5);
    if (triage) drawTriage(level); else drawCheck(level);
    status.textContent=triage?'Escolha o canal de destino.':'Compare os campos e decida.';
    if (mode.value==='tempo') clock.iniciar(Math.max(triage?2.1:3.3,(triage?6:9)-level*.45));
  }
  function end() {
    clearTimeout(next); clock.parar(); phase='over'; enable(false);
    record(points); ranking.finish(points); mode.disabled=false;
    start.textContent='Jogar de novo'; status.textContent='Fim da partida. Você fez '+format(points)+'.';
  }
  function judge(index) {
    if (phase!=='play' || (index!==-1 && clock.verificar())) return;
    phase='feedback'; clock.parar(); enable(false);
    const correct=index===answer;
    if (correct) points++; else mistakes++;
    hud(); panel.classList.add(correct?'right':'wrong');
    status.textContent=correct?'Registro correto!':(index===-1?'Tempo esgotado. ':'')+'Resposta: '+choices[answer].dataset.label+'.';
    if (mistakes===3) { next=setTimeout(end,700); return; }
    next=setTimeout(issue,correct?450:950);
  }
  function reset() {
    clearTimeout(next); clock.parar(); phase='ready'; points=mistakes=0;
    ranking.reset(key()); record=Fliperama.record(key(),format); hud(); enable(false);
    panel.classList.remove('right','wrong'); $('ticket-tag').textContent=triage?'Caixa de entrada':'Mesa de conferência';
    $('ticket-body').textContent=triage?'Qual canal recebe o próximo envio?':'Os dados da planilha e do registro conferem?';
    start.textContent='Começar'; status.textContent='Você tem três chances.';
  }
  start.addEventListener('click',()=>{
    if (phase==='play' || phase==='feedback') { end(); return; }
    bag=[]; previousCue=''; points=mistakes=0; mode.disabled=true; ranking.start(key());
    start.textContent='Encerrar'; issue(); choices[0].focus({preventScroll:true});
  });
  choices.forEach((b,i)=>b.addEventListener('click',()=>judge(i)));
  document.addEventListener('keydown',event=>{
    if (phase!=='play' || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest('input,textarea,select') || !/^[1-3]$/.test(event.key)) return;
    const i=Number(event.key)-1;
    if (i<choices.length) {event.preventDefault(); judge(i);}
  });
  mode.addEventListener('change',reset); reset();
})();
