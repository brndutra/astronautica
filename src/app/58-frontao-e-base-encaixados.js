/* ======================= Frontão e base encaixados nos cartões do Convés (temas grego e egípcio) =======================
   Antes, o frontão e a base de cada cartão eram imagens de fundo de 280 de largura e proporção fixa: num cartão de
   ~400px o desenho ficava com ~223px, solto no meio, e por dentro da moldura (borda, anel creme e cantos redondos).
   Agora cada desenho é refeito na largura exata do cartão:
     · as linhas de estrutura (frontão, cornija, faixas, base) esticam de ponta a ponta;
     · os enfeites que se repetem (gregas, folhas, lótus, riscos) são redistribuídos no mesmo passo, sem deformar;
     · os enfeites soltos (medalhão, flechas, escaravelho) mantêm o tamanho e acompanham o centro ou a ponta;
     · o recorte do cartão (clip-path) segue o contorno do frontão e da base, então o topo do cartão é o frontão.
   O nórdico (body.tv) tem outro desenho (topo, tecido e base) e não muda. O CSS fica em src/css/45-*. */
var FB_TXT={},FB_URI={};
function fbSrc(v){var m=/url\(\s*["']?([^"')]+)["']?\s*\)/.exec(v||'');return m?m[1]:'';}
function fbTexto(src){if(Object.prototype.hasOwnProperty.call(FB_TXT,src))return FB_TXT[src];FB_TXT[src]=null;
 fetch(src).then(function(r){return r.ok?r.text():'';}).then(function(t){FB_TXT[src]=t||'';fbAgenda();}).catch(function(){FB_TXT[src]='';});return null;}
/* mapa horizontal: as margens (até 20 de cada lado) ficam presas à sua ponta; o meio estica */
function fbMx(x,D){return x<=20?x:x>=260?x+D:x+D*(x-20)/240;}
var FB_PAR={M:2,L:2,T:2,H:1,V:1,C:6,S:4,Q:4,A:7,Z:0};
var FB_XI={M:[0],L:[0],T:[0],H:[0],V:[],C:[0,2,4],S:[0,2],Q:[0,2],A:[5],Z:[]};
function fbTok(d){return d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g)||[];}
/* x absolutos de um caminho (para medir a largura e para esticar) */
function fbPath(d,fn){var t=fbTok(d),o=[],i=0,c='',xs=[];
 while(i<t.length){if(/[a-zA-Z]/.test(t[i])){c=t[i];o.push(c);i++;if(c==='Z'||c==='z')continue;}
  var C=c.toUpperCase(),n=FB_PAR[C];if(!n){o.push(t[i]);i++;continue;}
  var grp=t.slice(i,i+n).map(Number),abs=c===C;
  if(abs)FB_XI[C].forEach(function(k){xs.push(grp[k]);if(fn)grp[k]=+fn(grp[k]).toFixed(2);});
  o.push(grp.join(' '));i+=n;if(C==='M')c=abs?'L':'l';}
 return {d:o.join(' ').replace(/ ([a-zA-Z])/g,'$1'),xs:xs};}
/* x de referência de um elemento solto: translate do grupo, início do caminho, x do retângulo ou centro do círculo */
function fbRef(el){var tg=el.tagName.toLowerCase(),m;
 if(tg==='g'&&(m=/translate\(\s*(-?[\d.]+)/.exec(el.getAttribute('transform')||'')))return +m[1];
 if(tg==='path'&&(m=/^\s*M\s*(-?[\d.]+)/.exec(el.getAttribute('d')||'')))return +m[1];
 if(tg==='rect')return +(el.getAttribute('x')||0)+(+(el.getAttribute('width')||0))/2;
 if(tg==='circle')return +(el.getAttribute('cx')||0);return null;}
function fbAssin(el){var h=el.outerHTML;return h.replace(/translate\(\s*-?[\d.]+/,'translate(#').replace(/d="\s*M\s*-?[\d.]+/,'d="M#');}
function fbLarg(el){var tg=el.tagName.toLowerCase();
 if(tg==='rect')return +(el.getAttribute('width')||0);
 if(tg==='path'){var xs=fbPath(el.getAttribute('d')||'').xs;return xs.length?Math.max.apply(null,xs)-Math.min.apply(null,xs):0;}return 0;}
function fbMove(doc,el,dx){if(Math.abs(dx)<0.01)return el;var g=doc.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform','translate('+dx.toFixed(2)+' 0)');
 el.parentNode.insertBefore(g,el);g.appendChild(el);return g;}
/* refaz o SVG na largura W (em unidades do desenho original, de 280) */
function fbRefaz(txt,W,tit){var doc=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=doc.documentElement;if(!sv||sv.tagName.toLowerCase()!=='svg')return '';
 var vb=(sv.getAttribute('viewBox')||'0 0 280 88').split(/[\s,]+/).map(Number),W0=vb[2]||280,H=vb[3];if(W0!==280)return '';
 var D=W-280,C=140+D/2,kids=[].slice.call(sv.children),usado=[];
 /* 1. estrutura: esticar */
 kids.forEach(function(el,i){var tg=el.tagName.toLowerCase();if(fbLarg(el)<150)return;usado[i]=1;
  if(tg==='rect'){var x=+el.getAttribute('x'),w=+el.getAttribute('width'),x2=fbMx(x+w,D);x=fbMx(x,D);el.setAttribute('x',x.toFixed(2));el.setAttribute('width',(x2-x).toFixed(2));}
  else el.setAttribute('d',fbPath(el.getAttribute('d'),function(x){return fbMx(x,D);}).d);});
 /* 2. enfeites repetidos: por assinatura, em sequências de passo constante */
 var por={};kids.forEach(function(el,i){if(usado[i])return;var r=fbRef(el);if(r==null)return;var a=fbAssin(el);(por[a]=por[a]||[]).push({el:el,x:r,i:i});});
 Object.keys(por).forEach(function(a){var L=por[a].sort(function(p,q){return p.x-q.x;}),runs=[],cur=[L[0]];
  for(var j=1;j<L.length;j++){var s=cur.length>1?cur[1].x-cur[0].x:null,dx=L[j].x-cur[cur.length-1].x;
   if(s==null?dx<60:Math.abs(dx-s)<=1.6)cur.push(L[j]);else{runs.push(cur);cur=[L[j]];}}runs.push(cur);
  runs.forEach(function(R){if(R.length<3)return;var x0=R[0].x,xn=R[R.length-1].x,s=(xn-x0)/(R.length-1),a0,a1,atr=x0<110&&xn>170;
   if(tit&&!atr&&R[0].el.tagName.toLowerCase()==='g'){R.forEach(function(p){usado[p.i]=1;p.el.parentNode.removeChild(p.el);});return;} /* com o título no frontão, os enfeites dos lados saem para dar lugar ao texto */
   if(atr){a0=x0;a1=W-(280-xn);}            /* atravessa o meio: ocupa a largura toda */
   else if(xn<140){a0=x0;a1=C-(140-xn);}                          /* lado esquerdo: vai da ponta até perto do centro */
   else if(x0>140){a0=C+(x0-140);a1=W-(280-xn);}                  /* lado direito */
   else return;
   var n=Math.max(1,Math.floor((a1-a0)/s+1e-6)+1),ini=a0+((a1-a0)-(n-1)*s)/2,base=R[0].el,par=base.parentNode,ref=base;
   for(var k=0;k<n;k++){var cl=base.cloneNode(true);par.insertBefore(cl,ref);fbMove(doc,cl,ini+k*s-x0);}
   R.forEach(function(p){usado[p.i]=1;p.el.parentNode.removeChild(p.el);});});});
 /* 3. enfeites soltos: acompanham o centro ou a ponta mais próxima */
 kids.forEach(function(el,i){if(usado[i]||!el.parentNode)return;var r=fbRef(el);if(r==null)return;
  if(tit&&el.tagName.toLowerCase()==='g'&&Math.abs(r-140)>30){el.parentNode.removeChild(el);return;}
  var dx=Math.abs(r-140)<=62?D/2:r<140?0:D;fbMove(doc,el,dx);});
 sv.setAttribute('viewBox',vb[0]+' '+vb[1]+' '+W.toFixed(2)+' '+H);sv.removeAttribute('width');sv.removeAttribute('height');
 return new XMLSerializer().serializeToString(sv);}
function fbUri(src,txt,W,tit){var k=src+'|'+W.toFixed(1)+(tit?'|t':'');if(!FB_URI[k]){var s=fbRefaz(txt,W,tit);FB_URI[k]=s?'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)+'")':'';}return FB_URI[k];}
/* contorno do recorte, em unidades do desenho (x de 0 a 280, y do próprio SVG); só para os desenhos conhecidos */
var FB_TOPO=[[/argo-vela-[a-z]+-orn/,88,[[0,66],[5,66],[5,64.5],[6,64.5],[6,42],[73.5,25.8],[140,5.6],[206.5,25.8],[274,42],[274,64.5],[275,64.5],[275,66],[280,66]],37],
 [/ra-vela-[a-z]+-topo/,82,[[0,76.5],[15.5,76.5],[7.2,27.4],[11.4,27.4],[1.8,11.2],[278.2,11.2],[268.6,27.4],[272.8,27.4],[264.5,76.5],[280,76.5]],37]];
var FB_BASE=[[/argo-vela-[a-z]+-rod/,44,[[280,0],[277.6,0],[277.6,40.6],[2.4,40.6],[2.4,0],[0,0]]],
 [/ra-vela-[a-z]+-base/,40,[[280,0],[274.8,0],[274.8,35.8],[5.2,35.8],[5.2,0],[0,0]]]];
function fbForma(L,src){for(var i=0;i<L.length;i++)if(L[i][0].test(src))return L[i];return null;}
function fbUm(el){var cs=getComputedStyle(el),sc=fbSrc(cs.getPropertyValue('--a-cab')),sr=fbSrc(cs.getPropertyValue('--a-rod')),
 ah=parseFloat(cs.getPropertyValue('--ah'))||70,af=parseFloat(cs.getPropertyValue('--af'))||35,Wp=el.offsetWidth,Hp=el.offsetHeight;
 if(!sc||!sr||!Wp)return;var tc=fbTexto(sc),tr=fbTexto(sr);if(tc==null||tr==null)return;
 var fc=fbForma(FB_TOPO,sc),fr=fbForma(FB_BASE,sr);if(!tc||!tr||!fc||!fr){fbTira(el);return;}
 var cab=[].filter.call(el.querySelectorAll('.op-cab'),function(c){return c.offsetParent!==null;})[0],kc=ah/fc[1],kr=af/fr[1],Wc=Wp/kc,Wr=Wp/kr,uc=fbUri(sc,tc,Wc,!!cab),ur=fbUri(sr,tr,Wr);if(!uc||!ur){fbTira(el);return;}
 var px=function(n){return n.toFixed(1)+'px';},pts=[];
 fc[2].forEach(function(p){pts.push(px(fbMx(p[0],Wc-280)*kc)+' '+px(p[1]*kc));});
 fr[2].forEach(function(p){pts.push(px(fbMx(p[0],Wr-280)*kr)+' '+px(Hp-af+p[1]*kr));});
 el.style.setProperty('--fb-cab',uc);el.style.setProperty('--fb-rod',ur);el.style.setProperty('clip-path','polygon('+pts.join(',')+')');el.classList.add('fb-ok');if(cab)fbCab(el,cab,fc[3]*kc);}
/* o cabeçalho vira o próprio frontão: um elemento preso (sticky) no alto do cartão, com o frontão de fundo e o título
   (título, subtítulo e contador) no tímpano. Ocupa zero no fluxo (margem negativa) e fica por cima do conteúdo, então o
   que rola passa por baixo do frontão em vez de por cima. No Escudo ele nasce dentro do .op-foco, que rola sozinho e
   cortaria o frontão; por isso passa a ser filho direto do cartão. */
function fbCab(el,cab,y){if(cab.parentNode!==el)el.insertBefore(cab,el.firstChild);
 var cs=getComputedStyle(el),pt=parseFloat(cs.paddingTop)+parseFloat(cs.borderTopWidth),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight);
 cab.style.setProperty('top','0px','important');cab.style.setProperty('transform','translateY(-'+pt.toFixed(1)+'px)','important');
 cab.style.setProperty('margin-left','-'+pl+'px','important');cab.style.setProperty('margin-right','-'+pr+'px','important');
 cab.style.setProperty('--fb-ty',y.toFixed(1)+'px');}
function fbTira(el){if(!el.classList.contains('fb-ok'))return;el.classList.remove('fb-ok');['--fb-cab','--fb-rod','clip-path'].forEach(function(p){el.style.removeProperty(p);});
 [].forEach.call(el.querySelectorAll('.op-cab'),function(cab){['top','transform','margin-left','margin-right','--fb-ty'].forEach(function(p){cab.style.removeProperty(p);});});}
var FB_RO=typeof ResizeObserver==='function'?new ResizeObserver(function(){fbAgenda();}):null,FB_VISTOS=typeof WeakSet==='function'?new WeakSet():null,FB_RAF=0;
function fbTudo(){FB_RAF=0;var B=document.body,ok=B.classList.contains('op-on')&&!B.classList.contains('tv');
 [].forEach.call(document.querySelectorAll('#modo-op .op-g>.op-templo'),function(el){
  if(FB_RO&&FB_VISTOS&&!FB_VISTOS.has(el)){FB_VISTOS.add(el);FB_RO.observe(el);}
  var gr=el.closest('#modo-op.op-grego');if(!ok||!gr){fbTira(el);return;}try{fbUm(el);}catch(e){fbTira(el);}});}
function fbAgenda(){if(!FB_RAF)FB_RAF=requestAnimationFrame(fbTudo);}
(function(){var p0=opPinta;opPinta=function(){var r=p0.apply(this,arguments);fbAgenda();return r;};})();
(function(){var m0=opModo;opModo=function(){var r=m0.apply(this,arguments);fbAgenda();return r;};})();
window.addEventListener('resize',fbAgenda);setTimeout(fbAgenda,300);setTimeout(fbAgenda,1500);
/* virar o Escudo troca o cabeçalho visível (frente ou verso) */
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.op-vira'))setTimeout(fbAgenda,30);});
