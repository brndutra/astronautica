import * as estado from './estado.js';
import * as tema from './tema.js';
import {carregarCss} from './dom.js';
const montados=new Map(), pendentes=new Map(),raiz=new URL('../modulos/',import.meta.url);
export async function montar(id,alvo){if(!alvo)return;desmontar(id);const token=Symbol(id);pendentes.set(id,token);const mod=(await import(new URL(id+'/'+id+'.js',raiz))).default;if(mod.css)await carregarCss(new URL(id+'/'+mod.css,raiz).href);if(pendentes.get(id)!==token||!alvo.isConnected)return;pendentes.delete(id);alvo.classList.add('m-'+id);const instancia=mod.montar(alvo,{estado,tema,abrir:abrirSobreposto})||{};montados.set(id,{mod,alvo,instancia});return instancia;}
export function desmontar(id){pendentes.delete(id);const m=montados.get(id);if(!m)return;try{(m.instancia.desmontar||m.mod.desmontar||(()=>{}))();}catch(e){console.error(e);}m.alvo.replaceChildren();m.alvo.classList.remove('m-'+id);montados.delete(id);}
let retorno=null;
export async function abrirSobreposto(id){const lugar=document.getElementById('sobreposto'),aberto=lugar.dataset.modulo;if(aberto===id){fecharSobreposto();return;}if(!aberto)retorno=document.activeElement;else desmontar(aberto);lugar.dataset.modulo=id;lugar.hidden=false;try{await montar(id,lugar);if(lugar.dataset.modulo===id)lugar.querySelector('.janela button')?.focus();}catch(e){if(lugar.dataset.modulo===id)fecharSobreposto();console.error(e);}}
export function fecharSobreposto(){const lugar=document.getElementById('sobreposto');if(lugar.dataset.modulo)desmontar(lugar.dataset.modulo);delete lugar.dataset.modulo;lugar.hidden=true;if(retorno?.isConnected)retorno.focus();retorno=null;}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('sobreposto').hidden)fecharSobreposto();});
