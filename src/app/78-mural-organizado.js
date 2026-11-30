/* ======================= Mural organizado (2026-11-30) =======================
   Pedido do usuário, sobre a aba Mural do painel 3:
   · o quadro "Em andamento" fica preso na base do Mural, logo acima do rodapé do cartão;
   · clicar nele não abre mais o histórico sozinho: o histórico ganha um botão próprio;
   · as notas, listas e fotos (S.pins) ficam num quadro de verdade (cortiça, tábuas ou papiro, por tema),
     alinhadas em colunas, cada uma com a sua tacha; arrastar uma nota agora troca a ordem no quadro;
   · abas e botões mais compactos, para sobrar espaço para o mural.
   Nada muda nos dados: os campos do Em andamento, as notas, as listas e as fotos são os mesmos nós e as mesmas
   funções (pintaOrb, pinsPinta, omHistAbre). Fora do painel 3 (Painelzinho), o Em andamento volta ao lugar antigo. */

/* ---------- a vaga do Em andamento, no fim do cartão do painel 3 ---------- */
opEstudoHTML=(function(f0){return function(){var h=f0.apply(this,arguments);
 if(P3.aba!=='mural')return h;return h+'<section class="p3-andam" id="p3-andam" aria-label="em andamento"></section>';};})(opEstudoHTML);

function muNoMural(){var hb=p3HB(),s=document.getElementById('p3-andam');
 return !!(s&&hb&&hb.parentNode&&hb.parentNode.id==='pz-ini'&&document.body.classList.contains('op-on'));}
function muFocoNoAndam(){var a=document.activeElement,w=document.getElementById('orb-mural');return !!(a&&w&&w.contains(a)&&a.tagName==='INPUT');}
function muHistBt(w){if(!w||w.querySelector(':scope>.om-hist-bt'))return;
 var b=document.createElement('button');b.type='button';b.className='om-hist-bt';b.setAttribute('data-omhist','');b.title='histórico do Em andamento';
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4.5v4h4M12 7.5V12l3 2"/></svg>histórico';
 var k=w.querySelector(':scope>.om-k');if(k)k.insertAdjacentElement('afterend',b);else w.insertBefore(b,w.firstChild);}

rodRearruma=(function(f0){return function(){var w=document.getElementById('orb-mural'),orb=document.getElementById('orbp');
 if(!muNoMural()||!w||!orb){var x=f0.apply(this,arguments);try{muHistBt(document.getElementById('orb-mural'));if(muNoMural())rodRearruma();}catch(e){}return x;}
 var s=document.getElementById('p3-andam');if(w.parentNode!==s)s.appendChild(w);if(orb.parentNode!==w)w.appendChild(orb);muHistBt(w);
 var vel=document.querySelector('#hero-box > .bn-rod > .br-orb');if(vel&&!vel.querySelector('#orbp'))vel.remove();
 try{rodPanPoe();}catch(e){}};})(rodRearruma);

/* antes de o painel 3 trocar o miolo, o Em andamento volta para dentro do mural (senão some junto) */
pzDevolveHero=(function(f0){return function(){var w=document.getElementById('orb-mural');
 if(w&&w.closest('.p3-andam')&&!muFocoNoAndam()){var v=document.querySelector('#hero-box .vx-hero.bn2 .bn-id');if(v)v.appendChild(w);}
 return f0.apply(this,arguments);};})(pzDevolveHero);
opPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{if(muNoMural())rodRearruma();}catch(e){}return r;};})(opPinta);

/* ---------- histórico só pelo botão ---------- */
var MU_HIST=false;
window.addEventListener('pointerdown',function(e){MU_HIST=!!(e.target.closest&&e.target.closest('[data-omhist]'));},true);
window.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')MU_HIST=!!(e.target.closest&&e.target.closest('[data-omhist]'));},true);
omHistAbre=(function(f0){return function(){if(!MU_HIST)return;MU_HIST=false;return f0.apply(this,arguments);};})(omHistAbre);

/* ---------- quadro: arrastar uma nota troca a ordem ---------- */
document.addEventListener('pointerdown',function(e){var pe=e.target.closest&&e.target.closest('#pz-ini .cp-pins>.cp-pin');if(!pe||e.button>0)return;
 if(e.target.closest('[data-pin-del],[data-pin-ck],[data-pin-add]'))return;
 var txt=e.target.closest('[data-pin-txt]');if(txt&&document.activeElement===txt)return;
 e.stopPropagation();e.preventDefault();
 var L=pe.parentNode,x0=e.clientX,y0=e.clientY,mov=false,ph=null;
 function alvo(x,y){var M=null;[].forEach.call(L.children,function(n){if(n===pe||n===ph)return;var r=n.getBoundingClientRect();
  if(x>=r.left-6&&x<=r.right+6&&y>=r.top-6&&y<=r.bottom+6)M={n:n,antes:x<r.left+r.width/2};});return M;}
 function mv(ev){var dx=ev.clientX-x0,dy=ev.clientY-y0;if(!mov&&Math.abs(dx)+Math.abs(dy)<6)return;
  if(!mov){mov=true;ph=document.createElement('div');ph.className='cp-pin-vaga';ph.style.height=pe.offsetHeight+'px';
   pe.style.setProperty('--ax',pe.offsetLeft+'px');pe.style.setProperty('--ay',pe.offsetTop+'px');pe.style.setProperty('--aw',pe.offsetWidth+'px');
   L.insertBefore(ph,pe.nextSibling);pe.classList.add('arrasta');}
  pe.style.translate=dx+'px '+dy+'px';var A=alvo(ev.clientX,ev.clientY);
  if(A){var ref=A.antes?A.n:A.n.nextSibling;if(ref!==ph&&ph.nextSibling!==ref)L.insertBefore(ph,ref);}}
 function up(){document.removeEventListener('pointermove',mv,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',up,true);
  if(!mov){if(txt){txt.focus();var sel=window.getSelection();if(sel){var rg=document.createRange();rg.selectNodeContents(txt);rg.collapse(false);sel.removeAllRanges();sel.addRange(rg);}}return;}
  pe.classList.remove('arrasta');pe.style.translate='';['--ax','--ay','--aw'].forEach(function(k){pe.style.removeProperty(k);});L.insertBefore(pe,ph);ph.remove();
  var ids=[].map.call(L.querySelectorAll(':scope>.cp-pin'),function(n){return n.dataset.pin;}),P=pinsD();
  P.sort(function(a,b){return ids.indexOf(a.id)-ids.indexOf(b.id);});
  /* o clique que fecha o arrasto não deve marcar nada */
  var k=function(ev){window.removeEventListener('click',k,true);ev.stopPropagation();ev.preventDefault();};
  window.addEventListener('click',k,true);setTimeout(function(){window.removeEventListener('click',k,true);},60);
  grava();pinsPinta.forca=true;pinsPinta();}
 document.addEventListener('pointermove',mv,true);document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);},true);

/* quadro vazio: um convite no lugar do nada */
pinsPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{var L=document.querySelector('#pz-ini .cp-pins');
 if(L){var n=L.querySelectorAll(':scope>.cp-pin').length;L.setAttribute('data-n',n);L.classList.toggle('mu-vazio',!n);}}catch(e){}return r;};})(pinsPinta);
