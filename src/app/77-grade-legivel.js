/* ======================= Grade da Programação legível (2026-11-30, CSS em 83) =======================
   Compromisso curto (menos de 3 linhas de altura) vira uma linha só com reticências, em vez de mostrar a
   segunda linha cortada ao meio. Só marca a classe "curto"; o desenho da grade continua o do 21/72. */
(function(){var pend=0;
 function marca(){pend=0;var g=document.getElementById('tb-g');if(!g)return;
  [].forEach.call(g.querySelectorAll('.tbk-ag'),function(a){var h=parseFloat(a.style.height)||a.offsetHeight;var c=h<40;if(a.classList.contains('curto')!==c)a.classList.toggle('curto',c);});}
 function agenda(){if(!pend)pend=requestAnimationFrame(marca);}
 function liga(){var g=document.getElementById('tb-g');if(!g){setTimeout(liga,1500);return;}
  new MutationObserver(agenda).observe(g,{childList:true,subtree:true});agenda();}
 liga();})();
