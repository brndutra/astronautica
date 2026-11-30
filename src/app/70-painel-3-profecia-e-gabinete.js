/* ======================= Painel 3 dedicado: abas Profecia e Gabinete (2026-11-30) =======================
   Combinado na prévia do Convés (o terceiro painel com duas abas) e ainda não levado ao app.
   · Profecia: o Campo de arquearia de antes (concurso, ciclo, revisões, registros, leitura) e as etapas da
     Grande Profecia (S.quests.prof), que dá para marcar e acrescentar ali mesmo.
   · Gabinete: meta de hoje do conselho, designações (as linhas abrem os processos, parte 64), chegada ao
     gabinete, leitura do Ex Officio e o calendário da Turma (parte 47) com os próximos prazos.
   A aba fica guardada em astro_p3. */
var P3={aba:'pf'};
(function(){try{var a=localStorage.getItem('astro_p3');if(a==='gab'||a==='pf')P3.aba=a;}catch(e){}})();
var P3_ABAS=[['pf','Profecia'],['gab','Gabinete']];
function p3GabNome(){return TV_ON?'Thing de Forseti':EG_ON?'Salão de Maat':'Arena de Têmis';}
function p3DM(d){return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');}
function p3Em(d){var a=new Date(hoje()+'T12:00:00'),b=new Date(d);b.setHours(12,0,0,0);var n=Math.round((b-a)/864e5);return n===0?'hoje':n===1?'amanhã':'em '+n+' dias';}

/* ---------- Profecia ---------- */
function p3ProfHTML(){var Q={prof:[]};try{Q=mmD();}catch(e){}
 var L=(Q.prof||[]).filter(function(p){return !p.ok;});
 if(!L.length)return '<div class="op-grp p3-pf"><span class="op-k">grande profecia</span><p class="op-vz">nenhuma profecia lançada · lance no Mural de Missões</p></div>';
 return L.map(function(p){var P=p.passos||[],f=P.filter(function(s){return s.ok;}).length,dd=null;try{dd=p.prazo?mmDias(p.prazo):null;}catch(e){}
  return '<div class="op-grp p3-pf"><span class="op-k">grande profecia · etapas '+f+'/'+P.length+'</span><b class="p3-pf-t">'+esc(p.t)+'</b>'+
   '<small class="p3-pf-pz">'+(dd==null?'sem prazo':dd>0?'faltam '+dd+' dias':dd===0?'é hoje':'prazo passou')+' · +10 XP por etapa</small>'+
   '<span class="op-bar"><i style="width:'+(P.length?Math.round(f/P.length*100):0)+'%"></i></span>'+
   '<ul class="p3-et">'+(P.map(function(s,i){return '<li class="'+(s.ok?'ok':'')+'"><button type="button" class="op-ck" data-p3pp="'+esc(p.id)+':'+i+'" aria-pressed="'+!!s.ok+'" aria-label="'+(s.ok?'desmarcar ':'concluir ')+esc(s.t)+'">'+(s.ok?'✓':'')+'</button><span>'+esc(s.t)+'</span></li>';}).join('')||'<li class="op-vz">sem etapas ainda</li>')+'</ul>'+
   '<input class="p3-in" data-p3pa="'+esc(p.id)+'" placeholder="+ etapa" maxlength="80" aria-label="nova etapa de '+esc(p.t)+'"></div>';}).join('');}

/* ---------- Gabinete ---------- */
function p3Meta(){var R=[],meta=0,fh=0;try{R=gabResumo();R.forEach(function(r){meta+=r.meta;fh+=Math.min(r.fh,r.meta);});}catch(e){}return {meta:meta,fh:fh};}
function p3CalHTML(){var de=new Date();de.setHours(0,0,0,0);var ate=new Date(de),E=[];ate.setDate(ate.getDate()+30);
 try{E=trgEventos(de,ate).filter(function(e){return !/^Vigília|^Inteligência/.test(e.t);});}catch(e){}
 try{(GAB.agenda||[]).forEach(function(a){var d=new Date(a.d+'T12:00:00');if(d>=de&&d<=ate)E.push({t:a.t+(a.h?' · '+a.h:''),ini:d});});}catch(e){}
 E.sort(function(a,b){return a.ini-b.ini;});
 var li=E.slice(0,7).map(function(e){var hj=p3Em(e.ini)==='hoje';return '<li class="'+(hj?'p3-hj':'')+'"><b>'+p3DM(e.ini)+'</b><span title="'+esc(e.t)+'">'+esc(e.t)+'</span><em>'+p3Em(e.ini)+'</em></li>';}).join('');
 return '<div class="op-grp p3-cal"><span class="op-k">calendário da turma · próximos 30 dias</span><ol class="p3-marcos">'+(li||'<li class="op-vz">nada marcado</li>')+'</ol>'+
  '<div class="p3-fixos"><span>seg e qui 11h · Vigília</span><span>ter 14h · Inteligência</span><span>dia 5 · EGP</span></div></div>';}
function p3GabHTML(){var A={d:{}},hj=hoje(),ch='';try{A=arD();ch=(A.d[hj]||{}).ch||'';}catch(e){}
 var M=p3Meta(),mi=((A.d&&A.d[hj])||{}).m||'',lido=GAB.em?odHM(GAB.em):'';
 var h='<div class="p3-gst"><span>'+(ch?'no gabinete desde <b>'+esc(ch)+'</b>':'ainda não marcou "cheguei"')+'</span>'+
  '<span class="p3-ex">'+(GAB.carregando?'lendo o Ex Officio…':lido?'Ex Officio lido às '+lido:'Ex Officio ainda não lido')+
  ' <button type="button" class="p3-mini" data-p3gb>atualizar</button> <a class="p3-mini" href="https://gabinete-cmt.com/office" target="_blank" rel="noopener">abrir ↗</a></span></div>';
 if(mi)h+='<p class="p3-mis"><span class="op-k">missão do dia</span> '+esc(mi)+'</p>';
 h+='<div class="op-grp p3-meta"><span class="op-k">meta de hoje · conselho</span><b class="p3-mt">'+(M.meta?M.fh+'/'+M.meta:'—')+'</b>'+(M.meta?'<span class="op-bar"><i style="width:'+Math.round(M.fh/M.meta*100)+'%"></i></span>':'')+'</div>';
 var g='';try{g=satOpGrupo();}catch(e){}
 h+=g||'<div class="op-grp"><span class="op-k">conselho</span><p class="op-vz">nada com o seu nome · atualize o Ex Officio</p></div>';
 return h+p3CalHTML();}

/* ---------- o cartão ---------- */
opEstudoHTML=(function(f0){return function(){var h=f0.apply(this,arguments),m=h.match(/^\s*<header class="op-cab"[\s\S]*?<\/header>/),cab=m?m[0]:'',corpo=m?h.slice(m[0].length):h;
 var tabs='<div class="p3-abas" role="tablist">'+P3_ABAS.map(function(a){return '<button type="button" role="tab" data-p3aba="'+a[0]+'" aria-selected="'+(P3.aba===a[0])+'"'+(P3.aba===a[0]?' class="on"':'')+'>'+a[1]+'</button>';}).join('')+'</div>';
 if(P3.aba==='gab'){var M=p3Meta();cab=opCab('balanca',p3GabNome(),'gabinete · conselho · calendário','<span class="op-cont" title="meta do conselho hoje">'+(M.meta?M.fh+'/'+M.meta:'—')+'</span>');corpo=p3GabHTML();}
 else corpo=p3ProfHTML()+corpo;
 return cab+tabs+'<div class="p3-corpo p3-a-'+P3.aba+'">'+corpo+'</div>';};})(opEstudoHTML);
/* ao trocar o cabeçalho, ele nasce fora do frontão/vela até o próximo quadro: encaixa já */
function p3Encaixa(){var c=document.querySelector('#modo-op .op-estudo');if(!c)return;c.classList.add('p3');
 try{var cab=c.querySelector(':scope>.op-cab');if(cab&&(c.classList.contains('fb-ok')||c.classList.contains('tv-ok'))&&!cab.style.transform)fbTudo();}catch(e){}}
opPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{p3Encaixa();}catch(e){}return r;};})(opPinta);
function p3Repinta(){var c=document.querySelector('#modo-op .op-estudo'),a=document.activeElement;if(c){c._h=null;if(a&&c.contains(a)&&a.tagName==='INPUT')a.blur();}opPinta();}

document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#modo-op .op-estudo [data-p3aba],#modo-op .op-estudo [data-p3pp],#modo-op .op-estudo [data-p3gb]');if(!t)return;var d=t.dataset;
 if(d.p3aba){P3.aba=d.p3aba;try{localStorage.setItem('astro_p3',P3.aba);}catch(z){}p3Repinta();return;}
 if(d.p3pp){var k=d.p3pp.split(':'),Q=mmD(),p=Q.prof.filter(function(x){return x.id===k[0];})[0],s=p&&p.passos[+k[1]];if(!s)return;s.ok=!s.ok;grava();if(s.ok)try{op2XP(10,e);}catch(z){}try{mmPinta();}catch(z){}p3Repinta();return;}
 if(d.p3gb!=null){try{gabBusca(true);}catch(z){}p3Repinta();setTimeout(p3Repinta,2500);return;}});
document.addEventListener('keydown',function(e){var t=e.target;if(e.key!=='Enter'||!t.matches||!t.matches('#modo-op .op-estudo [data-p3pa]'))return;e.preventDefault();
 var v=(t.value||'').trim();if(!v)return;var Q=mmD(),p=Q.prof.filter(function(x){return x.id===t.dataset.p3pa;})[0];if(!p)return;p.passos=p.passos||[];p.passos.push({t:v.slice(0,80),ok:false});grava();try{mmPinta();}catch(z){}t.value='';p3Repinta();});
