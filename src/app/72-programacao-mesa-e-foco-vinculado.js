/* ======================= Programação como mesa do dia e foco sempre vinculado =======================
   Pedido de 2026-11-30:
   · Tudo do dia mora dentro da Grade da Programação: a coluna de cada dia é a agenda (blocos, compromissos e
     tarefas com hora), o cabeçalho do dia guarda as tarefas sem hora (diárias e chalé) e o eixo das horas recebe os
     marcos (toques da Concha). Clique no vazio da coluna cria bloco, compromisso ou tarefa; clique no eixo cria marco.
   · Na Ordem do Dia (69) o "a fazer hoje" e a bússola com a bateria saem; ficam só as diárias, marcáveis no fim do Hoje.
   · A energia deixa de ser "do dia": é um indicador do cartão do Foco (S.opx.cfg.en) e muda a ordem das sugestões.
   · Todo cronômetro fica ligado a alguma coisa: lista com prioridades (sempre no topo), ciclos de estudo que faltam,
     diárias, chalé e profecia, ou um nome personalizado (S.opx.cfg.vk / vt).
   · "Só 5 minutos" fica na linha dos tempos. Se passar dos 5, o tempo continua contando, avisa aos 5, aos 10 e depois
     de 10 em 10, e entra inteiro no registro quando encerrar. Ao encerrar, pergunta se a coisa ligada ficou feita.
   · Toda coisa da Programação tem uma área (seção 4).
   Dados: mmD(), arD() (prioridades), S.blk (tbk), rtD().toques e S.opx (ev, cfg, arT). */

/* ---------- estado da interface ---------- */
function pgO(){var o=opx();if(!Array.isArray(o.ev))o.ev=[];return o;}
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
 /* cronômetro genérico (ex.: o disco flutuante) sem nada ligado não começa: pede um nome no cartão do Foco */
 if(gen&&!it&&!FV_K){try{tdAvisa('Dê um nome ao que vai fazer','No cartão do Foco, escolha a que este tempo vai ou escreva um nome.',null,false);}catch(e){}
  var n=document.querySelector('#modo-op [data-fvnome]')||document.querySelector('#modo-op [data-fvsel]');if(n){n.classList.add('fv-falta');try{n.focus();}catch(e){}}return;}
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

function pgAbre(){var t=document.querySelector('[data-ci-tab="prog"]');
 if(!(document.body.classList.contains('ci-open')&&document.body.dataset.ciTab==='prog')){if(t)t.click();else try{ctVai('prog');}catch(e){}}}

/* ======================= 3 · Tudo dentro da Grade da Programação =======================
   A coluna de cada dia é a agenda do dia: blocos, compromissos (do .ics e os criados aqui) e tarefas com hora.
   O cabeçalho do dia guarda as tarefas sem hora (diárias e chalé). O eixo das horas recebe os marcos (toques da
   Concha), com uma linha pontilhada atravessando a semana. Clique no vazio da coluna: o editor do bloco pergunta se é
   bloco, compromisso ou tarefa. Clique no eixo: novo marco naquela hora.
   Dados: compromisso criado aqui = S.opx.ev {id,d,i,f,t,a}; tarefa do chalé com dia/hora = mmD().chale[] {d,h,a}. */
/* compromissos criados aqui entram na agenda única (AG.ev) junto com os do .ics */
function pgAgSync(){try{var L=AG.ev.filter(function(x){return !x.pgl;});pgO().ev.forEach(function(e){var a=new Date(e.d+'T00:00:00');
  L.push({ini:new Date(a.getTime()+e.i*6e4),fim:new Date(a.getTime()+e.f*6e4),t:e.t,loc:'',dia:false,pgl:e.id});});
 L.sort(function(p,q){return p.ini-q.ini;});AG.ev=L;AG._pg=L;}catch(e){}}
setInterval(function(){if(AG.ev!==AG._pg){pgAgSync();try{agPintaTudo();}catch(e){}}},1500);
function pgRepinta(){try{tbkPinta();}catch(e){}try{pgGrade(true);}catch(e){}}
function pgToques(){try{rtD().toques.sort(function(a,b){return a.h<b.h?-1:a.h>b.h?1:0;});}catch(e){}try{grava();}catch(e){}try{hojeRepinta();}catch(e){}try{argoMarPinta();}catch(e){}try{pgGrade(true);}catch(e){}}
function pgDiaRot(d){var x=new Date(d+'T12:00:00');return (d===hoje()?'hoje · ':'')+x.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'});}

/* tarefas do chalé de um dia: com dia marcado nele; sem dia, ficam em hoje até serem feitas (e no dia em que foram feitas) */
function pgChDia(d,comHora){var hj=hoje();return mmD().chale.filter(function(c){var dd=c.d||(c.ok&&c.ok!==true?c.ok:hj);if(!c.d&&c.ok&&c.ok!==d)return false;if(!c.d&&!c.ok&&d!==hj)return false;
 return dd===d&&(comHora?c.h!=null:c.h==null);});}

/* ---------- desenho por cima da grade (o 21 refaz a grade inteira; aqui só se acrescenta) ---------- */
function pgGrade(forca){var g=document.getElementById('tb-g'),corpo=g&&g.querySelector('.tbk-corpo');if(!corpo)return;if(!forca&&corpo.querySelector('.pg-deco'))return;
 [].forEach.call(g.querySelectorAll('.pg-deco'),function(n){n.remove();});
 var px=TBK.px,H0=TBK.ini,H1=TBK.fim,y=function(m){return Math.round((m-H0)/60*px);},eixo=corpo.querySelector('.tbk-eixo'),Q=mmD(),hj=hoje();
 var mk=function(tag,cls,html,st){var n=document.createElement(tag);n.className='pg-deco '+cls;if(html)n.innerHTML=html;if(st)n.setAttribute('style',st);return n;};
 corpo.appendChild(mk('i','pg-mark','',''));
 /* marcos no eixo */
 var T=[];try{T=rtD().toques;}catch(e){}
 T.forEach(function(t,i){var m=rtMin(t.h);if(m<H0||m>=H1)return;
  var b=mk('button','pg-tq'+(t.on?'':' off'),'<i aria-hidden="true"></i><b>'+esc(t.h)+'</b><em>'+esc(t.n||'')+'</em>','top:'+y(m)+'px');b.type='button';b.setAttribute('data-pgtq',i);b.title=(t.on?'':'(desligado) ')+t.h+' · '+(t.n||'')+' · tocar para ajustar';eixo.appendChild(b);
  corpo.appendChild(mk('i','pg-tq-l'+(t.on?'':' off'),'','top:'+y(m)+'px'));});
 /* colunas: tarefas com hora e compromissos criados aqui */
 var E={};pgO().ev.forEach(function(e){(E[e.d]=E[e.d]||[]).push(e);});
 [].forEach.call(corpo.querySelectorAll('.tbk-col[data-tbkdia]'),function(col){var d=col.getAttribute('data-tbkdia');
  pgChDia(d,true).forEach(function(c){var m=Math.max(H0,Math.min(H1-15,c.h)),cor=pgArCor(c.a||pgArInfere(c.t)),ok=!!c.ok;
   var n=mk('div','pg-tf'+(ok?' ok':''),'<button type="button" class="pg-ck" data-pgtfck="'+esc(c.id)+'" aria-pressed="'+ok+'" aria-label="'+(ok?'desmarcar ':'marcar ')+esc(c.t)+'">'+(ok?'✓':'')+'</button><span data-pgtf="'+esc(c.id)+'" title="'+esc(pgHM(c.h)+' · '+c.t+' · tarefa')+'">'+esc(pgHM(c.h)+' '+c.t)+'</span>','top:'+y(m)+'px;--pg-ar:'+(cor||'#b9ab92'));col.appendChild(n);});
  (E[d]||[]).forEach(function(e){var alvo=pgHM(e.i)+' '+e.t;[].forEach.call(col.querySelectorAll('.tbk-ag'),function(a){if(a.dataset.pgev)return;var sp=a.querySelector('span');if(sp&&sp.textContent===alvo){a.dataset.pgev=e.id;a.classList.add('pg-loc');a.title=a.title+' · tocar para ajustar';}});});
  [].forEach.call(col.querySelectorAll('.tbk-ag:not(.pg-loc):not(.pg-ics)'),function(a){var tt=(a.getAttribute('title')||'').replace(/^[^·]*·\s*/,'').trim();if(!tt||a.dataset.pgev)return;a.classList.add('pg-ics');a.dataset.pgics=tt;a.title=a.getAttribute('title')+' · agenda Google · tocar para escolher a área';});});
 /* cabeçalho de cada dia: as tarefas sem hora */
 var cols=[].map.call(corpo.querySelectorAll('.tbk-col[data-tbkdia]'),function(c){return c.getAttribute('data-tbkdia');}),hs=g.querySelectorAll('.tbk-cab>.tbk-dh');
 [].forEach.call(hs,function(h,i){var d=cols[i];if(!d)return;var fe=Q.feitas[d]||[],L=pgChDia(d,false),nq=Q.dia.filter(function(q){return fe.indexOf(q.id)>=0;}).length,nc=L.filter(function(c){return c.ok;}).length,tot=Q.dia.length+L.length,feito=nq+nc;
  var b=mk('button','pg-tray'+(tot&&feito===tot?' tudo':''),'<i aria-hidden="true"></i>'+(tot?feito+'/'+tot:'+')+' tarefas','');b.type='button';b.setAttribute('data-pgtray',d);b.title='tarefas sem hora de '+pgDiaRot(d);h.appendChild(b);});
 try{pgArGrade();}catch(e){}}
setInterval(function(){if(document.body.classList.contains('ci-open')&&document.body.dataset.ciTab==='prog')try{pgGrade(false);}catch(e){}},400);

/* ---------- janelinha (popover) ---------- */
var PGP=null;
function pgPop(anc,kind,arg){var p=document.getElementById('pg-pop');if(!p){p=document.createElement('div');p.id='pg-pop';p.setAttribute('role','dialog');document.body.appendChild(p);}
 PGP={anc:anc,kind:kind,arg:arg};p.innerHTML=pgPopHTML();p.hidden=false;var r=anc.getBoundingClientRect(),w=Math.min(340,innerWidth-16);p.style.width=w+'px';
 var left=Math.max(8,Math.min(innerWidth-w-8,r.left)),top=r.bottom+6;p.style.left=left+'px';p.style.top=top+'px';
 var ph=p.offsetHeight;if(top+ph>innerHeight-8)p.style.top=Math.max(8,r.top-ph-6)+'px';
 var f=p.querySelector('[data-pgfoco]');if(f)setTimeout(function(){f.focus();},20);}
function pgPopFecha(){var p=document.getElementById('pg-pop');if(p)p.hidden=true;PGP=null;}
function pgPopRe(){if(!PGP)return;var p=document.getElementById('pg-pop');if(p)p.innerHTML=pgPopHTML();}
function pgAreaSelect(cur,titulo){var ef=cur||pgArInfere(titulo);return '<select data-pgp-ar class="pg-ar'+(!cur&&ef?' pg-ar-inf':'')+'" style="--ar:'+(pgArCor(ef)||'#b9ab92')+'" aria-label="área">'+(ef?'':'<option value="">área?</option>')+
 pgAreas().map(function(a){return '<option value="'+a[0]+'"'+(a[0]===ef?' selected':'')+'>'+esc(a[1])+'</option>';}).join('')+'</select>';}
function pgPopHTML(){var P=PGP,Q=mmD(),x=function(attr){return '<button type="button" class="pg-x" '+attr+'>tirar</button>';};if(!P)return '';
 if(P.kind==='tray'){var d=P.arg,fe=Q.feitas[d]||[],L=pgChDia(d,false);
  var lq=Q.dia.map(function(q){var ok=fe.indexOf(q.id)>=0;return '<li class="'+(ok?'ok':'')+'"><button type="button" class="pg-ck" data-pgq="'+esc(q.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><span>'+esc(q.t)+'</span><i class="pg-dot" style="--ar:'+(pgArCor(q.a||pgArInfere(q.t))||'#b9ab92')+'"></i><button type="button" class="pg-x" data-pgq-x="'+esc(q.id)+'" aria-label="tirar a diária">×</button></li>';}).join('');
  var lc=L.map(function(c){var ok=!!c.ok;return '<li class="'+(ok?'ok':'')+'"><button type="button" class="pg-ck" data-pgch="'+esc(c.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><span>'+esc(c.t)+'</span><i class="pg-dot" style="--ar:'+(pgArCor(c.a||pgArInfere(c.t))||'#b9ab92')+'"></i><button type="button" class="pg-x" data-pgch-x="'+esc(c.id)+'" aria-label="tirar a tarefa">×</button></li>';}).join('');
  return '<header><b>Tarefas</b><small>'+esc(pgDiaRot(d))+'</small><button type="button" class="pg-fx" data-pgp-fecha aria-label="fechar">×</button></header>'+
   '<span class="pg-k">diárias · todo dia</span><ul>'+(lq||'<li class="pg-vz">nenhuma</li>')+'</ul>'+
   '<span class="pg-k">chalé · tarefas da casa</span><ul>'+(lc||'<li class="pg-vz">nada sem hora neste dia</li>')+'</ul>'+
   '<div class="pg-nova"><input data-pgp-t data-pgfoco maxlength="80" placeholder="nova tarefa"><input type="time" data-pgp-h aria-label="hora (opcional)" title="com hora, ela vai para a coluna do dia">'+pgAreaSelect('','')+
   '<button type="button" class="pg-rep" data-pgp-rep aria-pressed="false" title="vira diária: aparece todo dia">↻ todo dia</button><button type="button" class="pg-ok" data-pgp-add>incluir</button></div>';}
 if(P.kind==='tq'||P.kind==='tqnovo'){var t=P.kind==='tq'?rtD().toques[P.arg]:{h:P.arg,n:'',on:true};if(!t)return '';
  return '<header><b>'+(P.kind==='tq'?'Marco':'Novo marco')+'</b><small>toque da Concha</small><button type="button" class="pg-fx" data-pgp-fecha aria-label="fechar">×</button></header>'+
   '<div class="pg-lin"><input type="time" data-pgp-h value="'+esc(t.h)+'" aria-label="hora"><input data-pgp-t data-pgfoco maxlength="60" value="'+esc(t.n||'')+'" placeholder="nome do marco"></div>'+
   (P.kind==='tq'?'<button type="button" class="pg-rep" data-pgp-on aria-pressed="'+!!t.on+'" title="desligado, o marco fica guardado mas não toca">♪ tocar</button>':'')+
   '<div class="pg-bts">'+(P.kind==='tq'?x('data-pgp-tqx'):'')+'<button type="button" class="pg-ok" data-pgp-tqok>'+(P.kind==='tq'?'pronto':'incluir')+'</button></div>';}
 if(P.kind==='tf'){var c=Q.chale.filter(function(z){return z.id===P.arg;})[0];if(!c)return '';
  return '<header><b>Tarefa</b><small>'+esc(pgDiaRot(c.d||hoje()))+'</small><button type="button" class="pg-fx" data-pgp-fecha aria-label="fechar">×</button></header>'+
   '<div class="pg-lin"><input type="time" data-pgp-h value="'+(c.h!=null?pgHM(c.h):'')+'" aria-label="hora"><input data-pgp-t data-pgfoco maxlength="80" value="'+esc(c.t)+'"></div>'+
   '<div class="pg-lin">'+pgAreaSelect(c.a,c.t)+'<input type="date" data-pgp-d value="'+esc(c.d||hoje())+'" aria-label="dia"></div>'+
   '<div class="pg-bts">'+x('data-pgp-tfx')+'<button type="button" class="pg-lk" data-pgp-tfsem>sem hora</button><button type="button" class="pg-ok" data-pgp-tfok>pronto</button></div>';}
 if(P.kind==='ev'){var e=pgO().ev.filter(function(z){return z.id===P.arg;})[0];if(!e)return '';
  return '<header><b>Compromisso</b><small>'+esc(pgDiaRot(e.d))+'</small><button type="button" class="pg-fx" data-pgp-fecha aria-label="fechar">×</button></header>'+
   '<input class="pg-larga" data-pgp-t data-pgfoco maxlength="80" value="'+esc(e.t)+'">'+
   '<div class="pg-lin"><input type="time" data-pgp-i value="'+pgHM(e.i)+'" aria-label="início"><input type="time" data-pgp-f value="'+pgHM(e.f%1440)+'" aria-label="fim">'+pgAreaSelect(e.a,e.t)+'</div>'+
   '<div class="pg-bts">'+x('data-pgp-evx')+'<button type="button" class="pg-ok" data-pgp-evok>pronto</button></div>';}
 if(P.kind==='ics'){var T=pgArT();
  return '<header><b>Compromisso</b><small>agenda Google · só a área muda aqui</small><button type="button" class="pg-fx" data-pgp-fecha aria-label="fechar">×</button></header>'+
   '<p class="pg-ics-t">'+esc(P.arg)+'</p><div class="pg-bts">'+pgAreaSelect(T[P.arg]||'',P.arg)+'<button type="button" class="pg-ok" data-pgp-icsok>pronto</button></div>';}
 return '';}
function pgPopVal(s){var p=document.getElementById('pg-pop'),n=p&&p.querySelector(s);return n?(n.tagName==='BUTTON'?n.getAttribute('aria-pressed')==='true':n.value):'';}
function pgPopAdd(){var d=PGP.arg,t=String(pgPopVal('[data-pgp-t]')).trim();if(!t){var n=document.querySelector('#pg-pop [data-pgp-t]');if(n)n.focus();return;}
 var a=pgPopVal('[data-pgp-ar]')||pgArInfere(t),h=tbkMin(pgPopVal('[data-pgp-h]')),Q=mmD();
 if(!a){var s=document.querySelector('#pg-pop [data-pgp-ar]');if(s){s.classList.add('fv-falta');s.focus();}return;}
 if(pgPopVal('[data-pgp-rep]'))Q.dia.push({id:mmId(),t:t.slice(0,80),a:a});else Q.chale.push({id:mmId(),t:t.slice(0,80),ok:false,d:d,h:h,a:a});
 mmSalva();pgGrade(true);pgPopRe();var n2=document.querySelector('#pg-pop [data-pgp-t]');if(n2)n2.focus();}

/* cliques: marcos no eixo, bandeja do dia, tarefa e compromisso na coluna, botões da janelinha */
document.addEventListener('pointerdown',function(e){var t=e.target;if(t.closest&&t.closest('#tb-g .pg-tf,#tb-g .tbk-ag.pg-loc,#tb-g .tbk-ag.pg-ics'))e.stopPropagation();
 var p=document.getElementById('pg-pop');if(p&&!p.hidden&&!p.contains(t)&&!(t.closest&&t.closest('[data-pgtray],[data-pgtq],.pg-tf,.tbk-ag.pg-loc,.tbk-ag.pg-ics,.tbk-eixo')))pgPopFecha();},true);
/* outro módulo pode refazer a grade no meio do clique: o alvo sai do DOM. Por isso se acha a peça pelo atributo,
   sem exigir que ela ainda esteja dentro de #tb-g, e a janelinha se ancora na peça nova equivalente. */
function pgVivo(b,attr){if(b.isConnected)return b;var v=b.getAttribute(attr),g=document.getElementById('tb-g');return (g&&v!=null&&g.querySelector('['+attr+'="'+v+'"]'))||b;}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;var b;
 if((b=t.closest('.pg-deco[data-pgtray]'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgtray'),'tray',b.getAttribute('data-pgtray'));return;}
 if((b=t.closest('.pg-deco[data-pgtq]'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgtq'),'tq',+b.getAttribute('data-pgtq'));return;}
 if((b=t.closest('.pg-tf [data-pgtfck]'))){e.preventDefault();e.stopPropagation();var c=mmD().chale.filter(function(z){return z.id===b.getAttribute('data-pgtfck');})[0];if(c){c.ok=c.ok?false:(c.d||hoje());mmSalva();pgGrade(true);}return;}
 if((b=t.closest('.pg-tf'))){e.preventDefault();e.stopPropagation();var sp=b.querySelector('[data-pgtf]');if(sp){var sv=pgVivo(sp,'data-pgtf');pgPop(sv.closest('.pg-tf')||sv,'tf',sp.getAttribute('data-pgtf'));}return;}
 if((b=t.closest('.tbk-ag.pg-ics'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgics'),'ics',b.dataset.pgics);return;}
 if((b=t.closest('.tbk-ag.pg-loc'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgev'),'ev',b.dataset.pgev);return;}
 if((b=t.closest('.tbk-eixo'))&&!t.closest('.pg-tq')&&(b.isConnected?b.closest('#tb-g'):document.body.classList.contains('ci-open'))){if(!b.isConnected)b=document.querySelector('#tb-g .tbk-eixo')||b;var r=b.getBoundingClientRect(),m=TBK.ini+Math.round((e.clientY-r.top)/TBK.px*60/15)*15;m=Math.max(TBK.ini,Math.min(TBK.fim-15,m));
  var tmp=document.createElement('i');tmp.style.cssText='position:fixed;left:'+r.right+'px;top:'+e.clientY+'px;width:1px;height:1px';document.body.appendChild(tmp);pgPop(tmp,'tqnovo',pgHM(m));tmp.remove();return;}
 var p=document.getElementById('pg-pop');if(!p||p.hidden||!p.contains(t)||!(b=t.closest('button')))return;var d=b.dataset,Q=mmD(),P=PGP;if(!P)return;
 if(d.pgpFecha!=null){pgPopFecha();return;}
 if(d.pgpRep!=null||d.pgpOn!=null){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));return;}
 if(d.pgq){var day=P.arg,fe=Q.feitas[day]=Q.feitas[day]||[],i=fe.indexOf(d.pgq);if(i>=0)fe.splice(i,1);else fe.push(d.pgq);mmSalva();pgGrade(true);pgPopRe();return;}
 if(d.pgch){var c2=Q.chale.filter(function(z){return z.id===d.pgch;})[0];if(c2){c2.ok=c2.ok?false:P.arg;mmSalva();pgGrade(true);pgPopRe();}return;}
 if(d.pgqX||d.pgchX){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar?';return;}
  if(d.pgqX)Q.dia=Q.dia.filter(function(z){return z.id!==d.pgqX;});else Q.chale=Q.chale.filter(function(z){return z.id!==d.pgchX;});mmSalva();pgGrade(true);pgPopRe();return;}
 if(d.pgpAdd!=null){pgPopAdd();return;}
 if(d.pgpTqok!=null){var h=pgPopVal('[data-pgp-h]'),n=String(pgPopVal('[data-pgp-t]')).trim();if(!/^\d{2}:\d{2}$/.test(h)||!n){var f=document.querySelector('#pg-pop '+(!n?'[data-pgp-t]':'[data-pgp-h]'));if(f)f.focus();return;}
  if(P.kind==='tq'){var tq=rtD().toques[P.arg];if(tq){tq.h=h;tq.n=n.slice(0,60);tq.on=!!pgPopVal('[data-pgp-on]');}}else rtD().toques.push({h:h,n:n.slice(0,60),on:true});pgPopFecha();pgToques();return;}
 if(d.pgpTqx!=null){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar mesmo?';return;}rtD().toques.splice(P.arg,1);pgPopFecha();pgToques();return;}
 if(d.pgpTfok!=null||d.pgpTfsem!=null){var c3=Q.chale.filter(function(z){return z.id===P.arg;})[0];if(!c3)return;var nt=String(pgPopVal('[data-pgp-t]')).trim();if(nt)c3.t=nt.slice(0,80);
  c3.a=pgPopVal('[data-pgp-ar]')||c3.a;c3.d=pgPopVal('[data-pgp-d]')||c3.d;c3.h=d.pgpTfsem!=null?null:tbkMin(pgPopVal('[data-pgp-h]'));mmSalva();pgPopFecha();pgGrade(true);return;}
 if(d.pgpTfx!=null){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar mesmo?';return;}Q.chale=Q.chale.filter(function(z){return z.id!==P.arg;});mmSalva();pgPopFecha();pgGrade(true);return;}
 if(d.pgpEvok!=null){var ev=pgO().ev.filter(function(z){return z.id===P.arg;})[0];if(!ev)return;var i2=tbkMin(pgPopVal('[data-pgp-i]')),f2=tbkMin(pgPopVal('[data-pgp-f]'));if(f2===0)f2=1440;
  if(i2==null||f2==null||f2<=i2){var fi=document.querySelector('#pg-pop [data-pgp-f]');if(fi)fi.focus();return;}var te=String(pgPopVal('[data-pgp-t]')).trim();if(te)ev.t=te.slice(0,80);ev.i=i2;ev.f=f2;ev.a=pgPopVal('[data-pgp-ar]')||ev.a;
  op2Salva();pgAgSync();pgPopFecha();try{agPintaTudo();}catch(z){}pgRepinta();return;}
 if(d.pgpIcsok!=null){var k=pgPopVal('[data-pgp-ar]');if(k){pgArT()[P.arg]=k;op2Salva();}pgPopFecha();[].forEach.call(document.querySelectorAll('#tb-g .tbk-ag'),function(n){delete n.dataset.pgar;});try{pgArGrade();}catch(z){}return;}
 if(d.pgpEvx!=null){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar mesmo?';return;}var o=pgO();o.ev=o.ev.filter(function(z){return z.id!==P.arg;});op2Salva();pgAgSync();pgPopFecha();try{agPintaTudo();}catch(z){}pgRepinta();return;}},true);
document.addEventListener('change',function(e){var s=e.target;if(s.matches&&s.matches('#pg-pop [data-pgp-ar]')){s.classList.remove('pg-ar-inf','fv-falta');s.style.setProperty('--ar',pgArCor(s.value)||'#b9ab92');}});
document.addEventListener('keydown',function(e){var p=document.getElementById('pg-pop');if(!p||p.hidden)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();pgPopFecha();return;}
 if(e.key==='Enter'&&p.contains(e.target)&&e.target.tagName==='INPUT'){e.preventDefault();var ok=p.querySelector('[data-pgp-add],[data-pgp-tqok],[data-pgp-tfok],[data-pgp-evok],[data-pgp-icsok]');if(ok)ok.click();}},true);

/* o editor do bloco (21) pergunta o que é: bloco, compromisso ou tarefa; ao fechar, converte */
function pgTipoHTML(){return '<div class="pg-tipos" role="group" aria-label="o que é">'+[['bloco','bloco'],['comp','compromisso'],['tarefa','tarefa']].map(function(t,i){
 return '<button type="button" data-pgtipo="'+t[0]+'" class="'+(i?'':'on')+'" aria-pressed="'+(!i)+'">'+t[1]+'</button>';}).join('')+'</div>';}
tbkEdita=(function(f0){return function(id){var a0=tbkAcha(id),novo=a0&&!a0.b.t,r=f0.apply(this,arguments),p=document.getElementById('tbk-ed');
 if(p&&novo){p.dataset.pgtipo='bloco';var w=document.createElement('div');w.innerHTML=pgTipoHTML();p.insertBefore(w.firstChild,p.firstChild);}return r;};})(tbkEdita);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#tbk-ed [data-pgtipo]');if(!b)return;e.preventDefault();e.stopPropagation();var p=b.closest('#tbk-ed');p.dataset.pgtipo=b.dataset.pgtipo;
 [].forEach.call(p.querySelectorAll('[data-pgtipo]'),function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});
 var t=p.querySelector('.tbk-t');if(t){t.placeholder=b.dataset.pgtipo==='comp'?'consulta, reunião, aniversário…':b.dataset.pgtipo==='tarefa'?'lavar louça, pagar boleto…':'o que ocupa este bloco';t.focus();}
 var rep=p.querySelector('[data-tbkrep]');if(rep)rep.hidden=b.dataset.pgtipo!=='bloco';},true);
tbkFechaEd=(function(f0){return function(salvar){var p=document.getElementById('tbk-ed'),tipo=p&&p.dataset.pgtipo,id=p&&p.getAttribute('data-tbkid'),r=f0.apply(this,arguments);
 if(salvar===false||!tipo||tipo==='bloco')return r;var a=tbkAcha(id);if(!a||!a.b.t)return r;var b=a.b,B=tbkD(),k=b.a||pgArInfere(b.t);
 B[a.d]=(B[a.d]||[]).filter(function(x){return x.id!==id;});if(!B[a.d].length)delete B[a.d];
 if(tipo==='comp'){pgO().ev.push({id:'pe'+Date.now().toString(36),d:a.d,i:b.i,f:b.f,t:b.t,a:k});op2Salva();pgAgSync();}
 else{mmD().chale.push({id:mmId(),t:b.t,ok:false,d:a.d,h:b.i,a:k});}
 try{tbkSalva([a.d]);}catch(e){try{grava();}catch(z){}}try{mmSalva();}catch(e){}try{agPintaTudo();}catch(e){}pgRepinta();return r;};})(tbkFechaEd);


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
/* na Grade: cada bloco (e compromisso do .ics) ganha a faixa da cor da área; no editor do bloco, as áreas para escolher */
function pgArGrade(){var g=document.getElementById('tb-g');if(!g)return;var B=tbkD(),idx={};Object.keys(B).forEach(function(d){(B[d]||[]).forEach(function(b){idx[b.id]=b;});});
 [].forEach.call(g.querySelectorAll('.tbk-b[data-tbkb]'),function(n){var b=idx[n.getAttribute('data-tbkb')];if(!b)return;var k=b.a||pgArInfere(b.t),c=pgArCor(k);
  if(n.dataset.pgar!==k){n.dataset.pgar=k;n.classList.toggle('pg-ar-on',!!c);if(c)n.style.setProperty('--pg-ar',c);else n.style.removeProperty('--pg-ar');n.classList.toggle('pg-ar-inf',!b.a&&!!k);}});
 var T=pgArT();[].forEach.call(g.querySelectorAll('.tbk-ag,.ag-ev'),function(n){var t=(n.getAttribute('title')||n.textContent||'').trim(),k=null;if(n.dataset.pgev){var ev=pgO().ev.filter(function(z){return z.id===n.dataset.pgev;})[0];k=ev&&ev.a||null;}if(!k)Object.keys(T).some(function(x){if(t.indexOf(x)>=0){k=T[x];return true;}});k=k||pgArInfere(t);var c=pgArCor(k);
  if(n.dataset.pgar!==k){n.dataset.pgar=k;n.classList.toggle('pg-ar-on',!!c);if(c)n.style.setProperty('--pg-ar',c);}});}
setInterval(function(){if(document.body.classList.contains('ci-open'))try{pgArGrade();}catch(e){}},900);
tbkEdita=(function(f0){return function(id){var r=f0.apply(this,arguments),p=document.getElementById('tbk-ed'),a=tbkAcha(id);if(!p||!a)return r;var k=a.b.a||pgArInfere(a.b.t);
 var w=document.createElement('div');w.className='pg-ars pg-ars-ed';w.innerHTML=pgAreas().map(function(x){return '<button type="button" data-tbkar="'+x[0]+'" class="'+(k===x[0]?'on':'')+'" style="--ar:'+x[2]+'" title="'+esc(x[1])+'"><i></i>'+esc(x[1])+'</button>';}).join('');
 var bt=p.querySelector('.tbk-bt');p.insertBefore(w,bt||null);return r;};})(tbkEdita);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#tbk-ed [data-tbkar]');if(!b)return;e.preventDefault();e.stopPropagation();var p=b.closest('#tbk-ed'),a=tbkAcha(p.getAttribute('data-tbkid'));if(!a)return;
 a.b.a=b.dataset.tbkar;try{grava();}catch(z){}[].forEach.call(p.querySelectorAll('[data-tbkar]'),function(x){x.classList.toggle('on',x===b);});try{pgArGrade();}catch(z){}},true);

/* ======================= 5 · Começar um bloco liga a área dele =======================
   Combinado com a thread do rodapé (cronômetro das áreas no Instrumento de Bordo, 46/60): quando a hora entra num
   bloco de hoje que tem área escolhida (b.a), a área dele passa a contar sozinha, uma vez por bloco. Se a pessoa trocar
   a área à mão no meio do bloco, não se volta a mexer. */
function pgArAuto(){try{var hj=hoje(),n=new Date(),m=n.getHours()*60+n.getMinutes(),B=(tbkD()[hj]||[]).filter(function(b){return b.a&&b.i<=m&&m<b.f;});if(!B.length)return;
 var b=B.sort(function(p,q){return q.i-p.i;})[0],c=opx().cfg,ch=hj+':'+b.id;if(c.arAuto===ch)return;c.arAuto=ch;
 var A=arD();if(!(A.at&&A.at.a===b.a))arLiga(b.a);else{try{grava();}catch(e){}}}catch(e){}}
setInterval(pgArAuto,30000);setTimeout(pgArAuto,4000);
