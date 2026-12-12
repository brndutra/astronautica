/* Carregador de módulos: monta js/modulos/<id>/<id>.js num lugar da página.
   O módulo é importado só quando é montado pela primeira vez (sob demanda). */
import * as estado from './estado.js';
import * as tema from './tema.js';
import { carregarCss } from './dom.js';

const montados = new Map();
const raiz = new URL('../modulos/', import.meta.url);

export async function montar(id, alvo) {
  if (montados.has(id)) desmontar(id);
  const mod = (await import(new URL(`${id}/${id}.js`, raiz))).default;
  if (mod.css) await carregarCss(new URL(`${id}/${mod.css}`, raiz).href);
  alvo.classList.add(`m-${id}`);
  const ctx = { estado, tema, abrir: abrirSobreposto };
  const instancia = mod.montar(alvo, ctx) || {};
  montados.set(id, { mod, alvo, instancia });
  return instancia;
}

export function desmontar(id) {
  const m = montados.get(id);
  if (!m) return;
  try { (m.instancia.desmontar || m.mod.desmontar || (() => {}))(); } catch (e) { console.error(e); }
  m.alvo.replaceChildren();
  m.alvo.classList.remove(`m-${id}`);
  montados.delete(id);
}

/* módulos que abrem por cima da tela (Pergaminhos, Proa, Sanctum, Ajustes): um lugar só, um de cada vez */
export async function abrirSobreposto(id) {
  const lugar = document.getElementById('sobreposto');
  const aberto = lugar.dataset.modulo;
  if (aberto) desmontar(aberto);
  if (aberto === id) { fecharSobreposto(); return; }
  lugar.dataset.modulo = id;
  lugar.hidden = false;
  await montar(id, lugar);
}

export function fecharSobreposto() {
  const lugar = document.getElementById('sobreposto');
  if (lugar.dataset.modulo) desmontar(lugar.dataset.modulo);
  delete lugar.dataset.modulo;
  lugar.hidden = true;
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.getElementById('sobreposto').hidden) fecharSobreposto();
});
