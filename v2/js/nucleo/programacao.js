import {chaveDia} from './datas.js';
export function desloca(d,n){const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return chaveDia(x);}
export function semana(d){const x=new Date(d+'T12:00:00'),inicio=desloca(d,-((x.getDay()+6)%7));return Array.from({length:7},(_,i)=>desloca(inicio,i));}
export function prioridades(textos,anteriores=[]){return Array.from({length:3},(_,i)=>{const t=String(textos[i]??'').trim(),a=anteriores[i];return {t,ok:!!(t&&a?.t===t&&a.ok)};});}
export function alternar(lista,id,marcado){return marcado?[...new Set([...lista,id])]:lista.filter(x=>x!==id);}
