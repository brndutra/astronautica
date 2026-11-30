/* ---------- conselho no Arena: tocar na linha abre os processos ali mesmo ----------
   Antes, tocar numa linha do "conselho" (corrigir/minutar de uma sessão) saía do Posto e abria o painel antigo do
   Sully inteiro (ficha, tracinhos, corvo, designações). Agora a linha abre e fecha, no próprio cartão, a lista dos
   processos ainda em aberto daquela sessão e papel (número, classe, assunto, pendências), com "copiar" e o link
   para o Ex Officio. O andamento continua vindo do Ex Officio ("fecham sozinhas"). O botão do Sully no topo e o
   "ver quests" do aviso continuam abrindo o painel dele. */
var GL_ABERTO={};
function glChave(r){return r.s.date+'|'+r.p;}
function glListaHTML(r){var L=r.abertos||[];
 return '<li class="op-gl-proc"><ul>'+(L.length?L.map(function(i){return '<li><span class="sat-n">'+esc(String(i.n||''))+'</span><div><b>'+esc(i.cnj||'')+'</b><small>'+
   esc(String(i.cl||'').replace(/APELAÇÃO CÍVEL/,'ApCiv').replace(/AGRAVO DE INSTRUMENTO/,'AI').replace(/REMESSA NECESSÁRIA CÍVEL/,'RemNec'))+(i.as?' · '+esc(i.as):'')+
   (i.pend?' · '+i.pend+' pendência'+(i.pend>1?'s':''):'')+'</small></div><button type="button" class="sat-cp" data-satcp="'+esc(i.cnj||'')+'" title="copiar o número">copiar</button></li>';}).join(''):
  '<li class="op-vz">tudo entregue nesta sessão</li>')+'</ul><a href="https://gabinete-cmt.com/office" target="_blank" rel="noopener">abrir no Ex Officio ↗</a></li>';}
satOpGrupo=(function(f0){return function(){var h=f0.apply(this,arguments);if(!h)return h;
 var R=gabResumo().filter(function(r){return r.rest||r.fh;}).slice(0,3),i=0;
 return h.replace(/<li class="op-gl([^"]*)" data-satir="1">([\s\S]*?)<\/li>/g,function(m,cls,corpo){var r=R[i++];if(!r)return m;var k=glChave(r),ab=!!GL_ABERTO[k];
  return '<li class="op-gl'+cls+(ab?' aberto':'')+'" data-glk="'+esc(k)+'" role="button" tabindex="0" aria-expanded="'+ab+'" title="ver os processos desta sessão">'+corpo+'</li>'+(ab?glListaHTML(r):'');});};})(satOpGrupo);
function glToca(li){var k=li.getAttribute('data-glk');GL_ABERTO[k]=!GL_ABERTO[k];try{opPinta();}catch(e){}}
document.addEventListener('click',function(e){var li=e.target.closest&&e.target.closest('#modo-op li[data-glk]');if(!li)return;e.preventDefault();e.stopPropagation();glToca(li);},true);
document.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var li=e.target.closest&&e.target.closest('#modo-op li[data-glk]');if(!li)return;e.preventDefault();glToca(li);});
