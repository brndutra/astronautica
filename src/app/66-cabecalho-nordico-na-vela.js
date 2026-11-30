/* ---------- tema nórdico: o título do painel vai para a faixa da vela ----------
   No drakkar, cada cartão tem a vela de cima (--v-topo) e, logo abaixo, uma barra de cabeçalho à parte (medalhão
   redondo, título, subtítulo, uma faixa de "foto" e o contador), que gastava ~50px e repetia o medalhão da vela.
   Agora, como no frontão grego e egípcio (58), o cabeçalho vira um elemento preso (sticky) no alto do cartão com a
   vela de fundo, e o título e o subtítulo ficam na faixa colorida, à esquerda do medalhão; o contador vai à direita.
   Embaixo, a vela de baixo (--v-base) vira um rodapé preso, e o que rola passa por baixo dela em vez de por cima. */
function tvUm(el){var cs=getComputedStyle(el),vt=parseFloat(cs.paddingTop)-2;if(!(vt>40))return;
 var cab=[].filter.call(el.querySelectorAll('.op-cab'),function(c){return c.offsetParent!==null||c.parentNode===el;})[0];
 el.classList.add('tv-ok');el.style.setProperty('--tv-vt',vt.toFixed(1)+'px');
 if(cab){fbCab(el,cab,Math.max(8,vt*.6));}
 var r=el.querySelector(':scope>.tv-rodape');if(!r){r=document.createElement('i');r.className='tv-rodape';r.setAttribute('aria-hidden','true');}
 if(r!==el.lastElementChild)el.appendChild(r);
 var pb=parseFloat(cs.paddingBottom),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight);
 r.style.setProperty('transform','translateY('+pb.toFixed(1)+'px)');r.style.setProperty('margin-left','-'+pl+'px');r.style.setProperty('margin-right','-'+pr+'px');
 /* recorte pelo contorno das velas: o que rola por baixo não aparece nas partes transparentes (acima da verga de cima,
    abaixo da verga de baixo). Verga de cima em y≈7/92 da vela; de baixo, a curva Q(7,49)-(160,78)-(313,49) em 72. */
 var W=el.offsetWidth,H=el.offsetHeight,vb=r.offsetHeight||parseFloat(cs.getPropertyValue('--vb'))||60,P=[],px=function(n){return n.toFixed(1)+'px';},y0=vt*7/92;
 P.push('0 '+px(y0),px(W)+' '+px(y0));
 for(var i=0;i<=16;i++){var t=1-i/16,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t,x=(a*7+b*160+c*313)/320*W,y=H-vb+(a*49+b*78+c*49)/72*vb;
  if(i===0)P.push(px(W)+' '+px(y));P.push(px(x)+' '+px(y));if(i===16)P.push('0 '+px(y));}
 el.style.setProperty('clip-path','polygon('+P.join(',')+')');}
function tvTira(el){if(!el.classList.contains('tv-ok'))return;el.classList.remove('tv-ok');el.style.removeProperty('--tv-vt');el.style.removeProperty('clip-path');
 var r=el.querySelector(':scope>.tv-rodape');if(r)r.remove();
 [].forEach.call(el.querySelectorAll('.op-cab'),function(cab){['top','transform','margin-left','margin-right','--fb-ty'].forEach(function(p){cab.style.removeProperty(p);});});}
fbTudo=(function(f0){return function(){var r=f0.apply(this,arguments),B=document.body,tv=B.classList.contains('op-on')&&B.classList.contains('tv');
 [].forEach.call(document.querySelectorAll('#modo-op .op-g>.op-templo'),function(el){try{if(tv)tvUm(el);else tvTira(el);}catch(e){}});return r;};})(fbTudo);
