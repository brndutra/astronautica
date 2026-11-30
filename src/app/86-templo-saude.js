/* ======================= Templo · a Enfermaria vira Saúde =======================
   Nome base "Saúde" em todos os temas (embaixo, o lugar do tema: Enfermaria, Lyfjaberg, Casa da Vida).
   Tudo o que a Enfermaria fazia continua igual (Índice de Contenção, sono, água, atividade, refeições,
   leitura do ciclo, medicação e o histórico do mês). Entram:
   · Fixados: uma faixa no topo com as medições marcadas com ★ (último valor, variação, meta e a curva);
   · Medições: você define o que medir (peso, cintura, pressão…), com unidade, meta e sentido, e registra;
   · Dieta: metas do dia (kcal, proteína, água), o plano de refeições e as notas de priorizar/evitar;
   · Treinos: as fichas (as mesmas do AxisHub: Treino A, B, C…) e o registro de cada treino, que também
     soma os minutos na Atividade (P·03) pelo botão de sempre.
   Os dados novos moram em AX.st().saude (o mesmo lugar das fichas de treino e das receitas do AxisHub),
   gravados com AX.save(), que já sobe para a nuvem junto com as finanças.
   Os mostradores de saúde do casco (água, sono, movimento, refeições, medicação, humor) ganham o atalho
   "Saúde ›", que abre esta aba no templo. */
var SD_LUGAR=TV_ON?'Lyfjaberg':EG_ON?'Casa da Vida':'Enfermaria';
(function(){CT_ABAS.forEach(function(a){if(a[0]==='enf'){a[1]='Saúde';a[2]=SD_LUGAR;}});
 PD_ABAS.forEach(function(a){if(a[0]==='enf')a[1]='Saúde';});
 if(typeof PD2_CAB!=='undefined'&&PD2_CAB.enf){PD2_CAB.enf[1]='Saúde';PD2_CAB.enf[2]='medições, dieta, treinos, remédios, sono, água, movimento e refeições';}})();
var SD={ab:null,fichas:{},dt:null};
var SD_DIR={'-':'menor é melhor','+':'maior é melhor','=':'manter na faixa'};
function sdOk(){return !!(window.AX&&AX.ok&&AX.st);}
function sdHoje(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function sdDia(s){if(!s)return '';var p=s.split('-');return p[2]+'/'+p[1];}
function sdD(){var st=AX.st(),s=st.saude=st.saude||{},u=AX.uid;
 if(!s.medidas)s.medidas=[{id:u(),nome:'Peso',un:'kg',meta:'',dir:'-',fix:true},{id:u(),nome:'Cintura',un:'cm',meta:'',dir:'-',fix:false},
  {id:u(),nome:'Pressão',un:'mmHg',meta:'12/8',dir:'=',fix:true},{id:u(),nome:'Gordura corporal',un:'%',meta:'',dir:'-',fix:false}];
 if(!s.medLog)s.medLog=[];
 if(!s.dieta)s.dieta={kcal:'',prot:'',agua:'',notas:'',refeicoes:[{id:u(),h:'07:30',n:'Café da manhã',o:'',kcal:'',p:''},{id:u(),h:'12:30',n:'Almoço',o:'',kcal:'',p:''},
  {id:u(),h:'16:30',n:'Lanche',o:'',kcal:'',p:''},{id:u(),h:'20:00',n:'Jantar',o:'',kcal:'',p:''}]};
 if(!s.treinos)s.treinos=[];if(!s.treinoLog)s.treinoLog=[];if(!s.receitas)s.receitas=[];
 return s;}
function sdNum(v){var m=String(v==null?'':v).replace(',','.').match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):NaN;}
function sdFmt(v){var n=sdNum(v);if(isNaN(n))return String(v||'');return /\//.test(String(v))?String(v):n.toLocaleString('pt-BR',{maximumFractionDigits:1});}
function sdRegs(s,id){return s.medLog.filter(function(x){return x.m===id;}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0;});}
/* a variação conta a favor quando vai no sentido da medição (para "manter na faixa" não há cor) */
function sdVar(m,R){if(R.length<2)return null;var a=sdNum(R[R.length-2].v),b=sdNum(R[R.length-1].v);if(isNaN(a)||isNaN(b))return null;var d=b-a;
 return {d:d,txt:(d>0?'+':d<0?'−':'±')+Math.abs(d).toLocaleString('pt-BR',{maximumFractionDigits:1}),c:!d||m.dir==='='?'':((m.dir==='-'?d<0:d>0)?'bom':'mau')};}
function sdCurva(R){var P=R.slice(-12).map(function(x){return sdNum(x.v);}).filter(function(v){return !isNaN(v);});if(P.length<2)return '<svg class="sd-curva" viewBox="0 0 100 28" aria-hidden="true"><path d="M0 14H100" class="sd-c0"/></svg>';
 var mn=Math.min.apply(null,P),mx=Math.max.apply(null,P),r=mx-mn||1;
 var pts=P.map(function(v,i){return [(i/(P.length-1)*96+2).toFixed(1),(24-(v-mn)/r*20).toFixed(1)];});
 return '<svg class="sd-curva" viewBox="0 0 100 28" aria-hidden="true"><path d="M'+pts.map(function(p){return p.join(' ');}).join('L')+'"/><circle cx="'+pts[pts.length-1][0]+'" cy="'+pts[pts.length-1][1]+'" r="2.4"/></svg>';}
/* ---------- faixa do topo: atalhos e as medições fixadas ---------- */
function sdFixHTML(s){var F=s.medidas.filter(function(m){return m.fix;});
 var nav='<div class="sd-topo"><div class="sd-nome"><small>'+esc(SD_LUGAR)+'</small><b>Saúde</b></div><nav class="sd-ir" aria-label="Ir para">'+
  [['sd-med','Medições'],['sd-die','Dieta'],['sd-tre','Treinos'],['enf-med','Remédios'],['c-h-ctn','Sono · água · movimento']].map(function(x){return '<button type="button" data-sd-ir="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</nav></div>';
 var cards=F.map(function(m){var R=sdRegs(s,m.id),u=R[R.length-1],v=sdVar(m,R);
  return '<div class="sd-fx"><header><span>'+esc(m.nome)+'</span><button type="button" class="sd-estrela on" data-sd-fix="'+m.id+'" title="Desafixar" aria-label="Desafixar '+esc(m.nome)+'">★</button></header>'+
   '<div class="sd-fx-v"><b>'+(u?esc(sdFmt(u.v)):'—')+'</b><small>'+esc(m.un||'')+'</small>'+(v?'<em class="'+v.c+'">'+v.txt+'</em>':'')+'</div>'+
   sdCurva(R)+'<div class="sd-fx-p"><span>'+(u?sdDia(u.d):'sem registro')+(m.meta?' · meta '+esc(m.meta):'')+'</span></div>'+
   '<form class="sd-fx-f" data-sd-reg="'+m.id+'"><input name="v" placeholder="'+esc(m.un||'valor')+'" inputmode="decimal" maxlength="12" aria-label="Novo valor de '+esc(m.nome)+'"><button>+</button></form></div>';}).join('');
 if(!F.length)cards='<p class="sd-vz">Marque com ★ as medições que você quer ver aqui (em Medições, abaixo).</p>';
 return nav+'<div class="sd-fxs">'+cards+'</div>';}
/* ---------- Medições ---------- */
function sdMedHTML(s){var h='<header class="sd-h"><span class="k5">Medições</span><small>defina o que medir e fixe com ★ no topo</small></header>'+
 '<table class="sd-t"><thead><tr><th></th><th>Medição</th><th class="n">Último</th><th class="n">Var.</th><th>Meta</th><th>Em</th><th>Registrar</th></tr></thead><tbody>';
 s.medidas.forEach(function(m){var R=sdRegs(s,m.id),u=R[R.length-1],v=sdVar(m,R),ab=SD.ab===m.id;
  h+='<tr class="'+(ab?'ab':'')+'"><td><button type="button" class="sd-estrela'+(m.fix?' on':'')+'" data-sd-fix="'+m.id+'" title="'+(m.fix?'Desafixar':'Fixar no topo')+'" aria-pressed="'+!!m.fix+'">'+(m.fix?'★':'☆')+'</button></td>'+
   '<td><button type="button" class="sd-lk" data-sd-ab="'+m.id+'" aria-expanded="'+ab+'">'+esc(m.nome)+'</button> <small>'+esc(m.un||'')+'</small></td>'+
   '<td class="n"><b>'+(u?esc(sdFmt(u.v)):'—')+'</b></td><td class="n '+(v?v.c:'')+'">'+(v?v.txt:'')+'</td><td title="'+esc(SD_DIR[m.dir]||'')+'">'+esc(m.meta||'—')+' <small>'+(m.dir==='-'?'↓':m.dir==='+'?'↑':'↔')+'</small></td><td>'+(u?sdDia(u.d):'')+'</td>'+
   '<td><form class="sd-in" data-sd-reg="'+m.id+'"><input name="v" placeholder="valor" inputmode="decimal" maxlength="12" aria-label="Novo valor de '+esc(m.nome)+'"><input name="d" type="date" value="'+sdHoje()+'" aria-label="Data"><button>+</button></form></td></tr>';
  if(ab){h+='<tr class="sd-hist"><td></td><td colspan="6"><div class="sd-hl">'+(R.length?R.slice(-10).reverse().map(function(x){return '<span>'+sdDia(x.d)+' <b>'+esc(sdFmt(x.v))+'</b><button type="button" data-sd-rx="'+x.id+'" aria-label="Apagar registro">✕</button></span>';}).join(''):'<small>nenhum registro ainda</small>')+'</div>'+
   '<form class="sd-in sd-ed" data-sd-medit="'+m.id+'"><input name="nome" value="'+esc(m.nome)+'" aria-label="Nome" maxlength="30"><input name="un" value="'+esc(m.un||'')+'" placeholder="unidade" maxlength="10"><input name="meta" value="'+esc(m.meta||'')+'" placeholder="meta" maxlength="16">'+
   '<select name="dir">'+Object.keys(SD_DIR).map(function(k){return '<option value="'+k+'"'+(m.dir===k?' selected':'')+'>'+SD_DIR[k]+'</option>';}).join('')+'</select><button>salvar</button><button type="button" class="sd-rm" data-sd-mx="'+m.id+'">remover medição</button></form></td></tr>';}});
 h+='</tbody></table><form class="sd-in sd-nova" data-sd-mnova><input name="nome" placeholder="nova medição (ex.: braço, glicemia)" maxlength="30" required><input name="un" placeholder="unidade" maxlength="10"><input name="meta" placeholder="meta" maxlength="16">'+
  '<select name="dir">'+Object.keys(SD_DIR).map(function(k){return '<option value="'+k+'">'+SD_DIR[k]+'</option>';}).join('')+'</select><button>criar</button></form>';
 return h;}
/* ---------- Dieta ---------- */
function sdDieHTML(s){var D=s.dieta,tk=0,tp=0;D.refeicoes.forEach(function(r){tk+=sdNum(r.kcal)||0;tp+=sdNum(r.p)||0;});
 var mk=sdNum(D.kcal),mp=sdNum(D.prot);
 var h='<header class="sd-h"><span class="k5">Dieta</span><small>metas do dia e plano de refeições</small></header>'+
  '<div class="sd-metas"><label>kcal/dia<input data-sd-dm="kcal" value="'+esc(D.kcal)+'" inputmode="numeric" placeholder="2200" maxlength="6"></label><label>proteína (g)<input data-sd-dm="prot" value="'+esc(D.prot)+'" inputmode="numeric" placeholder="140" maxlength="5"></label><label>água (L)<input data-sd-dm="agua" value="'+esc(D.agua)+'" inputmode="decimal" placeholder="2,5" maxlength="5"></label></div>'+
  '<table class="sd-t sd-plano"><thead><tr><th>Hora</th><th>Refeição</th><th>O que comer</th><th class="n">kcal</th><th class="n">prot.</th><th></th></tr></thead><tbody>'+
  D.refeicoes.map(function(r){return '<tr data-sd-rf="'+r.id+'"><td><input data-k="h" type="time" value="'+esc(r.h)+'" aria-label="Hora"></td><td><input data-k="n" value="'+esc(r.n)+'" maxlength="30" aria-label="Refeição"></td><td><input data-k="o" value="'+esc(r.o)+'" placeholder="ex.: 2 ovos, pão integral, fruta" maxlength="120" aria-label="O que comer"></td>'+
   '<td class="n"><input data-k="kcal" value="'+esc(r.kcal)+'" inputmode="numeric" maxlength="5" aria-label="kcal"></td><td class="n"><input data-k="p" value="'+esc(r.p)+'" inputmode="numeric" maxlength="4" aria-label="Proteína"></td><td><button type="button" class="sd-x" data-sd-rfx="'+r.id+'" aria-label="Tirar refeição">✕</button></td></tr>';}).join('')+
  '</tbody><tfoot><tr><td colspan="3"><button type="button" class="sd-lk" data-sd-rfn>+ refeição</button><span class="sd-tot">no plano</span></td><td class="n '+(mk&&tk>mk*1.05?'mau':mk&&tk>=mk*.9?'bom':'')+'">'+(tk||'—')+(mk?'<small>/'+mk+'</small>':'')+'</td><td class="n '+(mp&&tp>=mp?'bom':'')+'">'+(tp?tp+'g':'—')+(mp?'<small>/'+mp+'</small>':'')+'</td><td></td></tr></tfoot></table>'+
  '<label class="sd-notas">priorizar · evitar<textarea data-sd-notas rows="2" maxlength="600" placeholder="ex.: proteína em toda refeição; evitar refrigerante e delivery à noite">'+esc(D.notas||'')+'</textarea></label>';
 if(s.receitas.length)h+='<details class="sd-rec"><summary>Receitas salvas ('+s.receitas.length+')</summary><ul>'+s.receitas.map(function(r){return '<li><b>'+esc(r.name||'')+'</b>'+(r.kcal?' · '+esc(r.kcal)+' kcal':'')+(r.servings?' · '+esc(r.servings)+' porç.':'')+'</li>';}).join('')+'</ul></details>';
 return h;}
/* ---------- Treinos ---------- */
function sdSemana(){var d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function sdTreHTML(s){var T=s.treinos,L=s.treinoLog.map(function(x,i){return [x,i];}).sort(function(a,b){return a[0].d<b[0].d?1:a[0].d>b[0].d?-1:b[1]-a[1];}).map(function(x){return x[0];}),ini=sdSemana(),sem=L.filter(function(x){return x.d>=ini;}),min=sem.reduce(function(a,x){return a+(+x.min||0);},0);
 function nome(id){var t=T.filter(function(x){return x.id===id;})[0];return t?t.name:(id||'Treino livre');}
 var prox=null;if(T.length){var ult=L.filter(function(x){return T.some(function(t){return t.id===x.t;});})[0];var i=ult?T.findIndex(function(t){return t.id===ult.t;}):-1;prox=T[(i+1)%T.length];}
 var h='<header class="sd-h"><span class="k5">Treinos</span><small>esta semana: <b>'+sem.length+'</b> treino'+(sem.length===1?'':'s')+' · <b>'+min+'</b> min</small></header>'+
  '<form class="sd-in sd-treg" data-sd-treg><select name="t" aria-label="Ficha">'+T.map(function(t){return '<option value="'+t.id+'"'+(prox&&prox.id===t.id?' selected':'')+'>'+esc(t.name+(t.focus?' · '+t.focus:''))+'</option>';}).join('')+'<option value="">treino livre</option></select>'+
  '<input name="min" inputmode="numeric" placeholder="min" maxlength="3" required aria-label="Minutos"><input name="nota" placeholder="carga, sensação…" maxlength="80"><button>registrar</button></form>'+
  (prox?'<p class="sd-prox">próximo na sequência: <b>'+esc(prox.name)+'</b>'+(prox.focus?' · '+esc(prox.focus):'')+'</p>':'')+
  '<table class="sd-t sd-log"><tbody>'+(L.length?L.slice(0,6).map(function(x){return '<tr><td>'+sdDia(x.d)+'</td><td>'+esc(nome(x.t))+'</td><td class="n">'+(+x.min||0)+' min</td><td class="sd-nt">'+esc(x.nota||'')+'</td><td><button type="button" class="sd-x" data-sd-tx="'+x.id+'" aria-label="Apagar registro">✕</button></td></tr>';}).join(''):'<tr><td class="sd-vz">nenhum treino registrado ainda</td></tr>')+'</tbody></table>'+
  '<div class="sd-fichas">'+T.map(function(t){var n=String(t.exercises||'').split('\n').filter(function(x){return x.trim();}).length;
   return '<details data-sd-ficha="'+t.id+'"'+(SD.fichas[t.id]?' open':'')+'><summary><b>'+esc(t.name)+'</b>'+(t.focus?' · '+esc(t.focus):'')+'<small>'+n+' exercício'+(n===1?'':'s')+'</small></summary>'+
    '<div class="sd-fi"><input data-sd-fk="name" value="'+esc(t.name)+'" maxlength="30" aria-label="Nome da ficha"><input data-sd-fk="focus" value="'+esc(t.focus||'')+'" placeholder="foco" maxlength="40" aria-label="Foco">'+
    '<textarea data-sd-fk="exercises" rows="'+Math.max(3,Math.min(9,n+1))+'" placeholder="um exercício por linha (ex.: Supino reto 4x10)" aria-label="Exercícios">'+esc(t.exercises||'')+'</textarea><button type="button" class="sd-rm" data-sd-fx="'+t.id+'">remover ficha</button></div></details>';}).join('')+
  '<button type="button" class="sd-lk" data-sd-fn>+ nova ficha</button></div>';
 return h;}
/* ---------- montagem dentro da aba ---------- */
function sdCaixa(id,cls,antes,pai){var c=document.getElementById(id);if(!c){c=document.createElement('section');c.id=id;c.className=cls;}
 if(antes){if(antes.parentNode&&(c.nextSibling!==antes||c.parentNode!==antes.parentNode))antes.parentNode.insertBefore(c,antes);}else if(pai&&c.parentNode!==pai)pai.appendChild(c);return c;}
function sdPinta(forca){if(!sdOk())return;SD.pend=false;var p=document.querySelector('#painel-dir [data-pane="enf"]');if(!p)return;var ctn=document.getElementById('c-h-ctn');
 var a=document.activeElement;if(!forca&&a&&p.contains(a)&&a.closest('#sd-fix,#sd')&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;
 var s=sdD(),fx=sdCaixa('sd-fix','sd-fix',ctn||null,p),g=document.getElementById('sd');
 if(!g){g=document.createElement('div');g.id='sd';g.className='sd-grade';}
 if(ctn&&ctn.parentNode===p){if(ctn.nextSibling!==g)p.insertBefore(g,ctn.nextSibling);}else if(g.parentNode!==p)p.appendChild(g);
 p.classList.add('sd-on');fx.innerHTML=sdFixHTML(s);
 g.innerHTML='<section id="sd-med" class="sd-card">'+sdMedHTML(s)+'</section><section id="sd-die" class="sd-card">'+sdDieHTML(s)+'</section><section id="sd-tre" class="sd-card">'+sdTreHTML(s)+'</section>';}
function sdSalva(){try{AX.save();}catch(e){}sdPinta(true);}
/* campo que grava ao sair: o redesenho espera o foco deixar as seções, para não roubar o próximo campo nem engolir o clique */
function sdSalvaLeve(){try{AX.save();}catch(e){}setTimeout(function(){var a=document.activeElement;if(a&&a.closest&&a.closest('#sd'))SD.pend=true;else sdPinta(true);},0);}
document.addEventListener('focusout',function(e){if(!SD.pend||!e.target.closest||!e.target.closest('#sd'))return;setTimeout(function(){var a=document.activeElement;if(SD.pend&&!(a&&a.closest&&a.closest('#sd'))){SD.pend=false;sdPinta(true);}},0);});
document.addEventListener('submit',function(e){var f=e.target;if(!f.closest||!f.closest('#sd-fix,#sd'))return;e.preventDefault();var s=sdD(),d=f.dataset;
 if(d.sdReg){var v=String(f.v.value).trim();if(!v)return;s.medLog.push({id:AX.uid(),m:d.sdReg,d:(f.d&&f.d.value)||sdHoje(),v:v});return sdSalva();}
 if('sdMnova' in d){var n=f.nome.value.trim();if(!n)return;s.medidas.push({id:AX.uid(),nome:n,un:f.un.value.trim(),meta:f.meta.value.trim(),dir:f.dir.value,fix:false});return sdSalva();}
 if(d.sdMedit){var m=s.medidas.filter(function(x){return x.id===d.sdMedit;})[0];if(!m)return;m.nome=f.nome.value.trim()||m.nome;m.un=f.un.value.trim();m.meta=f.meta.value.trim();m.dir=f.dir.value;SD.ab=null;return sdSalva();}
 if('sdTreg' in d){var mn=parseInt(f.min.value,10)||0;if(mn<=0)return;s.treinoLog.push({id:AX.uid(),d:sdHoje(),t:f.t.value,min:mn,nota:f.nota.value.trim()});
  /* os minutos também entram na Atividade do dia (P·03), pelo mesmo botão de sempre (dá o XP de sempre) */
  try{var ai=document.getElementById('at-in'),ab=document.getElementById('b-ativ');if(ai&&ab){ai.value=mn;ab.click();ai.value='';}}catch(z){}
  return sdSalva();}},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#sd-fix button,#sd button');if(!t||t.type==='submit'&&!t.dataset.sdMx)return;var s=sdD(),d=t.dataset;
 if(d.sdIr){var x=document.getElementById(d.sdIr);if(x)x.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(d.sdFix){var m=s.medidas.filter(function(x){return x.id===d.sdFix;})[0];if(m){m.fix=!m.fix;sdSalva();}return;}
 if(d.sdAb){SD.ab=SD.ab===d.sdAb?null:d.sdAb;sdPinta(true);return;}
 if(d.sdRx){s.medLog=s.medLog.filter(function(x){return x.id!==d.sdRx;});return sdSalva();}
 if(d.sdMx){e.preventDefault();if(!confirm('Remover esta medição e os registros dela?'))return;s.medidas=s.medidas.filter(function(x){return x.id!==d.sdMx;});s.medLog=s.medLog.filter(function(x){return x.m!==d.sdMx;});SD.ab=null;return sdSalva();}
 if('sdRfn' in d){s.dieta.refeicoes.push({id:AX.uid(),h:'',n:'Refeição',o:'',kcal:'',p:''});return sdSalva();}
 if(d.sdRfx){s.dieta.refeicoes=s.dieta.refeicoes.filter(function(x){return x.id!==d.sdRfx;});return sdSalva();}
 if(d.sdTx){s.treinoLog=s.treinoLog.filter(function(x){return x.id!==d.sdTx;});return sdSalva();}
 if('sdFn' in d){var id=AX.uid();s.treinos.push({id:id,name:'Treino '+String.fromCharCode(65+s.treinos.length),focus:'',exercises:'',notes:''});SD.fichas[id]=true;return sdSalva();}
 if(d.sdFx){if(!confirm('Remover esta ficha de treino?'))return;s.treinos=s.treinos.filter(function(x){return x.id!==d.sdFx;});return sdSalva();}});
document.addEventListener('toggle',function(e){var t=e.target;if(t.dataset&&t.dataset.sdFicha)SD.fichas[t.dataset.sdFicha]=t.open;},true);
/* campos que gravam ao sair (change): metas e plano da dieta, notas, fichas */
document.addEventListener('change',function(e){var t=e.target;if(!t.closest||!t.closest('#sd'))return;var s=sdD();
 if(t.dataset.sdDm){s.dieta[t.dataset.sdDm]=t.value.trim();return sdSalvaLeve();}
 var rf=t.closest('[data-sd-rf]');if(rf&&t.dataset.k){var r=s.dieta.refeicoes.filter(function(x){return x.id===rf.dataset.sdRf;})[0];if(r){r[t.dataset.k]=t.value.trim();}return sdSalvaLeve();}
 if('sdNotas' in t.dataset){s.dieta.notas=t.value;try{AX.save();}catch(z){}return;}
 var fi=t.closest('[data-sd-ficha]');if(fi&&t.dataset.sdFk){var tr=s.treinos.filter(function(x){return x.id===fi.dataset.sdFicha;})[0];if(tr){tr[t.dataset.sdFk]=t.dataset.sdFk==='exercises'?t.value:t.value.trim();}return sdSalvaLeve();}});
(function(){var a0=pdAbre;pdAbre=function(k){var r=a0.apply(this,arguments);if(k==='enf'){try{sdPinta(true);}catch(e){console.error(e);}}return r;};})();
/* quando a Enfermaria antiga se redesenha (pintaCtn/enfPinta), a faixa e as seções continuam no lugar */
(function(){var e0=enfPinta;enfPinta=function(){var r=e0.apply(this,arguments);try{var p=document.querySelector('#painel-dir [data-pane="enf"]');if(p&&!p.hidden)sdPinta();}catch(e){}return r;};})();
/* o cabeçalho da aba, se já tiver sido criado, troca o nome */
setTimeout(function(){var h=document.querySelector('#painel-dir [data-pane="enf"] .pd-cab h2');if(h)h.textContent='Saúde';var q=document.querySelector('#painel-dir [data-pane="enf"] .pd-cab p');if(q&&PD2_CAB.enf)q.textContent=PD2_CAB.enf[2];},1500);
/* ---------- casco: os mostradores de saúde levam à aba Saúde ---------- */
(function(){var c0=crCtl;crCtl=function(k){var h=c0.apply(this,arguments);if(/^(humor|agua|sono|mov|ref|med)$/.test(k))h+='<div class="cr-row cr-saude"><button type="button" class="cr-t" data-ct="enf" title="Abrir a aba Saúde no templo">Saúde ›</button></div>';return h;};})();
