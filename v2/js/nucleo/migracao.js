/* Migração da versão original para a v2.
   Só leitura na original: lerOriginal usa apenas getItem; nada aqui grava, apaga ou altera as chaves dela.
   Duas chaves da original entram:
     arquivo-sigma-vertice-v2  o registro (objeto S: humor, água, sono, hábitos, Proa, Clepsidra, áreas…)
     sfp_bruno_v4              o Cofre da Argo (gastos do dia e medicação, que o casco da original lê dali)
   converter(S, argo) monta uma proposta no formato da v2, com ids estáveis derivados da origem;
   mesclar(alvo, proposta) junta a proposta ao estado da v2 sem sobrescrever (o que a v2 já tem fica)
   e devolve a contagem do que entrou e do que já estava. Rodar duas vezes não duplica nada. */
import {chaveDia} from './datas.js';

export const CHAVES = { registro: 'arquivo-sigma-vertice-v2', argo: 'sfp_bruno_v4' };

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const HM = /^\d{1,2}:\d{2}$/;
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const lista = x => (Array.isArray(x) ? x : []);
const dois = n => String(n).padStart(2, '0');
const num = v => { const n = Number(typeof v === 'string' ? v.replace(',', '.') : v); return Number.isFinite(n) ? n : NaN; };
const ehDia = d => typeof d === 'string' && DIA.test(d);
const hm = v => { if (!HM.test(String(v || ''))) return ''; const [h, m] = String(v).split(':'); return dois(h) + ':' + m; };
const minHM = m => { m = Math.max(0, Math.min(1439, Math.round(m))); return dois(Math.floor(m / 60)) + ':' + dois(m % 60); };

/* id curto e estável a partir do conteúdo (FNV-1a de 32 bits) */
export function resumoHash(s) {
  let h = 0x811c9dc5;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
/* ids iguais na origem (mesmo dia e texto) ganham #2, #3… para não se fundirem */
function contador() { const vistos = new Map(); return chave => { const n = (vistos.get(chave) || 0) + 1; vistos.set(chave, n); return n > 1 ? chave + '~' + n : chave; }; }

/* dia a partir de ids com carimbo de tempo: 'v1732000000000' (decimal) ou 's'+Date.now().toString(36) */
function diaDeTs(ts) { const d = new Date(ts); return Number.isFinite(d.getTime()) && ts > 1.5e12 && ts < 4e12 ? chaveDia(d) : ''; }
export function diaDoId(id) {
  const s = String(id || '');
  let m = /^[a-z](\d{13})/i.exec(s);
  if (m) return diaDeTs(+m[1]);
  m = /^[a-z]([0-9a-z]{8})/i.exec(s);
  return m ? diaDeTs(parseInt(m[1], 36)) : '';
}

/* o diário da original guarda o texto com entidades HTML (esc); a v2 guarda texto puro */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…' };
export function textoPuro(s) {
  return String(s ?? '').replace(/<[^>]*>/g, '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (t, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1); return Number.isFinite(n) ? String.fromCodePoint(n) : t; }
    return ENT[e.toLowerCase()] ?? t;
  }).trim();
}

/* Leitura das chaves da original: só getItem. Um valor ausente ou ilegível vira null, com aviso. */
export function lerOriginal(armazenamento) {
  const avisos = [];
  const ler = (k, rotulo) => {
    let r = null;
    try { r = armazenamento.getItem(k); } catch { avisos.push(rotulo + ': o navegador não deixou ler.'); return null; }
    if (r == null) return null;
    try { const v = JSON.parse(r); if (obj(v)) return v; } catch { /* abaixo */ }
    avisos.push(rotulo + ': conteúdo ilegível, ficou de fora.');
    return null;
  };
  return { S: ler(CHAVES.registro, 'Registro da original'), argo: ler(CHAVES.argo, 'Cofre da Argo'), avisos };
}

/* semanas do mês como a original conta os hábitos semanais (cortes no domingo) → segunda-feira de cada uma */
function segundasDoMes(mes) {
  const [y, m] = mes.split('-').map(Number), fim = new Date(y, m, 0).getDate(), r = [];
  let ini = 1;
  for (let d = 1; d <= fim; d++) {
    if (new Date(y, m - 1, d).getDay() === 0 || d === fim) {
      const x = new Date(y, m - 1, ini, 12); x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
      r.push(chaveDia(x)); ini = d + 1;
    }
  }
  return r;
}

export const TIPOS = [
  ['humor', 'Humor'], ['agua', 'Água'], ['sono', 'Sono'], ['movimento', 'Movimento'], ['refeicoes', 'Refeições'],
  ['gastos', 'Gastos'], ['medicacao', 'Doses de remédio'], ['leitura', 'Leitura (minutos do dia)'], ['palavras', 'Palavras novas'],
  ['habitos', 'Hábitos marcados'], ['prioridades', 'Dias com prioridades'], ['tarefas', 'Tarefas'], ['agenda', 'Blocos da agenda'],
  ['focos', 'Blocos de foco'], ['chegada', 'Chegada ao gabinete'], ['missao', 'Missão do dia'],
  ['registros', 'Registros da Proa'], ['soltos', 'Soltos da Proa'],
  ['cad.habitos', 'Hábitos cadastrados'], ['cad.habitosSemanais', 'Hábitos semanais cadastrados'], ['semana', 'Hábitos semanais marcados'],
  ['cad.medicamentos', 'Remédios cadastrados'],
];

/* ---------- conversão: original → proposta no formato da v2 ---------- */
export function converter(S, argo, { hoje = chaveDia() } = {}) {
  S = obj(S) ? S : {}; argo = obj(argo) ? argo : {};
  const H = obj(argo.habit) ? argo.habit : {};
  const dias = {}, capturas = [], so = [];
  const D = d => (dias[d] ??= {});
  const add = (d, k, v) => { if (ehDia(d)) (D(d)[k] ??= []).push(v); };
  const unico = contador();

  /* números do dia: o registro da original manda; o Cofre da Argo só completa dias que faltam */
  const porDia = (fonte, k, ok, conv = x => x) => { if (obj(fonte)) for (const [d, v] of Object.entries(fonte)) if (ehDia(d) && dias[d]?.[k] === undefined) { const x = conv(v); if (ok(x)) D(d)[k] = x; } };
  porDia(S.estado, 'humor', x => Number.isInteger(x) && x >= 1 && x <= 5, num);
  porDia(S.agua, 'agua', x => x > 0, x => Math.round(num(x)));
  porDia(H.hydration, 'agua', x => x > 0, x => Math.round(num(x)));
  porDia(S.sono, 'sono', x => x > 0 && x <= 24, num);
  porDia(H.sleep, 'sono', x => x > 0 && x <= 24, num);
  porDia(S.ativ, 'movimento', x => x > 0, x => Math.round(num(x)));
  porDia(S.refs, 'refeicoes', x => x && (x.manha || x.tarde || x.noite), q => (obj(q) ? { manha: !!q.m, tarde: !!q.t, noite: !!q.n } : null));

  /* leitura: minutos dos registros de leitura, somados por dia */
  const lerMin = {};
  for (const r of lista(S.lerReg)) if (ehDia(r?.d) && num(r.min) > 0) lerMin[r.d] = (lerMin[r.d] || 0) + num(r.min);
  for (const [d, m] of Object.entries(lerMin)) D(d).leitura = Math.round(m);

  /* palavras: banco de vocabulário; o dia vem de dt ou do carimbo do id */
  let palSemDia = 0;
  for (const v of lista(S.voc)) {
    if (!v || !String(v.t || '').trim()) continue;
    const d = ehDia(v.dt) ? v.dt : diaDoId(v.id);
    if (!d) { palSemDia++; continue; }
    add(d, 'palavras', { id: 'o-' + (v.id || unico('voc-' + resumoHash(v.t + '|' + v.d))), palavra: String(v.t).trim(), sentido: String(v.d || '').trim() });
  }

  /* hábitos diários: cadastro e marcas (hist = dias feitos) */
  const habitos = [];
  for (const h of lista(S.hab)) {
    if (!h?.id || !String(h.nome || '').trim()) continue;
    habitos.push({ id: String(h.id), nome: String(h.nome).trim() });
    for (const d of new Set(lista(h.hist))) add(d, 'habitos', String(h.id));
  }

  /* hábitos semanais: S.ws.sem e as marcas por mês e semana do mês */
  const habitosSemanais = [], semanas = {};
  const W = obj(S.ws) ? S.ws : {};
  for (const h of lista(W.sem)) if (h?.id && String(h.n || h.nome || '').trim()) habitosSemanais.push({ id: String(h.id), nome: String(h.n || h.nome).trim() });
  if (obj(W.mk)) for (const [mes, linhas] of Object.entries(W.mk)) {
    if (!/^\d{4}-\d{2}$/.test(mes) || !obj(linhas)) continue;
    const seg = segundasDoMes(mes);
    for (const [hid, marcas] of Object.entries(linhas)) if (obj(marcas) || Array.isArray(marcas))
      for (const [i, on] of Object.entries(marcas)) if (on && seg[+i]) { const L = (semanas[seg[+i]] ??= []); if (!L.includes(hid)) L.push(hid); }
  }

  /* medicação: cadastro e doses do Cofre da Argo (tokens id@hora, iguais aos da v2) */
  const medicamentos = [];
  for (const m of lista(H.medications)) {
    if (!m?.id || !String(m.name || '').trim()) continue;
    medicamentos.push({ id: String(m.id), nome: String(m.name).trim(), horas: lista(m.times).map(hm).filter(Boolean) });
  }
  if (obj(H.medsLog)) for (const [d, L] of Object.entries(H.medsLog)) for (const t of new Set(lista(L))) if (t) add(d, 'medicacao', String(t));

  /* gastos: os lançamentos diários do Cofre da Argo (o mesmo que o casco da original soma) */
  for (const e of lista(argo.entries)) {
    if (!e || !(e.source === 'weekhub-header' || e.dailyHeader || e.diaGasto)) continue;
    const d = e.diaGasto || e.dReal || e.dPrev, valor = num(e.efet != null ? e.efet : e.valor != null ? e.valor : e.prev);
    if (!ehDia(d) || !(valor > 0)) continue;
    add(d, 'gastos', { id: 'o-' + (e.id || unico('g-' + resumoHash(d + '|' + valor + '|' + e.descricao))), desc: String(e.descricao || e.desc || e.sub || '').trim(), valor: Math.round(valor * 100) / 100 });
  }

  /* chegada, missão e prioridades (Clepsidra: S.area.d[dia]; prioridades antigas em S.plan[dia].top) */
  const A = obj(S.area) && obj(S.area.d) ? S.area.d : {};
  for (const [d, x] of Object.entries(A)) {
    if (!ehDia(d) || !obj(x)) continue;
    if (hm(x.ch)) D(d).chegada = hm(x.ch);
    if (String(x.m || '').trim()) D(d).missao = String(x.m).trim();
  }
  const P = obj(S.plan) ? S.plan : {};
  for (const d of new Set([...Object.keys(A), ...Object.keys(P)])) {
    if (!ehDia(d)) continue;
    const a = obj(A[d]) ? A[d] : {}, top = lista(a.top);
    let p = lista(a.prioridades).slice(0, 3).map((x, i) => ({ t: String(x?.t || '').trim(), ok: !!top[i]?.ok }));
    if (!p.some(x => x.t)) p = lista(P[d]?.top).slice(0, 3).map(x => ({ t: String(x?.t || '').trim(), ok: !!x?.ok }));
    if (!p.some(x => x.t)) continue;
    while (p.length < 3) p.push({ t: '', ok: false });
    D(d).prioridades = p.map(x => ({ t: x.t, ok: !!(x.t && x.ok) }));
  }

  /* agenda: blocos com início e fim (S.blk); dias só com a grade antiga de faixas (S.tb) viram blocos da faixa */
  const B = obj(S.blk) ? S.blk : {};
  for (const [d, L] of Object.entries(B)) for (const b of lista(L)) {
    const i = num(b?.i), f = num(b?.f);
    if (!ehDia(d) || !(f > i) || !String(b.t || '').trim()) continue;
    add(d, 'agenda', { id: 'o-' + (b.id || unico('b-' + resumoHash(d + '|' + i + '|' + f + '|' + b.t))), t: String(b.t).trim(), i: minHM(i), f: minHM(f) });
  }
  if (obj(S.tb)) for (const [k, v] of Object.entries(S.tb)) {
    const [d, faixa] = k.split('|');
    if (!ehDia(d) || !/^\d{2}$/.test(faixa || '') || !String(v || '').trim() || lista(B[d]).length) continue;
    add(d, 'agenda', { id: 'o-tb-' + d + '-' + faixa, t: String(v).trim(), i: minHM(+faixa * 60), f: minHM(+faixa * 60 + 180) });
  }

  /* tarefas: do Chalé com dia e as entregas da Casa Grande (S.vx.tasks) com data */
  const Q = obj(S.quests) ? S.quests : {};
  let chaleFeitasSemDia = 0;
  for (const q of lista(Q.chale)) {
    const t = String(q?.t || '').trim(); if (!t) continue;
    const id = 'o-' + (q.id || unico('q-' + resumoHash(t)));
    if (ehDia(q.d)) add(q.d, 'tarefas', { id, t, ok: !!q.ok });
    else if (!q.ok) capturas.push({ id, dia: diaDoId(q.id) || hoje, t, tipo: 'solto' });
    else chaleFeitasSemDia++;
  }
  const VX = obj(S.vx) ? S.vx : {};
  for (const q of lista(VX.tasks)) {
    const t = String(q?.title || '').trim();
    if (t && ehDia(q.date)) add(q.date, 'tarefas', { id: 'o-' + (q.id || unico('vx-' + resumoHash(q.date + t))), t, ok: q.status === 'done' });
  }
  for (const s of lista(VX.sessions)) {
    const min = num(s?.minutes);
    if (!ehDia(s?.day) || !(min > 0)) continue;
    add(s.day, 'focos', { id: 'o-' + (s.id || unico('f-' + resumoHash(s.day + '|' + min + '|' + s.result))), titulo: String(s.result || '').trim() || 'foco', min: Math.round(min * 10) / 10 });
  }

  /* capturas da Proa */
  for (const r of lista(S.pzReg)) {
    const t = String(r?.t || '').trim(); if (!t || !ehDia(r.d)) continue;
    capturas.push({ id: 'o-' + (r.id || unico('z-' + resumoHash(r.d + '|' + r.h + '|' + t))), dia: r.d, t, tipo: 'registro', ...(hm(r.h) ? { h: hm(r.h) } : {}) });
  }
  let logAuto = 0;
  for (const l of lista(S.log)) {
    if (!l?.man) { logAuto++; continue; }
    const t = textoPuro(l.d); if (!t || !ehDia(l.dia)) continue;
    capturas.push({ id: 'o-' + unico('log-' + resumoHash(l.dia + '|' + l.t + '|' + t)), dia: l.dia, t, tipo: 'registro', ...(hm(l.t) ? { h: hm(l.t) } : {}) });
  }
  if (obj(S.diario)) for (const [d, t] of Object.entries(S.diario)) if (ehDia(d) && typeof t === 'string' && t.trim()) capturas.push({ id: 'o-diario-' + d, dia: d, t: t.trim(), tipo: 'registro' });
  let soltosRiscados = 0, comEtiqueta = 0;
  for (const x of lista(S.soltos)) {
    const t = String(x?.t || '').trim(); if (!t) continue;
    if (x.ok) { soltosRiscados++; continue; }
    if (x.e) comEtiqueta++;
    capturas.push({ id: 'o-' + (x.id || unico('s-' + resumoHash(t))), dia: ehDia(x.cr) ? x.cr : diaDoId(x.id) || hoje, t, tipo: 'solto' });
  }
  for (const c of lista(S.cap)) {
    const t = String(c?.t || '').trim(); if (!t) continue;
    const d = ehDia(c.d) ? c.d : hoje;
    capturas.push({ id: 'o-' + unico('cap-' + resumoHash(d + '|' + t)), dia: d, t, tipo: 'solto' });
  }

  /* o que não tem lugar na v2: só contado, nunca copiado */
  const n = x => (Array.isArray(x) ? x.length : obj(x) ? Object.keys(x).length : 0);
  const fica = (rotulo, qtd, nota = '') => { if (qtd > 0) so.push({ rotulo, n: qtd, nota }); };
  const cofreAberto = obj(S.cofre) ? ['folha', 'tinta'].filter(k => S.cofre[k]).length : 0;
  fica('Diário de Bordo cifrado', n(S.dsd) + cofreAberto, 'protegido pela senha da original; não é decifrado nem copiado');
  fica('Linhas automáticas do diário da original', logAuto, 'mensagens do jogo (ciclo, carga, rotas)');
  fica('Soltos já riscados', soltosRiscados);
  fica('Etiquetas dos soltos (fazer, comprar, lembrar…)', comEtiqueta, 'o texto entra; a etiqueta não tem campo na v2');
  fica('Tarefas do Chalé concluídas e sem dia', chaleFeitasSemDia);
  fica('Tarefas diárias recorrentes', n(Q.dia));
  fica('Profecias e desafios', n(Q.prof));
  fica('Palavras sem data', palSemDia);
  fica('Detalhes das palavras (idioma, exemplo, revisão espaçada)', lista(S.voc).filter(v => v && (v.ex || v.lang || v.lvl)).length);
  fica('Livros da estante', n(S.ler), 'título, páginas e situação; só os minutos lidos entram');
  fica('Páginas e notas dos registros de leitura', lista(S.lerReg).filter(r => r && (r.pg != null || r.nota)).length);
  fica('Horas de deitar e acordar', n(S.sonoHM) + n(H.sleepLog));
  fica('Contadores da extensão', n(S.cont?.def));
  fica('Metas do mês dos hábitos semanais', n(W.mes));
  fica('Ciclo de estudos (disciplinas e blocos)', n(S.est?.disc) + n(S.est?.blocos));
  fica('Idiomas, gramática e sessões de língua', n(S.sess) + n(S.gram) + n(S.conv) + n(S.test));
  fica('Projetos', n(S.proj));
  fica('Notas e cadernos', n(S.notas) + n(S.cad?.L));
  fica('Afirmações e visões da ignição', lista(S.ign?.af).filter(a => !/^\[exemplo/.test(a)).length + lista(S.ign?.vi).filter(a => !/^\[exemplo/.test(a)).length, 'a Alvorada da v2 tem a lista própria');
  fica('Tempo por área da vida', n(S.area?.seg));
  fica('Lançamentos de finanças que não são gasto do dia', lista(argo.entries).filter(e => e && !(e.source === 'weekhub-header' || e.dailyHeader || e.diaGasto)).length, 'Tesouro: receitas, fixas, cartões e planos');
  fica('Planner do Cofre da Argo (capturas, caixa, afazeres, plano da semana)', n(H.captures) + n(H.inbox) + n(H.todos) + n(H.weekPlan));
  fica('Saúde do Cofre da Argo (medições, dieta, treinos)', n(argo.saude?.medLog) + n(argo.saude?.treinoLog) + n(H.mealLog));

  return { dias, capturas, habitos, habitosSemanais, medicamentos, semanas, soOriginal: so };
}

/* ---------- mescla: junta a proposta ao estado da v2 sem sobrescrever ---------- */
export function mesclar(alvo, proposta) {
  const c = Object.fromEntries(TIPOS.map(([k]) => [k, { novo: 0, ja: 0 }]));
  const diasNovos = new Set();
  const conta = (k, novo, d) => { c[k][novo ? 'novo' : 'ja']++; if (novo && d) diasNovos.add(d); };
  const norm = s => String(s || '').trim().toLocaleLowerCase('pt-BR');

  /* cadastros: casa por id; se não houver, por nome (a v2 pode já ter o mesmo hábito com outro id) */
  const cadastra = (caminho, itens, k) => {
    alvo.cadastro = obj(alvo.cadastro) ? alvo.cadastro : {};
    const L = (alvo.cadastro[caminho] = lista(alvo.cadastro[caminho]));
    const mapa = {};
    for (const it of itens) {
      const igual = L.find(x => x?.id === it.id) || L.find(x => norm(x?.nome) === norm(it.nome));
      if (igual) { mapa[it.id] = igual.id; conta(k, false); }
      else { L.push(structuredClone(it)); mapa[it.id] = it.id; conta(k, true); }
    }
    return mapa;
  };
  const mH = cadastra('habitos', proposta.habitos, 'cad.habitos');
  const mHS = cadastra('habitosSemanais', proposta.habitosSemanais, 'cad.habitosSemanais');
  const mM = cadastra('medicamentos', proposta.medicamentos, 'cad.medicamentos');

  alvo.dia = obj(alvo.dia) ? alvo.dia : {};
  for (const [d, P] of Object.entries(proposta.dias)) {
    const V = (alvo.dia[d] = obj(alvo.dia[d]) ? alvo.dia[d] : {});
    for (const k of ['humor', 'agua', 'sono', 'movimento', 'leitura', 'chegada', 'missao']) {
      if (P[k] === undefined) continue;
      const novo = V[k] === undefined || V[k] === null || V[k] === '';
      if (novo) V[k] = P[k];
      conta(k, novo, d);
    }
    if (P.refeicoes) {
      const R = obj(V.refeicoes) ? V.refeicoes : {}, antes = JSON.stringify(R);
      for (const q of ['manha', 'tarde', 'noite']) if (P.refeicoes[q] && R[q] === undefined) R[q] = true;
      if (Object.keys(R).length) V.refeicoes = R;
      conta('refeicoes', JSON.stringify(R) !== antes, d);
    }
    if (P.prioridades) {
      const tem = lista(V.prioridades).some(x => String(x?.t || '').trim());
      if (!tem) V.prioridades = structuredClone(P.prioridades);
      conta('prioridades', !tem, d);
    }
    for (const k of ['gastos', 'palavras', 'tarefas', 'agenda', 'focos']) {
      if (!P[k]) continue;
      const L = (V[k] = lista(V[k]));
      for (const it of P[k]) { const novo = !L.some(x => x?.id === it.id); if (novo) L.push(structuredClone(it)); conta(k, novo, d); }
    }
    if (P.habitos) {
      const L = (V.habitos = lista(V.habitos));
      for (const id of P.habitos) { const v = mH[id]; if (!v) continue; const novo = !L.includes(v); if (novo) L.push(v); conta('habitos', novo, d); }
    }
    if (P.medicacao) {
      const L = (V.medicacao = lista(V.medicacao));
      for (const tok of P.medicacao) {
        const [id, h] = tok.split('@'), v = mM[id]; if (!v) continue;
        const t = h ? v + '@' + h : v, novo = !L.includes(t);
        if (novo) L.push(t); conta('medicacao', novo, d);
      }
    }
    if (!Object.keys(V).length) delete alvo.dia[d];
  }

  if (Object.keys(proposta.semanas).length) {
    alvo.semana = obj(alvo.semana) ? alvo.semana : {};
    for (const [seg, ids] of Object.entries(proposta.semanas)) {
      const W = (alvo.semana[seg] = obj(alvo.semana[seg]) ? alvo.semana[seg] : {}), L = (W.habitos = lista(W.habitos));
      for (const id of ids) { const v = mHS[id]; if (!v) continue; const novo = !L.includes(v); if (novo) L.push(v); conta('semana', novo); }
    }
  }

  if (proposta.capturas.length) {
    const L = (alvo.capturas = lista(alvo.capturas));
    for (const x of proposta.capturas) {
      const k = x.tipo === 'registro' ? 'registros' : 'soltos';
      const novo = !L.some(y => y?.id === x.id); if (novo) L.push(structuredClone(x)); conta(k, novo, x.dia);
    }
    /* a Proa lê do mais novo para o mais antigo; a ordem dentro de cada dia fica como estava */
    L.sort((a, b) => String(b?.dia || '').localeCompare(String(a?.dia || '')));
  }

  const novos = Object.values(c).reduce((s, x) => s + x.novo, 0);
  return { tipos: c, diasNovos: diasNovos.size, diasOrigem: new Set([...Object.keys(proposta.dias), ...proposta.capturas.map(x => x.dia)]).size, novos };
}

/* prévia: conta o que entraria, sem tocar no estado da v2 */
export function previa(estadoV2, proposta) { return mesclar(structuredClone(obj(estadoV2) ? estadoV2 : {}), proposta); }
