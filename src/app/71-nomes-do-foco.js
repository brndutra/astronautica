/* ======================= Nomes do painel Foco (decididos em 2026-11-29, 22h) =======================
   O cartão do cronômetro passa a se chamar Harpe (grego), Gungnir (nórdico) e Ureu (egípcio),
   no lugar de Escudo de Aquiles, Escudo de Odin e Olho de Hórus. Só o título do cartão muda. */
function focoNome(){return TV_ON?'Gungnir':EG_ON?'Ureu':'Harpe';}
function focoRenomeia(){var o=document.getElementById('modo-op');if(!o)return;var n=focoNome();
 o.querySelectorAll('.op-col1>.op-cab .op-cabt>b, .op-foco>.op-cab .op-cabt>b').forEach(function(b){if(b.textContent!==n)b.textContent=n;});}
opPinta=(function(f0){return function(){var r=f0.apply(this,arguments);try{focoRenomeia();}catch(e){}return r;};})(opPinta);
(function(){var m0=opMonta;opMonta=function(){var x=m0.apply(this,arguments);try{focoRenomeia();}catch(e){}return x;};})();
