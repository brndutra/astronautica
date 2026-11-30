/* ===== Dossiê incorporado à Ficha: uma única ficha, sem aba nem subabas ===== */
(function(){
  try{
    if(typeof FI_ABAS!=='undefined'&&Array.isArray(FI_ABAS))
      FI_ABAS=FI_ABAS.filter(function(a){return a.k!=='dossie';});
    if(typeof FI_ABA!=='undefined'&&FI_ABA==='dossie')FI_ABA='ficha';
    if(typeof PANTEAO!=='undefined'&&PANTEAO[0]&&Array.isArray(PANTEAO[0][1])){
      var g=PANTEAO[0][1];
      for(var i=g.length-1;i>=0;i--)
        if(String(g[i][0]||'').toLowerCase()==='dossiê'||String(g[i][0]||'').toLowerCase()==='dossie')g.splice(i,1);
    }
    if(localStorage.getItem('astro_fi_aba')==='dossie')localStorage.setItem('astro_fi_aba','ficha');
  }catch(e){}
})();

var FI_DOSSIE_PENDENTE=null;
var FI_DOSSIE_MAP={
  'dos-id':{slot:1,face:'frente',title:'Identidade e origem'},
  'dos-painel':{slot:2,face:'frente',title:'Fogo interno'},
  'dos-lim':{slot:3,face:'frente',title:'Ponto fraco'},
  'dos-diag':{slot:5,face:'verso',title:'Oráculo'},
  'bestiario':{slot:6,face:'verso',title:'Bestiário'},
  'dos-ficha':{slot:3,face:'frente',title:'Dons e técnicas'}
};

function fdEhDossie(id){
  id=String(id||'');
  return id==='bestiario'||id==='dos-ficha'||(id.indexOf('dos-')===0&&id.indexOf('dos-fi-')!==0);
}

/* O antigo conteúdo do Dossiê é distribuído pelas páginas correspondentes da Ficha.
   O movimento preserva os nós, os IDs e os listeners dos controles existentes. */
function fdMonta(){
  var fo=document.getElementById('fo');
  if(!fo)return null;

  var dons=typeof lvCorpo==='function'?lvCorpo('dons'):null;
  var arsenal=document.getElementById('h-sec');
  if(arsenal&&dons){
    if(arsenal.parentNode!==dons)dons.appendChild(arsenal);
    arsenal.classList.add('fi-detalhe-dons');
  }

  Object.keys(FI_DOSSIE_MAP).forEach(function(id){
    if(id==='dos-ficha')return;
    var cfg=FI_DOSSIE_MAP[id];
    var page=document.querySelector('#lv .lv-folha[data-folha="'+id+'"]');
    var slot=fo.querySelector('[data-fop="'+cfg.slot+'"]');
    if(!page||!slot)return;
    if(page.parentNode!==slot)slot.appendChild(page);
    page.classList.add('fi-integrado','fi-integrado-'+id);
    page.setAttribute('data-fi-integrado',id);
    page.hidden=false;
    var title=page.querySelector('.lv-cab .lv-t');
    if(title&&title.textContent!==cfg.title)title.textContent=cfg.title;
  });

  /* A parte detalhada dos poderes já é movida pelo montador antigo para a dobra 6.
     Ela passa a compor a página Dons; a folha residual só é mantida se ainda tiver conteúdo. */
  var extra=document.querySelector('#lv .lv-folha[data-folha="dos-ficha"]');
  if(extra){
    var body=extra.querySelector('.lv-corpo');
    var slot3=fo.querySelector('[data-fop="3"]');
    if(body&&body.children.length&&slot3){
      if(extra.parentNode!==slot3)slot3.appendChild(extra);
      extra.classList.add('fi-integrado','fi-integrado-dos-ficha');
      extra.setAttribute('data-fi-integrado','dos-ficha');
      extra.hidden=false;
      var t=extra.querySelector('.lv-cab .lv-t');
      if(t)t.textContent=FI_DOSSIE_MAP['dos-ficha'].title;
    }else if(fo.querySelector('.fo-dossie')&&fo.querySelector('.fo-dossie').contains(extra)){
      var spread=document.getElementById('lv-spread');
      if(spread)spread.appendChild(extra);
      else extra.remove();
    }
  }

  /* Elimina a antiga moldura e qualquer navegação residual do Dossiê. */
  var old=fo.querySelector('.fo-dossie');
  if(old)old.remove();
  var nav=fo.querySelector('.fo-abas');
  if(nav){
    var tab=nav.querySelector('[data-foaba="dossie"]');
    if(tab)tab.remove();
  }

  /* O Bestiário é preenchido pelo mesmo renderizador de antes, agora na dobra 6. */
  try{if(typeof lvBestPinta==='function')lvBestPinta();}catch(e){}
  return null;
}

/* Links antigos para qualquer seção do Dossiê passam a abrir a Ficha na página correta. */
function fdDossie(id,elId){
  id=String(id||'dos-id');
  if(!FI_DOSSIE_MAP[id])id='dos-id';
  FI_DOSSIE_PENDENTE={id:id,elId:elId||null};
  FI_ABA='ficha';
  LV_MODO='ficha';
  try{localStorage.setItem('astro_fi_aba','ficha');}catch(e){}
  try{if(typeof fdAbre==='function')fdAbre('ficha');else if(typeof lvEstado==='function')lvEstado();}catch(e){}
  return true;
}

function fiDossieVai(req){
  if(!req)return;
  var cfg=FI_DOSSIE_MAP[req.id]||FI_DOSSIE_MAP['dos-id'];
  FI_ABA='ficha';
  LV_MODO='ficha';
  try{if(typeof fiAba==='function')fiAba('ficha');}catch(e){}
  try{if(typeof fiFace==='function')fiFace(cfg.face);}catch(e){}
  try{fdMonta();}catch(e){}

  var page=document.querySelector('#fo .fi-integrado[data-fi-integrado="'+req.id+'"]');
  var target=req.elId?document.getElementById(req.elId):null;
  if(!target&&req.id==='dos-ficha')target=document.getElementById('h-sec');
  if(!target)target=page;
  if(target){
    var panel=target.closest('.fo-p');
    if(panel){
      var delta=target.getBoundingClientRect().top-panel.getBoundingClientRect().top;
      panel.scrollTo({top:Math.max(0,panel.scrollTop+delta-12),behavior:'smooth'});
    }else if(target.scrollIntoView)target.scrollIntoView({block:'start',behavior:'smooth'});
  }
  if(req.id==='bestiario')try{if(typeof lvBestPinta==='function')lvBestPinta();}catch(e){}
}

/* O renderizador do livro oculta folhas que não pertencem ao Diário.
   No modo Ficha, as folhas integradas voltam a ficar visíveis dentro do folheto. */
if(typeof lvPinta==='function'){
  lvPinta=(function(p0){return function(){
    var r=p0.apply(this,arguments);
    if(typeof LV_MODO!=='undefined'&&LV_MODO==='ficha'){
      Array.prototype.forEach.call(document.querySelectorAll('#fo .fi-integrado'),function(p){p.hidden=false;});
      try{if(typeof lvBestPinta==='function')lvBestPinta();}catch(e){}
    }
    return r;
  };})(lvPinta);
}

/* Se o acesso veio de um link do Diário enquanto a ficha estava trancada,
   o destino pendente é retomado automaticamente depois da autenticação. */
if(typeof lvEstado==='function'){
  lvEstado=(function(e0){return function(){
    var r=e0.apply(this,arguments);
    if(typeof CF!=='undefined'&&CF.chave&&FI_DOSSIE_PENDENTE){
      var req=FI_DOSSIE_PENDENTE;
      FI_DOSSIE_PENDENTE=null;
      setTimeout(function(){fiDossieVai(req);},100);
    }
    return r;
  };})(lvEstado);
}

/* Também aceita links antigos que apontem diretamente para um elemento interno. */
if(typeof lvIrEl==='function'){
  lvIrEl=(function(f0){return function(id){
    var el=document.getElementById(id);
    var page=el&&el.closest('.lv-folha');
    var folha=page&&page.getAttribute('data-folha');
    if(folha&&fdEhDossie(folha))return fdDossie(folha,id);
    return f0.apply(this,arguments);
  };})(lvIrEl);
}

/* Migração local: a antiga aba Dossiê não é mais uma opção persistida. */
try{
  if(localStorage.getItem('astro_fi_aba')==='dossie')localStorage.setItem('astro_fi_aba','ficha');
}catch(e){}
