/* ======================= Programação como mesa do dia e foco sempre vinculado =======================
   Pedido de 2026-11-30:
   · A aba Programação (rodapé) vira o lugar de mexer no dia: além da Grade, tem Agenda do dia (criar bloco,
     compromisso, tarefa do chalé ou diária; ajustar e tirar blocos), Tarefas (diárias e chalé/domésticas) e
     Marcos (os toques da Concha: hora, nome, ligar e desligar, incluir e tirar).
   · Na Ordem do Dia (69) o "a fazer hoje" e a bússola com a bateria saem; ficam só as diárias, marcáveis no fim do Hoje.
   · A energia deixa de ser "do dia": é um indicador do cartão do Foco (S.opx.cfg.en) e muda a ordem das sugestões.
   · Todo cronômetro fica ligado a alguma coisa: lista com prioridades (sempre no topo), ciclos de estudo que faltam,
     diárias, chalé e profecia, ou um nome personalizado (S.opx.cfg.vk / vt).
   · "Só 5 minutos" fica na linha dos tempos. Se passar dos 5, o tempo continua contando, avisa aos 5, aos 10 e depois
     de 10 em 10, e entra inteiro no registro quando encerrar. Ao encerrar, pergunta se a coisa ligada ficou feita.
   Não muda nenhum formato de dado: usa mmD(), arD() (prioridades), S.blk (tbk), rtD().toques e S.opx. */

/* ---------- estado da interface ---------- */
var PG={sub:'grade',dia:''};
(function(){try{var o=JSON.parse(localStorage.getItem('astro_pg')||'{}');if(o.sub)PG.sub=o.sub;}catch(e){}})();
function pgUI(){try{localStorage.setItem('astro_pg',JSON.stringify({sub:PG.sub}));}catch(e){}}
function pgO(){var o=opx();if(!Array.isArray(o.ev))o.ev=[];return o;}
function pgDia(){return PG.dia||hoje();}
function pgHM(m){return clHM(m);}

/* ======================= 1 · Foco: energia, vínculo e tempos ======================= */
var FV_EN=[[1,'baixa','tarefas leves primeiro · 5 ou 15 min'],[2,'média','diárias e ciclo · 25 min'],[3,'alta','estudo e profecia primeiro · 45 a 90 min']];
function fvEn(){return +opx().cfg.en||0;}
/* a bateria antiga (por dia) passa a ser a energia do Foco: quem ainda lê op2Bat/op2Dur lê o indicador */
op2Bat=function(){return fvEn();};

function fvPrio(){var P=[];try{var D=odDia();D.prioridades.forEach(function(p,i){var t=(p.t||'').trim();if(t&&!(D.top[i]&&D.top[i].ok))P.push({k:'pl:'+i,t:t,tag:'prioridade '+(i+1),tipo:'pr',i:i});});}catch(e){}return P;}
function fvOpcoes(){var hj=hoje(),Q=mmD(),fe=Q.feitas[hj]||[],a=opMin(),C=[],Pf=[];
 try{var nm=tdBlocoCiclo();if(nm)C.push({k:'cic:agora',t:'Tática · '+nm,tag:'ciclo de agora',tipo:'cic'});}catch(e){}
 try{tbkDoDia(hj).forEach(function(b){if(b.f<=a||!/estud|ciclo|revis|quest|t[aá]tica|flashcard/i.test(b.t||''))return;C.push({k:'blk:'+b.id,t:b.t,tag:pgHM(b.i),tipo:'cic'});});}catch(e){}
 var Dq=Q.dia.filter(function(q){return fe.indexOf(q.id)<0;}).map(function(q){return {k:'q:'+q.id,t:q.t,tipo:'q',id:q.id};});
 var Ch=Q.chale.filter(function(c){return !c.ok;}).map(function(c){return {k:'ch:'+c.id,t:c.t,tipo:'ch',id:c.id};});
 Q.prof.filter(function(p){return !p.ok;}).forEach(function(p){var i=(p.passos||[]).findIndex(function(s){return !s.ok;});if(i>=0)Pf.push({k:'pf:'+p.id+':'+i,t:p.passos[i].t,tipo:'pf',id:p.id,i:i});});
 var G={pr:['prioridades do dia',fvPrio()],cic:['ciclos de estudo que faltam',C],q:['diárias que faltam',Dq],ch:['chalé · tarefas da casa',Ch],pf:['profecia · próxima etapa',Pf]};
 var e=fvEn(),ord=e===1?['ch','q','cic','pf']:e===3?['cic','pf','q','ch']:['q','cic','ch','pf'];
 return ['pr'].concat(ord).map(function(k){return {k:k,n:G[k][0],L:G[k][1]};}).filter(function(g){return g.L.length;});}
function fvItem(k){var r=null;if(!k)return r;fvOpcoes().forEach(function(g){g.L.forEach(function(x){if(x.k===k)r=x;});});return r;}
function fvAtual(){var c=opx().cfg;if(c.vk==='__p')return (c.vt||'').trim()?{k:'__p',t:c.vt.trim(),tipo:'p'}:null;
 var it=fvItem(c.vk);if(it)return it;var G=fvOpcoes();return G.length?G[0].L[0]:null;}

function fvEnHTML(){var e=fvEn();
 return '<div class="fv-en" role="group" aria-label="energia agora"><span class="op-k">energia</span>'+FV_EN.map(function(x){var on=e===x[0];
  return '<button type="button" data-fven="'+x[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'" title="energia '+esc(x[1]+': '+x[2])+'" aria-label="energia '+x[1]+'"><em class="op-bi">'+'<i></i>'.repeat(x[0])+'</em>'+(on?'<span>'+x[1]+'</span>':'')+'</button>';}).join('')+'</div>';}
function fvSelHTML(){var c=opx().cfg,G=fvOpcoes(),at=fvAtual(),sel=(c.vk==='__p'||!G.length)?'__p':(at?at.k:'');
 var h='<div class="fv-lin"><span class="op-k">o tempo vai para</span>'+fvEnHTML()+'</div><label class="fv-vin"><select data-fvsel aria-label="a que o cronômetro fica ligado">'+
  G.map(function(g){return '<optgroup label="'+esc(g.n)+'">'+g.L.map(function(x){return '<option value="'+esc(x.k)+'"'+(x.k===sel?' selected':'')+'>'+esc((g.k==='cic'&&x.tag?x.tag+' · ':'')+x.t)+'</option>';}).join('')+'</optgroup>';}).join('')+
  '<option value="__p"'+(sel==='__p'?' selected':'')+'>personalizado: dar um nome…</option></select></label>';
 if(sel==='__p')h+='<input class="fv-nome" data-fvnome maxlength="80" placeholder="nome do que vai ser feito" value="'+esc(c.vt||'')+'">';
 return h;}
function fvTemposHTML(){var e=fvEn(),sug=e===1?[5,15]:e===2?[25]:e===3?[45,50,90]:[];
 return '<div class="op-ch fv-ch">'+[5,15,25,45,50,90].map(function(m){var t=m===5?'só 5 minutos: se passar, o tempo continua contando e entra no registro':m+' minutos';
  return '<button type="button" data-fvmin="'+m+'" class="'+(m===5?'fv-5':'')+(sug.indexOf(m)>=0?' fv-sug':'')+'" title="'+t+'" aria-label="'+t+'">'+(m===5?'<small>só</small>5':m)+'</button>';}).join('')+'</div>';}
function fvSo5El(f){return f.pausa!=null?f.dur-f.pausa:Date.now()-f.ini;}

opFocoHTML=(function(f0){return function(){var h=f0.apply(this,arguments),f=tdD().foco;
 if(!f){h=h.replace(/<div class="op-ch">[\s\S]*?<\/div>/,'').replace(/<div class="op-bt">[\s\S]*?<\/div>/,'');
  var bloco='<div class="fv-box">'+fvSelHTML()+fvTemposHTML()+'</div>',i=h.indexOf('<div class="op-dsv'),j=h.indexOf('<p class="op-hj">'),k=i>=0?i:j;
  return k>=0?h.slice(0,k)+bloco+h.slice(k):h+bloco;}
 var x='';/* no só 5, o disco já mostra o tempo corrido e "além dos 5"; os avisos explicam a regra */
 var i2=h.indexOf('<div class="op-bt');return (i2>=0?h.slice(0,i2)+x+h.slice(i2):h+x);};})(opFocoHTML);

opEscudo=(function(f0){return function(){var f=tdD().foco;if(f&&f.so5){var el=fvSo5El(f);
 if(el>=5*60000)return tdEscudo(1,f.pausa!=null?'pausado':'rodando',tdMMSS(el),f.pausa!=null?'pausado':'além dos 5');}return f0.apply(this,arguments);};})(opEscudo);

/* qualquer começo genérico (disco flutuante, atalhos antigos) leva o vínculo escolhido; 5 minutos ganha a regra do "só 5" */
tdFocoIni=(function(f0){return function(min,rot,pi){var gen=!rot||/^(bloco de \d+ min|só 5 minutos|foco|bloco do ciclo)$/.test(rot),it=gen?fvAtual():null;
 if(it)rot=(min===5?'só 5 · ':'')+it.t;var r=f0.call(this,min,rot,pi),f=tdD().foco;
 if(f){if(it)f.vk=it.k;else if(FV_K){f.vk=FV_K.k;}if(min===5&&!/^(pausa|recarga)/i.test(rot||'')){f.so5=1;f.avisou=1;f.so5n=0;}tdSalva();}FV_K=null;return r;};})(tdFocoIni);
var FV_K=null;
function fvComeca(m,ev){if(tdD().foco){try{op2XP(0,ev,'já há um foco rodando');}catch(z){}return;}
 var it=fvAtual();if(!it){var n=document.querySelector('#modo-op [data-fvnome]')||document.querySelector('#modo-op [data-fvsel]');if(n){n.classList.add('fv-falta');n.focus();}
  try{op2XP(0,ev,'dê um nome ao que vai fazer');}catch(z){}return;}
 FV_K=it;if(m!==5)tdPref().ult=m;tdFocoIni(m,(m===5?'só 5 · ':'')+it.t,-1);try{tdDisco(true);}catch(z){}opPinta();}

/* só 5: depois dos 5 minutos o relógio não para; avisa aos 5, 10, 20, 30… e o registro leva o tempo todo */
var FV_MARCOS=[5,10,20,30,40,50,60,90,120];
function fvTick(){var f=tdD().foco;if(!f||!f.so5||f.pausaModo||f.pausa!=null)return;var el=Date.now()-f.ini;
 if(el>=5*60000&&f.dur-el<2*60000){f.dur=el+5*60000;f.avisou=1;tdSalva();}
 var n=f.so5n||0,min=Math.floor(el/60000);if(n<FV_MARCOS.length&&min>=FV_MARCOS[n]){var mm=FV_MARCOS[n];while(n<FV_MARCOS.length&&min>=FV_MARCOS[n])n++;f.so5n=n;tdSalva();
  tdAvisa(mm===5?'Passaram os 5 minutos':'Já são '+mm+' minutos',mm===5?'Pode seguir: o tempo continua contando e vai inteiro para o registro quando você encerrar.':'Continua contando. Encerre quando quiser: o registro leva o tempo todo.',
   [['seguir',null],['encerrar e registrar',function(){tdFocoFim(true);try{opPinta();}catch(e){}}]],mm===5);}}
setInterval(function(){try{fvTick();}catch(e){}},1000);
/* o disco flutuante também mostra o tempo corrido no "só 5" */
tdDisco=(function(f0){return function(){var r=f0.apply(this,arguments);try{var f=tdD().foco,d=document.getElementById('td-disco');if(f&&f.so5&&d){var el=fvSo5El(f),t=d.querySelector('.td-t');if(t&&el>=5*60000)t.textContent='+'+tdMMSS(el-5*60000);}}catch(e){}return r;};})(tdDisco);

/* pós-sessão leve: registrou, pergunta se a coisa ligada ficou feita (um toque, sem tela) */
function fvFeito(k){var Q=mmD(),hj=hoje(),p=String(k||'').split(':');
 if(p[0]==='pl'){var D=odDia(),i=+p[1];while(D.top.length<=i)D.top.push({t:'',ok:false});D.top[i]=D.top[i]||{t:'',ok:false};D.top[i].t=(D.prioridades[i]||{}).t||'';D.top[i].ok=true;try{grava();}catch(e){}return true;}
 if(p[0]==='q'){var fe=Q.feitas[hj]=Q.feitas[hj]||[];if(fe.indexOf(p[1])<0)fe.push(p[1]);mmSalva();return true;}
 if(p[0]==='ch'){var c=Q.chale.filter(function(x){return x.id===p[1];})[0];if(c){c.ok=hj;mmSalva();return true;}}
 if(p[0]==='pf'){var pf=Q.prof.filter(function(x){return x.id===p[1];})[0];if(pf&&pf.passos[+p[2]]){pf.passos[+p[2]].ok=true;mmSalva();return true;}}
 return false;}
tdFocoFim=(function(f0){return function(registrar){var f=tdD().foco,k=f&&f.vk,el=f?Math.round(fvSo5El(f)/60000):0,nome=f&&(f.rot||'').replace(/^só 5 · /,'');
 /* o registro do original corta em f.dur: no só 5, o tempo corrido inteiro vale mesmo que o relógio tenha ficado parado (aba em segundo plano) */
 if(f&&f.so5&&!f.pausaModo&&f.pausa==null){var el0=Date.now()-f.ini;if(el0>f.dur)f.dur=el0;}
 var r=f0.apply(this,arguments);
 if(registrar&&f&&!f.pausaModo&&k&&/^(pl|q|ch|pf):/.test(k))tdAvisa('Registrado: '+(el>=1?el+' min':'menos de 1 min')+' · '+nome,'Ficou feito?',[['feito ✓',function(){if(fvFeito(k)){try{op2XP(5,null);}catch(e){}}try{opPinta();}catch(e){}}],['ainda não',null]],false);
 return r;};})(tdFocoFim);

/* cliques e escolhas no cartão do Foco (antes do ouvinte do 22) */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#modo-op [data-fven],#modo-op [data-fvmin]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
 if(b.dataset.fven){var c=opx().cfg,n=+b.dataset.fven;c.en=c.en===n?0:n;if(c.vk&&c.vk!=='__p')c.vk='';op2Salva();opPinta();return;}
 fvComeca(+b.dataset.fvmin,e);},true);
document.addEventListener('change',function(e){var s=e.target;if(!s.matches)return;
 if(s.matches('#modo-op [data-fvsel]')){opx().cfg.vk=s.value;op2Salva();s.blur();opPinta();if(s.value==='__p')setTimeout(function(){var n=document.querySelector('#modo-op [data-fvnome]');if(n)n.focus();},40);}},true);
document.addEventListener('input',function(e){var s=e.target;if(s.matches&&s.matches('#modo-op [data-fvnome]')){var c=opx().cfg;c.vt=s.value.trim().slice(0,80);c.vk='__p';s.classList.remove('fv-falta');op2Salva();}},true);
document.addEventListener('keydown',function(e){var s=e.target;if(e.key==='Enter'&&s.matches&&s.matches('#modo-op [data-fvnome]')){e.preventDefault();s.blur();}},true);
/* com a lista aberta, o Posto não redesenha o cartão (fecharia a lista); a classe op-bat1 escondia os tempos */
opPinta=(function(f0){return function(){var a=document.activeElement;if(a&&a.tagName==='SELECT'&&a.closest&&a.closest('#modo-op'))return;var r=f0.apply(this,arguments);
 var o=document.getElementById('modo-op');if(o)o.classList.remove('op-bat1');return r;};})(opPinta);

/* ======================= 2 · Ordem do Dia: só as diárias, marcáveis no fim do Hoje ======================= */
function fvDiariasHTML(){var Q=mmD(),hj=hoje(),fe=Q.feitas[hj]||[],n=Q.dia.filter(function(q){return fe.indexOf(q.id)>=0;}).length;
 var li=Q.dia.map(function(q){var ok=fe.indexOf(q.id)>=0;return '<li class="'+(ok?'ok':'')+'"><button type="button" class="op-ck" data-opq="'+esc(q.id)+'" aria-pressed="'+ok+'" aria-label="'+(ok?'desmarcar ':'marcar ')+esc(q.t)+'">'+(ok?'✓':'')+'</button><span>'+esc(q.t)+'</span></li>';}).join('');
 return '<div class="od-afazer fv-diarias"><div class="fv-dh"><span class="op-k od-sec">diárias · '+n+'/'+Q.dia.length+'</span><button type="button" class="op-lk" data-pgir="tarefas">tarefas na Programação ↗</button></div>'+
  '<div class="op-grp"><ul>'+(li||'<li class="op-vz">nenhuma diária · crie na Programação</li>')+'</ul></div></div>';}
odHojeHTML=(function(f0){return function(arena){var prog=odProgHTML();if(odDiaSel()!==hoje())return prog;return prog+fvDiariasHTML();};})(odHojeHTML);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pgir]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();pgAbre(b.getAttribute('data-pgir'));},true);
function pgAbre(sub){PG.sub=sub||'grade';pgUI();var t=document.querySelector('[data-ci-tab="prog"]');
 if(!(document.body.classList.contains('ci-open')&&document.body.dataset.ciTab==='prog')){if(t)t.click();else try{ctVai('prog');}catch(e){}}
 setTimeout(function(){pgMonta();pgPinta(true);},60);}

/* ======================= 3 · Programação: Grade · Agenda do dia · Tarefas · Marcos ======================= */
var PG_SUB=[['grade','Grade'],['agenda','Agenda do dia'],['tarefas','Tarefas'],['marcos','Marcos e Concha']];
/* compromissos criados aqui entram na agenda única (AG.ev) junto com os do .ics */
function pgAgSync(){try{var L=AG.ev.filter(function(x){return !x.pgl;});pgO().ev.forEach(function(e){var a=new Date(e.d+'T00:00:00');
  L.push({ini:new Date(a.getTime()+e.i*6e4),fim:new Date(a.getTime()+e.f*6e4),t:e.t,loc:e.loc||'',dia:false,pgl:e.id});});
 L.sort(function(p,q){return p.ini-q.ini;});AG.ev=L;AG._pg=L;}catch(e){}}
setInterval(function(){if(AG.ev!==AG._pg){pgAgSync();try{agPintaTudo();}catch(e){}}},1500);

function pgMonta(){var on=document.body.classList.contains('ci-open')&&document.body.dataset.ciTab==='prog',tb=document.querySelector('.wrap>div.tb'),cab=tb&&tb.querySelector(':scope>.tbcab');
 document.body.classList.toggle('pg-sub',on&&PG.sub!=='grade');if(!on||!tb||!cab)return;
 var bar=cab.querySelector('.pg-subs');if(!bar){bar=document.createElement('nav');bar.className='pg-subs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','partes da Programação');
  var k9=cab.querySelector('.k9');if(k9&&k9.nextSibling)cab.insertBefore(bar,k9.nextSibling);else cab.appendChild(bar);}
 var hb=PG_SUB.map(function(s){return '<button type="button" role="tab" data-pgsub="'+s[0]+'" aria-selected="'+(PG.sub===s[0])+'">'+s[1]+'</button>';}).join('');if(bar._h!==hb){bar.innerHTML=hb;bar._h=hb;}
 var m=document.getElementById('pg-mesa');if(!m){m=document.createElement('section');m.id='pg-mesa';m.setAttribute('aria-label','mesa da Programação');cab.insertAdjacentElement('afterend',m);m._k='';}
 m.hidden=PG.sub==='grade';if(!m.hidden){var tr=tb.getBoundingClientRect(),mr=m.getBoundingClientRect(),mh=Math.max(160,Math.round(tr.bottom-mr.top-6))+'px';if(m.style.maxHeight!==mh)m.style.maxHeight=mh;if(m._k!==PG.sub+'|'+pgDia())pgPinta(true);}}
setInterval(function(){try{pgMonta();}catch(e){}},700);

function pgPinta(forca){var m=document.getElementById('pg-mesa');if(!m||PG.sub==='grade')return;var a=document.activeElement;if(!forca&&a&&m.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;
 m.innerHTML=PG.sub==='agenda'?pgAgendaHTML():PG.sub==='tarefas'?pgTarefasHTML():pgMarcosHTML();m._k=PG.sub+'|'+pgDia();}

/* ---------- Agenda do dia: criar e ajustar ---------- */
var PG_TIPOS=[['bloco','bloco na grade'],['comp','compromisso'],['ch','tarefa do chalé'],['q','diária (todo dia)']];
function pgAgendaHTML(){var d=pgDia(),hj=hoje(),tr=false;try{tr=tbkTr(d);}catch(e){}var x=new Date(d+'T12:00:00'),rot=d===hj?'hoje':x.toLocaleDateString('pt-BR',{weekday:'long'});
 var tipo=PG.tipo||'bloco',semHora=tipo==='ch'||tipo==='q';
 var h='<div class="pg-cols"><section class="pg-card pg-criar"><header><b>Criar</b><small>bloco, compromisso ou tarefa</small></header>'+
  '<div class="pg-tipos" role="group" aria-label="tipo">'+PG_TIPOS.map(function(t){return '<button type="button" data-pgtipo="'+t[0]+'" aria-pressed="'+(tipo===t[0])+'" class="'+(tipo===t[0]?'on':'')+'">'+t[1]+'</button>';}).join('')+'</div>'+
  '<label class="pg-f"><span>o quê</span><input data-pgc-t maxlength="80" placeholder="'+(tipo==='comp'?'consulta, reunião, aniversário…':tipo==='ch'?'lavar louça, pagar boleto…':tipo==='q'?'beber água, ler 10 páginas…':'estudo · ciclo 1 · Tributário')+'"></label>'+
  (semHora?'':'<div class="pg-hs"><label class="pg-f"><span>dia</span><input type="date" data-pgc-d value="'+d+'"></label><label class="pg-f"><span>início</span><input type="time" data-pgc-i step="300"></label><label class="pg-f"><span>fim</span><input type="time" data-pgc-f step="300"></label></div>')+
  '<button type="button" class="pg-ok" data-pgcria>criar</button><p class="pg-msg" role="status"></p></section>';
 /* lista do dia */
 var L=[];try{L=agendaDoDia(d);}catch(e){}var B={};try{tbkDoDia(d).forEach(function(b){B[b.i+'|'+b.f+'|'+(b.t||'Bloco')]=b;});}catch(e){}
 var loc={};pgO().ev.forEach(function(e){if(e.d===d)loc[e.i+'|'+e.f+'|'+e.t]=e;});
 var li=L.map(function(it){var b=it.origem==='bloco'?B[it.i+'|'+it.f+'|'+it.t]:null,e=it.origem==='compromisso'?loc[it.i+'|'+it.f+'|'+it.t]:null;
  if(b&&!tr)return '<li class="pg-it pg-bloco"><input type="time" step="300" value="'+pgHM(b.i)+'" data-pgb-i="'+b.id+'" aria-label="início"><input type="time" step="300" value="'+pgHM(b.f%1440)+'" data-pgb-f="'+b.id+'" aria-label="fim"><input class="pg-bt" value="'+esc(b.t||'')+'" maxlength="80" data-pgb-t="'+b.id+'" aria-label="nome do bloco"><button type="button" class="pg-x" data-pgb-x="'+b.id+'" aria-label="tirar o bloco">×</button></li>';
  return '<li class="pg-it pg-'+(b?'bloco':'comp')+'"><b>'+(it.dia?'dia todo':pgHM(it.i)+'–'+pgHM(it.f))+'</b><span>'+esc(it.t)+'</span><small>'+(b?'bloco':e?'compromisso':'agenda Google')+'</small>'+(e?'<button type="button" class="pg-x" data-pge-x="'+e.id+'" aria-label="tirar o compromisso">×</button>':'')+'</li>';}).join('');
 h+='<section class="pg-card pg-lista"><header><button type="button" class="pg-nav" data-pgdia="-1" aria-label="dia anterior">‹</button><b>'+esc(rot)+'</b><small>'+x.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+(tr?' · dia trancado, blocos só de leitura':'')+'</small><button type="button" class="pg-nav" data-pgdia="1" aria-label="próximo dia">›</button>'+(d!==hj?'<button type="button" class="op-lk" data-pgdia="0">hoje</button>':'')+'</header>'+
  '<ul>'+(li||'<li class="op-vz">nada marcado neste dia</li>')+'</ul></section></div>';
 return h;}
function pgMsg(t){var p=document.querySelector('#pg-mesa .pg-msg');if(p)p.textContent=t;}
function pgCria(){var m=document.getElementById('pg-mesa'),q=function(s){return m.querySelector(s);},tipo=PG.tipo||'bloco',t=(q('[data-pgc-t]').value||'').trim();if(!t){q('[data-pgc-t]').focus();return;}
 var Q=mmD();
 if(tipo==='ch'){Q.chale.push({id:mmId(),t:t.slice(0,80),ok:false});mmSalva();pgPinta(true);pgMsg('tarefa do chalé criada: '+t);return;}
 if(tipo==='q'){Q.dia.push({id:mmId(),t:t.slice(0,80)});mmSalva();pgPinta(true);pgMsg('diária criada: '+t);return;}
 var d=q('[data-pgc-d]').value||pgDia(),a=tbkMin(q('[data-pgc-i]').value),b=tbkMin(q('[data-pgc-f]').value);if(b===0)b=1440;
 if(a==null){q('[data-pgc-i]').focus();pgMsg('falta o início');return;}if(b==null)b=Math.min(1440,a+(tipo==='comp'?60:50));if(b<=a){q('[data-pgc-f]').focus();pgMsg('o fim vem depois do início');return;}
 if(tipo==='comp'){pgO().ev.push({id:'pe'+Date.now().toString(36),d:d,i:a,f:b,t:t.slice(0,80)});op2Salva();pgAgSync();try{agPintaTudo();}catch(e){}PG.dia=d;pgPinta(true);pgMsg('compromisso criado · '+pgHM(a)+'–'+pgHM(b));return;}
 try{if(tbkTr(d)){pgMsg('esse dia está trancado na grade');return;}if(a<TBK.ini){pgMsg('a grade começa às '+pgHM(TBK.ini));return;}}catch(e){}
 try{if(tbkSincroniza([d]))grava();}catch(e){}var BB=tbkD();(BB[d]=BB[d]||[]).push({id:tbkId(),i:a,f:b,t:t.slice(0,80)});try{tbkSalva([d]);}catch(e){try{grava();}catch(z){}}PG.dia=d;pgPinta(true);pgMsg('bloco criado · '+pgHM(a)+'–'+pgHM(b));}
function pgBloco(id,campo,v){var d=pgDia();try{if(tbkTr(d))return;}catch(e){}var B=tbkD(),b=(B[d]||[]).filter(function(x){return x.id===id;})[0];if(!b)return;
 if(campo==='x'){B[d]=B[d].filter(function(x){return x.id!==id;});if(!B[d].length)delete B[d];}
 else if(campo==='t'){b.t=String(v||'').trim().slice(0,80)||b.t;}
 else{var m=tbkMin(v);if(m==null)return;if(campo==='f'&&m===0)m=1440;var i=campo==='i'?m:b.i,f=campo==='f'?m:b.f;if(f<=i){pgPinta(true);return;}b.i=i;b.f=f;}
 try{tbkSalva([d]);}catch(e){try{grava();}catch(z){}}pgPinta(true);}

/* ---------- Tarefas: diárias e chalé ---------- */
function pgTarefasHTML(){var Q=mmD(),hj=hoje(),fe=Q.feitas[hj]||[],ab=Q.chale.filter(function(c){return !c.ok;}),fh=Q.chale.filter(function(c){return c.ok===hj;});
 var x=function(attr,id){return '<button type="button" class="pg-x" '+attr+'="'+esc(id)+'" aria-label="tirar">×</button>';};
 var dq=Q.dia.map(function(q){var ok=fe.indexOf(q.id)>=0;return '<li class="pg-it'+(ok?' ok':'')+'"><button type="button" class="op-ck" data-pgq="'+esc(q.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><input class="pg-bt" value="'+esc(q.t)+'" maxlength="80" data-pgq-t="'+esc(q.id)+'" aria-label="nome da diária">'+x('data-pgq-x',q.id)+'</li>';}).join('');
 var ch=ab.concat(fh).map(function(c){var ok=!!c.ok;return '<li class="pg-it'+(ok?' ok':'')+'"><button type="button" class="op-ck" data-pgch="'+esc(c.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><input class="pg-bt" value="'+esc(c.t)+'" maxlength="80" data-pgch-t="'+esc(c.id)+'" aria-label="nome da tarefa">'+x('data-pgch-x',c.id)+'</li>';}).join('');
 return '<div class="pg-cols"><section class="pg-card"><header><b>Diárias</b><small>repetem todo dia · '+Q.dia.filter(function(q){return fe.indexOf(q.id)>=0;}).length+'/'+Q.dia.length+' hoje · também marcáveis na Ordem do Dia</small></header><ul>'+(dq||'<li class="op-vz">nenhuma diária</li>')+'</ul>'+
  '<div class="pg-add"><input data-pgadd="q" maxlength="80" placeholder="+ diária (Enter)"></div></section>'+
  '<section class="pg-card"><header><b>Chalé · tarefas da casa</b><small>fazem uma vez · '+ab.length+' abertas'+(fh.length?' · '+fh.length+' feitas hoje':'')+'</small></header><ul>'+(ch||'<li class="op-vz">nada pendente</li>')+'</ul>'+
  '<div class="pg-add"><input data-pgadd="ch" maxlength="80" placeholder="+ tarefa do chalé (Enter)"></div></section></div>';}

/* ---------- Marcos: os toques da Concha ---------- */
function pgMarcosHTML(){var T=[];try{T=rtD().toques;}catch(e){}var ord=T.map(function(t,i){return {t:t,i:i};}).sort(function(a,b){return rtMin(a.t.h)-rtMin(b.t.h);});
 var li=ord.map(function(o){var t=o.t,i=o.i;return '<li class="pg-it'+(t.on?'':' pg-off')+'"><button type="button" class="op-ck" data-pgtq="'+i+'" aria-pressed="'+!!t.on+'" title="'+(t.on?'desligar':'ligar')+' este toque">'+(t.on?'✓':'')+'</button><input type="time" value="'+esc(t.h)+'" data-pgtq-h="'+i+'" aria-label="hora"><input class="pg-bt" value="'+esc(t.n||'')+'" maxlength="60" data-pgtq-n="'+i+'" aria-label="nome do toque"><button type="button" class="pg-x" data-pgtq-x="'+i+'" aria-label="tirar o toque">×</button></li>';}).join('');
 return '<div class="pg-cols"><section class="pg-card pg-marcos"><header><b>Toques da Concha</b><small>os marcos do dia: aparecem no mar, na Clepsidra e na Ordem do Dia · desligado = guardado sem tocar</small></header><ul>'+(li||'<li class="op-vz">nenhum toque</li>')+'</ul>'+
  '<div class="pg-add pg-add2"><input type="time" data-pgtq-nh value="12:00" aria-label="hora do novo toque"><input data-pgtq-nn maxlength="60" placeholder="+ novo marco (Enter)"><button type="button" class="pg-ok" data-pgtq-novo>incluir</button></div></section></div>';}
function pgToques(){try{grava();}catch(e){}try{hojeRepinta();}catch(e){}try{argoMarPinta();}catch(e){}pgPinta(true);}

/* ---------- ouvintes da mesa ---------- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pgsub],#pg-mesa button');if(!b)return;var d=b.dataset;
 if(d.pgsub){e.preventDefault();e.stopPropagation();PG.sub=d.pgsub;pgUI();pgMonta();pgPinta(true);return;}
 var Q=mmD(),hj=hoje();
 if(d.pgtipo){PG.tipo=d.pgtipo;var v=(document.querySelector('#pg-mesa [data-pgc-t]')||{}).value||'';pgPinta(true);var n=document.querySelector('#pg-mesa [data-pgc-t]');if(n){n.value=v;n.focus();}return;}
 if(d.pgcria!=null){pgCria();return;}
 if(d.pgdia!=null){var k=+d.pgdia;PG.dia=k===0?'':diaStr(diaN(pgDia())+k);pgPinta(true);return;}
 if(d.pgbX){pgBloco(d.pgbX,'x');return;}
 if(d.pgeX){var o=pgO();o.ev=o.ev.filter(function(x){return x.id!==d.pgeX;});op2Salva();pgAgSync();try{agPintaTudo();}catch(z){}pgPinta(true);return;}
 if(d.pgq){var fe=Q.feitas[hj]=Q.feitas[hj]||[],i=fe.indexOf(d.pgq);if(i>=0)fe.splice(i,1);else fe.push(d.pgq);mmSalva();pgPinta(true);return;}
 if(d.pgch){var c=Q.chale.filter(function(x){return x.id===d.pgch;})[0];if(c)c.ok=c.ok?false:hj;mmSalva();pgPinta(true);return;}
 if(d.pgqX||d.pgchX){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar?';setTimeout(function(){if(b.isConnected){b.classList.remove('pg-certo');b.textContent='×';}},2500);return;}
  if(d.pgqX)Q.dia=Q.dia.filter(function(x){return x.id!==d.pgqX;});else Q.chale=Q.chale.filter(function(x){return x.id!==d.pgchX;});mmSalva();pgPinta(true);return;}
 if(d.pgtq!=null){var t=rtD().toques[+d.pgtq];if(t){t.on=!t.on;pgToques();}return;}
 if(d.pgtqX!=null){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar?';setTimeout(function(){if(b.isConnected){b.classList.remove('pg-certo');b.textContent='×';}},2500);return;}
  rtD().toques.splice(+d.pgtqX,1);pgToques();return;}
 if(d.pgtqNovo!=null){pgToqueNovo();return;}});
function pgToqueNovo(){var m=document.getElementById('pg-mesa'),h=m.querySelector('[data-pgtq-nh]'),n=m.querySelector('[data-pgtq-nn]');if(!h||!n)return;var v=n.value.trim();if(!v){n.focus();return;}if(!/^\d{2}:\d{2}$/.test(h.value)){h.focus();return;}
 rtD().toques.push({h:h.value,n:v.slice(0,60),on:true});pgToques();}
document.addEventListener('change',function(e){var s=e.target;if(!s.closest||!s.closest('#pg-mesa'))return;var d=s.dataset,Q=mmD();
 if(d.pgbI)pgBloco(d.pgbI,'i',s.value);else if(d.pgbF)pgBloco(d.pgbF,'f',s.value);else if(d.pgbT)pgBloco(d.pgbT,'t',s.value);
 else if(d.pgqT){var q=Q.dia.filter(function(x){return x.id===d.pgqT;})[0];if(q&&s.value.trim()){q.t=s.value.trim().slice(0,80);mmSalva();}}
 else if(d.pgchT){var c=Q.chale.filter(function(x){return x.id===d.pgchT;})[0];if(c&&s.value.trim()){c.t=s.value.trim().slice(0,80);mmSalva();}}
 else if(d.pgtqH!=null){var t=rtD().toques[+d.pgtqH];if(t&&/^\d{2}:\d{2}$/.test(s.value)){t.h=s.value;pgToques();}}
 else if(d.pgtqN!=null){var t2=rtD().toques[+d.pgtqN];if(t2&&s.value.trim()){t2.n=s.value.trim().slice(0,60);pgToques();}}});
document.addEventListener('keydown',function(e){var s=e.target;if(e.key!=='Enter'||!s.closest||!s.closest('#pg-mesa'))return;var d=s.dataset;
 if(d.pgadd){e.preventDefault();var v=s.value.trim();if(!v)return;var Q=mmD();if(d.pgadd==='q')Q.dia.push({id:mmId(),t:v.slice(0,80)});else Q.chale.push({id:mmId(),t:v.slice(0,80),ok:false});mmSalva();pgPinta(true);
  var n=document.querySelector('#pg-mesa [data-pgadd="'+d.pgadd+'"]');if(n)n.focus();return;}
 if(d.pgcT!=null||d.pgcI!=null||d.pgcF!=null||d.pgcD!=null){e.preventDefault();pgCria();return;}
 if(d.pgtqNn!=null){e.preventDefault();pgToqueNovo();return;}
 if(s.tagName==='INPUT'){e.preventDefault();s.blur();}});

/* ======================= 4 · Toda coisa da Programação tem uma área =======================
   As áreas são as do Cheguei (AREAS_V, 46): Gabinete, Tática, Oficina, Família, Corpo e descanso.
   Bloco: b.a · compromisso criado aqui: e.a · tarefa do chalé e diária: .a · compromisso do .ics (só leitura):
   S.opx.arT[título]. Sem escolha, a área é deduzida do nome (aparece apagada até alguém confirmar). */
var PG_AR_RX=[['tat',/estud|ciclo|revis|quest|t[aá]tica|flashcard|concurso|simulad|edital|portugu|tribut|penal|constituc|administrativ/i],
 ['cor',/treino|academia|corrid|caminh|banho|dorm|deitar|sono|almo[cç]|jantar|caf[eé]|lanche|refei|descans|nata[cç]|alvorada|desacelerar|m[eé]dic|dentist|parque|[aá]gua|recolher/i],
 ['gab',/gabinete|vig[ií]lia|sess[aã]o|minuta|processo|pauta|trf|conselho|despacho|monocr|intelig[eê]ncia|julgamento|expediente/i],
 ['fam',/fam[ií]lia|m[aã]e\b|pai\b|filh|anivers|visita|amig|tribo|escala|passeio|espiritual/i],
 ['ofi',/projeto|oficina|escrev|escrita|leitura|hq|curso|c[oó]digo|app|finan|receita|fogueira|organiz|prepara|tarefa [uú]til|rlm|casa|lou[cç]a|limp|compra|boleto/i]];
function pgAreas(){try{return AREAS_V;}catch(e){return [];}}
function pgArInfere(t){for(var i=0;i<PG_AR_RX.length;i++)if(PG_AR_RX[i][1].test(t||''))return PG_AR_RX[i][0];return '';}
function pgArCor(k){var a=pgAreas().filter(function(x){return x[0]===k;})[0];return a?a[2]:'';}
function pgArT(){var o=opx();if(!o.arT||typeof o.arT!=='object')o.arT={};return o.arT;}
function pgArSel(attr,id,cur,titulo){var ef=cur||pgArInfere(titulo),inf=!cur&&!!ef,c=pgArCor(ef);
 return '<select class="pg-ar'+(inf?' pg-ar-inf':'')+(ef?'':' pg-ar-vz')+'" '+attr+'="'+esc(id)+'" style="--ar:'+(c||'#b9ab92')+'" aria-label="área" title="'+(inf?'área deduzida pelo nome · escolha para confirmar':'área')+'">'+
  (ef?'':'<option value="" selected>área?</option>')+pgAreas().map(function(a){return '<option value="'+a[0]+'"'+(a[0]===ef?' selected':'')+'>'+esc(a[1])+'</option>';}).join('')+'</select>';}
function pgArChips(){var k=PG.ar||'';return '<div class="pg-ars" role="group" aria-label="área">'+pgAreas().map(function(a){var on=k===a[0];
 return '<button type="button" data-pgar="'+a[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'" style="--ar:'+a[2]+'"><i></i>'+esc(a[1])+'</button>';}).join('')+'</div>';}
function pgArChipsSinc(){var m=document.getElementById('pg-mesa');if(!m)return;var t=(m.querySelector('[data-pgc-t]')||{}).value||'',k=PG.arMan?PG.ar:pgArInfere(t);if(!PG.arMan)PG.ar=k;
 [].forEach.call(m.querySelectorAll('[data-pgar]'),function(b){var on=b.dataset.pgar===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
/* o formulário Criar ganha a linha das áreas (obrigatória) */
pgAgendaHTML=(function(f0){return function(){var h=f0.apply(this,arguments);return h.replace('<button type="button" class="pg-ok" data-pgcria>','<div class="pg-f"><span>área</span>'+pgArChips()+'</div><button type="button" class="pg-ok" data-pgcria>');};})(pgAgendaHTML);
/* criar: sem área escolhida, usa a deduzida; sem nenhuma, pede */
pgCria=(function(f0){return function(){var m=document.getElementById('pg-mesa'),t=((m&&m.querySelector('[data-pgc-t]'))||{}).value||'',k=PG.ar||pgArInfere(t);
 if(t.trim()&&!k){pgMsg('escolha a área');var c=m.querySelector('.pg-ars');if(c)c.classList.add('fv-falta');return;}
 var Q=mmD(),B=tbkD(),o=pgO(),n0={ch:Q.chale.length,q:Q.dia.length,ev:o.ev.length},ids={};Object.keys(B).forEach(function(d){(B[d]||[]).forEach(function(b){ids[b.id]=1;});});
 var r=f0.apply(this,arguments);
 if(Q.chale.length>n0.ch)Q.chale[Q.chale.length-1].a=k;if(Q.dia.length>n0.q)Q.dia[Q.dia.length-1].a=k;if(o.ev.length>n0.ev)o.ev[o.ev.length-1].a=k;
 Object.keys(B).forEach(function(d){(B[d]||[]).forEach(function(b){if(!ids[b.id]&&!b.a)b.a=k;});});
 PG.arMan=false;PG.ar='';try{grava();}catch(e){}pgPinta(true);var msg=document.querySelector('#pg-mesa .pg-msg');if(msg&&!msg.textContent)msg.textContent='criado';return r;};})(pgCria);
/* área em cada linha da agenda do dia e das tarefas */
pgPinta=(function(f0){return function(forca){var r=f0.apply(this,arguments),m=document.getElementById('pg-mesa');if(!m||PG.sub==='grade')return r;
 var d=pgDia(),B={};try{tbkDoDia(d).forEach(function(b){B[b.id]=b;});}catch(e){}var Q=mmD(),E={};pgO().ev.forEach(function(e){E[e.id]=e;});
 [].forEach.call(m.querySelectorAll('.pg-it'),function(li){if(li.querySelector('.pg-ar'))return;var h='',x;
  if((x=li.querySelector('[data-pgb-x]'))){var b=B[x.dataset.pgbX];if(b)h=pgArSel('data-pgar-b',b.id,b.a,b.t);}
  else if((x=li.querySelector('[data-pge-x]'))){var e=E[x.dataset.pgeX];if(e)h=pgArSel('data-pgar-e',e.id,e.a,e.t);}
  else if((x=li.querySelector('[data-pgq]'))){var q=Q.dia.filter(function(y){return y.id===x.dataset.pgq;})[0];if(q)h=pgArSel('data-pgar-q',q.id,q.a,q.t);}
  else if((x=li.querySelector('[data-pgch]'))){var c=Q.chale.filter(function(y){return y.id===x.dataset.pgch;})[0];if(c)h=pgArSel('data-pgar-ch',c.id,c.a,c.t);}
  else if(li.classList.contains('pg-comp')||li.classList.contains('pg-bloco')){var sp=li.querySelector(':scope>span');if(sp){var t=sp.textContent;h=pgArSel('data-pgar-t',t,pgArT()[t],t);}}
  if(h){var tmp=document.createElement('span');tmp.innerHTML=h;var s=tmp.firstChild,ref=li.querySelector('.pg-x,:scope>small');li.insertBefore(s,ref||null);}});
 return r;};})(pgPinta);
document.addEventListener('change',function(e){var s=e.target;if(!s.closest||!s.closest('#pg-mesa')||!s.classList.contains('pg-ar'))return;var d=s.dataset,v=s.value,Q=mmD();if(!v)return;
 if(d.pgarB){var a=tbkAcha(d.pgarB);if(a)a.b.a=v;}else if(d.pgarE){pgO().ev.forEach(function(x){if(x.id===d.pgarE)x.a=v;});}
 else if(d.pgarQ){Q.dia.forEach(function(x){if(x.id===d.pgarQ)x.a=v;});}else if(d.pgarCh){Q.chale.forEach(function(x){if(x.id===d.pgarCh)x.a=v;});}
 else if(d.pgarT!=null){pgArT()[d.pgarT]=v;}
 try{grava();}catch(z){}s.classList.remove('pg-ar-inf','pg-ar-vz');s.style.setProperty('--ar',pgArCor(v));s.blur();});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#pg-mesa [data-pgar]');if(!b)return;e.preventDefault();PG.ar=b.dataset.pgar;PG.arMan=true;
 var c=b.closest('.pg-ars');if(c)c.classList.remove('fv-falta');pgArChipsSinc();},true);
document.addEventListener('input',function(e){if(e.target.matches&&e.target.matches('#pg-mesa [data-pgc-t]'))pgArChipsSinc();});
/* na Grade: cada bloco (e compromisso do .ics) ganha a faixa da cor da área; no editor do bloco, as áreas para escolher */
function pgArGrade(){var g=document.getElementById('tb-g');if(!g)return;var B=tbkD(),idx={};Object.keys(B).forEach(function(d){(B[d]||[]).forEach(function(b){idx[b.id]=b;});});
 [].forEach.call(g.querySelectorAll('.tbk-b[data-tbkb]'),function(n){var b=idx[n.getAttribute('data-tbkb')];if(!b)return;var k=b.a||pgArInfere(b.t),c=pgArCor(k);
  if(n.dataset.pgar!==k){n.dataset.pgar=k;n.classList.toggle('pg-ar-on',!!c);if(c)n.style.setProperty('--pg-ar',c);else n.style.removeProperty('--pg-ar');n.classList.toggle('pg-ar-inf',!b.a&&!!k);}});
 var T=pgArT();[].forEach.call(g.querySelectorAll('.tbk-ag,.ag-ev'),function(n){var t=(n.getAttribute('title')||n.textContent||'').trim(),k=null;Object.keys(T).some(function(x){if(t.indexOf(x)>=0){k=T[x];return true;}});k=k||pgArInfere(t);var c=pgArCor(k);
  if(n.dataset.pgar!==k){n.dataset.pgar=k;n.classList.toggle('pg-ar-on',!!c);if(c)n.style.setProperty('--pg-ar',c);}});}
setInterval(function(){if(document.body.classList.contains('ci-open'))try{pgArGrade();}catch(e){}},900);
tbkEdita=(function(f0){return function(id){var r=f0.apply(this,arguments),p=document.getElementById('tbk-ed'),a=tbkAcha(id);if(!p||!a)return r;var k=a.b.a||pgArInfere(a.b.t);
 var w=document.createElement('div');w.className='pg-ars pg-ars-ed';w.innerHTML=pgAreas().map(function(x){return '<button type="button" data-tbkar="'+x[0]+'" class="'+(k===x[0]?'on':'')+'" style="--ar:'+x[2]+'" title="'+esc(x[1])+'"><i></i>'+esc(x[1])+'</button>';}).join('');
 var bt=p.querySelector('.tbk-bt');p.insertBefore(w,bt||null);return r;};})(tbkEdita);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#tbk-ed [data-tbkar]');if(!b)return;e.preventDefault();e.stopPropagation();var p=b.closest('#tbk-ed'),a=tbkAcha(p.getAttribute('data-tbkid'));if(!a)return;
 a.b.a=b.dataset.tbkar;try{grava();}catch(z){}[].forEach.call(p.querySelectorAll('[data-tbkar]'),function(x){x.classList.toggle('on',x===b);});try{pgArGrade();}catch(z){}},true);
