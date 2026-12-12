/* Estado local v2. Uma transação persiste antes de publicar a mudança.
   A chave legada permanece intocada. Não é um banco com bloqueio entre abas. */
const CHAVE='astro2';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const copia=x=>x===undefined?undefined:structuredClone(x);
const proibidos=new Set(['__proto__','constructor','prototype']);
function partes(c){const p=String(c).split('.').filter(Boolean);if(!p.length||p.some(x=>proibidos.has(x)))throw new Error('Caminho inválido');return p;}
let erro=null;
function carregar(){const r=localStorage.getItem(CHAVE);if(r===null)return {};const d=JSON.parse(r);if(!obj(d))throw new Error('Estado inválido');return d;}
let dados={};try{dados=carregar();}catch(e){erro=e;}
const ouvintes=new Set();
export function ler(c,p){let n=dados;for(const k of partes(c)){if(n==null||typeof n!=='object'||!Object.hasOwn(n,k))return copia(p);n=n[k];}return copia(n===undefined?p:n);}
export function ouvir(prefixo,fn){const o={prefixo:String(prefixo||''),fn};ouvintes.add(o);return()=>ouvintes.delete(o);}
function avisar(c){const C=Array.isArray(c)?c:[c];for(const o of [...ouvintes]){const hit=C.find(k=>!k||!o.prefixo||k===o.prefixo||k.startsWith(o.prefixo+'.')||o.prefixo.startsWith(k+'.'));if(hit!==undefined)try{o.fn(hit);}catch(e){console.error(e);}}}
function sinal(e){erro=e;window.dispatchEvent(new CustomEvent('astro2:armazenamento',{detail:{ok:!e,mensagem:e?String(e.message||e):''}}));}
/* gancho de "mudou": avisa quem precisa saber que os dados deste aparelho mudaram (a nuvem), com a origem da mudança */
const gravacoes=new Set();
export function aoMudar(fn){gravacoes.add(fn);return()=>gravacoes.delete(fn);}
function mudou(origem){for(const f of [...gravacoes])try{f(origem);}catch(e){console.error(e);}}
export function transacao(fn,caminho=''){try{const atual=carregar();const novo=copia(atual);if(fn(novo)===false)return false;localStorage.setItem(CHAVE,JSON.stringify(novo));dados=novo;sinal(null);}catch(e){sinal(e);return false;}mudou('transacao');avisar(caminho);return true;}
function leNo(n,ps,p){for(const k of ps){if(n==null||!Object.hasOwn(n,k))return copia(p);n=n[k];}return copia(n===undefined?p:n);}
function escreve(n,ps,v){for(const k of ps.slice(0,-1)){if(!obj(n[k]))n[k]={};n=n[k];}const k=ps.at(-1);if(v===undefined)delete n[k];else n[k]=copia(v);}
export function gravar(c,v){const ps=partes(c);return transacao(d=>{escreve(d,ps,v);},c);}
export function mudar(c,fn,p){const ps=partes(c);return transacao(d=>{const a=leNo(d,ps,p),n=fn(a);escreve(d,ps,n===undefined?a:n);},c);}
export function snapshot(){return copia(dados);}
export function status(){return {ok:!erro,mensagem:erro?String(erro.message||erro):''};}
export function restaurar(d,origem='restauracao'){if(!obj(d))return false;try{const validar=x=>{if(x&&typeof x==='object')for(const k of Object.keys(x)){if(proibidos.has(k))throw new Error('Backup inválido');validar(x[k]);}};validar(d);const novo=copia(d);localStorage.setItem(CHAVE,JSON.stringify(novo));dados=novo;sinal(null);}catch(e){sinal(e);return false;}mudou(origem);avisar('');return true;}
window.addEventListener('storage',e=>{if(e.key!==CHAVE&&e.key!==null)return;try{dados=carregar();sinal(null);avisar('');}catch(e){sinal(e);}});
export function novoId(p='x'){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,9);}
