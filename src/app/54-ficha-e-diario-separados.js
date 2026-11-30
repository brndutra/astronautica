/* ===== Ficha do Personagem e Diário de Bordo: dois diálogos, cada um com uma função =====
   Ficha do Personagem (#fo): registro, atributos, dons, destino e identidade ampliada.
     O antigo Dossiê deixa de existir como aba: seus conteúdos são distribuídos por assunto
     nas páginas da Ficha. O Bestiário integra a página de missão e campo.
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
/* O Dossiê foi absorvido pela Ficha. Estes destinos preservam atalhos antigos do sumário. */
var FD_LEGADO={
 'dos-id':{page:'registro',face:'frente',target:'fi-dossie-identidade'},
 'dos-ficha':{page:'dons',face:'frente',target:'h-sec'},
 'dos-painel':{page:'atrib',face:'frente',target:'h-painel'},
 'dos-lim':{page:'destino',face:'frente',target:'h-lim'},
 'dos-diag':{page:'dons',face:'frente',target:'h-diag'},
 'bestiario':{page:'destino',face:'frente',target:'fi-bestiario'}
};
var FD_DESTINO_PENDENTE=null;
function fdEhDossie(id){return !!FD_LEGADO[String(id||'')];}
function fdDossieRola(req){
 if(!req)return;
 var cfg=FD_LEGADO[req.id]||FD_LEGADO['dos-id'];
 var el=req.elId?document.getElementById(req.elId):null;
 if(!el&&cfg.target)el=document.getElementById(cfg.target);
 if(!el)el=document.querySelector('#fo .lv-folha[data-folha="'+cfg.page+'"]');
 if(!el)return;
 var folha=el.closest('.lv-folha');
 var detalhe=el.closest('details');if(detalhe)detalhe.open=true;
 if(folha&&folha.closest('#fo')){
  try{fiAba('ficha');fiFace(req.face||cfg.face||'frente');}catch(e){}
  var panel=folha.closest('.fo-p');
  if(panel){
   var delta=el.getBoundingClientRect().top-panel.getBoundingClientRect().top;
   panel.scrollTo({top:Math.max(0,panel.scrollTop+delta-12),behavior:'smooth'});
  }else if(el.scrollIntoView)el.scrollIntoView({block:'start',behavior:'smooth'});
 }else if(el.scrollIntoView)el.scrollIntoView({block:'start',behavior:'smooth'});
}
/* Links antigos do Dossiê continuam funcionando, mas agora levam à seção correspondente da Ficha. */
function fdDossie(id,elId){
 id=String(id||'dos-id');if(!FD_LEGADO[id])id='dos-id';
 FD_DESTINO_PENDENTE={id:id,elId:elId||null};
 FD_QUER='ficha';LV_MODO='ficha';
 if(!CF.chave){fdAbre('ficha');return true;}
 try{fiAba('ficha');fiFace(FD_LEGADO[id].face||'frente');}catch(e){}
 try{lvEstado();}catch(e){}
 return true;
}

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
 var r=e0.apply(this,arguments);
 try{fdCapa();fdTopo();}catch(e){}
 if(CF.chave&&FD_DESTINO_PENDENTE){var req=FD_DESTINO_PENDENTE;FD_DESTINO_PENDENTE=null;setTimeout(function(){fdDossieRola(req);},90);}
 return r;};})(lvEstado);
/* quem pedia o diário pela fita antiga cai em "Hoje"; quem pedia o Dossiê ou o Bestiário vai para a ficha */
lvIrSec=(function(f0){return function(sec){
 if(sec==='Dossiê')return fdDossie('dos-id');if(sec==='Bestiário')return fdDossie('bestiario');
 if(sec==='Diário')sec=FD_SECS[0];
 if(FD_SECS.indexOf(sec)>=0){if(CF.chave){if(LV_MODO!=='diario'){LV_MODO='diario';try{lvEstado();}catch(e){}}}else FD_QUER='diario';}
 return f0.call(this,sec);};})(lvIrSec);
lvIrNo=(function(f0){return function(id){if(fdEhDossie(id))return fdDossie(id);
 if(FD_LIVRO[id]&&CF.chave&&LV_MODO!=='diario'){LV_MODO='diario';try{lvEstado();}catch(e){}}
 return f0.apply(this,arguments);};})(lvIrNo);
lvIrEl=(function(f0){return function(elId){
 var el=document.getElementById(elId),s=el&&el.closest('.lv-folha');
 if(el&&el.closest('#fo')){
  var verso=!!(s&&s.closest('.fo-verso'));
  FD_DESTINO_PENDENTE={id:'dos-id',elId:elId,face:verso?'verso':'frente'};FD_QUER='ficha';LV_MODO='ficha';
  if(!CF.chave){fdAbre('ficha');return true;}
  try{fiAba('ficha');fiFace(verso?'verso':'frente');lvEstado();}catch(e){}
  return true;
 }
 if(s&&fdEhDossie(s.getAttribute('data-folha'))){fdDossie(s.getAttribute('data-folha'),elId);return true;}
 return f0.apply(this,arguments);
};})(lvIrEl);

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
