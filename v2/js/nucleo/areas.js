/* Áreas da vida, cronometradas. Regras puras sobre o objeto "areas" do estado:
     areas.ativa = {a, i}          a área ligada e quando ligou (ms); ausente quando nenhuma está ligada
     areas.seg   = [{a, i, f}]     trechos já fechados (ms)
   Uma área ligada por vez. Ligar outra fecha a atual; tocar na ligada desliga.
   Trechos com menos de 30 s não são guardados; trechos com mais de 70 dias saem a cada gravação.
   As funções não mexem no objeto recebido: devolvem um novo. */
import {semana as diasDaSemana, desloca} from './programacao.js';

export const AREAS = [
  {id: 'gab', nome: 'Gabinete', curto: 'Gabinete', cor: '#426b94'},
  {id: 'tat', nome: 'Tática', curto: 'Tática', cor: '#a64f3c'},
  {id: 'ofi', nome: 'Oficina', curto: 'Oficina', cor: '#806d91'},
  {id: 'fam', nome: 'Família', curto: 'Família', cor: '#4f7a35'},
  {id: 'cor', nome: 'Corpo e descanso', curto: 'Corpo', cor: '#b5762a'},
];
export const MINIMO = 30e3;
export const VALIDADE = 70 * 864e5;

const num = x => typeof x === 'number' && Number.isFinite(x);
export const area = id => AREAS.find(x => x.id === id) || null;

/* objeto sempre bem formado, sem trechos estragados */
export function normalizar(A) {
  const o = A && typeof A === 'object' && !Array.isArray(A) ? A : {};
  const seg = (Array.isArray(o.seg) ? o.seg : []).filter(s => s && typeof s.a === 'string' && num(s.i) && num(s.f) && s.f > s.i).map(s => ({a: s.a, i: s.i, f: s.f}));
  const at = o.ativa;
  return at && typeof at.a === 'string' && num(at.i) ? {ativa: {a: at.a, i: at.i}, seg} : {seg};
}

export function limpar(seg, agora) { const lim = agora - VALIDADE; return seg.filter(s => s.f > lim); }

/* fecha a área ligada (se houver) */
export function desligar(A, agora) {
  const n = normalizar(A), at = n.ativa, seg = n.seg.slice();
  if (at && agora - at.i >= MINIMO) seg.push({a: at.a, i: at.i, f: agora});
  return {seg: limpar(seg, agora)};
}

/* liga "a"; se outra estiver ligada, troca; se "a" já estiver ligada, fica como está */
export function ligar(A, a, agora) {
  const n = normalizar(A);
  if (!area(a)) return n;
  if (n.ativa?.a === a) return {...n, seg: limpar(n.seg, agora)};
  return {ativa: {a, i: agora}, seg: desligar(n, agora).seg};
}

/* o toque no botão: liga, troca ou desliga */
export function tocar(A, a, agora) { return normalizar(A).ativa?.a === a ? desligar(A, agora) : ligar(A, a, agora); }

/* Cheguei, dentro de uma transação sobre o estado inteiro: marca a chegada do dia (uma vez) e liga o Gabinete */
export function cheguei(d, dia, hhmm, agora) {
  d.dia ??= {}; d.dia[dia] ??= {};
  if (!d.dia[dia].chegada) d.dia[dia].chegada = hhmm;
  d.areas = ligar(d.areas, 'gab', agora);
}

/* ms por área em [ini, fim), com a ligada contando até agora */
export function somar(A, ini, fim, agora) {
  const n = normalizar(A), L = n.ativa ? [...n.seg, {...n.ativa, f: agora}] : n.seg, T = {};
  for (const s of L) { const i = Math.max(s.i, ini), f = Math.min(s.f, fim); if (f > i) T[s.a] = (T[s.a] || 0) + f - i; }
  return T;
}
export const total = T => Object.values(T).reduce((s, v) => s + v, 0);

/* meia-noite local do dia "AAAA-MM-DD" */
export function inicioDoDia(d) { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).getTime(); }

/* a semana (segunda a domingo) do dia d: por dia e por área */
export function semana(A, d, agora) {
  const dias = diasDaSemana(d).map(dia => { const ini = inicioDoDia(dia), fim = inicioDoDia(desloca(dia, 1)), T = somar(A, ini, fim, agora); return {dia, ini, fim, T, total: total(T)}; });
  const T = {}; for (const x of dias) for (const [k, v] of Object.entries(x.T)) T[k] = (T[k] || 0) + v;
  return {dias, T, total: total(T)};
}

/* formatos: "2h05", "45min", "0min"; relógio "1:02:09" */
export function hm(ms) { const m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60); return h ? h + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '') : m + 'min'; }
export function relogio(ms) { const s = Math.max(0, Math.floor(ms / 1e3)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s % 60).padStart(2, '0'); }
