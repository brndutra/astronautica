/* ======================= Templo com abas laterais: Finanças no novo formato =======================
   O AxisHub das Finanças (#ax-hub, 14) vive num shadow root, então o CSS do app não chega lá. Com a central aberta,
   o host ganha a classe .ct e um <style> próprio arruma a aba Mês para a folha larga:
   Balanço e Regra 50·30·20 lado a lado, os quatro números do Balanço em duas colunas, a planilha na largura toda
   e sem os vãos de cima e de baixo. O visual vem do papel do templo (o mesmo do Manual): painéis creme com borda fina,
   títulos em Georgia, a cor da placa do tema (--placa-k, que atravessa o shadow root) no lugar do verde-escuro do
   AxisHub, e as faixas de categoria da planilha em tons claros com a cor da categoria só na borda. Fora do templo nada muda. */
var CT_AX_CSS=':host(.ct) main{padding-top:4px!important}'+
 ':host(.ct) .axhtml,:host(.ct) .axbody,:host(.ct) .wrap,:host(.ct) #flipzone,:host(.ct) main{background:transparent!important;font-family:Archivo,system-ui,sans-serif!important;color:#2a2116}'+
 ':host(.ct) .balance,:host(.ct) .sec{background:#fbf3df!important;border:1px solid rgba(150,115,60,.35)!important;border-radius:14px!important;box-shadow:none!important;color:#2a2116!important}'+
 ':host(.ct) .balance .lbl,:host(.ct) .ledgerbar .lbt{color:var(--placa-k,#8a5a14)!important}'+
 ':host(.ct) .balance .big{color:#2a2116!important;font-family:Georgia,serif!important}'+
 ':host(.ct) .balance .brk,:host(.ct) .balance .brk span{color:#6b5a44!important}:host(.ct) .balance .brk b{color:#2a2116!important}'+
 ':host(.ct) .rule503{background:#fffdf6!important;border:1px solid rgba(150,115,60,.3)!important;border-radius:10px!important;box-shadow:none!important}'+
 ':host(.ct) .rule503 .rt{font-family:Georgia,serif!important}'+
 ':host(.ct) .vedit{background:#fffdf6!important;color:var(--placa-k,#8a5a14)!important;border:1px solid rgba(150,115,60,.4)!important}'+
 ':host(.ct) .ctbl{border-radius:10px;overflow:hidden;border:1px solid rgba(150,115,60,.3)!important;background:#fffdf6!important}'+
 ':host(.ct) .ctbl thead th{background:color-mix(in srgb,var(--placa-k,#8a5a14) 16%,#fffdf6)!important;color:#2a2116!important;border-color:rgba(150,115,60,.3)!important}'+
 ':host(.ct) .ctbl tr.ctot td{background:#f1e6cc!important;color:#2a2116!important;border-color:rgba(150,115,60,.3)!important;font-weight:600}'+
 ':host(.ct) .ctbl tr.ctot td.num{color:#2a2116!important}'+
 ':host(.ct) .ctbl tr.gband td{background:transparent!important;padding:6px 0 2px!important;border:0!important}'+
 ':host(.ct) .ctbl tr.gband .gbandinner{background:color-mix(in srgb,var(--secc,#8a5a14) 13%,#fffdf6)!important;color:color-mix(in srgb,var(--secc,#8a5a14) 70%,#1a140c)!important;border-left:5px solid var(--secc,#8a5a14)!important;border-radius:6px!important;box-shadow:none!important;text-shadow:none!important}'+
 ':host(.ct) .ctbl tr.gband .gbandinner *{color:inherit!important}'+
 ':host(.ct) .ctbl tbody tr:last-child td{background:color-mix(in srgb,var(--placa-k,#8a5a14) 85%,#1a140c)!important;color:#fffaf0!important}'+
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
