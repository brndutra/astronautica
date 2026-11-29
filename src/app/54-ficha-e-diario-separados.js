/* ===== Ficha do Personagem e Diário de Bordo: dois diálogos, cada um com uma função =====
   Ficha do Personagem (#fo): quem você é. Abas Ficha, Espelho, Névoa, Visão e Dossiê.
     O Dossiê (identidade, fogo interno, ponto fraco, oráculo) e o Bestiário saem do livro
     e viram a aba Dossiê do folheto. Abre pelo retrato, pelo nome e pelo botão da ficha no caderno.
   Diário de Bordo (#lv-livro): o que aconteceu. Só registros cifrados: hoje, semana, mês,
     andamentos e folha livre. Abre pelo botão do diário no topo.
   Os dois continuam no mesmo cofre (#fc-dlg, a mesma senha), mas um não aponta mais para o outro.
   Nome canônico do diário: "Diário de Bordo"; cada tema só troca o rótulo. */
var DIARIO_NOME='Diário de Bordo';
var DIARIO_ROTULO={grego:'Diário do Semideus',nordico:'Diário do Einherji',egipcio:'Diário do Iniciado'};
var FD_ROT=TV_ON?DIARIO_ROTULO.nordico:EG_ON?DIARIO_ROTULO.egipcio:DIARIO_ROTULO.grego;
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[0])return;var g=PANTEAO[0][1];
 if(g.some(function(r){return r[0]===DIARIO_NOME;}))return;var i=g.findIndex(function(r){return r[0]===FICHA_NOME;});
 g.splice(i<0?1:i+1,0,[DIARIO_NOME,DIARIO_ROTULO.grego,DIARIO_ROTULO.nordico,DIARIO_ROTULO.egipcio,'livro cifrado só de registros · hoje, semana, mês, andamentos e folha livre']);})();

/* ---------- o livro vira só diário: cada página ganha a sua fita ---------- */
var FD_LIVRO={diario:['Hoje','Capítulo I'],'reg-sem':['Semana','Capítulo II'],'reg-mes':['Mês','Capítulo III'],andam:['Andamentos','Capítulo IV'],folha:['Folha livre','Capítulo V']};
var FD_SECS=Object.keys(FD_LIVRO).map(function(k){return FD_LIVRO[k][0];});
LV_FOLHAS.forEach(function(f){var x=FD_LIVRO[f.id];if(x){f.sec=x[0];f.cap=x[1];}});
/* as folhas do dossiê e o bestiário vão para a ficha */
var FD_DOSSIE=[{id:'dos-id',t:'Identidade'},{id:'dos-painel',t:'Fogo interno'},{id:'dos-lim',t:'Ponto fraco'},{id:'dos-diag',t:'Oráculo'},{id:'bestiario',t:'Bestiário'}];
function fdEhDossie(id){id=String(id||'');return id==='bestiario'||(id.indexOf('dos-')===0&&id.indexOf('dos-fi-')!==0&&FI_VERSO_IDS.indexOf(id)<0);}
lvFolhas=(function(f0){return function(){return f0.apply(this,arguments).filter(function(f){return !fdEhDossie(f.id);});};})(lvFolhas);

/* ---------- aba Dossiê no folheto ---------- */
FI_ABAS.push({k:'dossie',t:'Dossiê',n:{acampamento:'Arquivo do chalé 7',valhala:'Arquivo do andar 19',egito:'Arquivo do nomo 21'},d:'identidade, fogo interno, ponto fraco, oráculo e bestiário'});
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[0])return;var g=PANTEAO[0][1],a=FI_ABAS[FI_ABAS.length-1];
 if(!g.some(function(r){return r[0]===a.t;}))g.push([a.t,a.n.acampamento,a.n.valhala,a.n.egito,'aba do folheto da ficha · '+a.d]);})();
var FD_DS='dos-id';
try{if(localStorage.getItem('astro_fi_aba')==='dossie')FI_ABA='dossie';var _ds=localStorage.getItem('astro_fi_dossie');if(_ds&&FD_DOSSIE.some(function(x){return x.id===_ds;}))FD_DS=_ds;}catch(e){}

function fdMonta(){var fo=document.getElementById('fo'),lv=document.getElementById('lv');if(!fo||!lv)return null;
 var ds=fo.querySelector('.fo-dossie');
 if(!ds){ds=document.createElement('div');ds.className='fo-dossie';ds.hidden=true;
  ds.innerHTML='<nav class="fo-dsub" role="tablist" aria-label="Partes do dossiê">'+FD_DOSSIE.map(function(x){return '<button type="button" role="tab" data-fdds="'+x.id+'">'+x.t+'</button>';}).join('')+'</nav><div class="fo-dsfolhas"></div>';
  fo.appendChild(ds);
  ds.addEventListener('click',function(e){var b=e.target.closest('[data-fdds]');if(!b)return;FD_DS=b.getAttribute('data-fdds');try{localStorage.setItem('astro_fi_dossie',FD_DS);}catch(z){}fdPinta(true);});}
 var box=ds.querySelector('.fo-dsfolhas');
 FD_DOSSIE.forEach(function(x){var s=lv.querySelector('.lv-folha[data-folha="'+x.id+'"]');if(s&&s.parentNode!==box)box.appendChild(s);});
 return ds;}
function fdTem(id){if(id==='bestiario')return typeof ANTAG!=='undefined';var c=lvCorpo(id);return !!(c&&c.children.length);}
function fdPinta(topo){var ds=fdMonta();if(!ds)return;
 var ok=FD_DOSSIE.filter(function(x){return fdTem(x.id);});if(!ok.length)return;
 if(!ok.some(function(x){return x.id===FD_DS;}))FD_DS=ok[0].id;
 Array.prototype.forEach.call(ds.querySelectorAll('[data-fdds]'),function(b){var id=b.getAttribute('data-fdds'),on=id===FD_DS,tem=ok.some(function(x){return x.id===id;});
  if(b.hidden!==!tem)b.hidden=!tem;if(b.getAttribute('aria-selected')!==String(on))b.setAttribute('aria-selected',String(on));});
 Array.prototype.forEach.call(ds.querySelectorAll('.fo-dsfolhas>.lv-folha'),function(s){var on=s.getAttribute('data-folha')===FD_DS;if(s.classList.contains('fd-on')!==on)s.classList.toggle('fd-on',on);});
 if(FD_DS==='bestiario'){try{lvBestPinta();}catch(e){}}
 if(topo){var on=ds.querySelector('.fo-dsfolhas>.fd-on');if(on)on.scrollTop=0;ds.scrollTop=0;}}
/* abre a ficha na aba Dossiê, na parte pedida */
function fdDossie(id){if(id)FD_DS=id;try{localStorage.setItem('astro_fi_dossie',FD_DS);}catch(e){}
 LV_MODO='ficha';if(!CF.chave)FD_QUER='ficha';fiAba('dossie');try{lvEstado();}catch(e){}try{fdPinta(true);}catch(e){}return true;}

fiReinoPinta=(function(f0){return function(){if(FI_ABA==='dossie')return;return f0.apply(this,arguments);};})(fiReinoPinta);
fiAbasPinta=(function(f0){return function(){var r=f0.apply(this,arguments);var fo=document.getElementById('fo');if(!fo)return r;
 var ds=fdMonta(),rp=fo.querySelector('.fo-reino'),on=FI_ABA==='dossie';
 if(on&&rp&&!rp.hidden)rp.hidden=true;if(ds&&ds.hidden!==!on){ds.hidden=!on;if(on)fdPinta(true);}
 return r;};})(fiAbasPinta);

/* ---------- qual dos dois o cofre mostra ---------- */
var FD_QUER=null,FD_PROX=null;
function fdAbre(modo){FD_PROX=modo;try{fcAbreDlg();}finally{FD_PROX=null;}}
fcAbreDlg=(function(f0){return function(){var m=FD_PROX;
 if(!m){m='ficha';try{if(CL_IR==='registros')m='diario';}catch(e){}}
 FD_QUER=m;if(CF.chave){LV_MODO=m;if(m==='diario')LV.pg=0;}
 var r=f0.apply(this,arguments);try{lvEstado();}catch(e){}
 if(!CF.chave)setTimeout(function(){var s=document.getElementById('cf-s1');if(s)try{s.focus({preventScroll:true});}catch(e){}},80);
 return r;};})(fcAbreDlg);
lvEstado=(function(e0){return function(){
 if(CF.chave&&FD_QUER){LV_MODO=FD_QUER;if(FD_QUER==='diario')LV.pg=0;FD_QUER=null;}
 var r=e0.apply(this,arguments);try{fdMonta();fdCapa();fdTopo();}catch(e){}return r;};})(lvEstado);
/* quem pedia o diário pela fita antiga cai em "Hoje"; quem pedia o Dossiê ou o Bestiário vai para a ficha */
lvIrSec=(function(f0){return function(sec){
 if(sec==='Dossiê')return fdDossie('dos-id');if(sec==='Bestiário')return fdDossie('bestiario');
 if(sec==='Diário')sec=FD_SECS[0];
 if(FD_SECS.indexOf(sec)>=0){if(CF.chave){if(LV_MODO!=='diario'){LV_MODO='diario';try{lvEstado();}catch(e){}}}else FD_QUER='diario';}
 return f0.call(this,sec);};})(lvIrSec);
lvIrNo=(function(f0){return function(id){if(fdEhDossie(id))return fdDossie(id);
 if(FD_LIVRO[id]&&CF.chave&&LV_MODO!=='diario'){LV_MODO='diario';try{lvEstado();}catch(e){}}
 return f0.apply(this,arguments);};})(lvIrNo);
lvIrEl=(function(f0){return function(elId){var el=document.getElementById(elId),s=el&&el.closest('.lv-folha');
 if(s&&fdEhDossie(s.getAttribute('data-folha'))){fdDossie(s.getAttribute('data-folha'));setTimeout(function(){try{el.scrollIntoView({block:'start',behavior:'smooth'});}catch(e){}},160);return true;}
 return f0.apply(this,arguments);};})(lvIrEl);

/* ---------- capa (cofre trancado): diz qual dos dois vai abrir ---------- */
function fdCapa(){var capa=document.getElementById('lv-capa');if(!capa||capa.hidden)return;
 var di=(FD_QUER||LV_MODO)==='diario',h=capa.querySelector('h2'),s=capa.querySelector('.lv-capa-s'),
  t=di?FD_ROT:(typeof fiVerNome==='function'?fiVerNome(FI_TEMA).t:FO_CFG.t),
  u=di?DIARIO_NOME+' · só registros, cifrados':FICHA_NOME+' · quem você é';
 if(h&&h._fd!==t){h._fd=t;h.innerHTML=esc(t);}if(s&&s._fd!==u){s._fd=u;s.innerHTML=esc(u);}
 capa.setAttribute('data-fdmodo',di?'diario':'ficha');}

/* ---------- topo do livro: o nome do diário no lugar do atalho para a ficha ---------- */
function fdTopo(){var tp=document.querySelector('#lv .lv-topo');if(!tp)return;var n=tp.querySelector('.lv-nome');
 if(!n){n=document.createElement('div');n.className='lv-nome';n.setAttribute('data-notr','');n.setAttribute('translate','no');
  n.innerHTML='<small>'+esc(DIARIO_NOME)+' · cifrado</small><b>'+esc(FD_ROT)+'</b>';tp.insertBefore(n,tp.firstChild);}
 /* o livro pode ter sido montado antes deste arquivo: refaz as fitas e os capítulos do diário */
 var nav=tp.querySelector('.lv-fitas');
 if(nav&&!nav.querySelector('[data-lvsec="'+FD_SECS[0]+'"]')){nav.setAttribute('aria-label','Páginas do diário');
  nav.innerHTML=FD_SECS.map(function(s,i){return '<button type="button" class="lv-fita f'+i+'" data-lvsec="'+esc(s)+'">'+esc(s)+'</button>';}).join('');}
 Object.keys(FD_LIVRO).forEach(function(id){var c=document.querySelector('#lv-spread>.lv-folha[data-folha="'+id+'"] .lv-cap');if(c&&c._fd!==FD_LIVRO[id][1]){c._fd=FD_LIVRO[id][1];c.innerHTML=esc(FD_LIVRO[id][1]);}});}
/* numeração das páginas: conta só as do diário */
lvPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{lvFolhas().forEach(function(f,i){var p=document.querySelector('#lv-spread>.lv-folha[data-folha="'+f.id+'"]>.lv-num');
  var t='— '+(i+1)+' —';if(p&&p._fd!==t){p._fd=t;p.innerHTML=t;}});}catch(e){}return r;};})(lvPinta);

/* ---------- o botão do diário no topo abre o Diário de Bordo ---------- */
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#vx-diario');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();fdAbre('diario');},true);
setTimeout(function(){var b=document.getElementById('vx-diario');if(b){b.title=FD_ROT+' · '+DIARIO_NOME;b.setAttribute('aria-label','Abrir o '+DIARIO_NOME);}},1500);
/* "fechar o diário" fecha o diálogo (antes voltava para a ficha) */
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#lv .lv-fecha');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();var d=document.getElementById('fc-dlg');if(d&&d.open){try{d.close();}catch(z){d.removeAttribute('open');}}},true);
/* ao abrir o diário (já destrancado ou logo depois da senha), a mesma animação da capa que o antigo botão do folheto mostrava */
lvEstado=(function(e0){return function(){var era=FD_QUER==='diario'&&!!CF.chave;var r=e0.apply(this,arguments);if(era)setTimeout(function(){try{evLivro();evCapaAbre();}catch(e){}},30);return r;};})(lvEstado);

/* verso do cartão-postal do banner: "abrir a ficha" abre a ficha (antes passava pelo botão do diário) e ganha "abrir o diário" ao lado */
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cpficha],[data-cpdiario]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();fdAbre(b.hasAttribute('data-cpdiario')?'diario':'ficha');},true);
cpVerso=(function(f0){return function(){var r=f0.apply(this,arguments);try{var fi=document.querySelector('#hero-box .cp-postal .cp-verso [data-cpficha]');
 if(fi&&!fi.parentNode.querySelector('[data-cpdiario]')){var d=document.createElement('button');d.type='button';d.className='cpv-fi cpv-di';d.setAttribute('data-cpdiario','');d.setAttribute('data-notr','');d.innerHTML='abrir o diário';fi.insertAdjacentElement('afterend',d);}}catch(e){}return r;};})(cpVerso);
