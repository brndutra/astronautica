/* ======================= 89 · abertura direto no Posto (2026-12-12) =======================
   Par do css 92. O <head> põe html.ab-posto, que esconde o templo antigo até o Posto abrir.
   · Assim que o Posto abre (body.op-on), a classe sai: depois disso, "templo completo" e Alt+O voltam a mostrar o templo.
   · Se o Posto não abrir (erro na montagem), a classe sai ao fim do carregamento, para a tela não ficar vazia. */
function abPostoSolta(){document.documentElement.classList.remove('ab-posto');}
document.addEventListener('DOMContentLoaded',function(){
 if(document.body.classList.contains('op-on')){abPostoSolta();return;}
 try{new MutationObserver(function(m,ob){if(document.body.classList.contains('op-on')){abPostoSolta();ob.disconnect();}}).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
 window.addEventListener('load',function(){setTimeout(function(){if(!document.body.classList.contains('op-on'))abPostoSolta();},1500);});});
