/* ======================= Paiol: o painel lateral do Posto (antes "Píthos") =======================
   Nome canônico: "Paiol" (no código: PAIOL_NOME, prefixo pa-; a classe body.op-pithos e o botão [data-opith] continuam).
   É o mesmo componente nos três temas; só o rótulo muda (PAIOL_ROTULO e a linha no Panteão):
   Grego · Porão da Argo, Nórdico · Arca do Drakkar, Egípcio · Cofre da Barca de Rá.
   Abre AO LADO do convés: o barco (convés e casco) encolhe pela direita, como já faz com o NPC (44 e 32),
   e o mar do rodapé continua na largura toda. Fica aberto até o ✕ ou o Esc (com tela larga, clicar no barco
   não fecha mais, porque o Paiol não cobre nada). Lembra se estava aberto e qual aba estava.
   Abas (registros rápidos):
   · Captura: o que o Píthos já tinha (despejo, saída, próximos de hoje, bandeira e flechas: opLadoHTML do 22 e do 24).
   · Leitura: registro rápido da Eumátheia (S.ler, 19): livro, página em que parou, minutos e nota.
     A página atualiza o livro; cada registro vai para S.lerReg, que aparece na aba Leitura do templo.
   · Palavras: palavra nova, sentido, idioma (os idiomas do painel de línguas, 04, ou "geral") e o livro de onde veio.
     Vai para o banco de vocabulário S.voc (com a revisão espaçada do 04). O Glossário geral, na aba Leitura do
     templo, mostra todas as palavras, com filtro por idioma e busca. */
var PAIOL_NOME='Paiol';
var PAIOL_ROTULO={grego:'Porão da Argo',nordico:'Arca do Drakkar',egipcio:'Cofre da Barca de Rá'};
function paRotulo(){return TV_ON?PAIOL_ROTULO.nordico:EG_ON?PAIOL_ROTULO.egipcio:PAIOL_ROTULO.grego;}
var PA_ABAS=[['cap','Captura'],['ler','Leitura'],['pal','Palavras']];
var PA_AB='cap';try{var pa0=localStorage.getItem('astro_paiol_aba');if(pa0&&PA_ABAS.some(function(a){return a[0]===pa0;}))PA_AB=pa0;}catch(e){}

/* os registros de leitura passam a ser guardados com o resto */
(function(){var n0=normaliza;normaliza=function(p){var b=n0(p);b.lerReg=(p&&Array.isArray(p.lerReg))?p.lerReg:[];return b;};})();
/* o estado já foi lido (19) antes deste arquivo: recupera os registros que o normaliza antigo deixou de fora */
(function(){try{var r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&Array.isArray(r.lerReg)&&!Array.isArray(S.lerReg))S.lerReg=r.lerReg;}catch(e){}})();
function paReg(){return (S.lerReg=Array.isArray(S.lerReg)?S.lerReg:[]);}

/* o Panteão ganha a linha do Paiol */
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[2])return;var g=PANTEAO[2][1];
 if(g.some(function(r){return r[0]===PAIOL_NOME;}))return;
 g.unshift([PAIOL_NOME,PAIOL_ROTULO.grego,PAIOL_ROTULO.nordico,PAIOL_ROTULO.egipcio,'painel ao lado do convés · captura, registro de leitura e palavras novas']);})();

/* "geral" é o idioma das palavras do glossário que não são de um idioma registrado */
langNome=(function(f0){return function(id){return id==='geral'?'geral':f0(id);};})(langNome);
function paOptIdi(sel){return (S.langs||[]).map(function(l){return '<option value="'+l.id+'"'+(l.id===sel?' selected':'')+'>'+esc(l.nome)+'</option>';}).join('')+
 '<option value="geral"'+(sel==='geral'||!(S.langs||[]).length?' selected':'')+'>geral (glossário)</option>';}
function paLivros(){var L=S.ler||[];return L.filter(function(x){return x.st==='lendo';}).concat(L.filter(function(x){return x.st==='pilha';}));}
function paLivro(id){return (S.ler||[]).filter(function(x){return x.id===id;})[0]||null;}
function paDia(d){if(!d)return '';var p=String(d).split('-');return p.length===3?p[2]+'/'+p[1]:d;}

/* ---------- montagem: cabeçalho com o nome, abas e as três páginas ---------- */
opLatMonta=function(o){if(o.querySelector(':scope>.op-lat-d'))return;
 o.insertAdjacentHTML('beforeend','<section class="op-lat op-lat-d pa" aria-label="'+PAIOL_NOME+'">'+
  '<header class="pa-cab"><span class="pa-k">'+PAIOL_NOME+'</span><b>'+esc(paRotulo())+'</b></header>'+
  '<button type="button" class="ol-x" data-opith aria-label="fechar o '+PAIOL_NOME+'">✕</button>'+
  '<nav class="pa-nav" role="tablist">'+PA_ABAS.map(function(a){return '<button type="button" role="tab" data-paab="'+a[0]+'">'+a[1]+'</button>';}).join('')+'</nav>'+
  '<div class="ol-c">'+PA_ABAS.map(function(a){return '<div class="pa-pg" data-papg="'+a[0]+'"></div>';}).join('')+'</div></section>'+
  '<aside class="op-npc" aria-live="polite" aria-label="NPC"><div class="on-c"></div></aside>');
 paAba(PA_AB,true);};
opLatPinta=function(set){var o=document.getElementById('modo-op');if(!o)return;opLatMonta(o);
 var g=o.querySelector('.op-g'),t=g?Math.round(g.getBoundingClientRect().top):76,B=document.body.style;
 if(t>0&&B.getPropertyValue('--ol-t')!==t+'px')B.setProperty('--ol-t',t+'px');
 set('.op-lat-d [data-papg="cap"]',opLadoHTML());opNpcPinta(set);};
function paAba(k,sem){var o=document.querySelector('#modo-op>.op-lat-d');if(!o)return;PA_AB=k;
 try{localStorage.setItem('astro_paiol_aba',k);}catch(e){}
 Array.prototype.forEach.call(o.querySelectorAll('[data-paab]'),function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-paab')===k));});
 Array.prototype.forEach.call(o.querySelectorAll('[data-papg]'),function(p){p.hidden=p.getAttribute('data-papg')!==k;});
 if(k==='ler')paLerPinta();if(k==='pal')paPalPinta();
 if(!sem){var f=o.querySelector('[data-papg="'+k+'"] input:not([type=number]),[data-papg="'+k+'"] select');if(f&&k!=='cap')setTimeout(function(){try{f.focus();}catch(z){}},0);}}

/* ---------- aba Leitura ---------- */
function paLerPinta(msg){var pg=document.querySelector('#modo-op [data-papg="ler"]');if(!pg)return;var Lv=paLivros(),R=paReg();
 var h='<div class="op-grp"><span class="op-k">registro rápido de leitura · Eumátheia</span>';
 if(!Lv.length)h+='<p class="pa-vz">Nenhum livro lendo ou na pilha. Cadastre na aba Leitura do templo.</p><button type="button" class="pa-lk" data-pavai="ler">abrir a Leitura ↗</button>';
 else{var at=Lv[0];
  h+='<form class="pa-f" data-paler><label class="pa-l"><small>livro</small><select name="liv">'+Lv.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.tit)+(x.st==='pilha'?' (na pilha)':'')+'</option>';}).join('')+'</select></label>'+
   '<div class="pa-dup"><label class="pa-l"><small data-papgd>parei na página'+(at.pag?' (de '+at.pag+')':'')+'</small><input name="pg" type="number" min="0" inputmode="numeric" value="'+(at.at|0||'')+'" placeholder="'+(at.at|0)+'"></label>'+
   '<label class="pa-l"><small>minutos</small><input name="min" type="number" min="0" inputmode="numeric" placeholder="opcional"></label></div>'+
   '<label class="pa-l"><small>nota ou trecho</small><input name="nota" maxlength="200" placeholder="opcional"></label>'+
   '<button type="submit">registrar</button></form>';}
 if(msg)h+='<p class="pa-ok">'+esc(msg)+'</p>';
 h+='</div><div class="op-grp"><span class="op-k">últimos registros</span><ul class="pa-ls">'+(R.slice(0,4).map(function(r){
   return '<li><b>'+esc(paDia(r.d))+'</b><span>'+esc(r.tit)+' · pág. '+(r.pg|0)+(r.min?' · '+r.min+' min':'')+(r.nota?'<em>'+esc(r.nota)+'</em>':'')+'</span></li>';}).join('')||'<li class="op-vz">nenhum registro ainda</li>')+'</ul>'+
  (R.length?'<button type="button" class="pa-lk" data-pavai="ler">ver tudo na Leitura do templo ↗</button>':'')+'</div>';
 pg.innerHTML=h;}
document.addEventListener('change',function(e){var s=e.target;if(!s.closest||!s.closest('#modo-op [data-paler]')||s.name!=='liv')return;
 var x=paLivro(s.value),f=s.form;if(!x||!f)return;f.pg.value=x.at|0||'';f.pg.defaultValue=f.pg.value;f.pg.placeholder=x.at|0;var d=f.querySelector('[data-papgd]');if(d)d.textContent='parei na página'+(x.pag?' (de '+x.pag+')':'');});

/* a Leitura do templo mudou um livro: o Paiol relê os livros, a não ser que você esteja digitando nele */
function paRefresca(){var o=document.querySelector('#modo-op>.op-lat-d'),a=document.activeElement;if(!o)return;
 ['ler','pal'].forEach(function(k){var pg=o.querySelector('[data-papg="'+k+'"]');if(!pg||pg.hidden||(a&&pg.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)))return;
  try{if(k==='ler')paLerPinta();else paPalPinta();}catch(e){}});}
/* ---------- aba Palavras ---------- */
function paPalPinta(msg){var pg=document.querySelector('#modo-op [data-papg="pal"]');if(!pg)return;var V=S.voc||[],Lv=(S.ler||[]).filter(function(x){return x.st==='lendo';});
 var h='<div class="op-grp"><span class="op-k">palavra nova · glossário e idiomas</span><form class="pa-f" data-papal>'+
  '<div class="pa-dup"><label class="pa-l"><small>palavra</small><input name="t" maxlength="60" required autocomplete="off"></label>'+
  '<label class="pa-l"><small>sentido</small><input name="d" maxlength="80" required autocomplete="off"></label></div>'+
  '<div class="pa-dup"><label class="pa-l"><small>idioma</small><select name="lang">'+paOptIdi(PA_IDI)+'</select></label>'+
  '<label class="pa-l"><small>de onde veio</small><select name="fonte"><option value="">—</option>'+Lv.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.tit)+'</option>';}).join('')+'</select></label></div>'+
  '<label class="pa-l"><small>frase de exemplo</small><input name="ex" maxlength="120" placeholder="opcional" autocomplete="off"></label>'+
  '<button type="submit">guardar palavra</button></form>'+(msg?'<p class="pa-ok">'+esc(msg)+'</p>':'')+'</div>'+
  '<div class="op-grp"><span class="op-k">últimas palavras · '+V.length+' no glossário</span><ul class="pa-ls">'+(V.slice(-5).reverse().map(function(v){
   return '<li><b>'+esc(v.t)+'</b><span>'+esc(v.d)+' · '+esc(langNome(v.lang))+'</span></li>';}).join('')||'<li class="op-vz">nenhuma palavra ainda</li>')+'</ul>'+
  '<button type="button" class="pa-lk" data-pavai="gl">abrir o glossário ↗</button></div>';
 pg.innerHTML=h;}
var PA_IDI='';try{PA_IDI=localStorage.getItem('astro_paiol_idi')||'';}catch(e){}

/* ---------- gravação ---------- */
document.addEventListener('submit',function(e){var f=e.target;if(!f.matches)return;
 if(f.matches('#modo-op [data-paler]')){e.preventDefault();var x=paLivro(f.liv.value);if(!x)return;
  var pg=(f.pg.value===''||f.pg.value===f.pg.defaultValue)?(x.at|0):Math.max(0,+f.pg.value||0),mi=Math.max(0,+f.min.value||0),nota=f.nota.value.trim(),de=x.at|0,fim=false;
  if(x.pag&&pg>x.pag)pg=x.pag;
  x.at=pg;if(x.st!=='lendo'&&x.st!=='lido'){x.st='lendo';if(!x.ini)x.ini=hoje();}
  if(x.pag&&pg>=x.pag&&x.st!=='lido'){x.st='lido';x.fim=hoje();fim=true;try{nvMove(0,2,'Leitura concluída: “'+euEsc(x.tit)+'”.',false,0,0,0);}catch(z){}}
  paReg().unshift({id:'r'+Date.now(),d:hoje(),l:x.id,tit:x.tit,de:de,pg:pg,min:mi||0,nota:nota});
  try{grava();}catch(z){}try{lerPinta();}catch(z){}
  paLerPinta(fim?'Livro concluído. Parabéns!':'Registrado: pág. '+pg+(pg>de?' (+'+(pg-de)+')':'')+'.');return;}
 if(f.matches('#modo-op [data-papal]')){e.preventDefault();var t=f.t.value.trim(),d=f.d.value.trim();if(!t||!d)return;
  var lg=f.lang.value||'geral';PA_IDI=lg;try{localStorage.setItem('astro_paiol_idi',lg);}catch(z){}
  var o={id:'v'+Date.now(),t:t,d:d,ex:f.ex.value.trim(),classe:'outro',lang:lg,lvl:0,next:null,dt:hoje()};if(f.fonte.value)o.fonte=f.fonte.value;
  (S.voc=S.voc||[]).push(o);
  try{grava();}catch(z){}try{pinta();}catch(z){}try{glPinta();}catch(z){}
  paPalPinta('Guardada: '+t+'.');var n=document.querySelector('#modo-op [data-papal] [name=t]');if(n)n.focus();}});

/* ---------- abas, atalhos e o abre/fecha ---------- */
var PA_ALVO=null;
document.addEventListener('click',function(e){PA_ALVO=e.target;var t=e.target.closest&&e.target.closest('#modo-op [data-paab],#modo-op [data-pavai]');if(!t)return;
 if(t.hasAttribute('data-paab')){paAba(t.getAttribute('data-paab'));return;}
 var k=t.getAttribute('data-pavai');try{ctVai('ler');}catch(z){}
 if(k==='gl')setTimeout(function(){var g=document.getElementById('gl-box');if(g)g.scrollIntoView({block:'start',behavior:'smooth'});},250);},true);
document.addEventListener('keydown',function(){PA_ALVO=null;},true);
opPithos=(function(f0){return function(on){
 /* com tela larga o Paiol fica ao lado: um clique fora (no barco) não fecha; só o ✕, o botão do topo ou o Esc */
 if(!on&&PA_ALVO&&window.innerWidth>=1100&&!(PA_ALVO.closest&&PA_ALVO.closest('[data-opith]')))return;
 f0(on);try{localStorage.setItem('astro_paiol_on',on?'1':'');}catch(e){}
 if(on){paAba(PA_AB,true);setTimeout(function(){try{window.dispatchEvent(new Event('resize'));}catch(z){}},300);}};})(opPithos);
(function(){var on='';try{on=localStorage.getItem('astro_paiol_on');}catch(e){}if(on&&window.innerWidth>=1100)document.body.classList.add('op-pithos');})();

/* o botão do topo leva o nome do tema */
opTopR=(function(f0){return function(){f0.apply(this,arguments);var b=document.querySelector('#modo-op .op-topr .op-pith');
 if(b){var r=paRotulo();if(b.textContent!==r)b.textContent=r;b.title=PAIOL_NOME+' · captura, leitura e palavras';b.setAttribute('aria-expanded',String(document.body.classList.contains('op-pithos')));}};})(opTopR);

/* ---------- na aba Leitura do templo: histórico dos registros e o Glossário geral ---------- */
var GL_IDI='todos',GL_Q='';
function glLista(){var V=(S.voc||[]).map(function(v,i){return {v:v,i:i};}),q=GL_Q.toLowerCase();
 V=V.filter(function(o){return (GL_IDI==='todos'||(o.v.lang||'geral')===GL_IDI)&&(!q||(o.v.t+' '+o.v.d+' '+(o.v.ex||'')).toLowerCase().indexOf(q)>=0);});
 V.sort(function(a,b){return String(a.v.t).localeCompare(String(b.v.t),'pt');});
 return V.map(function(o){var v=o.v,lv=v.fonte?paLivro(v.fonte):null;
  return '<li><b>'+euEsc(v.t)+'</b><span>'+euEsc(v.d)+(v.ex?'<em>'+euEsc(v.ex)+'</em>':'')+'</span><small>'+euEsc(langNome(v.lang||'geral'))+(lv?' · '+euEsc(lv.tit):'')+'</small></li>';}).join('')||'<li class="gl-vz">nenhuma palavra'+(q||GL_IDI!=='todos'?' com esse filtro':' ainda: guarde a primeira pelo Paiol')+'</li>';}
function glPinta(){var b=document.getElementById('gl-box');if(!b)return;var l=b.querySelector('.gl-l');if(l)l.innerHTML=glLista();var n=b.querySelector('.gl-n');if(n)n.textContent=(S.voc||[]).length;}
lerPinta=(function(f0){return function(){f0.apply(this,arguments);paRefresca();var pg=document.querySelector('[data-eupg="ler"]');if(!pg)return;var R=paReg();
 var idi=[['todos','todos os idiomas']].concat((S.langs||[]).map(function(l){return [l.id,l.nome];})).concat([['geral','geral']]);
 pg.insertAdjacentHTML('beforeend','<div class="eu-box pa-reg"><h3>Registros de leitura <small>pelo '+PAIOL_NOME+'</small></h3>'+(R.length?'<ul class="pa-hist">'+R.slice(0,20).map(function(r){
   return '<li><b>'+euEsc(paDia(r.d))+'</b><span>'+euEsc(r.tit)+' · pág. '+(r.de|0)+' → '+(r.pg|0)+(r.min?' · '+r.min+' min':'')+(r.nota?'<em>'+euEsc(r.nota)+'</em>':'')+'</span></li>';}).join('')+'</ul>':'<p class="eu-mut">os registros rápidos feitos no '+PAIOL_NOME+' aparecem aqui</p>')+'</div>'+
  '<div class="eu-box gl-box" id="gl-box"><h3>Glossário geral <small><span class="gl-n">'+(S.voc||[]).length+'</span> palavras · ligado aos idiomas das Instruções</small></h3>'+
  '<div class="gl-fl"><select data-glidi aria-label="idioma">'+idi.map(function(x){return '<option value="'+euEsc(x[0])+'"'+(x[0]===GL_IDI?' selected':'')+'>'+euEsc(x[1])+'</option>';}).join('')+'</select>'+
  '<input type="search" data-glq placeholder="buscar palavra ou sentido" value="'+euEsc(GL_Q)+'"></div><ul class="gl-l">'+glLista()+'</ul></div>');};})(lerPinta);
document.addEventListener('input',function(e){var t=e.target;if(t.matches&&t.matches('[data-glq]')){GL_Q=t.value;glPinta();}});
document.addEventListener('change',function(e){var t=e.target;if(t.matches&&t.matches('[data-glidi]')){GL_IDI=t.value;glPinta();}});
