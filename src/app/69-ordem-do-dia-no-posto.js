/* ======================= Ordem do Dia no Posto (cartão do meio, que era a Arena) =======================
   De cima para baixo, como na prévia do Convés:
   · cabeçalho: título, botão da Fogueira e contador do dia; a Fogueira (op2FogHTML, 24) abre logo abaixo dele;
   · sub-cabeçalho preso: as 3 prioridades do dia (as mesmas da Programação: arD().d[dia].prioridades, com o
     "feito" em .top[i].ok) e, ao lado, o arcano e a runa do dia (um sorteio por dia, muda à meia-noite);
   · abas: Hoje (bússola de Dédalo + gabinete, chalé, diárias e profecia, com filtros), Agenda de Bordo
     (clAgendaHoje, 49, com o que foi feito de verdade no meio: sessões do cronômetro e registros à mão) e
     Registros (tudo o que foi anotado hoje: Diário de Bordo, leituras e palavras);
   · rodapé preso: os hábitos do dia (S.hab), que saem do Plano de Navegação. */
var OD={aba:'hoje',f:'',rf:'',fogo:false,ora:''};
(function(){try{var o=JSON.parse(localStorage.getItem('astro_od')||'{}');if(o.aba)OD.aba=o.aba;if(o.f!=null)OD.f=o.f;if(o.rf!=null)OD.rf=o.rf;if(o.fogoX)OD.fogoX=o.fogoX;}catch(e){}})();
function odSalva(){try{localStorage.setItem('astro_od',JSON.stringify({aba:OD.aba,f:OD.f,rf:OD.rf,fogoX:OD.fogoX||''}));}catch(e){}}
/* a runa do dia fica guardada com o resto do estado (o normaliza joga fora o que não conhece) */
(function(){var n0=normaliza;normaliza=function(p){var b=n0(p);if(p&&p.runaDia&&typeof p.runaDia==='object')b.runaDia=p.runaDia;return b;};})();
(function(){try{var r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.runaDia&&!S.runaDia)S.runaDia=r.runaDia;}catch(e){}})();
var OD_RUNAS=[['ᚠ','Fehu','o que você já tem rende se for usado hoje'],['ᚢ','Uruz','força bruta: comece pelo mais pesado'],['ᚦ','Thurisaz','um espinho no caminho: contorne, não brigue'],
 ['ᚨ','Ansuz','a palavra certa abre a porta: escreva, pergunte'],['ᚱ','Raido','a viagem é o método: siga a rota marcada'],['ᚲ','Kenaz','a tocha acende: estude o que estava escuro'],
 ['ᚷ','Gebo','troca justa: peça ajuda e ofereça'],['ᚹ','Wunjo','alegria de tarefa feita: feche uma pendência'],['ᚺ','Hagalaz','granizo passa: aguente o dia ruim sem decidir nada grande'],
 ['ᚾ','Naudiz','a necessidade ensina: faça só o essencial'],['ᛁ','Isaz','gelo: pare o que está girando à toa'],['ᛃ','Jera','colheita: o esforço de antes paga hoje'],
 ['ᛇ','Eihwaz','o teixo resiste: persistência, não pressa'],['ᛈ','Perthro','o copo dos dados: deixe espaço para o imprevisto'],['ᛉ','Algiz','proteção: guarde os limites do seu tempo'],
 ['ᛊ','Sowilo','o sol guia: vá direto ao alvo'],['ᛏ','Tiwaz','Tyr: cumpra o combinado, mesmo custando'],['ᛒ','Berkano','crescimento lento: cuide do começo'],
 ['ᛖ','Ehwaz','cavalo e cavaleiro: confie na parceria'],['ᛗ','Mannaz','você entre os outros: alinhe com a equipe'],['ᛚ','Laguz','a água segue: vá com o fluxo, não contra'],
 ['ᛜ','Ingwaz','semente guardada: termine antes de começar outra'],['ᛞ','Dagaz','amanhecer: a virada começa num passo'],['ᛟ','Othala','a casa: arrume o que é seu']];
function odRunaIdx(d){var h=7,s=d+'|runa|'+((typeof acCampista==='function'&&acCampista().nome)||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%OD_RUNAS.length;}
function odHM(ms){var x=new Date(ms);return String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0');}
function odMin(n){n=Math.round(n||0);return n>=60?Math.floor(n/60)+'h'+(n%60?' '+String(n%60).padStart(2,'0')+'min':''):n+' min';}
function odDia(){var A=arD(),d=hoje();A.d[d]=A.d[d]||{};var D=A.d[d];D.prioridades=Array.isArray(D.prioridades)?D.prioridades:[];while(D.prioridades.length<3)D.prioridades.push({t:'',min:60});D.top=Array.isArray(D.top)?D.top:[];return D;}

/* ---------- sub-cabeçalho: prioridades + arcano e runa ---------- */
function odPrioHTML(){var D=odDia();
 return '<div class="od-prio"><span class="op-k">3 prioridades</span><ol>'+[0,1,2].map(function(i){var p=D.prioridades[i]||{},t=(p.t||'').trim(),ok=!!(D.top[i]&&D.top[i].ok);
  if(!t)return '<li class="od-vz"><i>'+(i+1)+'</i><button type="button" class="od-def" data-ci-programacao>definir prioridade</button></li>';
  return '<li class="'+(ok?'ok':'')+'"><i>'+(i+1)+'</i><button type="button" class="op-ck" data-odp="'+i+'" aria-pressed="'+ok+'" aria-label="'+(ok?'desmarcar ':'concluir ')+esc(t)+'">'+(ok?'✓':'')+'</button>'+
   '<span title="'+esc(t)+'">'+esc(t)+'</span>'+(ok?'':'<button type="button" class="od-mira" data-odmira="'+i+'" title="começar um foco com esta prioridade no Escudo" aria-label="começar um foco com '+esc(t)+'">→◎</button>')+'</li>';}).join('')+'</ol></div>';}
function odOra(){var hj=hoje(),T=S.tarot||{},R=S.runaDia||{},c=T.dia===hj&&AC_ARCANOS[T.i],r=R.dia===hj&&OD_RUNAS[R.i];return {c:c||null,r:r||null};}
function odOraHTML(){var O=odOra(),bt=function(k,x,ic,lab,nome,tit){return '<button type="button" class="od-ora'+(x?' vira':'')+(OD.ora===k?' on':'')+'" data-odora="'+k+'" aria-pressed="'+(OD.ora===k)+'" title="'+esc(tit)+'"><i>'+ic+'</i><span><small>'+lab+'</small><b>'+nome+'</b></span></button>';};
 return '<div class="od-oraculo">'+bt('arc',O.c,O.c?esc(O.c[2]):'✦','arcano',O.c?esc(O.c[1]):'tirar',O.c?O.c[1]+' · '+O.c[3]:'arcano do dia · tira uma vez, muda à meia-noite')+
  bt('run',O.r,O.r?O.r[0]:'ᚱ','runa',O.r?esc(O.r[1]):'tirar',O.r?O.r[1]+' · '+O.r[2]:'runa do dia · tira uma vez, muda à meia-noite')+'</div>';}
function odOraMsg(){var O=odOra();if(OD.ora==='arc'&&O.c)return '<p class="od-ora-msg"><b>'+esc(O.c[1])+' ('+esc(O.c[0])+')</b> '+esc(O.c[3])+'</p>';
 if(OD.ora==='run'&&O.r)return '<p class="od-ora-msg"><b>'+O.r[0]+' '+esc(O.r[1])+'</b> '+esc(O.r[2])+'</p>';return '';}

/* ---------- aba Hoje: os grupos que a Arena já montava (22, 23, 24), com filtros ---------- */
var OD_FILTROS=[['','tudo'],['gab','gabinete'],['ch','chalé'],['q','diárias'],['pf','profecia']];
function odGrupoK(t){t=(t||'').toLowerCase();return /chal/.test(t)?'ch':/diári/.test(t)?'q':/profecia/.test(t)?'pf':'gab';}
function odHojeHTML(arena){var i=arena.indexOf('<div class="op-tudo-c">'),grupos=arena,topo='';
 if(i>=0){var j=arena.lastIndexOf('</div></details>');grupos=arena.slice(i+23,j>i?j:arena.length);var k=arena.indexOf('<details class="op-tudo"');var ig=arena.indexOf('<div class="op-bus'),ifo=arena.indexOf('<div class="op-fog');var a0=Math.min.apply(null,[ig,ifo].filter(function(x){return x>=0&&x<k;}).concat([k]));topo=arena.slice(a0,k);}
 if(/class="op-fog"/.test(topo))topo='';
 var tmp=document.createElement('div');tmp.innerHTML=grupos;
 Array.prototype.forEach.call(tmp.querySelectorAll(':scope>.op-grp,:scope>*>.op-grp'),function(g){var k=odGrupoK((g.querySelector('.op-k')||{}).textContent);g.setAttribute('data-odg',k);if(OD.f&&OD.f!==k)g.hidden=true;});
 return topo+'<div class="od-filtros" role="group" aria-label="filtrar a lista">'+OD_FILTROS.map(function(f){return '<button type="button" class="od-chip'+(OD.f===f[0]?' on':'')+'" data-odf="'+f[0]+'" aria-pressed="'+(OD.f===f[0])+'">'+f[1]+'</button>';}).join('')+'</div>'+
  tmp.innerHTML+'<div class="op-add"><input data-opadd placeholder="+ tarefa do Chalé" maxlength="80"></div>';}

/* ---------- aba Agenda de Bordo: agenda, toques e grade de hoje, com o que foi feito de verdade no meio ---------- */
function odFeitos(){var hj=hoje(),F=[];
 try{vxData().sessions.forEach(function(s){if(s.day!==hj)return;var m=+s.minutes||0;if(m<1)return;var ts=+((String(s.id).match(/(\d{12,})/)||[])[1]||0),fim=s.fim||0,ini=s.ini||(ts||0);
  var mi=ini?new Date(ini).getHours()*60+new Date(ini).getMinutes():-1;F.push({m:mi,h:ini?odHM(ini):'',t:(s.result||s.task||'foco').replace(/<[^>]*>/g,''),min:m,man:/^odm/.test(String(s.id)),fimH:ini?odHM(ini+m*60000):''});});}catch(e){}
 return F;}
function odAgHTML(){var L=[],a=opMin(),F=odFeitos(),tot=0,nx=-1,K={agenda:'agenda',concha:'toque',grade:'grade'};
 try{L=clAgendaHoje().slice();}catch(e){}
 F.forEach(function(f){tot+=f.min;});
 var T=L.map(function(x){return {m:x.m,h:x.h,t:x.t,k:x.k,dia:x.k==='agenda'&&x.m===0&&/dia/.test(x.h)};}).concat(F.filter(function(f){return f.m>=0;}).map(function(f){return {m:f.m,h:f.h,t:f.t,k:'feito',f:f};}));
 T.sort(function(p,q){return p.m-q.m;});
 T.forEach(function(x,i){if(nx<0&&x.k!=='feito'&&x.m>=a&&!x.dia)nx=i;});
 var h='';
 if(nx>=0){var p=T[nx];h+='<div class="od-prox"><small>próximo · em '+odMin(p.m-a)+'</small><b><time>'+esc(p.h)+'</time> '+esc(p.t)+'</b><span>'+K[p.k]+'</span></div>';}
 h+='<div class="od-ag-cab"><span class="op-k">'+esc(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'}))+'</span><span class="od-feito-p" title="tempo feito de verdade hoje">feito <b>'+odMin(tot)+'</b></span></div>';
 var sem=F.filter(function(f){return f.m<0;});
 h+=T.length||sem.length?'<ol class="od-ag">'+T.map(function(x,i){if(x.k==='feito')return '<li class="od-fei"><time>'+esc(x.h)+'</time><span>'+esc(x.t)+'<em>'+esc(x.f.h)+'–'+esc(x.f.fimH)+' · '+odMin(x.f.min)+'</em></span><small>feito '+(x.f.man?'✎':'⏱')+'</small></li>';
   return '<li class="'+(i===nx?'od-agora':(x.h!=='dia todo'&&x.m<a?'od-foi':''))+'"><time'+(x.h==='dia todo'?' class="od-tdia" title="dia todo"':'')+'>'+esc(x.h==='dia todo'?'dia':x.h)+'</time><span>'+esc(x.t)+'</span><small>'+K[x.k]+'</small></li>';}).join('')+
   sem.map(function(f){return '<li class="od-fei"><time>—</time><span>'+esc(f.t)+'<em>'+odMin(f.min)+'</em></span><small>feito ⏱</small></li>';}).join('')+'</ol>'
  :'<p class="op-vz">Nenhum compromisso, toque ou horário registrado para hoje.</p>';
 var d=new Date(),hh=odHM(d.getTime()-30*60000),ag=odHM(d.getTime());
 h+='<details class="od-man"'+(OD.man?' open':'')+'><summary data-odman>✎ registrar feito à mão</summary><div class="od-man-c"><input data-odman-t maxlength="120" placeholder="o que fez"><div class="od-man-h"><input type="time" data-odman-i value="'+hh+'" aria-label="início"><span>até</span><input type="time" data-odman-f value="'+ag+'" aria-label="fim"><button type="button" class="op-pri" data-odman-ok>registrar</button></div></div></details>';
 var prox='';try{prox=typeof agListaHTML==='function'?agListaHTML(7):'';}catch(e){}
 if(prox)h+='<div class="od-7"><span class="op-k">próximos sete dias</span>'+prox+'</div>';
 return h;}
function odManual(){var o=document.getElementById('modo-op'),q=function(s){return o&&o.querySelector(s);},t=q('[data-odman-t]'),i=q('[data-odman-i]'),f=q('[data-odman-f]');if(!t||!i||!f)return;
 var v=t.value.trim();if(!v){t.focus();return;}var a=(i.value||'').split(':'),b=(f.value||'').split(':'),m=(+b[0]*60+ +b[1])-(+a[0]*60+ +a[1]);if(!(m>0)){f.focus();return;}
 var d=new Date();d.setHours(+a[0],+a[1],0,0);var ini=d.getTime();
 vxData().sessions.push({id:'odm'+ini,day:hoje(),task:null,minutes:m,result:v.slice(0,120),ini:ini});try{vxSave();}catch(e){grava();}
 OD.man=false;t.value='';try{op2XP(0,null,'feito registrado · '+odMin(m));}catch(e){}odRepinta();}

/* ---------- aba Registros: tudo o que foi anotado hoje ---------- */
var OD_TIPOS=['acontecimento','vitória','ideia','pendência'];
function odRegs(){var hj=hoje(),R=[];
 /* anotações manuais moram em S.pzReg (S.log é um registro rotativo de 40 itens); as cópias no log (pz) não se repetem */
 try{pzReg().forEach(function(r){if(r&&r.d===hj)R.push({k:'diario',h:r.h||'',t:r.t||'',tipo:r.tipo||'registro'});});}catch(e){}
 (S.log||[]).forEach(function(x){if(!x||x.dia!==hj||x.pz)return;R.push({k:'diario',h:x.t||'',t:String(x.d||'').replace(/<[^>]*>/g,''),tipo:x.tipo||(x.man?'registro':'automático'),neg:!!x.bad});});
 try{paReg().forEach(function(r){if(r.d!==hj)return;var ts=+((String(r.id).match(/(\d{12,})/)||[])[1]||0);R.push({k:'leitura',h:ts?odHM(ts):'',t:(r.tit||'leitura')+(r.pg?' · p. '+(r.de?r.de+'–':'')+r.pg:''),sub:(r.min?r.min+' min':'')+(r.nota?(r.min?' · ':'')+r.nota:''),tipo:'leitura'});});}catch(e){}
 (S.voc||[]).forEach(function(v){var ts=+((String(v.id).match(/(\d{12,})/)||[])[1]||0);if(!ts||diaStr(Math.floor((ts-new Date(ts).getTimezoneOffset()*60000)/864e5))!==hj)return;R.push({k:'palavra',h:odHM(ts),t:v.t,sub:v.d,tipo:'palavra'});});
 R.sort(function(a,b){return (b.h||'').localeCompare(a.h||'');});return R;}
function odRegHTML(){var R=odRegs(),F=[['','tudo'],['diario','diário'],['leitura','leituras'],['palavra','palavras']],n=function(k){return R.filter(function(r){return !k||r.k===k;}).length;};
 var h='<div class="od-reg-in"><select data-odreg-tipo aria-label="tipo de registro">'+OD_TIPOS.map(function(t){return '<option>'+t+'</option>';}).join('')+'</select><input data-odreg-t maxlength="400" placeholder="o que aconteceu?"><button type="button" class="op-pri" data-odreg-ok>guardar</button></div>';
 h+='<div class="od-filtros" role="group" aria-label="filtrar registros">'+F.map(function(f){return '<button type="button" class="od-chip'+(OD.rf===f[0]?' on':'')+'" data-odrf="'+f[0]+'" aria-pressed="'+(OD.rf===f[0])+'">'+f[1]+' <b>'+n(f[0])+'</b></button>';}).join('')+'</div>';
 var L=R.filter(function(r){return !OD.rf||r.k===OD.rf;});
 h+=L.length?'<ol class="od-reg">'+L.map(function(r){var c=r.k!=='diario'?'od-r-'+r.k:(/vit/.test(r.tipo)?'od-r-vit':/pend/.test(r.tipo)?'od-r-pen':/ideia/.test(r.tipo)?'od-r-ide':r.neg?'od-r-neg':'');
   return '<li class="'+c+'"><time>'+esc(r.h||'—')+'</time><span>'+esc(r.t)+(r.sub?'<em>'+esc(r.sub)+'</em>':'')+'</span><small>'+esc(r.tipo)+'</small></li>';}).join('')+'</ol>'
  :'<p class="op-vz">Nada anotado hoje'+(OD.rf?' neste filtro':'')+'.</p>';
 return h+'<p class="od-nota">Diário de Bordo, leituras e palavras do Painelzinho, num lugar só</p>';}
function odRegGuarda(){var o=document.getElementById('modo-op'),i=o&&o.querySelector('[data-odreg-t]'),s=o&&o.querySelector('[data-odreg-tipo]');if(!i)return;var t=i.value.trim();if(!t){i.focus();return;}
 var tp=s?s.value:'acontecimento',rz={id:'z'+Date.now(),d:hoje(),h:hora(),t:t,tipo:tp};try{rz.tema=clTemaAtual();}catch(z){}pzReg().unshift(rz);
 try{anota(esc(t),0,false,true);var x=S.log&&S.log[0];if(x){x.man=true;x.pz=1;x.tipo=tp;if(rz.tema)x.tema=rz.tema;}}catch(e){}
 try{grava();}catch(e){}try{pintaRegDia();}catch(e){}try{clRenderDaily();}catch(e){}i.value='';odRepinta();setTimeout(function(){var n=o.querySelector('[data-odreg-t]');if(n)n.focus();},30);}

/* ---------- rodapé: hábitos do dia ---------- */
function odHabHTML(){var L=Array.isArray(S.hab)?S.hab:[],d=hoje(),n=L.filter(function(h){return (h.hist||[]).indexOf(d)>=0;}).length;
 return '<div class="od-hab"><div class="od-hab-cab"><span class="op-k">hábitos de hoje</span><b>'+n+'/'+L.length+'</b></div><div class="od-hab-l">'+
  (L.length?L.map(function(h,i){var on=(h.hist||[]).indexOf(d)>=0;return '<button type="button" class="od-hb'+(on?' on':'')+'" data-ci-habit-toggle="'+i+'" aria-pressed="'+on+'" style="--hb:'+esc(h.cor||'#b98d3b')+'">'+(on?'✓ ':'○ ')+'<span>'+esc(h.nome)+'</span></button>';}).join(''):'')+
  '<label class="od-hab-add"><input data-odhab-in maxlength="34" placeholder="+ hábito"><button type="button" data-odhab-add aria-label="incluir hábito">+</button></label></div></div>';}

/* ---------- o cartão inteiro ---------- */
var OD_ABAS=[['hoje','Hoje'],['ag','Agenda de Bordo'],['reg','Registros']];
/* a Fogueira abre sozinha às 21h (op2FogModo), mas quem a recolhe manda: OD.fogoX guarda o dia em que foi recolhida */
function odFogAberto(){return !!OD.fogo||(op2FogModo()&&OD.fogoX!==hoje());}
function odHTML(arena){var o=opx(),hj=hoje(),fogOn=odFogAberto(),apagada=!!o.fog[hj],D=odDia();
 var P=D.prioridades.filter(function(p){return (p.t||'').trim();}).length,pf=D.prioridades.filter(function(p,i){return (p.t||'').trim()&&D.top[i]&&D.top[i].ok;}).length;
 var extra='<span class="od-cab-x"><button type="button" class="od-fg-bt'+(fogOn?' on':'')+(apagada?' apagada':'')+'" data-odfogo aria-expanded="'+fogOn+'" title="Fogueira · fechar o dia">'+(apagada?'🔥 apagada ✓':'🔥 Fogueira')+'</button>'+
  '<span class="op-cont" title="prioridades feitas hoje">'+(P?pf+'/'+P:'—')+'</span></span>';
 var fogo='';if(fogOn){fogo=apagada?'<div class="od-fogo"><div class="op-fog"><span class="op-k">fogueira · apagada às '+odHM(o.fog[hj].em||Date.now())+'</span><b class="op-bus-t">Flecha de amanhã: '+esc(o.fog[hj].f||'')+'</b><div class="op-bus-bt"><button type="button" data-odfogo>recolher</button></div></div></div>'
  :'<div class="od-fogo">'+op2FogHTML()+'</div>';}
 var corpo=OD.aba==='ag'?odAgHTML():OD.aba==='reg'?odRegHTML():odHojeHTML(arena);
 return opCab('balanca','Ordem do Dia','prioridades · tarefas · hábitos',extra)+fogo+
  '<div class="od-sub">'+odPrioHTML()+odOraHTML()+odOraMsg()+'</div>'+
  '<div class="od-abas" role="tablist">'+OD_ABAS.map(function(a){return '<button type="button" role="tab" data-odaba="'+a[0]+'" aria-selected="'+(OD.aba===a[0])+'"'+(OD.aba===a[0]?' class="on"':'')+'>'+a[1]+'</button>';}).join('')+'</div>'+
  '<div class="od-corpo od-a-'+OD.aba+'">'+corpo+'</div>'+odHabHTML();}
opFazerHTML=(function(f0){return function(){var h=f0.apply(this,arguments);try{return odHTML(h.replace(/^\s*<header class="op-cab"[\s\S]*?<\/header>/,''));}catch(e){console.error('Ordem do Dia:',e);return h;}};})(opFazerHTML);
/* o cartão do meio ganha a classe da Ordem do Dia (para o CSS) */
opPinta=(function(f0){return function(){var r=f0.apply(this,arguments);var c=document.querySelector('#modo-op .op-fazer');if(c&&!c.classList.contains('op-ordem'))c.classList.add('op-ordem');var t=c&&c.closest('.op-templo');if(t)t.classList.add('od-templo');odEncaixa(c);return r;};})(opPinta);
/* ao repintar, o cabeçalho novo nasce fora do frontão/vela até o próximo quadro; encaixa já, para não aparecer em dobro */
function odEncaixa(c){if(!c)return;try{var cab=c.querySelector(':scope>.op-cab');if(cab&&(c.classList.contains('fb-ok')||c.classList.contains('tv-ok'))&&!cab.style.transform)fbTudo();}catch(e){}try{odPrende(c);}catch(e){}
 if(typeof MutationObserver==='function'&&!c._odMO){c._odMO=new MutationObserver(function(){odEncaixa(c);});c._odMO.observe(c,{childList:true});}}
/* o sub-cabeçalho e as abas grudam logo abaixo do cabeçalho do cartão; os hábitos, logo acima da base */
function odPrende(c){if(!c)return;var cab=c.querySelector(':scope>.op-cab'),sub=c.querySelector(':scope>.od-sub'),rod=c.querySelector(':scope>:is(.fb-rodape,.tv-rodape)');if(!sub)return;
 var cr=c.getBoundingClientRect(),st=getComputedStyle(cab||c),top=0;
 var cs=getComputedStyle(c),bt=parseFloat(cs.borderTopWidth)||0,pt=parseFloat(cs.paddingTop)||0,bb=parseFloat(cs.borderBottomWidth)||0,pb=parseFloat(cs.paddingBottom)||0;
 /* o "top" de um sticky conta a partir da borda do conteúdo (dentro do padding) do cartão que rola */
 if(cab&&st.position==='sticky'){var hr=cab.getBoundingClientRect();top=hr.bottom-(cr.top+bt+pt);}
 var bot=0;if(rod){var rr=rod.getBoundingClientRect();bot=(cr.bottom-bb-pb)-rr.top;}
 top=Math.max(-pt,top);bot=Math.max(-pb,bot);
 var v=function(k,n){var s=n.toFixed(0)+'px';if(c.style.getPropertyValue(k)!==s)c.style.setProperty(k,s);};
 v('--od-top',top);v('--od-top2',top+sub.offsetHeight);v('--od-bot',bot);}
window.addEventListener('resize',function(){try{odPrende(document.querySelector('#modo-op .op-fazer'));}catch(e){}});

/* ---------- cliques e teclas ---------- */
/* o opPinta não mexe num cartão com campo de texto em foco; depois de guardar algo, solta o foco para o cartão repintar */
function odRepinta(){var c=document.querySelector('#modo-op .op-fazer'),a=document.activeElement;if(c){c._h=null;if(a&&c.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))a.blur();}opPinta();}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#modo-op [data-odp],#modo-op [data-odmira],#modo-op [data-odora],#modo-op [data-odaba],#modo-op [data-odf],#modo-op [data-odrf],#modo-op [data-odfogo],#modo-op [data-odman],#modo-op [data-odman-ok],#modo-op [data-odreg-ok],#modo-op [data-odhab-add],#modo-op .op-fazer [data-ci-habit-toggle],#modo-op .op-fazer [data-ci-programacao]');if(!t)return;
 var d=t.dataset,hj=hoje();
 if(d.odp!=null){var D=odDia(),i=+d.odp;D.top[i]=D.top[i]||{t:'',ok:false};D.top[i].t=(D.prioridades[i]||{}).t||'';D.top[i].ok=!D.top[i].ok;grava();if(D.top[i].ok)try{op2XP(5,e);}catch(z){}odRepinta();return;}
 if(d.odmira!=null){var D2=odDia(),p=D2.prioridades[+d.odmira]||{};if(!(p.t||'').trim())return;if(tdD().foco){try{op2XP(0,e,'já há um foco no Escudo');}catch(z){}return;}var dur=25;try{dur=op2Dur()||25;}catch(z){}tdFocoIni(dur,p.t,-1);try{tdDisco(true);}catch(z){}odRepinta();return;}
 if(d.odora){var k=d.odora;if(k==='arc'&&(S.tarot||{}).dia!==hj){S.tarot={dia:hj,i:acCartaIdx(hj)};grava();var c=AC_ARCANOS[S.tarot.i];try{acLouros(c[0]+' · '+c[1],'a carta de hoje');}catch(z){}OD.ora='arc';}
  else if(k==='run'&&(S.runaDia||{}).dia!==hj){S.runaDia={dia:hj,i:odRunaIdx(hj)};grava();OD.ora='run';}
  else OD.ora=OD.ora===k?'':k;odRepinta();return;}
 if(d.odaba){OD.aba=d.odaba;odSalva();odRepinta();var c2=document.querySelector('#modo-op .op-fazer .od-corpo');if(c2)c2.scrollTop=0;return;}
 if(d.odf!=null){OD.f=OD.f===d.odf?'':d.odf;odSalva();odRepinta();return;}
 if(d.odrf!=null){OD.rf=OD.rf===d.odrf?'':d.odrf;odSalva();odRepinta();return;}
 if(d.odfogo!=null){var o=opx();if(odFogAberto()){OD.fogo=false;OD.fogoX=hj;if(o.fogAberta===hj){o.fogAberta=null;try{op2Salva();}catch(z){}}}else{OD.fogo=true;OD.fogoX='';}odSalva();odRepinta();return;}
 if(d.odman!=null){e.preventDefault();OD.man=!OD.man;odRepinta();if(OD.man)setTimeout(function(){var n=document.querySelector('#modo-op [data-odman-t]');if(n)n.focus();},30);return;}
 if(d.odmanOk!=null){odManual();return;}
 if(d.odregOk!=null){odRegGuarda();return;}
 if(d.odhabAdd!=null){var inp=document.querySelector('#modo-op [data-odhab-in]'),v=inp&&inp.value.trim();if(!v){if(inp)inp.focus();return;}S.hab=S.hab||[];S.hab.push({id:'h'+Date.now(),nome:v.slice(0,34),hist:[]});grava();try{pintaRastro();}catch(z){}odRepinta();return;}
 /* hábitos e "definir prioridade" usam os tratadores da Clepsidra (56); depois, só repinta o cartão */
 setTimeout(odRepinta,0);},false);
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||!e.target.closest||!e.target.closest('#modo-op .op-fazer'))return;var t=e.target;
 if(t.hasAttribute('data-odreg-t')){e.preventDefault();odRegGuarda();}
 else if(t.hasAttribute('data-odman-t')){e.preventDefault();odManual();}
 else if(t.hasAttribute('data-odhab-in')){e.preventDefault();var b=document.querySelector('#modo-op [data-odhab-add]');if(b)b.click();}});
/* o "ver tudo" antigo da Arena deixa de existir: a lista da aba Hoje já é a lista completa */

/* ---------- flagras do toque de recolher com hora (para a Clepsidra de 24h do Rastreio, 60) ----------
   R.flagras[dia] continua só contando; R.flagrasH[dia] guarda os minutos do relógio (0 a 1439) de cada flagra.
   O dia é o da ronda (rtDiaRonda): a madrugada conta para a noite anterior. */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#rt-harpia [data-rt-h="mais"]');if(!b)return;
 try{var R=rtD(),d=rtDiaRonda(),n=new Date();R.flagrasH=R.flagrasH&&typeof R.flagrasH==='object'?R.flagrasH:{};(R.flagrasH[d]=R.flagrasH[d]||[]).push(n.getHours()*60+n.getMinutes());}catch(z){}},true);
