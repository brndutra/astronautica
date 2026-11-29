/* ===== Folheto com abas: Ficha (com versão escolhível) e os três reinos =====
   O folheto da Ficha do Personagem (#fo) ganha abas de papel no topo:
     Ficha   · frente e verso; a versão (Campista, Einherji, Iniciado) é escolhível, não depende do tema.
     Espelho · céu natal, números e vocação            (antes: reino Urðarbrunnr do Diário)
     Névoa   · desembaraçar o que sente e o ikigai     (antes: reino Niflheim do Diário)
     Visão   · visão, áreas da vida, metas e decisão   (antes: reino Asgard do Diário)
   Os três reinos saem do Diário do Semideus. Os dados continuam os mesmos do AxisHub
   (state.espelho, state.planners.therapy/ikigai/decision e state.asgard), lidos por AX.st()
   e gravados por AX.save(); nada se perde na troca. Cada aba é um folheto de três dobras. */

/* nomes por versão: o nome canônico é a chave; cada versão mostra o seu */
var FI_VERSOES=[
 {k:'acampamento',tab:'Campista',fc:function(){return FC_GR;},kk:'folheto do acampamento · chalé 7',t:'Ficha do Campista',reg:'Registro do campista'},
 {k:'valhala',tab:'Einherji',fc:function(){return FC_TV;},kk:'folheto do hotel · andar 19',t:'Registro do Einherji',reg:'Registro do einherji'},
 {k:'egito',tab:'Iniciado',fc:function(){return FC_EG;},kk:'folheto da casa · nomo 21',t:'Papiro do Iniciado',reg:'Registro do iniciado'}];
var FI_ABAS=[
 {k:'ficha',t:'Ficha',n:{acampamento:'Ficha do Campista',valhala:'Registro do Einherji',egito:'Papiro do Iniciado'}},
 {k:'espelho',t:'Espelho',n:{acampamento:'Fonte Castália',valhala:'Poço de Urðr',egito:'Espelho de Hathor'},d:'quem você é: céu natal, números e vocação'},
 {k:'nevoa',t:'Névoa',n:{acampamento:'A Névoa',valhala:'Niflheim',egito:'Duat'},d:'desembaraçar o que sente e achar o seu ikigai'},
 {k:'visao',t:'Visão',n:{acampamento:'Olimpo',valhala:'Asgard',egito:'Campo de Juncos'},d:'para onde vai: visão, áreas, metas e decisões'}];
var FI_TEMA=TV_ON?'valhala':EG_ON?'egito':'acampamento';
var FI_VER=FI_TEMA,FI_ABA='ficha';
try{var _v=localStorage.getItem('astro_fi_versao');if(_v&&FI_VERSOES.some(function(x){return x.k===_v;}))FI_VER=_v;var _a=localStorage.getItem('astro_fi_aba');if(_a&&FI_ABAS.some(function(x){return x.k===_a;}))FI_ABA=_a;}catch(e){}
FI_AE_SEL=FI_VER;
var FI_VER_FC=FI_TEMA; /* versão que está montada agora nas dobras da frente */

/* o Panteão ganha os três reinos, pelo nome canônico */
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[0])return;var g=PANTEAO[0][1];
 FI_ABAS.slice(1).forEach(function(a){if(g.some(function(r){return r[0]===a.t;}))return;
  g.push([a.t,a.n.acampamento,a.n.valhala,a.n.egito,'aba do folheto da ficha · '+a.d]);});})();

/* ---------- dados do AxisHub ---------- */
function fiSt(){try{return (typeof AX!=='undefined'&&AX.st)?AX.st():null;}catch(e){return null;}}
var FI_SALVA_T=0;
function fiSalva(){clearTimeout(FI_SALVA_T);FI_SALVA_T=setTimeout(function(){try{AX.save();}catch(e){}var m=document.getElementById('fo-salvo');if(m){m.textContent='guardado';setTimeout(function(){if(m.textContent==='guardado')m.textContent='';},1600);}},500);}
function fiPl(id){var st=fiSt();if(!st)return null;st.planners=st.planners||{};return (st.planners[id]=st.planners[id]||{});}

/* pedaços de folheto */
function fiE(t){return esc(t==null?'':t);}
function fiCampo(rot,attr,v,ph){return '<label class="fr-c"><span>'+rot+'</span><input type="text" '+attr+' value="'+fiE(v)+'" placeholder="'+fiE(ph||'…')+'"></label>';}
function fiTexto(rot,attr,v,ph,lin){return '<label class="fr-t"><span>'+rot+'</span><textarea '+attr+' rows="'+(lin||3)+'" placeholder="'+fiE(ph||'…')+'">'+fiE(v)+'</textarea></label>';}
function fiSec(t,html){return '<section class="fr-sec"><h4>'+t+'</h4>'+html+'</section>';}
function fiDobra(t,html){return '<div class="fo-p"><div class="lv-folha fr-folha"><header class="lv-cab"><span class="lv-t">'+t+'</span></header><div class="lv-corpo">'+html+'</div></div></div>';}
/* escolhas: guardam a lista do que foi marcado; o que já estava guardado e saiu das opções continua aparecendo */
function fiChips(rot,pl,key,ops){var D=fiPl(pl)||{},sel=Array.isArray(D[key])?D[key]:[],extra=sel.filter(function(x){return ops.indexOf(x)<0;});
 return '<div class="fr-ch"><span>'+rot+'</span><div>'+ops.concat(extra).map(function(o){return '<button type="button" data-frchip="'+pl+'|'+key+'|'+fiE(o)+'" aria-pressed="'+(sel.indexOf(o)>=0)+'">'+fiE(o)+'</button>';}).join('')+'</div></div>';}
/* listas numeradas (colunas antigas): mostra as linhas preenchidas e uma vazia, no mínimo n */
function fiLista(rot,pl,key,n,max){var D=fiPl(pl)||{},arr=Array.isArray(D[key])?D[key]:[],ult=-1;arr.forEach(function(v,i){if(v)ult=i;});var q=Math.min(max||8,Math.max(n,ult+2)),h='';
 for(var i=0;i<q;i++)h+='<input type="text" data-frcol="'+pl+'|'+key+'|'+i+'" value="'+fiE(arr[i]||'')+'" placeholder="'+(i+1)+'.">';
 return '<div class="fr-l"><span>'+rot+'</span>'+h+'</div>';}
function fiPlTx(rot,pl,key,ph,lin){var D=fiPl(pl)||{};return fiTexto(rot,'data-frpl="'+pl+'|'+key+'"',D[key],ph,lin);}
function fiPlCampo(rot,pl,key,ph){var D=fiPl(pl)||{};return fiCampo(rot,'data-frpl="'+pl+'|'+key+'"',D[key],ph);}

/* ---------- Espelho: céu natal, números e vocação ---------- */
function fiEspelhoHTML(){var st=fiSt();if(!st)return null;var E=(st.espelho=st.espelho||{});
 var v=function(k,d){return E[k]!=null&&E[k]!==''?E[k]:d;};
 var c=function(rot,k,d){return fiCampo(rot,'data-fresp="'+k+'"',v(k,d));};
 var t=function(rot,k,d,lin){return fiTexto(rot,'data-fresp="'+k+'"',v(k,d),'…',lin);};
 var d1=fiSec('Os sete pontos do mapa','<div class="fr-linhas">'+
   c('☉ Sol','sun','Sagitário · Casa 9')+c('↑ Ascendente','asc','Áries')+c('☾ Lua','moon','Escorpião · Casa 7')+
   c('☿ Mercúrio','merc','Sagitário · Casa 9')+c('♀ Vênus','venus','Aquário · Casa 10')+c('♂ Marte','mars','Libra · Casa 7')+c('MC Meio do Céu','mc','Capricórnio')+'</div>')+
  fiSec('Leitura do céu',t('','astralRead','Fogo dominante: impulso, coragem e fé no sentido. A Casa 9 forma a identidade pelo estudo, pela lei e pela transmissão de valores.',5));
 var num=function(rot,k,kd,dn,dd){return '<div class="fr-num"><span>'+rot+'</span><input type="text" data-fresp="'+k+'" value="'+fiE(v(k,dn))+'" maxlength="3"><input type="text" class="fr-num-d" data-fresp="'+kd+'" value="'+fiE(v(kd,dd))+'"></div>';};
 var d2=fiSec('Os três números',num('Motivação','mot','motd','2','Paz, parceria, diplomacia.')+num('Expressão','exp','expd','6','Cuidado, estética, serviço.')+num('Destino','des','desd','7','Estudo, análise e fé no sentido.'))+
  fiSec('Síntese dos números',t('','numRead','A motivação 2 suaviza conflitos; a expressão 6 constrói harmonia concreta; o destino 7 pede estudo fundo. Juntos pedem equilíbrio entre acolher e se posicionar.',5));
 var dirs=['Triagem e guia','Orientação','Ensino','Curadoria','Estratégia'];
 var d3=fiSec('Eixo da vocação','<div class="fr-linhas">'+c('Casa 2','c2','Valor, triagem, recursos')+c('Casa 7','c7','Orientação relacional')+c('Casa 9','c9','Ensino, sentido, direção')+'</div>'+
   '<div class="fr-l"><span>Direções possíveis</span>'+dirs.map(function(p,i){return '<input type="text" data-fresp="dir'+i+'" value="'+fiE(v('dir'+i,p))+'">';}).join('')+'</div>'+t('Plano de vocação','profRead','Explorar sem se dispersar; orientar sem virar dono da verdade; cuidar sem se apagar.',3))+
  fiSec('Frase-guia',t('','quote','Explorar sem se dispersar; orientar sem virar dono da verdade; cuidar sem se apagar.',2))+
  fiSec('Princípios do dia','<div class="fr-l">'+['Decidir o próximo passo, não a vida toda.','Buffer antes de blocos pesados.','Descanso é bloco positivo, não vazio.'].map(function(p,i){return '<input type="text" data-fresp="prin'+i+'" value="'+fiE(v('prin'+i,p))+'">';}).join('')+'</div>')+
  fiSec('Tensão a vigiar','<div class="fr-tensao"><input type="text" data-fresp="tA" value="'+fiE(v('tA','velocidade'))+'"><b>×</b><input type="text" data-fresp="tB" value="'+fiE(v('tB','cautela'))+'"></div>'+t('','tNote','Quando acelerar demais, voltar ao corpo e ao próximo passo concreto.',2));
 return fiDobra('Céu natal',d1)+fiDobra('Números',d2)+fiDobra('Vocação e síntese',d3);}

/* ---------- Névoa: o que sente, de onde vem e o ikigai ---------- */
function fiNevoaHTML(){if(!fiSt())return null;
 var d1=fiSec('O que está acontecendo',fiPlTx('O drama do momento','therapy','drama','o que aconteceu, sem enfeite',4)+fiPlTx('Como eu me sinto sobre isso','therapy','feelingAbout','…',3))+
  fiSec('O que eu sinto',fiChips('O que aparece por fora','therapy','feel1',['Raiva','Medo','Alegria','Tristeza','Cinismo','Impotência','Perseguição','Dormência'])+
   fiChips('O que tem por baixo','therapy','feel2',['Alívio','Desânimo','Estresse','Solidão','Empolgação','Inveja','Vergonha','Cansaço']));
 var d2=fiSec('De onde vem',fiChips('Isso provavelmente vem de','therapy','source',['Mãe','Pai','Parceria','Trabalho','Outras pessoas','Eu','Criança interior','Corpo e sono','Limites','Má sorte'])+
   fiLista('Influências de agora','therapy','present',3,6)+fiLista('Questões antigas','therapy','past',3,6))+
  fiSec('O que fazer com isso',fiPlTx('O que isso significa','therapy','meaning','…',3)+
   fiChips('Saída','therapy','breakthrough',['Conversar com alguém','Levar para a terapia','Cuidar do corpo primeiro','Escrever e soltar','Já entendi, sigo em frente']));
 var d3=fiSec('Os quatro círculos',fiPlTx('O que eu amo','ikigai','love','',2)+fiPlTx('No que sou bom','ikigai','goodAt','',2)+fiPlTx('O que o mundo precisa','ikigai','worldNeeds','',2)+fiPlTx('Pelo que posso ser pago','ikigai','paidFor','',2))+
  fiSec('Onde eles se cruzam','<div class="fr-linhas">'+fiPlCampo('Paixão','ikigai','passion','amo + sou bom')+fiPlCampo('Missão','ikigai','mission','amo + o mundo precisa')+fiPlCampo('Profissão','ikigai','profession','sou bom + sou pago')+fiPlCampo('Vocação','ikigai','vocation','o mundo precisa + sou pago')+'</div>')+
  fiSec('Caminhos possíveis',fiLista('Caminho 1','ikigai','alt1',2,4)+fiLista('Caminho 2','ikigai','alt2',2,4)+fiLista('Caminho 3','ikigai','alt3',2,4));
 return fiDobra('Desembaraçar',d1)+fiDobra('A raiz',d2)+fiDobra('Ikigai',d3);}

/* ---------- Visão: visão, áreas, metas e decisão ---------- */
function fiVisaoHTML(){var st=fiSt();if(!st||!st.asgard)return null;var A=st.asgard,areas=A.areas||[],goals=A.goals||[];
 var med=function(id){var gs=goals.filter(function(g){return g.area===id;});if(!gs.length)return null;return Math.round(gs.reduce(function(s,g){return s+(+g.progress||0);},0)/gs.length);};
 var d1=fiSec('Minha visão',fiTexto('','data-frvisao',A.vision,'Quem eu quero ser, a vida que estou construindo, os princípios que me guiam…',6))+
  fiSec('Áreas da vida','<ul class="fr-areas">'+areas.map(function(a){var m=med(a.id),n=goals.filter(function(g){return g.area===a.id;}).length;
   return '<li style="--cc:'+fiE(a.color||'#8a5a1e')+'"><i>'+fiE(a.ic||'•')+'</i><input type="text" data-frarea="'+fiE(a.id)+'" value="'+fiE(a.name)+'" aria-label="Nome da área"><small>'+(n?n+(n===1?' meta':' metas')+' · '+m+'%':'sem meta')+'</small><b style="width:'+(m||0)+'%"></b></li>';}).join('')+'</ul>');
 var op=function(sel){return areas.map(function(a){return '<option value="'+fiE(a.id)+'"'+(a.id===sel?' selected':'')+'>'+fiE((a.ic?a.ic+' ':'')+a.name)+'</option>';}).join('');};
 var d2=fiSec('Onde quero chegar',goals.map(function(g){var ar=areas.filter(function(a){return a.id===g.area;})[0];
   return '<div class="fr-meta" style="--cc:'+fiE(ar&&ar.color||'#8a5a1e')+'" data-frmeta="'+fiE(g.id)+'">'+
    '<div class="fr-meta-top"><select data-frg="area" aria-label="Área">'+op(g.area)+'</select><button type="button" data-frgdel title="Excluir esta meta" aria-label="Excluir esta meta">×</button></div>'+
    '<input type="text" class="fr-meta-t" data-frg="title" value="'+fiE(g.title)+'" placeholder="meta">'+
    '<div class="fr-linhas">'+fiCampo('Alvo','data-frg="target"',g.target)+fiCampo('Horizonte','data-frg="horizon"',g.horizon,'ano')+'</div>'+
    '<div class="fr-prog"><input type="range" min="0" max="100" step="5" data-frg="progress" value="'+(+g.progress||0)+'" aria-label="Progresso"><b>'+(+g.progress||0)+'%</b></div>'+
    fiTexto('Por quê','data-frg="why"',g.why,'…',2)+'</div>';}).join('')+'<button type="button" class="fr-add" data-frgadd>+ nova meta</button>');
 var d3=fiSec('O dilema','<div class="fr-linhas">'+(function(){var D=fiPl('decision')||{};var c=function(rot,k){var a=Array.isArray(D[k])?D[k]:[];return fiCampo(rot,'data-frcol="decision|'+k+'|0"',a[0]);};return c('Dilema','dilemma')+c('Data','date')+c('Decidir até','neededBy');})()+'</div>'+
   fiChips('Peso','decision','importance',['Pequeno','Não é grave','Vale a pena','Pesado','Muda a vida'])+fiChips('Onde estou','decision','indecision',['Em dúvida','Dividido','Neutro','Inclinado','Decidido']))+
  fiSec('Cenários',fiPlTx('Melhor cenário','decision','best','',2)+fiPlTx('Pior cenário','decision','worst','',2))+
  fiSec('Pesar',fiLista('O que o corpo diz','decision','gut',2,7)+fiLista('Prós','decision','pros',3,7)+fiLista('Contras','decision','cons',3,7))+
  fiSec('Decidir',fiPlTx('Conclusão intuitiva','decision','intuitive','',2)+fiPlTx('Conclusão racional','decision','rational','',2)+fiPlTx('Decisão','decision','decision','',2)+fiPlTx('Próximos passos','decision','next','',2));
 return fiDobra('Visão e áreas',d1)+fiDobra('Metas',d2)+fiDobra('Decisão',d3);}

/* ---------- montagem das abas e do seletor de versão ---------- */
/* texto por innerHTML: o tradutor de termos do tema reescreve o que passa por textContent */
function fiTx(el,t){if(el&&el._fiTx!==t){el._fiTx=t;el.innerHTML=esc(t);}}
function fiVerNome(k){return (FI_VERSOES.filter(function(x){return x.k===k;})[0]||FI_VERSOES[0]);}
function fiAbasMonta(fo){var cab=fo.querySelector('.fo-cab');if(!cab)return;
 /* seletor de versão ao lado do título */
 var vs=cab.querySelector('.fo-ver');
 if(!vs){vs=document.createElement('div');vs.className='fo-ver';vs.setAttribute('role','radiogroup');vs.setAttribute('aria-label','Versão da ficha');
  vs.innerHTML='<span>versão</span>'+FI_VERSOES.map(function(x){return '<button type="button" role="radio" data-fover="'+x.k+'">'+x.tab+'</button>';}).join('');
  var tt=cab.firstElementChild;if(tt)tt.appendChild(vs);
  vs.addEventListener('click',function(e){var b=e.target.closest('[data-fover]');if(b)fiVersao(b.getAttribute('data-fover'));});}
 /* abas de papel entre o cabeçalho e as dobras */
 var ab=fo.querySelector('.fo-abas');
 if(!ab){ab=document.createElement('nav');ab.className='fo-abas';ab.setAttribute('role','tablist');ab.setAttribute('aria-label','Abas do folheto');
  ab.innerHTML=FI_ABAS.map(function(a){return '<button type="button" role="tab" data-foaba="'+a.k+'"><b>'+a.t+'</b><small></small></button>';}).join('')+'<span class="fo-salvo" id="fo-salvo" aria-live="polite"></span>';
  cab.parentNode.insertBefore(ab,cab.nextSibling);
  ab.addEventListener('click',function(e){var b=e.target.closest('[data-foaba]');if(b)fiAba(b.getAttribute('data-foaba'));});}
 var rp=fo.querySelector('.fo-reino');
 if(!rp){rp=document.createElement('div');rp.className='fo-dobras fo-reino';rp.hidden=true;fo.appendChild(rp);fiReinoEventos(rp);}}

function fiAbasPinta(){var fo=document.getElementById('fo');if(!fo)return;var V=fiVerNome(FI_VER);
 Array.prototype.forEach.call(fo.querySelectorAll('[data-fover]'),function(b){var on=b.getAttribute('data-fover')===FI_VER;if(b.getAttribute('aria-checked')!==String(on))b.setAttribute('aria-checked',String(on));
  b.title=(b.getAttribute('data-fover')===FI_TEMA?'a versão do seu tema · ':'')+fiVerNome(b.getAttribute('data-fover')).t;});
 Array.prototype.forEach.call(fo.querySelectorAll('[data-foaba]'),function(b){var k=b.getAttribute('data-foaba'),a=FI_ABAS.filter(function(x){return x.k===k;})[0],on=k===FI_ABA;
  if(b.getAttribute('aria-selected')!==String(on))b.setAttribute('aria-selected',String(on));fiTx(b.querySelector('small'),a.n[FI_VER]);if(a.d)b.title=a.d;});
 var k=fo.querySelector('.fo-k'),t=fo.querySelector('.fo-cab b');fiTx(k,V.kk);fiTx(t,V.t);fiTx(fo.querySelector('.lv-folha[data-folha="registro"] .lv-t'),V.reg);
 fo.setAttribute('data-ver',FI_VER);fo.setAttribute('data-aba',FI_ABA);
 /* na aba Ficha valem frente e verso; nas outras, as dobras do reino */
 var fr=fo.querySelector('.fo-frente'),ve=fo.querySelector('.fo-verso'),rp=fo.querySelector('.fo-reino'),fi=FI_ABA==='ficha';
 if(!fi){if(fr&&!fr.hidden)fr.hidden=true;if(ve&&!ve.hidden)ve.hidden=true;}
 if(rp&&rp.hidden!==fi)rp.hidden=fi;
 var vb=fo.querySelector('[data-fovira]');if(vb&&vb.hidden!==!fi)vb.hidden=!fi;}

function fiAba(k){FI_ABA=k;try{localStorage.setItem('astro_fi_aba',k);}catch(e){}
 if(k==='ficha'){fiAbasPinta();try{fiFace();}catch(e){}return;}
 fiReinoPinta(true);fiAbasPinta();}
function fiReinoPinta(topo){var rp=document.querySelector('#fo .fo-reino');if(!rp||FI_ABA==='ficha')return;
 var h=FI_ABA==='espelho'?fiEspelhoHTML():FI_ABA==='nevoa'?fiNevoaHTML():fiVisaoHTML();
 if(h==null)h=fiDobra('Carregando','<p class="fr-vz">Os dados ainda estão chegando. Abra a aba de novo em alguns segundos.</p>')+'<div class="fo-p"></div><div class="fo-p"></div>';
 rp.setAttribute('data-reino',FI_ABA);rp.innerHTML=h;if(topo)Array.prototype.forEach.call(rp.querySelectorAll('.fo-p'),function(p){p.scrollTop=0;});}

/* edição dentro das abas dos reinos: grava no estado do AxisHub sem redesenhar (não perde o foco) */
function fiReinoEventos(rp){
 rp.addEventListener('input',function(e){var el=e.target,st=fiSt();if(!st)return;var a;
  if((a=el.getAttribute('data-fresp'))!=null){(st.espelho=st.espelho||{})[a]=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frpl'))!=null){var p=a.split('|');fiPl(p[0])[p[1]]=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frcol'))!=null){var q=a.split('|'),D=fiPl(q[0]);if(!Array.isArray(D[q[1]]))D[q[1]]=[];D[q[1]][+q[2]]=el.value;fiSalva();return;}
  if(el.hasAttribute('data-frvisao')){st.asgard.vision=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frarea'))!=null){var ar=st.asgard.areas.filter(function(x){return x.id===a;})[0];if(ar){ar.name=el.value;fiSalva();}return;}
  if((a=el.getAttribute('data-frg'))!=null){var c=el.closest('[data-frmeta]'),g=c&&st.asgard.goals.filter(function(x){return x.id===c.getAttribute('data-frmeta');})[0];if(!g)return;
   if(a==='progress'){g.progress=+el.value;var b=el.parentNode.querySelector('b');if(b)b.textContent=el.value+'%';}else g[a]=el.value;fiSalva();}});
 rp.addEventListener('change',function(e){var el=e.target;if(el.getAttribute('data-frg')==='area'||el.getAttribute('data-frg')==='progress'){fiReinoPintaMantendo();}});
 rp.addEventListener('click',function(e){var st=fiSt();if(!st)return;var b;
  if((b=e.target.closest('[data-frchip]'))){var p=b.getAttribute('data-frchip').split('|'),D=fiPl(p[0]),k=p[1],o=p.slice(2).join('|');var arr=Array.isArray(D[k])?D[k]:(D[k]=[]);var i=arr.indexOf(o);
   if(i>=0)arr.splice(i,1);else arr.push(o);b.setAttribute('aria-pressed',String(i<0));fiSalva();return;}
  if(e.target.closest('[data-frgadd]')){var A=st.asgard;A.goals.push({id:(AX.uid?AX.uid():String(Date.now())),area:A.areas[0]&&A.areas[0].id,title:'',why:'',target:'',horizon:'',progress:0});fiSalva();fiReinoPintaMantendo(true);return;}
  if((b=e.target.closest('[data-frgdel]'))){var c=b.closest('[data-frmeta]'),id=c&&c.getAttribute('data-frmeta'),g=st.asgard.goals.filter(function(x){return x.id===id;})[0];
   if(!g)return;if((g.title||g.why||g.target)&&!window.confirm('Excluir a meta "'+(g.title||'sem título')+'"?'))return;
   st.asgard.goals=st.asgard.goals.filter(function(x){return x.id!==id;});fiSalva();fiReinoPintaMantendo();}});}
/* redesenha a aba guardando a rolagem de cada dobra; com "foco", vai para a meta nova */
function fiReinoPintaMantendo(foco){var rp=document.querySelector('#fo .fo-reino');if(!rp)return;var sc=Array.prototype.map.call(rp.querySelectorAll('.fo-p'),function(p){return p.scrollTop;});
 fiReinoPinta(false);Array.prototype.forEach.call(rp.querySelectorAll('.fo-p'),function(p,i){p.scrollTop=sc[i]||0;});
 if(foco){var m=rp.querySelectorAll('[data-frmeta]'),u=m[m.length-1];if(u){var t=u.querySelector('.fr-meta-t');try{u.scrollIntoView({block:'nearest'});t.focus();}catch(e){}}}}

/* troca a versão do folheto: título, frente da ficha, alter ego e nomes das abas */
function fiVersao(k){if(!FI_VERSOES.some(function(x){return x.k===k;}))return;FI_VER=k;try{localStorage.setItem('astro_fi_versao',k);}catch(e){}
 FI_AE_SEL=k;try{var ae=document.querySelector('#fo .fi-ae');if(ae)fiAePinta(ae.parentNode);}catch(e){}
 fiFrente();fiAbasPinta();}
function fiFrente(){if(FI_VER_FC===FI_VER)return;var f=document.getElementById('fc-ficha');if(!f||typeof lvCorpo!=='function')return;
 var html=fiVerNome(FI_VER).fc();if(!html)return;FI_VER_FC=FI_VER;
 ['atrib','dons','destino'].forEach(function(id){var c=lvCorpo(id);if(c)while(c.firstChild)c.removeChild(c.firstChild);});
 f.innerHTML=html;delete f.dataset.lv;try{lvMonta();}catch(e){}try{acColar();}catch(e){}}

/* o folheto é montado/atualizado junto com o resto da ficha */
fiMonta=(function(m0){return function(){var r=m0.apply(this,arguments);var fo=document.getElementById('fo');if(!fo)return r;
 fiAbasMonta(fo);if(FI_VER!==FI_VER_FC)fiFrente();
 var rp=fo.querySelector('.fo-reino');if(rp&&FI_ABA!=='ficha'&&!rp.firstChild)fiReinoPinta(true);
 fiAbasPinta();return r;};})(fiMonta);
/* ver o verso só vale na aba Ficha */
fiFace=(function(f0){return function(f){if(FI_ABA!=='ficha'){if(f){FI_ABA='ficha';try{localStorage.setItem('astro_fi_aba','ficha');}catch(e){}}else{fiAbasPinta();return;}}var r=f0.apply(this,arguments);fiAbasPinta();return r;};})(fiFace);

/* os reinos saem do Diário do Semideus */
lvFolhas=(function(f0){return function(){return f0.apply(this,arguments).filter(function(f){return f.id!=='reinos';});};})(lvFolhas);
/* quem pedia a página dos reinos agora abre a aba Espelho do folheto */
lvIrNo=(function(f0){return function(id){if(id==='reinos'){LV_MODO='ficha';fiAba('espelho');try{lvEstado();}catch(e){}return true;}return f0.apply(this,arguments);};})(lvIrNo);
