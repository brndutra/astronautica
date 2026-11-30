/* ======================= Instrumento de Bordo na vertical (Plano de Navegação, 55) =======================
   O dia corre de cima (00h) para baixo (24h). Duas faixas lado a lado (Agenda = blocos da Grade e
   compromissos, numa só, pela agenda única do 67; Diário = períodos do Cheguei) e, atravessando tudo, os marcos do dia
   (toques da concha) com o nome ao lado: a "faixinha de marcos" vira parte do instrumento.
   O meridiano vermelho marca o agora. Mesmos dados da Clepsidra horizontal (49) e da linha do mar (53). */
function ciVertPct(m){return Math.max(0,Math.min(100,m/14.4)).toFixed(3);}
/* blocos e compromissos na mesma faixa; quando se sobrepõem, dividem a largura (raias) */
function civAgenda(B,E){var L=B.map(function(x){return {x:x,c:'p'};}).concat(E.map(function(x){return {x:x,c:'e'};})).sort(function(a,b){return a.x.i-b.x.i||a.x.f-b.x.f;});
 if(!L.length)return '<em class="civ-vazio">agenda livre</em>';
 var fim=[],grp=[],g=null,gf=-1;L.forEach(function(o){var r=0;while(fim[r]!=null&&fim[r]>o.x.i)r++;fim[r]=o.x.f;o.r=r;
  if(!g||o.x.i>=gf){g={n:0};grp.push(g);gf=o.x.f;}else gf=Math.max(gf,o.x.f);o.g=g;g.n=Math.max(g.n,r+1);});
 return L.map(function(o){var x=o.x,h=Math.max(.6,(x.f-x.i)/14.4),n=o.g.n,w=100/n,tip=clHM(x.i)+'–'+clHM(x.f)+' · '+x.t+(x.loc?' · '+x.loc:'')+(o.c==='p'?' · bloco':' · compromisso');
  return '<b class="civ-s '+o.c+(h<2.2?' civ-curto':'')+'" style="top:'+ciVertPct(x.i)+'%;height:'+h.toFixed(3)+'%;left:calc('+(o.r*w).toFixed(2)+'% + 2px);width:calc('+w.toFixed(2)+'% - 4px)" title="'+esc(tip)+'"><span>'+esc(x.t)+'</span></b>';}).join('');}
/* pontos do diário: anotações do Painelzinho (S.pzReg, com hora) e flagras do toque de recolher.
   R.flagrasH[dia da ronda]=[minutos do relógio]; a ronda que passa da meia-noite fica no dia anterior,
   então os minutos antes das 05h vêm do dia de ontem. */
function civPontos(hj){var P=[],mm=function(h){var m=/(\d{1,2}):(\d{2})/.exec(String(h||''));return m?+m[1]*60+(+m[2]):-1;};
 try{(S.pzReg||[]).forEach(function(r){if(r&&r.d===hj){var m=mm(r.h);if(m>=0)P.push({m:m,k:'reg',tip:r.h+' · '+r.t});}});}catch(e){}
 try{var F=rtD().flagrasH||{},on=new Date(hj+'T12:00:00');on.setDate(on.getDate()-1);
  var ontem=on.getFullYear()+'-'+String(on.getMonth()+1).padStart(2,'0')+'-'+String(on.getDate()).padStart(2,'0');
  (F[hj]||[]).forEach(function(m){if(m>=300)P.push({m:m,k:'flagra',tip:clHM(m)+' · flagra depois do recolher'});});
  (F[ontem]||[]).forEach(function(m){if(m<300)P.push({m:m,k:'flagra',tip:clHM(m)+' · flagra depois do recolher'});});}catch(e){}
 return P.filter(function(x){return x.m>=0&&x.m<=1440;}).map(function(x){return '<i class="civ-pt civ-pt-'+x.k+'" style="top:'+ciVertPct(x.m)+'%" title="'+esc(x.tip)+'"></i>';}).join('');}
/* cronômetro das áreas (46), que saiu do cabeçalho: fica junto da faixa DIÁRIO, que é o que ele preenche */
function civAreasHTML(){var A,at,T={},tot=0;try{A=arD();at=A.at;var d0=new Date();d0.setHours(0,0,0,0);T=arSoma(d0.getTime(),Date.now());}catch(e){return '';}
 AREAS_V.forEach(function(x){tot+=T[x[0]]||0;});
 var bts=AREAS_V.map(function(x){var on=at&&at.a===x[0],v=T[x[0]]||0;
  return '<button type="button" class="civ-ar'+(on?' on':'')+'" data-civ-ar="'+x[0]+'" style="--ar:'+x[2]+'" title="'+esc(x[1]+(on?' · ligada desde '+clHM((at.i-d0ms())/6e4)+' (toque para desligar)':' (toque para ligar)')+(v?' · hoje '+arHM(v):''))+'"><i></i><span>'+esc(x[1].split(' ')[0])+'</span>'+(on?'<b>'+arRel(Date.now()-at.i)+'</b>':'')+'</button>';}).join('');
 var bar=tot?AREAS_V.map(function(x){var v=T[x[0]]||0;return v?'<i style="flex:'+v+';background:'+x[2]+'" title="'+esc(x[1]+' · '+arHM(v))+'"></i>':'';}).join(''):'<i class="vz"></i>';
 return '<div class="civ-areas" aria-label="Áreas: cronômetro do dia"><div class="civ-ar-bts">'+bts+'</div><div class="civ-ar-dia" title="hoje'+(tot?' · '+arHM(tot):'')+'">'+bar+'</div></div>';}
function d0ms(){var d=new Date();d.setHours(0,0,0,0);return d.getTime();}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-civ-ar]');if(!b)return;e.preventDefault();try{arLiga(b.getAttribute('data-civ-ar'));}catch(z){}
 var c=b.closest('.civ-areas');if(c)c.outerHTML=civAreasHTML();});
function ciVertHTML(){
 var hj=hoje(),a=opMin(),B=[],E=[],R=[],T=[],tot=0,nx=null;
 try{agendaDoDia(hj).forEach(function(x){if(x.dia)return;if(x.origem==='bloco'){B.push(x);tot+=Math.max(0,x.f-x.i);}else E.push(x);});}catch(e){}
 try{R=clReal(hj);}catch(e){}
 try{T=rtD().toques.filter(function(x){return x.on;}).map(function(x){return {m:rtMin(x.h),h:x.h,n:x.n};}).sort(function(x,y){return x.m-y.m;});}catch(e){}
 try{nx=rtProx();}catch(e){}
 var real=R.reduce(function(s,x){return s+(x.f-x.i);},0);
 var seg=function(x,cls){var h=Math.max(.6,(x.f-x.i)/14.4),tip=clHM(x.i)+'–'+clHM(x.f)+' · '+x.t;
  return '<b class="civ-s '+cls+(h<2.2?' civ-curto':'')+'" style="top:'+ciVertPct(x.i)+'%;height:'+h.toFixed(3)+'%" title="'+esc(tip)+'"><span>'+esc(x.t)+'</span></b>';};
 var horas='';for(var m=0;m<=1440;m+=180)horas+='<i class="civ-h" style="top:'+ciVertPct(m)+'%"><span>'+String(m/60).padStart(2,'0')+'</span></i>';
 var marcos=T.map(function(x){var at=nx&&nx.h===x.h&&nx.n===x.n;
  return '<i class="civ-m'+(x.m<a?' passou':'')+(at?' prox':'')+'" style="top:'+ciVertPct(x.m)+'%"><span><time>'+esc(x.h)+'</time> '+esc(x.n)+'</span></i>';}).join('');
 var vazio=function(L,t){return L.length?'':'<em class="civ-vazio">'+t+'</em>';};
 return '<section class="civ" aria-label="Instrumento de bordo: o dia de 00h a 24h">'+
  '<header class="civ-cab"><span class="cl-emblem" aria-hidden="true">⌛</span><div><small>INSTRUMENTO DE BORDO</small><b>Clepsidra</b></div>'+
   '<p><span><b>'+(B.length+E.length)+'</b> na agenda · '+(tot/60).toFixed(1).replace('.',',')+' h planejadas</span><span><b>'+(real/60).toFixed(1).replace('.',',')+' h</b> registradas</span></p></header>'+
  civAreasHTML()+
  '<div class="civ-cols" aria-hidden="true"><span></span><span>agenda</span><span>diário</span><span>marcos</span></div>'+
  '<div class="civ-corpo">'+horas+
   '<div class="civ-f civ-agenda">'+civAgenda(B,E)+'</div>'+
   '<div class="civ-f civ-real">'+R.map(function(x){return seg(x,'r');}).join('')+civPontos(hj)+vazio(R,'nada no Cheguei')+'</div>'+
   '<div class="civ-marcos">'+marcos+'</div>'+
   '<i class="civ-agora" style="top:'+ciVertPct(a)+'%"><span>'+clHM(a)+'</span></i>'+
  '</div></section>';}
