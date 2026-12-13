/* ======================= Cheguei como marco na linha do mar =======================
   O Cheguei sai do cabeçalho e vira um marco na linha do dia, sobre as ondas (53):
     antes da chegada (seg a sex)  um botão "cheguei" no agora, em cima do meridiano;
     depois                        a bandeira na hora da chegada; o título mostra a missão.
   Tocar marca a hora (arChegou, 46), liga o Gabinete e abre a pergunta da missão do dia num balão acima do marco.
   Tocar na bandeira abre o mesmo balão para rever ou trocar a missão. */
var CH_SVG='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4.8 2.6h8l-2.2 2.9 2.2 2.9h-8z" fill="currentColor"/></svg>';
function chMin(hm){var p=String(hm||'').split(':');return +p[0]*60+(+p[1]||0);}
/* chamado pelo lmRail (53): o marco entra na mesma faixa da linha do dia */
function chMarcoHTML(){var D=arHoje(),w=new Date().getDay();
 if(D.ch){var t='chegada '+D.ch+(D.m?' · missão: '+D.m:' · toque para escrever a missão do dia');
  return '<button type="button" class="lm-ch ok'+(D.m?'':' sem-m')+'" data-ch-ver style="left:'+lmPct(chMin(D.ch))+'%" title="'+esc(t)+'" aria-label="'+esc(t)+'">'+CH_SVG+'<b>'+esc(D.ch)+'</b></button>';}
 if(w<1||w>5)return '';
 return '<button type="button" class="lm-ch vai" data-ch-marca style="left:'+lmPct(opMin())+'%" title="marca a hora, liga o Gabinete e pergunta a missão do dia">'+CH_SVG+'<b>cheguei</b></button>';}
/* balão da missão, preso acima do marco */
function chPop(){var p=document.getElementById('ch-pop');if(!p){p=document.createElement('div');p.id='ch-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Missão do dia');p.hidden=true;document.body.appendChild(p);}return p;}
function chPopFecha(){var p=document.getElementById('ch-pop');if(p)p.hidden=true;}
function chPopAbre(){var p=chPop(),D=arHoje(),m=document.querySelector('#argo-mar .lm-ch');
 p.innerHTML='<small>missão do dia · chegada '+esc(D.ch||arAgoraHM())+'</small><b>Qual é a única coisa que, feita hoje, faz o dia valer?</b>'+
  '<input data-ch-mi maxlength="140" placeholder="uma frase, com um verbo no começo" value="'+esc(D.m||'')+'">'+
  '<span class="ch-pb"><button type="button" data-ch-depois>depois</button><button type="button" class="ch-ok" data-ch-ok>guardar</button></span>';
 p.hidden=false;var W=p.offsetWidth,r=m?m.getBoundingClientRect():{left:innerWidth/2,width:0,top:innerHeight-120};
 p.style.left=Math.max(10,Math.min(innerWidth-W-10,r.left+r.width/2-W/2))+'px';p.style.bottom=(innerHeight-r.top+12)+'px';
 var i=p.querySelector('input');i.focus();i.select();}
function chMissaoOk(){var i=document.querySelector('#ch-pop [data-ch-mi]');if(i)arMissaoGrava(i.value);chPopFecha();try{argoMarPinta();}catch(e){}}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
 if(t.closest('[data-ch-marca]')){e.preventDefault();arChegou();try{argoMarPinta();}catch(z){}chPopAbre();return;}
 if(t.closest('[data-ch-ver]')){e.preventDefault();var p=document.getElementById('ch-pop');if(p&&!p.hidden)chPopFecha();else chPopAbre();return;}
 if(t.closest('[data-ch-ok]')){chMissaoOk();return;}
 if(t.closest('[data-ch-depois]')){chPopFecha();return;}
 if(!t.closest('#ch-pop'))chPopFecha();});
document.addEventListener('keydown',function(e){if(!e.target.matches||!e.target.matches('#ch-pop [data-ch-mi]'))return;
 if(e.key==='Enter'){e.preventDefault();chMissaoOk();}else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();chPopFecha();}},true);
