/* Estado do app: um objeto só, gravado em localStorage["astro2"].
   ler('dia.2026-12-12.agua', 0) · gravar(caminho, valor) · mudar(caminho, fn, padrao) · ouvir(prefixo, fn) */
const CHAVE = 'astro2';

let dados = carregar();
const ouvintes = new Set();

function carregar() {
  try { const d=JSON.parse(localStorage.getItem(CHAVE)); return d && typeof d==='object' && !Array.isArray(d) ? d : {}; } catch { return {}; }
}

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { console.warn('astro2: não gravou', e); }
}

function partes(caminho) { return String(caminho).split('.').filter(Boolean); }

export function ler(caminho, padrao) {
  let no = dados;
  for (const p of partes(caminho)) {
    if (no == null || typeof no !== 'object' || !(p in no)) return padrao;
    no = no[p];
  }
  return no === undefined ? padrao : no;
}

export function gravar(caminho, valor) {
  const ps = partes(caminho);
  let no = dados;
  ps.slice(0, -1).forEach(p => {
    if (no[p] == null || typeof no[p] !== 'object') no[p] = {};
    no = no[p];
  });
  if (valor === undefined) delete no[ps[ps.length - 1]];
  else no[ps[ps.length - 1]] = valor;
  salvar();
  avisar(caminho);
}

/* lê, aplica fn e grava o resultado; para listas e objetos, fn pode alterar a cópia recebida */
export function mudar(caminho, fn, padrao) {
  const atual = ler(caminho, padrao);
  const copia = atual && typeof atual === 'object' ? structuredClone(atual) : atual;
  const novo = fn(copia);
  gravar(caminho, novo === undefined ? copia : novo);
}

/* fn(caminho) é chamada quando algo dentro de "prefixo" muda (prefixo vazio = tudo) */
export function ouvir(prefixo, fn) {
  const o = { prefixo: String(prefixo || ''), fn };
  ouvintes.add(o);
  return () => ouvintes.delete(o);
}

function avisar(caminho) {
  ouvintes.forEach(o => {
    if (!caminho || !o.prefixo || caminho === o.prefixo || caminho.startsWith(o.prefixo + '.') || o.prefixo.startsWith(caminho + '.')) {
      try { o.fn(caminho); } catch (e) { console.error(e); }
    }
  });
}

/* outra aba do navegador gravou: recarrega e avisa todos */
window.addEventListener('storage', e => {
  if (e.key !== CHAVE) return;
  dados = carregar();
  avisar('');
});

export function novoId(prefixo = 'x') {
  return prefixo + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
