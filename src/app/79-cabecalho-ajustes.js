/* ======================= Cabeçalho com Ajustes (2026-11-30) =======================
   Pedido do usuário: melhorar o cabeçalho e organizar a personalização num lugar próprio.
   · Um botão "ajustes" no fim do cabeçalho abre um painel com tudo o que é de personalizar:
     tema do app (os três), claro ou escuro, ficha e diário, equivalências e fundo do Mural (Panteão)
     e a extensão do navegador (que sai da barra de navegação).
   · As ações são as mesmas de antes: tema → astro_tema e recarrega (como o tmMenu do 30);
     claro/escuro → #b-tema (como o [data-ohluz] do 44); ficha → #fc-abre; Panteão → panteaoAbre();
     extensão → o mesmo link .op-ext (o arquivo e o aviso de versão nova continuam vindo do opExtHTML).
   · O emblema continua abrindo o seletor rápido de tema, e a lua continua no placar. */

var CAB_TEMAS=[['acampamento','img/acampamento/logo-camp.webp','Acampamento Meio-Sangue','Grécia · a Argo'],
 ['valhala','img/acampamento/vh-emblema-hv-prata.webp','Hotel Valhala','Nórdico · o drakkar'],
 ['egito','img/egito/emblema.svg?v=1','Casa do Brooklyn','Egito · a barca de Rá']];
var CAB_IC={aj:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>'};
function cabTemaAt(){return TV_ON?'valhala':EG_ON?'egito':'acampamento';}
function cabNoite(){return document.documentElement.classList.contains('noite');}

function cabAjBt(){var t=document.querySelector('#modo-op .op-topr');if(!t)return;var b=t.querySelector(':scope>.cab-aj-bt');
 if(!b){b=document.createElement('button');b.type='button';b.className='cab-aj-bt';b.setAttribute('data-cabaj','');b.setAttribute('aria-haspopup','dialog');
  b.title='ajustes: tema, claro ou escuro, ficha, fundo do Mural e extensão';b.innerHTML=CAB_IC.aj+'<span>ajustes</span>';}
 if(t.lastElementChild!==b)t.appendChild(b);
 var ext=t.querySelector('.op-ext');b.classList.toggle('cab-aj-nova',!!(ext&&ext.classList.contains('op-ext-nova')));
 b.setAttribute('aria-expanded',cabAjAberto()?'true':'false');}
opTopR=(function(f0){return function(){var r=f0.apply(this,arguments);try{cabAjBt();}catch(e){}return r;};})(opTopR);
setTimeout(function(){try{cabAjBt();}catch(e){}},0);

function cabAjAberto(){var p=document.getElementById('cab-aj');return !!(p&&!p.hidden);}
function cabAjHTML(){var at=cabTemaAt(),noite=cabNoite(),ext=document.querySelector('#modo-op .op-topr .op-ext');
 var exT=ext?ext.textContent.trim():'',exS=ext?(ext.getAttribute('title')||''):'';
 return '<header><span class="ca-k">posto de comando</span><b>Ajustes</b><button type="button" class="ca-x" data-cabajx aria-label="fechar">×</button></header>'+
  '<section><h5>tema do app</h5><div class="ca-temas">'+CAB_TEMAS.map(function(t){return '<button type="button" data-cabtema="'+t[0]+'"'+(t[0]===at?' class="on" aria-current="true"':'')+'>'+
   '<img src="'+t[1]+'" alt=""><span><b>'+t[2]+'</b><small>'+t[3]+'</small></span>'+(t[0]===at?'<i>em uso</i>':'')+'</button>';}).join('')+'</div></section>'+
  '<section><h5>aparência</h5><div class="ca-seg" role="group" aria-label="claro ou escuro">'+
   '<button type="button" data-cabluz="claro"'+(noite?'':' class="on" aria-pressed="true"')+'>'+TEMA_IC.sol+'claro</button>'+
   '<button type="button" data-cabluz="escuro"'+(noite?' class="on" aria-pressed="true"':'')+'>'+TEMA_IC.lua+'escuro</button></div></section>'+
  '<section><h5>mais</h5><div class="ca-lista">'+
   '<button type="button" data-cabmais="ficha"><b>Ficha e diário</b><small>nome, retrato e registros cifrados</small></button>'+
   '<button type="button" data-cabmais="panteao"><b>Equivalências e fundo do Mural</b><small>os três temas lado a lado e a imagem do Mural</small></button>'+
   (ext?'<button type="button" data-cabmais="ext"'+(ext.classList.contains('op-ext-nova')?' class="ca-nova"':'')+'><b>Extensão do navegador</b><small>'+esc(exS||exT)+'</small></button>':'')+
  '</div></section>';}
function cabAjAbre(){var p=document.getElementById('cab-aj');
 if(!p){p=document.createElement('div');p.id='cab-aj';p.className='cab-aj';p.setAttribute('role','dialog');p.setAttribute('aria-label','Ajustes');p.hidden=true;p.setAttribute('data-notr','');
  document.body.appendChild(p);
  p.addEventListener('click',function(e){var b;
   if(e.target.closest('[data-cabajx]')){cabAjFecha();return;}
   if((b=e.target.closest('[data-cabtema]'))){var k=b.getAttribute('data-cabtema');if(k===cabTemaAt())return;try{localStorage.setItem('astro_tema',k);}catch(z){}location.reload();return;}
   if((b=e.target.closest('[data-cabluz]'))){var quer=b.getAttribute('data-cabluz')==='escuro';if(quer!==cabNoite()){var bt=document.getElementById('b-tema');if(bt){CAB_AJ_PROG=true;try{bt.click();}finally{CAB_AJ_PROG=false;}}}
    setTimeout(function(){try{opTopR();}catch(z){}if(cabAjAberto())p.innerHTML=cabAjHTML();},0);return;}
   if((b=e.target.closest('[data-cabmais]'))){var m=b.getAttribute('data-cabmais');cabAjFecha();
    if(m==='ficha'){var fb=document.getElementById('fc-abre');if(fb)fb.click();}
    else if(m==='panteao'){try{panteaoAbre();}catch(z){}}
    else if(m==='ext'){var a=document.querySelector('#modo-op .op-topr .op-ext');if(a)a.click();}}});}
 p.innerHTML=cabAjHTML();p.hidden=false;cabAjPos();cabAjBt();
 var f=p.querySelector('.ca-temas .on')||p.querySelector('button');if(f)try{f.focus({preventScroll:true});}catch(z){}}
function cabAjPos(){var p=document.getElementById('cab-aj'),b=document.querySelector('#modo-op .op-topr>.cab-aj-bt');if(!p||!b)return;
 var r=b.getBoundingClientRect(),w=p.offsetWidth||360;p.style.top=Math.round(r.bottom+10)+'px';p.style.left=Math.round(Math.max(8,Math.min(window.innerWidth-w-8,r.right-w)))+'px';}
function cabAjFecha(){var p=document.getElementById('cab-aj');if(p&&!p.hidden){p.hidden=true;cabAjBt();var b=document.querySelector('#modo-op .op-topr>.cab-aj-bt');if(b&&p.contains(document.activeElement))try{b.focus();}catch(z){}}}
document.addEventListener('click',function(e){if(!e.target.closest)return;
 if(e.target.closest('[data-cabaj]')){e.preventDefault();if(cabAjAberto())cabAjFecha();else cabAjAbre();return;}
 if(cabAjAberto()&&!CAB_AJ_PROG&&!e.target.closest('#cab-aj'))cabAjFecha();});
var CAB_AJ_PROG=false;
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cabAjAberto())cabAjFecha();});
window.addEventListener('resize',function(){if(cabAjAberto())cabAjPos();});
