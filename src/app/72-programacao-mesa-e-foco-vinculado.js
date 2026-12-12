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
function fvTemposHTML(){var e=fvEn(),sug=e===1?[5,10,15]:e===2?[10,25]:e===3?[45,90]:[];
 return '<div class="op-ch fv-ch">'+[5,10,15,25,45,90].map(function(m){var so=m===5||m===10,t=m===5?'só 5 minutos: se passar, o tempo continua contando e entra no registro':m===10?'só 10 minutos: para a tarefa que você está empurrando; no fim, seguir ou parar com honra':m+' minutos';
  return '<button type="button" data-fvmin="'+m+'" class="'+(so?'fv-5':'')+(sug.indexOf(m)>=0?' fv-sug':'')+'" title="'+t+'" aria-label="'+t+'">'+(so?'<small>só</small>'+m:m)+'</button>';}).join('')+'</div>';}
function fvSo5El(f){return f.pausa!=null?f.dur-f.pausa:Date.now()-f.ini;}

opFocoHTML=(function(f0){return function(){var h=f0.apply(this,arguments),f=tdD().foco;
 if(!f){h=h.replace(/<div class="op-ch">[\s\S]*?<\/div>/,'').replace(/<div class="op-bt">[\s\S]*?<\/div>/,'');
  var bloco='<div class="fv-box">'+fvSelHTML()+fvTemposHTML()+fvFerrHTML()+'</div>',i=h.indexOf('<div class="op-dsv'),j=h.indexOf('<p class="op-hj">'),k=i>=0?i:j;
  return k>=0?h.slice(0,k)+bloco+h.slice(k):h+bloco;}
 var x='';/* no só 5, o disco já mostra o tempo corrido e "além dos 5"; os avisos explicam a regra */
 var i2=h.indexOf('<div class="op-bt');return (i2>=0?h.slice(0,i2)+x+h.slice(i2):h+x);};})(opFocoHTML);

opEscudo=(function(f0){return function(){var f=tdD().foco;if(f&&f.so5){var el=fvSo5El(f),B=fvBase(f);
 if(el>=B*60000)return tdEscudo(1,f.pausa!=null?'pausado':'rodando',tdMMSS(el),f.pausa!=null?'pausado':'além dos '+B);}return f0.apply(this,arguments);};})(opEscudo);

/* qualquer começo genérico (disco flutuante, atalhos antigos) leva o vínculo escolhido; 5 minutos ganha a regra do "só 5" */
tdFocoIni=(function(f0){return function(min,rot,pi){var gen=!rot||/^(bloco de \d+ min|só 5 minutos|foco|bloco do ciclo)$/.test(rot),it=gen?fvAtual():null;
 /* cronômetro genérico (ex.: o disco flutuante) sem nada ligado não começa: pede um nome no cartão do Foco */
 if(gen&&!it&&!FV_K){try{tdAvisa('Dê um nome ao que vai fazer','No cartão do Foco, escolha a que este tempo vai ou escreva um nome.',null,false);}catch(e){}
  var n=document.querySelector('#modo-op [data-fvnome]')||document.querySelector('#modo-op [data-fvsel]');if(n){n.classList.add('fv-falta');try{n.focus();}catch(e){}}return;}
 if(it)rot=(min===5?'só 5 · ':min===10?'só 10 · ':'')+it.t;var r=f0.call(this,min,rot,pi),f=tdD().foco;
 if(f){if(it)f.vk=it.k;else if(FV_K){f.vk=FV_K.k;}if((min===5||min===10)&&!/^(pausa|recarga)/i.test(rot||'')){f.so5=1;f.so5b=min;f.avisou=1;f.so5n=0;}tdSalva();}FV_K=null;return r;};})(tdFocoIni);
var FV_K=null;
function fvComeca(m,ev){if(tdD().foco){try{op2XP(0,ev,'já há um foco rodando');}catch(z){}return;}
 var it=fvAtual();if(!it){var n=document.querySelector('#modo-op [data-fvnome]')||document.querySelector('#modo-op [data-fvsel]');if(n){n.classList.add('fv-falta');n.focus();}
  try{op2XP(0,ev,'dê um nome ao que vai fazer');}catch(z){}return;}
 FV_K=it;if(m!==5&&m!==10)tdPref().ult=m;tdFocoIni(m,(m===5?'só 5 · ':m===10?'só 10 · ':'')+it.t,-1);try{tdDisco(true);}catch(z){}opPinta();}

/* só 5: depois dos 5 minutos o relógio não para; avisa aos 5, 10, 20, 30… e o registro leva o tempo todo */
var FV_MARCOS=[5,10,20,30,40,50,60,90,120];
function fvBase(f){return (f&&+f.so5b)||5;}
function fvTick(){var f=tdD().foco;if(!f||!f.so5||f.pausaModo||f.pausa!=null)return;var el=Date.now()-f.ini,B=fvBase(f),BM=B*60000;
 if(el>=BM&&f.dur-el<2*60000){f.dur=el+5*60000;f.avisou=1;tdSalva();}
 var M=FV_MARCOS.filter(function(x){return x>=B;}),n=f.so5n||0,min=Math.floor(el/60000);if(n<M.length&&min>=M[n]){var mm=M[n];while(n<M.length&&min>=M[n])n++;f.so5n=n;tdSalva();
  var pri=mm===B,dez=B===10&&pri;
  tdAvisa(dez?'Dez minutos feitos':pri?'Passaram os 5 minutos':'Já são '+mm+' minutos',dez?'Começar era a parte difícil, e ela já foi. Seguir ou parar com honra? O tempo continua contando até você decidir.':pri?'Pode seguir: o tempo continua contando e vai inteiro para o registro quando você encerrar.':'Continua contando. Encerre quando quiser: o registro leva o tempo todo.',
   [['seguir',null],[dez?'parar com honra':'encerrar e registrar',function(){tdFocoFim(true);try{opPinta();}catch(e){}}]],pri);}}
setInterval(function(){try{fvTick();}catch(e){}},1000);
/* o disco flutuante também mostra o tempo corrido no "só 5" */
tdDisco=(function(f0){return function(){var r=f0.apply(this,arguments);try{var f=tdD().foco,d=document.getElementById('td-disco');if(f&&f.so5&&d){var el=fvSo5El(f),BM=fvBase(f)*60000,t=d.querySelector('.td-t');if(t&&el>=BM)t.textContent='+'+tdMMSS(el-BM);}}catch(e){}return r;};})(tdDisco);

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
  var b=mk('button','pg-tray'+(tot&&feito===tot?' tudo':''),(tot?'<i aria-hidden="true"></i>'+feito+'/'+tot+' tarefas <b>＋</b>':'<b>＋</b> incluir'),'');b.type='button';b.setAttribute('data-pgtray',d);b.title='tarefas sem hora de '+pgDiaRot(d)+' · incluir tarefa, compromisso ou bloco';h.appendChild(b);});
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
  var lq=Q.dia.map(function(q){var ok=fe.indexOf(q.id)>=0;return '<li class="'+(ok?'ok':'')+'"><button type="button" class="pg-ck" data-pgq="'+esc(q.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><span>'+esc(q.t)+'</span><i class="pg-dot" style="--ar:'+(pgArCor(q.a||pgArInfere(q.t))||'#b9ab92')+'"></i>'+pgStarBt('q:'+q.id,d)+pgPlayBt('q:'+q.id)+'<button type="button" class="pg-x" data-pgq-x="'+esc(q.id)+'" aria-label="tirar a diária">×</button></li>';}).join('');
  var lc=L.map(function(c){var ok=!!c.ok;return '<li class="'+(ok?'ok':'')+'"><button type="button" class="pg-ck" data-pgch="'+esc(c.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><span>'+esc(c.t)+'</span><i class="pg-dot" style="--ar:'+(pgArCor(c.a||pgArInfere(c.t))||'#b9ab92')+'"></i>'+pgStarBt('ch:'+c.id,d)+pgPlayBt('ch:'+c.id)+'<button type="button" class="pg-x" data-pgch-x="'+esc(c.id)+'" aria-label="tirar a tarefa">×</button></li>';}).join('');
  var tp=P.tipo||'tarefa',V=P.val||{};
  return '<header><b>Dia</b><small>'+esc(pgDiaRot(d))+' · ★ prioridade · ▶ foco</small><button type="button" class="pg-fx" data-pgp-fecha aria-label="fechar">×</button></header>'+
   '<span class="pg-k">diárias · todo dia</span><ul>'+(lq||'<li class="pg-vz">nenhuma</li>')+'</ul>'+
   '<span class="pg-k">chalé · tarefas da casa</span><ul>'+(lc||'<li class="pg-vz">nada sem hora neste dia</li>')+'</ul>'+
   '<div class="pg-nova"><div class="pg-tipos" role="group" aria-label="incluir">'+[['tarefa','tarefa'],['comp','compromisso'],['bloco','bloco']].map(function(x){return '<button type="button" data-pgp-tipo="'+x[0]+'" aria-pressed="'+(tp===x[0])+'" class="'+(tp===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>'+
   '<input data-pgp-t data-pgfoco maxlength="80" value="'+esc(V.t||'')+'" placeholder="'+(tp==='tarefa'?'nova tarefa':tp==='comp'?'consulta, reunião, aniversário…':'o que ocupa este bloco')+'">'+
   '<input type="time" data-pgp-h value="'+esc(V.h||'')+'" aria-label="'+(tp==='tarefa'?'hora (opcional)':'início')+'" title="'+(tp==='tarefa'?'com hora, ela vai para a coluna do dia':'início')+'">'+
   (tp==='tarefa'?'':'<input type="time" data-pgp-f value="'+esc(V.f||'')+'" aria-label="fim" title="fim">')+pgAreaSelect(V.a||'',V.t||'')+
   (tp==='tarefa'?'<button type="button" class="pg-rep" data-pgp-rep aria-pressed="false" title="vira diária: aparece todo dia">↻ todo dia</button>':'')+'<button type="button" class="pg-ok" data-pgp-add>incluir</button></div>';}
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
function pgPopAdd(){var d=PGP.arg,tp=PGP.tipo||'tarefa',t=String(pgPopVal('[data-pgp-t]')).trim();if(!t){var n=document.querySelector('#pg-pop [data-pgp-t]');if(n)n.focus();return;}
 var a=pgPopVal('[data-pgp-ar]')||pgArInfere(t),h=tbkMin(pgPopVal('[data-pgp-h]')),Q=mmD();
 if(!a){var s=document.querySelector('#pg-pop [data-pgp-ar]');if(s){s.classList.add('fv-falta');s.focus();}return;}
 if(tp==='bloco'){var tr=false;try{tr=tbkTr(d);}catch(z){}if(tr){try{tdAvisa(d<hoje()?'Dia que já passou':'Dia trancado',d<hoje()?'Blocos de dias passados não mudam.':'Para mudar os blocos, abra o cadeado (replanejar).',null,false);}catch(z){}return;}}
 if(tp!=='tarefa'){var f=tbkMin(pgPopVal('[data-pgp-f]'));if(f===0)f=1440;if(h==null||f==null||f<=h){var fi=document.querySelector('#pg-pop '+(h==null?'[data-pgp-h]':'[data-pgp-f]'));if(fi){fi.classList.add('fv-falta');fi.focus();}return;}
  if(tp==='comp'){pgO().ev.push({id:'pe'+Date.now().toString(36),d:d,i:h,f:f,t:t.slice(0,80),a:a});op2Salva();pgAgSync();try{agPintaTudo();}catch(z){}}
  else{var B=tbkD();(B[d]=B[d]||[]).push({id:tbkId(),i:h,f:f,t:t.slice(0,60),a:a});try{tbkSalva([d]);}catch(z){try{grava();}catch(y){}}}
  PGP.val={};pgRepinta();pgPopRe();var n3=document.querySelector('#pg-pop [data-pgp-t]');if(n3)n3.focus();return;}
 if(pgPopVal('[data-pgp-rep]'))Q.dia.push({id:mmId(),t:t.slice(0,80),a:a});else Q.chale.push({id:mmId(),t:t.slice(0,80),ok:false,d:d,h:h,a:a});
 mmSalva();pgGrade(true);pgPopRe();var n2=document.querySelector('#pg-pop [data-pgp-t]');if(n2)n2.focus();}

/* cliques: marcos no eixo, bandeja do dia, tarefa e compromisso na coluna, botões da janelinha */
document.addEventListener('pointerdown',function(e){var t=e.target;if(t.closest&&t.closest('[data-pgst],[data-pgplay],#tbk-ed .pg-bt-box'))e.stopPropagation();if(t.closest&&t.closest('#tb-g .pg-tf,#tb-g .tbk-ag.pg-loc,#tb-g .tbk-ag.pg-ics'))e.stopPropagation();
 var p=document.getElementById('pg-pop');if(p&&!p.hidden&&!p.contains(t)&&!(t.closest&&t.closest('[data-pgtray],[data-pgtq],.pg-tf,.tbk-ag.pg-loc,.tbk-ag.pg-ics,.tbk-eixo')))pgPopFecha();},true);
/* outro módulo pode refazer a grade no meio do clique: o alvo sai do DOM. Por isso se acha a peça pelo atributo,
   sem exigir que ela ainda esteja dentro de #tb-g, e a janelinha se ancora na peça nova equivalente. */
function pgVivo(b,attr){if(b.isConnected)return b;var v=b.getAttribute(attr),g=document.getElementById('tb-g');return (g&&v!=null&&g.querySelector('['+attr+'="'+v+'"]'))||b;}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;var b;
 if((b=t.closest('[data-pgst]'))){e.preventDefault();e.stopPropagation();pgPrToggle(b.dataset.pgst,b.dataset.pgsd);return;}
 if((b=t.closest('[data-pgplay]'))){e.preventDefault();e.stopPropagation();pgPlay(b.dataset.pgplay);return;}
 if((b=t.closest('.pg-deco[data-pgtray]'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgtray'),'tray',b.getAttribute('data-pgtray'));return;}
 if((b=t.closest('.pg-deco[data-pgtq]'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgtq'),'tq',+b.getAttribute('data-pgtq'));return;}
 if((b=t.closest('.pg-tf [data-pgtfck]'))){e.preventDefault();e.stopPropagation();var c=mmD().chale.filter(function(z){return z.id===b.getAttribute('data-pgtfck');})[0];if(c){c.ok=c.ok?false:(c.d||hoje());pgPrDeTarefas(c.d||hoje());mmSalva();pgGrade(true);}return;}
 if((b=t.closest('.pg-tf'))){e.preventDefault();e.stopPropagation();var sp=b.querySelector('[data-pgtf]');if(sp){var sv=pgVivo(sp,'data-pgtf');pgPop(sv.closest('.pg-tf')||sv,'tf',sp.getAttribute('data-pgtf'));}return;}
 if((b=t.closest('.tbk-ag.pg-ics'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgics'),'ics',b.dataset.pgics);return;}
 if((b=t.closest('.tbk-ag.pg-loc'))){e.preventDefault();e.stopPropagation();pgPop(pgVivo(b,'data-pgev'),'ev',b.dataset.pgev);return;}
 if((b=t.closest('.tbk-eixo'))&&!t.closest('.pg-tq')&&(b.isConnected?b.closest('#tb-g'):document.body.classList.contains('ci-open'))){if(!b.isConnected)b=document.querySelector('#tb-g .tbk-eixo')||b;var r=b.getBoundingClientRect(),m=TBK.ini+Math.round((e.clientY-r.top)/TBK.px*60/15)*15;m=Math.max(TBK.ini,Math.min(TBK.fim-15,m));
  var tmp=document.createElement('i');tmp.style.cssText='position:fixed;left:'+r.right+'px;top:'+e.clientY+'px;width:1px;height:1px';document.body.appendChild(tmp);pgPop(tmp,'tqnovo',pgHM(m));tmp.remove();return;}
 var p=document.getElementById('pg-pop');if(!p||p.hidden||!p.contains(t)||!(b=t.closest('button')))return;var d=b.dataset,Q=mmD(),P=PGP;if(!P)return;
 if(d.pgpFecha!=null){pgPopFecha();return;}
 if(d.pgpRep!=null||d.pgpOn!=null){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));return;}
 if(d.pgpTipo){P.val={t:pgPopVal('[data-pgp-t]'),h:pgPopVal('[data-pgp-h]'),f:pgPopVal('[data-pgp-f]'),a:pgPopVal('[data-pgp-ar]')};P.tipo=d.pgpTipo;pgPopRe();var nt=document.querySelector('#pg-pop [data-pgp-t]');if(nt)nt.focus();return;}
 if(d.pgq){var day=P.arg,fe=Q.feitas[day]=Q.feitas[day]||[],i=fe.indexOf(d.pgq);if(i>=0)fe.splice(i,1);else fe.push(d.pgq);pgPrDeTarefas(day);mmSalva();pgGrade(true);pgPopRe();return;}
 if(d.pgch){var c2=Q.chale.filter(function(z){return z.id===d.pgch;})[0];if(c2){c2.ok=c2.ok?false:(c2.d||P.arg);pgPrDeTarefas(c2.d||P.arg);mmSalva();pgGrade(true);pgPopRe();}return;}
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

/* ======================= 6 · Prioridades viram estrelas; tarefa liga o foco; tarefas dentro de blocos =======================
   Pedido de 2026-11-30 (madrugada):
   · Qualquer item da coluna do dia (bloco, compromisso, tarefa, diária) ganha uma estrela ★: marcada, ele vira uma das 3
     prioridades do dia. O formato antigo continua: arD().d[dia].prioridades/top, e S.opx.prf[dia][i] guarda de qual item
     veio cada uma ('b:id', 'ev:id', 'ag:título', 'ch:id', 'q:id'). Tarefa feita = prioridade feita, e vice-versa.
   · A janela "Missões e prioridades" fica só com a missão; "definir prioridade" leva para a Grade.
   · Tarefa tem ▶: começa o foco ligado a ela (e liga a área dela, ou a do bloco onde ela está).
   · Bloco vira contêiner: tarefas do chalé com c.b = id do bloco. No editor do bloco dá para incluir, marcar e tirar.
     Durante o bloco, o Foco mostra primeiro as tarefas dele; a área do bloco segue contando ao trocar de tarefa. */
function pgPrLe(d){var o=opx().prf,R=o&&o[d],A=arD().d[d];return (R&&A&&Array.isArray(A.prioridades))?{D:A,R:R}:null;}
function pgPrD(d){var A=arD(),D=A.d[d]||(A.d[d]={});D.prioridades=Array.isArray(D.prioridades)?D.prioridades:[];while(D.prioridades.length<3)D.prioridades.push({t:'',min:60});
 D.top=Array.isArray(D.top)?D.top:[];var o=opx();if(!o.prf||typeof o.prf!=='object')o.prf={};var R=o.prf[d]=Array.isArray(o.prf[d])?o.prf[d]:[];return {D:D,R:R};}
function pgPrIdx(d,ref){var x=pgPrLe(d);if(!x)return -1;for(var i=0;i<x.D.prioridades.length;i++)if(x.R[i]===ref&&((x.D.prioridades[i]||{}).t||'').trim())return i;return -1;}
function pgPrInfo(ref,d){var k=String(ref).split(':')[0],id=String(ref).slice(k.length+1),Q=mmD();
 if(k==='b'){var b=(tbkD()[d]||[]).filter(function(x){return x.id===id;})[0];return b&&{t:b.t,min:b.f-b.i,ok:false};}
 if(k==='ev'){var e=pgO().ev.filter(function(x){return x.id===id;})[0];return e&&{t:e.t,min:e.f-e.i,ok:false};}
 if(k==='ag')return {t:id,min:60,ok:false};
 if(k==='ch'){var c=Q.chale.filter(function(x){return x.id===id;})[0];return c&&{t:c.t,min:30,ok:!!c.ok};}
 if(k==='q'){var q=Q.dia.filter(function(x){return x.id===id;})[0];return q&&{t:q.t,min:30,ok:(Q.feitas[d]||[]).indexOf(id)>=0};}
 return null;}
function pgPrPinta(){try{pgGrade(true);}catch(e){}try{pgPopRe();}catch(e){}try{pgBlTarRe();}catch(e){}try{odRepinta();}catch(e){try{opPinta();}catch(z){}}}
function pgPrToggle(ref,d){try{pgPrTitulos(d);}catch(e){}var x=pgPrD(d),i=pgPrIdx(d,ref);
 if(i>=0){x.D.prioridades[i]={t:'',min:60};x.D.top[i]={t:'',ok:false};x.R[i]=null;}
 else{var inf=pgPrInfo(ref,d);if(!inf||!inf.t)return;var j=-1;for(var n=0;n<3;n++)if(!((x.D.prioridades[n]||{}).t||'').trim()){j=n;break;}
  if(j<0){var sv=-1;for(var m=0;m<3;m++){if(!x.R[m]){sv=m;break;}}
   if(sv<0){try{tdAvisa('Já há 3 prioridades neste dia','Tire a estrela de uma para marcar outra.',null,false);}catch(e){}return;}
   /* prioridade antiga, sem item na grade: oferece trocar (senão ela ocuparia a vaga para sempre) */
   var vt=String((x.D.prioridades[sv]||{}).t||'').slice(0,60);
   try{tdAvisa('Já há 3 prioridades neste dia','"'+vt+'" não está ligada a nenhum item da grade. Trocar por "'+String(inf.t).slice(0,60)+'"?',[['trocar',function(){x.D.prioridades[sv]={t:'',min:60};x.D.top[sv]={t:'',ok:false};x.R[sv]=null;pgPrToggle(ref,d);}],['deixar',null]],false);}catch(e){}return;}
  x.D.prioridades[j]={t:String(inf.t).slice(0,140),min:Math.max(15,Math.min(240,inf.min||60))};while(x.D.top.length<=j)x.D.top.push({t:'',ok:false});
  x.D.top[j]={t:x.D.prioridades[j].t,ok:!!inf.ok};x.R[j]=ref;}
 try{grava();}catch(e){}pgPrPinta();}
/* tarefa → prioridade (quando se marca a tarefa) e prioridade → tarefa (quando se marca a prioridade) */
function pgPrDeTarefas(d){var x=pgPrLe(d);if(!x)return;var mud=false;x.R.forEach(function(ref,i){if(!ref||!/^(ch|q):/.test(ref)||!(x.D.prioridades[i]||{}).t)return;var inf=pgPrInfo(ref,d);if(!inf)return;
 x.D.top[i]=x.D.top[i]||{t:x.D.prioridades[i].t,ok:false};if(!!x.D.top[i].ok!==inf.ok){x.D.top[i].ok=inf.ok;mud=true;}});if(mud){try{grava();}catch(e){}}}
function pgPrParaTarefas(d){var x=pgPrLe(d);if(!x)return;var Q=mmD(),mud=false;x.R.forEach(function(ref,i){if(!ref||!(x.D.prioridades[i]||{}).t)return;var ok=!!(x.D.top[i]&&x.D.top[i].ok),k=ref.split(':')[0],id=ref.slice(k.length+1);
 if(k==='ch'){var c=Q.chale.filter(function(z){return z.id===id;})[0];if(c&&!!c.ok!==ok){c.ok=ok?(c.d||d):false;mud=true;}}
 if(k==='q'){var fe=Q.feitas[d]=Q.feitas[d]||[],p=fe.indexOf(id);if(ok&&p<0){fe.push(id);mud=true;}if(!ok&&p>=0){fe.splice(p,1);mud=true;}}});if(mud)mmSalva();}
/* se o item mudou de nome, a prioridade acompanha */
function pgPrTitulos(d){var x=pgPrLe(d);if(!x)return;var mud=false;x.R.forEach(function(ref,i){var P=x.D.prioridades[i];if(!ref||!P||!P.t)return;var inf=pgPrInfo(ref,d);
 /* o item foi apagado: a vaga volta a ficar livre */
 if(!inf){x.D.prioridades[i]={t:'',min:60};if(x.D.top[i])x.D.top[i]={t:'',ok:false};x.R[i]=null;mud=true;return;}
 if(inf&&inf.t&&inf.t!==P.t){P.t=String(inf.t).slice(0,140);if(x.D.top[i])x.D.top[i].t=P.t;mud=true;}});if(mud){try{grava();}catch(e){}}}
fvFeito=(function(f0){return function(k){var r=f0.apply(this,arguments);try{if(/^pl:/.test(k))pgPrParaTarefas(hoje());else pgPrDeTarefas(hoje());}catch(e){}return r;};})(fvFeito);
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
 if(t.closest('#modo-op [data-odp]'))setTimeout(function(){pgPrParaTarefas(hoje());},0);
 else if(t.closest('#modo-op [data-opq]'))setTimeout(function(){pgPrDeTarefas(hoje());},0);
 /* "definir prioridade" (Ordem do Dia, painel da missão) agora leva para a Grade, onde se marca a estrela */
 var b=t.closest('.od-def[data-ci-programacao],.ci-m-def[data-ci-programacao],.ci-m-edit[data-ci-programacao]');
 if(b){e.preventDefault();e.stopImmediatePropagation();pgAbre();setTimeout(function(){try{tdAvisa('Prioridades do dia','Marque a estrela ☆ em até 3 itens da coluna do dia.',null,false);}catch(z){}},300);}},true);

function pgStarBt(ref,d){var on=pgPrIdx(d,ref)>=0;return '<button type="button" class="pg-st'+(on?' on':'')+'" data-pgst="'+esc(ref)+'" data-pgsd="'+esc(d)+'" aria-pressed="'+on+'" title="'+(on?'tirar das prioridades do dia':'marcar como prioridade do dia')+'" aria-label="'+(on?'tirar das prioridades':'marcar como prioridade')+'">'+(on?'★':'☆')+'</button>';}
function pgPlayBt(ref){return '<button type="button" class="pg-pl" data-pgplay="'+esc(ref)+'" title="começar o foco nesta tarefa" aria-label="começar o foco nesta tarefa">▶</button>';}

/* ---------- tarefas dentro de blocos ---------- */
function pgBlAcha(id){var B=tbkD(),r=null;Object.keys(B).some(function(d){var b=(B[d]||[]).filter(function(x){return x.id===id;})[0];if(b){r={d:d,b:b};return true;}});return r;}
function pgBlTar(bid){var a=pgBlAcha(bid);return mmD().chale.filter(function(c){if(c.b!==bid)return false;
 /* o bloco pode ter sido arrastado para outro dia: a tarefa vai junto */
 if(a&&c.d!==a.d){c.d=a.d;if(c.ok&&c.ok!==a.d)c.ok=a.d;}return true;});}
pgChDia=(function(f0){return function(d,comHora){var L=f0.apply(this,arguments);return comHora?L:L.filter(function(c){return !(c.b&&pgBlAcha(c.b));});};})(pgChDia);
function pgBlTarHTML(bid,d){var L=pgBlTar(bid);
 return '<span class="pg-k">tarefas do bloco</span><ul class="pg-btl">'+L.map(function(c){var ok=!!c.ok;return '<li class="'+(ok?'ok':'')+'"><button type="button" class="pg-ck" data-pgbck="'+esc(c.id)+'" aria-pressed="'+ok+'">'+(ok?'✓':'')+'</button><span>'+esc(c.t)+'</span>'+
  pgStarBt('ch:'+c.id,d)+pgPlayBt('ch:'+c.id)+'<button type="button" class="pg-x" data-pgbx="'+esc(c.id)+'" aria-label="tirar a tarefa">×</button></li>';}).join('')+'</ul>'+
  '<div class="pg-btadd"><input data-pgbt-n maxlength="80" placeholder="incluir tarefa neste bloco"><button type="button" data-pgbt-add aria-label="incluir">+</button></div>';}
function pgBlTarRe(){var p=document.getElementById('tbk-ed'),w=p&&p.querySelector('.pg-bt-box');if(!w)return;var id=p.getAttribute('data-tbkid'),a=pgBlAcha(id);if(a)w.innerHTML=pgBlTarHTML(id,a.d);}
tbkEdita=(function(f0){return function(id){var r=f0.apply(this,arguments),p=document.getElementById('tbk-ed'),a=pgBlAcha(id);if(!p||!a)return r;
 var w=document.createElement('div');w.className='pg-bt-box';w.innerHTML=pgBlTarHTML(id,a.d);var bt=p.querySelector('.tbk-bt');p.insertBefore(w,bt||null);return r;};})(tbkEdita);
function pgBlTarAdd(){var p=document.getElementById('tbk-ed'),n=p&&p.querySelector('[data-pgbt-n]');if(!n)return;var t=n.value.trim();if(!t){n.focus();return;}
 var id=p.getAttribute('data-tbkid'),a=pgBlAcha(id);if(!a)return;mmD().chale.push({id:mmId(),t:t.slice(0,80),ok:false,d:a.d,h:null,b:id,a:a.b.a||pgArInfere(a.b.t)||pgArInfere(t)});mmSalva();
 pgBlTarRe();var n2=document.querySelector('#tbk-ed [data-pgbt-n]');if(n2)n2.focus();}
/* nos cliques do editor do bloco: o 21 trata os próprios botões; aqui só os da lista de tarefas */
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;var b=t.closest('#tbk-ed [data-pgbck],#tbk-ed [data-pgbx],#tbk-ed [data-pgbt-add]');if(!b)return;e.preventDefault();e.stopPropagation();var Q=mmD();
 if(b.dataset.pgbck){var c=Q.chale.filter(function(z){return z.id===b.dataset.pgbck;})[0];if(c){var ab=c.b&&pgBlAcha(c.b);if(ab)c.d=ab.d;c.ok=c.ok?false:(c.d||hoje());pgPrDeTarefas(c.d||hoje());mmSalva();pgBlTarRe();}return;}
 if(b.dataset.pgbx){if(!b.classList.contains('pg-certo')){b.classList.add('pg-certo');b.textContent='tirar?';return;}Q.chale=Q.chale.filter(function(z){return z.id!==b.dataset.pgbx;});mmSalva();pgBlTarRe();return;}
 pgBlTarAdd();},true);
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('#tbk-ed [data-pgbt-n]')){e.preventDefault();e.stopPropagation();pgBlTarAdd();}},true);

/* ---------- ▶ numa tarefa: foco ligado a ela, com a área dela (ou a do bloco onde ela está) ---------- */
function pgPlay(ref){if(tdD().foco){try{tdAvisa('Já há um foco rodando','Encerre o atual para começar outro.',null,false);}catch(e){}return;}
 var k=ref.split(':')[0],id=ref.slice(k.length+1),Q=mmD(),c=opx().cfg,ar='';
 if(k==='ch'||k==='q'){var it=k==='ch'?Q.chale.filter(function(z){return z.id===id;})[0]:Q.dia.filter(function(z){return z.id===id;})[0];if(!it)return;
  c.vk=ref;if(!fvItem(ref)){c.vk='__p';c.vt=it.t;}var bl=it.b&&pgBlAcha(it.b);ar=(bl&&bl.b.a)||it.a||pgArInfere(it.t);}
 else{var inf=pgPrInfo(ref,hoje());if(!inf||!inf.t)return;c.vk='__p';c.vt=String(inf.t).slice(0,80);
  if(k==='b'){var bb=pgBlAcha(id);ar=bb&&(bb.b.a||pgArInfere(bb.b.t));}else if(k==='ev'){var ev=pgO().ev.filter(function(z){return z.id===id;})[0];ar=ev&&(ev.a||pgArInfere(ev.t));}else ar=pgArT()[id]||pgArInfere(id);}
 try{var A=arD();if(ar&&!(A.at&&A.at.a===ar))arLiga(ar);}catch(e){}
 var m=25;try{m=+tdPref().ult||25;}catch(e){}pgPopFecha();fvComeca(m,null);}

/* durante um bloco, o Foco mostra primeiro as tarefas dele */
fvOpcoes=(function(f0){return function(){var G=f0.apply(this,arguments);try{var hj=hoje(),n=new Date(),m=n.getHours()*60+n.getMinutes(),b=(tbkD()[hj]||[]).filter(function(x){return x.i<=m&&m<x.f;}).sort(function(p,q){return q.i-p.i;})[0];
 if(!b)return G;var L=pgBlTar(b.id).filter(function(c){return !c.ok;}).map(function(c){return {k:'ch:'+c.id,t:c.t,tipo:'ch',id:c.id};});if(!L.length)return G;
 var ks=L.map(function(x){return x.k;});G=G.map(function(g){return {k:g.k,n:g.n,L:g.L.filter(function(x){return ks.indexOf(x.k)<0;})};}).filter(function(g){return g.L.length;});
 G.unshift({k:'blk',n:'neste bloco · '+(b.t||''),L:L});}catch(e){}return G;};})(fvOpcoes);

/* ---------- na Grade: estrelas, ▶ e contagem de tarefas do bloco; janela da missão sem os campos de prioridade ---------- */
pgGrade=(function(f0){return function(forca){var g=document.getElementById('tb-g'),corpo=g&&g.querySelector('.tbk-corpo');if(!corpo)return;var ja=!!corpo.querySelector('.pg-deco');f0.apply(this,arguments);if(ja&&!forca)return;
 var mk=function(html){var w=document.createElement('div');w.innerHTML=html;var n=w.firstChild;n.classList.add('pg-deco');return n;};
 [].forEach.call(corpo.querySelectorAll('.tbk-col[data-tbkdia]'),function(col){var d=col.getAttribute('data-tbkdia');try{pgPrTitulos(d);}catch(e){}
  [].forEach.call(col.querySelectorAll('.tbk-b[data-tbkb]'),function(n){var id=n.getAttribute('data-tbkb'),L=pgBlTar(id),sm=n.querySelector('small');(sm||n).appendChild(mk(pgStarBt('b:'+id,d)));
   if(L.length){var f=L.filter(function(c){return c.ok;}).length;var c=mk('<i class="pg-btn'+(f===L.length?' tudo':'')+'" title="tarefas do bloco">✓ '+f+'/'+L.length+'</i>');n.appendChild(c);}});
  [].forEach.call(col.querySelectorAll('.pg-tf'),function(n){var sp=n.querySelector('[data-pgtf]');if(!sp)return;var r='ch:'+sp.getAttribute('data-pgtf');n.appendChild(mk(pgStarBt(r,d)));if(!n.classList.contains('ok'))n.appendChild(mk(pgPlayBt(r)));});
  [].forEach.call(col.querySelectorAll('.tbk-ag.pg-loc,.tbk-ag.pg-ics'),function(n){var r=n.dataset.pgev?'ev:'+n.dataset.pgev:'ag:'+n.dataset.pgics;n.appendChild(mk(pgStarBt(r,d)));});});
 var tb=g.querySelector('.tbk-toolbar [data-ci-programacao]');if(tb&&tb.textContent!=='Missão do dia'){tb.textContent='Missão do dia';tb.title='a missão do dia; as prioridades são as estrelas ☆ nos itens da Grade';}
 var dl=document.getElementById('ci-programacao-dia');if(dl&&!dl.dataset.pgm){dl.dataset.pgm='1';var h2=dl.querySelector('#ci-pd-title'),pp=dl.querySelector('.ci-pd-head p');if(h2)h2.textContent='Missão do dia';if(pp)pp.textContent='As prioridades agora são as estrelas ☆ nos itens da Grade (até 3 por dia).';}};})(pgGrade);

/* ======================= 7 · Aba Hoje da Ordem do Dia: o que importa no dia, com ★ e ▶ =======================
   Pedido de 2026-11-30: a lista do Hoje foca em tarefas e compromissos (Gabinete, concurso, casa, diárias), cada um
   com o cronômetro a um toque. Em cima, as tarefas sem hora (diárias e chalé, as com ★ primeiro); embaixo, a agenda com
   hora: compromissos, blocos (com as tarefas de dentro) e tarefas com hora. O que já passou fica recolhido. Os toques da
   Concha saem desta lista (estão no mar e no eixo da Grade). A navegação de dias, "+ programar bloco" e "registrar feito
   à mão" do 69 continuam. */
var PGOD={antes:false};
function pgOdHM(m){return pgHM(Math.max(0,Math.min(1439,m)));}
function pgOdAgenda(d){var L=[];
 try{agendaDoDia(d).forEach(function(x){if(x.origem==='bloco')return;var loc=pgO().ev.filter(function(e){return e.d===d&&e.i===x.i&&e.t===x.t;})[0];
  L.push({k:'comp',i:x.dia?-1:x.i,f:x.dia?-1:x.f,t:x.t+(x.loc?' · '+x.loc:''),ref:loc?'ev:'+loc.id:'ag:'+x.t,a:loc&&loc.a||pgArT()[x.t]||pgArInfere(x.t)});});}catch(e){}
 try{tbkDoDia(d).forEach(function(b){L.push({k:'bloco',i:b.i,f:b.f,t:b.t||'Bloco',ref:'b:'+b.id,a:b.a||pgArInfere(b.t),sub:pgBlTar(b.id)});});}catch(e){}
 pgChDia(d,true).forEach(function(c){L.push({k:'tarefa',i:c.h,f:c.h,t:c.t,ref:'ch:'+c.id,a:c.a||pgArInfere(c.t),ok:!!c.ok});});
 L.sort(function(p,q){return p.i-q.i||p.f-q.f;});return L;}
function pgOdTarefas(d){var Q=mmD(),fe=Q.feitas[d]||[],L=[];
 Q.dia.forEach(function(q){L.push({k:'q',t:q.t,ref:'q:'+q.id,a:q.a||pgArInfere(q.t),ok:fe.indexOf(q.id)>=0,tag:'diária'});});
 pgChDia(d,false).forEach(function(c){L.push({k:'ch',t:c.t,ref:'ch:'+c.id,a:c.a||pgArInfere(c.t),ok:!!c.ok,tag:''});});
 L.forEach(function(x){x.pr=pgPrIdx(d,x.ref)>=0;});L.sort(function(p,q){return (p.ok-q.ok)||(q.pr-p.pr);});return L;}
function pgOdLi(x,d,eh,cls){var tarefa=/^(ch|q):/.test(x.ref),pr=pgPrIdx(d,x.ref)>=0,cor=pgArCor(x.a)||'#b9ab92',ar=(pgAreas().filter(function(z){return z[0]===x.a;})[0]||[])[1]||'';
 var hr=x.i==null?'':x.i<0?'<time>dia</time>':'<time>'+pgOdHM(x.i)+(x.f>x.i?'<i>–'+pgOdHM(x.f)+'</i>':'')+'</time>';
 return '<li class="pg-od-li pg-od-'+x.k+(x.ok?' ok':'')+(pr?' pr':'')+(cls||'')+'" style="--ar:'+cor+'">'+hr+
  (tarefa?'<button type="button" class="pg-ck" data-pgodck="'+esc(x.ref)+'" data-pgodd="'+esc(d)+'" aria-pressed="'+!!x.ok+'" aria-label="'+(x.ok?'desmarcar ':'marcar ')+esc(x.t)+'">'+(x.ok?'✓':'')+'</button>':'<i class="pg-od-dot" aria-hidden="true"></i>')+
  '<span title="'+esc(x.t+(ar?' · '+ar:''))+'">'+esc(x.t)+(x.tag?'<em>'+esc(x.tag)+'</em>':'')+'</span>'+pgStarBt(x.ref,d)+(eh&&!x.ok?pgPlayBt(x.ref):'<i class="pg-od-vz"></i>')+'</li>';}
function pgOdHTML(d){var hj=hoje(),eh=d===hj,a=eh?opMin():(d<hj?1441:-1),T=pgOdTarefas(d),A=pgOdAgenda(d),nf=T.filter(function(x){return x.ok;}).length;
 var h='<div class="pg-od"><div class="pg-od-k"><b>tarefas</b><small>'+nf+'/'+T.length+' feitas · ★ prioridade · ▶ foco</small><button type="button" class="od-lk" data-pgir="tarefas" title="incluir na Grade da Programação">＋ incluir</button></div>'+
  (T.length?'<ol class="pg-od-l">'+T.map(function(x){return pgOdLi(x,d,eh);}).join('')+'</ol>':'<p class="op-vz">Nenhuma tarefa sem hora neste dia.</p>');
 var foi=function(x){return x.i>=0&&(x.f>x.i?x.f:x.i+1)<=a&&!(x.k==='tarefa'&&!x.ok);},np=A.filter(foi).length,lis=[];
 A.forEach(function(x){var pas=foi(x),c=pas?' foi'+(np>=2&&!PGOD.antes?' pg-od-esc':''):'';lis.push(pgOdLi(x,d,eh&&!pas,c));
  (x.sub||[]).forEach(function(t){lis.push(pgOdLi({k:'sub',t:t.t,ref:'ch:'+t.id,a:t.a||x.a,ok:!!t.ok},d,eh,' pg-od-in'+c));});});
 h+='<div class="pg-od-k"><b>agenda</b><small>compromissos, blocos e tarefas com hora</small></div>'+(np>=2?'<button type="button" class="pg-od-antes" data-pgodantes>'+(PGOD.antes?'▾ esconder o que já passou':'▸ '+np+' '+(np===1?'item':'itens')+' antes de agora')+'</button>':'')+
  (A.length?'<ol class="pg-od-l">'+lis.join('')+'</ol>':'<p class="op-vz">Nada com hora neste dia.</p>');
 return h+'</div>';}
odHojeHTML=function(arena){var prog=odProgHTML(),d=odDiaSel(),meu=pgOdHTML(d);
 var r=prog.replace(/<li class="od-antes">[\s\S]*?<\/li>/,'').replace(/<ol class="od-ag">[\s\S]*?<\/ol>|<p class="op-vz">Nada programado[^<]*<\/p>/,function(){return meu;});return r===prog?prog+meu:r;};
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;var b=t.closest('#modo-op [data-pgodck],#modo-op [data-pgodantes]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.hasAttribute('data-pgodantes')){PGOD.antes=!PGOD.antes;try{odRepinta();}catch(z){}return;}
 var ref=b.dataset.pgodck,d=b.dataset.pgodd||hoje(),k=ref.split(':')[0],id=ref.slice(k.length+1),Q=mmD();
 if(k==='q'){var fe=Q.feitas[d]=Q.feitas[d]||[],i=fe.indexOf(id);if(i>=0)fe.splice(i,1);else fe.push(id);}
 else{var c=Q.chale.filter(function(z){return z.id===id;})[0];if(!c)return;c.ok=c.ok?false:(c.d||d);}
 pgPrDeTarefas(d);mmSalva();try{odRepinta();}catch(z){}},true);

/* ======================= 8 · Ferramentas do caderno TDAH dentro do Foco =======================
   Pedido de 2026-11-30: o cartão do Foco usa as ferramentas do caderno TDAH (36/37) sem precisar abrir o caderno.
   · Fôlego de foco: começa um bloco do tamanho do fôlego medido (m3Fol, mediana das últimas medidas); sem medida, leva
     o caderno na página de medir.
   · Só 10 minutos: fica na linha dos tempos, ao lado do só 5, com a mesma regra (passa e continua contando); aos 10,
     pergunta se segue ou para com honra.
   · Carta / Óstraco / Runa de missão (M3_CARTAS): sorteia uma missão pequena que cabe na energia de agora; ▶ começa o
     foco com ela; ao encerrar, conta como missão do dia no caderno (m3().cartas[hoje]).
   · Energia: o indicador do Foco também marca a Energia do momento do caderno (mfDia().en).
   · "?" explica quando usar pausar, movimento e desviei (dispersão). Nada muda no caderno: só se lê e grava nos mesmos lugares. */
var FVC={id:'',ab:false},FV_AJ=false;
function fvCartaNome(){var n=String(typeof M3_DK!=='undefined'?M3_DK:'Cartas de missão').split(' ')[0].toLowerCase();return n.replace(/s$/,'');}
function fvFol(){try{return m3Fol();}catch(e){return 0;}}
function fvCartaSorteia(){var e=fvEn(),lim=e===1?5:e===2?10:99,hj=[];try{hj=m3().cartas[hoje()]||[];}catch(z){}
 var F=M3_CARTAS.filter(function(x){return x.min<=lim&&x.id!==FVC.id;}),F2=F.filter(function(x){return hj.indexOf(x.id)<0;}),P=F2.length?F2:F;FVC.id=P.length?P[Math.floor(Math.random()*P.length)].id:'';FVC.ab=true;}
function fvCarta(){return FVC.id?M3_CARTAS.filter(function(x){return x.id===FVC.id;})[0]:null;}
function fvFerrHTML(){var fol=fvFol(),cn=fvCartaNome(),C=FVC.ab?fvCarta():null;
 var h='<div class="fv-ferr">'+(fol?'<button type="button" data-fvfol title="Fôlego de foco: um bloco do tamanho que você aguenta antes de a cabeça sair (mediana das suas medidas). Toda semana, tente 1 ou 2 minutos a mais.">fôlego <b>'+fol+'′</b></button>'
  :'<button type="button" data-fvfolmed title="Fôlego de foco: medir quanto tempo você aguenta numa tarefa chata (abre o pergaminho TDAH)">medir fôlego</button>')+
  '<button type="button" data-fvcarta class="'+(C?'on':'')+'" title="'+esc(M3_DK)+': uma missão pequena que cabe na energia de agora">✦ '+esc(cn)+'</button>'+
  '<button type="button" class="fv-aj" data-fvajuda aria-expanded="'+FV_AJ+'" title="quando usar pausa, movimento e desviei">?</button></div>';
 if(C)h+='<div class="fv-carta"><span>'+esc(C.t)+'</span><small>'+C.min+' min</small><button type="button" class="fv-cgo" data-fvcgo title="começar o foco com esta missão">▶</button><button type="button" data-fvcout title="sortear outra">↻</button><button type="button" data-fvcx aria-label="fechar">×</button></div>';
 return h;}
function fvAjudaHTML(){return '<div class="fv-ajuda" role="note"><button type="button" class="fv-ajx" data-fvajuda aria-label="fechar">×</button>'+
 '<p><b>Pausar</b> é para quando algo de fora tira você da mesa (telefone, porta, alguém chamando): o tempo congela e espera. Descanso não é pausa no meio: é a pausa curta entre um bloco e outro.</p>'+
 '<p><b>Movimento</b> vem no fim do bloco, de 2 a 5 minutos: água, alongar, 10 agachamentos, andar até a janela. Mãos inquietas no meio do bloco (bolinha, rabiscar, girar a caneta) não param o tempo.</p>'+
 '<p><b>Desviei</b> é a dispersão: a cabeça saiu? Toque (Alt+D), diga quantos minutos ficou fora e volte. Se acontecer três vezes no mesmo bloco, o bloco está maior que o seu fôlego: encurte.</p></div>';}
/* o "?" também no cartão rodando (na linha do "hoje"), e a dica aparece por cima do cartão */
opFocoHTML=(function(f0){return function(){var h=f0.apply(this,arguments),f=tdD().foco;
 if(f){var q=' <button type="button" class="fv-aj fv-aj-r" data-fvajuda aria-expanded="'+FV_AJ+'" title="quando usar pausar, movimento e desviei">?</button>',i=h.lastIndexOf('</p>');h=i>=0&&h.indexOf('<p class="op-hj">')>=0?h.slice(0,i)+q+h.slice(i):h+q;}
 return FV_AJ?h+fvAjudaHTML():h;};})(opFocoHTML);
/* ao encerrar um foco que veio de uma carta, ela conta como missão do dia no caderno */
tdFocoFim=(function(f0){return function(registrar){var f=tdD().foco,cid=f&&f.carta;var r=f0.apply(this,arguments);
 if(f&&f.cprev){var c=opx().cfg;c.vk=f.cprev[0];c.vt=f.cprev[1];}
 if(cid&&registrar!==false){try{var m=m3();m.cartas[hoje()]=m.cartas[hoje()]||[];if(m.cartas[hoje()].indexOf(cid)<0)m.cartas[hoje()].push(cid);grava();}catch(e){}}return r;};})(tdFocoFim);
function fvRe(){try{var c=document.querySelector('#modo-op .op-foco');if(c)c._h=null;}catch(e){}try{opPinta();}catch(e){}}
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#modo-op [data-fven]');if(b){var k={1:'baixa',2:'media',3:'alta'}[b.getAttribute('data-fven')];try{if(k){mfDia().en=k;}}catch(z){}}},true);
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;var b=t.closest('#modo-op [data-fvfol],#modo-op [data-fvfolmed],#modo-op [data-fvcarta],#modo-op [data-fvcgo],#modo-op [data-fvcout],#modo-op [data-fvcx],#modo-op [data-fvajuda]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();var d=b.dataset;
 if(d.fvajuda!=null){FV_AJ=!FV_AJ;fvRe();return;}
 if(d.fvfolmed!=null){try{cxAbre('mf','foco',{});}catch(z){try{mfAbre('foco');}catch(y){}}return;}
 if(d.fvfol!=null){var fol=fvFol();if(fol)fvComeca(fol,e);return;}
 if(d.fvcarta!=null||d.fvcout!=null){fvCartaSorteia();fvRe();return;}
 if(d.fvcx!=null){FVC.ab=false;fvRe();return;}
 if(d.fvcgo!=null){var C=fvCarta();if(!C)return;var c=opx().cfg,pv=[c.vk,c.vt];c.vk='__p';c.vt=C.t.slice(0,80);FVC.ab=false;fvComeca(Math.max(2,C.min),e);var f=tdD().foco;if(f){f.carta=C.id;f.cprev=pv;tdSalva();}else{c.vk=pv[0];c.vt=pv[1];}return;}},true);
