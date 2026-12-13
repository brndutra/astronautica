/* ---------- "só 5 minutos" no Posto começa na hora ----------
   No Posto, o botão do Escudo chamava tdSo5, que abre o aviso do Toby ("qual é o menor primeiro passo?" com
   começar / agora não) e só começava depois do segundo toque. No Posto o toque já é a decisão: começa os 5 minutos
   direto, com o nome da primeira tarefa aberta do dia, se houver. Fora do Posto o aviso continua igual. */
tdSo5=(function(f0){return function(){if(!document.body.classList.contains('op-on'))return f0.apply(this,arguments);
 var i=-1,alvo='';try{var x=plDia(hoje());i=x.top.findIndex(function(t){return (t.t||'').trim()&&!t.ok;});alvo=i>=0?x.top[i].t:'';}catch(e){}
 tdFocoIni(5,alvo?'5 min · '+alvo:'só 5 minutos',i);try{opPinta();}catch(e){}};})(tdSo5);
