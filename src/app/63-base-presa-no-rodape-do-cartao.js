/* ---------- a base do cartão fica por cima do que rola ----------
   No 58 a base (--fb-rod) era só uma camada de fundo do cartão. Como o cartão rola (overflow:auto), o conteúdo mais
   comprido (ex.: Escudo com sessão rodando: botões do cronômetro, desviei, "só 5 minutos") passava por cima do
   desenho da base. Agora cada cartão encaixado ganha um rodapé preso (sticky) com a base de fundo, como o frontão:
   ocupa zero no fluxo (margem negativa) e o que rola passa por baixo dele. */
function fbRodape(el){var r=el.querySelector(':scope>.fb-rodape');
 if(!el.classList.contains('fb-ok')){if(r)r.remove();return;}
 if(!r){r=document.createElement('i');r.className='fb-rodape';r.setAttribute('aria-hidden','true');}
 if(r!==el.lastElementChild)el.appendChild(r);
 var cs=getComputedStyle(el),pb=parseFloat(cs.paddingBottom)+parseFloat(cs.borderBottomWidth),pl=parseFloat(cs.paddingLeft),pr=parseFloat(cs.paddingRight);
 r.style.setProperty('transform','translateY('+pb.toFixed(1)+'px)');r.style.setProperty('margin-left','-'+pl+'px');r.style.setProperty('margin-right','-'+pr+'px');}
fbUm=(function(f0){return function(el){var x=f0.apply(this,arguments);try{fbRodape(el);}catch(e){}return x;};})(fbUm);
fbTira=(function(f0){return function(el){var x=f0.apply(this,arguments);try{var r=el.querySelector(':scope>.fb-rodape');if(r)r.remove();}catch(e){}return x;};})(fbTira);
/* o opPinta troca o miolo do Arena (innerHTML) e leva o rodapé junto: devolve depois de cada pintura */
opPinta=(function(f0){return function(){var x=f0.apply(this,arguments);try{[].forEach.call(document.querySelectorAll('#modo-op .op-g>.op-templo.fb-ok'),fbRodape);}catch(e){}return x;};})(opPinta);
