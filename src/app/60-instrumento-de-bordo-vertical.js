/* ======================= Instrumento de Bordo na vertical (Plano de Navegação, 55) =======================
   O dia corre de cima (00h) para baixo (24h). Três faixas lado a lado (Navegação = blocos da Grade,
   Agenda = compromissos, Diário = períodos do Cheguei) e, atravessando tudo, os marcos do dia
   (toques da concha) com o nome ao lado: a "faixinha de marcos" vira parte do instrumento.
   O meridiano vermelho marca o agora. Mesmos dados da Clepsidra horizontal (49) e da linha do mar (53). */
function ciVertPct(m){return Math.max(0,Math.min(100,m/14.4)).toFixed(3);}
function ciVertHTML(){
 var hj=hoje(),a=opMin(),B=[],E=[],R=[],T=[],tot=0,nx=null;
 try{B=tbkDoDia(hj).map(function(x){tot+=Math.max(0,x.f-x.i);return {i:x.i,f:x.f,t:x.t||'Bloco'};});}catch(e){}
 try{agDoDia(hj).forEach(function(x){if(x.dia)return;var s=x.ini.getHours()*60+x.ini.getMinutes(),f=x.fim.getHours()*60+x.fim.getMinutes();if(f<=s)f=Math.min(1440,s+30);E.push({i:s,f:f,t:x.t+(x.loc?' · '+x.loc:'')});});}catch(e){}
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
   '<p><span><b>'+B.length+'</b> blocos · '+(tot/60).toFixed(1).replace('.',',')+' h</span><span><b>'+E.length+'</b> compromissos</span><span><b>'+(real/60).toFixed(1).replace('.',',')+' h</b> registradas</span></p></header>'+
  '<div class="civ-cols" aria-hidden="true"><span></span><span>navegação</span><span>agenda</span><span>diário</span><span>marcos</span></div>'+
  '<div class="civ-corpo">'+horas+
   '<div class="civ-f civ-plano">'+B.map(function(x){return seg(x,'p');}).join('')+vazio(B,'sem blocos')+'</div>'+
   '<div class="civ-f civ-agenda">'+E.map(function(x){return seg(x,'e');}).join('')+vazio(E,'livre')+'</div>'+
   '<div class="civ-f civ-real">'+R.map(function(x){return seg(x,'r');}).join('')+vazio(R,'nada no Cheguei')+'</div>'+
   '<div class="civ-marcos">'+marcos+'</div>'+
   '<i class="civ-agora" style="top:'+ciVertPct(a)+'%"><span>'+clHM(a)+'</span></i>'+
  '</div></section>';}
