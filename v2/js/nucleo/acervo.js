/* Acesso somente leitura ao acervo original. Nunca grava nas chaves legadas. */
export const CHAVE_ORIGINAL='arquivo-sigma-vertice-v2';
const arr=v=>Array.isArray(v)?v:[];
export function lerOriginal(storage){try{const raw=storage.getItem(CHAVE_ORIGINAL);if(!raw)return null;const d=JSON.parse(raw);return d&&typeof d==='object'&&!Array.isArray(d)?d:null;}catch{return null;}}
export function livrosOriginais(d){return arr(d?.cad?.L).filter(c=>c&&typeof c.id==='string'&&c.id&&typeof c.n==='string').map(c=>({id:c.id,n:c.n||'Sem título',abas:arr(c.abas).filter(a=>a&&typeof a==='object').map(a=>({n:String(a.n||'Geral'),sec:arr(a.sec).filter(s=>s&&typeof s==='object').map(s=>({t:String(s.t||''),k:String(s.k||'nota'),v:s.v,h:s.h}))}))}));}
export function buscaTexto(s,q){const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return norm(s).includes(norm(q).trim());}
export function filtrarLivros(L,q){return L.filter(c=>buscaTexto([c.n,...c.abas.flatMap(a=>[a.n,...a.sec.map(s=>[s.t,JSON.stringify(s.v??'')].join(' '))])].join(' '),q));}
export function historico(dias,mes){return Object.entries(dias||{}).filter(([k,v])=>k.startsWith(mes+'-')&&v&&typeof v==='object').sort(([a],[b])=>b.localeCompare(a));}
export function gastosMes(dias,mes,q=''){return historico(dias,mes).flatMap(([dia,d])=>arr(d.gastos).map((g,i)=>({...g,dia,i}))).filter(g=>buscaTexto(g.desc,q));}
export function somaGastos(L){return L.reduce((s,g)=>s+Math.round((Number(g.valor)||0)*100),0)/100;}
export function deslocarMes(m,n){const [a,b]=m.split('-').map(Number),d=new Date(a,b-1+n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');}
