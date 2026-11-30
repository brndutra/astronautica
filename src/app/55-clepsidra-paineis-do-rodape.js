/* Integração da Clepsidra: reaproveita as estruturas vivas da aplicação. */
/* Um relógio só para as abas do expandido: 56 e 57 registram aqui o que precisam repintar, e só rodam com o painel aberto. */
var CI_TICK=[];
(function(){
var tab='plano',day=null,open=false,root=null,origin=null;
/* o Plano de Navegação virou o Rastreio: Clepsidra de 24h + grade mensal e hábitos semanais (68 + css 64); a aba Rastreio antiga cai aqui */
var tabs=[['plano','Rastreio'],['prog','Programação']];

var allowed=function(k){return tabs.some(function(t){return t[0]===k;});};
var originalVai=ctVai, originalAbre=ctTemploAbre;
function dateShift(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
function bounds(d){var a=new Date(d+'T00:00:00'),b=new Date(a);b.setDate(b.getDate()+1);return [+a,+b];}
function minute(t,b){if(t<=b[0])return 0;if(t>=b[1])return 1440;var x=new Date(t);return x.getHours()*60+x.getMinutes()+x.getSeconds()/60;}
function blocks(d){var A=arD(),b=bounds(d),L=A.seg.slice();if(A.at)L.push(Object.assign({},A.at,{f:Date.now(),active:true}));return L.map(function(x){return Object.assign({},x,{i:Math.max(b[0],x.i),f:Math.min(b[1],x.f)});}).filter(function(x){return x.f>x.i;}).sort(function(a,b){return a.i-b.i;});}
function daily(){var A=arD(),d=hoje();A.d[d]=A.d[d]||{};var D=A.d[d];D.prioridades=Array.isArray(D.prioridades)?D.prioridades:[];while(D.prioridades.length<3)D.prioridades.push({t:'',min:60});return D;}

function renderMission(){var box=document.getElementById('ci-mission'),panel=document.getElementById('ci-mission-panel');if(!box||!panel)return;var D=daily(),top=Array.isArray(D.top)?D.top:[],P=D.prioridades.slice(0,3);
 var n=P.filter(function(p){return p&&p.t&&p.t.trim();}).length,feitas=P.filter(function(p,i){return p&&p.t&&top[i]&&top[i].ok;}).length;
 var summary=panel.querySelector('[data-ci-mission-summary]');if(summary)summary.textContent=n?feitas+'/'+n+' feitas':'';
 var h='<ol class="ci-m-prio">'+P.map(function(p,i){var t=p&&p.t&&p.t.trim();if(!t)return '<li class="vazio"><i>'+(i+1)+'</i><button type="button" class="ci-m-def" data-ci-programacao>definir prioridade</button></li>';var ok=!!(top[i]&&top[i].ok),m=+p.min||60;
   return '<li class="'+(ok?'ok':'')+'"><button type="button" class="ci-m-ck" data-ci-prio="'+i+'" aria-pressed="'+ok+'" aria-label="'+(ok?'Desmarcar ':'Concluir ')+esc(t)+'">'+(ok?'✓':(i+1))+'</button><span title="'+esc(t)+'">'+esc(t)+'</span><small>'+(m>=60?Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):''):m+'min')+'</small></li>';}).join('')+'</ol>';
 box.hidden=false;updateHTML(box,h);}
function view(k){if(!allowed(k))k='plano';tab=k;open=true;try{ctFecha();}catch(e){}document.body.classList.add('ci-open');document.body.dataset.ciTab=k;try{pzHero();}catch(e){}
try{bnTelaSet(k==='prog'?'prog':'visao');}catch(e){}
try{if(k==='prog')tbkPinta();if(k==='rast'||k==='plano')pinta();}catch(e){}refresh();}
function close(){open=false;document.body.classList.remove('ci-open');delete document.body.dataset.ciTab;try{pzHero();}catch(e){}try{bnTelaSet('visao');}catch(e){}refresh();}
ctVai=function(k){if(k==='mural'||k==='rast')k='plano';if(allowed(k)){view(k);return;}if(open)close();return originalVai.apply(this,arguments);};
ctTemploAbre=function(k){if(k==='mural'||k==='rast')k='plano';if(allowed(k))return view(k);return originalAbre.apply(this,arguments);};
function areaHTML(){var A=arD(),d=hoje(),D=A.d[d]||{},a=A.at;return '<div class="ci-area-buttons"><button type="button" data-ci-arrive>'+esc(D.ch?'Chegada '+D.ch:'Cheguei ao Gabinete')+'</button>'+AREAS_V.map(function(x){return '<button type="button" data-ci-area="'+x[0]+'" aria-pressed="'+!!(a&&a.a===x[0])+'" style="--area:'+x[2]+'">'+esc(x[1])+(a&&a.a===x[0]?' · '+arRel(Date.now()-a.i):'')+'</button>';}).join('')+'</div>';}
function history(d){var b=bounds(d),t=arSoma(b[0],b[1]);return '<div class="ci-date"><button type="button" data-ci-day="-1">‹</button><input type="date" data-ci-date max="'+hoje()+'" value="'+d+'"><button type="button" data-ci-day="1" '+(d>=hoje()?'disabled':'')+'>›</button></div><div class="ci-totals">'+AREAS_V.map(function(a){return '<span style="border-color:'+a[2]+'">'+esc(a[1])+' <b>'+arHM(t[a[0]]||0)+'</b></span>';}).join('')+'</div><div class="ci-history">'+blocks(d).map(function(x){return '<div>'+clHM(minute(x.i,b))+'–'+clHM(minute(x.f,b))+' · '+esc(arArea(x.a)[1])+' · '+arHM(x.f-x.i)+' '+clTemaBadge(x.tema||'legado')+'</div>';}).join('')+'</div>';}
arPara=function(){var A=arD();if(!A.at)return;var f=Date.now();if(f>A.at.i)A.seg.push({a:A.at.a,i:A.at.i,f:f,tema:A.at.tema||'legado'});A.at=null;};
arLiga=function(k){var A=arD(),same=A.at&&A.at.a===k;arPara();if(!same)A.at={a:k,i:Date.now(),tema:clTemaAtual()};grava();refresh();};
function mountAreas(){var host=document.getElementById('cf-registros-dia');if(!host||host.hidden)return;var w=document.getElementById('ci-areas');if(!w){w=document.createElement('section');w.id='ci-areas';w.innerHTML='<h4>Áreas · tempo dedicado</h4><div class="ci-area"></div><div class="ci-hist"></div>';host.prepend(w);}
var c=w.querySelector('.ci-area'),h=areaHTML();if(c._h!==h){c.innerHTML=h;c._h=h;}var l=w.querySelector('.ci-hist');if(!l.contains(document.activeElement)){h=history(day||hoje());if(l._h!==h){l.innerHTML=h;l._h=h;}}}
function updateHTML(node,html){
 if(node._h===html)return;
 var focused=node.contains(document.activeElement)?document.activeElement:null;
 if(focused&&focused.matches('input,textarea,select'))return;
 var keys=focused&&focused.matches('button')?Object.keys(focused.dataset):[];
 node.innerHTML=html;node._h=html;
 if(keys.length){
  var replacement=Array.from(node.querySelectorAll('button')).find(function(button){
   return keys.every(function(key){return button.dataset[key]===focused.dataset[key];});
  });
  if(replacement)replacement.focus({preventScroll:true});
 }
}
function renderPlan(panel){
 var R=rtD(),enabled=R.toques.filter(function(t){return t.on;}).sort(function(x,y){return rtMin(x.h)-rtMin(y.h);});
 var next=rtProx();
 updateHTML(panel.querySelector('.ci-toques'),enabled.map(function(t){
  var current=next&&next.h===t.h&&next.n===t.n;
  return '<span'+(current?' class="ci-next" aria-current="time"':'')+'><time>'+esc(t.h)+'</time><b>'+esc(t.n)+'</b></span>';
 }).join('')||'<span>Nenhum toque ligado</span>');
 panel.querySelector('.ci-proximo').textContent=next?'Próximo · '+next.h+' · '+next.n:'Nenhum próximo toque';
 updateHTML(panel.querySelector('#ci-hoje'),hojeHTML());
 var editor=panel.querySelector('.ci-editor-toques');
 if(!editor.hidden)updateHTML(editor,R.toques.map(function(t,i){
  return '<label><input type="time" data-ci-hora="'+i+'" value="'+esc(t.h)+'" aria-label="Horário de '+esc(t.n)+'"><span>'+esc(t.n)+'</span></label>';
 }).join(''));
 var count=pzReg().filter(function(r){return r.d===hoje();}).length;
 panel.querySelector('[data-ci-registros]').textContent=count?'Registros ('+count+')':'Registros';
 updateHTML(panel.querySelector('.ci-linha-detalhe'),ciVertHTML());
}
function refresh(){try{
var rod=document.getElementById('rod-apps');
var wr=document.querySelector('.wrap');if(wr&&rod){
 if(!root){
  root=document.createElement('nav');root.id='ci-tabs';root.setAttribute('aria-label','Painéis da Clepsidra');
  root.innerHTML='<div class="ci-pane-tabs" role="tablist"></div>';
  rod.prepend(root);
 }
 if(open&&!origin){
  origin=document.createComment('posição dos painéis da Clepsidra');
  wr.before(origin);
  var casco=rod.querySelector(':scope > .rod-top');
  if(casco)casco.after(root);
  root.after(wr);
 }else if(!open&&origin){
  origin.replaceWith(wr);
  origin=null;
 }
 var nav=tabs.map(function(t){return '<button type="button" role="tab" data-ci-tab="'+t[0]+'" aria-selected="'+(tab===t[0])+'">'+t[1]+'</button>';}).join('');
 if(root._h!==nav){root.querySelector('.ci-pane-tabs').innerHTML=nav;root._h=nav;}
var planPanel=document.getElementById('lm-clep');
if(!planPanel){
 planPanel=document.createElement('section');
 planPanel.id='lm-clep';
 planPanel.innerHTML='<section class="ci-linha-detalhe"></section>'+
  '<section id="ci-rotina" aria-label="Marcos e toques do dia"><div class="ci-toques"></div><div class="ci-toque-bar"><span class="ci-proximo"></span><button type="button" data-ci-toques aria-expanded="false">Ajustar marcos</button></div><div class="ci-editor-toques" hidden></div><div id="ci-hoje" class="hj-grade"></div></section>'+
  '<aside id="ci-mission-panel" class="ci-mission-panel"><header class="ci-mission-toggle"><b>Prioridades do dia</b><em data-ci-mission-summary></em><button type="button" class="ci-m-edit" data-ci-programacao aria-label="Editar missão e prioridades" title="Editar missão e prioridades">✎</button></header><div id="ci-mission"></div></aside>'+
  '<section id="ci-habitos-dia" class="ci-habitos-dia" aria-label="Checklist de hábitos diários e semanais"></section>'+
  '<div id="ci-periodos"><div class="ci-registro-bar"><button type="button" data-brg="sem">Semana</button><button type="button" data-brg="mes">Mês</button><form data-ci-registro><input name="t" maxlength="400" required placeholder="O que aconteceu agora?" aria-label="Anotação rápida"><button type="submit">Registrar</button></form><button type="button" data-ci-registros>Registros</button><span class="ci-status" role="status"></span></div></div>';
 wr.prepend(planPanel);
}
if(open&&tab==='plano'){renderPlan(planPanel);renderMission();}
}mountAreas();if(open)CI_TICK.forEach(function(f){try{f();}catch(z){}});}catch(e){console.warn('Clepsidra:',e);}}
window.lmPainelAtivo=function(){return open;};
window.lmAlternaPainel=function(){if(open)close();else view(tab);argoMarPinta();};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ci-tab],[data-ci-area],[data-ci-day],[data-ci-arrive]');if(!b||b===document.body)return;e.preventDefault();if(b.dataset.ciTab)view(b.dataset.ciTab);else if(b.dataset.ciArea)arLiga(b.dataset.ciArea);else if(b.hasAttribute('data-ci-arrive')){var A=arD(),D=A.d[hoje()]||(A.d[hoje()]={});if(!D.ch){D.ch=arAgoraHM();try{cxDiario('Cheguei no gabinete às '+D.ch+'.');}catch(z){}}if(!A.at||A.at.a!=='gab'){arPara();A.at={a:'gab',i:Date.now(),tema:clTemaAtual()};}grava();refresh();}else{day=dateShift(day||hoje(),+b.dataset.ciDay);refresh();}},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ci-prio]');if(!b)return;e.preventDefault();var D=daily(),i=+b.getAttribute('data-ci-prio');D.top=Array.isArray(D.top)?D.top:[];while(D.top.length<3)D.top.push({t:'',ok:false});D.top[i]=D.top[i]||{t:'',ok:false};D.top[i].t=(D.prioridades[i]||{}).t||'';D.top[i].ok=!D.top[i].ok;grava();renderMission();});
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-ci-toques],[data-ci-registros]');if(!b)return;
 if(b.hasAttribute('data-ci-registros')){close();argoMarPinta();opPithos(true);paAba('reg',true);return;}
 var editor=document.querySelector('.ci-editor-toques');
 editor.hidden=!editor.hidden;b.setAttribute('aria-expanded',String(!editor.hidden));refresh();
});
document.addEventListener('change',function(e){
 var i=e.target.dataset.ciHora;if(i==null||!e.target.value)return;
 var toque=rtD().toques[+i];if(toque){toque.h=e.target.value;hojeRepinta();refresh();argoMarPinta();}
});
document.addEventListener('submit',function(e){
 var f=e.target;if(!f.matches('[data-ci-registro]'))return;
 e.preventDefault();if(!f.elements.t.value.trim())return;
 pzAnota(f);f.closest('#ci-periodos').querySelector('.ci-status').textContent='Registro salvo no Painelzinho do Dia.';
 refresh();
});
document.addEventListener('change',function(e){if(e.target.matches('[data-ci-date]')){day=e.target.value||hoje();e.target.blur();refresh();}});
document.addEventListener('keydown',function(e){if(open&&e.key==='Escape'&&!document.querySelector('dialog[open]'))window.lmAlternaPainel();});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});setInterval(refresh,1000);
})();
