/* ======================= Pergaminhos: o Manual vira o índice dos pergaminhos, e o conteúdo dele vira o pergaminho "TDAH" =======================
   O templo não tem mais a aba Manual (o sumário abre no Concurso). O antigo Manual agora é o ÍNDICE DOS CADERNOS
   (nome base "Pergaminhos"; no tema: Biblioteca de Alexandria, Poço de Mímir, Casa da Vida), aberto pelo botão "pergaminhos"
   do Posto, pelo ícone da faixa do nível ou pelo endereço #cadernos.
   Todos os cartões do Manual (ferramentas, leituras e companhia, com os mesmos dados e as mesmas funções do 36 e do 37)
   formam o pergaminho da casa "TDAH": abas no topo = os grupos do Manual (mais o Sumário, que é a antiga capa com todos os
   cartões), índice à esquerda = as páginas da aba, página no meio. Ele continua desenhado dentro do #cx (CX.m 'mf'),
   então todos os cliques, campos e cronômetros do Manual seguem funcionando como antes.
   CX.p: '~' índice · 'tdah' sumário do TDAH · 'g:N' capa da aba N · id da página (o mesmo do Manual).
   Endereços: #cadernos (índice) · #cad=tdah · #cad=tdah:ID (página ou aba) · #cad=ID (pergaminhos próprios, do 45).
   O endereço da barra acompanha o pergaminho aberto (replaceState) e some ao fechar.
   O visual é um só para o TDAH e para os pergaminhos próprios (#cad): a folha do templo (.cdx-folha, CSS 70) com o céu do
   tema em volta, friso do tema sob a barra e o índice lateral no papel da placa do tema. */
var CDX_NM=['Pergaminhos',TV_ON?'Poço de Mímir':EG_ON?'Casa da Vida':'Biblioteca de Alexandria'];
MF_NM[0]=CDX_NM[0];MF_NM[1]=CDX_NM[1];
try{LT_BT['mf-tg']='Pergaminhos';}catch(e){}

/* ---------- templo: sem a aba Manual ---------- */
CT_ABAS=CT_ABAS.filter(function(a){return a[0]!=='manual';});
ctTemploAbre=function(){ctVai(CT_ABAS[0][0]);};
ctVai=(function(f0){return function(k){if(k==='manual'){mfAbre('~');return;}return f0.apply(this,arguments);};})(ctVai);
/* o índice e o TDAH não moram mais dentro da moldura do templo */
ctAba=function(){try{var k=ctAtiva();return k&&CT_PD.indexOf(k)>=0?k:'';}catch(e){return '';}};
/* abrir os pergaminhos fecha o templo, se estiver aberto */
mfAbre=function(p){try{if(document.body.classList.contains('ct-on'))ctFecha();}catch(e){}cxAbre('mf',p||'~',{});};

/* ---------- o que é página do TDAH ---------- */
function cdxPaginas(){var L=[];mfGrupos().forEach(function(g,i){g[2].forEach(function(t){if(!L.some(function(x){return x[0][0]===t[0];}))L.push([t,i]);});});return L;}
function cdxPaginaOk(p){if(p==='~'||p==='tdah')return true;if(/^g:\d+$/.test(p))return !!mfGrupos()[+p.slice(2)];
 return p[0]!=='@'&&p!=='#'&&MF_T.some(function(t){return t[0]===p;});}
function cdxGrupoDe(p){var G=mfGrupos(),g=CX.st.tdg;if(/^g:\d+$/.test(p))return +p.slice(2);
 if(g!=null&&G[g]&&G[g][2].some(function(t){return t[0]===p;}))return g;
 for(var i=0;i<G.length;i++)if(G[i][2].some(function(t){return t[0]===p;}))return i;return -1;}
function cdxRom(i){return CAD_ROM[i]||String(i+1);}

/* ---------- peças comuns ---------- */
var CDX_LUPA='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
function cdxBarra(o){return '<header class="cad-bar">'+(o.volta||'')+
 '<div class="cad-brand"><small>'+esc(o.kick)+'</small><b class="cad-nome">'+esc(o.nome)+'</b></div>'+
 '<nav class="cad-abas" role="tablist" aria-label="abas do pergaminho">'+(o.abas||'')+'</nav>'+
 '<div class="cad-tools">'+(o.busca||'')+(o.url?'<a class="cad-tb-b" href="'+o.url+'" target="astro-'+o.alvo+'" rel="noopener" title="abrir numa aba própria do navegador · '+esc(o.url)+'">↗</a>':'')+
 '<button type="button" class="cad-tb-b cdx-x" data-cx="sair" aria-label="fechar" title="fechar (Esc)">✕</button></div></header><i class="cdx-friso" aria-hidden="true"></i>';}

/* ---------- o índice dos pergaminhos ---------- */
function cdxLivros(){var P=cdxPaginas(),G=mfGrupos();
 var L=[{casa:1,n:'TDAH',meta:P.length+' páginas · '+G.length+' abas',d:'o antigo Manual: ferramentas, leituras e companhia para o dia',
  busca:('tdah manual ferramentas leituras companhia '+P.map(function(x){return x[0][1]+' '+(x[0][2]||'');}).join(' ')).toLowerCase(),at:'data-mfp="tdah"',url:'#cad=tdah',alvo:'cad-tdah'}];
 cadD().L.forEach(function(c){var n=0,b=[c.n||'','pergaminho'];c.abas.forEach(function(a){n+=a.sec.length;b.push(a.n||'');a.sec.forEach(function(s){b.push(s.t||'');});});
  L.push({n:c.n||'sem nome',meta:c.abas.length+' '+(c.abas.length===1?'aba':'abas')+' · '+n+' '+(n===1?'seção':'seções'),d:c.abas.map(function(a){return a.n||'sem nome';}).join(' · '),
   busca:b.join(' ').toLowerCase(),at:'data-cadabre="'+c.id+'"',url:'#cad='+c.id,alvo:'cad-'+c.id});});
 return L;}
function cdxIndiceHTML(){var q=(CX.st.mfq||'').toLowerCase().trim(),L=cdxLivros(),vis=function(b){return !q||b.indexOf(q)>=0;};
 var livros=L.map(function(x,i){return '<div class="cdx-livro'+(x.casa?' casa':'')+'" data-mfbusca="'+esc(x.busca)+'"'+(vis(x.busca)?'':' hidden')+' style="--li:'+i+'">'+
   '<button type="button" class="cdx-lv" '+x.at+'><span class="cdx-lombo" aria-hidden="true"><i>'+cdxRom(i)+'</i></span>'+
   '<span class="cdx-lv-t"><em>'+(x.casa?'pergaminho da casa':'pergaminho')+'</em><b>'+esc(x.n)+'</b><small>'+esc(x.meta)+'</small>'+(x.d?'<span>'+esc(x.d)+'</span>':'')+'</span></button>'+
   '<a class="cdx-lv-u" href="'+x.url+'" target="astro-'+x.alvo+'" rel="noopener" title="abrir numa aba própria do navegador">↗ '+esc(x.url)+'</a></div>';}).join('')+
  '<button type="button" class="cdx-livro cdx-novo" data-cadnovo data-mfbusca="novo pergaminho criar página"'+(vis('novo pergaminho criar página')?'':' hidden')+'><b>+ Pergaminho</b><small>abas, seções, atalhos e mapas mentais</small></button>';
 var R=cdxPaginas(),res=R.map(function(x){var t=x[0],b=(t[1]+' '+(t[2]||'')).toLowerCase();return mfCard(t).replace('<button ','<button '+(q&&b.indexOf(q)>=0?'':'hidden ')).replace('class="mf-card ','class="mf-card cdx-r ');}).join(''),
  tem=q&&R.some(function(x){return (x[0][1]+' '+(x[0][2]||'')).toLowerCase().indexOf(q)>=0;});
 return '<div class="cx-bx mf-bx cdx-folha cdx-ind">'+cdxBarra({kick:CDX_NM[1],nome:CDX_NM[0],
   busca:'<label class="cad-q">'+CDX_LUPA+'<input type="search" data-mfq name="mfq" placeholder="procurar: pergaminho, travei, prioridade…" value="'+esc(CX.st.mfq||'')+'" aria-label="procurar nos pergaminhos"></label>'})+
  '<main class="cad-main mf-pg"><div class="cad-head cdx-cab"><span class="cdx-k">índice dos pergaminhos</span><h1>'+esc(CDX_NM[0])+'</h1>'+
  '<p>Cada pergaminho abre numa página própria, com endereço próprio (↗). O TDAH guarda tudo o que era o Manual.</p></div>'+
  '<div class="cdx-estante">'+livros+'</div>'+
  '<section class="cdx-res"'+(tem?'':' hidden')+'><h3>Páginas do TDAH</h3><div class="mf-cards">'+res+'</div></section>'+
  '<p class="cdx-nada"'+(q&&!tem&&!L.some(function(x){return x.busca.indexOf(q)>=0;})?'':' hidden')+'>Nada com “'+esc(CX.st.mfq||'')+'”.</p></main></div>';}
/* busca do índice: esconde o que não bate, sem redesenhar (o campo continua com o foco) */
mfFiltra=function(){var w=cxEl(),q=(CX.st.mfq||'').toLowerCase().trim();
 [].forEach.call(w.querySelectorAll('.cdx-ind [data-mfbusca]'),function(c){c.hidden=!!q&&c.getAttribute('data-mfbusca').indexOf(q)<0;});
 var r=w.querySelector('.cdx-res');if(r)r.hidden=!q||!r.querySelector('.mf-card:not([hidden])');
 var v=w.querySelector('.cdx-nada');if(v){v.hidden=!q||!!w.querySelector('.cdx-livro:not([hidden]),.cdx-res .mf-card:not([hidden])');v.textContent='Nada com “'+(CX.st.mfq||'')+'”.';}};

/* ---------- o pergaminho TDAH ---------- */
function cdxTdahHTML(p){var G=mfGrupos(),gi=p==='tdah'?-1:cdxGrupoDe(p),pg=(p==='tdah'||/^g:\d+$/.test(p))?null:p,q=(CX.st.tdq||'').toLowerCase().trim();
 if(gi>=0)CX.st.tdg=gi;
 var abas='<button type="button" role="tab" data-mfp="tdah" aria-selected="'+(gi<0)+'">Sumário</button>'+
  G.map(function(g,i){return '<button type="button" role="tab" data-mfp="g:'+i+'" aria-selected="'+(i===gi)+'">'+esc(g[0])+'<i>'+g[2].length+'</i></button>';}).join('');
 var url='#cad=tdah'+(pg?':'+pg:gi>=0?':g:'+gi:'');
 var it=function(t,i,gr){var tp=mfTipo(t[0]);return '<li><button type="button" data-mfp="'+t[0]+'"'+(t[0]===pg?' class="on" aria-current="page"':'')+'><span>'+cdxRom(i)+'</span><b>'+esc(t[1])+(gr?'<small>'+esc(gr)+'</small>':'')+'</b><em class="'+tp[1]+'">'+tp[0]+'</em></button></li>';};
 var cab,lista;
 if(q){var R=[];G.forEach(function(g,i){g[2].forEach(function(t){if((t[1]+' '+(t[2]||'')+' '+g[0]).toLowerCase().indexOf(q)>=0&&!R.some(function(r){return r[0][0]===t[0];}))R.push([t,g[0]]);});});
  cab='busca · '+R.length;lista=R.length?R.map(function(r,i){return it(r[0],i,r[1]);}).join(''):'<li class="cdx-vz">nada encontrado</li>';}
 else if(gi<0){cab='Sumário';lista=G.map(function(g,i){return '<li><button type="button" data-mfp="g:'+i+'"><span>'+cdxRom(i)+'</span><b>'+esc(g[0])+'<small>'+esc(g[1])+'</small></b><em>'+g[2].length+'</em></button></li>';}).join('');}
 else{cab=G[gi][0];lista=G[gi][2].map(function(t,i){return it(t,i);}).join('');}
 var outros=cadD().L.slice(0,8).map(function(c){return '<button type="button" data-cadabre="'+c.id+'">'+esc(c.n||'sem nome')+'</button>';}).join('');
 var idx='<aside class="cad-idx"><label class="cad-q cdx-q">'+CDX_LUPA+'<input type="search" name="tdq" placeholder="procurar no TDAH" value="'+esc(CX.st.tdq||'')+'" aria-label="procurar no pergaminho TDAH"></label>'+
  '<div class="cad-idxh"><b>'+esc(cab)+'</b>'+(gi>=0&&!q?'<small>'+esc(G[gi][1])+'</small>':'')+'</div><ol>'+lista+'</ol>'+
  '<div class="cad-outros"><small>outros pergaminhos</small>'+outros+'<button type="button" data-mfp="~" class="cad-novo-l">todos os pergaminhos</button></div></aside>';
 var main;
 if(pg){var irm=gi>=0?G[gi][2]:[],k=irm.findIndex(function(t){return t[0]===pg;}),ant=k>0?irm[k-1]:null,prx=k>=0&&k<irm.length-1?irm[k+1]:null,tp=mfTipo(pg);
  main='<nav class="cdx-trilha" aria-label="onde estou"><button type="button" data-mfp="tdah">TDAH</button><i>›</i>'+(gi>=0?'<button type="button" data-mfp="g:'+gi+'">'+esc(G[gi][0])+'</button><i>›</i>':'')+'<span>'+esc((mfItem(pg)||[0,''])[1])+'</span><em class="'+tp[1]+'">'+tp[0]+'</em></nav>'+
   '<article class="cdx-pag">'+mfPagina(pg)+'</article>'+
   (ant||prx?'<nav class="cdx-passo">'+(ant?'<button type="button" data-mfp="'+ant[0]+'"><small>anterior</small><b>← '+esc(ant[1])+'</b></button>':'<span></span>')+(prx?'<button type="button" data-mfp="'+prx[0]+'"><small>próxima</small><b>'+esc(prx[1])+' →</b></button>':'')+'</nav>':'');}
 else if(gi>=0){var g=G[gi];
  main='<div class="cad-head cdx-cab"><span class="cdx-k">TDAH · aba '+cdxRom(gi)+'</span><h1>'+esc(g[0])+'</h1><p>'+esc(g[1])+'</p></div>'+
   '<section class="mf-painel cdx-grupo" style="--pi:'+gi+'"><div class="mf-cards">'+g[2].map(mfCard).join('')+'</div></section>';}
 else main='<div class="cad-head cdx-cab"><span class="cdx-k">pergaminho da casa</span><h1>TDAH</h1><p>Ferramentas para usar, leituras para consultar e a companhia para quando travar. Tudo o que era o Manual, organizado por momento do dia.</p></div>'+
  '<div class="mf-paineis cdx-sum">'+G.map(function(g,i){return '<section class="mf-painel" style="--pi:'+i+'"><h3><button type="button" class="cdx-gl" data-mfp="g:'+i+'">'+esc(g[0])+'</button></h3><p>'+esc(g[1])+'</p><div class="mf-cards">'+g[2].map(mfCard).join('')+'</div></section>';}).join('')+'</div>';
 return '<div class="cx-bx mf-bx cdx-folha cdx-tdah">'+cdxBarra({kick:'pergaminho da casa',nome:'TDAH',abas:abas,url:url,alvo:'cad-tdah',
   volta:'<button type="button" class="cad-volta" data-mfp="~">← '+esc(CDX_NM[0])+'</button>'})+
  '<div class="cad-desk">'+idx+'<main class="cad-main mf-pg">'+main+'</main></div></div>';}

mfHTML=function(){var p=CX.p;if(!cdxPaginaOk(p))p=CX.p='~';return p==='~'?cdxIndiceHTML():cdxTdahHTML(p);};
/* busca do TDAH: redesenha (o 36 devolve o foco ao campo pelo name) */
document.addEventListener('input',function(e){var t=e.target;if(!t.matches||!t.matches('#cx .cdx-tdah input[name="tdq"]'))return;CX.st.tdq=t.value;cxPinta();});

/* ---------- endereço na barra: acompanha o pergaminho aberto ---------- */
function cdxUrlDe(){var cad=document.getElementById('cad');if(cad&&cad.classList.contains('on'))return null;
 var cx=document.getElementById('cx');if(!cx||!cx.classList.contains('on')||CX.m!=='mf')return '';
 var p=CX.p;if(p==='~')return '#cadernos';if(p==='tdah')return '#cad=tdah';return '#cad=tdah:'+p;}
function cdxUrl(){var u=cdxUrlDe();if(u===null)return;var h=location.hash,nosso=/^#(cadernos|cad=tdah)/.test(h);
 if(u){if(h!==u)try{history.replaceState(null,'',location.pathname+location.search+u);}catch(e){}}
 else if(nosso)try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
(function(p0){cxPinta=function(){var r=p0.apply(this,arguments);try{cdxUrl();}catch(e){}return r;};})(cxPinta);
(function(f0){cxFecha=function(){var r=f0.apply(this,arguments);try{cdxUrl();}catch(e){}return r;};})(cxFecha);
cadAbre=(function(f0){return function(id){var r=f0.apply(this,arguments);try{if(cadAtual()&&location.hash!=='#cad='+id)history.replaceState(null,'',location.pathname+location.search+'#cad='+id);}catch(e){}return r;};})(cadAbre);
function cdxPronto(fn){var n=0;(function vai(){if(document.getElementById('hero-box')&&document.body.classList.contains('op-on')||++n>30){try{fn();}catch(e){}return;}setTimeout(vai,400);})();}
function cdxHash(){var h=decodeURIComponent(location.hash||''),m;
 if(h==='#cadernos'||h==='#central=manual'){cdxPronto(function(){if(!(CX.m==='mf'&&CX.p==='~'))mfAbre('~');});return;}
 if((m=h.match(/^#cad=tdah(?::(.+))?$/i))){var p=m[1]||'tdah';cdxPronto(function(){if(CX.m==='mf'&&CX.p===p)return;mfAbre(cdxPaginaOk(p)?p:'tdah');});}}
window.addEventListener('hashchange',cdxHash);setTimeout(cdxHash,900);

/* ---------- pergaminhos próprios (#cad): mesma folha, volta para o índice, TDAH entre os outros ---------- */
cadHTML=(function(f0){return function(){var h=f0.apply(this,arguments);if(!h)return h;
 h=h.replace('>← Manual<','>← '+esc(CDX_NM[0])+'<').replace('</header>','</header><i class="cdx-friso" aria-hidden="true"></i>')
  .replace('<a href="#" data-cadnovo class="cad-novo-l">','<a href="#" data-cdxtdah>TDAH</a><a href="#" data-cdxind>todos os pergaminhos</a><a href="#" data-cadnovo class="cad-novo-l">');
 return '<div class="cdx-folha cdx-cad">'+h+'</div>';};})(cadHTML);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#cad [data-cdxtdah],#cad [data-cdxind]');if(!t)return;e.preventDefault();e.stopPropagation();
 var p=t.hasAttribute('data-cdxtdah')?'tdah':'~';document.body.classList.remove('cad-solo');cadFecha();
 var cx=document.getElementById('cx');if(cx&&cx.classList.contains('on')&&CX.m==='mf'){CX.p=p;cxPinta();}else mfAbre(p);},true);
/* o "← Pergaminhos" do pergaminho próprio volta ao índice (aberto direto pelo endereço, o índice abre na hora).
   Fica na janela (captura) porque o 45 apaga o pergaminho antes que o aviso chegue ao documento. */
window.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#cad [data-cadsai]');if(!t||document.body.classList.contains('cad-solo'))return;
 var cx=document.getElementById('cx');if(cx&&cx.classList.contains('on')&&CX.m==='mf'){CX.p='~';return;}setTimeout(function(){mfAbre('~');},0);},true);
/* o botão "manual" do Posto passa a se chamar "pergaminhos" */
if(typeof opTopR==='function')opTopR=(function(f0){return function(){var r=f0.apply(this,arguments);var b=document.querySelector('#modo-op .cx-mfb');
 if(b&&b.textContent!=='Pergaminhos'){b.textContent='Pergaminhos';b.title=CDX_NM[0]+' · '+CDX_NM[1];}return r;};})(opTopR);
