import {esc} from '../../nucleo/dom.js';
import {hoje} from '../../nucleo/datas.js';
import {DURACOES,restante,pausar,retomar,fechar} from '../../nucleo/foco.js';
export default {id:'foco',css:'foco.css',montar(alvo,{estado}){
 const ac=new AbortController(),key='foco.ativo';let dur=25,dia=hoje(),falhou=false;
 const ativo=()=>estado.ler(key,null);
 function concluir(){if(!estado.transacao(d=>fechar(d,Date.now()),['foco','dia.'+(ativo()?.dia||hoje())+'.focos'])){falhou=true;pinta();}}
 function relogio(){const a=ativo(),s=Math.ceil((a?restante(a,Date.now()):dur*60000)/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
 function pinta(){const a=ativo(),P=estado.ler('dia.'+hoje()+'.prioridades',[]).filter(x=>x.t&&!x.ok),T=estado.ler('dia.'+hoje()+'.tarefas',[]).filter(x=>!x.ok);
 const alvos=[...P.map(x=>x.t),...T.map(x=>x.t)],R=estado.ler('dia.'+hoje()+'.focos',[]);
 alvo.innerHTML='<div class="fo-relogio">'+relogio()+'</div><p class="k fo-alvo">'+esc(a?a.titulo:'Uma flecha de cada vez')+'</p>'+
 (a?'<div class="ac-form"><button class="ac-btn" data-acao="'+(a.pausa?'retomar':'pausar')+'">'+(a.pausa?'Retomar':'Pausar')+'</button><button class="ac-btn" data-acao="fechar">Encerrar</button><button class="ac-btn" data-acao="cancelar">Cancelar</button></div>':
 '<form class="ac-form fo-inicio"><select name="alvo" aria-label="Alvo do foco">'+alvos.map(t=>'<option>'+esc(t)+'</option>').join('')+'<option>Foco livre</option></select><div class="fo-dur">'+DURACOES.map(n=>'<button type="button" class="ac-btn" data-min="'+n+'" aria-pressed="'+(dur===n)+'">'+n+'</button>').join('')+'</div><button class="ac-btn ativo">Iniciar foco</button></form>')+
 '<p class="ac-vazio">'+R.length+' blocos · '+Math.round(R.reduce((s,x)=>s+(Number(x.min)||0),0))+' min hoje</p>'+(falhou?'<p role="alert">Não foi possível guardar o bloco. Tente encerrar novamente.</p>':'');}
 alvo.addEventListener('submit',e=>{e.preventDefault();if(ativo())return;const t=new FormData(e.target).get('alvo'),inicio=Date.now();falhou=false;estado.transacao(d=>{d.foco??={};if(d.foco.ativo)return false;d.foco.ativo={id:estado.novoId('f'),dia:hoje(),titulo:String(t),min:dur,inicio,fim:inicio+dur*60000,pausa:false};},key);},{signal:ac.signal});
 alvo.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.min){dur=Number(b.dataset.min);alvo.querySelectorAll('[data-min]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.min===dur)));alvo.querySelector('.fo-relogio').textContent=relogio();return;}const acao=b.dataset.acao;if(acao==='fechar'){falhou=false;concluir();}else if(acao==='cancelar'&&confirm('Descartar este bloco de foco?'))estado.gravar(key,null);else if(acao==='pausar'||acao==='retomar')estado.mudar(key,a=>a?(acao==='pausar'?pausar(a,Date.now()):retomar(a,Date.now())):null,null);},{signal:ac.signal});
 const s1=estado.ouvir('foco',()=>{falhou=false;pinta();}),s2=estado.ouvir('dia',()=>{if(!alvo.contains(document.activeElement)||!ativo())pinta();});
 const t=setInterval(()=>{if(dia!==hoje()){dia=hoje();pinta();}const a=ativo();if(!a)return;if(!a.pausa&&!restante(a,Date.now())&&!falhou){concluir();return;}const r=alvo.querySelector('.fo-relogio');if(r)r.textContent=relogio();},1000);
 pinta();return{desmontar(){ac.abort();s1();s2();clearInterval(t);}};}};
