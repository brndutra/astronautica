/* ======================= Templo · Finanças em planilha =======================
   A aba Mês das Finanças, dentro do templo, vira uma planilha de verdade: uma linha por lançamento (26px),
   filtros (busca, natureza, situação, forma), ordenação por coluna, totais do filtro e do mês no rodapé,
   e os números do Balanço e da Regra 50·30·20 numa faixa só, em cima. Os dados são os mesmos do AxisHub
   (AX.st(), 14–18): lançamentos, faturas de cartão em andamento e consignados em folha. Editar, lançar,
   marcar como pago e apagar gravam com AX.save(), que já avisa a nuvem. Previsão, Planejar e Metas
   continuam no AxisHub (#ax-hub), que só fica escondido enquanto a aba Mês está aberta. */
var FP={mes:null,q:'',nat:'todas',sit:'todas',forma:'',ord:'',dir:1,agr:true,ed:null,novo:false,ano:false,apaga:null,sub:'mes'};
var FP_NAT=[['entrada','Receitas','Rec.'],['investimento','Investimentos','Inv.'],['fixo','Despesas fixas','Fixa'],['variavel','Despesas variáveis','Var.'],['anual','Eventuais / anuais','Event.']];
var FP_FILTROS=[['todas','Tudo'],['entrada','Receitas'],['investimento','Investimentos'],['fixo','Fixas'],['variavel','Variáveis'],['anual','Eventuais'],['cartao','Cartões'],['folha','Em folha']];
var FP_SIT=[['todas','todas'],['pend','a pagar'],['pago','pagas'],['acima','acima do previsto'],['rec','recorrentes']];
var FP_MESES=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
function fpOk(){return !!(window.AX&&AX.ok&&AX.st&&AX.fin);}
function fpN(v){return AX.fin.num(v);}
function fpR(v){v=Math.round(v||0);return (v<0?'−':'')+'R$ '+Math.abs(v).toLocaleString('pt-BR');}
function fpK(v){v=Math.round(v||0);var a=Math.abs(v);return (v<0?'−':'')+(a>=1e6?(a/1e6).toFixed(1).replace('.',',')+'M':a>=1000?(a/1000).toFixed(1).replace('.',',')+'k':String(a));}
function fpData(s){if(!s)return '';var p=String(s).split('-');return p.length===3?p[2]+'/'+p[1]:'';}
function fpHoje(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function fpNatNome(t){for(var i=0;i<FP_NAT.length;i++)if(FP_NAT[i][0]===t)return FP_NAT[i];return [t,t,t];}
function fpDesp(t){return t==='fixo'||t==='variavel'||t==='anual';}
/* as linhas do mês: lançamentos (recorrentes entram em todo mês), parcelas de cartão em andamento e consignados em folha */
function fpLinhas(st,k){var L=[],F=AX.fin;
 (st.entries||[]).forEach(function(e){if(!(e.recorrente||e.mes===k))return;var prev=fpN(e.prev!=null?e.prev:e.valor),ef=e.efet!=null?fpN(e.efet):null,inv=e.tipo==='investimento';
  L.push({src:'e',id:e.id,e:e,nat:e.tipo,desc:e.descricao||e.sub||'—',grupo:e.grupo||'Outros',sub:e.sub||'',meio:e.meio||'',dPrev:e.dPrev||'',real:inv?(e.status||''):fpData(e.dReal),dReal:e.dReal||'',prev:prev,efet:ef,rec:!!e.recorrente});});
 (st.cards||[]).forEach(function(c){var i=F.monthDiff(c.inicio,k)+1;if(i<1||i>c.parcelas)return;
  L.push({src:'c',id:c.id,nat:'variavel',cartao:true,desc:c.descricao||'Fatura',grupo:'Faturas de cartão',sub:c.bandeira||'Cartão',meio:'Cartão',dPrev:'',real:i+'/'+c.parcelas,prev:fpN(c.valor),efet:null});});
 ((st.game&&st.game.consignados)||[]).forEach(function(c){if(c.quitado||!c.fim||F.cmp(k,c.fim)>0)return;
  L.push({src:'f',id:c.id,nat:'fixo',folha:true,desc:c.nome,grupo:'Consignados · em folha',sub:'em folha',meio:'Folha',dPrev:'',real:(F.monthDiff(k,c.fim)+1)+' rest.',prev:fpN(c.valor),efet:null});});
 return L;}
function fpFiltra(L){var q=FP.q.trim().toLowerCase();
 return L.filter(function(r){
  if(FP.nat==='cartao'){if(!r.cartao)return false;}else if(FP.nat==='folha'){if(!r.folha)return false;}else if(FP.nat!=='todas'&&r.nat!==FP.nat)return false;
  if(FP.sit==='pend'&&(r.src!=='e'||r.efet!=null))return false;
  if(FP.sit==='pago'&&(r.src!=='e'||r.efet==null))return false;
  if(FP.sit==='acima'){if(r.src!=='e'||r.efet==null)return false;var d=r.efet-r.prev;if(fpDesp(r.nat)?d<=0:d>=0)return false;}
  if(FP.sit==='rec'&&!r.rec)return false;
  if(FP.forma&&r.meio!==FP.forma)return false;
  if(q&&(r.desc+' '+r.grupo+' '+r.sub+' '+r.meio).toLowerCase().indexOf(q)<0)return false;
  return true;});}
/* a diferença é boa quando a despesa sai menor e a receita (ou o aporte) sai maior */
function fpDif(r){if(r.efet==null)return null;var d=r.efet-r.prev;return {d:d,bom:fpDesp(r.nat)?d<=0:d>=0};}
/* números do mês, nas mesmas contas do Balanço e da Regra 50·30·20 do AxisHub (15) */
function fpConta(L){var o={inP:0,inE:0,ivP:0,ivE:0,dsP:0,dsE:0,cart:0,need:0,want:0,fut:0};
 L.forEach(function(r){var pe=r.efet!=null?r.efet:r.prev;
  if(r.cartao){o.cart+=r.prev;o.want+=r.prev;return;}if(r.folha)return;
  if(r.nat==='entrada'){o.inP+=r.prev;o.inE+=pe;return;}
  if(r.nat==='investimento'){o.ivP+=r.prev;o.ivE+=pe;o.fut+=r.prev;return;}
  o.dsP+=r.prev;o.dsE+=pe;
  if(/empr[eé]stimo|consignad/i.test(r.sub)||/empr[eé]stimo/i.test(r.grupo))o.fut+=r.prev;else if({'Lazer':1,'Vestuário':1,'Cuidados pessoais':1}[r.grupo])o.want+=r.prev;else o.need+=r.prev;});
 o.outP=o.dsP+o.cart;o.outE=o.dsE+o.cart;o.bal=o.inE-o.outE;
 /* resultado como na última linha da planilha antiga: receitas − investimentos − despesas (com cartões no previsto) */
 var rP=0,rE=0;L.forEach(function(r){if(r.folha)return;var s=r.nat==='entrada'?1:-1;rP+=s*r.prev;if(!r.cartao)rE+=s*(r.efet!=null?r.efet:0);});o.resP=rP;o.resE=rE;return o;}
function fpKpis(o){var R=o.inP;
 function b(nm,v,tg,cor,fut){var p=R>0?v/R*100:0,ok=fut?p>=tg:p<=tg;return '<span class="fp-503" title="'+esc(nm+': real '+fpR(v)+' · ideal '+fpR(R*tg/100))+'"><small>'+nm+' <em>'+tg+'%</em></small><i><u style="width:'+Math.min(100,p)+'%;background:'+cor+'"></u><s style="left:'+tg+'%"></s></i><b class="'+(R>0?(ok?'ok':'mal'):'')+'">'+(R>0?Math.round(p)+'%':'—')+'</b></span>';}
 return '<div class="fp-kpis">'+
  '<span class="fp-kpi fp-saldo"><small>Balanço do mês</small><b class="'+(o.bal>=0?'fp-pos':'fp-neg')+'">'+fpR(o.bal)+'</b><em>efetivo, com previstos onde falta</em></span>'+
  '<span class="fp-kpi"><small>Receitas</small><b>'+fpR(o.inE)+'</b><em>prev. '+fpR(o.inP)+'</em></span>'+
  '<span class="fp-kpi"><small>Despesas + cartões</small><b>'+fpR(o.outE)+'</b><em>prev. '+fpR(o.outP)+'</em></span>'+
  '<span class="fp-kpi"><small>Investido</small><b>'+fpR(o.ivE)+'</b><em>prev. '+fpR(o.ivP)+'</em></span>'+
  '<span class="fp-kpi"><small>Resultado previsto</small><b class="'+(o.resP>=0?'fp-pos':'fp-neg')+'">'+fpR(o.resP)+'</b><em>rec. − inv. − desp.</em></span>'+
  '<span class="fp-regra"><small>Regra 50 · 30 · 20 <em>sobre '+fpR(R)+'</em></small>'+b('Necessidades',o.need,50,'#2d8aa0')+b('Desejos',o.want,30,'#c0338f')+b('Futuro',o.fut,20,'#2f6f4e',true)+'</span></div>';}
/* opções de categoria de uma natureza (grupo|sub), na taxonomia do AxisHub */
function fpCats(t,sel){var G=(AX.fin.TAX[t]||{grupos:{}}).grupos,h='',sp=String(sel||'').split('|');
 /* categoria fora da taxonomia (ex.: Gastos diários): fica como primeira opção, para salvar sem reclassificar */
 if(sp[0]&&!(G[sp[0]]&&G[sp[0]].indexOf(sp[1])>=0))h+='<option value="'+esc(sel)+'" selected>'+esc(sp[0]+(sp[1]&&sp[1]!==sp[0]?' › '+sp[1]:''))+'</option>';Object.keys(G).forEach(function(g){h+='<optgroup label="'+esc(g)+'">'+G[g].map(function(s){var v=g+'|'+s;return '<option value="'+esc(v)+'"'+(v===sel?' selected':'')+'>'+esc(s)+'</option>';}).join('')+'</optgroup>';});return h;}
function fpFormas(L){var f={};L.forEach(function(r){if(r.meio)f[r.meio]=1;});((AX.st().entries)||[]).forEach(function(e){if(e.meio)f[e.meio]=1;});return Object.keys(f).sort(function(a,b){return a.localeCompare(b,'pt');});}
function fpNum(v){return v==null||v===''?'':String(v).replace('.',',');}
/* linha em edição (ou nova): os campos de um lançamento na própria linha */
function fpLinhaEd(r){var e=r?r.e:{tipo:FP_NAT.some(function(n){return n[0]===FP.nat;})?FP.nat:'variavel'},t=e.tipo,inv=t==='investimento';
 var nat=r?'<td class="fp-nat"><i class="fp-dot" style="--nc:'+(AX.fin.SECBASE[t]||'#9a8f78')+'"></i></td>':'<td class="fp-nat"><select data-fpf="tipo" aria-label="Natureza">'+FP_NAT.map(function(n){return '<option value="'+n[0]+'"'+(n[0]===t?' selected':'')+'>'+n[2]+'</option>';}).join('')+'</select></td>';
 return '<tr class="fp-ed'+(r?'':' fp-novo')+'" data-fpid="'+(r?esc(r.id):'')+'">'+nat+
  '<td><input data-fpf="descricao" value="'+esc(e.descricao||'')+'" placeholder="descrição" maxlength="80"></td>'+
  '<td><select data-fpf="cat" aria-label="Categoria">'+fpCats(t,(e.grupo||'')+'|'+(e.sub||''))+'</select></td>'+
  '<td><input data-fpf="meio" value="'+esc(e.meio||'')+'" placeholder="forma" list="fp-formas" maxlength="30"></td>'+
  '<td><input type="date" data-fpf="dPrev" value="'+esc(e.dPrev||'')+'" aria-label="Vencimento"></td>'+
  '<td>'+(inv?'<select data-fpf="status">'+['Previsto','Realizado','Atrasado'].map(function(s){return '<option'+((e.status||'Previsto')===s?' selected':'')+'>'+s+'</option>';}).join('')+'</select>':'<input type="date" data-fpf="dReal" value="'+esc(e.dReal||'')+'" aria-label="Pago em">')+'</td>'+
  '<td class="num"><input data-fpf="prev" inputmode="decimal" value="'+fpNum(r?r.prev:'')+'" placeholder="0,00" aria-label="Previsto"></td>'+
  '<td class="num"><input data-fpf="efet" inputmode="decimal" value="'+fpNum(r&&r.efet!=null?r.efet:'')+'" placeholder="—" aria-label="Efetivo"></td>'+
  '<td class="fp-rec"><label title="repete todo mês"><input type="checkbox" data-fpf="rec"'+(e.recorrente?' checked':'')+'> rec.</label></td>'+
  '<td class="fp-ac"><button type="button" class="fp-ok" data-fpsalva title="Salvar (Enter)">✓</button><button type="button" data-fpcancela title="Cancelar (Esc)">✕</button></td></tr>';}
function fpLinha(r){if(FP.ed===r.id&&r.src==='e')return fpLinhaEd(r);var di=fpDif(r),cor=AX.fin.SECBASE[r.nat]||'#9a8f78';
 var ac=r.src==='e'?(FP.apaga===r.id?'<button type="button" class="fp-del sim" data-fpdel="'+esc(r.id)+'">apagar?</button>':
   (r.efet==null?'<button type="button" class="fp-pg" data-fppaga="'+esc(r.id)+'" title="Marcar como '+(r.nat==='entrada'?'recebido':r.nat==='investimento'?'realizado':'pago')+' pelo valor previsto">✓</button>':'<i class="fp-pg-v" title="já tem valor efetivo">✓</i>')+
   '<button type="button" data-fped="'+esc(r.id)+'" title="Editar a linha">✎</button><button type="button" class="fp-del" data-fpdel="'+esc(r.id)+'" title="Apagar">✕</button>'):'<small>'+(r.cartao?'Previsão':'')+'</small>';
 return '<tr class="fp-l'+(r.folha?' fp-folha':'')+(r.cartao?' fp-cart':'')+(r.src==='e'&&r.efet==null?' fp-pend':'')+'" data-fpid="'+esc(r.id)+'" style="--nc:'+cor+'">'+
  '<td class="fp-nat" title="'+esc(fpNatNome(r.nat)[1])+'"><i class="fp-dot"></i><span>'+esc(r.cartao?'Cart.':r.folha?'Folha':fpNatNome(r.nat)[2])+'</span></td>'+
  '<td class="fp-desc"'+(r.src==='e'?' data-fpdbl="'+esc(r.id)+'"':'')+'>'+esc(r.desc)+(r.rec?' <em class="fp-tag">rec.</em>':'')+'</td>'+
  '<td class="fp-cat"><span>'+esc(r.grupo)+'</span>'+(r.sub&&r.sub!==r.grupo?' › '+esc(r.sub):'')+'</td>'+
  '<td>'+esc(r.meio||'—')+'</td><td>'+(fpData(r.dPrev)||'—')+'</td><td>'+esc(r.real||'—')+'</td>'+
  '<td class="num">'+fpR(r.prev)+'</td><td class="num">'+(r.efet!=null?fpR(r.efet):'<span class="fp-vz">—</span>')+'</td>'+
  '<td class="num '+(di?(di.bom?'fp-pos':'fp-neg'):'')+'">'+(di?(di.d>0?'+':'')+fpR(di.d):'')+'</td><td class="fp-ac">'+ac+'</td></tr>';}
function fpSoma(L){var p=0,e=0,d=0,n=0;L.forEach(function(r){if(r.folha)return;p+=r.prev;if(r.efet!=null){e+=r.efet;d+=r.efet-r.prev;}n++;});return {p:p,e:e,d:d,n:n};}
function fpOrdena(L){var k=FP.ord,s=FP.dir;if(!k)return L;
 return L.slice().sort(function(a,b){var x=a[k],y=b[k];if(k==='efet'){x=x==null?-1e15:x;y=y==null?-1e15:y;}
  if(k==='dif'){var da=fpDif(a),db=fpDif(b);x=da?da.d:-1e15;y=db?db.d:-1e15;}
  if(typeof x==='number'||typeof y==='number')return ((x||0)-(y||0))*s;return String(x||'').localeCompare(String(y||''),'pt')*s;});}
function fpCorpo(F){var h='';
 if(FP.novo)h+=fpLinhaEd(null);
 if(!F.length&&!FP.novo)return h+'<tr><td colspan="10" class="fp-vazio">Nada neste filtro. '+(FP.q||FP.nat!=='todas'||FP.sit!=='todas'||FP.forma?'<button type="button" data-fplimpa>limpar filtros</button>':'Use <b>+ Lançamento</b> para começar o mês.')+'</td></tr>';
 if(FP.ord||!FP.agr)return h+fpOrdena(F).map(fpLinha).join('');
 /* agrupado: natureza (faixa fina com o total) e, dentro dela, os grupos de categoria */
 FP_NAT.forEach(function(n){var S=F.filter(function(r){return r.nat===n[0];});if(!S.length)return;var t=fpSoma(S),cor=AX.fin.SECBASE[n[0]];
  h+='<tr class="fp-sec" style="--nc:'+cor+'"><td colspan="6"><b>'+n[1]+'</b><small>'+S.length+' linha'+(S.length>1?'s':'')+'</small></td><td class="num">'+fpR(t.p)+'</td><td class="num">'+fpR(t.e)+'</td><td class="num '+(t.d?((fpDesp(n[0])?t.d<=0:t.d>=0)?'fp-pos':'fp-neg'):'')+'">'+(t.d?(t.d>0?'+':'')+fpR(t.d):'')+'</td><td></td></tr>';
  var ordem=Object.keys((AX.fin.TAX[n[0]]||{grupos:{}}).grupos),G={},gs=[];S.forEach(function(r){if(!G[r.grupo]){G[r.grupo]=[];gs.push(r.grupo);}G[r.grupo].push(r);});
  gs.sort(function(a,b){var ia=ordem.indexOf(a),ib=ordem.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib);});
  gs.forEach(function(g){var R=G[g];if(gs.length>1){var tg=fpSoma(R);h+='<tr class="fp-grp" style="--nc:'+cor+'"><td></td><td colspan="5">'+esc(g)+(g.indexOf('Consignados')===0?' <small>fora do líquido: não entram no total nem no saldo</small>':'')+'</td><td class="num">'+fpR(g.indexOf('Consignados')===0?R.reduce(function(s,r){return s+r.prev;},0):tg.p)+'</td><td class="num">'+(tg.e?fpR(tg.e):'')+'</td><td></td><td></td></tr>';}
   h+=R.map(fpLinha).join('');});});
 return h;}
function fpAno(st){var y=+String(FP.mes).slice(0,4),F=AX.fin,ks=FP_MESES.map(function(_,i){return y+'-'+String(i+1).padStart(2,'0');});
 function soma(k,t){return (st.entries||[]).filter(function(e){return e.tipo===t&&(e.recorrente||e.mes===k);}).reduce(function(s,e){return s+fpN(e.valor);},0);}
 function cart(k){var t=0;(st.cards||[]).forEach(function(c){var i=F.monthDiff(c.inicio,k)+1;if(i>=1&&i<=c.parcelas)t+=fpN(c.valor);});return t;}
 var rec=ks.map(function(k){return soma(k,'entrada');}),gas=ks.map(function(k){return soma(k,'fixo')+soma(k,'variavel')+soma(k,'anual');}),car=ks.map(cart),pl=ks.map(function(k){return F.planLoad(k);}),inv=ks.map(function(k){return soma(k,'investimento');});
 var sal=ks.map(function(k,i){return rec[i]-gas[i]-car[i]-pl[i];}),ac=0,acc=sal.map(function(s){return ac+=s;});
 function tr(n,a,c){return '<tr class="'+(c||'')+'"><th>'+n+'</th>'+a.map(function(v,i){return '<td class="num'+(v<0?' fp-neg':'')+(ks[i]===FP.mes?' fp-mesat':'')+'" title="'+fpR(v)+'">'+fpK(v)+'</td>';}).join('')+'<td class="num fp-tot">'+fpK(a.reduce(function(s,v){return s+v;},0))+'</td></tr>';}
 return '<div class="fp-tw"><table class="fp-t fp-anual"><thead><tr><th>'+y+'</th>'+FP_MESES.map(function(m,i){return '<th class="num'+(ks[i]===FP.mes?' fp-mesat':'')+'"><button type="button" data-fpvai="'+ks[i]+'">'+m+'</button></th>';}).join('')+'<th class="num">Ano</th></tr></thead><tbody>'+
  tr('Receitas',rec)+tr('Gastos',gas)+tr('Cartões',car)+tr('Viagens / planos',pl)+tr('Investimentos',inv)+tr('Saldo',sal,'fp-forte')+'<tr class="fp-forte"><th>Acumulado</th>'+acc.map(function(v,i){return '<td class="num'+(v<0?' fp-neg':'')+(ks[i]===FP.mes?' fp-mesat':'')+'">'+fpK(v)+'</td>';}).join('')+'<td></td></tr></tbody></table></div>'+
  '<p class="fp-nota">Receitas recorrentes e parcelas se distribuem pelos meses. O saldo não desconta os investimentos, como na visão anual do AxisHub. Clique num mês para abrir a planilha dele.</p>';}
var FP_COLS=[['nat','Nat.'],['desc','Lançamento'],['grupo','Categoria'],['meio','Forma'],['dPrev','Venc.'],['real','Pago em'],['prev','Previsto'],['efet','Efetivo'],['dif','Dif.'],['','']];
function fpHTML(){var st=AX.st();if(!FP.mes)FP.mes=AX.fin.mes();var L=fpLinhas(st,FP.mes),o=fpConta(L),F=fpFiltra(L),s=fpSoma(F),fm=fpFormas(L);
 var tema=(typeof ctSub==='function'&&CT_ABAS.filter(function(a){return a[0]==='fin';})[0])||null;
 var h='<div class="fp-bar"><div class="fp-mes"><button type="button" data-fpm="-1" aria-label="Mês anterior">‹</button><b>'+esc(FP.ano?String(FP.mes).slice(0,4)+' · ano':AX.fin.monthLabel(FP.mes))+'</b><button type="button" data-fpm="1" aria-label="Próximo mês">›</button>'+
  (FP.mes!==fpHoje().slice(0,7)?'<button type="button" class="fp-hj" data-fpvai="'+fpHoje().slice(0,7)+'">hoje</button>':'')+
  '<button type="button" class="fp-tg'+(FP.ano?' on':'')+'" data-fpano aria-pressed="'+FP.ano+'">Ano</button></div>'+(tema&&tema[2]?'<span class="fp-tema">'+esc(tema[2])+'</span>':'')+fpKpis(o)+'</div>';
 if(FP.ano)return h+fpAno(st);
 h+='<div class="fp-fil"><input type="search" class="fp-q" data-fpq placeholder="buscar lançamento, categoria ou forma" value="'+esc(FP.q)+'" aria-label="Buscar">'+
  '<span class="fp-chips" role="group" aria-label="Natureza">'+FP_FILTROS.map(function(f){var n=f[0]==='todas'?L.length:f[0]==='cartao'?L.filter(function(r){return r.cartao;}).length:f[0]==='folha'?L.filter(function(r){return r.folha;}).length:L.filter(function(r){return r.nat===f[0];}).length;
   return '<button type="button" data-fpnat="'+f[0]+'" aria-pressed="'+(FP.nat===f[0])+'"'+(f[0]!=='todas'?' style="--nc:'+(AX.fin.SECBASE[f[0]]||'#8a6a3a')+'"':'')+'>'+f[1]+' <small>'+n+'</small></button>';}).join('')+'</span>'+
  '<select data-fpsit aria-label="Situação">'+FP_SIT.map(function(x){return '<option value="'+x[0]+'"'+(FP.sit===x[0]?' selected':'')+'>'+(x[0]==='todas'?'situação: todas':x[1])+'</option>';}).join('')+'</select>'+
  '<select data-fpforma aria-label="Forma">'+'<option value="">forma: todas</option>'+fm.map(function(x){return '<option'+(FP.forma===x?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>'+
  '<label class="fp-agr"><input type="checkbox" data-fpagr'+(FP.agr&&!FP.ord?' checked':'')+'> agrupar</label>'+
  '<button type="button" class="fp-add" data-fpnovo>+ Lançamento</button></div>';
 h+='<datalist id="fp-formas">'+fm.map(function(x){return '<option value="'+esc(x)+'">';}).join('')+'</datalist>';
 h+='<div class="fp-tw"><table class="fp-t"><colgroup><col class="c-nat"><col class="c-desc"><col class="c-cat"><col class="c-forma"><col class="c-d"><col class="c-d2"><col class="c-v"><col class="c-v"><col class="c-v"><col class="c-ac"></colgroup><thead><tr>'+
  FP_COLS.map(function(c){if(!c[0])return '<th></th>';var on=FP.ord===c[0];return '<th class="'+(/prev|efet|dif/.test(c[0])?'num':'')+'"><button type="button" data-fpord="'+c[0]+'" aria-sort="'+(on?(FP.dir>0?'ascending':'descending'):'none')+'">'+c[1]+(on?(FP.dir>0?' ▲':' ▼'):'')+'</button></th>';}).join('')+'</tr></thead><tbody>'+fpCorpo(F)+'</tbody><tfoot>'+
  '<tr class="fp-sf"><td colspan="6">Soma do que está na tela · '+s.n+' lançamento'+(s.n===1?'':'s')+(F.length!==L.length?' de '+L.filter(function(r){return !r.folha;}).length:'')+'</td><td class="num">'+fpR(s.p)+'</td><td class="num">'+fpR(s.e)+'</td><td class="num">'+(s.d?(s.d>0?'+':'')+fpR(s.d):'')+'</td><td></td></tr>'+
  '<tr class="fp-res"><td colspan="6">Resultado do mês · receitas − investimentos − despesas</td><td class="num">'+fpR(o.resP)+'</td><td class="num">'+fpR(o.resE)+'</td><td></td><td></td></tr></tfoot></table></div>'+
  '<p class="fp-nota">Duplo clique numa linha edita. ✓ marca como pago pelo valor previsto. Consignados são descontados na folha: aparecem, mas não entram no total nem no saldo. Lançamentos recorrentes valem para todos os meses.</p>';
 return h;}
/* onde a planilha mora: logo abaixo da barra Mês · Previsão · Planejar · Metas do painel das Finanças */
function fpCaixa(){var p=document.querySelector('#painel-dir [data-pane="fin"]');if(!p)return null;var c=document.getElementById('fp');
 if(!c){c=document.createElement('section');c.id='fp';c.className='fp';c.setAttribute('aria-label','Planilha do mês');}
 var bar=document.getElementById('pd-fin');if(bar&&bar.parentNode===p){if(bar.nextSibling!==c)p.insertBefore(c,bar.nextSibling);}else if(c.parentNode!==p)p.appendChild(c);return c;}
function fpPinta(forca){if(!fpOk())return;var c=fpCaixa();if(!c)return;var p=c.parentNode,on=FP.sub==='mes';p.classList.toggle('fp-on',on);c.hidden=!on;if(!on)return;
 var a=document.activeElement;if(!forca&&a&&c.contains(a)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&!a.hasAttribute('data-fpq'))return;
 var qSel=a&&a.hasAttribute&&a.hasAttribute('data-fpq')?[a.selectionStart,a.selectionEnd]:null;
 c.innerHTML=fpHTML();
 if(qSel){var q=c.querySelector('[data-fpq]');if(q){q.focus();try{q.setSelectionRange(qSel[0],qSel[1]);}catch(e){}}}
 var ed=c.querySelector('.fp-ed input[data-fpf="descricao"]');if(ed&&(FP.novo||FP.ed)&&!qSel&&!(a&&c.contains(a)&&a.closest('.fp-ed')))ed.focus();
 fpTopo();}
/* o cabeçalho da tabela fica preso logo abaixo da barra das Finanças */
function fpTopo(){var b=document.getElementById('pd-fin'),c=document.getElementById('fp');if(!c||!b)return;var t=parseFloat(getComputedStyle(b).top)||0,v=Math.round(b.offsetHeight+t)+'px';
 if(c.style.getPropertyValue('--fp-top')!==v)c.style.setProperty('--fp-top',v);}
document.addEventListener('scroll',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('pd-corpo')&&document.getElementById('fp'))fpTopo();},true);
function fpSalvou(){try{AX.save();}catch(e){}try{AX.fin.renderAll();}catch(e){}try{if(typeof enfPinta==='function')enfPinta(true);}catch(e){}fpPinta(true);}
function fpAchaE(id){return (AX.st().entries||[]).filter(function(e){return e.id===id;})[0];}
function fpGravaLinha(tr){var st=AX.st(),id=tr.getAttribute('data-fpid'),e=id?fpAchaE(id):null,f={};
 Array.prototype.forEach.call(tr.querySelectorAll('[data-fpf]'),function(x){f[x.getAttribute('data-fpf')]=x.type==='checkbox'?x.checked:x.value;});
 var prev=fpN(f.prev);if(!e&&!(prev>0)){var pi=tr.querySelector('[data-fpf="prev"]');if(pi){pi.classList.add('fp-erro');pi.focus();}return;}
 var gs=String(f.cat||'Outros|Outros').split('|'),ef=String(f.efet||'').trim();
 if(!e){e={id:AX.uid(),tipo:f.tipo||'variavel',mes:FP.mes};st.entries.push(e);}
 e.descricao=(f.descricao||'').trim()||null;e.grupo=gs[0];e.sub=gs[1];e.meio=(f.meio||'').trim()||null;e.dPrev=f.dPrev||null;
 e.prev=prev;e.valor=prev;e.efet=ef===''?null:fpN(ef);e.recorrente=!!f.rec;
 if(e.tipo==='investimento'){e.status=f.status||'Previsto';e.dReal=null;}else{e.dReal=f.dReal||null;e.status=null;}
 FP.ed=null;FP.novo=false;fpSalvou();}
function fpMuda(fn){fn();fpPinta(true);}
document.addEventListener('click',function(e){var c=document.getElementById('fp');if(!c||!c.contains(e.target))return;var t=e.target.closest('button,[data-fpdbl]');if(!t)return;var d=t.dataset;
 if(d.fpm){var k=AX.fin.addMonths(FP.mes,FP.ano?12*(+d.fpm):+d.fpm);FP.mes=k;AX.fin.mes(k);AX.fin.renderAll();FP.ed=null;FP.novo=false;fpPinta(true);return;}
 if(d.fpvai){FP.mes=d.fpvai;FP.ano=false;AX.fin.mes(FP.mes);AX.fin.renderAll();fpPinta(true);return;}
 if('fpano' in d)return fpMuda(function(){FP.ano=!FP.ano;});
 if(d.fpnat)return fpMuda(function(){FP.nat=d.fpnat;});
 if(d.fpord!=null)return fpMuda(function(){if(FP.ord===d.fpord){if(FP.dir>0)FP.dir=-1;else{FP.ord='';FP.dir=1;}}else{FP.ord=d.fpord;FP.dir=/prev|efet|dif/.test(d.fpord)?-1:1;}});
 if('fplimpa' in d)return fpMuda(function(){FP.q='';FP.nat='todas';FP.sit='todas';FP.forma='';});
 if('fpnovo' in d)return fpMuda(function(){FP.novo=true;FP.ed=null;FP.apaga=null;});
 if(d.fped)return fpMuda(function(){FP.ed=d.fped;FP.novo=false;FP.apaga=null;});
 if('fpcancela' in d)return fpMuda(function(){FP.ed=null;FP.novo=false;});
 if('fpsalva' in d){fpGravaLinha(t.closest('tr'));return;}
 if(d.fppaga){var x=fpAchaE(d.fppaga);if(!x)return;x.efet=fpN(x.prev!=null?x.prev:x.valor);if(x.tipo==='investimento')x.status='Realizado';else if(!x.dReal)x.dReal=fpHoje().slice(0,7)===FP.mes?fpHoje():(x.dPrev||null);fpSalvou();return;}
 if(d.fpdel){if(FP.apaga!==d.fpdel)return fpMuda(function(){FP.apaga=d.fpdel;});var st=AX.st();st.entries=st.entries.filter(function(y){return y.id!==d.fpdel;});FP.apaga=null;fpSalvou();return;}});
document.addEventListener('dblclick',function(e){var t=e.target.closest&&e.target.closest('#fp tr.fp-l[data-fpid]');if(!t||e.target.closest('button'))return;var id=t.getAttribute('data-fpid');if(!fpAchaE(id))return;FP.ed=id;FP.novo=false;fpPinta(true);});
document.addEventListener('input',function(e){var t=e.target;if(!t.closest||!t.closest('#fp'))return;
 if(t.hasAttribute('data-fpq')){FP.q=t.value;fpPinta(true);return;}
 if(t.getAttribute('data-fpf')==='prev')t.classList.remove('fp-erro');});
document.addEventListener('change',function(e){var t=e.target;if(!t.closest||!t.closest('#fp'))return;
 if(t.hasAttribute('data-fpsit'))return fpMuda(function(){FP.sit=t.value;});
 if(t.hasAttribute('data-fpforma'))return fpMuda(function(){FP.forma=t.value;});
 if(t.hasAttribute('data-fpagr'))return fpMuda(function(){FP.agr=t.checked;if(t.checked){FP.ord='';FP.dir=1;}});
 /* trocar a natureza da linha nova troca as categorias */
 if(t.getAttribute('data-fpf')==='tipo'){var tr=t.closest('tr'),cs=tr.querySelector('[data-fpf="cat"]');if(cs)cs.innerHTML=fpCats(t.value,'');
  /* investimento tem situação (Previsto/Realizado/Atrasado); os outros têm data de pagamento */
  var dc=tr.querySelector('[data-fpf="dReal"],[data-fpf="status"]'),td=dc&&dc.parentNode,inv=t.value==='investimento';
  if(td&&inv!==(dc.getAttribute('data-fpf')==='status'))td.innerHTML=inv?'<select data-fpf="status"><option>Previsto</option><option>Realizado</option><option>Atrasado</option></select>':'<input type="date" data-fpf="dReal" aria-label="Pago em">';}});
document.addEventListener('keydown',function(e){var t=e.target;if(!t.closest)return;var tr=t.closest('#fp tr.fp-ed');if(!tr)return;
 if(e.key==='Enter'&&t.tagName!=='TEXTAREA'){e.preventDefault();fpGravaLinha(tr);}
 else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();FP.ed=null;FP.novo=false;fpPinta(true);}},true);
/* a barra Mês · Previsão · Planejar · Metas (14) decide quem aparece: a planilha ou o AxisHub */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#pd-fin [data-ftab]');if(!b)return;FP.sub=b.getAttribute('data-ftab');setTimeout(function(){fpPinta(true);},0);});
(function(){var a0=pdAbre;pdAbre=function(k){var r=a0.apply(this,arguments);if(k==='fin'){try{if(fpOk()&&!FP.mes)FP.mes=AX.fin.mes();fpPinta(true);}catch(e){console.error(e);}}return r;};})();
/* mudanças vindas de fora (gasto do dia no casco, outra aba do navegador, nuvem) */
window.addEventListener('storage',function(e){if(e.key==='sfp_bruno_v4'){try{AX.recarrega();}catch(z){}fpPinta();}});
setInterval(function(){var c=document.getElementById('fp');if(c&&!c.hidden&&c.offsetParent&&!(document.activeElement&&c.contains(document.activeElement)))fpPinta();},20000);
window.addEventListener('resize',function(){try{fpTopo();}catch(e){}});
