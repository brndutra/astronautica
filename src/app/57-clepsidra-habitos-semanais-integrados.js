/* Clepsidra · os hábitos semanais moram no Rastreio, logo abaixo da grade mensal do Rastreador de hábitos.
   Antes ficavam no Plano de Navegação, junto do checklist diário; o Plano passa a ser o lugar do dia
   e o Rastreio o lugar do acompanhamento de semanas e meses.
   Mantém o nó #ws-box e seus listeners originais (20); apenas muda o lugar e os rótulos. */
(function(){
 'use strict';
 function rtHost(){return document.querySelector('.wrap > div.rt');}
 function integrar(){
  var host=rtHost(),box=document.getElementById('ws-box');if(!host||!box)return;
  if(box.parentNode!==host)host.appendChild(box);
  box.classList.add('ws-no-rast');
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
 /* o wsPinta (20) põe a caixa no #ci-habitos-dia quando ele existe: depois dele, ela volta para o Rastreio */
 if(typeof wsPinta==='function')wsPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{integrar();}catch(e){}return r;};})(wsPinta);
 function observar(){
  try{wsPinta();}catch(e){}
  integrar();
  var h=document.getElementById('ci-habitos-dia');if(h)h.setAttribute('aria-label','Checklist de hábitos diários');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observar,{once:true});else observar();
 CI_TICK.push(observar);
})();
