/* Operações puras do relógio: tempo efetivo, sem contar pausas nem ausência após o prazo. */
export const DURACOES=[5,10,15,25,45,90];
export function restante(a,agora){return Math.max(0,a.pausa?Number(a.restante)||0:a.fim-agora);}
export function pausar(a,agora){return {...a,pausa:true,restante:restante(a,agora)};}
export function retomar(a,agora){return {...a,pausa:false,fim:agora+restante(a,agora)};}
export function registro(a,agora){const total=Math.max(0,Number(a.min)*60000),ms=Math.max(0,total-restante(a,agora));return {id:a.id,titulo:a.titulo,...(a.vinculo?{vinculo:a.vinculo}:{}),min:Math.round(ms/60000*10)/10,inicio:a.inicio,fim:a.pausa?agora:Math.min(agora,a.fim),ms};}
export function fechar(d,agora){const a=d.foco?.ativo;if(!a)return false;const r=registro(a,agora);d.dia??={};d.dia[a.dia]??={};const L=d.dia[a.dia].focos??=[];if(!L.some(x=>x.id===a.id)&&r.ms>0)L.push(r);d.foco.ativo=null;return true;}

/* Vínculo por ID da tarefa ou posição + texto da prioridade, sem concluir itens substituídos. */
export function alvosDoDia(dia={}){return [...(dia.prioridades||[]).flatMap((p,i)=>p?.t&&!p.ok?[{chave:'p:'+i,titulo:p.t,vinculo:{tipo:'prioridade',i,t:p.t}}]:[]),...(dia.tarefas||[]).filter(t=>t?.id&&t.t&&!t.ok).map(t=>({chave:'t:'+t.id,titulo:t.t,vinculo:{tipo:'tarefa',id:t.id}})),...(dia.agenda||[]).filter(a=>a?.id&&a.t&&!a.ok).map(a=>({chave:'a:'+a.id,titulo:a.t,vinculo:{tipo:'agenda',id:a.id}}))];}
export function itemVinculado(d,v){if(!d||!v)return null;if(v.tipo==='prioridade'){const p=d.prioridades?.[v.i];return p?.t===v.t?p:null;}if(v.tipo==='tarefa')return d.tarefas?.find(t=>t.id===v.id)||null;if(v.tipo==='agenda')return d.agenda?.find(t=>t.id===v.id)||null;return null;}
export function concluirVinculo(d,dia,id){const D=d.dia?.[dia],r=D?.focos?.find(x=>x.id===id);if(!r||r.vinculoConcluido)return false;const item=itemVinculado(D,r.vinculo);if(!item||item.ok)return false;item.ok=true;r.vinculoConcluido=true;return true;}
