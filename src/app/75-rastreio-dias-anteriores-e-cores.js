/* ======================= Rastreio: marcar dias anteriores e cor por hábito (2026-11-30) =======================
   · O pintaRastro (03) põe um listener de clique em cada célula toda vez que roda, mas só troca o HTML quando ele
     muda. As células acumulavam vários listeners, e um número par deles marcava e desmarcava no mesmo clique: por
     isso não dava para preencher dias anteriores. Aqui um único listener, na captura do documento, cuida do clique
     e para a propagação, e os listeners antigos não rodam mais. Dias futuros continuam sem marcação.
   · Cada hábito já tinha uma cor (h.cor ou HAB_CORES), mas ela só aparecia nas células marcadas. Agora o nome
     tem uma bolinha da cor que abre um seletor de cor, e as células vazias ganham um fundo leve da cor do hábito.
     A cor escolhida vale também para o chip do hábito na Ordem do Dia (69 usa h.cor).
   A contagem dos hábitos com meta (69, odHabCnt) segue h.hist, então marcar ou desmarcar aqui fica em sincronia. */
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.rtg td.c[data-rc]');if(!c)return;
 e.stopPropagation();e.preventDefault();
 var q=c.getAttribute('data-rc').split('|'),x=S.hab[+q[0]],ds=q[1];if(!x||!ds||diaN(ds)>hojeN())return;
 x.hist=Array.isArray(x.hist)?x.hist:[];var k=x.hist.indexOf(ds);
 if(k>=0){x.hist.splice(k,1);try{grava();}catch(z){}pinta();}
 else{x.hist.push(ds);
  if(ds===hoje()){var w7=jan7(x.hist),bonus=habBonus(x,w7);move(0,3+bonus,'Hábito: '+esc(x.nome)+' — '+w7+' de 7 dias'+(bonus?', semana cumprida.':'.'),false,0,0,0);}
  else{try{grava();}catch(z){}pinta();}}
 try{odRepinta();}catch(z){}},true);

/* a bolinha de cor no nome de cada hábito */
function rtCores(){var t=document.getElementById('rt-w');if(!t)return;
 [].forEach.call(t.querySelectorAll('tr.rt-habit'),function(tr,i){var td=tr.querySelector('td.h'),x=S.hab[i];if(!td||!x)return;
  var cor=habCor(x,i),inp=td.querySelector('input.rt-cor');
  if(!inp){inp=document.createElement('input');inp.type='color';inp.className='rt-cor';inp.dataset.rtcor=i;td.insertBefore(inp,td.firstChild);}
  inp.title='cor de '+x.nome+' · toque para trocar';inp.setAttribute('aria-label',inp.title);if(inp.value!==cor)inp.value=cor;});}
pintaRastro=(function(f0){return function(){var r=f0.apply(this,arguments);try{rtCores();}catch(e){}return r;};})(pintaRastro);
document.addEventListener('input',function(e){var t=e.target;if(!t.matches||!t.matches('.rtg input.rt-cor'))return;var x=S.hab[+t.dataset.rtcor];if(!x)return;
 x.cor=t.value;var tr=t.closest('tr');if(tr){tr.style.setProperty('--rt-habit-color',t.value);[].forEach.call(tr.querySelectorAll('td.c'),function(c){c.style.setProperty('--rt-habit-color',t.value);});}});
document.addEventListener('change',function(e){var t=e.target;if(!t.matches||!t.matches('.rtg input.rt-cor'))return;try{grava();}catch(z){}pinta();try{odRepinta();}catch(z){}});
