/* Operações puras do relógio: tempo efetivo, sem contar pausas nem ausência após o prazo. */
export const DURACOES=[5,10,15,25,45,90];
export function restante(a,agora){return Math.max(0,a.pausa?Number(a.restante)||0:a.fim-agora);}
export function pausar(a,agora){return {...a,pausa:true,restante:restante(a,agora)};}
export function retomar(a,agora){return {...a,pausa:false,fim:agora+restante(a,agora)};}
export function registro(a,agora){const total=Math.max(0,Number(a.min)*60000),ms=Math.max(0,total-restante(a,agora));return {id:a.id,titulo:a.titulo,min:Math.round(ms/60000*10)/10,inicio:a.inicio,fim:a.pausa?agora:Math.min(agora,a.fim),ms};}
export function fechar(d,agora){const a=d.foco?.ativo;if(!a)return false;const r=registro(a,agora);d.dia??={};d.dia[a.dia]??={};const L=d.dia[a.dia].focos??=[];if(!L.some(x=>x.id===a.id)&&r.ms>0)L.push(r);d.foco.ativo=null;return true;}
