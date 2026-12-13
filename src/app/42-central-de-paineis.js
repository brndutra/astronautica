/* ======================= Central: Manual e os seis painéis do Templo (abas laterais no 43) =======================
   Manual · Concurso · Instruções · Leitura · Enfermaria · Finanças · Projetos.
   Cada aba tem nome base (igual em todos os temas) e, embaixo, o nome do tema quando houver.
   Os painéis continuam sendo os mesmos (mesmo código e mesmos campos). A moldura de todas as abas é o próprio
   templo do tema, e a barra fica na cornija do frontão: os dois são do 43 (ctMoldura). pdAbre/pdFecha (09) e
   euSoloAbre (33) chamam ctPinta, que marca o painel lateral como folha da central. */
var CT_ABAS=[['manual','Manual',''],['conc','Concurso',''],['inst','Instruções',''],['ler','Leitura','Eumátheia'],['enf','Enfermaria',''],
 ['fin','Finanças',TV_ON?'Tesouro de Andvari':EG_ON?'Tesouro do Faraó':'Bolsa de Dracmas'],['b9','Projetos',TV_ON?'Forja de Nidavellir':EG_ON?'Oficina de Ptah':'Bunker 9']];
var CT_PD=['conc','inst','ler','enf','fin','b9'],CT_TP=[],CT_NAVEGACAO=['mural','prog','rast'];
function ctIcone(k){var eu=(typeof EU_BTS!=='undefined')?EU_BTS.filter(function(x){return x[0]===k;})[0]:null;if(eu)return eu[2];
 var p=k==='mural'?'<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>':k==='prog'?'<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 10v10M15 10v10"/>':k==='rast'?'<path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>':k==='manual'?'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 15h8M8 18h5"/>':(typeof PD_ICON!=='undefined'&&PD_ICON[k])||'';
 return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';}
/* nome do tema embaixo (Mural e Programação pegam o nome das telas do templo, quando o tema troca) */
function ctSub(a){var n=typeof ABAS_NOMES!=='undefined'?ABAS_NOMES:{};var t=a[0]==='mural'?n.vis:a[0]==='prog'?n.prog:a[2];return t&&t!==a[1]?t:'';}
var CT_NUM=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
function ctAbasHTML(at){return CT_ABAS.map(function(a,i){var sb=ctSub(a),on=a[0]===at;return '<button type="button" role="tab" id="ct-tab-'+a[0]+'" data-ct="'+a[0]+'" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" title="'+esc(a[1]+(sb?' · '+sb:''))+'">'+
 '<i class="ct-n" aria-hidden="true">'+CT_NUM[i]+'</i>'+ctIcone(a[0])+'<span><b>'+esc(a[1])+'</b>'+(sb?'<small>'+esc(sb)+'</small>':'')+'</span></button>';}).join('');}
/* atalhos para o que mora no rodapé (Plano de Navegação, Programação, Rastreio): abrem a Clepsidra e fecham o templo (55) */
var CT_DIA=[['mural','Plano de Navegação'],['prog','Programação'],['rast','Rastreio']];
function ctDiaHTML(){return CT_DIA.map(function(a){return '<button type="button" data-ct="'+a[0]+'" title="'+esc(a[1])+' · abre no rodapé">'+ctIcone(a[0])+'<span><b>'+esc(a[1])+'</b></span></button>';}).join('');}
/* aba ativa do painel lateral: os três de estudo moram no Laptop */
function ctAtiva(){var pd=document.getElementById('painel-dir');if(!pd||!pd.classList.contains('on'))return null;
 var b=pd.querySelector('.pd-nb[aria-selected="true"]')||pd.querySelector('[data-pd][aria-selected="true"]'),k=b&&b.getAttribute('data-pd');
 if(k==='lap')return (pd.classList.contains('eu-um')&&pd.dataset.euk)||'conc';return k;}
function ctPinta(){var pd=document.getElementById('painel-dir');if(!pd)return;var k=ctAtiva();pd.classList.toggle('central',!!k&&CT_PD.indexOf(k)>=0);try{ctMoldura();}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ct]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.getAttribute('aria-selected')==='true')return;ctVai(b.getAttribute('data-ct'));},true);
/* abre uma aba da central (clique na barra ou endereço #central=chave) */
function ctVai(k){var pd=document.getElementById('painel-dir');
 ctTemploFecha();
 if(k==='manual'){try{pdFecha();}catch(z){}mfAbre();try{ctMoldura();}catch(z){}return;}
 try{var cx=document.getElementById('cx');if(cx&&cx.classList.contains('on'))cxFecha();}catch(z){}
 if(pd){pd.classList.remove('eu-um');delete pd.dataset.euk;}
 if(k==='conc'||k==='inst'||k==='ler')euSoloAbre(k);else pdAbre(k);try{ctMoldura();}catch(z){}}
/* aba própria do navegador: cada painel (menos Mural e Programação, que são o templo) tem endereço #central=chave.
   O ↗ da barra (43) abre esse endereço numa aba com nome fixo, então clicar de novo volta para a mesma aba. */
var CT_FORA=[];
function ctLink(k){return location.pathname+location.search+'#central='+k;}
function ctHash(){var m=location.hash.match(/^#central=([a-z0-9]+)/);if(!m)return;var k=m[1];if(!CT_ABAS.some(function(a){return a[0]===k;})&&CT_NAVEGACAO.indexOf(k)<0)return;
 var n=0;(function vai(){if(document.getElementById('hero-box')&&document.body.classList.contains('op-on')||++n>30){try{ctVai(k);}catch(e){}return;}setTimeout(vai,400);})();}
window.addEventListener('hashchange',ctHash);setTimeout(ctHash,900);
/* O Templo completo abre no Manual. O rodapé recebe as antigas rotas de navegação. */
function ctTemploAbre(){ctVai('manual');}
function ctTemploFecha(){document.body.classList.remove('ct-templo','ct-rast');try{ctMoldura();}catch(e){}}
/* fechar a central inteira (fundo escuro, ✕ e Esc): Templo, Manual e painel */
function ctFecha(){ctTemploFecha();try{var cx=document.getElementById('cx');if(cx&&cx.classList.contains('on')&&cx.classList.contains('mf'))cxFecha();}catch(e){}
 try{var pd=document.getElementById('painel-dir');if(pd&&pd.classList.contains('central'))pdFecha();}catch(e){}try{ctMoldura();}catch(e){}}
/* Esc fecha só o templo: o aviso roda antes dos outros (captura na janela) e para aí, para o painel lateral (09) e a
   Clepsidra (55) não fecharem junto. Um <dialog> aberto por cima tem prioridade e fecha sozinho. */
window.addEventListener('keydown',function(e){if(e.key!=='Escape'||!document.body.classList.contains('ct-on')||document.querySelector('dialog[open]'))return;
 e.preventDefault();e.stopImmediatePropagation();ctFecha();},true);
/* foco do diálogo: entra na aba ativa ao abrir, fica preso entre o sumário e a folha, volta para quem abriu ao fechar.
   Setas ↑/↓ (e Home/End) andam pelas abas do sumário. */
var CT_FOCO={on:false,de:null};
function ctCaixas(){var c=[document.getElementById('ct-barra')],pd=document.getElementById('painel-dir'),cx=document.getElementById('cx');
 if(pd&&pd.classList.contains('on')&&pd.classList.contains('central'))c.push(pd.querySelector('.pd-corpo'));
 if(cx&&cx.classList.contains('on')&&cx.classList.contains('mf'))c.push(cx.querySelector('.mf-bx')||cx);return c.filter(Boolean);}
function ctFocaveis(){var q='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',L=[];
 ctCaixas().forEach(function(c){Array.prototype.forEach.call(c.querySelectorAll(q),function(el){if(el.offsetParent!==null||getComputedStyle(el).position==='fixed')L.push(el);});});return L;}
function ctFoco(on){if(on===CT_FOCO.on)return;CT_FOCO.on=on;
 if(on){var a=document.activeElement;CT_FOCO.de=a&&a!==document.body&&!(a.closest&&a.closest('#ct-barra'))?a:null;
  setTimeout(function(){var b=document.querySelector('#ct-barra .ct-abas [aria-selected="true"]');if(b&&!ctCaixas().some(function(c){return c.contains(document.activeElement);}))b.focus({preventScroll:true});},30);}
 else{var d=CT_FOCO.de;CT_FOCO.de=null;if(d&&document.contains(d)&&d.offsetParent!==null)try{d.focus({preventScroll:true});}catch(e){}}}
document.addEventListener('keydown',function(e){if(!document.body.classList.contains('ct-on')||document.querySelector('dialog[open]'))return;
 var t=e.target,tab=t.closest&&t.closest('#ct-barra .ct-abas [role="tab"]');
 if(tab&&/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)){var L=Array.prototype.slice.call(tab.parentNode.querySelectorAll('[role="tab"]')),i=L.indexOf(tab);
  i=e.key==='Home'?0:e.key==='End'?L.length-1:(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;e.preventDefault();L[i].focus();L[i].click();
  setTimeout(function(){var n=document.querySelector('#ct-barra [data-ct="'+L[i].getAttribute('data-ct')+'"]');if(n)n.focus();},60);return;}
 if(e.key!=='Tab')return;var F=ctFocaveis();if(!F.length)return;var p=F.indexOf(document.activeElement);
 /* a ordem é a do diálogo (sumário, depois a folha), não a do documento: o sumário fica no fim do <body> */
 e.preventDefault();F[p<0?0:(p+(e.shiftKey?-1:1)+F.length)%F.length].focus();});
/* o botão "templo completo" do operacional abre o templo do mesmo jeito */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#modo-op [data-opsair]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();ctTemploAbre();},true);
