/* Clepsidra · integra o spread semanal ao mesmo painel dos hábitos diários.
   Mantém o nó #ws-box e seus listeners originais; apenas muda sua posição visual. */
(function(){
 'use strict';
 function integrar(){
  var host=document.getElementById('ci-habitos-dia');if(!host)return;
  try{if(typeof wsPinta==='function')wsPinta();}catch(e){}
  var box=document.getElementById('ws-box');if(!box)return;
  if(box.parentNode!==host)host.appendChild(box);
  box.setAttribute('aria-label','Hábitos semanais');
  var card=box.querySelector('.ws-hab');
  if(card){
   card.setAttribute('aria-label','Hábitos realizados uma vez por semana');
   var label=card.querySelector(':scope > .k9');
   if(label)label.textContent='Hábitos semanais';
   var add=card.querySelector('.ws-add');
   if(add){var input=add.querySelector('[data-ws-in]');if(input)input.placeholder='Adicionar hábito semanal…';var button=add.querySelector('[data-ws-add]');if(button)button.textContent='Adicionar';}
   var empty=card.querySelector('.lat-n');
   if(empty)empty.textContent='Nenhum hábito semanal cadastrado. Adicione um hábito para acompanhar sua realização.';
  }
 }
 function observar(){
  integrar();
  var host=document.getElementById('ci-habitos-dia');
  if(host&&!host.dataset.wsObserve){
   host.dataset.wsObserve='1';
   new MutationObserver(function(){integrar();}).observe(host,{childList:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observar,{once:true});
 setInterval(observar,250);
})();
