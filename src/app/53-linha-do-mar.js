/* ======================= Linha do mar: o dia inteiro (00–24h) sobre as ondas =======================
   O mar do rodapé do Posto passa a ter oito fases de 3 h (Madrugada 00 e 03 + as seis faixas do dia).
   Por cima das ondas corre uma linha única, de ponta a ponta, na mesma escala da Clepsidra (49):
   · em cima, os blocos planejados (time blocking, 21);
   · na linha, os compromissos da agenda;
   · embaixo, os períodos de fato registrados no Cheguei (46);
   · losangos nos minutos dos registros do dia e dos toques da concha;
   · o meridiano marca o agora.
   O botão de expandir/recolher e o Diário de Bordo ficam no próprio mar (o #rod-bar morava no #mt-enc,
   que está oculto no Posto, e o rodapé não abria mais). Expandido, o rodapé mostra a Clepsidra completa
   (clTimelineHTML, 49) logo acima das ondas, no mesmo azul: é o próprio mar que cresce para cima,
   com a mesma escala e os mesmos dados da linha. Mar e Clepsidra são uma coisa só. */
var LM_T=null;
function lmTurnos(){return ['00','03'].concat(TD_H);}
function lmNome(H){return +H<6?'Madrugada':tdFaixaNome(H);}
function lmPct(m){return Math.max(0,Math.min(100,m/14.4)).toFixed(3);}
function lmSeg(x,cls){var a=Math.max(0,x.i),b=Math.min(1440,x.f);if(b<=a)return '';
 return '<b class="lm-s '+cls+'" style="left:'+lmPct(a)+'%;width:'+Math.max(.35,(b-a)/14.4).toFixed(3)+'%" data-lm="'+esc(x.tip||x.t||'')+'" title="'+esc(x.tip||x.t||'')+'"></b>';}
function lmDados(){var hj=hoje(),P=[],E=[],R=[],D=[];
 try{tbkDoDia(hj).forEach(function(x){P.push({i:x.i,f:x.f,tip:clHM(x.i)+'–'+clHM(x.f)+' · '+(x.t||'bloco')});});}catch(e){}
 try{agDoDia(hj).forEach(function(x){if(x.dia)return;var d0=new Date(hj+'T00:00:00'),s=(x.ini-d0)/6e4,f=(x.fim-d0)/6e4;if(f<=s)f=s+30;
  E.push({i:s,f:f,tip:agHora(x)+' · '+x.t+(x.loc?' · '+x.loc:'')});});}catch(e){}
 try{R=clReal(hj);}catch(e){}
 try{rtD().toques.forEach(function(x){if(x.on)D.push({m:rtMin(x.h),k:'toque',tip:x.h+' · toque · '+x.n});});}catch(e){}
 try{(S.log||[]).filter(function(x){return x&&x.dia===hj;}).slice(0,40).forEach(function(x){var m=String(x.t||'').match(/(\d{1,2}):(\d{2})/);
  if(m){var tx=String(x.d||'registro').replace(/<[^>]*>/g,'');D.push({m:+m[1]*60+(+m[2]),k:'registro',tip:x.t+' · '+tx});}});}catch(e){}
 return {P:P,E:E,R:R,D:D};}
function lmRail(){var a=opMin(),X=lmDados(),h='';
 h+='<i class="lm-base"></i><i class="lm-feito" style="width:'+lmPct(a)+'%"></i>';
 for(var m=180;m<1440;m+=180)h+='<i class="lm-tk" style="left:'+lmPct(m)+'%"></i>';
 h+=X.P.map(function(x){return lmSeg(x,'lm-plano');}).join('');
 h+=X.E.map(function(x){return lmSeg(x,'lm-agenda');}).join('');
 h+=X.R.map(function(x){return lmSeg(x,'lm-real');}).join('');
 h+=X.D.filter(function(x){return x.m>=0&&x.m<=1440;}).map(function(x){return '<b class="lm-pt lm-pt-'+x.k+'" style="left:'+lmPct(x.m)+'%" data-lm="'+esc(x.tip)+'" title="'+esc(x.tip)+'"></b>';}).join('');
 var lbl=X.P.length+' blocos · '+X.E.length+' compromissos · '+X.R.length+' períodos registrados · '+X.D.length+' pontos';
 return '<div class="lm-rail" role="img" aria-label="Linha do dia: '+esc(lbl)+'">'+h+'</div><i class="lm-agora" style="left:'+lmPct(a)+'%"></i>';}
function lmCtl(){var r=document.getElementById('rod-apps'),on=!!(r&&r.classList.contains('aberto'));
 return '<div class="lm-ctl"><button type="button" data-lm-bordo title="Ficha do Personagem, Registros do Dia e Diário do Semideus">Diário de Bordo</button>'+
  '<button type="button" class="lm-ico" data-lm-exp aria-controls="rod-corpo" aria-expanded="'+on+'" aria-label="'+(on?'Recolher a Clepsidra':'Expandir a Clepsidra')+'" title="'+(on?'Recolher a Clepsidra':'Expandir a Clepsidra')+'">'+
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(on?'M6 9l6 6 6-6':'M6 15l6-6 6 6')+'"/></svg></button></div>';}
/* Mesmo conteúdo do 30, com oito fases e a linha por cima */
argoMarGR=function(){var hj=hoje(),tb=S.tb||{},a=opMin(),p=Math.max(0,Math.min(100,a/14.4));
 var hm=clHM(a),barco=document.body.classList.contains('eg')?'a barca está aqui':document.body.classList.contains('tv')?'o drakkar está aqui':'a Argo está aqui';
 var li=lmTurnos().map(function(H){var m0=+H*60,m1=m0+180,st=a>=m1?' passou':(a>=m0?' agora':''),nm=lmNome(H),tx=(tb[hj+'|'+H]||'').trim()||(+H<6?'sono':'livre');
  return '<div class="rg-li'+st+'" title="'+esc(H+'–'+String(+H+3).padStart(2,'0')+'h · '+nm+' · '+tx)+'"><small>'+H+'h · '+esc(nm)+(st===' agora'?' · agora':'')+'</small><span>'+esc(tx)+'</span>'+(st===' agora'?'<i>'+barco+' · '+hm+'</i>':'')+'</div>';}).join('');
 var px=null;try{px=clepProx();}catch(e){}
 var q=px?Math.max(0,px.m-a):0,em=px?(q>=60?Math.floor(q/60)+'h'+String(q%60).padStart(2,'0'):q+' min'):'';
 return '<div class="rg-box"><span class="rg-med"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 19c3-1 4-4 6-7s4-5 8-6"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="6" r="1.6"/></svg></span><span><b>Rota da travessia</b><small>'+Math.round(p)+'% do dia · resta '+Math.round(100-p)+'%</small></span></div>'+
  '<div class="lm-sc"><div class="lm-in"><div class="rg-ol lm-ol">'+li+'</div>'+lmRail()+'</div></div>'+
  '<div class="rg-box"><span><small>vigia de Linceu · próximo</small>'+(px?'<span class="rg-hora">'+esc(px.h)+'</span><b style="display:inline;font-variant:normal;font-size:13px">'+esc(px.t)+'</b> <em>em '+em+'</em>':'<b style="font-size:13px">nada mais hoje</b>')+'</span></div>'+
  lmCtl();};
/* Depois de repintar o mar, no celular a faixa rola até o agora */
/* Só centraliza na primeira pintura; nas seguintes guarda a rolagem de quem está olhando a linha. */
var LM_CENTROU=false;
argoMarPinta=(function(f0){return function(){var m=document.getElementById('argo-mar'),h0=m&&m._h,s0=m&&m.querySelector('.lm-sc'),x0=s0?s0.scrollLeft:null;var r=f0.apply(this,arguments);
 m=document.getElementById('argo-mar');if(m&&m._h!==h0){var sc=m.querySelector('.lm-sc');if(sc&&sc.scrollWidth>sc.clientWidth+4){
  if(!LM_CENTROU||x0==null){sc.scrollLeft=Math.max(0,sc.scrollWidth*opMin()/1440-sc.clientWidth/2);LM_CENTROU=true;}else sc.scrollLeft=x0;}}
 return r;};})(argoMarPinta);
/* Clepsidra completa na versão expandida */
function lmClep(){var r=document.getElementById('rod-apps'),c=document.getElementById('rod-corpo');if(!r||!c)return;
 var s=document.getElementById('lm-clep'),on=document.body.classList.contains('op-on')&&r.classList.contains('aberto');
 if(!on){if(s)s.hidden=true;return;}
 if(!s){s=document.createElement('section');s.id='lm-clep';s.setAttribute('aria-label','Clepsidra · plano de navegação');}
 if(c.lastElementChild!==s)c.appendChild(s);
 s.hidden=false;var h='';try{h=clTimelineHTML();}catch(e){h='';}
 if(s._h!==h){s.innerHTML=h;s._h=h;}}
function lmToggle(){var b=document.getElementById('rod-bar'),r=document.getElementById('rod-apps');if(!r)return;
 if(b)b.click();else r.classList.toggle('aberto');
 try{var m=document.getElementById('argo-mar');if(m)m._h=null;argoMarPinta();}catch(e){}
 lmClep();
 if(r.classList.contains('aberto')){var c=document.getElementById('rod-corpo');if(c)c.scrollTop=c.scrollHeight;}}
function lmTip(el){var w=el.closest('.lm-in');if(!w)return;var t=w.querySelector('.lm-tip');if(!t){t=document.createElement('span');t.className='lm-tip';w.appendChild(t);}
 t.textContent=el.getAttribute('data-lm')||'';var W=w.getBoundingClientRect(),E=el.getBoundingClientRect();
 t.style.left=Math.max(4,Math.min(W.width-4,E.left-W.left+E.width/2))+'px';t.classList.add('on');clearTimeout(LM_T);LM_T=setTimeout(function(){t.classList.remove('on');},3200);}
document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
 if(t.closest('[data-lm-exp]')){e.preventDefault();lmToggle();return;}
 if(t.closest('[data-lm-bordo]')){e.preventDefault();try{CL_IR=null;fcAbreDlg();clMountBordo();}catch(z){}return;}
 var m=t.closest('#argo-mar [data-lm]');if(m){lmTip(m);}});
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var r=document.getElementById('rod-apps');
 if(r&&r.classList.contains('aberto')&&document.body.classList.contains('op-on')&&!document.querySelector('dialog[open]')){lmToggle();}});
(function(){var p0=opPinta;opPinta=function(){var r=p0.apply(this,arguments);try{lmClep();}catch(e){}return r;};
 setTimeout(function(){try{var m=document.getElementById('argo-mar');if(m)m._h=null;argoMarPinta();lmClep();}catch(e){}},0);})();
