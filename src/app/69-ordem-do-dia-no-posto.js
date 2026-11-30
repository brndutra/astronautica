/* ======================= Ordem do Dia no Posto (cartão do meio, que era a Arena) =======================
   De cima para baixo, como na prévia do Convés:
   · cabeçalho: título, botão da Fogueira e contador do dia; a Fogueira (op2FogHTML, 24) abre logo abaixo dele;
   · sub-cabeçalho preso: as 3 prioridades do dia (as mesmas da Programação: arD().d[dia].prioridades, com o
     "feito" em .top[i].ok) e, ao lado, o arcano e a runa do dia (um sorteio por dia, muda à meia-noite);
   · abas: Hoje (a programação do dia, com ‹ › para outros dias: blocos da Programação, compromissos,
     toques e o feito de verdade; em hoje, também a bússola e as tarefas com filtros) e Registros (tudo o que foi anotado hoje: Diário de Bordo, leituras e palavras);
   · rodapé preso: os hábitos do dia (S.hab), que saem do Plano de Navegação. */
var OD={aba:'hoje',f:'',rf:'',fogo:false,ora:''};
(function(){try{var o=JSON.parse(localStorage.getItem('astro_od')||'{}');if(o.aba)OD.aba=o.aba;if(o.f!=null)OD.f=o.f;if(o.rf!=null)OD.rf=o.rf;if(o.fogoX)OD.fogoX=o.fogoX;OD.px=!!o.px;}catch(e){}})();
function odSalva(){try{localStorage.setItem('astro_od',JSON.stringify({aba:OD.aba,f:OD.f,rf:OD.rf,fogoX:OD.fogoX||'',px:OD.px?1:0}));}catch(e){}}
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
  if(!t)return '<li class="od-vz"><i>'+(i+1)+'</i><button type="button" class="od-def" data-ci-programacao title="definir a prioridade '+(i+1)+' na Programação">a definir</button></li>';
  return '<li class="'+(ok?'ok':'')+'"><i>'+(i+1)+'</i><button type="button" class="op-ck" data-odp="'+i+'" aria-pressed="'+ok+'" aria-label="'+(ok?'desmarcar ':'concluir ')+esc(t)+'">'+(ok?'✓':'')+'</button>'+
   '<span title="'+esc(t)+'">'+esc(t)+'</span>'+(ok?'':'<button type="button" class="od-mira" data-odmira="'+i+'" title="começar um foco com esta prioridade no Escudo" aria-label="começar um foco com '+esc(t)+'">→◎</button>')+'</li>';}).join('')+'</ol></div>';}
function odOra(){var hj=hoje(),T=S.tarot||{},R=S.runaDia||{},c=T.dia===hj&&AC_ARCANOS[T.i],r=R.dia===hj&&OD_RUNAS[R.i];return {c:c||null,r:r||null};}
function odOraHTML(){var O=odOra(),bt=function(k,x,ic,lab,nome,tit){return '<button type="button" class="od-ora'+(x?' vira':'')+(OD.ora===k?' on':'')+'" data-odora="'+k+'" aria-pressed="'+(OD.ora===k)+'" title="'+esc(tit)+'"><i>'+ic+'</i><span><small>'+lab+'</small><b>'+nome+'</b></span></button>';};
 return '<div class="od-oraculo">'+bt('arc',O.c,O.c?esc(O.c[2]):'✦','arcano',O.c?esc(O.c[1]):'tirar',O.c?O.c[1]+' · '+O.c[3]:'arcano do dia · tira uma vez, muda à meia-noite')+
  bt('run',O.r,O.r?O.r[0]:'ᚱ','runa',O.r?esc(O.r[1]):'tirar',O.r?O.r[1]+' · '+O.r[2]:'runa do dia · tira uma vez, muda à meia-noite')+
  (OD.px?'<button type="button" class="od-ora od-px-ab" data-odpx title="mostrar o próximo" aria-label="mostrar o próximo"><i>»</i></button>':'')+'</div>';}
/* faixa "próximo" (veio da Agenda do Dia do Painelzinho): o que vem a seguir hoje; minimizável */
function odProx(){var hj=hoje(),a=opMin(),L=[],ag=null,nx=null;try{L=odProg(hj);}catch(e){}
 L.forEach(function(x){if(x.k==='feito'||x.i<0)return;if(!ag&&x.k!=='toque'&&x.i<=a&&x.f>a)ag=x;if(!nx&&x.i>a)nx=x;});return {ag:ag,nx:nx};}
function odProxHTML(){if(OD.px)return '';var P=odProx(),a=opMin(),K={bloco:'bloco',compromisso:'agenda',toque:'toque'},h='';
 if(P.nx)h+='<span class="od-px-k">próximo · em '+esc(pzEmOD(P.nx.i-a))+'</span><b><time>'+odHM2(P.nx.i)+'</time> <span title="'+esc(P.nx.t)+'">'+esc(P.nx.t)+'</span></b><small>'+K[P.nx.k]+'</small>';
 else h+='<span class="od-px-k">próximo</span><b><span>nada mais por hoje</span></b>';
 if(P.ag)h+='<em title="'+esc(P.ag.t)+'">agora: '+esc(P.ag.t)+' · até '+odHM2(P.ag.f)+'</em>';
 return '<div class="od-px">'+h+'<button type="button" class="od-px-x" data-odpx title="minimizar o próximo" aria-label="minimizar o próximo">–</button></div>';}
function pzEmOD(q){return q>=60?Math.floor(q/60)+'h'+String(q%60).padStart(2,'0'):q+' min';}
function odOraMsg(){var O=odOra();if(OD.ora==='arc'&&O.c)return '<p class="od-ora-msg"><b>'+esc(O.c[1])+' ('+esc(O.c[0])+')</b> '+esc(O.c[3])+'</p>';
 if(OD.ora==='run'&&O.r)return '<p class="od-ora-msg"><b>'+O.r[0]+' '+esc(O.r[1])+'</b> '+esc(O.r[2])+'</p>';return '';}

/* ---------- aba Hoje: a programação do dia ----------
   Uma linha do tempo só, por dia (‹ ›): os blocos da Programação e os compromissos do calendário (agendaDoDia, 67),
   os toques da concha e o que foi feito de verdade (sessões do cronômetro e registros à mão). Dá para programar um
   bloco ali mesmo (vai para a Grade, S.blk, como na Programação) e tirar um bloco. Dia trancado ou passado: só leitura.
   Em hoje, depois da linha do tempo, vem a bússola e as tarefas (gabinete, chalé, diárias, profecia) com filtros. */
var OD_FILTROS=[['','tudo'],['gab','gabinete'],['ch','chalé'],['q','diárias'],['pf','profecia']];
function odGrupoK(t){t=(t||'').toLowerCase();return /chal/.test(t)?'ch':/diári/.test(t)?'q':/profecia/.test(t)?'pf':'gab';}
function odDiaSel(){var d=OD.dia||hoje();return d;}
function odDiaRot(d){var hj=hoje(),n=Math.round((new Date(d+'T12:00:00')-new Date(hj+'T12:00:00'))/864e5),x=new Date(d+'T12:00:00');
 var nome=n===0?'hoje':n===1?'amanhã':n===-1?'ontem':x.toLocaleDateString('pt-BR',{weekday:'long'});
 return {nome:nome,data:x.toLocaleDateString('pt-BR',{weekday:n>=-1&&n<=1?'long':undefined,day:'2-digit',month:'2-digit'}).replace(/^./,function(c){return c.toUpperCase();}),n:n};}
function odFeitos(d){var hj=d||hoje(),F=[];
 try{vxData().sessions.forEach(function(s){if(s.day!==hj)return;var m=+s.minutes||0;if(m<1)return;var ts=+((String(s.id).match(/(\d{12,})/)||[])[1]||0),ini=s.ini||(ts||0);
  var mi=ini?new Date(ini).getHours()*60+new Date(ini).getMinutes():-1;F.push({i:mi,f:mi>=0?mi+m:-1,t:(s.result||s.task||'foco').replace(/<[^>]*>/g,''),min:m,man:/^odm/.test(String(s.id))});});}catch(e){}
 return F;}
function odHM2(m){m=Math.max(0,Math.min(1440,Math.round(m)));return String(Math.floor(m/60)%24===0&&m===1440?24:Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
/* traz para S.blk o que o dia já tinha em S.tb (a Grade só sincroniza a semana atual) */
function odSinc(d){try{if(tbkSincroniza([d]))grava();}catch(e){}}
function odProg(d){odSinc(d);var L=[];
 try{agendaDoDia(d).forEach(function(x){L.push({i:x.dia?-1:x.i,f:x.dia?-1:x.f,t:x.t+(x.loc?' · '+x.loc:''),k:x.origem==='bloco'?'bloco':'compromisso',id:x.id,dia:x.dia});});}catch(e){}
 /* agendaDoDia não devolve o id do bloco: casa pelo início, fim e título */
 try{var B=tbkDoDia(d);L.forEach(function(x){if(x.k!=='bloco')return;var b=B.filter(function(y){return Math.max(0,y.i)===x.i&&Math.min(1440,y.f)===x.f&&(y.t||'Bloco')===x.t&&!y._usado;})[0];if(b){b._usado=1;x.id=b.id;}});B.forEach(function(y){delete y._usado;});}catch(e){}
 try{(rtD().toques||[]).forEach(function(x){if(x.on){var m=rtMin(x.h);L.push({i:m,f:m,t:x.n,k:'toque'});}});}catch(e){}
 odFeitos(d).forEach(function(f){L.push({i:f.i,f:f.f,t:f.t,k:'feito',min:f.min,man:f.man});});
 L.sort(function(a,b){return a.i-b.i||(a.k==='feito')-(b.k==='feito')||a.f-b.f;});return L;}
function odProgHTML(){var d=odDiaSel(),hj=hoje(),R=odDiaRot(d),eh=d===hj,a=eh?opMin():(d<hj?1441:-1),tr=false;try{tr=tbkTr(d);}catch(e){}
 var L=odProg(d),pl=0,fe=0,nx=-1,K={bloco:'bloco',compromisso:'agenda',toque:'toque',feito:'feito'};
 L.forEach(function(x,i){if((x.k==='bloco'||x.k==='compromisso')&&x.i>=0&&x.f>x.i)pl+=x.f-x.i;if(x.k==='feito')fe+=x.min;if(eh&&nx<0&&x.k!=='feito'&&x.i>=0&&x.f>=a&&!(x.k==='toque'&&x.i<a))nx=i;});
 var h='<div class="od-dnav"><button type="button" data-oddia="-1" aria-label="dia anterior">‹</button><div class="od-dnav-t"><b>'+esc(R.nome)+'</b><small>'+esc(R.data)+(tr&&d>=hj?' · trancado':'')+'</small><small class="od-dnav-r">'+odMin(pl)+' programadas · <span class="od-feito-p">feito <b>'+odMin(fe)+'</b></span></small></div>'+
  (eh?'':'<button type="button" class="od-dnav-h" data-oddia="0">hoje</button>')+'<button type="button" class="od-grade" data-odgrade title="abrir a Programação (grade da semana)">grade ↗</button><button type="button" data-oddia="1" aria-label="dia seguinte">›</button></div>';
 var nAntes=0,nAntes0=-1;if(eh)L.forEach(function(x,i){if(x.k!=='feito'&&x.i>=0&&(x.f>x.i?x.f:x.i+1)<=a){nAntes++;if(nAntes0<0)nAntes0=i;}});if(nAntes<2)nAntes0=-1;
 h+=L.length?'<ol class="od-ag">'+L.map(function(x,i){
   var hr=x.i<0?'dia':x.k==='toque'||x.f<=x.i?odHM2(x.i):odHM2(x.i)+'<i>–'+odHM2(x.f)+'</i>';
   var c='od-k-'+x.k+(i===nx&&eh?' od-agora':(x.k!=='feito'&&x.i>=0&&(x.f>x.i?x.f:x.i+1)<=a?' od-foi':''));
   var ac='';if(x.k==='bloco'&&x.id){if(eh&&x.f>a)ac+='<button type="button" class="od-bt" data-odbf="'+esc(x.id)+'" title="começar um foco com este bloco">→◎</button>';if(!tr)ac+='<button type="button" class="od-bt od-bx" data-odbx="'+esc(x.id)+'" title="tirar este bloco" aria-label="tirar '+esc(x.t)+'">×</button>';}
   if(c.indexOf('od-foi')>=0&&eh&&!OD.antes&&nAntes0>=0)c+=' od-esc';
   return (eh&&i===nAntes0?'<li class="od-antes"><button type="button" data-odantes>'+(OD.antes?'▾ esconder o que já passou':'▸ '+nAntes+' '+(nAntes===1?'item':'itens')+' antes de agora')+'</button></li>':'')+'<li class="'+c+'"><time>'+hr+'</time><span>'+esc(x.t)+(x.k==='feito'?'<em>'+odMin(x.min)+(x.man?' · à mão':' · cronômetro')+'</em>':'')+'</span><small>'+K[x.k]+'</small>'+(ac?'<span class="od-ac">'+ac+'</span>':'')+'</li>';}).join('')+'</ol>'
  :'<p class="op-vz">Nada programado para '+esc(R.nome)+'.</p>';
 /* programar um bloco aqui mesmo */
 if(!tr){var ult=L.filter(function(x){return x.k==='bloco';}).reduce(function(m,x){return Math.max(m,x.f);},0),ini=eh?Math.max(Math.ceil(a/15)*15,ult):(ult||8*60);ini=Math.max(TBK.ini,Math.min(ini,1380));
  h+='<details class="od-man od-nb"'+(OD.nb?' open':'')+'><summary data-odnb>+ programar bloco'+(eh?'':' para '+esc(R.nome))+'</summary><div class="od-man-c"><input data-odb-t maxlength="80" placeholder="o que vai fazer"><div class="od-man-h"><input type="time" data-odb-i min="'+odHM2(TBK.ini)+'" value="'+odHM2(ini)+'" aria-label="início"><span>até</span><input type="time" data-odb-f value="'+odHM2(Math.min(1440,ini+60)%1440)+'" aria-label="fim"><button type="button" class="op-pri" data-odb-ok>programar</button></div></div></details>';}
 else if(d>=hj)h+='<p class="od-nota">Dia trancado: para mudar, replaneje na <button type="button" class="od-lk" data-odgrade>Programação</button>.</p>';
 if(eh){var hh=odHM(Date.now()-30*60000),ag2=odHM(Date.now());
  h+='<details class="od-man"'+(OD.man?' open':'')+'><summary data-odman>✎ registrar feito à mão</summary><div class="od-man-c"><input data-odman-t maxlength="120" placeholder="o que fez"><div class="od-man-h"><input type="time" data-odman-i value="'+hh+'" aria-label="início"><span>até</span><input type="time" data-odman-f value="'+ag2+'" aria-label="fim"><button type="button" class="op-pri" data-odman-ok>registrar</button></div></div></details>';}
 return '<section class="od-prog">'+h+'</section>';}
function odBlocoNovo(){var o=document.getElementById('modo-op'),q=function(s){return o&&o.querySelector(s);},t=q('[data-odb-t]'),i=q('[data-odb-i]'),f=q('[data-odb-f]');if(!t||!i||!f)return;
 var v=t.value.trim();if(!v){t.focus();return;}var a=tbkMin(i.value),b=tbkMin(f.value);if(b===0)b=1440;if(a==null||b==null||b<=a){f.focus();return;}
 if(a<TBK.ini){try{op2XP(0,null,'a grade da Programação começa às '+odHM2(TBK.ini));}catch(e){}i.focus();return;}
 var d=odDiaSel();if(tbkTr(d))return;odSinc(d);var B=tbkD();(B[d]=B[d]||[]).push({id:tbkId(),i:a,f:b,t:v.slice(0,80)});OD.nb=false;t.value='';try{tbkSalva([d]);}catch(e){try{grava();}catch(z){}}
 try{op2XP(0,null,'bloco programado · '+odHM2(a)+'–'+odHM2(b));}catch(e){}odRepinta();}
function odBlocoTira(id){var d=odDiaSel();if(tbkTr(d))return;odSinc(d);var B=tbkD();if(!B[d])return;B[d]=B[d].filter(function(b){return b.id!==id;});if(!B[d].length)delete B[d];try{tbkSalva([d]);}catch(e){try{grava();}catch(z){}}odRepinta();}
function odHojeHTML(arena){var prog=odProgHTML();if(odDiaSel()!==hoje())return prog;
 var i=arena.indexOf('<div class="op-tudo-c">'),grupos=arena,topo='';
 if(i>=0){var j=arena.lastIndexOf('</div></details>');grupos=arena.slice(i+23,j>i?j:arena.length);var k=arena.indexOf('<details class="op-tudo"');var ig=arena.indexOf('<div class="op-bus'),ifo=arena.indexOf('<div class="op-fog');var a0=Math.min.apply(null,[ig,ifo].filter(function(x){return x>=0&&x<k;}).concat([k]));topo=arena.slice(a0,k);}
 if(/class="op-fog"/.test(topo))topo='';
 var tmp=document.createElement('div');tmp.innerHTML=grupos;
 Array.prototype.forEach.call(tmp.querySelectorAll(':scope>.op-grp,:scope>*>.op-grp'),function(g){var k=odGrupoK((g.querySelector('.op-k')||{}).textContent);g.setAttribute('data-odg',k);if(OD.f&&OD.f!==k)g.hidden=true;});
 return prog+topo+'<div class="od-afazer"><span class="op-k od-sec">a fazer hoje</span><div class="od-filtros" role="group" aria-label="filtrar a lista">'+OD_FILTROS.map(function(f){return '<button type="button" class="od-chip'+(OD.f===f[0]?' on':'')+'" data-odf="'+f[0]+'" aria-pressed="'+(OD.f===f[0])+'">'+f[1]+'</button>';}).join('')+'</div>'+
  tmp.innerHTML+'<div class="op-add"><input data-opadd placeholder="+ tarefa do Chalé" maxlength="80"></div></div>';}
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
/* hábitos de contagem (da prévia): a Água é a mesma do casco (S.agua, meta 8); um hábito com meta (ex.: "Questões 20")
   sobe a cada toque, em h.cnt[dia], e só fica feito (h.hist) quando chega na meta. Clique direito tira 1. */
function odHabMeta(h){return (h&&+h.meta>1)?+h.meta:0;}
/* a marcação no Rastreio (h.hist) manda: feito lá conta como meta; desmarcado lá não passa de meta-1 */
function odHabCnt(h,d){var m=odHabMeta(h),c=((h.cnt||{})[d])|0,on=(h.hist||[]).indexOf(d)>=0;return on?m:Math.min(c,m-1);}
function odHabHTML(){var L=Array.isArray(S.hab)?S.hab:[],d=hoje(),n=L.filter(function(h){return (h.hist||[]).indexOf(d)>=0;}).length,ag=(S.agua&&S.agua[d])||0;
 var agua='<button type="button" class="od-hb od-hc'+(ag>=8?' on':'')+'" data-odagua title="água · toque soma 1 copo (clique direito tira 1) · a mesma do casco" style="--hb:#3d7fa6">💧 <span>Água</span> <b>'+ag+'/8</b></button>';
 return '<div class="od-hab"><div class="od-hab-cab"><span class="op-k">hábitos de hoje</span><b>'+n+'/'+L.length+'</b></div><div class="od-hab-l">'+agua+
  (L.length?L.map(function(h,i){var on=(h.hist||[]).indexOf(d)>=0,m=odHabMeta(h);
   if(m){var c=odHabCnt(h,d);return '<button type="button" class="od-hb od-hc'+(on?' on':'')+'" data-odhc="'+i+'" title="'+esc(h.nome)+' · toque soma 1 (clique direito tira 1)" style="--hb:'+esc(h.cor||'#b98d3b')+'">'+(on?'✓ ':'')+'<span>'+esc(h.nome)+'</span> <b>'+c+'/'+m+'</b></button>';}
   return '<button type="button" class="od-hb'+(on?' on':'')+'" data-ci-habit-toggle="'+i+'" aria-pressed="'+on+'" style="--hb:'+esc(h.cor||'#b98d3b')+'">'+(on?'✓ ':'○ ')+'<span>'+esc(h.nome)+'</span></button>';}).join(''):'')+
  '<label class="od-hab-add"><input data-odhab-in maxlength="40" placeholder="+ hábito" title="um número no fim vira meta de contagem (ex.: Questões 20)"><button type="button" data-odhab-add aria-label="incluir hábito">+</button></label></div></div>';}
function odHabConta(i,dl){var h=(S.hab||[])[i],m=odHabMeta(h);if(!m)return;var d=hoje();h.cnt=h.cnt&&typeof h.cnt==='object'?h.cnt:{};
 var c=Math.max(0,Math.min(m,odHabCnt(h,d)+dl));h.cnt[d]=c;Object.keys(h.cnt).forEach(function(k){if(k<gabMaisOD(d,-60))delete h.cnt[k];});
 h.hist=Array.isArray(h.hist)?h.hist:[];var k=h.hist.indexOf(d);if(c>=m&&k<0){h.hist.push(d);try{op2XP(5);}catch(z){}}else if(c<m&&k>=0)h.hist.splice(k,1);
 grava();try{pintaRastro();}catch(z){}odRepinta();}
function gabMaisOD(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);}
function odAgua(dl){var d=hoje(),a=(S.agua&&S.agua[d])||0;try{agDef(a+dl);}catch(z){S.agua=S.agua||{};S.agua[d]=Math.max(0,Math.min(12,a+dl));grava();}try{opPinta();}catch(z){}odRepinta();}
document.addEventListener('contextmenu',function(e){var t=e.target.closest&&e.target.closest('#modo-op [data-odhc],#modo-op [data-odagua]');if(!t)return;e.preventDefault();if(t.hasAttribute('data-odagua'))odAgua(-1);else odHabConta(+t.dataset.odhc,-1);});

/* ---------- o cartão inteiro ---------- */
var OD_ABAS=[['hoje','Hoje'],['reg','Registros']];
/* a Fogueira abre sozinha às 21h (op2FogModo), mas quem a recolhe manda: OD.fogoX guarda o dia em que foi recolhida */
function odFogAberto(){return !!OD.fogo||(op2FogModo()&&OD.fogoX!==hoje());}
function odHTML(arena){var o=opx(),hj=hoje(),fogOn=odFogAberto(),apagada=!!o.fog[hj],D=odDia();
 var P=D.prioridades.filter(function(p){return (p.t||'').trim();}).length,pf=D.prioridades.filter(function(p,i){return (p.t||'').trim()&&D.top[i]&&D.top[i].ok;}).length;
 var extra='<span class="od-cab-x"><button type="button" class="od-fg-bt'+(fogOn?' on':'')+(apagada?' apagada':'')+'" data-odfogo aria-expanded="'+fogOn+'" title="Fogueira · fechar o dia">'+(apagada?'🔥 apagada ✓':'🔥 Fogueira')+'</button>'+
  '<span class="op-cont" title="prioridades feitas hoje">'+(P?pf+'/'+P:'—')+'</span></span>';
 var fogo='';if(fogOn){fogo=apagada?'<div class="od-fogo"><div class="op-fog"><span class="op-k">fogueira · apagada às '+odHM(o.fog[hj].em||Date.now())+'</span><b class="op-bus-t">Flecha de amanhã: '+esc(o.fog[hj].f||'')+'</b><div class="op-bus-bt"><button type="button" data-odfogo>recolher</button></div></div></div>'
  :'<div class="od-fogo">'+op2FogHTML()+'</div>';}
 if(OD.aba!=='reg')OD.aba='hoje';var corpo=OD.aba==='reg'?odRegHTML():odHojeHTML(arena);
 return opCab('balanca','Ordem do Dia','prioridades · tarefas · hábitos',extra)+fogo+
  '<div class="od-sub">'+odPrioHTML()+odOraHTML()+odProxHTML()+odOraMsg()+'</div>'+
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
 /* cartão baixo ou estreito (zoom 100% em telas comuns, com o Painelzinho aberto): compacta; muito baixo: só as abas grudam */
 var ch=c.clientHeight,cw=c.clientWidth,tg=function(k,on){if(c.classList.contains(k)!==on)c.classList.toggle(k,on);};
 tg('od-h1',ch<760);tg('od-h2',ch<470);tg('od-estreito',cw<340);
 var cr=c.getBoundingClientRect(),st=getComputedStyle(cab||c),top=0;
 var cs=getComputedStyle(c),bt=parseFloat(cs.borderTopWidth)||0,pt=parseFloat(cs.paddingTop)||0,bb=parseFloat(cs.borderBottomWidth)||0,pb=parseFloat(cs.paddingBottom)||0;
 /* o "top" de um sticky conta a partir da borda do conteúdo (dentro do padding) do cartão que rola */
 if(cab&&st.position==='sticky'){var hr=cab.getBoundingClientRect();top=hr.bottom-(cr.top+bt+pt);}
 var bot=0;if(rod){var rr=rod.getBoundingClientRect();bot=(cr.bottom-bb-pb)-rr.top;}
 top=Math.max(-pt,top);bot=Math.max(-pb,bot);
 var v=function(k,n){var s=n.toFixed(0)+'px';if(c.style.getPropertyValue(k)!==s)c.style.setProperty(k,s);};
 v('--od-top',top);v('--od-top2',c.classList.contains('od-h2')?top:top+sub.offsetHeight);v('--od-bot',bot);}
window.addEventListener('resize',function(){try{odPrende(document.querySelector('#modo-op .op-fazer'));}catch(e){}});

/* ---------- cliques e teclas ---------- */
/* o opPinta não mexe num cartão com campo de texto em foco; depois de guardar algo, solta o foco para o cartão repintar */
function odRepinta(){var c=document.querySelector('#modo-op .op-fazer'),a=document.activeElement;if(c){c._h=null;if(a&&c.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))a.blur();}opPinta();}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#modo-op [data-odp],#modo-op [data-odpx],#modo-op [data-odhc],#modo-op [data-odagua],#modo-op [data-odmira],#modo-op [data-odora],#modo-op [data-odaba],#modo-op [data-odf],#modo-op [data-odrf],#modo-op [data-odfogo],#modo-op [data-odman],#modo-op [data-odman-ok],#modo-op [data-odreg-ok],#modo-op [data-odhab-add],#modo-op [data-oddia],#modo-op [data-odgrade],#modo-op [data-odantes],#modo-op [data-odnb],#modo-op [data-odb-ok],#modo-op [data-odbx],#modo-op [data-odbf],#modo-op .op-fazer [data-ci-habit-toggle],#modo-op .op-fazer [data-ci-programacao]');if(!t)return;
 var d=t.dataset,hj=hoje();
 if(d.odhc!=null){odHabConta(+d.odhc,1);return;}
 if(t.hasAttribute('data-odagua')){odAgua(1);return;}
 if(d.odpx!=null){OD.px=!OD.px;odSalva();odRepinta();return;}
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
 if(d.oddia!=null){var n=+d.oddia;OD.dia=n===0?'':gabMais(odDiaSel(),n);if(OD.dia===hj)OD.dia='';OD.aba='hoje';odRepinta();return;}
 if(d.odnb!=null){e.preventDefault();OD.nb=!OD.nb;odRepinta();if(OD.nb)setTimeout(function(){var n2=document.querySelector('#modo-op [data-odb-t]');if(n2)n2.focus();},30);return;}
 if(d.odbOk!=null){odBlocoNovo();return;}
 /* a grade da semana mora na aba Programação do painel expandido */
 if(d.odgrade!=null){try{ctVai('prog');}catch(z){}return;}
 if(d.odantes!=null){OD.antes=!OD.antes;odRepinta();return;}
 if(d.odbx!=null){odBlocoTira(d.odbx);return;}
 if(d.odbf!=null){var bb=(tbkDoDia(hj).filter(function(x){return x.id===d.odbf;})[0]);if(!bb)return;if(tdD().foco){try{op2XP(0,e,'já há um foco no Escudo');}catch(z){}return;}var du=Math.max(5,Math.min(90,bb.f-Math.max(bb.i,opMin())));tdFocoIni(du,bb.t,-1);try{tdDisco(true);}catch(z){}odRepinta();return;}
 if(d.odregOk!=null){odRegGuarda();return;}
 if(d.odhabAdd!=null){var inp=document.querySelector('#modo-op [data-odhab-in]'),v=inp&&inp.value.trim();if(!v){if(inp)inp.focus();return;}S.hab=S.hab||[];var mm=v.match(/^(.*?)\s*\/?\s*(\d{1,3})$/),hn={id:'h'+Date.now(),nome:(mm&&+mm[2]>1&&mm[1].trim()?mm[1].trim():v).slice(0,34),hist:[]};if(mm&&+mm[2]>1&&mm[1].trim())hn.meta=+mm[2];S.hab.push(hn);grava();try{pintaRastro();}catch(z){}odRepinta();return;}
 /* hábitos e "definir prioridade" usam os tratadores da Clepsidra (56); depois, só repinta o cartão */
 setTimeout(odRepinta,0);},false);
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||!e.target.closest||!e.target.closest('#modo-op .op-fazer'))return;var t=e.target;
 if(t.hasAttribute('data-odreg-t')){e.preventDefault();odRegGuarda();}
 else if(t.hasAttribute('data-odman-t')){e.preventDefault();odManual();}
 else if(t.hasAttribute('data-odb-t')){e.preventDefault();odBlocoNovo();}
 else if(t.hasAttribute('data-odhab-in')){e.preventDefault();var b=document.querySelector('#modo-op [data-odhab-add]');if(b)b.click();}});
/* o "ver tudo" antigo da Arena deixa de existir: a lista da aba Hoje já é a lista completa */

/* ---------- flagras do toque de recolher com hora (para a Clepsidra de 24h do Rastreio, 60) ----------
   R.flagras[dia] continua só contando; R.flagrasH[dia] guarda os minutos do relógio (0 a 1439) de cada flagra.
   O dia é o da ronda (rtDiaRonda): a madrugada conta para a noite anterior. */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#rt-harpia [data-rt-h="mais"]');if(!b)return;
 try{var R=rtD(),d=rtDiaRonda(),n=new Date();R.flagrasH=R.flagrasH&&typeof R.flagrasH==='object'?R.flagrasH:{};(R.flagrasH[d]=R.flagrasH[d]||[]).push(n.getHours()*60+n.getMinutes());}catch(z){}},true);
