/* ===== Ficha do Personagem: a ficha vira um folheto de frente e verso =====
   Nome canônico: "Ficha do Personagem" (no código: ficha, #fo, prefixo fo-/fi-).
   É o mesmo componente nos três temas; só o rótulo muda (FO_CFG.t e o Panteão):
   Grego · Ficha do Campista, Nórdico · Registro do Einherji, Egípcio · Papiro do Iniciado.
   Frente: registro, atributos, dons, falha, matriz e missão (dobras 1 a 3).
   Verso: a Profecia do ciclo com o alter ego (dobra 4), as designações (dobra 5) e a
   profecia do dia com a escolha de títulos (dobra 6). Essas peças saem das páginas soltas do livro. */
var FICHA_NOME='Ficha do Personagem';
var FICHA_ROTULO={grego:'Ficha do Campista',nordico:'Registro do Einherji',egipcio:'Papiro do Iniciado'};
/* páginas do livro que agora moram no verso da ficha (e por isso saem do livro) */
var FI_VERSO_IDS=['profecia','dos-ficha','fi-desig','fi-titulo'];
var FI_FACE='frente';try{if(localStorage.getItem('astro_fo_face')==='verso')FI_FACE='verso';}catch(e){}

/* o Panteão ganha a linha da ficha, com o nome canônico no lugar do "Papel" */
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[0])return;var g=PANTEAO[0][1];
 if(g.some(function(r){return r[0]===FICHA_NOME;}))return;
 g.splice(1,0,[FICHA_NOME,FICHA_ROTULO.grego,FICHA_ROTULO.nordico,FICHA_ROTULO.egipcio,'folheto de frente e verso · registro, atributos, profecia e dossiê']);})();

/* uma página de folheto montada aqui (o data-folha começa com "dos-" só no que vem do Dossiê,
   para a tradução do arquivo antigo continuar passando por ela) */
function fiFolha(id,t){var s=document.querySelector('#lv .lv-folha[data-folha="'+id+'"]');if(s)return s;
 s=document.createElement('section');s.className='lv-folha fi-folha';s.setAttribute('data-folha',id);
 s.innerHTML='<header class="lv-cab"><span class="lv-cap"></span><span class="lv-t">'+t+'</span></header><div class="lv-corpo"></div>';return s;}
function fiPoe(box,n){if(n&&n.parentNode!==box)box.appendChild(n);}

function fiMonta(){var fo=document.getElementById('fo');if(!fo)return;
 var cab=fo.querySelector('.fo-cab'),dob=fo.querySelector('.fo-dobras:not(.fo-verso)');if(!cab||!dob)return;
 dob.classList.add('fo-frente');
 var ve=fo.querySelector('.fo-verso');
 if(!ve){ve=document.createElement('div');ve.className='fo-dobras fo-verso';
  ve.innerHTML='<div class="fo-p" data-fop="4"></div><div class="fo-p" data-fop="5"></div><div class="fo-p" data-fop="6"></div>';
  dob.parentNode.insertBefore(ve,dob.nextSibling);}
 /* botão de virar, antes do "abrir o diário" */
 var ac=fo.querySelector('.fo-ac');
 if(ac&&!ac.querySelector('[data-fovira]')){var b=document.createElement('button');b.type='button';b.setAttribute('data-fovira','');
  b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4"/><path d="M20 12a8 8 0 0 1-14 5.3"/><path d="M6 21v-4h4"/></svg><span></span>';
  b.addEventListener('click',function(){fiFace(FI_FACE==='verso'?'frente':'verso');});
  ac.insertBefore(b,ac.firstChild);}
 /* dobra 4: Profecia do ciclo inteira (alter ego, declaração, focos, afirmações e visualizações) */
 var pr=document.querySelector('#lv .lv-folha[data-folha="profecia"]'),p4=ve.querySelector('[data-fop="4"]');
 if(pr){fiPoe(p4,pr);var t=pr.querySelector('.lv-t');if(t&&!t.dataset.fi){t.dataset.fi='1';t.textContent='Profecia do ciclo · alter ego';}}
 /* dobras 5 e 6: o Dossiê de dons e técnicas, repartido */
 var p5=ve.querySelector('[data-fop="5"]'),p6=ve.querySelector('[data-fop="6"]');
 var f5=fiFolha('dos-fi-desig','Designações'),f6=fiFolha('dos-fi-titulo','Profecia do dia e títulos');
 fiPoe(p5,f5);fiPoe(p6,f6);
 var c5=f5.querySelector('.lv-corpo'),c6=f6.querySelector('.lv-corpo');
 var hs=document.getElementById('h-sec'),cl=document.querySelector('table.classif'),pt=document.getElementById('prot'),dg=document.querySelector('.desigbox');
 [hs,cl].forEach(function(n){if(n){n.dataset.vxHidden='false';fiPoe(c5,n);}});
 [pt,dg].forEach(function(n){if(n){n.dataset.vxHidden='false';fiPoe(c6,n);}});
 fiRotulos(cl);fiFace();}

/* a tabela de designações vira linhas de ficha: cada célula leva o nome da coluna */
function fiRotulos(t){if(!t)return;var th=Array.prototype.map.call(t.querySelectorAll('thead th'),function(x){return x.textContent.trim();});
 Array.prototype.forEach.call(t.querySelectorAll('tbody tr'),function(tr){Array.prototype.forEach.call(tr.children,function(td,i){var l=th[i]||'';if(td.getAttribute('data-l')!==l)td.setAttribute('data-l',l);});});}

function fiFace(f){if(f){FI_FACE=f;try{localStorage.setItem('astro_fo_face',f);}catch(e){}}
 var fo=document.getElementById('fo');if(!fo)return;var v=FI_FACE==='verso';
 if(fo.getAttribute('data-face')!==FI_FACE)fo.setAttribute('data-face',FI_FACE);
 var fr=fo.querySelector('.fo-frente'),ve=fo.querySelector('.fo-verso');
 if(fr&&fr.hidden!==v)fr.hidden=v;if(ve&&ve.hidden!==!v)ve.hidden=!v;
 var b=fo.querySelector('[data-fovira]');if(b){var s=b.querySelector('span'),tx=v?'ver a frente':'ver o verso';if(s&&s.textContent!==tx)s.textContent=tx;
  b.setAttribute('aria-pressed',String(v));b.title=v?'Virar para a frente: registro, atributos e destino':'Virar para o verso: profecia do ciclo, designações e títulos';}
 if(f){Array.prototype.forEach.call(fo.querySelectorAll('.fo-dobras:not([hidden]) .fo-p'),function(p){p.scrollTop=0;});}}

/* as páginas que foram para o verso saem do livro (e a fita da Profecia some) */
lvFolhas=(function(f0){return function(){return f0.apply(this,arguments).filter(function(f){return FI_VERSO_IDS.indexOf(f.id)<0;});};})(lvFolhas);
/* quem pedia a página da Profecia ou do Dossiê de dons agora abre a ficha no verso */
lvIrNo=(function(f0){return function(id){if(FI_VERSO_IDS.indexOf(id)>=0||String(id).indexOf('dos-fi-')===0){LV_MODO='ficha';fiFace('verso');try{lvEstado();}catch(e){}return true;}return f0.apply(this,arguments);};})(lvIrNo);
lvEstado=(function(e0){return function(){var r=e0.apply(this,arguments);try{fiMonta();}catch(e){console.error('ficha:',e);}return r;};})(lvEstado);
lvMonta=(function(m0){return function(){var r=m0.apply(this,arguments);try{fiMonta();}catch(e){console.error('ficha:',e);}return r;};})(lvMonta);
/* a tabela é redesenhada pelo painel: os rótulos das colunas voltam a cada pintura */
(function(){if(typeof pinta!=='function')return;var p0=pinta;pinta=function(){var r=p0.apply(this,arguments);try{fiRotulos(document.querySelector('#fo table.classif'));}catch(e){}return r;};})();
