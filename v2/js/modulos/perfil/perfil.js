import {esc} from '../../nucleo/dom.js';
import {hoje} from '../../nucleo/datas.js';
import {fecharSobreposto} from '../../nucleo/modulos.js';
import {metricas, legado, campo} from '../../nucleo/ambientes.js';
import * as cofre from '../../nucleo/cofre.js';

/* Perfil / Pessoal
   Fechado: um envelope lacrado direto sobre a tela (sem capa nem moldura), com a senha.
   Aberto: o Diário é o livro; a Ficha é uma folha solta guardada entre as páginas, que se tira e se guarda de volta. Tudo, menos o nome, fica cifrado em "cofre.perfil".
   O nome fica aberto em "perfil.nome" porque aparece no cabeçalho e no envelope. */


const IC = {
  sol: '<path d="M20 13a7 7 0 1 0 0 14a7 7 0 1 0 0-14z"/><path d="M20 4v6M20 30v6M4 20h6M30 20h6M8.7 8.7l4.2 4.2M27.1 27.1l4.2 4.2M8.7 31.3l4.2-4.2M27.1 12.9l4.2-4.2"/>',
  arco: '<path d="M10 5c14 4 18 26 0 30"/><path d="M10 5v30"/><path d="M6 20h28M29 16l5 4-5 4"/>',
  ansuz: '<path d="M14 5v30M14 6l12 8M14 15l12 8"/>',
  valknut: '<path d="M20 7l11 19H9z"/><path d="M15 15l11 19H4z"/><path d="M25 15l11 19H14z"/>',
  ankh: '<path d="M20 4c-4 0-6 3.5-6 7s2.5 6 6 7c3.5-1 6-3.5 6-7s-2-7-6-7z"/><path d="M20 18v18M10 21h20"/>',
  pena: '<path d="M28 4C16 8 12 20 12 34"/><path d="M28 4c-2 10-8 16-16 20M22 8l-7 3M25 14l-9 4"/>'
};
const svg = (d, extra = '') => '<svg viewBox="0 0 40 40" ' + extra + '>' + d + '</svg>';

const EV = {
  acampamento: {titulo: 'Ficha do Campista', diario: 'Diário do Semideus', tag: 'Acampamento Meio-Sangue · Chalé 7', cod: 'CMS 0712', end: 'Chalé 7 · Acampamento Meio-Sangue', rem: 'Casa Grande · direção do acampamento', carimbo: 'CORREIO DE ÍRIS · LONG ISLAND', selos: [['sol', 'selo'], ['arco', '']], lacre: 'sol', cera: ['#f08a3a', '#c25a14', '#6a2a06', '#fbe3b0']},
  valhala: {titulo: 'Registro do Einherji', diario: 'Diário do Einherji', tag: 'Hotel Valhala · Andar 19', cod: 'VLH 1912', end: 'Andar 19 · Hotel Valhala', rem: 'Recepção · Hotel Valhala', carimbo: 'CORVOS DE ODIN · BOSTON', selos: [['ansuz', 'runa'], ['valknut', '']], lacre: 'valknut', cera: ['#4f8a5c', '#2f5a3a', '#12261a', '#e9c27a']},
  egito: {titulo: 'Papiro do Iniciado', diario: 'Diário do Iniciado', tag: 'Casa do Brooklyn · Nomo 21', cod: 'BRK 2112', end: 'Nomo 21 · Casa do Brooklyn', rem: 'Biblioteca · Casa do Brooklyn', carimbo: 'CORREIO DE THOTH · BROOKLYN', selos: [['ankh', 'selo'], ['pena', '']], lacre: 'ankh', cera: ['#4a78c8', '#1d3f8a', '#0b1d46', '#e9c46a']}
};
const diaBR = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : (d || '');
const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function lacre(C) {
  const [c0, c1, c2, c3] = C.cera, pts = [];
  for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, r = k % 2 ? 44 : 47.5; pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1)); }
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="pfCera" cx="38%" cy="32%" r="75%"><stop offset="0%" stop-color="' + c0 + '"/><stop offset="55%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/></radialGradient></defs>' +
    '<polygon points="' + pts.join(' ') + '" fill="url(#pfCera)"/><circle cx="50" cy="50" r="30" fill="none" stroke="' + c2 + '" stroke-opacity=".55" stroke-width="3"/><circle cx="50" cy="50" r="27" fill="none" stroke="' + c3 + '" stroke-opacity=".35" stroke-width="1"/>' +
    '<g transform="translate(30 30)" fill="none" stroke="' + c3 + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9">' + IC[C.lacre] + '</g></svg>';
}
function carimbo(t) {
  const d = new Date();
  return '<svg viewBox="0 0 132 74" aria-hidden="true"><defs><path id="pfArco" d="M14 37a23 23 0 1 1 46 0a23 23 0 1 1 -46 0"/></defs>' +
    '<circle cx="37" cy="37" r="31" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><circle cx="37" cy="37" r="19" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
    '<text font-family="Courier New,monospace" font-size="6.6" font-weight="700" letter-spacing="1" fill="currentColor"><textPath href="#pfArco">' + esc(t) + '</textPath></text>' +
    '<text x="37" y="40" text-anchor="middle" font-family="Courier New,monospace" font-size="8" font-weight="700" fill="currentColor">' + d.getDate() + '·' + MESES[d.getMonth()] + '</text>' +
    '<path d="M70 22c10-5 20 5 30 0s20-5 30 0M70 32c10-5 20 5 30 0s20-5 30 0M70 42c10-5 20 5 30 0s20-5 30 0M70 52c10-5 20 5 30 0s20-5 30 0" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
}

/* A chave fica só na memória da página: fecha ao recarregar ou ao tocar em "trancar". */
let chave = null, conteudo = null;

export default {id: 'perfil', css: 'perfil.css', montar(alvo, {estado, tema}) {
  const ac = new AbortController();
  let parte = 'ficha', fichaFora = false, ocupado = false, aviso = '', erro = false;

  const guardado = () => estado.ler('cofre.perfil', null);
  const nome = () => estado.ler('perfil.nome', '') || '';

  function envelope() {
    const C = tema.porTema(EV), novo = !guardado();
    const caixa = novo
      ? '<p>Crie uma senha para trancar o diário e a ficha guardada nele. Guarde bem: só ela abre o que estiver aqui dentro.</p><div class="pf-f"><input type="password" name="s1" placeholder="senha" autocomplete="new-password" minlength="4" required><input type="password" name="s2" placeholder="repita a senha" autocomplete="new-password" minlength="4" required><button type="submit"' + (ocupado ? ' disabled' : '') + '>criar e abrir</button></div>'
      : '<p>Diário lacrado. Digite a senha para abrir.</p><div class="pf-f"><input type="password" name="s1" placeholder="senha" autocomplete="current-password" required><button type="submit"' + (ocupado ? ' disabled' : '') + '>abrir</button></div><button type="button" class="pf-esqueci" data-esqueci>esqueci a senha</button>';
    return '<div class="janela-fundo" data-fechar></div><div class="pf-lugar" data-fora>' +
      '<section class="pf-env' + (ocupado ? ' abrindo' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(C.diario) + '">' +
      '<button type="button" class="janela-x pf-x" data-fechar aria-label="Fechar">×</button>' +
      '<div class="pf-tag">' + esc(C.tag) + '</div><div class="pf-cod">' + esc(C.cod) + '</div>' +
      '<h2>' + esc(C.diario) + '</h2><p class="pf-sub">com a ' + esc(C.titulo) + ' guardada dentro</p>' +
      '<button type="button" class="pf-lacre" data-lacre title="abrir o lacre" aria-label="Ir para a senha">' + lacre(C) + '</button>' +
      '<div class="pf-dest"><div><span>DEST.</span><b>' + esc(nome() || ' ') + '</b></div><div><span>END.</span><b>' + esc(C.end) + '</b></div><div><span>REM.</span><b>' + esc(C.rem) + '</b></div></div>' +
      '<form class="pf-trava" data-senha>' + caixa + '<span class="pf-msg' + (erro ? ' erro' : '') + '" role="status">' + esc(aviso) + '</span></form>' +
      '<div class="pf-selos" aria-hidden="true">' + C.selos.map(([ic, t]) => '<span class="pf-selo"><span>' + svg(IC[ic]) + (t ? '<i>' + esc(t) + '</i>' : '') + '</span></span>').join('') + '</div>' +
      '<p class="pf-rodape">registro particular · só abre com a senha</p>' +
      '<div class="pf-carimbo">' + carimbo(C.carimbo) + '</div>' +
      '</section></div>';
  }

  /* Aberto: o Diário é o livro; a Ficha é uma folha solta guardada entre as páginas, com a ponta para fora. */
  const partesFicha = [['ficha', 'Identidade'], ['pessoal', 'Direção'], ['espelho', 'Espelho'], ['reinos', 'Reinos e dons']];
  function folha() {
    const P = conteudo || {}, J = estado.ler('jogador', {}), xp = Number(J.xp) || 0, C = tema.porTema(EV);
    let m = '';
    if (parte === 'ficha') m = '<div class="pf-ident"><div class="pf-selo-ficha" aria-hidden="true">' + lacre(C) + '</div><div><h3>' + esc(nome() || 'Sem nome ainda') + '</h3><p>' + esc(P.titulo || 'Identidade por definir') + '</p></div></div>' + metricas([['Nível', Math.floor(xp / 100) + 1], ['XP', xp], ['Moedas', J.moedas || 0]]) + '<form data-campos><div class="amb-campos">' + campo('nome', 'Nome', nome()) + campo('titulo', 'Título', P.titulo || '') + campo('origem', 'Origem / refúgio', P.origem || '', 'text', true) + campo('bio', 'Trajetória', P.bio || '', 'textarea', true) + '</div><div class="amb-actions"><button class="ac-btn ativo">Guardar na ficha</button></div></form>';
    else if (parte === 'pessoal') m = '<form data-campos><div class="amb-campos">' + campo('missao', 'Missão pessoal', P.missao || '', 'textarea', true) + campo('valores', 'Valores e princípios', P.valores || '', 'textarea', true) + campo('retomada', 'O que ajuda a retomar', P.retomada || '', 'textarea', true) + '</div><div class="amb-actions"><button class="ac-btn ativo">Guardar na ficha</button></div></form>';
    else if (parte === 'espelho') m = '<p class="pf-nota">Mapa natal, numerologia e mapa profissional ainda moram no aplicativo original. ' + legado('', 'Abrir') + '</p><form data-campos><div class="amb-campos">' + campo('notasEspelho', 'Reflexões e observações', P.notasEspelho || '', 'textarea', true) + '</div><div class="amb-actions"><button class="ac-btn ativo">Guardar na ficha</button></div></form>';
    else m = '<form data-campos><div class="amb-campos">' + campo('reinos', 'Reinos e vínculos', P.reinos || '', 'textarea', true) + campo('dons', 'Dons e técnicas', P.dons || '', 'textarea', true) + campo('profecia', 'Profecia', P.profecia || '', 'textarea', true) + '</div><div class="amb-actions"><button class="ac-btn ativo">Guardar na ficha</button></div></form>';
    return '<section class="pf-folha" role="dialog" aria-label="' + esc(C.titulo) + '"><header class="pf-folha-cab"><div><span class="k">folha guardada no diário</span><h2>' + esc(C.titulo) + '</h2></div><button type="button" class="ac-btn" data-guardar-folha>guardar de volta no diário</button></header>' +
      '<nav class="pf-folha-abas" aria-label="Partes da ficha">' + partesFicha.map(([id, n]) => '<button type="button" data-parte="' + id + '" aria-pressed="' + (parte === id) + '">' + esc(n) + '</button>').join('') + '</nav>' +
      '<div class="pf-folha-miolo">' + m + '</div></section>';
  }
  function livro() {
    const C = tema.porTema(EV), P = conteudo || {}, R = P.diario || [];
    const d = new Date(), dia = d.toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
    const entradas = R.length ? R.map(x => '<article class="pf-entrada"><time>' + esc(diaBR(x.dia)) + (x.hora ? ' · ' + esc(x.hora) : '') + '</time><p class="pf-texto">' + esc(x.t) + '</p><button type="button" class="pf-apagar" data-del="' + esc(x.id) + '" aria-label="Excluir esta entrada">excluir</button></article>').join('') : '<p class="pf-vazio">As páginas escritas aparecem aqui, da mais nova para a mais antiga.</p>';
    return '<div class="janela-fundo" data-fechar></div><div class="pf-lugar" data-fora>' +
      '<section class="pf-livro' + (fichaFora ? ' com-folha' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(C.diario) + '">' +
      '<div class="pf-livro-acoes"><button type="button" class="ac-btn" data-trancar>trancar</button><button type="button" class="janela-x" data-fechar aria-label="Fechar">×</button></div>' +
      '<button type="button" class="pf-ponta" data-tirar-folha aria-expanded="' + fichaFora + '"><span class="k">guardada aqui</span><b>' + esc(C.titulo) + '</b></button>' +
      '<div class="pf-paginas">' +
      '<div class="pf-pagina pf-esq"><span class="k">' + esc(C.diario) + '</span><h2>' + esc(dia) + '</h2>' +
      '<form data-diario><textarea name="texto" rows="9" placeholder="O que aconteceu hoje?" aria-label="Entrada do dia"></textarea><div class="amb-actions"><button class="ac-btn ativo">Escrever no diário</button></div></form>' +
      (aviso ? '<p class="pf-msg' + (erro ? ' erro' : '') + '" role="status">' + esc(aviso) + '</p>' : '') + '</div>' +
      '<div class="pf-pagina pf-dir"><span class="k">páginas escritas · ' + R.length + '</span><div class="pf-entradas">' + entradas + '</div></div>' +
      '</div>' + (fichaFora ? folha() : '') + '</section></div>';
  }

  function pinta() {
    const ativo = document.activeElement, foco = ativo && alvo.contains(ativo) ? ativo.name : null;
    alvo.innerHTML = conteudo ? livro() : envelope();
    if (!conteudo) requestAnimationFrame(() => { const i = alvo.querySelector(foco ? '[name="' + foco + '"]' : 'input[name="s1"]'); if (i && !ocupado) i.focus(); });
  }
  const diz = (t, e = false) => { aviso = t; erro = e; };

  /* grava o conteúdo cifrado e o nome aberto numa transação só */
  async function guardar(novo, novoNome) {
    const c = await cofre.selar(guardado(), chave, novo);
    const ok = estado.transacao(d => { d.cofre = {...(d.cofre || {}), perfil: c}; if (novoNome !== undefined) d.perfil = {...(d.perfil || {}), nome: novoNome}; }, ['cofre.perfil', 'perfil']);
    if (ok) conteudo = novo;
    diz(ok ? 'Guardado no cofre.' : 'O navegador recusou a gravação. Tente de novo.', !ok);
    pinta();
  }

  async function abrirOuCriar(f) {
    const z = Object.fromEntries(new FormData(f)), s1 = String(z.s1 || '');
    if (s1.length < 4) { diz('Use ao menos 4 caracteres.', true); return pinta(); }
    const atual = guardado();
    if (!atual && s1 !== String(z.s2 || '')) { diz('As duas senhas precisam ser iguais.', true); return pinta(); }
    ocupado = true; diz(atual ? 'Abrindo o lacre…' : 'Criando o cofre…'); pinta();
    try {
      if (!atual) {
        /* leva para o cofre o que já existia aberto na v2 e deixa aberto só o nome */
        const {nome: n, diario, ...resto} = estado.ler('perfil', {}) || {};
        const inicial = {...resto, diario: Array.isArray(diario) ? diario : []};
        const r = await cofre.criar(s1, inicial);
        const ok = estado.transacao(d => { d.cofre = {...(d.cofre || {}), perfil: r.cofre}; d.perfil = n ? {nome: n} : {}; }, ['cofre.perfil', 'perfil']);
        if (!ok) throw new Error('gravação recusada');
        chave = r.chave; conteudo = inicial; diz('');
      } else {
        const r = await cofre.abrir(atual, s1);
        if (!r) diz('Essa senha é diferente da que criou o cofre. Tente de novo.', true);
        else { chave = r.chave; conteudo = r.conteudo || {}; diz(''); }
      }
    } catch (e) { console.error(e); diz(String(e.message || 'O cofre ficou fechado. Tente de novo.'), true); }
    ocupado = false; pinta();
  }

  alvo.addEventListener('click', e => {
    if (e.target.hasAttribute && e.target.hasAttribute('data-fora')) return fecharSobreposto();
    const b = e.target.closest('[data-fechar],button'); if (!b) return;
    if (b.hasAttribute('data-fechar')) return fecharSobreposto();
    if (b.hasAttribute('data-lacre')) return alvo.querySelector('input[name="s1"]')?.focus();
    if (b.hasAttribute('data-trancar')) { chave = null; conteudo = null; parte = 'ficha'; fichaFora = false; diz(''); return pinta(); }
    if (b.hasAttribute('data-tirar-folha')) { fichaFora = !fichaFora; diz(''); return pinta(); }
    if (b.hasAttribute('data-guardar-folha')) { fichaFora = false; diz(''); return pinta(); }
    if (b.dataset.parte) { parte = b.dataset.parte; diz(''); return pinta(); }
    if (b.hasAttribute('data-esqueci')) {
      if (confirm('Começar um cofre novo? O conteúdo do cofre atual só abre com a senha antiga e será apagado.')) { estado.gravar('cofre.perfil', undefined); diz('Cofre apagado. Crie uma senha nova.'); pinta(); }
      return;
    }
    if (b.dataset.del && conteudo && confirm('Excluir esta página do diário?')) guardar({...conteudo, diario: (conteudo.diario || []).filter(x => x.id !== b.dataset.del)});
  }, {signal: ac.signal});

  alvo.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (f.hasAttribute('data-senha')) { if (!ocupado) abrirOuCriar(f); return; }
    if (!conteudo || !chave) return;
    const z = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()]));
    if (f.hasAttribute('data-diario')) {
      if (!z.texto) return;
      const h = new Date(), hora = String(h.getHours()).padStart(2, '0') + 'h' + String(h.getMinutes()).padStart(2, '0');
      return guardar({...conteudo, diario: [{id: estado.novoId('d'), dia: hoje(), hora, t: z.texto}, ...(conteudo.diario || [])]});
    }
    const {nome: n, ...resto} = z;
    guardar({...conteudo, ...resto}, n === undefined ? undefined : n);
  }, {signal: ac.signal});

  const s1 = estado.ouvir('perfil.nome', () => { if (!ocupado) pinta(); });
  const s2 = tema.aoTrocar(() => pinta());
  pinta();
  return {desmontar() { ac.abort(); s1(); s2(); }};
}};
