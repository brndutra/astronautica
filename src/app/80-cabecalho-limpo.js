/* ======================= Cabeçalho do Posto mais limpo =======================
   O Cheguei e as bolinhas das áreas saíram do cabeçalho (o cronômetro das áreas mora agora no
   Instrumento de Bordo, junto da faixa DIÁRIO, 60). Fica um só botão de claro/escuro (o do placar).
   No celular, o menu (manual, Painelzinho, extensão, templo) vira um botão "menu" que abre a lista. */
function cabMenuTg(){var t=document.querySelector('#modo-op .op-topr');if(!t)return;var nav=t.querySelector('.op-pill-nav');if(!nav)return;
 var b=t.querySelector('.cab-menu-tg');
 if(!b){b=document.createElement('button');b.type='button';b.className='cab-menu-tg';b.setAttribute('data-cab-menu','');b.setAttribute('aria-label','Abrir o menu');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>menu</span>';}
 if(b.nextElementSibling!==nav)t.insertBefore(b,nav);
 b.setAttribute('aria-expanded',document.body.classList.contains('cab-menu-on')?'true':'false');}
opTopR=(function(f0){return function(){var r=f0.apply(this,arguments);try{cabMenuTg();}catch(e){}return r;};})(opTopR);
setTimeout(function(){try{cabMenuTg();}catch(e){}},0);
document.addEventListener('click',function(e){if(!e.target.closest)return;
 if(e.target.closest('[data-cab-menu]')){e.preventDefault();document.body.classList.toggle('cab-menu-on');cabMenuTg();return;}
 if(document.body.classList.contains('cab-menu-on')){document.body.classList.remove('cab-menu-on');cabMenuTg();}});
