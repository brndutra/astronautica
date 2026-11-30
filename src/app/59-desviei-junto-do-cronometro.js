/* ---------- desviei junto do cronômetro: minutos fora do alvo saem da sessão ----------
   O "desviei" sai do verso do Escudo e fica na frente, logo abaixo dos botões do cronômetro.
   Com uma sessão de foco rodando, tocar em "desviei" (ou Alt+D) abre uma linha curta:
   "quantos minutos fora?" com atalhos (1, 2, 5, 10, 15) e um campo livre. Ao confirmar:
   - o tracinho da Cila é anotado como antes (contador do dia, mapa "onde a atenção escapa", fala do guardião);
   - os minutos somam em foco.desv e, quando a sessão é encerrada, saem dos minutos registrados
     (sessão do dia em vxData e o "real" da tarefa do planner, se houver).
   Sem sessão rodando, o toque só anota o tracinho, como sempre foi.
   O "−" tira o último tracinho de hoje e, se ele era desta sessão, devolve os minutos.
   Os minutos de cada tracinho ficam em S.cila.mn[dia] (lista paralela a S.cila.dia[dia]). */
var DSV={aberto:false,v:''};
function dsvFoco(){var f=tdD().foco;return f&&!f.pausaModo?f:null;}
function dsvMnD(hj){var c=ciD();c.mn=c.mn||{};Object.keys(c.mn).forEach(function(k){if(!c.dia[k])delete c.mn[k];});return (c.mn[hj]=c.mn[hj]||[]);}
var dsvMarcaBase=ciMarca;
ciMarca=function(el){
 if(dsvFoco()&&document.body.classList.contains('op-on')&&document.querySelector('#modo-op .op-dsv')){
  DSV.aberto=true;DSV.v='';try{opPinta();}catch(e){}
  setTimeout(function(){var i=document.querySelector('#modo-op [data-dsvin]');if(i)i.focus();},30);return;}
 return dsvAnota(0,el);};
function dsvAnota(min,el){var hj=dHoje(),f=dsvFoco();
 var r=dsvMarcaBase(el);
 var L=dsvMnD(hj),n=(ciD().dia[hj]||[]).length;while(L.length<n-1)L.push(null);
 L.push(min>0?{m:min,f:f?f.id:null}:null);
 if(min>0&&f){f.desv=Math.round(((f.desv||0)+min)*10)/10;try{tdSalva();}catch(e){}}
 try{grava();}catch(e){}DSV.aberto=false;DSV.v='';dsvSolta();try{opPinta();}catch(e){}return r;}
function dsvSolta(){try{var a=document.activeElement;if(a&&a.matches&&a.matches('#modo-op [data-dsvin]'))a.blur();}catch(e){}}
var dsvMenosBase=ciMenos;
ciMenos=function(){var hj=dHoje(),L=(ciD().mn||{})[hj],u=L&&L.length===(ciD().dia[hj]||[]).length?L.pop():null,f=tdD().foco;
 if(u&&f&&u.f===f.id){f.desv=Math.max(0,Math.round(((f.desv||0)-u.m)*10)/10);try{tdSalva();}catch(e){}}
 if(L&&!L.length)delete ciD().mn[hj];
 return dsvMenosBase.apply(this,arguments);};
tdFocoFim=(function(f0){return function(reg){var f=tdD().foco,id=f&&f.id,d=f&&f.desv||0,pi=f?f.pi:-1;var r=f0.apply(this,arguments);
 if(reg&&d>0&&id){var h=hoje();
  try{var v=vxData(),s=(v.sessions||[]).filter(function(x){return x.id==='tdf'+id;})[0];if(s){var era=+s.minutes||0;s.minutes=Math.max(0,Math.round((era-d)*100)/100);s.desv=d;vxSave();
    if(pi>=0){try{var t=plDia(h).top[pi];if(t)t.real=Math.max(0,Math.round(((t.real||0)-Math.min(d,era))*10)/10);}catch(e){}}
    try{dToast(d+' min de desvio descontados da sessão.');}catch(e){}}}catch(e){}
  try{grava();vxRender();}catch(e){}}
 DSV.aberto=false;return r;};})(tdFocoFim);
function dsvHTML(){var n=0;try{n=ciHoje();}catch(e){}var f=dsvFoco();
 var h='<div class="op-dsv"><button type="button" class="op-cila" data-cila title="'+(f?'Saí do alvo: dizer quantos minutos e descontar da sessão':'Anotar um tracinho de desvio')+' (Alt+D)">desviei <em>'+n+'</em></button>'+
  (n?'<button type="button" class="op-cila-menos" data-cilamenos title="tirar o último tracinho de hoje" aria-label="tirar o último tracinho de hoje">−</button>':'')+
  (f&&f.desv?'<span class="op-dsv-t">−'+String(f.desv).replace('.',',')+' min nesta sessão</span>':'')+'</div>';
 if(f&&DSV.aberto)h+='<div class="op-dsv-p" role="group" aria-label="minutos de desvio"><span>quantos minutos fora?</span><div>'+
  [1,2,5,10,15].map(function(m){return '<button type="button" data-dsv="'+m+'">'+m+'</button>';}).join('')+
  '<input data-dsvin type="number" min="1" max="'+Math.ceil(f.dur/60000)+'" inputmode="numeric" placeholder="min" value="'+esc(DSV.v)+'"><button type="button" class="op-pri" data-dsvok>descontar</button><button type="button" data-dsvx aria-label="cancelar">×</button></div></div>';
 return h;}
opFocoHTML=(function(f0){return function(){var h=f0.apply(this,arguments),x=dsvHTML(),i=h.indexOf('<p class="op-hj">');return i>=0?h.slice(0,i)+x+h.slice(i):h+x;};})(opFocoHTML);
/* o verso fica com travei, tarefa chata e ronda */
opVersoHTML=(function(f0){return function(){return f0.apply(this,arguments).replace(/<button type="button" class="op-cila" data-cila[\s\S]*?<\/button>(<button type="button" class="op-cila-menos"[\s\S]*?<\/button>)?/,'');};})(opVersoHTML);
DZ_ACOES.unshift(['[data-dsv],[data-dsvok]','Desvio anotado']);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dsv],[data-dsvok],[data-dsvx]');if(!b)return;e.preventDefault();
 if(b.hasAttribute('data-dsvx')){DSV.aberto=false;DSV.v='';dsvSolta();try{opPinta();}catch(z){}return;}
 var m=b.hasAttribute('data-dsv')?+b.getAttribute('data-dsv'):+(((document.querySelector('#modo-op [data-dsvin]')||{}).value)||0);
 if(!(m>0)){var i=document.querySelector('#modo-op [data-dsvin]');if(i){i.focus();i.classList.add('op-falta-v');}return;}
 dsvAnota(Math.min(m,600),b);});
document.addEventListener('input',function(e){if(e.target.matches&&e.target.matches('#modo-op [data-dsvin]'))DSV.v=e.target.value;});
document.addEventListener('keydown',function(e){if(!(e.target.matches&&e.target.matches('#modo-op [data-dsvin]')))return;
 if(e.key==='Enter'){e.preventDefault();var ok=document.querySelector('#modo-op [data-dsvok]');if(ok)ok.click();}
 else if(e.key==='Escape'){DSV.aberto=false;DSV.v='';e.target.blur();try{opPinta();}catch(z){}}});
