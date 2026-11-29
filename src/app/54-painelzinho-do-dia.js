/* ======================= Painelzinho do Dia (antes Paiol, 52) =======================
   O painel ao lado do convés reúne o mural inicial, a agenda de hoje e os registros rápidos.
   · Cabeçalho fixo, em todas as abas: título, campo "O que aconteceu?" e o botão Anotar.
   · Inicial (padrão): o painel "Uma flecha de cada vez" do Mural (a .vx-hero da Casa Grande, com o
     cartão-postal, o quadro Em andamento e os atalhos + nota, + lista e + foto). Enquanto o Posto está
     aberto, a peça viva mora aqui; ao voltar ao templo, ela volta para o #hero-box. Os itens de
     + nota, + lista e + foto continuam no mural (é o mesmo componente).
   · Agenda do Dia: a Agenda de Bordo de hoje, com o próximo compromisso em destaque.
   · Registros: as anotações feitas pelo Anotar (S.pzReg, com texto, dia e hora). Ao anotar, a aba abre.
   · Leitura e Palavras continuam como estavam no 52.
   Sai a aba Captura (e com ela o bloco Tênis Alados · Trajeto). */
PAIOL_NOME='Painelzinho do Dia';
paRotulo=function(){return PAIOL_NOME;};
PA_ABAS=[['ini','Inicial'],['ag','Agenda do Dia'],['reg','Registros'],['ler','Leitura'],['pal','Palavras']];
if(!PA_ABAS.some(function(a){return a[0]===PA_AB;}))PA_AB='ini';
var PZ_NOVO=null;

/* as anotações ficam num registro próprio (o S.log guarda só as 40 últimas linhas de tudo) */
(function(){var n0=normaliza;normaliza=function(p){var b=n0(p);b.pzReg=(p&&Array.isArray(p.pzReg))?p.pzReg:[];return b;};})();
(function(){try{var r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&Array.isArray(r.pzReg)&&!Array.isArray(S.pzReg))S.pzReg=r.pzReg;}catch(e){}})();
function pzReg(){return (S.pzReg=Array.isArray(S.pzReg)?S.pzReg:[]);}

/* o Panteão: a linha do Paiol passa a ter o nome novo */
(function(){try{var g=PANTEAO[2][1];g.forEach(function(r){if(r[0]==='Paiol'||r[1]==='Porão da Argo'){r[0]=PAIOL_NOME;r[1]=r[2]=r[3]=PAIOL_NOME;r[4]='painel ao lado do convés · mural inicial, agenda de hoje e registros rápidos';}});}catch(e){}})();

/* ---------- montagem ---------- */
opLatMonta=function(o){var v=o.querySelector(':scope>.op-lat-d');if(v&&v.classList.contains('pz'))return;
 if(v){pzDevolveHero();v.remove();}
 var npc=o.querySelector(':scope>.op-npc');
 o.insertAdjacentHTML('beforeend','<section class="op-lat op-lat-d pa pz" aria-label="'+PAIOL_NOME+'">'+
  '<header class="pa-cab pz-cab"><b>'+PAIOL_NOME+'</b>'+
  '<form class="pz-anota" data-pzanota><input name="t" maxlength="400" autocomplete="off" placeholder="O que aconteceu?" aria-label="O que aconteceu?"><button type="submit">Anotar</button></form></header>'+
  '<button type="button" class="ol-x" data-opith aria-label="fechar o '+PAIOL_NOME+'">✕</button>'+
  '<nav class="pa-nav" role="tablist">'+PA_ABAS.map(function(a){return '<button type="button" role="tab" data-paab="'+a[0]+'">'+a[1]+'</button>';}).join('')+'</nav>'+
  '<div class="ol-c">'+PA_ABAS.map(function(a){return '<div class="pa-pg" data-papg="'+a[0]+'"'+(a[0]==='ini'?' id="pz-ini"':'')+'></div>';}).join('')+'</div></section>'+
  (npc?'':'<aside class="op-npc" aria-live="polite" aria-label="NPC"><div class="on-c"></div></aside>'));
 paAba(PA_AB,true);};
opLatPinta=function(set){var o=document.getElementById('modo-op');if(!o)return;opLatMonta(o);
 var g=o.querySelector('.op-g'),t=g?Math.round(g.getBoundingClientRect().top):76,B=document.body.style;
 if(t>0&&B.getPropertyValue('--ol-t')!==t+'px')B.setProperty('--ol-t',t+'px');
 if(PA_AB==='ag')set('.op-lat-d [data-papg="ag"]',pzAgHTML());
 pzHero();opNpcPinta(set);};
paAba=(function(f0){return function(k,sem){f0(k,sem);
 if(k==='ag'){var p=document.querySelector('#modo-op [data-papg="ag"]');if(p)p.innerHTML=pzAgHTML();}
 if(k==='reg')pzRegPinta();if(k==='ini')pzHero();};})(paAba);

/* ---------- Inicial: o painel do Mural ----------
   Move o #hero-box inteiro (e não só a .vx-hero): as funções do banner procuram "#hero-box .vx-hero"
   e os estilos são escritos para #hero-box, então tudo continua funcionando no painel.
   Um marcador guarda o lugar de origem; latGradeTopo (21) também o devolve à .wrap quando roda. */
var PZ_MARCA=null;
function pzHero(){var pg=document.getElementById('pz-ini'),hb=document.getElementById('hero-box');if(!pg||!hb)return;
 /* fora do Posto, ou com o Templo ou qualquer painel da central aberto (a moldura da central, 43, mede o #hero-box), a peça volta para o lugar de origem */
 var B=document.body.classList;if(!B.contains('op-on')||B.contains('ct-templo')||B.contains('ct-on')||B.contains('ct-painel')||(B.contains('ci-open')&&document.body.dataset.ciTab==='mural')){pzDevolveHero();return;}
 if(hb.parentNode===pg)return;
 if(!PZ_MARCA)PZ_MARCA=document.createComment('hero-box');
 hb.parentNode.insertBefore(PZ_MARCA,hb);pg.appendChild(hb);}
function pzDevolveHero(){var pg=document.getElementById('pz-ini'),hb=document.getElementById('hero-box');
 if(!pg||!hb||hb.parentNode!==pg)return;
 if(PZ_MARCA&&PZ_MARCA.parentNode)PZ_MARCA.parentNode.insertBefore(hb,PZ_MARCA);
 else{var w=document.querySelector('.wrap');if(w)w.insertBefore(hb,w.firstChild);}}
(function(){var l0=latGradeTopo;latGradeTopo=function(){var r=l0.apply(this,arguments);try{pzHero();}catch(e){}return r;};})();
(function(){var ct=null;try{new MutationObserver(function(){var B=document.body.classList,on=[B.contains('ct-templo'),B.contains('ct-on'),B.contains('ct-painel'),B.contains('op-on')].join('|');if(on!==ct){ct=on;try{pzHero();}catch(e){}}}).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}})();
opModo=(function(f0){return function(on){var r=f0.apply(this,arguments);try{if(document.body.classList.contains('op-on'))pzHero();else pzDevolveHero();}catch(e){}return r;};})(opModo);

/* ---------- Agenda do Dia ---------- */
function pzEm(q){return q>=60?Math.floor(q/60)+'h'+String(q%60).padStart(2,'0'):q+' min';}
function pzAgHTML(){var L=[],a=opMin(),nx=-1,h='';try{L=clAgendaHoje();}catch(e){}
 var K={agenda:'agenda',concha:'toque',grade:'grade'};
 L.forEach(function(x,i){if(nx<0&&x.m>=a&&!(x.k==='agenda'&&x.m===0&&/dia/.test(x.h)))nx=i;});
 if(nx>=0){var p=L[nx];h+='<div class="pz-prox"><small>próximo · em '+pzEm(p.m-a)+'</small><b><time>'+esc(p.h)+'</time> '+esc(p.t)+'</b><span>'+K[p.k]+'</span></div>';}
 else if(L.length)h+='<div class="pz-prox pz-fim"><small>agenda de hoje</small><b>nada mais por hoje</b></div>';
 h+='<div class="op-grp"><span class="op-k">'+esc(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'}))+'</span>';
 h+=L.length?'<ol class="pz-ag">'+L.map(function(x,i){return '<li class="'+(i===nx?'pz-agora':(x.m<a&&i!==nx&&!(x.m===0&&/dia/.test(x.h))?'pz-foi':''))+'"><time>'+esc(x.h)+'</time><span>'+esc(x.t)+'</span><small>'+K[x.k]+'</small></li>';}).join('')+'</ol>'
  :'<p class="pa-vz">Nenhum compromisso, toque ou horário registrado para hoje.</p>';
 return h+'</div>';}

/* ---------- Registros ---------- */
function pzDiaTx(d){if(d===hoje())return 'hoje';var p=String(d).split('-');return p.length===3?p[2]+'/'+p[1]:d;}
function pzRegPinta(){var pg=document.querySelector('#modo-op [data-papg="reg"]');if(!pg)return;var R=pzReg(),h='',ult='';
 if(!R.length)h='<p class="pa-vz">Nenhuma anotação ainda. Use o campo “O que aconteceu?” aqui em cima.</p>';
 else{h='<ul class="pz-reg">';R.slice(0,60).forEach(function(r){
   if(r.d!==ult){h+='<li class="pz-dia">'+esc(pzDiaTx(r.d))+'</li>';ult=r.d;}
   h+='<li class="pz-it'+(r.id===PZ_NOVO?' pz-novo':'')+'"><time>'+esc(r.h)+'</time><span>'+esc(r.t)+'</span></li>';});h+='</ul>';}
 pg.innerHTML='<div class="op-grp"><span class="op-k">registros rápidos · '+R.length+'</span>'+h+'</div>';}
function pzAnota(f){var t=(f.t.value||'').trim();if(!t)return;
 var r={id:'z'+Date.now(),d:hoje(),h:hora(),t:t};try{r.tema=clTemaAtual();}catch(e){}
 pzReg().unshift(r);
 try{anota(esc(t),0,false,true);var x=S.log&&S.log[0];if(x){x.man=true;x.pz=1;if(r.tema)x.tema=r.tema;}}catch(e){}
 try{grava();}catch(e){}try{pintaRegDia();}catch(e){}try{clRenderDaily();}catch(e){}
 f.t.value='';PZ_NOVO=r.id;paAba('reg',true);
 setTimeout(function(){var n=document.querySelector('#modo-op .pz-novo');if(n)n.scrollIntoView({block:'nearest',behavior:'smooth'});},30);
 setTimeout(function(){PZ_NOVO=null;var n=document.querySelector('#modo-op .pz-novo');if(n)n.classList.remove('pz-novo');},4000);
 try{var m=document.getElementById('argo-mar');if(m)m._h=null;argoMarPinta();}catch(e){}}
document.addEventListener('submit',function(e){var f=e.target;if(f.matches&&f.matches('#modo-op [data-pzanota]')){e.preventDefault();pzAnota(f);}});

/* ---------- o botão do topo leva o nome novo ---------- */
opTopR=(function(f0){return function(){f0.apply(this,arguments);var b=document.querySelector('#modo-op .op-topr .op-pith');
 if(b){if(b.textContent!==PAIOL_NOME)b.textContent=PAIOL_NOME;b.title=PAIOL_NOME+' · mural, agenda de hoje e registros rápidos';}};})(opTopR);
setTimeout(function(){try{var o=document.getElementById('modo-op');if(o)opLatMonta(o);pzHero();}catch(e){}},0);

/* ---------- Header do Posto: lua (tema claro/escuro) e clima numa pill, na linha "posto de comando · chalé" ---------- */
function pzCeuHTML(){var c=null,h='';try{c=JSON.parse(localStorage.getItem('astro_clima')||'null');}catch(e){}
 var lua='<button type="button" class="pz-lua" data-pzlua aria-label="Alternar modo claro e escuro" title="Alternar modo claro e escuro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></button>';
 var ic='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="9" cy="9" r="3.2"/><path d="M9 2.5v1.6M2.5 9h1.6M4.4 4.4l1.1 1.1M13.6 4.4l-1.1 1.1"/><path d="M11 20.5h7.2a3 3 0 0 0 .2-6 4.3 4.3 0 0 0-8.2 1.2A2.4 2.4 0 0 0 11 20.5z"/></svg>';
 if(c&&c.d&&c.d.current){var t=Math.round(c.d.current.temperature_2m),w='';try{w=LAT_WMO[c.d.current.weather_code]||'';}catch(e){}
  h='<span class="pz-clima" title="Clima">'+ic+'<b>'+t+'°</b><small>'+esc(w)+'</small></span>';}
 else h='<span class="pz-clima pz-sem" title="Clima">'+ic+'<small>sem conexão com o céu</small></span>';
 return lua+'<i class="pz-sep" aria-hidden="true"></i>'+h;}
function pzCeu(){var k=document.querySelector('#modo-op .op-top .op-k');if(!k)return;var p=k.querySelector('.pz-ceu')||document.querySelector('#modo-op .op-top .pz-ceu');
 if(!p){p=document.createElement('span');p.className='pz-ceu';}
 if(p.parentNode!==k||k.lastElementChild!==p)k.appendChild(p);
 var h=pzCeuHTML();if(p._h!==h){p.innerHTML=h;p._h=h;}}
(function(){var p0=opPinta;opPinta=function(){var r=p0.apply(this,arguments);try{pzCeu();}catch(e){}return r;};})();
document.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('[data-pzlua]'))return;e.preventDefault();var t=document.getElementById('tema-ic');if(t)t.click();});
