/* Clepsidra · operação diária integrada
   Programação por data + checklist diário usando os registros já existentes. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);};
var hojeISO=function(){return typeof hoje==='function'?hoje():new Date().toISOString().slice(0,10);};
var dataAtiva=hojeISO();
var escx=function(s){return typeof esc==='function'?esc(String(s==null?'':s)):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
function ensureUI(){
 var host=$('#lm-clep'),form;
 if(!host)return;
 form=document.getElementById('ci-programacao-dia');
 if(!form){
  form=document.createElement('section');form.id='ci-programacao-dia';form.className='ci-programacao-dia';
  form.setAttribute('role','dialog');form.setAttribute('aria-modal','true');form.setAttribute('aria-labelledby','ci-pd-title');form.hidden=true;form.innerHTML='<header class="ci-pd-head"><div><small>PROGRAMAÇÃO ANTECIPADA</small><h2 id="ci-pd-title">Missões e prioridades</h2><p>Planeje o dia selecionado na Grade semanal.</p></div><label>Dia de planejamento<input type="date" id="ci-pd-date"></label><button type="button" class="ci-pd-close" data-ci-pd-close aria-label="Fechar">×</button></header>'+
   '<form id="ci-pd-form"><label class="ci-pd-mission">Missão do dia<input name="mission" maxlength="140" placeholder="Qual é o principal objetivo deste dia?"></label>'+
   '<div class="ci-pd-priorities">'+[1,2,3].map(function(n){return '<label><span>PRIORIDADE 0'+n+'</span><input name="p'+n+'" maxlength="140" placeholder="Defina a prioridade '+n+'"><small>Duração estimada</small><select name="m'+n+'"><option value="30">30 min</option><option value="45">45 min</option><option value="60" selected>1 hora</option><option value="90">1h30</option><option value="120">2 horas</option><option value="180">3 horas</option></select></label>';}).join('')+'</div>'+
   '<footer><output id="ci-pd-status" aria-live="polite"></output><div><button type="submit" class="ci-pd-save">Guardar programação</button><button type="button" id="ci-pd-generate">Gerar blocos na Grade</button></div></footer></form>';
  var grid=document.getElementById('tb-g');if(grid)grid.appendChild(form);
  $('#ci-pd-date',form).value=dataAtiva;
  $('#ci-pd-date',form).addEventListener('change',function(){dataAtiva=this.value||hojeISO();loadDay();});
  $('#ci-pd-form',form).addEventListener('submit',function(e){e.preventDefault();saveDay();});
  $('#ci-pd-generate',form).addEventListener('click',generateBlocks);
 }
 var habits=$('#ci-habitos-dia',host);
 if(!habits){habits=document.createElement('section');habits.id='ci-habitos-dia';habits.className='ci-habitos-dia';host.appendChild(habits);}
}
function getDay(d){
 var A=arD(),D=A.d[d]||(A.d[d]={});
 D.prioridades=Array.isArray(D.prioridades)?D.prioridades:[];
 while(D.prioridades.length<3)D.prioridades.push({t:'',min:60});
 return D;
}
function loadDay(){
 var f=$('#ci-pd-form');if(!f)return;
 var D=getDay(dataAtiva);
 f.elements.mission.value=D.m||'';
 [1,2,3].forEach(function(n){var p=D.prioridades[n-1]||{};f.elements['p'+n].value=p.t||'';f.elements['m'+n].value=String(+p.min||60);});
 var out=$('#ci-pd-status');if(out)out.textContent=dataAtiva===hojeISO()?'Planejando o dia de hoje.':'Planejamento de '+new Date(dataAtiva+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'})+'.';
}
function saveDay(){
 var f=$('#ci-pd-form');if(!f)return;
 var D=getDay(dataAtiva);D.m=f.elements.mission.value.trim();
 D.prioridades=[1,2,3].map(function(n){return {t:f.elements['p'+n].value.trim(),min:Math.max(15,Math.min(240,+f.elements['m'+n].value||60))};});
 D.top=D.prioridades.map(function(p,i){return {t:p.t,ok:!!(D.top&&D.top[i]&&D.top[i].ok)};});
 try{grava();}catch(e){}
 var out=$('#ci-pd-status');if(out)out.textContent='Programação guardada para '+new Date(dataAtiva+'T12:00:00').toLocaleDateString('pt-BR')+'.';
}
function generateBlocks(){
 saveDay();
 var d=dataAtiva,D=getDay(d),B=tbkD(),L=B[d]||(B[d]=[]);
 if(typeof tbkTr==='function'&&tbkTr(d)){setStatus('Esta data está bloqueada na Grade. Desbloqueie-a antes de gerar blocos.');return;}
 var busy=L.map(function(x){return [x.i,x.f];});
 try{agDoDia(d).forEach(function(x){if(x.dia)return;busy.push([x.ini.getHours()*60+x.ini.getMinutes(),x.fim.getHours()*60+x.fim.getMinutes()]);});}catch(e){}
 var start=d===hojeISO()?Math.max(360,Math.ceil((new Date().getHours()*60+new Date().getMinutes())/15)*15):360;
 var made=0,miss=[];
 D.prioridades.forEach(function(p,i){
  if(!p.t)return;
  if(L.some(function(x){return x.ciPriority===i+1;})){miss.push('P'+(i+1)+' já gerada');return;}
  var dur=Math.max(15,Math.min(240,+p.min||60)),t=start,guard=0;
  while(t+dur<=1440&&guard++<100&&busy.some(function(x){return t<x[1]&&t+dur>x[0];}))t+=15;
  if(t+dur>1440){miss.push('P'+(i+1)+' sem espaço');return;}
  L.push({id:typeof tbkId==='function'?tbkId():'ci'+Date.now()+i,i:t,f:t+dur,t:p.t,ciPriority:i+1});
  busy.push([t,t+dur]);made++;
 });
 if(made&&typeof tbkSalva==='function')tbkSalva([d]);
 try{if(typeof pintaTb==='function')pintaTb();}catch(e){}
 setStatus(made+' bloco(s) criado(s) na Grade.'+(miss.length?' '+miss.join(' · '):''));
}
function setStatus(t){var o=$('#ci-pd-status');if(o)o.textContent=t;}
function checklistHTML(){
 if(typeof hojeHTML!=='function')return '<p class="ci-hab-empty">Checklist diário indisponível.</p>';
 var tmp=document.createElement('div');tmp.innerHTML=hojeHTML();
 var source=$('.hj-mis',tmp);
 return source?source.outerHTML:'<p class="ci-hab-empty">Nenhum hábito diário configurado.</p>';
}
function renderChecklist(){
 var host=$('#ci-habitos-dia');if(!host)return;
 var h=checklistHTML(),tmp=document.createElement('div');tmp.innerHTML=h;var fresh=tmp.firstElementChild;
 var head=$(':scope > header',host);
 if(!head){head=document.createElement('header');head.innerHTML='<div><small>ROTINA DO DIA</small><h3>Checklist de hábitos</h3><p>Marque cada hábito à medida que concluir.</p></div>';host.prepend(head);}
 var old=host.querySelector(':scope > .hj-mis');
 if(fresh&&(!old||old.outerHTML!==fresh.outerHTML)){if(old)old.replaceWith(fresh);else head.insertAdjacentElement('afterend',fresh);}
}
function toggleChecklist(btn){
 var d=hojeISO(),P,Q;
 if(btn.hasAttribute('data-hjtop')){
  P=plDia(d);var i=+btn.getAttribute('data-hjtop');if(P.top&&P.top[i])P.top[i].ok=!P.top[i].ok;
 }else if(btn.hasAttribute('data-hjq')){
  Q=mmD();Q.feitas=Q.feitas||{};var a=Q.feitas[d]||(Q.feitas[d]=[]),id=btn.getAttribute('data-hjq'),ix=a.indexOf(id);if(ix>=0)a.splice(ix,1);else a.push(id);
 }else if(btn.hasAttribute('data-hjch')){
  Q=mmD();var id2=btn.getAttribute('data-hjch'),c=(Q.chale||[]).find(function(x){return x.id===id2;});if(c)c.ok=c.ok===d?false:d;
 }else return false;
 try{grava();}catch(e){}
 renderChecklist();return true;
}
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('#ci-habitos-dia [data-hjtop],#ci-habitos-dia [data-hjq],#ci-habitos-dia [data-hjch]');
 if(b){e.preventDefault();toggleChecklist(b);}
});
function abreProgramacao(d){var box=document.getElementById('ci-programacao-dia'),date=document.getElementById('ci-pd-date'),grid=document.getElementById('tb-g');if(!box||!grid)return;if(box.parentNode!==grid)grid.appendChild(box);dataAtiva=d||hojeISO();if(date)date.value=dataAtiva;loadDay();box.hidden=false;box.setAttribute('data-open','1');var first=box.querySelector('[name="mission"]');if(first)first.focus();}
function fechaProgramacao(){var box=document.getElementById('ci-programacao-dia');if(box){box.hidden=true;box.removeAttribute('data-open');}}
document.addEventListener('click',function(e){var open=e.target.closest&&e.target.closest('[data-ci-programacao]');if(open){e.preventDefault();abreProgramacao(hojeISO());return;}if(e.target.closest&&e.target.closest('[data-ci-pd-close]')){e.preventDefault();fechaProgramacao();return;}if(e.target&&e.target.id==='ci-programacao-dia')fechaProgramacao();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var box=document.getElementById('ci-programacao-dia');if(box&&!box.hidden)fechaProgramacao();}});
function update(){
 ensureUI();
 var grid=document.getElementById('tb-g'),dialog=document.getElementById('ci-programacao-dia');
 if(grid&&dialog&&dialog.parentNode!==grid)grid.appendChild(dialog);
 if(grid&&dialog&&S&&!S.ciPrioridadesVistas){var D=getDay(hojeISO()),tem=!!(D.m&&D.m.trim())||D.prioridades.some(function(p){return p&&p.t&&p.t.trim();});S.ciPrioridadesVistas=true;try{grava();}catch(e){}if(!tem)abreProgramacao(hojeISO());}
 if(!dialog)return;
 var tab=document.body.dataset.ciTab||'plano';
 if(tab==='prog'){
  var date=$('#ci-pd-date');if(date&&date.value!==dataAtiva&&!document.getElementById('ci-programacao-dia').hidden){dataAtiva=date.value||hojeISO();loadDay();}
 }
 if(tab==='plano')renderChecklist();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});
setInterval(update,700);
})();
