/* Integração da Clepsidra: reaproveita as estruturas vivas da aplicação. */
(function(){
var tab='mural',day=null,open=false,root=null;
var tabs=[['rota','Plano de Navegação'],['mural','Mural'],['prog','Programação'],['rast','Rastreio']];
var allowed=function(k){return tabs.some(function(t){return t[0]===k;});};
var originalVai=ctVai, originalAbre=ctTemploAbre;
CT_ABAS=CT_ABAS.filter(function(x){return !allowed(x[0]);});
CT_TP=[];CT_FORA=[];
function dateShift(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
function bounds(d){var a=new Date(d+'T00:00:00'),b=new Date(a);b.setDate(b.getDate()+1);return [+a,+b];}
function minute(t,b){if(t<=b[0])return 0;if(t>=b[1])return 1440;var x=new Date(t);return x.getHours()*60+x.getMinutes()+x.getSeconds()/60;}
function pct(m){return Math.max(0,Math.min(100,m/14.4));}
function blocks(d){var A=arD(),b=bounds(d),L=A.seg.slice();if(A.at)L.push(Object.assign({},A.at,{f:Date.now(),active:true}));return L.map(function(x){return Object.assign({},x,{i:Math.max(b[0],x.i),f:Math.min(b[1],x.f)});}).filter(function(x){return x.f>x.i;}).sort(function(a,b){return a.i-b.i;});}
function bar(i,f,t,c){if(!isFinite(i)||!isFinite(f)||f<=i)return '';return '<span class="ci-bar" style="left:'+pct(i)+'%;width:'+Math.max(.15,pct(f)-pct(i))+'%;background:'+c+'" title="'+esc(clHM(i)+'–'+clHM(f)+' · '+t)+'">'+esc(t)+'</span>';}
function timeline(){var d=hoje(),b=bounds(d),now=minute(Date.now(),b),plan='',ag='',real='';
try{tbkDoDia(d).forEach(function(x){plan+=bar(x.i,x.f,x.t||'Bloco','#d5b97a');});}catch(e){}
try{agDoDia(d).forEach(function(x){var i=x.dia?0:minute(+x.ini,b),f=x.dia?1440:minute(+x.fim,b);ag+=bar(i,f>i?f:Math.min(1440,i+15),x.t||'Agenda','#c0a7d0');});}catch(e){}
blocks(d).forEach(function(x){var a=arArea(x.a);real+=bar(minute(x.i,b),minute(x.f,b),a[1],a[2]);});
(S.log||[]).filter(function(x){return x&&x.dia===d;}).forEach(function(x){var m=String(x.t||'').match(/(\d{1,2}):(\d{2})/);if(m)real+='<i class="ci-dot" style="left:'+pct(+m[1]*60+(+m[2]))+'%" title="'+esc(String(x.d||'').replace(/<[^>]*>/g,''))+'"></i>';});
var next='';try{var p=rtProx();if(p){var n=Math.max(0,rtMin(p.h)-now);next='Próximo: '+p.h+' '+p.n+' · '+arHM(n*60000);}}catch(e){}
return '<header class="ci-head"><b>Clepsidra · Rota da Travessia</b><span>'+clHM(now)+' · '+Math.floor(pct(now))+'% do dia</span><span class="ci-next">'+esc(next)+'</span><button type="button" data-ci-toggle aria-expanded="'+open+'">'+(open?'Recolher':'Abrir Clepsidra')+'</button></header><div class="ci-grid"><div></div><div class="ci-hours">'+[0,3,6,9,12,15,18,21,24].map(function(h){return '<span>'+String(h).padStart(2,'0')+'h</span>';}).join('')+'</div><label>Plano</label><div class="ci-track">'+plan+'</div><label>Agenda</label><div class="ci-track">'+ag+'</div><label>Diário</label><div class="ci-track">'+real+'</div><div class="ci-mer"><i style="left:'+pct(now)+'%"></i></div></div>';}
function daily(){var A=arD(),d=hoje();A.d[d]=A.d[d]||{};var D=A.d[d];D.prioridades=Array.isArray(D.prioridades)?D.prioridades:[];while(D.prioridades.length<3)D.prioridades.push({t:'',min:60});return D;}
function missionForm(){var D=daily();return '<h2>Definição do dia</h2><label>Missão do Dia<input name="mission" value="'+esc(D.m||'')+'" maxlength="140"></label><div class="ci-priorities">'+D.prioridades.slice(0,3).map(function(p,i){return '<label>Prioridade '+(i+1)+'<input name="p'+i+'" value="'+esc(p.t||'')+'" maxlength="140"><span>Duração (min) <input name="m'+i+'" type="number" min="15" max="240" step="15" value="'+(+p.min||60)+'"></span></label>';}).join('')+'</div><div class="ci-buttons"><button type="submit">Guardar definições</button><button type="submit" value="plan">Gerar blocos disponíveis</button><output></output></div>';}
function plan(D){var d=hoje();if(tbkTr(d))return 'Dia bloqueado; nenhuma alteração.';var B=tbkD(),L=B[d]||(B[d]=[]),occupied=L.map(function(x){return [x.i,x.f];}),b=bounds(d);
try{agDoDia(d).forEach(function(x){if(!x.dia)occupied.push([minute(+x.ini,b),minute(+x.fim,b)]);});}catch(e){}
var start=Math.max(360,Math.ceil(minute(Date.now(),b)/15)*15),count=0,missing=[];
D.prioridades.forEach(function(p,i){if(!p.t)return;if(L.some(function(x){return x.ciPriority===i+1;})){missing.push('P'+(i+1)+' já tem bloco');return;}
var dur=Math.max(15,Math.min(240,+p.min||60)),t=start;while(t+dur<=1440&&occupied.some(function(x){return t<x[1]&&t+dur>x[0];}))t+=15;
if(t+dur>1440){missing.push('P'+(i+1)+' sem horário');return;}L.push({id:tbkId(),i:t,f:t+dur,t:p.t,ciPriority:i+1,tema:clTemaAtual()});occupied.push([t,t+dur]);count++;});
if(count)tbkSalva([d]);return count+' bloco(s) criado(s). '+missing.join(' · ');}
function renderMission(){var box=document.getElementById('ci-mission');if(!box)return;if(!box._init){box.innerHTML=missionForm();box._init=true;box.addEventListener('submit',function(e){e.preventDefault();var D=daily(),F=new FormData(box);D.m=String(F.get('mission')||'').trim();D.prioridades=[0,1,2].map(function(i){return {t:String(F.get('p'+i)||'').trim(),min:Math.max(15,Math.min(240,+F.get('m'+i)||60))};});grava();var out=box.querySelector('output');out.textContent=e.submitter&&e.submitter.value==='plan'?plan(D):'Definições guardadas.';refresh();});}}
function view(k){if(!allowed(k))k='mural';tab=k;open=true;try{ctFecha();}catch(e){}document.body.classList.add('ci-open');document.body.dataset.ciTab=k;
try{bnTelaSet(k==='prog'?'prog':'visao');}catch(e){}
try{if(k==='prog')tbkPinta();if(k==='rast')pinta();}catch(e){}refresh();}
function close(){open=false;document.body.classList.remove('ci-open');delete document.body.dataset.ciTab;try{bnTelaSet('visao');}catch(e){}refresh();}
ctVai=function(k){if(allowed(k)){view(k);return;}if(open)close();return originalVai.apply(this,arguments);};
ctTemploAbre=function(k){if(allowed(k))return view(k);return originalVai('manual');};
var oldHash=ctHash;window.addEventListener('hashchange',function(){var m=location.hash.match(/^#central=(mural|prog|rast)$/);if(m)view(m[1]);});
var oldBN=bnTelaBotoes;bnTelaBotoes=function(){var r=oldBN.apply(this,arguments);document.querySelectorAll('#hero-box .bn-telas,#hero-box #tpl-a').forEach(function(n){n.hidden=true;});return r;};
function areaHTML(){var A=arD(),d=hoje(),D=A.d[d]||{},a=A.at;return '<div class="ci-area-buttons"><button type="button" data-ci-arrive>'+esc(D.ch?'Chegada '+D.ch:'Cheguei ao Gabinete')+'</button>'+AREAS_V.map(function(x){return '<button type="button" data-ci-area="'+x[0]+'" aria-pressed="'+!!(a&&a.a===x[0])+'" style="--area:'+x[2]+'">'+esc(x[1])+(a&&a.a===x[0]?' · '+arRel(Date.now()-a.i):'')+'</button>';}).join('')+'</div>';}
function history(d){var b=bounds(d),t=arSoma(b[0],b[1]);return '<div class="ci-date"><button type="button" data-ci-day="-1">‹</button><input type="date" data-ci-date max="'+hoje()+'" value="'+d+'"><button type="button" data-ci-day="1" '+(d>=hoje()?'disabled':'')+'>›</button></div><div class="ci-totals">'+AREAS_V.map(function(a){return '<span style="border-color:'+a[2]+'">'+esc(a[1])+' <b>'+arHM(t[a[0]]||0)+'</b></span>';}).join('')+'</div><div class="ci-history">'+blocks(d).map(function(x){return '<div>'+clHM(minute(x.i,b))+'–'+clHM(minute(x.f,b))+' · '+esc(arArea(x.a)[1])+' · '+arHM(x.f-x.i)+' '+clTemaBadge(x.tema||'legado')+'</div>';}).join('')+'</div>';}
arPara=function(){var A=arD();if(!A.at)return;var f=Date.now();if(f>A.at.i)A.seg.push({a:A.at.a,i:A.at.i,f:f,tema:A.at.tema||'legado'});A.at=null;};
arLiga=function(k){var A=arD(),same=A.at&&A.at.a===k;arPara();if(!same)A.at={a:k,i:Date.now(),tema:clTemaAtual()};grava();refresh();};
function mountAreas(){var host=document.getElementById('cf-registros-dia');if(!host||host.hidden)return;var w=document.getElementById('ci-areas');if(!w){w=document.createElement('section');w.id='ci-areas';w.innerHTML='<h4>Áreas · tempo dedicado</h4><div class="ci-area"></div><div class="ci-hist"></div>';host.prepend(w);}
var c=w.querySelector('.ci-area'),h=areaHTML();if(c._h!==h){c.innerHTML=h;c._h=h;}var l=w.querySelector('.ci-hist');if(!l.contains(document.activeElement)){h=history(day||hoje());if(l._h!==h){l.innerHTML=h;l._h=h;}}}
function refresh(){try{var old=document.querySelector('#modo-op .op-areas');if(old)old.remove();var rod=document.getElementById('rod-apps'),m=document.getElementById('argo-mar');if(rod){if(!m){m=document.createElement('div');m.id='argo-mar';rod.appendChild(m);}m.classList.add('ci-strip');m.setAttribute('role','region');m.setAttribute('aria-label','Clepsidra');var h=timeline();if(m._h!==h){m.innerHTML=h;m._h=h;}}
var wr=document.querySelector('.wrap');if(wr){
var detail=document.getElementById('ci-detail');
if(!detail){
 detail=document.createElement('div');
 detail.id='ci-detail';
 wr.prepend(detail);
}
if(open&&tab==='rota'&&!detail.contains(document.activeElement)){
 var panel=clTimelineHTML();
 if(detail._h!==panel){detail.innerHTML=panel;detail._h=panel;}
}
if(!root){root=document.createElement('nav');root.id='ci-tabs';root.setAttribute('role','tablist');document.body.appendChild(root);}var nav=tabs.map(function(t){return '<button type="button" role="tab" data-ci-tab="'+t[0]+'" aria-selected="'+(tab===t[0])+'">'+t[1]+'</button>';}).join('');if(root._h!==nav){root.innerHTML=nav;root._h=nav;}var hb=document.getElementById('hero-box');if(hb&&!document.getElementById('ci-mission')){var f=document.createElement('form');f.id='ci-mission';hb.prepend(f);}renderMission();}mountAreas();}catch(e){console.warn('Clepsidra:',e);}}
arPinta=refresh;argoMarPinta=refresh;argoMarGR=timeline;
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ci-toggle],[data-ci-tab],[data-ci-area],[data-ci-day],[data-ci-arrive]');if(!b)return;e.preventDefault();if(b.hasAttribute('data-ci-toggle')){if(open)close();else view('rota');}else if(b.dataset.ciTab)view(b.dataset.ciTab);else if(b.dataset.ciArea)arLiga(b.dataset.ciArea);else if(b.hasAttribute('data-ci-arrive')){var A=arD(),D=A.d[hoje()]||(A.d[hoje()]={});if(!D.ch){D.ch=arAgoraHM();try{cxDiario('Cheguei no gabinete às '+D.ch+'.');}catch(z){}}if(!A.at||A.at.a!=='gab'){arPara();A.at={a:'gab',i:Date.now(),tema:clTemaAtual()};}grava();refresh();}else{day=dateShift(day||hoje(),+b.dataset.ciDay);refresh();}},true);
document.addEventListener('change',function(e){if(e.target.matches('[data-ci-date]')){day=e.target.value||hoje();e.target.blur();refresh();}});
document.addEventListener('keydown',function(e){if(open&&e.key==='Escape'&&!document.querySelector('dialog[open]'))close();});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});setInterval(refresh,1000);
})();
