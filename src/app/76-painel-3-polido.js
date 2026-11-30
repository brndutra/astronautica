/* ======================= Painel 3 polido: cabeçalho, abas e Gabinete (2026-11-30) =======================
   Pedido do usuário: "a qualidade do visual / beleza caiu bastante; veja e adeque sobretudo o painel 3 e suas abas".
   · Cabeçalho coerente nas três abas: o título continua sendo o nome temático da aba (Mural, Campo de arquearia,
     Arena de Têmis…), mas o canto direito é sempre a contagem de dias até a prova (antes: só na Profecia; no
     Gabinete aparecia um "—" solto que parecia botão).
   · Subtítulo do Mural mais curto, para não ser cortado no frontão.
   · Gabinete no desenho da prévia aprovada: chips de situação (cheguei, Ex Officio), cartão do calendário da
     turma com título do dia, e cartão do conselho com a meta de hoje e a barra.
   Nada muda nos dados nem nos cliques: os data-p3gb, data-satir etc. continuam os mesmos.
   A saída é estável (não depende de segundos), para o Mural (73) não ser retirado e reposto à toa. */

function p3Dias(){var d=null;try{d=Math.max(0,Math.round((ccDia(CONC.prova)-ccDia(hoje()))/864e5));}catch(e){}return d;}
function p3Chip(){var d=p3Dias();if(d==null)return '';
 return '<span class="op-cd p3-cd" title="dias até a prova"><b>'+d+'</b><small>dias · prova</small></span>';}

opEstudoHTML=(function(f0){return function(){var h=f0.apply(this,arguments);
 var m=h.match(/^\s*<header class="op-cab"[\s\S]*?<\/header>/);if(!m)return h;var cab=m[0],resto=h.slice(m[0].length);
 cab=cab.replace('uma flecha de cada vez · notas · listas · fotos','notas · listas · fotos');
 if(!/class="op-cd/.test(cab)){cab=cab.replace(/<span class="op-cont"[^>]*>[\s\S]*?<\/span>/,'').replace(/<\/header>$/,p3Chip()+'</header>');}
 return cab+resto;};})(opEstudoHTML);

/* ---------- Gabinete ---------- */
function p3CalTitulo(){var de=new Date();de.setHours(0,0,0,0);var ate=new Date(de);ate.setDate(ate.getDate()+1);var E=[];
 try{E=trgEventos(de,ate).filter(function(e){return !/^Vigília|^Inteligência/.test(e.t)&&(!e.fim||e.fim>de)&&e.ini<ate;});}catch(e){}
 try{(GAB.agenda||[]).forEach(function(a){if(a.d===hoje())E.push({t:a.t+(a.h?' · '+a.h:''),ini:new Date(a.d+'T12:00:00')});});}catch(e){}
 var s=E.filter(function(e){return /^sess[aã]o\b/i.test(e.t);})[0];try{if(!s&&(GAB.ses||[]).some(function(x){return x.date===hoje();}))s=1;}catch(e){}
 if(s)return 'Sessão hoje, '+p3DM(new Date());
 if(E.length)return 'Hoje, '+p3DM(new Date())+' · '+E.length+(E.length>1?' marcos':' marco');
 return 'Nada marcado para hoje';}
p3CalHTML=(function(f0){return function(){var h=f0.apply(this,arguments);
 return h.replace('<div class="op-grp p3-cal"><span class="op-k">calendário da turma · próximos 30 dias</span>',
  '<div class="op-grp p3-cal p3-cartao"><div class="p3-cart-cab"><span class="op-k">calendário da turma</span>'+
  '<a class="p3-mini" href="https://gabinete-cmt.com/office" target="_blank" rel="noopener">abrir Ex Officio ↗</a></div>'+
  '<b class="p3-cart-t">'+esc(p3CalTitulo())+'</b>');};})(p3CalHTML);
p3GabHTML=function(){var A={d:{}},hj=hoje(),ch='';try{A=arD();ch=(A.d[hj]||{}).ch||'';}catch(e){}
 var M=p3Meta(),mi=((A.d&&A.d[hj])||{}).m||'',lido=GAB.em?odHM(GAB.em):'';
 var h='<div class="p3-gst">'+
  '<span class="p3-sit'+(ch?' ok':'')+'">'+(ch?'no gabinete desde <b>'+esc(ch)+'</b>':'ainda não marcou “cheguei”')+'</span>'+
  '<span class="p3-sit'+(lido?' ok':'')+'">'+(GAB.carregando?'lendo o Ex Officio…':lido?'Ex Officio lido às <b>'+lido+'</b>':'Ex Officio ainda não lido')+'</span>'+
  '<button type="button" class="p3-mini" data-p3gb>atualizar</button></div>';
 if(mi)h+='<p class="p3-mis"><span class="op-k">missão do dia</span> '+esc(mi)+'</p>';
 var g='';try{g=satOpGrupo();}catch(e){}
 h+='<div class="op-grp p3-cons p3-cartao"><div class="p3-cart-cab"><span class="op-k">designações · conselho</span>'+
  '<span class="p3-meta-n">meta de hoje <b>'+(M.meta?M.fh+'/'+M.meta:'—')+'</b></span></div>'+
  (M.meta?'<span class="op-bar"><i style="width:'+Math.round(M.fh/M.meta*100)+'%"></i></span>':'')+
  (g?g.replace(/^<div class="op-grp op-gab"><span class="op-k">[^<]*<\/span>/,'<div class="op-gab p3-gab-l">'):
   '<p class="op-vz">nada com o seu nome · '+(lido?'tudo em dia':'atualize o Ex Officio')+'</p>')+'</div>';
 return h+p3CalHTML();};
