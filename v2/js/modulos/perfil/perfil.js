import {esc} from '../../nucleo/dom.js';
import {hoje} from '../../nucleo/datas.js';
import {fecharSobreposto} from '../../nucleo/modulos.js';
import {metricas, legado, campo} from '../../nucleo/ambientes.js';
import * as cofre from '../../nucleo/cofre.js';
import {capa} from './capas.js';
/* o lacre da capa acompanha o material da capa, não a cor do tema: bronze no caderno de Dédalo, cera vermelho-escura no couro, ouro na pedra */
const CERA_CAPA = {acampamento: ['#e6c06a', '#a87a2a', '#5e3f10', '#fbe7b0'], valhala: ['#b0503a', '#7a2a18', '#3a1006', '#f0c9a8'], egito: ['#e3c06a', '#a5802e', '#4a3410', '#fff0c0']};

/* Perfil / Pessoal
   Fechado: a capa do Diário, temática (capas.js): caderno de projetos de Dédalo, pedra de escriba ou couro com runas, com o lacre e a senha.
   Aberto: o Diário é o livro; a Ficha é uma folha solta guardada entre as páginas, que se tira e se guarda de volta. Tudo, menos o nome, fica cifrado em "cofre.perfil".
   O nome fica aberto em "perfil.nome" porque aparece no cabeçalho e no envelope. */


const IC = {
  sol: '<path d="M20 13a7 7 0 1 0 0 14a7 7 0 1 0 0-14z"/><path d="M20 4v6M20 30v6M4 20h6M30 20h6M8.7 8.7l4.2 4.2M27.1 27.1l4.2 4.2M8.7 31.3l4.2-4.2M27.1 12.9l4.2-4.2"/>',
  arco: '<path d="M10 5c14 4 18 26 0 30"/><path d="M10 5v30"/><path d="M6 20h28M29 16l5 4-5 4"/>',
  ansuz: '<path d="M14 5v30M14 6l12 8M14 15l12 8"/>',
  valknut: '<path d="M20 7l11 19H9z"/><path d="M15 15l11 19H4z"/><path d="M25 15l11 19H14z"/>',
  ankh: '<path d="M20 4c-4 0-6 3.5-6 7s2.5 6 6 7c3.5-1 6-3.5 6-7s-2-7-6-7z"/><path d="M20 18v18M10 21h20"/>',
  pena: '<path d="M28 4C16 8 12 20 12 34"/><path d="M28 4c-2 10-8 16-16 20M22 8l-7 3M25 14l-9 4"/>'
};
const svg = (d, extra = '') => '<svg viewBox="0 0 40 40" ' + extra + '>' + d + '</svg>';

const EV = {
  acampamento: {titulo: 'Ficha do Campista', diario: 'Diário do Semideus', tag: 'Acampamento Meio-Sangue · Chalé 7', cod: 'CMS 0712', end: 'Chalé 7 · Acampamento Meio-Sangue', rem: 'Casa Grande · direção do acampamento', carimbo: 'CORREIO DE ÍRIS · LONG ISLAND', selos: [['sol', 'selo'], ['arco', '']], lacre: 'sol', cera: ['#f08a3a', '#c25a14', '#6a2a06', '#fbe3b0']},
  valhala: {titulo: 'Registro do Einherji', diario: 'Diário do Einherji', tag: 'Hotel Valhala · Andar 19', cod: 'VLH 1912', end: 'Andar 19 · Hotel Valhala', rem: 'Recepção · Hotel Valhala', carimbo: 'CORVOS DE ODIN · BOSTON', selos: [['ansuz', 'runa'], ['valknut', '']], lacre: 'valknut', cera: ['#4f8a5c', '#2f5a3a', '#12261a', '#e9c27a']},
  egito: {titulo: 'Papiro do Iniciado', diario: 'Diário do Iniciado', tag: 'Casa do Brooklyn · Nomo 21', cod: 'BRK 2112', end: 'Nomo 21 · Casa do Brooklyn', rem: 'Biblioteca · Casa do Brooklyn', carimbo: 'CORREIO DE THOTH · BROOKLYN', selos: [['ankh', 'selo'], ['pena', '']], lacre: 'ankh', cera: ['#4a78c8', '#1d3f8a', '#0b1d46', '#e9c46a']}
};
const diaBR = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : (d || '');
const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function lacre(C) {
  const [c0, c1, c2, c3] = C.cera, pts = [];
  for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, r = k % 2 ? 44 : 47.5; pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1)); }
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="pfCera" cx="38%" cy="32%" r="75%"><stop offset="0%" stop-color="' + c0 + '"/><stop offset="55%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/></radialGradient></defs>' +
    '<polygon points="' + pts.join(' ') + '" fill="url(#pfCera)"/><circle cx="50" cy="50" r="30" fill="none" stroke="' + c2 + '" stroke-opacity=".55" stroke-width="3"/><circle cx="50" cy="50" r="27" fill="none" stroke="' + c3 + '" stroke-opacity=".35" stroke-width="1"/>' +
    '<g transform="translate(30 30)" fill="none" stroke="' + c3 + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9">' + IC[C.lacre] + '</g></svg>';
}
function carimbo(t) {
  const d = new Date();
  return '<svg viewBox="0 0 132 74" aria-hidden="true"><defs><path id="pfArco" d="M14 37a23 23 0 1 1 46 0a23 23 0 1 1 -46 0"/></defs>' +
    '<circle cx="37" cy="37" r="31" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><circle cx="37" cy="37" r="19" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    '<text font-family="Courier New,monospace" font-size="6.6" font-weight="700" letter-spacing="1" fill="currentColor"><textPath href="#pfArco">' + esc(t) + '</textPath></text>' +
    '<text x="37" y="40" text-anchor="middle" font-family="Courier New,monospace" font-size="8" font-weight="700" fill="currentColor">' + d.getDate() + '·' + MESES[d.getMonth()] + '</text>' +
    '<path d="M70 22c10-5 20 5 30 0s20-5 30 0M70 32c10-5 20 5 30 0s20-5 30 0M70 42c10-5 20 5 30 0s20-5 30 0M70 52c10-5 20 5 30 0s20-5 30 0" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
}


const titulos={acampamento:'Diário do Semideus',valhala:'Diário do Einherji',egito:'Diário do Iniciado'};
const folhas=[['ficha','Registro'],['pessoal','Identidade'],['espelho','Espelho'],['reinos','Reinos e dons']];
const secoes=[['espelho','Mapa natal'],['numerologia','Numerologia'],['vocaçao','Vocação']];
const rota=k=>'?ambiente=perfil&secao='+encodeURIComponent(k);
export default {id:'perfil',css:'perfil.css',montar(alvo,{estado,tema}){
 const ac=new AbortController();
 let aba='diario',espelho='espelho',periodo='todos',busca='',chave=null,conteudo=null,sessao=null,ocupado=false,fechado=false,aviso='',erro=false,redefinir=false,arquivoId='';
 const guardado=()=>estado.ler('cofre.perfil',null),arquivos=()=>estado.ler('cofre.arquivados',[]),nome=()=>estado.ler('perfil.nome','')||'';
 const diz=(t,e=false)=>{aviso=t;erro=e;};
 const trancar=()=>{chave=null;conteudo=null;sessao=null;aba='diario';busca='';periodo='todos';diz('');};
 function envelope(){
  const C=tema.porTema(EV),novo=redefinir||(!guardado()&&!arquivoId),titulo=tema.porTema(titulos),A=arquivos();
  const senha='<input type="password" name="s1" aria-label="Senha" placeholder="'+(novo?'nova senha':'senha')+'" autocomplete="'+(novo?'new-password':'current-password')+'" required>';const opcoes='<div class="pf-acesso">'+(guardado()&&!redefinir&&!arquivoId?'<button type="button" class="pf-esqueci" data-redefinir>Esqueci a senha</button>':'')+(redefinir||arquivoId?'<button type="button" class="pf-esqueci" data-voltar-acesso>Voltar ao diário atual</button>':'')+(A.length?'<label><span>Diários arquivados · '+A.length+'</span><select data-arquivo aria-label="Escolher diário arquivado"><option value="">Selecionar arquivo</option>'+A.map(x=>'<option value="'+esc(x.id)+'" '+(arquivoId===x.id?'selected':'')+'>'+esc(x.em)+'</option>').join('')+'</select></label>':'')+'</div>';
  return '<div class="janela-fundo" data-fechar></div><div class="pf-lugar" data-fora><section class="pf-env pf-capa-linho pf-capa pf-capa-'+esc(tema.atual())+(ocupado?' abrindo':'')+'" role="dialog" aria-modal="true" aria-label="'+esc(titulo)+'"><button type="button" class="janela-x pf-x" data-fechar aria-label="Fechar">×</button><i class="pf-costura" aria-hidden="true"></i><div class="pf-capa-arte" aria-hidden="true">'+capa(tema.atual())+'</div><div class="pf-tag">'+esc(C.tag)+'</div><div class="pf-cod">'+esc(C.cod)+'</div><h2>'+esc(titulo)+'</h2><p class="pf-sub">Diário de Bordo · ficha guardada no interior</p><button type="button" class="pf-lacre" data-lacre aria-label="Ir para a senha">'+lacre({...C,cera:CERA_CAPA[tema.atual()]||C.cera})+'</button><div class="pf-dest"><div><span>DEST.</span><b>'+esc(nome()||' ')+'</b></div><div><span>END.</span><b>'+esc(C.end)+'</b></div></div><form class="pf-trava" data-senha><p>'+(redefinir?'Crie uma nova senha. O diário antigo será guardado cifrado, sem apagar seus registros; só poderá ser aberto com a senha antiga.':arquivoId?'Digite a senha original deste diário arquivado. O diário atual será arquivado, sem perda de dados.':novo?'Escolha uma senha para o diário e a ficha. Digite apenas uma vez.':'Diário lacrado. Digite a senha para abrir.')+'</p><div class="pf-f">'+senha+'<button type="button" data-ver-senha aria-label="Mostrar senha" title="Mostrar senha">Ver</button>'+'<button '+(ocupado?'disabled':'')+'>'+(novo?'Criar e abrir':'Abrir')+'</button></div>'+opcoes+'<span class="pf-msg'+(erro?' erro':'')+'" role="status">'+esc(aviso)+'</span></form><p class="pf-rodape">registro particular · acesso protegido</p><div class="pf-carimbo">'+carimbo(C.carimbo)+'</div><div class="pf-selos" aria-hidden="true">'+C.selos.map(([ic,t])=>'<span class="pf-selo"><span>'+svg(IC[ic])+'<i>'+esc(t||'')+'</i></span></span>').join('')+'</div></section></div>';
 }
 function formulario(k,campos,botao='Guardar'){return '<form data-campos="'+k+'"><div class="amb-campos">'+campos+'</div><div class="amb-actions"><button class="ac-btn ativo" '+(ocupado?'disabled':'')+'>'+botao+'</button></div></form>';}
 function livro(){
  const P=conteudo||{},R=Array.isArray(P.diario)?P.diario:[],J=estado.ler('jogador',{}),xp=Number(J.xp)||0,C=tema.porTema(EV);
  let m='<div class="pf-aberto"><span>Cofre aberto · registros cifrados</span><button type="button" class="ac-btn" data-trancar>Fechar e lacrar</button></div>';
  if(aba==='diario'){
   const filtrados=R.filter(x=>(periodo==='todos'||(periodo==='hoje'?x.dia===hoje():String(x.dia).slice(0,7)===hoje().slice(0,7)))&&String(x.t||'').toLowerCase().includes(busca.toLowerCase()));
   m+='<button type="button" class="pf-bolso" data-aba="ficha"><span class="pf-papel-guardado"><small>Folheto pessoal</small><b>'+esc(C.titulo)+'</b><span>Registro · Espelho · Reinos</span></span><span class="pf-bolso-rot">Retirar a ficha do bolso ↗</span></button><h3>Páginas do Diário</h3><form class="ac-form" data-busca><select name="periodo" aria-label="Período">'+[['todos','Todas'],['hoje','Hoje'],['mes','Este mês']].map(([k,n])=>'<option value="'+k+'" '+(periodo===k?'selected':'')+'>'+n+'</option>').join('')+'</select><input name="q" type="search" value="'+esc(busca)+'" placeholder="Buscar entradas" aria-label="Busca"><button class="ac-btn">Buscar</button></form><form data-diario><div class="amb-campos">'+campo('texto','Entrada do dia','','textarea',true)+'</div><button class="ac-btn ativo" '+(ocupado?'disabled':'')+'>Registrar</button></form>'+filtrados.map(x=>'<article class="amb-ficha"><span class="k">'+esc(x.dia)+' · '+esc(x.hora||'')+'</span><p class="pf-texto">'+esc(x.t)+'</p><button type="button" class="ac-btn" data-del="'+esc(x.id)+'">Excluir</button></article>').join('')+(!filtrados.length?'<p class="pf-vazio">Nenhuma entrada neste período.</p>':'')+'<p class="pf-legado">'+legado('?ambiente=diario','Abrir diário cifrado original')+'</p>';
  }else{
   m+='<div class="pf-folheto"><div class="pf-folheto-cab"><button type="button" class="ac-btn" data-aba="diario">‹ Guardar ficha no diário</button><span class="k">Folheto pessoal</span></div><nav class="pf-fitas" aria-label="Páginas da ficha">'+folhas.map(([k,n])=>'<button type="button" class="ac-btn" data-aba="'+k+'" aria-pressed="'+(aba===k)+'">'+esc(n)+'</button>').join('')+'</nav><div class="pf-folha-papel">';
   if(aba==='ficha')m+='<div class="pf-ident"><div class="pf-selo-ficha">'+lacre(C)+'</div><div><span class="k">'+esc(C.titulo)+'</span><h3>'+esc(nome()||'Campista')+'</h3><p>'+esc(P.titulo||'Identidade por definir')+'</p></div></div>'+metricas([['Nível',Math.floor(xp/100)+1],['XP',xp],['Moedas',J.moedas||0]])+formulario('ficha',campo('nome','Nome',nome())+campo('titulo','Título',P.titulo||'')+campo('origem','Origem / refúgio',P.origem||'','text',true)+campo('bio','Trajetória',P.bio||'','textarea',true))+'<section class="pf-integral"><h4>Registro e Dossiê integral</h4>'+legado(rota('ficha'),'Folheto original · atributos e dons')+legado('?ambiente=perfil&dossie=dos-id','Dossiê e identidade')+legado('?ambiente=perfil&dossie=bestiario','Bestiário e campo')+'</section>';
   else if(aba==='pessoal')m+='<h3>Direção pessoal</h3>'+formulario('pessoal',campo('missao','Missão pessoal',P.missao||'','textarea',true)+campo('valores','Valores e princípios',P.valores||'','textarea',true)+campo('retomada','O que ajuda a retomar',P.retomada||'','textarea',true));
   else if(aba==='espelho')m+='<h3>Espelho</h3><nav class="pf-fitas" aria-label="Seções do Espelho">'+secoes.map(([k,n])=>'<button type="button" class="ac-btn" data-espelho="'+esc(k)+'" aria-pressed="'+(espelho===k)+'">'+esc(n)+'</button>').join('')+'</nav><p>Os documentos integrais permanecem na ficha original, protegidos pelo acesso original.</p>'+legado(rota(espelho),'Abrir '+secoes.find(x=>x[0]===espelho)[1]+' original')+formulario('espelho',campo('notasEspelho','Reflexões e observações',P.notasEspelho||'','textarea',true));
   else m+='<h3>Reinos e dons</h3>'+formulario('reinos',campo('reinos','Reinos e vínculos',P.reinos||'','textarea',true)+campo('dons','Dons e técnicas',P.dons||'','textarea',true)+campo('profecia','Profecia',P.profecia||'','textarea',true))+'<section class="pf-integral"><h4>Reinos originais</h4>'+legado(rota('nevoa'),'Névoa · Ikigai')+legado(rota('visao'),'Visão · áreas e metas')+'</section>';
   m+='</div></div>';
  }
  if(aviso)m+='<p class="pf-msg'+(erro?' erro':'')+'" role="status">'+esc(aviso)+'</p>';
  return ambiente({titulo:tema.porTema(titulos),sub:'Diário de Bordo · arquivo particular',abas,ativa:aba==='diario'?'diario':'ficha',miolo:m,classe:'pf-amb'});
 }
 function pinta(){if(fechado)return;alvo.innerHTML=conteudo?livro():envelope();if(!conteudo&&!ocupado)alvo.querySelector('[name=s1]')?.focus();}
 async function abrir(f){
  if(ocupado||fechado)return;
  const z=new FormData(f),s=String(z.get('s1')||''),atual=guardado(),idArquivo=arquivoId,reset=redefinir,arq=idArquivo?arquivos().find(x=>x.id===idArquivo):null;
  if(idArquivo&&!arq){diz('Arquivo indisponível.',true);pinta();return;}
  const novo=reset||(!atual&&!arq);
  if(!s||(novo&&s.length<8)){diz(novo?'Escolha uma senha com ao menos 8 caracteres.':'Digite sua senha.',true);pinta();return;}
  ocupado=true;diz('Abrindo o diário…');pinta();
  try{
   if(!novo){
    const base=arq?arq.cofre:atual,r=await cofre.abrir(base,s);
    if(fechado)return;
    if(!r){diz('Senha incorreta. Você pode tentar novamente ou arquivar o diário e começar outro.',true);return;}
    if(arq){const ok=estado.transacao(d=>cofre.trocarArquivo(d,arq.id,base,atual,estado.novoId('c'),new Date().toISOString()),['cofre.perfil','cofre.arquivados']);if(!ok)throw Error('O arquivo mudou.');}
    chave=r.chave;conteudo=r.conteudo||{};sessao=base;
   }else{
    const {nome:n,diario,...resto}=estado.ler('perfil',{})||{},inicial=reset?{diario:[]}:{...resto,diario:Array.isArray(diario)?diario:[]};
    const r=await cofre.criar(s,inicial);if(fechado)return;
    const ok=estado.transacao(d=>{
      if(reset)return cofre.arquivarEsubstituir(d,atual,r.cofre,estado.novoId('c'),new Date().toISOString());
      if(d.cofre?.perfil)return false;
      d.cofre={...(d.cofre||{}),perfil:r.cofre};d.perfil=n?{nome:n}:{};
    },['cofre.perfil','cofre.arquivados','perfil']);
    if(!ok)throw Error('Gravação recusada. Nenhum diário foi removido.');
    chave=r.chave;conteudo=inicial;sessao=r.cofre;
   }
   redefinir=false;arquivoId='';diz(reset?'Novo diário aberto. O anterior permanece arquivado e cifrado.':'');
  }catch(e){diz('Não foi possível abrir o diário. Nenhum arquivo foi apagado.',true);}finally{ocupado=false;pinta();}
 }
 async function guardar(novo,n){if(ocupado||fechado||!chave||!sessao)return;ocupado=true;const base=sessao,k=chave;try{const c=await cofre.selar(base,k,novo);if(fechado||chave!==k)return;const ok=estado.transacao(d=>{const a=d.cofre?.perfil;if(!a||a.sal!==base.sal||a.dados?.iv!==base.dados?.iv||a.dados?.ct!==base.dados?.ct)return false;d.cofre={...(d.cofre||{}),perfil:c};if(n!==undefined)d.perfil={...(d.perfil||{}),nome:n};},['cofre.perfil','perfil']);if(ok){conteudo=novo;sessao=c;}diz(ok?'Guardado no cofre.':'Gravação recusada. Se outra aba alterou o cofre, feche e reabra antes de editar.',!ok);}catch{diz('Não foi possível cifrar e guardar.',true);}finally{ocupado=false;pinta();}}
 alvo.addEventListener('click',e=>{if(e.target.hasAttribute?.('data-fora'))return fecharSobreposto();const b=e.target.closest('[data-fechar],button');if(!b)return;if(b.hasAttribute('data-fechar'))return fecharSobreposto();if(ocupado)return;if(b.hasAttribute('data-ver-senha')){const i=alvo.querySelector('[name=s1]');if(i){i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'Ver':'Ocultar';b.setAttribute('aria-label',i.type==='password'?'Mostrar senha':'Ocultar senha');i.focus();}return;}if(b.hasAttribute('data-redefinir')){redefinir=true;arquivoId='';diz('');return pinta();}if(b.hasAttribute('data-voltar-acesso')){redefinir=false;arquivoId='';diz('');return pinta();}if(b.hasAttribute('data-lacre'))return alvo.querySelector('[name=s1]')?.focus();if(b.hasAttribute('data-trancar')){trancar();return pinta();}if(!conteudo)return;if(b.dataset.aba){aba=b.dataset.aba;diz('');return pinta();}if(b.dataset.espelho){espelho=b.dataset.espelho;return pinta();}if(b.dataset.del&&confirm('Excluir esta entrada do diário?'))guardar({...conteudo,diario:(conteudo.diario||[]).filter(x=>x.id!==b.dataset.del)});},{signal:ac.signal});
 alvo.addEventListener('change',e=>{if(!ocupado&&e.target.hasAttribute('data-arquivo')){arquivoId=e.target.value;redefinir=false;diz('');pinta();}},{signal:ac.signal});
 alvo.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.hasAttribute('data-senha'))return abrir(f);if(!conteudo||ocupado)return;const z=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()]));if(f.hasAttribute('data-busca')){periodo=z.periodo;busca=z.q;return pinta();}if(f.hasAttribute('data-diario')){if(!z.texto)return;const hora=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return guardar({...conteudo,diario:[{id:estado.novoId('d'),dia:hoje(),hora,t:z.texto},...(conteudo.diario||[])]});}if(!f.hasAttribute('data-campos'))return;const {nome:n,...resto}=z;guardar({...conteudo,...resto},n);},{signal:ac.signal});
 const s=tema.aoTrocar(()=>{if(!ocupado)pinta();});pinta();return{desmontar(){fechado=true;trancar();ac.abort();s();}};
}};
