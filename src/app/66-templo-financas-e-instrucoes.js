/* ======================= Templo com abas laterais: Finanças no novo formato =======================
   O AxisHub das Finanças (#ax-hub, 14) vive num shadow root, então o CSS do app não chega lá. Com a central aberta,
   o host ganha a classe .ct e um <style> próprio arruma a aba Mês para a folha larga:
   Balanço e Regra 50·30·20 lado a lado, os quatro números do Balanço em duas colunas, a planilha na largura toda
   e sem os vãos de cima e de baixo. Fora do templo nada muda. */
var CT_AX_CSS=':host(.ct) main{padding-top:4px!important}'+
 ':host(.ct) .wrap{padding-bottom:24px!important}'+
 ':host(.ct) #mesNormal{display:grid!important;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)!important;gap:12px!important;align-items:stretch}'+
 ':host(.ct) #mesNormal>*{grid-column:1/-1;margin:0!important;min-width:0}'+
 ':host(.ct) #mesNormal>.balance{grid-column:1!important}:host(.ct) #mesNormal>#secCategorias{grid-column:2!important;display:flex!important;flex-direction:column}'+
 ':host(.ct) #mesNormal>#secCategorias>*{flex:1}'+
 ':host(.ct) #mesNormal>.balance .brk{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 24px}'+
 ':host(.ct) #mesNormal>.balance .brk>*{min-width:0;margin:0!important}'+
 '@media (max-width:1100px){:host(.ct) #mesNormal>.balance,:host(.ct) #mesNormal>#secCategorias{grid-column:1/-1!important}:host(.ct) #mesNormal>.balance .brk{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
 '@media (max-width:760px){:host(.ct) #mesNormal{grid-template-columns:minmax(0,1fr)!important}:host(.ct) main{padding-left:0!important;padding-right:0!important}}';
function ctFinInst(){var on=document.body.classList.contains('ct-on'),h=document.getElementById('ax-hub');
 document.documentElement.style.setProperty('--ct-papel',(document.querySelector('.wrap')||{})._ctp||'#f4ead2');
 if(!h||!h.shadowRoot)return;h.classList.toggle('ct',on);
 if(on&&!h.shadowRoot.getElementById('ct-ax')){var s=document.createElement('style');s.id='ct-ax';s.textContent=CT_AX_CSS;h.shadowRoot.appendChild(s);}}
(function(){var m0=ctMoldura;ctMoldura=function(){var r=m0.apply(this,arguments);try{ctFinInst();}catch(e){}return r;};})();
