/* Astronáutica 2 · nuvem: sincroniza localStorage["astro2"] com o Supabase da versão original.
   Mesmo projeto e mesmo login da original, mas tabela própria (astro2_estado): a v2 nunca lê nem grava
   a linha da original (vertice_estado). Sem login, nada sai do navegador e a biblioteca nem é baixada.

   Relógio: "astro2-nuvem" guarda {u, base, local, sujo}.
     base  = ts da versão que este aparelho e a nuvem tinham em comum na última sincronia
     local = ts da última mudança feita neste aparelho; sujo = mudou aqui desde a base
   Só a nuvem mudou -> aplica (restaurar). Só o aparelho mudou -> envia. Os dois -> fica o mais recente
   e o outro vai para "astro2-conflito" (no formato do backup da v2). O envio é condicional
   (update ... where ts = base): se outro aparelho gravou no meio, não sobrescreve; baixa e decide de novo. */
import * as estadoReal from './estado.js';

export const NUVEM = {
  url: 'https://gubpygurtxadsncthttg.supabase.co',
  chave: 'sb_publishable_O9whelpXkVZ8tvgD_8t2EA_LPaeDcmy',
  tabela: 'astro2_estado',
  lib: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js',
};
export const CHAVE_META = 'astro2-nuvem';
export const CHAVE_CONFLITO = 'astro2-conflito';
/* chave padrão da sessão do supabase-js: a mesma da versão original, no mesmo domínio */
export const CHAVE_SESSAO = 'sb-' + new URL(NUVEM.url).hostname.split('.')[0] + '-auth-token';
const ESPERA = 2500, REPETE_ERRO = 60000;

/* ---------- puro ---------- */

/* remoto: ts da linha na nuvem (null se não há linha); base: ts da última sincronia (null se nunca, nesta conta);
   sujo: houve mudança aqui desde a base; local: ts da última mudança aqui (0 se desconhecido); vazio: nada guardado aqui */
export function decidir({ remoto = null, base = null, sujo = false, local = 0, vazio = false }) {
  if (remoto == null) return vazio ? 'nada' : 'enviar';
  if (base == null) {
    if (vazio) return 'aplicar';
    if (Number(local) === Number(remoto)) return 'marcar';
    return Number(remoto) >= Number(local || 0) ? 'conflito-nuvem' : 'conflito-local';
  }
  const nuvemMudou = Number(remoto) !== Number(base), aquiMudou = !!sujo;
  if (!nuvemMudou && !aquiMudou) return 'nada';
  if (nuvemMudou && !aquiMudou) return 'aplicar';
  if (!nuvemMudou && aquiMudou) return 'enviar';
  return Number(remoto) >= Number(local || 0) ? 'conflito-nuvem' : 'conflito-local';
}

/* a parte do relógio que vale para esta conta: a base de outra conta não conta */
export function metaDaConta(meta, uid) {
  const m = meta && typeof meta === 'object' ? meta : {};
  return { base: m.u === uid && m.base != null ? Number(m.base) : null, sujo: !!m.sujo, local: Number(m.local) || 0 };
}

/* ts de uma mudança local: nunca abaixo da base (relógio de outro aparelho adiantado) nem da última mudança */
export function proximoTs(meta, agora) {
  const m = meta || {};
  return Math.max(Number(agora) || 0, (Number(m.base) || 0) + 1, (Number(m.local) || 0) + 1);
}

/* ---------- sincronia (sem DOM; o cliente e o armazenamento entram por parâmetro, para testar) ---------- */

export function criarSincronia({ estado, armazem, agora = () => Date.now(), espera = ESPERA, timer = { set: (f, ms) => setTimeout(f, ms), clear: id => clearTimeout(id) } }) {
  let cliente = null, user = null, ocupado = false, pendente = false, t = null;
  const st = { est: 'off', quando: null, erro: '', aviso: '' };
  const ouvintes = new Set();
  const publica = () => { for (const f of [...ouvintes]) try { f(status()); } catch (e) { console.error(e); } };
  const muda = (est, extra = {}) => { Object.assign(st, { est, erro: '' }, extra); if (est === 'ok') st.quando = agora(); publica(); };

  const lerJson = k => { try { const v = armazem.get(k); return v ? JSON.parse(v) : null; } catch { return null; } };
  const meta = () => lerJson(CHAVE_META) || {};
  const porMeta = m => { try { armazem.set(CHAVE_META, JSON.stringify(m)); } catch {} };
  const vazio = () => Object.keys(estado.snapshot() || {}).length === 0;
  const tabela = () => cliente.from(NUVEM.tabela);

  function status() {
    return { ...st, email: user?.email || '', logado: !!user, copia: copia() };
  }
  function copia() { const c = lerJson(CHAVE_CONFLITO); return c && c.dados ? { origem: c.origem, ts: c.ts, guardado: c.guardado } : null; }
  function guardarCopia(origem, dados, ts) {
    try { armazem.set(CHAVE_CONFLITO, JSON.stringify({ formato: 'astro2', versao: 1, origem, ts, guardado: agora(), dados })); } catch {}
  }

  /* gancho do estado: toda mudança feita aqui (menos a que veio da nuvem) marca o relógio e agenda o envio */
  function marcarMudanca(origem) {
    if (origem === 'nuvem') return;
    const m = meta(); m.local = proximoTs(m, agora()); m.sujo = true; porMeta(m);
    if (user) agendar();
  }
  function agendar() { if (t) timer.clear(t); t = timer.set(() => { t = null; enviar(); }, espera); }

  /* o relógio é acertado antes: o que os módulos gravarem em reação aos dados novos (ex.: clima) conta como mudança daqui */
  function aplicar(row) {
    const ts = Number(row.ts), antes = meta();
    porMeta({ u: user.id, base: ts, local: ts, sujo: false });
    if (!estado.restaurar(row.dados, 'nuvem')) { porMeta(antes); throw new Error(estado.status?.().mensagem || 'não consegui gravar neste navegador'); }
  }

  /* envio condicional: só grava se a nuvem ainda está na versão "esperado" (null = ainda não há linha) */
  async function subir(esperado) {
    let m = meta();
    if (!m.local) { m.local = proximoTs(m, agora()); porMeta(m); }
    const ts = m.local, dados = estado.snapshot();
    let r;
    if (esperado == null) {
      r = await tabela().insert({ user_id: user.id, dados, ts });
      if (r.error && (r.error.code === '23505' || /duplicate/i.test(r.error.message || ''))) return 'corrida';
    } else {
      r = await tabela().update({ dados, ts, atualizado: new Date(ts).toISOString() }).eq('user_id', user.id).eq('ts', esperado).select('ts');
      if (!r.error && (!r.data || !r.data.length)) return 'corrida';
    }
    if (r.error) throw new Error(r.error.message || 'falha ao enviar');
    m = meta();
    porMeta({ ...m, u: user.id, base: ts, sujo: m.local === ts ? false : !!m.sujo });
    if (m.local !== ts) agendar();
    return 'ok';
  }

  async function sincronizar(volta = 0) {
    if (!user || !cliente) return;
    if (ocupado) { pendente = true; return; }
    ocupado = true; muda('baixa');
    let refaz = false;
    try {
      const r = await tabela().select('dados,ts').eq('user_id', user.id).maybeSingle();
      if (r.error) throw new Error(r.error.message || 'falha ao baixar');
      const row = r.data || null, remoto = row ? Number(row.ts) : null, m = metaDaConta(meta(), user.id);
      const acao = decidir({ remoto, base: m.base, sujo: m.sujo, local: m.local, vazio: vazio() });
      let aviso = '', res = 'ok';
      if (acao === 'aplicar') aplicar(row);
      else if (acao === 'marcar') porMeta({ ...meta(), u: user.id, base: remoto, sujo: false });
      else if (acao === 'enviar') { muda('envia'); res = await subir(remoto); }
      else if (acao === 'conflito-nuvem') {
        guardarCopia('aparelho', estado.snapshot(), m.local); aplicar(row);
        aviso = 'Havia mudanças nos dois lados. Ficou a versão da nuvem, mais recente; a deste aparelho foi guardada como cópia.';
      } else if (acao === 'conflito-local') {
        guardarCopia('nuvem', row.dados, remoto); muda('envia'); res = await subir(remoto);
        aviso = 'Havia mudanças nos dois lados. Ficou a versão deste aparelho, mais recente; a da nuvem foi guardada como cópia.';
      }
      if (res === 'corrida') { if (volta < 2) refaz = true; else throw new Error('a nuvem mudou várias vezes seguidas; tento de novo depois'); }
      else muda('ok', aviso ? { aviso } : {});
    } catch (e) {
      muda('erro', { erro: String(e?.message || e) });
    } finally { ocupado = false; }
    if (refaz) return sincronizar(volta + 1);
    if (pendente) { pendente = false; return sincronizar(); }
  }

  /* caminho do debounce: se a base é conhecida, tenta o envio direto; senão, decide antes */
  async function enviar() {
    if (!user || !cliente) return;
    if (ocupado) { pendente = true; return; }
    const m = metaDaConta(meta(), user.id);
    if (!m.sujo) return;
    if (m.base == null) return sincronizar();
    ocupado = true; muda('envia');
    let res;
    try { res = await subir(m.base); if (res === 'ok') muda('ok'); }
    catch (e) { muda('erro', { erro: String(e?.message || e) }); }
    finally { ocupado = false; }
    if (res === 'corrida' || pendente) { pendente = false; return sincronizar(); }
  }

  return {
    marcarMudanca, sincronizar, enviar, status, guardarCopia,
    aoStatus(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
    usarCliente(c) { cliente = c; },
    estadoCarregando() { muda('carregando'); },
    definirUsuario(u) {
      const antes = user?.id; user = u || null;
      if (!user) { if (t) { timer.clear(t); t = null; } muda('off'); return false; }
      if (user.id !== antes) { sincronizar(); return true; }
      return false;
    },
    falhou(msg) { muda('erro', { erro: msg }); },
    limparAviso() { st.aviso = ''; publica(); },
  };
}

/* ---------- navegador ---------- */

const armazemLocal = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, v),
  del: k => { try { localStorage.removeItem(k); } catch {} },
};

let unica = null;
export function iniciar() {
  if (unica) return unica;
  const s = criarSincronia({ estado: estadoReal, armazem: armazemLocal });
  estadoReal.aoMudar(s.marcarMudanca);
  let cli = null, ligando = null, repete = null;

  function carregarLib() {
    if (globalThis.supabase?.createClient) return Promise.resolve(globalThis.supabase);
    return new Promise((ok, falha) => {
      const sc = document.createElement('script');
      sc.src = NUVEM.lib; sc.async = true; sc.crossOrigin = 'anonymous';
      sc.onload = () => globalThis.supabase?.createClient ? ok(globalThis.supabase) : falha(new Error('biblioteca da nuvem sem createClient'));
      sc.onerror = () => falha(new Error('não consegui baixar a biblioteca da nuvem'));
      document.head.appendChild(sc);
    });
  }
  function ligar() {
    if (ligando) return ligando;
    s.estadoCarregando();
    ligando = carregarLib().then(lib => {
      cli = lib.createClient(NUVEM.url, NUVEM.chave, { auth: { persistSession: true, autoRefreshToken: true } });
      s.usarCliente(cli);
      cli.auth.onAuthStateChange((_ev, ses) => { s.definirUsuario(ses?.user || null); });
      return cli.auth.getSession().then(r => { s.definirUsuario(r?.data?.session?.user || null); return cli; });
    }).catch(e => { ligando = null; s.falhou(String(e?.message || e)); throw e; });
    return ligando;
  }

  const logado = () => s.status().logado;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && logado()) s.sincronizar(); });
  window.addEventListener('online', () => { if (logado()) s.sincronizar(); });
  s.aoStatus(x => { clearTimeout(repete); if (x.est === 'erro' && x.logado) repete = setTimeout(() => s.sincronizar(), REPETE_ERRO); });

  /* sessão da versão original no mesmo domínio: liga sozinho; sem sessão, nada é baixado */
  if (armazemLocal.get(CHAVE_SESSAO)) ligar().catch(() => {});

  unica = {
    status: s.status, aoStatus: s.aoStatus, limparAviso: s.limparAviso,
    sincronizarAgora: () => s.sincronizar(),
    async entrar(email, senha) {
      const c = await ligar();
      const r = await c.auth.signInWithPassword({ email, password: senha });
      if (r.error) throw new Error(r.error.message === 'Invalid login credentials' ? 'E-mail ou senha não conferem.' : r.error.message);
      s.definirUsuario(r.data?.user || null);
    },
    async sair() { if (cli) await cli.auth.signOut(); s.definirUsuario(null); },
    /* a cópia guardada no conflito, no formato do backup da v2 */
    copiaCompleta() { try { return JSON.parse(armazemLocal.get(CHAVE_CONFLITO)); } catch { return null; } },
    /* troca: o que está em uso vira a cópia e a cópia volta a valer (conta como mudança local e sobe) */
    trocarPelaCopia() {
      const c = this.copiaCompleta(); if (!c?.dados) return false;
      const atual = estadoReal.snapshot();
      if (!estadoReal.restaurar(c.dados)) return false;
      s.guardarCopia('trocada', atual, Date.now());
      return true;
    },
  };
  return unica;
}
