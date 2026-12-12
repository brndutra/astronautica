import test from 'node:test'; import assert from 'node:assert/strict';
const storage = new Map(); globalThis.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
globalThis.window = new EventTarget(); globalThis.CustomEvent ??= class extends Event { constructor(t, o) { super(t); this.detail = o.detail; } };
const n = await import('../js/nucleo/nuvem.js');
const { decidir, metaDaConta, proximoTs, criarSincronia, NUVEM, CHAVE_META, CHAVE_CONFLITO, CHAVE_SESSAO } = n;

/* ---------- decisão (pura) ---------- */
test('sem linha na nuvem: envia se há dados, nada se vazio', () => {
  assert.equal(decidir({ remoto: null, vazio: false }), 'enviar');
  assert.equal(decidir({ remoto: null, vazio: true }), 'nada');
});
test('primeiro encontro: aparelho vazio aplica; com dados, fica o mais recente', () => {
  assert.equal(decidir({ remoto: 100, base: null, vazio: true }), 'aplicar');
  assert.equal(decidir({ remoto: 100, base: null, local: 50 }), 'conflito-nuvem');
  assert.equal(decidir({ remoto: 100, base: null, local: 0 }), 'conflito-nuvem');
  assert.equal(decidir({ remoto: 100, base: null, local: 200 }), 'conflito-local');
  assert.equal(decidir({ remoto: 100, base: null, local: 100 }), 'marcar');
});
test('só a nuvem mudou aplica; só o aparelho mudou envia; nenhum, nada', () => {
  assert.equal(decidir({ remoto: 200, base: 100, sujo: false, local: 100 }), 'aplicar');
  assert.equal(decidir({ remoto: 100, base: 100, sujo: true, local: 150 }), 'enviar');
  assert.equal(decidir({ remoto: 100, base: 100, sujo: false, local: 100 }), 'nada');
});
test('os dois mudaram: fica o mais recente (empate vai para a nuvem)', () => {
  assert.equal(decidir({ remoto: 300, base: 100, sujo: true, local: 200 }), 'conflito-nuvem');
  assert.equal(decidir({ remoto: 200, base: 100, sujo: true, local: 300 }), 'conflito-local');
  assert.equal(decidir({ remoto: 200, base: 100, sujo: true, local: 200 }), 'conflito-nuvem');
});
test('nuvem com relógio atrasado ainda conta como mudança', () => {
  assert.equal(decidir({ remoto: 90, base: 100, sujo: false }), 'aplicar');
});
test('base de outra conta não vale', () => {
  assert.deepEqual(metaDaConta({ u: 'a', base: 5, sujo: true, local: 9 }, 'b'), { base: null, sujo: true, local: 9 });
  assert.deepEqual(metaDaConta({ u: 'a', base: 5 }, 'a'), { base: 5, sujo: false, local: 0 });
  assert.deepEqual(metaDaConta(null, 'a'), { base: null, sujo: false, local: 0 });
});
test('relógio local nunca volta para trás da base', () => {
  assert.equal(proximoTs({ base: 1000, local: 10 }, 500), 1001);
  assert.equal(proximoTs({ base: 10, local: 2000 }, 500), 2001);
  assert.equal(proximoTs({}, 500), 500);
});
test('tabela própria, nunca a da versão original; sessão na chave padrão do projeto', () => {
  assert.equal(NUVEM.tabela, 'astro2_estado');
  assert.notEqual(NUVEM.tabela, 'vertice_estado');
  assert.equal(CHAVE_SESSAO, 'sb-gubpygurtxadsncthttg-auth-token');
});

/* ---------- sincronia com cliente simulado ---------- */
function nuvemFalsa({ linha = null, falha = null } = {}) {
  const db = { linha, chamadas: [], falha, antesDoUpdate: null };
  const cliente = {
    from(t) {
      const q = { t, op: null, filtros: {}, valor: null };
      const b = {
        select(c) { if (!q.op) q.op = 'select'; q.cols = c; return b; },
        insert(v) { q.op = 'insert'; q.valor = v; return b; },
        update(v) { q.op = 'update'; q.valor = v; return b; },
        eq(k, v) { q.filtros[k] = v; return b; },
        maybeSingle() { return b; },
        then(ok, ko) { return Promise.resolve().then(() => executar(q)).then(ok, ko); },
      };
      return b;
    },
  };
  function executar(q) {
    db.chamadas.push({ t: q.t, op: q.op, filtros: { ...q.filtros } });
    if (db.falha) return { data: null, error: { message: db.falha } };
    if (q.op === 'select') return { data: db.linha && db.linha.user_id === q.filtros.user_id ? structuredClone(db.linha) : null, error: null };
    if (q.op === 'insert') { if (db.linha) return { data: null, error: { code: '23505', message: 'duplicate key' } }; db.linha = structuredClone(q.valor); return { data: null, error: null }; }
    if (q.op === 'update') {
      if (db.antesDoUpdate) { const f = db.antesDoUpdate; db.antesDoUpdate = null; f(); }
      if (!db.linha || db.linha.user_id !== q.filtros.user_id || Number(db.linha.ts) !== Number(q.filtros.ts)) return { data: [], error: null };
      Object.assign(db.linha, structuredClone(q.valor)); return { data: [{ ts: db.linha.ts }], error: null };
    }
  }
  return { cliente, db };
}
function estadoFalso(inicial = {}) {
  let dados = structuredClone(inicial); const origens = [];
  return {
    snapshot: () => structuredClone(dados),
    restaurar(d, origem = 'restauracao') { dados = structuredClone(d); origens.push(origem); return true; },
    status: () => ({ ok: true, mensagem: '' }),
    origens, get dados() { return dados; },
  };
}
function armazemFalso(ini = {}) { const m = new Map(Object.entries(ini)); return { m, get: k => m.get(k) ?? null, set: (k, v) => m.set(k, v), del: k => m.delete(k) }; }
const timerManual = () => { const fila = []; return { fila, set: (fn) => { fila.push(fn); return fila.length; }, clear: () => {}, rodar: () => { const f = fila.splice(0); f.forEach(x => x()); } }; };
const USER = { id: 'u1', email: 'a@b.c' };
const espera = () => new Promise(r => setTimeout(r, 0));
async function pronto(s) { for (let i = 0; i < 50; i++) { await espera(); const e = s.status().est; if (e === 'ok' || e === 'erro' || e === 'off') return; } }
function montar({ linha, dados, meta, agora = 1000 } = {}) {
  const nf = nuvemFalsa({ linha }), est = estadoFalso(dados || {}), arm = armazemFalso(meta ? { [CHAVE_META]: JSON.stringify(meta) } : {}), timer = timerManual();
  let relogio = agora;
  const s = criarSincronia({ estado: est, armazem: arm, agora: () => relogio, timer });
  s.usarCliente(nf.cliente);
  return { s, nf, est, arm, timer, meta: () => JSON.parse(arm.get(CHAVE_META) || '{}'), copia: () => JSON.parse(arm.get(CHAVE_CONFLITO) || 'null'), avancar: ms => { relogio += ms; } };
}

test('sem login: mudanças só marcam o relógio, nada vai à rede', async () => {
  const c = montar({ dados: { a: 1 } });
  c.s.marcarMudanca('transacao');
  assert.equal(c.meta().sujo, true); assert.equal(c.meta().local, 1000);
  assert.equal(c.timer.fila.length, 0); assert.equal(c.nf.db.chamadas.length, 0);
  assert.equal(c.s.status().est, 'off');
});
test('primeiro login sem linha na nuvem: cria a linha com os dados do aparelho', async () => {
  const c = montar({ dados: { a: 1 }, meta: { local: 900, sujo: true } });
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.equal(c.s.status().est, 'ok');
  assert.deepEqual(c.nf.db.linha, { user_id: 'u1', dados: { a: 1 }, ts: 900 });
  assert.deepEqual(c.meta(), { u: 'u1', base: 900, local: 900, sujo: false });
  assert.ok(c.nf.db.chamadas.every(x => x.t === 'astro2_estado'));
});
test('aparelho novo e vazio: baixa a nuvem com restaurar de origem "nuvem"', async () => {
  const c = montar({ linha: { user_id: 'u1', dados: { b: 2 }, ts: 500 } });
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.deepEqual(c.est.dados, { b: 2 }); assert.deepEqual(c.est.origens, ['nuvem']);
  assert.deepEqual(c.meta(), { u: 'u1', base: 500, local: 500, sujo: false });
  c.s.marcarMudanca('nuvem'); assert.equal(c.meta().sujo, false);
});
test('só a nuvem mudou: aplica e não envia', async () => {
  const c = montar({ dados: { a: 1 }, linha: { user_id: 'u1', dados: { a: 2 }, ts: 700 }, meta: { u: 'u1', base: 600, local: 600, sujo: false } });
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.deepEqual(c.est.dados, { a: 2 });
  assert.ok(!c.nf.db.chamadas.some(x => x.op !== 'select'));
  assert.equal(c.copia(), null);
});
test('só o aparelho mudou: envia condicionado à versão base', async () => {
  const c = montar({ dados: { a: 3 }, linha: { user_id: 'u1', dados: { a: 1 }, ts: 600 }, meta: { u: 'u1', base: 600, local: 650, sujo: true } });
  c.s.definirUsuario(USER); await pronto(c.s);
  const up = c.nf.db.chamadas.find(x => x.op === 'update');
  assert.deepEqual(up.filtros, { user_id: 'u1', ts: 600 });
  assert.equal(c.nf.db.linha.ts, 650); assert.deepEqual(c.nf.db.linha.dados, { a: 3 });
  assert.equal(c.meta().sujo, false); assert.equal(c.meta().base, 650);
});
test('os dois mudaram e a nuvem é mais recente: aplica a nuvem e guarda a do aparelho como cópia', async () => {
  const c = montar({ dados: { a: 'aqui' }, linha: { user_id: 'u1', dados: { a: 'lá' }, ts: 900 }, meta: { u: 'u1', base: 600, local: 800, sujo: true } });
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.deepEqual(c.est.dados, { a: 'lá' });
  const cp = c.copia(); assert.equal(cp.formato, 'astro2'); assert.equal(cp.versao, 1); assert.equal(cp.origem, 'aparelho'); assert.deepEqual(cp.dados, { a: 'aqui' }); assert.equal(cp.ts, 800);
  assert.match(c.s.status().aviso, /versão da nuvem/); assert.equal(c.s.status().copia.origem, 'aparelho');
  assert.equal(c.meta().sujo, false);
});
test('os dois mudaram e o aparelho é mais recente: envia e guarda a da nuvem como cópia', async () => {
  const c = montar({ dados: { a: 'aqui' }, linha: { user_id: 'u1', dados: { a: 'lá' }, ts: 700 }, meta: { u: 'u1', base: 600, local: 800, sujo: true } });
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.deepEqual(c.nf.db.linha.dados, { a: 'aqui' }); assert.equal(c.nf.db.linha.ts, 800);
  const cp = c.copia(); assert.equal(cp.origem, 'nuvem'); assert.deepEqual(cp.dados, { a: 'lá' });
  assert.match(c.s.status().aviso, /deste aparelho/);
});
test('mudança local com login agenda o envio (debounce) e sobe', async () => {
  const c = montar({ dados: { a: 1 }, linha: { user_id: 'u1', dados: { a: 1 }, ts: 600 }, meta: { u: 'u1', base: 600, local: 600, sujo: false } });
  c.s.definirUsuario(USER); await pronto(c.s);
  c.est.restaurar({ a: 5 }, 'transacao'); c.avancar(1000);
  c.s.marcarMudanca('transacao'); c.s.marcarMudanca('transacao');
  assert.equal(c.nf.db.linha.ts, 600, 'ainda não enviou antes da espera');
  c.timer.rodar(); await pronto(c.s); await espera();
  assert.deepEqual(c.nf.db.linha.dados, { a: 5 }); assert.equal(c.nf.db.linha.ts, c.meta().local);
  assert.equal(c.meta().sujo, false);
});
test('outro aparelho grava no meio do envio: não sobrescreve, baixa e decide de novo', async () => {
  const c = montar({ dados: { a: 'aqui' }, linha: { user_id: 'u1', dados: { a: 0 }, ts: 600 }, meta: { u: 'u1', base: 600, local: 650, sujo: true } });
  c.nf.db.antesDoUpdate = () => { c.nf.db.linha = { user_id: 'u1', dados: { a: 'outro' }, ts: 9000 }; };
  c.s.definirUsuario(USER); await pronto(c.s); await espera(); await pronto(c.s);
  assert.deepEqual(c.nf.db.linha.dados, { a: 'outro' }, 'a gravação do outro aparelho ficou');
  assert.deepEqual(c.est.dados, { a: 'outro' });
  assert.deepEqual(c.copia().dados, { a: 'aqui' }, 'a deste aparelho virou cópia');
});
test('sem conexão: estado de erro, dados locais intactos e relógio ainda sujo', async () => {
  const c = montar({ dados: { a: 1 }, meta: { u: 'u1', base: 600, local: 650, sujo: true } });
  c.nf.db.falha = 'Failed to fetch';
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.equal(c.s.status().est, 'erro'); assert.match(c.s.status().erro, /Failed/);
  assert.deepEqual(c.est.dados, { a: 1 }); assert.equal(c.meta().sujo, true);
});
test('sair da conta volta para "só neste navegador"', async () => {
  const c = montar({ dados: {} });
  c.s.definirUsuario(USER); await pronto(c.s);
  c.s.definirUsuario(null); assert.equal(c.s.status().est, 'off'); assert.equal(c.s.status().logado, false);
});

/* ---------- gancho do estado ---------- */
test('estado.js avisa a mudança com a origem, inclusive a vinda da nuvem', async () => {
  const s = await import('../js/nucleo/estado.js');
  const visto = []; const solta = s.aoMudar(o => visto.push(o));
  s.gravar('x', 1); s.restaurar({ y: 2 }, 'nuvem'); s.restaurar({ z: 3 });
  solta(); s.gravar('x', 2);
  assert.deepEqual(visto, ['transacao', 'nuvem', 'restauracao']);
});
test('o que um módulo grava em reação aos dados da nuvem continua marcado para subir', async () => {
  const c = montar({ linha: { user_id: 'u1', dados: { b: 2 }, ts: 500 } });
  const r0 = c.est.restaurar; c.est.restaurar = (d, o) => { const ok = r0(d, o); c.s.marcarMudanca('transacao'); return ok; };
  c.s.definirUsuario(USER); await pronto(c.s);
  assert.equal(c.meta().base, 500); assert.equal(c.meta().sujo, true); assert.ok(c.meta().local > 500);
  assert.equal(c.timer.fila.length, 1, 'envio agendado');
});
