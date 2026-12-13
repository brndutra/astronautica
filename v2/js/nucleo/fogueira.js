/* Fogueira: as regras do ritual da noite, sem DOM (testadas em tests/fogueira.test.mjs).
   Dados:
     dia.<AAAA-MM-DD>.fogueira   { missao:'sim'|'parte'|'ainda', gastos:true, linha:'<id da captura>', fim:'21:40', xp:true }
                                 {visto:true} quando fechada sem começar
     dia.<amanhã>.prioridades[0] a primeira flecha de amanhã ({t, ok}); as outras posições ficam como estão
     dia.<amanhã>.roupa          a roupa de amanhã (texto curto)
     capturas                    a linha do dia, como registro da Proa: {id, dia, t, tipo:'registro'}
     cadastro.fogueira           {acordar:'05:30'} para os horários de deitar */
import { desloca } from './programacao.js';

export const TITULO = { acampamento: 'Fogueira', valhala: 'Fogueira', egito: 'Braseiro' };
/* a Fogueira, o Braseiro: artigo e terminação de cada nome */
export const GENERO = { acampamento: ['a', 'a'], valhala: ['a', 'a'], egito: ['o', 'o'] };
export const XP_FOGUEIRA = 10;
export const ACORDAR = '05:30';
export const CICLO = 90;
export const ADORMECER = 15;
export const MISSAO = [['sim', 'sim'], ['parte', 'em parte'], ['ainda', 'ainda não']];

const min = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const duracao = m => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');

/* abre sozinha à noite (20h–23h59) enquanto o dia não tem registro da Fogueira */
export function pendente(dia, agora = new Date()) {
  return agora.getHours() >= 20 && !(dia && dia.fogueira);
}

export const amanha = d => desloca(d, 1);

/* a primeira flecha de amanhã vai na posição 0; as outras posições ficam como estão.
   Devolve uma lista nova com pelo menos três posições; a marca de feito só fica se o texto não mudou. */
export function primeiraFlecha(lista, t) {
  const L = Array.from(Array.isArray(lista) ? lista : [], p => (p && typeof p === 'object' ? { ...p } : { t: '', ok: false }));
  while (L.length < 3) L.push({ t: '', ok: false });
  const txt = String(t || '').trim(), a = L[0];
  L[0] = { ...a, t: txt, ok: !!(txt && a.t === txt && a.ok) };
  return L;
}

/* horários de deitar para acordar em "acordar": n ciclos de 90 min + 15 min para adormecer.
   Em ordem do mais cedo ao mais tarde; "proximo" marca o primeiro que ainda cabe a partir de "agora". */
export function horariosDeDeitar(acordar = ACORDAR, agora = '21:00', ciclos = [6, 5, 4, 3]) {
  const w = min(acordar) ?? min(ACORDAR), a = min(agora) ?? 0;
  const ate = ((w - a) % 1440 + 1440) % 1440 || 1440;   /* minutos de agora até acordar */
  const L = [...ciclos].sort((x, y) => y - x).map(n => {
    const sono = n * CICLO, antes = sono + ADORMECER;
    return { ciclos: n, sono: duracao(sono), dorme: hm(w - sono), deita: hm(w - antes), cabe: antes <= ate, proximo: false };
  });
  const p = L.find(x => x.cabe);
  if (p) p.proximo = true;
  return L;
}

/* os dois horários de pegar no sono que a frase de abertura cita (6 e 5 ciclos) */
export function frase(acordar = ACORDAR) {
  const w = min(acordar) ?? min(ACORDAR);
  return { acordar: hm(w), cinco: hm(w - 5 * CICLO), seis: hm(w - 6 * CICLO) };
}

export const acordarValido = t => min(t) !== null;

/* a linha do dia entra em "capturas" como registro da Proa; se já existe (mesmo id), só troca o texto.
   Texto vazio tira a linha. Devolve a lista nova. */
export function linhaDoDia(capturas, { id, dia, t }) {
  const L = Array.isArray(capturas) ? capturas.slice() : [], txt = String(t || '').trim(), k = L.findIndex(x => x && x.id === id);
  if (!txt) return k < 0 ? L : L.filter((_, i) => i !== k);
  if (k >= 0) { L[k] = { ...L[k], t: txt }; return L; }
  return [{ id, dia, t: txt, tipo: 'registro' }, ...L];
}

/* valor digitado no campo de gasto: "12,50", "R$ 8" → número; inválido → 0 */
export function valor(txt) {
  const n = Number(String(txt || '').replace(/r\$\s*/i, '').trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
}
