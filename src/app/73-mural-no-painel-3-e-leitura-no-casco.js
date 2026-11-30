/* ======================= Mural no painel 3, Leitura e Palavras no casco (2026-11-30) =======================
   Pedido do usuário:
   · o Mural (a .vx-hero do #hero-box, "uma flecha de cada vez": cartão-postal, em andamento, + nota, + lista, + foto)
     sai do Painelzinho e vira a primeira aba do painel 3 (Mural · Profecia · Gabinete), aberta por padrão;
   · os registradores rápidos de Leitura e de Palavras (52) saem do Painelzinho e vão para o casco, como dois
     mostradores a mais na barra de registros do dia (CR_K, 21), com o mesmo formulário num balão;
   · o Painelzinho fica com os registros de acontecimentos: Dia, Semana e Mês (S.pzReg), mais os Soltos.
   O #hero-box continua sendo o mesmo nó: o host no painel 3 tem o id "pz-ini" (os estilos do 40 valem como antes)
   e, antes de o painel 3 ser repintado, o nó é devolvido ao lugar de origem para não sumir junto com o innerHTML. */

/* ---------- painel 3: aba Mural ---------- */
P3_ABAS=[['mural','Mural']].concat(P3_ABAS.filter(function(a){return a[0]!=='mural';}));
(function(){var a=null;try{a=localStorage.getItem('astro_p3');}catch(e){}P3.aba=(a==='pf'||a==='gab'||a==='mural')?a:'mural';})();
var P3_HB=null;
function p3HB(){return P3_HB||(P3_HB=document.getElementById('hero-box'));}
opEstudoHTML=(function(f0){return function(){
 if(P3.aba!=='mural')return f0.apply(this,arguments);
 var tabs='<div class="p3-abas" role="tablist">'+P3_ABAS.map(function(a){return '<button type="button" role="tab" data-p3aba="'+a[0]+'" aria-selected="'+(P3.aba===a[0])+'"'+(P3.aba===a[0]?' class="on"':'')+'>'+a[1]+'</button>';}).join('')+'</div>';
 return opCab('arco','Mural','uma flecha de cada vez · notas · listas · fotos')+tabs+'<div class="p3-corpo p3-a-mural"><div class="pa-pg p3-mural" id="pz-ini"></div></div>';};})(opEstudoHTML);

/* o host agora está no painel 3: as funções do 54 passam a usar a referência guardada do #hero-box */
pzHero=function(){var pg=document.getElementById('pz-ini'),hb=p3HB();if(!hb)return;
 var B=document.body.classList;if(!pg||!B.contains('op-on')||B.contains('ct-templo')||B.contains('ct-on')||B.contains('ct-painel')){pzDevolveHero();return;}
 if(hb.parentNode===pg)return;
 if(!PZ_MARCA)PZ_MARCA=document.createComment('hero-box');
 if(hb.isConnected&&hb.parentNode&&!PZ_MARCA.parentNode)hb.parentNode.insertBefore(PZ_MARCA,hb);
 pg.appendChild(hb);};
pzDevolveHero=function(){var hb=p3HB();if(!hb)return;var pg=document.getElementById('pz-ini');
 if(hb.isConnected&&!(pg&&hb.parentNode===pg)&&!(hb.parentNode&&hb.parentNode.id==='pz-ini'))return;
 if(PZ_MARCA&&PZ_MARCA.parentNode)PZ_MARCA.parentNode.insertBefore(hb,PZ_MARCA);
 else{var w=document.querySelector('.wrap');if(w)w.insertBefore(hb,w.firstChild);}};
/* antes de repintar: se o painel 3 vai trocar o innerHTML, o mural sai dele; depois volta */
opPinta=(function(f0){return function(){var c=document.querySelector('#modo-op .op-estudo'),hb=p3HB();
 if(c&&hb&&c.contains(hb)){var h=null;try{h=opEstudoHTML();}catch(e){}if(h!==c._h)pzDevolveHero();}
 var r=f0.apply(this,arguments);try{pzHero();}catch(e){}return r;};})(opPinta);
p3Repinta=function(){var c=document.querySelector('#modo-op .op-estudo'),a=document.activeElement;if(c){pzDevolveHero();c._h=null;if(a&&c.contains(a)&&a.tagName==='INPUT')a.blur();}opPinta();};

/* ---------- casco: mostradores de Leitura e Palavras ---------- */
CR_IC.ler='<svg viewBox="0 0 24 24"><path d="M3 6c3-1.5 6-1.5 9 0v13c-3-1.5-6-1.5-9 0zM21 6c-3-1.5-6-1.5-9 0v13c3-1.5 6-1.5 9 0z"/></svg>';
CR_IC.pal='<svg viewBox="0 0 24 24"><path d="M5 19l4.5-13h1L15 19M7 14h7M16.5 9.5h4M18.5 7.5v4"/></svg>';
(function(){var i=-1;CR_K.forEach(function(k,j){if(k[0]==='hab')i=j;});var nv=[['ler','Leitura'],['pal','Palavras']].filter(function(n){return !CR_K.some(function(k){return k[0]===n[0];});});
 if(i<0)CR_K.push.apply(CR_K,nv);else CR_K.splice.apply(CR_K,[i,0].concat(nv));})();
function crLerHoje(){var hj=hoje(),n=0;paReg().forEach(function(r){if(r.d===hj)n+=Math.max(0,(r.pg|0)-(r.de|0));});return n;}
function crPalHoje(){var hj=hoje();return (S.voc||[]).filter(function(v){return v.dt===hj;}).length;}
crVal=(function(f0){return function(k){if(k==='ler'){var n=crLerHoje();return n?'+'+n:'—';}if(k==='pal'){var p=crPalHoje();return p?'+'+p:'—';}return f0.apply(this,arguments);};})(crVal);
function crLerForm(msg){var Lv=paLivros(),R=paReg();
 if(!Lv.length)return '<p>Nenhum livro lendo ou na pilha.</p><div class="cr-row"><button type="button" class="cr-t" data-pavai="ler">abrir a Leitura ↗</button></div>';
 var at=Lv[0],u=R[0];
 return '<p>Registro rápido de leitura'+(crLerHoje()?' · hoje +'+crLerHoje()+' pág.':'')+'</p>'+
  '<form class="cr-f" data-crler><select name="liv" aria-label="livro">'+Lv.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.tit)+(x.st==='pilha'?' (pilha)':'')+'</option>';}).join('')+'</select>'+
  '<div class="cr-row"><input name="pg" type="number" min="0" inputmode="numeric" value="'+(at.at|0||'')+'" placeholder="página'+(at.pag?' (de '+at.pag+')':'')+'" aria-label="parei na página">'+
  '<input name="min" type="number" min="0" inputmode="numeric" placeholder="min" aria-label="minutos"></div>'+
  '<input name="nota" maxlength="200" placeholder="nota ou trecho (opcional)" aria-label="nota ou trecho">'+
  '<button type="submit" class="cr-t">registrar</button></form>'+
  (msg?'<p class="cr-ok">'+esc(msg)+'</p>':u?'<p class="cr-ult">último: '+esc(paDia(u.d))+' · '+esc(u.tit)+' · pág. '+(u.pg|0)+'</p>':'');}
function crPalForm(msg){var V=S.voc||[],Lv=(S.ler||[]).filter(function(x){return x.st==='lendo';});
 return '<p>Palavra nova · '+V.length+' no glossário</p>'+
  '<form class="cr-f" data-crpal><div class="cr-row"><input name="t" maxlength="60" required autocomplete="off" placeholder="palavra" aria-label="palavra">'+
  '<input name="d" maxlength="80" required autocomplete="off" placeholder="sentido" aria-label="sentido"></div>'+
  '<div class="cr-row"><select name="lang" aria-label="idioma">'+paOptIdi(PA_IDI)+'</select>'+
  '<select name="fonte" aria-label="de onde veio"><option value="">de onde veio</option>'+Lv.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.tit)+'</option>';}).join('')+'</select></div>'+
  '<input name="ex" maxlength="120" placeholder="frase de exemplo (opcional)" autocomplete="off" aria-label="frase de exemplo">'+
  '<button type="submit" class="cr-t">guardar palavra</button></form>'+
  (msg?'<p class="cr-ok">'+esc(msg)+'</p>':'')+'<div class="cr-row"><button type="button" class="cr-t" data-pavai="gl">glossário ↗</button></div>';}
crCtl=(function(f0){return function(k){if(k==='ler')return crLerForm(crCtl.msg);if(k==='pal')return crPalForm(crCtl.msg);return f0.apply(this,arguments);};})(crCtl);
function crRepinta(msg,foco){crCtl.msg=msg||'';try{latRegPinta();}catch(e){}crCtl.msg='';
 if(foco)setTimeout(function(){var n=document.querySelector('.cp-reg .cr-pop '+foco);if(n)try{n.focus();}catch(e){}},0);}
document.addEventListener('change',function(e){var s=e.target;if(!s.closest||!s.closest('.cp-reg [data-crler]')||s.name!=='liv')return;
 var x=paLivro(s.value),f=s.form;if(!x||!f)return;f.pg.value=x.at|0||'';f.pg.placeholder='página'+(x.pag?' (de '+x.pag+')':'');});
document.addEventListener('submit',function(e){var f=e.target;if(!f.matches)return;
 if(f.matches('.cp-reg [data-crler]')){e.preventDefault();var x=paLivro(f.liv.value);if(!x)return;
  var de=x.at|0,pg=f.pg.value===''?de:Math.max(0,+f.pg.value||0),mi=Math.max(0,+f.min.value||0),nota=f.nota.value.trim(),fim=false;
  if(x.pag&&pg>x.pag)pg=x.pag;
  x.at=pg;if(x.st!=='lendo'&&x.st!=='lido'){x.st='lendo';if(!x.ini)x.ini=hoje();}
  if(x.pag&&pg>=x.pag&&x.st!=='lido'){x.st='lido';x.fim=hoje();fim=true;try{nvMove(0,2,'Leitura concluída: “'+euEsc(x.tit)+'”.',false,0,0,0);}catch(z){}}
  paReg().unshift({id:'r'+Date.now(),d:hoje(),l:x.id,tit:x.tit,de:de,pg:pg,min:mi||0,nota:nota});
  try{grava();}catch(z){}try{lerPinta();}catch(z){}
  if(document.activeElement)try{document.activeElement.blur();}catch(z){}
  crRepinta(fim?'Livro concluído. Parabéns!':'Registrado: pág. '+pg+(pg>de?' (+'+(pg-de)+')':'')+'.');return;}
 if(f.matches('.cp-reg [data-crpal]')){e.preventDefault();var t=f.t.value.trim(),d=f.d.value.trim();if(!t||!d)return;
  var lg=f.lang.value||'geral';PA_IDI=lg;try{localStorage.setItem('astro_paiol_idi',lg);}catch(z){}
  var o={id:'v'+Date.now(),t:t,d:d,ex:f.ex.value.trim(),classe:'outro',lang:lg,lvl:0,next:null,dt:hoje()};if(f.fonte.value)o.fonte=f.fonte.value;
  (S.voc=S.voc||[]).push(o);
  try{grava();}catch(z){}try{pinta();}catch(z){}try{glPinta();}catch(z){}
  if(document.activeElement)try{document.activeElement.blur();}catch(z){}
  crRepinta('Guardada: '+t+'.','[name=t]');}});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.cp-reg [data-pavai]');if(!t)return;var k=t.getAttribute('data-pavai');
 latRegHTML.aberto='';try{latRegPinta();}catch(z){}try{ctVai('ler');}catch(z){}
 if(k==='gl')setTimeout(function(){var g=document.getElementById('gl-box');if(g)g.scrollIntoView({block:'start',behavior:'smooth'});},250);});

/* ---------- Painelzinho: só registros (Dia, Semana, Mês) e Soltos ---------- */
PA_ABAS=[['dia','Dia'],['sem','Semana'],['mes','Mês'],['sol','Soltos']];
if(!PA_ABAS.some(function(a){return a[0]===PA_AB;}))PA_AB=PA_AB==='reg'?'dia':'dia';
var PZ_DIA=null;
function pzDataMais(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
function pzSemIni(d){var x=new Date(d+'T12:00:00');return pzDataMais(d,-((x.getDay()+6)%7));}
var PZ_DS=['dom','seg','ter','qua','qui','sex','sáb'],PZ_MS=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function pzDiaLongo(d){var x=new Date(d+'T12:00:00');return PZ_DS[x.getDay()]+', '+x.getDate()+'/'+String(x.getMonth()+1).padStart(2,'0');}
function pzItHTML(r){return '<li class="pz-it'+(r.id===PZ_NOVO?' pz-novo':'')+'"><time>'+esc(r.h||'')+'</time><span>'+(r.tipo?'<em class="pz-tp">'+esc(r.tipo)+'</em> ':'')+esc(r.t)+'</span></li>';}
function pzGrupoHTML(R,vz){if(!R.length)return '<p class="pa-vz">'+vz+'</p>';var h='<ul class="pz-reg">',ult='';
 R.forEach(function(r){if(r.d!==ult){h+='<li class="pz-dia">'+esc(r.d===hoje()?'hoje':pzDiaLongo(r.d))+'</li>';ult=r.d;}h+=pzItHTML(r);});return h+'</ul>';}
function pzRegPinta(){var o=document.querySelector('#modo-op>.op-lat-d.pz');if(!o)return;var k=PA_AB,pg=o.querySelector('[data-papg="'+k+'"]');if(!pg||k==='sol')return;
 var R=pzReg(),hj=hoje(),h='';
 if(k==='dia'){var d=PZ_DIA||hj,L=R.filter(function(r){return r.d===d;});
  h='<div class="op-grp"><div class="pz-nav"><button type="button" data-pzd="-1" aria-label="dia anterior">‹</button><b>'+(d===hj?'hoje · ':'')+esc(pzDiaLongo(d))+'</b>'+
   '<button type="button" data-pzd="1" aria-label="próximo dia"'+(d>=hj?' disabled':'')+'>›</button>'+(d!==hj?'<button type="button" class="pz-hj" data-pzd="0">hoje</button>':'')+'</div>'+
   '<span class="op-k">acontecimentos · '+L.length+'</span>'+(L.length?'<ul class="pz-reg">'+L.map(pzItHTML).join('')+'</ul>':'<p class="pa-vz">'+(d===hj?'Nada anotado hoje. Use o campo “O que aconteceu?” aqui em cima.':'Nada anotado neste dia.')+'</p>')+'</div>';}
 else if(k==='sem'){var a=pzSemIni(hj),z=pzDataMais(a,6),Ls=R.filter(function(r){return r.d>=a&&r.d<=z;}),n=[0,0,0,0,0,0,0];
  Ls.forEach(function(r){var i=Math.round((new Date(r.d+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);if(i>=0&&i<7)n[i]++;});var mx=Math.max.apply(null,n)||1;
  h='<div class="op-grp"><span class="op-k">semana · '+esc(pzDiaLongo(a).split(', ')[1])+' a '+esc(pzDiaLongo(z).split(', ')[1])+' · '+Ls.length+' registros</span>'+
   '<div class="pz-barras">'+n.map(function(v,i){var d=pzDataMais(a,i);return '<button type="button" class="'+(d===hj?'hj':'')+(d>hj?' fut':'')+'" data-pzir="'+d+'" title="'+esc(pzDiaLongo(d))+' · '+v+'"'+(d>hj?' disabled':'')+'><i style="height:'+Math.round(v/mx*100)+'%"></i><small>'+PZ_DS[(i+1)%7]+'</small><b>'+(v||'')+'</b></button>';}).join('')+'</div>'+
   pzGrupoHTML(Ls,'Nada anotado nesta semana.')+'</div>';}
 else if(k==='mes'){var m=hj.slice(0,7),Lm=R.filter(function(r){return String(r.d).slice(0,7)===m;}),cnt={};Lm.forEach(function(r){cnt[r.d]=(cnt[r.d]||0)+1;});
  var p1=m+'-01',x=new Date(p1+'T12:00:00'),off=(x.getDay()+6)%7,nd=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(),cel='';
  for(var i=0;i<off;i++)cel+='<span></span>';
  for(var j=1;j<=nd;j++){var dd=m+'-'+String(j).padStart(2,'0'),c=cnt[dd]||0;cel+='<button type="button" class="'+(dd===hj?'hj ':'')+(c?'tem':'')+'" data-pzir="'+dd+'"'+(dd>hj?' disabled':'')+' title="'+c+' registro'+(c===1?'':'s')+'" style="--n:'+Math.min(c,5)+'"><small>'+j+'</small></button>';}
  h='<div class="op-grp"><span class="op-k">'+PZ_MS[x.getMonth()]+' · '+Lm.length+' registros em '+Object.keys(cnt).length+' dias</span>'+
   '<div class="pz-cal"><i>s</i><i>t</i><i>q</i><i>q</i><i>s</i><i>s</i><i>d</i>'+cel+'</div>'+pzGrupoHTML(Lm.slice(0,40),'Nada anotado neste mês.')+'</div>';}
 pg.innerHTML=h;}
paAba=(function(f0){return function(k,sem){if(k==='reg'||k==='ini'||k==='ler'||k==='pal')k='dia';f0(k,sem);if(k==='dia'||k==='sem'||k==='mes')pzRegPinta();};})(paAba);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#modo-op>.op-lat-d.pz [data-pzd],#modo-op>.op-lat-d.pz [data-pzir]');if(!t)return;var d=t.dataset,hj=hoje();
 if(d.pzir){PZ_DIA=d.pzir===hj?null:d.pzir;paAba('dia',true);return;}
 var n=+d.pzd;PZ_DIA=n===0?null:pzDataMais(PZ_DIA||hj,n);if(PZ_DIA&&PZ_DIA>=hj)PZ_DIA=null;pzRegPinta();});
/* ao anotar, volta para hoje (o 54 abre a aba 'reg', que agora é 'dia') */
pzAnota=(function(f0){return function(){PZ_DIA=null;return f0.apply(this,arguments);};})(pzAnota);
/* o botão do topo: nome e dica novos */
opTopR=(function(f0){return function(){f0.apply(this,arguments);var b=document.querySelector('#modo-op .op-topr .op-pith');if(b)b.title=PAIOL_NOME+' · registros do dia, da semana e do mês';};})(opTopR);
/* remonta o Painelzinho com as abas novas, caso o 54 já o tenha montado */
setTimeout(function(){try{var o=document.getElementById('modo-op'),v=o&&o.querySelector(':scope>.op-lat-d.pz');if(v&&!v.querySelector('[data-papg="dia"]')){v.remove();opLatMonta(o);}pzHero();}catch(e){}},0);
/* no celular o casco rola de lado (#rod-reg com overflow) e o balão, posto pelo offsetLeft, ficava fora da tela ou
   cortado: em tela estreita ele vira fixo, com a largura da tela, logo acima do casco */
function crPopEncaixa(){var pp=document.querySelector('.cp-reg .cr-pop');if(!pp)return;
 if(window.innerWidth>1000){pp.classList.remove('cr-pop-fixo');return;}
 var r=document.querySelector('.cp-reg'),rr=r&&r.getBoundingClientRect();if(!rr)return;
 pp.classList.add('cr-pop-fixo');pp.style.setProperty('left','8px','important');pp.style.setProperty('top',Math.max(8,rr.top-pp.offsetHeight-8)+'px','important');}
latRegPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{crPopEncaixa();}catch(e){}return r;};})(latRegPinta);
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.cp-reg [data-cr-pop]'))setTimeout(crPopEncaixa,0);},true);
