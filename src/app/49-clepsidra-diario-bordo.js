/* ================= CLEPSIDRA · plano de navegação e diário de bordo =================
   O tema visual muda; a origem de cada registro é dado persistente e não acompanha a troca de tema.
   O diário cifrado e suas retrospectivas continuam intactos. */
var CL_IR=null;
function clTemaAtual(){
 var k='';try{k=localStorage.getItem('astro_tema')||'';}catch(e){}
 if(k==='valhala'||k==='egito'||k==='acampamento')return k;
 try{if(typeof TV_ON!=='undefined'&&TV_ON)return 'valhala';if(typeof EG_ON!=='undefined'&&EG_ON)return 'egito';}catch(e){}
 return 'acampamento';
}
function clTemaInfo(k){
 var M={
  acampamento:{nome:'Grego · Acampamento Meio-Sangue',curto:'Grego',cls:'grego'},
  valhala:{nome:'Nórdico · Hotel Valhala',curto:'Nórdico',cls:'nordico'},
  egito:{nome:'Egípcio · Casa do Brooklyn',curto:'Egípcio',cls:'egipcio'},
  legado:{nome:'Origem anterior não registrada',curto:'Legado',cls:'legado'}
 };
 return M[k]||M.legado;
}
function clTemaBadge(k){
 var x=clTemaInfo(k||'legado');
 return '<span class="cl-origin cl-origin-'+x.cls+'" data-tema="'+esc(k||'legado')+'" title="'+esc(x.nome)+'">'+esc(x.curto)+'</span>';
}
/* Atribui o tema no momento da criação. Não reescreve registros antigos nem acompanha a troca de tema. */
(function(){
 var a0=anota;
 anota=function(){
  var r=a0.apply(this,arguments);
  try{var x=S.log&&S.log[0];if(x&&!x.tema){x.tema=clTemaAtual();try{grava();}catch(z){}}}catch(e){}
  return r;
 };
 var m0=move;
 if(typeof m0==='function')move=function(){
  var r=m0.apply(this,arguments);
  try{var x=S.log&&S.log[0];if(x&&!x.tema){x.tema=clTemaAtual();try{grava();}catch(z){}}}catch(e){}
  return r;
 };
 var c0=cfCifra;
 cfCifra=async function(txt){
  var x=await c0.apply(this,arguments);
  if(x&&!x.tema)x.tema=clTemaAtual();
  return x;
 };
})();
function clMinPct(m){return Math.max(0,Math.min(100,m/14.4));}
function clHM(m){m=Math.max(0,Math.min(1440,Math.round(m)));return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
function clLane(items){
 var ends=[];
 items.sort(function(a,b){return a.i-b.i||a.f-b.f;});
 items.forEach(function(x){var n=0;while(ends[n]!=null&&ends[n]>x.i)n++;x.lane=n;ends[n]=x.f;});
 return items;
}
function clBarHTML(x,kind){
 var a=Math.max(0,x.i),b=Math.min(1440,x.f);
 if(b<=a)return '';
 var w=clMinPct(b)-clMinPct(a),top=5+(x.lane||0)*22;
 return '<span class="cl-bar cl-bar-'+kind+'" style="left:'+clMinPct(a)+'%;width:'+Math.max(.7,w)+'%;top:'+top+'px" title="'+esc(x.tip||x.t||'')+'">'+(w>5?'<b>'+esc(x.t||'')+'</b>':'')+'</span>';
}
function clDotHTML(x){
 if(x.m<0||x.m>1440)return '';
 return '<i class="cl-dot cl-dot-'+x.k+'" style="left:'+clMinPct(x.m)+'%" title="'+esc(x.h+' · '+x.t)+'"></i>';
}
function clAgendaHoje(){
 var hj=hoje(),L=[];
 try{agDoDia(hj).forEach(function(x){
  var m=x.dia?0:x.ini.getHours()*60+x.ini.getMinutes();
  L.push({m:m,h:agHora(x),t:x.t+(x.loc?' · '+x.loc:''),k:'agenda'});
 });}catch(e){}
 try{rtD().toques.forEach(function(x){if(x.on)L.push({m:rtMin(x.h),h:x.h,t:x.n,k:'concha'});});}catch(e){}
 try{rtGradeHoje().forEach(function(x){L.push({m:x.m,h:x.h,t:x.t,k:'grade'});});}catch(e){}
 L.sort(function(a,b){return a.m-b.m;});
 return L;
}
function clAgendaHTML(){
 var L=clAgendaHoje(),h='';
 if(!L.length)h='<p class="cl-empty">Nenhum compromisso, toque ou horário registrado para hoje.</p>';
 else h='<ol class="cl-ag-list">'+L.map(function(x){return '<li class="cl-ag-'+x.k+'"><time>'+esc(x.h)+'</time><span>'+esc(x.t)+'</span><small>'+esc(x.k==='agenda'?'agenda':x.k==='concha'?'toque':'grade')+'</small></li>';}).join('')+'</ol>';
 var prox='';
 try{prox=typeof agListaHTML==='function'?agListaHTML(7):'';}catch(e){}
 return '<section class="cl-ag-section"><h4>Hoje · '+esc(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'}))+'</h4>'+h+'</section>'+
  '<section class="cl-ag-section"><h4>Próximos sete dias</h4>'+(prox||'<p class="cl-empty">Agenda indisponível.</p>')+'</section>';
}
function clModal(id,title,body){
 var d=document.getElementById(id);
 if(!d){d=document.createElement('dialog');d.id=id;d.className='cl-modal';d.setAttribute('aria-label',title);document.body.appendChild(d);
  d.addEventListener('click',function(e){if(e.target===d)d.close();});
 }
 d.innerHTML='<header class="cl-modal-head"><div><span>ASTRONÁUTICA · DIÁRIO DE BORDO</span><h3>'+title+'</h3></div><button type="button" data-cl-close aria-label="Fechar">×</button></header><div class="cl-modal-body">'+body+'</div>';
 return d;
}
function clAbreAgenda(){
 var d=clModal('cl-agenda','Agenda de bordo',clAgendaHTML());
 if(!d.open&&d.showModal)d.showModal();
}
function clAbreQuick(){
 var body='<p class="cl-modal-intro">Registre um acontecimento sem sair do convés. O tema de origem fica associado à entrada.</p>'+
  '<label class="cl-field">Tipo de registro<select id="cl-quick-type"><option value="acontecimento">Acontecimento</option><option value="vitória">Vitória</option><option value="ideia">Ideia</option><option value="pendência">Pendente</option><option value="outro">Outro</option></select></label>'+
  '<label class="cl-field">Anotação<textarea id="cl-quick-input" rows="4" maxlength="400" placeholder="O que aconteceu?"></textarea></label>'+
  '<div class="cl-modal-actions"><button type="button" data-cl-close>cancelar</button><button type="button" class="cl-primary" data-cl-save-quick>guardar no casco</button></div>';
 var d=clModal('cl-quick','Casco · registro rápido',body);
 if(!d.open&&d.showModal)d.showModal();
 setTimeout(function(){var i=document.getElementById('cl-quick-input');if(i)i.focus();},60);
}
function clGravaRegistro(input,type){
 var t=(input&&input.value||'').trim();if(!t)return;
 try{anota(esc(t),0,false,true);}catch(e){return;}
 var x=S.log&&S.log[0];
 if(x){x.tema=clTemaAtual();x.tipo=(type&&type.value)||'registro';x.man=true;}
 try{grava();}catch(e){}
 try{pintaRegDia();}catch(e){}
 try{clRenderDaily();}catch(e){}
 input.value='';
}
function clRenderDaily(){
 var host=document.getElementById('cl-daily-list'),count=document.getElementById('cl-daily-count');
 if(!host)return;
 var L=(S.log||[]).filter(function(x){return x&&x.dia===hoje();}).slice(0,40),h='';
 if(count)count.textContent=L.length+' registro'+(L.length===1?'':'s')+' neste ciclo';
 if(!L.length){host.innerHTML='<p class="cl-empty">Nenhum registro neste ciclo. Use o campo acima ou o atalho no casco.</p>';return;}
 L.forEach(function(x){
  var tema=x.tema||x.origemTema||x.theme||'legado';
  h+='<article class="cl-entry'+(x.man?' manual':'')+(x.bad?' negativo':'')+'"><time>'+esc(x.t||'—')+'</time><div class="cl-entry-body"><p>'+(x.d||'')+'</p><div class="cl-entry-meta">'+clTemaBadge(tema)+'<span>'+(x.man?'manual':'automático')+'</span>'+(x.tipo?'<span>'+esc(x.tipo)+'</span>':'')+(x.v?'<span class="cl-xp">'+(x.v>0?'+':'')+x.v+' XP</span>':'')+'</div></div></article>';
 });
 host.innerHTML=h;
}
function clMountBordo(){
 var c=document.getElementById('fc-dlg-c'),f=document.getElementById('fc-ficha');
 if(!c||!f)return;
 var h=document.getElementById('cl-ficha-heading');
 if(!h){h=document.createElement('div');h.id='cl-ficha-heading';h.className='cl-section-heading';h.textContent='01 · Ficha do Personagem';}
 if(h.parentNode!==c||h.nextElementSibling!==f)c.insertBefore(h,f);
 h.hidden=!CF.chave;
 var d=document.getElementById('cf-registros-dia');
 if(!d){d=document.createElement('section');d.id='cf-registros-dia';d.className='cl-daily-section';
  d.innerHTML='<header class="cl-section-head"><div><span>02 · CAPTURA E MEMÓRIA DO CICLO</span><h3>Registros do Dia</h3><p>Eventos, vitórias e notas rápidas — com o tema em que cada registro nasceu.</p></div><b id="cl-daily-count">0 registros</b></header>'+
   '<div class="cl-daily-form"><label class="cl-field"><span>Nova anotação</span><textarea id="cl-daily-input" rows="2" maxlength="400" placeholder="O que aconteceu hoje?"></textarea></label><div class="cl-daily-controls"><label class="cl-field"><span>Tipo</span><select id="cl-daily-type"><option value="acontecimento">Acontecimento</option><option value="vitória">Vitória</option><option value="ideia">Ideia</option><option value="pendência">Pendente</option><option value="outro">Outro</option></select></label><button type="button" class="cl-primary" data-cl-save-daily>guardar registro</button></div></div>'+
   '<div id="cl-daily-list" class="cl-daily-list"></div><p class="cl-daily-note">Os balanços diário, semanal e mensal e os registros cifrados continuam no Diário do Semideus.</p>';
 }
 var j=document.getElementById('cf-diario');
 if(d.parentNode!==c||d.nextElementSibling!==j)c.insertBefore(d,j||f.nextSibling);
 d.hidden=!CF.chave;
 if(j){var k=j.querySelector('.cf-dh .fc-k');if(k)k.textContent='03 · DIÁRIO DO SEMIDEUS · SÓ VOCÊ LÊ';}
 clRenderDaily();
 if(CL_IR==='registros'&&CF.chave){
  CL_IR=null;setTimeout(function(){var p=document.getElementById('cf-registros-dia');if(p)p.scrollIntoView({behavior:'smooth',block:'start'});},120);
 }
}
function clTagJournal(){
 var list=document.querySelector('#cf-diario .cf-lista');
 if(!list)return;
 var entries=(S.dsd||[]).slice().reverse(),lis=list.querySelectorAll('li:not(.vz)');
 for(var i=0;i<lis.length&&i<entries.length;i++){
  var li=lis[i],old=li.querySelector('.cl-origin');if(old)old.remove();
  var e=entries[i],tm=e.tema||e.origemTema||e.theme||'legado';
  var time=li.querySelector('time');if(time)time.insertAdjacentHTML('afterend',clTemaBadge(tm));
 }
}
function clTagRG(tp){
 var entries=(S.dsd||[]).filter(function(e){return (e.tp||'dia')===tp;}).slice().reverse();
 var list=document.querySelector('#lv .rg[data-rg="'+tp+'"] .rg-lista');if(!list)return;
 var lis=list.querySelectorAll('li:not(.vz)');
 for(var i=0;i<lis.length&&i<entries.length;i++){
  var li=lis[i],old=li.querySelector('.cl-origin');if(old)old.remove();
  var e=entries[i],tm=e.tema||e.origemTema||e.theme||'legado';
  var time=li.querySelector('time');if(time)time.insertAdjacentHTML('afterend',clTemaBadge(tm));
 }
}
/* Integra os três blocos no diálogo existente, sem substituir a ficha nem as retrospectivas cifradas. */
(function(){
 var m0=cfMonta;
 cfMonta=function(){var r=m0.apply(this,arguments);try{clMountBordo();}catch(e){}return r;};
 var d0=cfDiario;
 cfDiario=async function(){var r=await d0.apply(this,arguments);try{clMountBordo();clTagJournal();}catch(e){}return r;};
 var g0=rgPinta;
 rgPinta=async function(tp){var r=await g0.apply(this,arguments);try{clTagRG(tp);}catch(e){}return r;};
})();
function clAbreRegistros(){
 CL_IR='registros';
 try{fcAbreDlg();}catch(e){CL_IR=null;return;}
 setTimeout(function(){if(CF.chave){var p=document.getElementById('cf-registros-dia');if(p)p.scrollIntoView({behavior:'smooth',block:'start'});}},180);
}
/* Períodos de fato registrados (Cheguei e áreas, 46): o que aconteceu, ao lado do que foi planejado. */
function clReal(d){
 var L=[];
 try{
  var A=arD(),a=+new Date(d+'T00:00:00'),b=a+864e5,seg=A.seg.slice();
  if(A.at)seg.push({a:A.at.a,i:A.at.i,f:Math.floor(Date.now()/6e4)*6e4});/* arredonda ao minuto: a linha só muda uma vez por minuto */
  seg.forEach(function(x){
   var i=Math.max(a,x.i),f=Math.min(b,x.f);if(f<=i)return;
   var ar=arArea(x.a),mi=(i-a)/6e4,mf=(f-a)/6e4;
   L.push({i:mi,f:mf,t:ar[1],tip:clHM(mi)+'–'+clHM(mf)+' · '+ar[1]});
  });
 }catch(e){}
 return L;
}
function clTimelineHTML(){
 var hj=hoje(),a=opMin(),B=[],E=[],D=[],tot=0;
 try{B=tbkDoDia(hj).map(function(x){var b={i:x.i,f:x.f,t:x.t||'Bloco',tip:clHM(x.i)+'–'+clHM(x.f)+' · '+x.t};tot+=Math.max(0,x.f-x.i);return b;});}catch(e){}
 try{agDoDia(hj).forEach(function(x){
  var today=new Date(hj+'T12:00:00'),s=x.dia?0:x.ini.getHours()*60+x.ini.getMinutes(),f=x.dia?1440:x.fim.getHours()*60+x.fim.getMinutes();
  if(x.ini.toDateString()!==today.toDateString())s=0;
  if(x.fim.toDateString()!==today.toDateString())f=1440;
  if(f<=s)f=Math.min(1440,s+30);
  E.push({i:s,f:f,t:x.t||'Compromisso',tip:(x.dia?'dia todo':agHora(x))+' · '+x.t+(x.loc?' · '+x.loc:'')});
 });}catch(e){}
 var R=clLane(clReal(hj)),rtot=R.reduce(function(n,x){return n+Math.max(0,x.f-x.i);},0);
 B=clLane(B);E=clLane(E);
 var realHeight=Math.max(48,12+(R.length?Math.max.apply(null,R.map(function(x){return x.lane;}))+1:1)*22);
 var real=R.map(function(x){return clBarHTML(x,'real');}).join('');
 var planHeight=Math.max(56,12+(B.length?Math.max.apply(null,B.map(function(x){return x.lane;}))+1:1)*22);
 var agHeight=Math.max(56,12+(E.length?Math.max.apply(null,E.map(function(x){return x.lane;}))+1:1)*22);
 var plan=B.map(function(x){return clBarHTML(x,'plano');}).join('');
 var agenda=E.map(function(x){return clBarHTML(x,'agenda');}).join('');
 try{rtD().toques.forEach(function(x){if(x.on)D.push({m:rtMin(x.h),h:x.h,t:x.n,k:'toque'});});}catch(e){}
 try{rtGradeHoje().forEach(function(x){D.push({m:x.m,h:x.h,t:x.t,k:'grade'});});}catch(e){}
 try{(S.log||[]).filter(function(x){return x&&x.dia===hj;}).slice(0,20).forEach(function(x){
  var m=String(x.t||'').match(/(\d{1,2}):(\d{2})/);if(m)D.push({m:+m[1]*60+(+m[2]),h:x.t,t:x.d||'Registro',k:'registro'});
 });}catch(e){}
 D.sort(function(x,y){return x.m-y.m;});
 var dots=D.map(clDotHTML).join('');
 var ticks=[0,180,360,540,720,900,1080,1260,1440].map(function(m){return '<span style="left:'+clMinPct(m)+'%">'+(m===1440?'24':clHM(m).slice(0,2))+'</span>';}).join('');
 var mer='<div class="cl-overlay"><i class="cl-meridiano" style="left:'+clMinPct(a)+'%"><b>'+clHM(a)+'</b></i></div>';
 var evCount=E.length,blockCount=B.length,hours=(tot/60).toFixed(1).replace('.',',');
 var nowLabel=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'});
 var prox='';try{var p=rtProx();if(p)prox='próximo toque · '+p.h+' · '+p.n;}catch(e){}
 var icon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 3h10M11 29h10M12 3c0 6 4 7 4 13s-4 7-4 13M20 3c0 6-4 7-4 13s4 7 4 13" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12.5 9h7M12.5 23h7" stroke="currentColor" stroke-width="1.3"/><path d="M13 10c.5 3 2 3.5 3 6 1-2.5 2.5-3 3-6M13 22c.5-3 2-3.5 3-6 1 2.5 2.5 3 3 6" fill="currentColor" opacity=".22"/></svg>';
 return '<section class="cl-card"><header class="cl-head"><span class="cl-emblem">'+icon+'</span><div class="cl-title"><small>INSTRUMENTO DE BORDO</small><b>Clepsidra</b><span>Plano de Navegação · '+esc(nowLabel)+'</span></div><div class="cl-actions"><button type="button" data-cl-agenda>Agenda</button><button type="button" data-cl-open>Registros do Dia</button><button type="button" class="cl-casco" data-cl-quick>Casco · anotar</button></div></header>'+
  '<div class="cl-stats"><span><b>'+blockCount+'</b> blocos planejados</span><span><b>'+hours+' h</b> de duração</span><span><b>'+evCount+'</b> compromissos</span><span><b>'+(rtot/60).toFixed(1).replace('.',',')+' h</b> registradas</span><span><b>'+D.length+'</b> pontos registrados</span></div>'+
  '<div class="cl-axis"><span></span><div class="cl-ticks">'+ticks+'</div></div>'+
  '<div class="cl-tracks"><div class="cl-track"><span class="cl-track-label">NAVEGAÇÃO</span><div class="cl-trackbar cl-plan" style="height:'+planHeight+'px">'+(plan||'<em class="cl-track-empty">sem blocos planejados</em>')+'</div></div>'+
  '<div class="cl-track"><span class="cl-track-label">AGENDA</span><div class="cl-trackbar cl-events" style="height:'+agHeight+'px">'+(agenda||'<em class="cl-track-empty">sem compromissos com duração</em>')+'</div></div>'+
  '<div class="cl-track"><span class="cl-track-label">DIÁRIO</span><div class="cl-trackbar cl-real" style="height:'+realHeight+'px">'+(real||'<em class="cl-track-empty">nenhum período registrado no Cheguei</em>')+'</div></div>'+
  '<div class="cl-track"><span class="cl-track-label">PONTOS</span><div class="cl-trackbar cl-points">'+(dots||'<em class="cl-track-empty">sem pontos registrados</em>')+'</div></div>'+mer+'</div>'+
  '<footer class="cl-foot"><span class="cl-now-label"><i></i> MERIDIANO · '+clHM(a)+'</span><span>'+(prox?esc(prox):'o tempo do dia, em uma só rota')+'</span><span class="cl-legend"><i class="pl"></i> plano <i class="ag"></i> agenda <i class="rl"></i> diário <i class="pt"></i> ponto</span></footer></section>';
}
/* Substitui apenas a renderização da Clepsidra; os demais cartões e comandos do Posto permanecem iguais. */
opLinhaHTML=function(){return clTimelineHTML();};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-cl-agenda]');if(b){e.preventDefault();clAbreAgenda();return;}
 b=e.target.closest&&e.target.closest('[data-cl-quick]');if(b){e.preventDefault();clAbreQuick();return;}
 b=e.target.closest&&e.target.closest('[data-cl-open]');if(b){e.preventDefault();clAbreRegistros();return;}
 b=e.target.closest&&e.target.closest('[data-cl-close]');if(b){var d=b.closest('dialog');if(d&&d.open)d.close();return;}
 b=e.target.closest&&e.target.closest('[data-cl-save-quick]');if(b){clGravaRegistro(document.getElementById('cl-quick-input'),document.getElementById('cl-quick-type'));var q=document.getElementById('cl-quick');if(q&&q.open)q.close();return;}
 b=e.target.closest&&e.target.closest('[data-cl-save-daily]');if(b){clGravaRegistro(document.getElementById('cl-daily-input'),document.getElementById('cl-daily-type'));return;}
});
document.addEventListener('keydown',function(e){
 if(e.key==='Enter'&&e.ctrlKey&&e.target&&e.target.id==='cl-daily-input'){e.preventDefault();var b=document.querySelector('[data-cl-save-daily]');if(b)b.click();}
 if(e.key==='Enter'&&e.ctrlKey&&e.target&&e.target.id==='cl-quick-input'){e.preventDefault();var b=document.querySelector('[data-cl-save-quick]');if(b)b.click();}
});
setTimeout(function(){try{clMountBordo();}catch(e){}},0);


/* Acesso permanente ao diário no rodapé real do site, independente do cartão .op-l. */
(function(){
 var style=document.createElement('style');
 style.textContent='#rod-apps #cl-bordo-rod{position:relative;z-index:8;display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto;align-self:center;gap:4px;padding:7px 10px;border:1px solid #b69551;border-radius:4px;background:#f6e8c7;color:#392b1f;font:700 12px Georgia,serif;cursor:pointer;white-space:nowrap} #rod-apps #cl-bordo-rod:hover,#rod-apps #cl-bordo-rod:focus-visible{background:#ffedba;outline:2px solid #b69551;outline-offset:2px} body.tv #rod-apps #cl-bordo-rod{background:#392c24;color:#f6e0ac} body.eg #rod-apps #cl-bordo-rod{background:#17385d;color:#f6e0ac} @media(max-width:700px){#rod-apps #cl-bordo-rod{padding:5px;font-size:10px;white-space:normal}}';
 document.head.appendChild(style);
 function montaBordoRod(){
  var rod=document.getElementById('rod-apps'),top=rod&&rod.querySelector('.rod-top');
  if(!top)return;
  var b=document.getElementById('cl-bordo-rod');
  if(!b){b=document.createElement('button');b.type='button';b.id='cl-bordo-rod';b.textContent='Diário de Bordo';b.setAttribute('aria-haspopup','dialog');b.title='Ficha do Personagem, Registros do Dia e Diário do Semideus';
   b.addEventListener('click',function(e){e.preventDefault();CL_IR=null;fcAbreDlg();try{clMountBordo();}catch(z){}});
  }
  if(b.parentNode!==top)top.appendChild(b);
 }
 var paint=opPinta;
 opPinta=function(){var r=paint.apply(this,arguments);montaBordoRod();return r;};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',montaBordoRod,{once:true});
 montaBordoRod();setTimeout(montaBordoRod,500);
})();
