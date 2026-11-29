/* ===== Ficha do Personagem: a ficha vira um folheto de frente e verso =====
   Nome canônico: "Ficha do Personagem" (no código: ficha, #fo, prefixo fo-/fi-).
   É o mesmo componente nos três temas; só o rótulo muda (FO_CFG.t e o Panteão):
   Grego · Ficha do Campista, Nórdico · Registro do Einherji, Egípcio · Papiro do Iniciado.
   Frente: registro, atributos, dons, falha, matriz e missão (dobras 1 a 3).
   Verso, agrupado por assunto: quem você é (dobra 4: o alter ego, com os três temas lado a lado),
   para onde vai (dobra 5: profecia do ciclo e profecia do dia) e como se chama (dobra 6:
   designações e títulos). Essas peças saem das páginas soltas do livro. */
var FICHA_NOME='Ficha do Personagem';
var FICHA_ROTULO={grego:'Ficha do Campista',nordico:'Registro do Einherji',egipcio:'Papiro do Iniciado'};
/* páginas do livro que agora moram no verso da ficha (e por isso saem do livro) */
var FI_VERSO_IDS=['profecia','dos-ficha','fi-ae'];
var FI_FACE='frente';try{if(localStorage.getItem('astro_fo_face')==='verso')FI_FACE='verso';}catch(e){}

/* o Panteão ganha a linha da ficha, com o nome canônico no lugar do "Papel" */
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[0])return;var g=PANTEAO[0][1];
 if(g.some(function(r){return r[0]===FICHA_NOME;}))return;
 g.splice(1,0,[FICHA_NOME,FICHA_ROTULO.grego,FICHA_ROTULO.nordico,FICHA_ROTULO.egipcio,'folheto de frente e verso · registro, atributos, alter ego, profecias e títulos']);})();

/* ---------- Alter ego nos três temas ----------
   Cada tema tem o seu alter ego escrito à parte (não é tradução palavra por palavra).
   O "faz · não faz" é a vida real e vale para os três. O bloco é data-notr: o tradutor
   de termos do tema não mexe nele, para que dê para ler os outros dois como são. */
var FI_AE_FAZ=[['fecha um bloco de foco antes de abrir o celular','começa o dia respondendo aos outros'],['termina o expediente no horário','leva trabalho para a noite'],
 ['decide sozinho as pequenas coisas','pede opinião para validar o óbvio'],['para quando o corpo pede','queima até apagar'],['revisa a matéria no dia certo','acumula para a véspera']];
var FI_AE=[
 {k:'acampamento',tab:'Acampamento',cor:'#8a5a1e',sel:'alter ego · filho de Apolo · chalé 7',nome:'o Hékatos',sub:'“O que acerta de longe.” Nascido em Austin, Texas, no último grau do fogo.',
  af:'Eu sou Hékatos. Eu escolho o alvo, firmo os pés e acerto de longe. O que é meu já está a caminho, e eu caminho até ele todos os dias.',
  quem:['Miro antes de soltar: escolho o alvo do dia e ignoro o resto da pilha.','Estudo como quem treina arco: todo dia, no mesmo horário, sem esperar vontade.','Leio as pessoas e uso isso a meu favor, sem me perder nelas.','Sou o guardião da lei: o meu lugar no tribunal já é meu.','Firmo os pés antes de correr: durmo, bebo água, como e treino o corpo.','Não preciso de aplauso para saber que acertei.','Reúno gente com leveza: o meu humor é força.'],
  gat:['no colar ou na dracma','Hékatos mira.'],
  vis:'Campo de arquearia ao amanhecer, névoa baixa. Pés firmes, corda puxada, respiração. A flecha crava no centro dourado, e o som do impacto vira uma porta se abrindo: o seu nome na lista de aprovados do TRF3.'},
 {k:'valhala',tab:'Valhala',cor:'#1f4a3c',sel:'alter ego · filho de Odin · andar 19',nome:'o Sanngetall',sub:'“O que acerta a verdade.” Nascido em Austin, Texas, na véspera do solstício de inverno.',
  af:'Eu sou Sanngetall. Eu leio as runas, firmo os pés e acerto a verdade. O que é meu as Nornas já teceram, e eu caminho até ele todos os dias.',
  quem:['Tiro uma runa por dia: um alvo só, e o resto do salão espera.','Estudo como Odin na árvore: todo dia, no mesmo horário, pagando o preço do saber.','Penso e lembro, como Hugin e Munin: leio o salão sem me perder nas vozes.','Sou escriba do Thing: a lei é a minha palavra, e o meu lugar no tribunal já é meu.','Meço a força antes do combate: durmo, bebo água, como e treino o corpo.','Não preciso que os skalds cantem para saber que venci.','Puxo as sagas no banquete: o meu humor reúne a mesa.'],
  gat:['na runa Ansuz','Sanngetall lê.'],
  vis:'Freixo coberto de neve ao amanhecer, dois corvos no galho. Pés firmes, corda puxada, respiração. A flecha crava no escudo pintado, e o estalo vira o portão de Valhala se abrindo: o seu nome na lista de aprovados do TRF3.'},
 {k:'egito',tab:'Brooklyn',cor:'#1e3a6e',sel:'alter ego · caminho de Thoth · nomo 21',nome:'o Neb-Medu',sub:'“O senhor da palavra.” Nascido em Austin, Texas, com o Sol ainda alto no céu.',
  af:'Eu sou Neb-Medu. Eu escolho a palavra, firmo a mão e escrevo o que acontece. O que é meu já está no papiro, e eu caminho até ele todos os dias.',
  quem:['Molho o cálamo uma vez: escolho a palavra do dia e deixo o resto na prateleira.','Estudo como escriba da Casa da Vida: todo dia, no mesmo horário, sem esperar inspiração.','Leio o ba das pessoas com o olho da lua, sem me perder nelas.','Sou guardião de Maat: o meu lugar no tribunal já é meu.','Peso o dia antes de começar: durmo, bebo água, como e treino o corpo.','Não preciso de oferenda para saber que acertei.','Reúno gente no terraço com leveza: o meu humor é heka.'],
  gat:['no amuleto do íbis','Neb-Medu escreve.'],
  vis:'Biblioteca do nomo ao nascer de Rá, poeira dourada no ar. Mão firme, cálamo molhado, respiração. O último hieróglifo fecha o cartucho, e o som da paleta se fechando vira uma porta se abrindo: o seu nome na lista de aprovados do TRF3.'}];
var FI_AE_SEL=TV_ON?'valhala':EG_ON?'egito':'acampamento';
function fiAeHTML(){var a=FI_AE.filter(function(x){return x.k===FI_AE_SEL;})[0]||FI_AE[0],tema=TV_ON?'valhala':EG_ON?'egito':'acampamento';
 return '<div class="fi-ae-tabs" role="tablist" aria-label="Alter ego em cada tema">'+FI_AE.map(function(x){return '<button type="button" role="tab" data-fiae="'+x.k+'" aria-selected="'+(x.k===a.k)+'" style="--c:'+x.cor+'">'+x.tab+(x.k===tema?'<small>seu tema</small>':'')+'</button>';}).join('')+'</div>'+
  '<div class="fi-ae-c" style="--c:'+a.cor+'">'+(typeof ARTE_C!=='undefined'?'<img class="fi-ae-img" alt="Chase Maverick Duke com o arco" src="'+ARTE_C+'">':'')+
  '<span class="fi-ae-k">'+esc(a.sel)+'</span><h3>Chase Maverick Duke <i>'+esc(a.nome)+'</i></h3><p class="fi-ae-sub">'+esc(a.sub)+'</p>'+
  '<blockquote class="fi-ae-af">'+esc(a.af)+'</blockquote>'+
  '<div class="fi-ae-b"><b>Quem eu sou</b><ul>'+a.quem.map(function(q){return '<li>'+esc(q)+'</li>';}).join('')+'</ul></div>'+
  '<div class="fi-ae-b"><b>Faz · não faz</b><ul class="fi-ae-fz">'+FI_AE_FAZ.map(function(f){return '<li><span>'+esc(f[0])+'</span><s>'+esc(f[1])+'</s></li>';}).join('')+'</ul></div>'+
  '<div class="fi-ae-b"><b>Gatilho</b><p>Antes de cada bloco, toque '+esc(a.gat[0])+' e diga: <em>“'+esc(a.gat[1])+'”</em></p></div>'+
  '<div class="fi-ae-b"><b>Visualização · 2 min de manhã</b><p>'+esc(a.vis)+'</p></div></div>';}
function fiAePinta(c){var w=c.querySelector('.fi-ae');if(!w){w=document.createElement('div');w.className='fi-ae';w.setAttribute('data-notr','');w.setAttribute('translate','no');c.appendChild(w);
  w.addEventListener('click',function(e){var b=e.target.closest('[data-fiae]');if(!b)return;FI_AE_SEL=b.getAttribute('data-fiae');fiAePinta(c);});}
 var h=fiAeHTML();if(w._h!==h){w._h=h;w.innerHTML=h;}}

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
 var p4=ve.querySelector('[data-fop="4"]'),p5=ve.querySelector('[data-fop="5"]'),p6=ve.querySelector('[data-fop="6"]');
 /* dobra 4 · quem você é: o alter ego, com o seletor dos três temas */
 var f4=fiFolha('fi-ae','Alter ego');fiPoe(p4,f4);fiAePinta(f4.querySelector('.lv-corpo'));
 /* dobra 5 · para onde vai: a profecia do dia (lida pela designação) e a do ciclo (declaração, focos, afirmações, visualizações) */
 var fd=fiFolha('dos-fi-dia','Profecia do dia');fiPoe(p5,fd);
 var pr=document.querySelector('#lv .lv-folha[data-folha="profecia"]');if(pr)fiPoe(p5,pr);
 /* dobra 6 · como se chama: designações em vigor e escolha de títulos */
 var f6=fiFolha('dos-fi-desig','Designações e títulos');fiPoe(p6,f6);
 var hs=document.getElementById('h-sec'),cl=document.querySelector('table.classif'),pt=document.getElementById('prot'),dg=document.querySelector('.desigbox');
 if(pt){pt.dataset.vxHidden='false';fiPoe(fd.querySelector('.lv-corpo'),pt);}
 [hs,cl,dg].forEach(function(n){if(n){n.dataset.vxHidden='false';fiPoe(f6.querySelector('.lv-corpo'),n);}});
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
  b.setAttribute('aria-pressed',String(v));b.title=v?'Virar para a frente: registro, atributos e destino':'Virar para o verso: alter ego, profecias, designações e títulos';}
 if(f){Array.prototype.forEach.call(fo.querySelectorAll('.fo-dobras:not([hidden]) .fo-p'),function(p){p.scrollTop=0;});}}

/* as páginas que foram para o verso saem do livro (e a fita da Profecia some) */
lvFolhas=(function(f0){return function(){return f0.apply(this,arguments).filter(function(f){return FI_VERSO_IDS.indexOf(f.id)<0;});};})(lvFolhas);
/* quem pedia a página da Profecia ou do Dossiê de dons agora abre a ficha no verso */
lvIrNo=(function(f0){return function(id){if(FI_VERSO_IDS.indexOf(id)>=0||String(id).indexOf('dos-fi-')===0){LV_MODO='ficha';fiFace('verso');try{lvEstado();}catch(e){}return true;}return f0.apply(this,arguments);};})(lvIrNo);
lvEstado=(function(e0){return function(){var r=e0.apply(this,arguments);try{fiMonta();}catch(e){console.error('ficha:',e);}return r;};})(lvEstado);
lvMonta=(function(m0){return function(){var r=m0.apply(this,arguments);try{fiMonta();}catch(e){console.error('ficha:',e);}return r;};})(lvMonta);
/* a tabela é redesenhada pelo painel: os rótulos das colunas voltam a cada pintura */
(function(){if(typeof pinta!=='function')return;var p0=pinta;pinta=function(){var r=p0.apply(this,arguments);try{fiRotulos(document.querySelector('#fo table.classif'));}catch(e){}return r;};})();
