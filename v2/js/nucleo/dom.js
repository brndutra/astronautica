/* Ajudantes de DOM. */
export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* cria um elemento a partir de HTML (o primeiro nó) */
export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/* CSS de módulo: um <link> por arquivo, uma vez só; resolve quando carregou (para não piscar sem estilo) */
const cssCarregados = new Map();
export function carregarCss(url) {
  if (cssCarregados.has(url)) return cssCarregados.get(url);
  const p = new Promise(ok => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = url;
    l.onload = l.onerror = () => ok();
    document.head.appendChild(l);
  });
  cssCarregados.set(url, p);
  return p;
}

export function moeda(v) {
  return (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
