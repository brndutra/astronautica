/* ======================= Moldura da central: o templo do tema com abas laterais =======================
   A moldura de todas as abas da central é o templo de verdade (#hero-box): frontão e pilares do tema. Nada é copiado.
   body.ct-on     central aberta: fundo do tema (#ct-fundo) e a .wrap vira folha fixa ocupando a tela inteira
                  (12 px de margem), com zoom só quando a tela é baixa.
   body.ct-painel Manual ou um dos seis painéis: da .wrap fica só o #hero-box. O miolo entre os pilares
                  (do pé do frontão ao pé dos pilares, que esticam até o fim da tela) é dividido em duas colunas:
                  à esquerda o sumário com as abas verticais (#ct-barra .ct-lado, --ct-s*), à direita a folha da aba
                  (--ct-x/y/w/h). No celular o sumário vira um trilho só de ícones.
   #ct-barra é o diálogo (role=dialog): o sumário, o ↗ e o ✕. O foco entra na aba ativa ao abrir, fica preso entre
   o sumário e a folha enquanto a central está aberta e volta para quem abriu ao fechar (42).
   Não há relógio: ctMoldura roda quando algo muda (abrir/fechar painel, Manual, tamanho da tela ou do templo).
   Camadas: fundo 328 · templo 329 · folha 331 · barra 333. */
function ctAba(){var cx=document.getElementById('cx');if(cx&&cx.classList.contains('on')&&cx.classList.contains('mf'))return 'manual';
 try{var k=ctAtiva();return k&&CT_PD.indexOf(k)>=0?k:'';}catch(e){return '';}}
function ctPx(el,p,v){var t=Math.round(v*100)/100+'px';if(el.style.getPropertyValue(p)!==t)el.style.setProperty(p,t,'important');}
function ctVar(el,p,v){var t=Math.round(v)+'px';if(el.style.getPropertyValue(p)!==t)el.style.setProperty(p,t);}
function ctCel(){return innerWidth<=760;}
/* sumário: título do templo do tema (o letreiro esquerdo do frontão) */
function ctTitulo(hb){var t=hb&&hb.querySelector('.nf-txt-l');t=t&&t.textContent.trim();return t||'Templo';}
function ctBarraMonta(){var br=document.getElementById('ct-barra');if(br)return br;
 br=document.createElement('div');br.id='ct-barra';br.setAttribute('data-notr','');br.setAttribute('role','dialog');br.setAttribute('aria-modal','true');br.setAttribute('aria-labelledby','ct-tit');
 br.innerHTML='<aside class="ct-lado"><header class="ct-cab"><small>Sumário</small><b id="ct-tit"></b></header>'+
  '<nav class="ct-abas" role="tablist" aria-orientation="vertical" aria-label="Abas do templo"></nav>'+
  '<div class="ct-rota"><small>No rodapé</small><nav class="ct-dia" aria-label="Navegação do dia"></nav></div>'+
  '<footer class="ct-pe"><a class="ct-ab" target="_blank" rel="noopener" title="abrir este painel numa aba própria do navegador"><span aria-hidden="true">↗</span><em>aba própria</em></a><span class="ct-esc">Esc fecha</span></footer></aside>'+
  '<button type="button" class="ct-tx" aria-label="fechar o templo">✕</button>';
 document.body.appendChild(br);br.querySelector('.ct-tx').addEventListener('click',ctFecha);return br;}
/* o pé dos pilares estica até o fim da tela: a altura do .bn-slot é calculada (só com a central aberta) */
function ctSlotSolta(hb){var s=hb&&hb.querySelector('.bn-slot');if(s&&s._ct){s._ct=0;['height','min-height','max-height'].forEach(function(p){s.style.removeProperty(p);});['min-height','height'].forEach(function(p){hb.style.removeProperty(p);});}}
function ctMoldura(){var at=ctAba(),B=document.body,on=!!at,w=document.querySelector('.wrap'),hb=document.getElementById('hero-box');
 if(!w||!hb)on=false;
 B.classList.toggle('ct-on',on);B.classList.toggle('ct-painel',on);
 var fd=document.getElementById('ct-fundo'),br=document.getElementById('ct-barra');
 try{ctFoco(on);}catch(e){}
 if(!on){if(fd)fd.hidden=true;if(br)br.hidden=true;ctSlotSolta(hb);if(w&&w._ctz){w._ctz=0;['zoom','left','top','width','height'].forEach(function(p){w.style.removeProperty(p);});}return;}
 if(!fd){fd=document.createElement('div');fd.id='ct-fundo';fd.innerHTML='<i class="ct-f1"></i><i class="ct-f2"></i><i class="ct-f3"></i>';document.body.appendChild(fd);fd.addEventListener('click',ctFecha);}
 br=ctBarraMonta();fd.hidden=false;br.hidden=false;
 var nav=br.querySelector('.ct-abas'),h=ctAbasHTML(at);if(nav._h!==h){nav.innerHTML=h;nav._h=h;}
 var dia=br.querySelector('.ct-dia'),hd=ctDiaHTML();if(dia._h!==hd){dia.innerHTML=hd;dia._h=hd;}
 var tt=br.querySelector('#ct-tit'),tx=ctTitulo(hb);if(tt.textContent!==tx)tt.textContent=tx;
 /* ↗: o painel aberto numa aba própria (42, ctLink) */
 var ab=br.querySelector('.ct-ab');if(ab){var u=ctLink(at);if(ab.getAttribute('href')!==u){ab.setAttribute('href',u);ab.setAttribute('target','astro-'+at);}}
 /* folha: a tela inteira; zoom só quando a tela é baixa (o frontão não come o miolo) */
 var cel=ctCel(),M=cel?0:12,L=M,W=innerWidth-2*M,H=innerHeight-2*M;
 var k=cel?1:Math.min(1,Math.max(.62,Math.floor(innerHeight/960*100)/100));
 if(Math.abs(k-(w._ctz||0))>.004){w._ctz=k;w.style.setProperty('zoom',String(k),'important');}
 ctPx(w,'left',L/k);ctPx(w,'top',M/k);ctPx(w,'width',W/k);ctPx(w,'height',H/k);
 var z=w.currentCSSZoom||k,wr=w.getBoundingClientRect(),fr=(hb.querySelector('.neo-frontao')||hb).getBoundingClientRect();
 /* pilares até o pé da tela */
 var sl=hb.querySelector('.bn-slot');
 if(sl){var sr=sl.getBoundingClientRect(),alvo=(wr.top+H-sr.top)/z-(cel?0:4),atual=sr.height/z;
  if(alvo>120&&Math.abs(alvo-atual)>1){sl._ct=1;sl.style.setProperty('height',Math.round(alvo)+'px','important');sl.style.setProperty('min-height','0','important');sl.style.setProperty('max-height','none','important');
   hb.style.setProperty('min-height','0','important');hb.style.setProperty('height','auto','important');}}
 /* papel do templo só do frontão para baixo: em volta do telhado aparece o fundo do tema */
 var ft=Math.round((fr.bottom-wr.top)/z+w.scrollTop-4)+'px';
 if(w.style.getPropertyValue('--ct-ft')!==ft)w.style.setProperty('--ct-ft',ft);
 if(!w._ctp){var bg=getComputedStyle(document.body).backgroundColor;w._ctp=(!bg||/rgba\(0, 0, 0, 0\)/.test(bg))?'#f4ead2':bg;w.style.setProperty('--ct-papel',w._ctp);}
 br.style.setProperty('--ct-L',L+'px');
 /* miolo entre os pilares: do pé do frontão até o pé dos pilares; sumário à esquerda e folha à direita (no celular, por cima dos pilares) */
 var vx=hb.querySelector('.vx-hero')||hb,vr=vx.getBoundingClientRect(),sr2=sl?sl.getBoundingClientRect():vr;
 var gap=cel?6:12,x=cel?sr2.left+4:vr.left,xw=cel?sr2.width-8:vr.width,y=Math.max(fr.bottom+gap,sr2.top+gap),y2=Math.min(innerHeight-M,sr2.bottom)-gap;
 var S=cel?52:Math.max(196,Math.min(248,Math.round(xw*.2))),R=document.documentElement;
 ctVar(R,'--ct-sx',x);ctVar(R,'--ct-sy',y);ctVar(R,'--ct-sw',S);ctVar(R,'--ct-sh',Math.max(120,y2-y));
 ctVar(R,'--ct-x',x+S+gap);ctVar(R,'--ct-w',xw-S-gap);ctVar(R,'--ct-y',y);ctVar(R,'--ct-h',Math.max(120,y2-y));
 ctVar(R,'--ct-fy',fr.top);ctVar(R,'--ct-fr',Math.max(8,innerWidth-(wr.left+wr.width)+16));}
/* repinta só quando algo muda (no lugar do antigo relógio de 250 ms) */
var ctPend=0;function ctAgenda(){if(ctPend)return;ctPend=requestAnimationFrame(function(){ctPend=0;try{ctMoldura();}catch(e){}});}
window.addEventListener('resize',ctAgenda);
(function(){var obs=window.MutationObserver?new MutationObserver(ctAgenda):null,ro=window.ResizeObserver?new ResizeObserver(function(){if(document.body.classList.contains('ct-on'))ctAgenda();}):null,vistos=[];
 function liga(){['cx','painel-dir','hero-box'].forEach(function(id){var el=document.getElementById(id);if(!el||vistos.indexOf(el)>=0)return;vistos.push(el);
  if(obs&&id!=='hero-box')obs.observe(el,{attributes:true,attributeFilter:['class']});if(ro&&id==='hero-box')ro.observe(el);});}
 if(window.MutationObserver)new MutationObserver(liga).observe(document.body,{childList:true});
 liga();setTimeout(liga,1500);})();
