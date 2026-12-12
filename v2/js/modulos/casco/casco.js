/* Casco: os registros rápidos do dia, presos no casco do barco.
   Cada medalhão mostra o valor de hoje; o toque abre um balão com o registro. Tudo grava em dia.<hoje>. */
import { esc, moeda } from '../../nucleo/dom.js';
import { hoje } from '../../nucleo/datas.js';

const ITENS = [
  { id: 'humor', nome: 'Humor' },
  { id: 'agua', nome: 'Água' },
  { id: 'sono', nome: 'Sono' },
  { id: 'movimento', nome: 'Movimento' },
  { id: 'refeicoes', nome: 'Refeições' },
  { id: 'gastos', nome: 'Gastos' },
  { id: 'medicacao', nome: 'Medicação' },
  { id: 'leitura', nome: 'Leitura' },
  { id: 'palavras', nome: 'Palavras' },
  { id: 'habitos', nome: 'Hábitos' },
];
const META_AGUA = 8;
const REFEICOES = [['manha', 'manhã'], ['tarde', 'tarde'], ['noite', 'noite']];
const PERGUNTA_HUMOR = {
  acampamento: 'Como você chega à fogueira hoje?',
  valhala: 'Como você chega ao salão hoje?',
  egito: 'Como você chega ao braseiro hoje?',
};

export default {
  id: 'casco',
  css: 'casco.css',
  montar(alvo, { estado, tema }) {
    let aberto = '';
    const dia = (k, p) => estado.ler(`dia.${hoje()}.${k}`, p);
    const grava = (k, v) => estado.gravar(`dia.${hoje()}.${k}`, v);
    const muda = (k, fn, p) => estado.mudar(`dia.${hoje()}.${k}`, fn, p);

    function valor(id) {
      switch (id) {
        case 'humor': { const v = dia('humor', 0); return v ? `${v}/5` : '—'; }
        case 'agua': return `${dia('agua', 0)}/${META_AGUA}`;
        case 'sono': { const v = dia('sono'); return v != null ? `${String(v).replace('.', ',')}h` : '—'; }
        case 'movimento': return `${dia('movimento', 0)}min`;
        case 'refeicoes': { const r = dia('refeicoes', {}); return `${REFEICOES.filter(([k]) => r[k]).length}/3`; }
        case 'gastos': return moeda(dia('gastos', []).reduce((s, g) => s + (Number(g.valor) || 0), 0));
        case 'medicacao': {
          const doses = doseLista();
          return doses.length ? `${dia('medicacao', []).filter(t => doses.some(d => d.tok === t)).length}/${doses.length}` : '—';
        }
        case 'leitura': { const v = dia('leitura', 0); return v ? `${v}min` : '—'; }
        case 'palavras': { const n = dia('palavras', []).length; return n ? String(n) : '—'; }
        case 'habitos': {
          const H = estado.ler('cadastro.habitos', []);
          return H.length ? `${dia('habitos', []).filter(id => H.some(h => h.id === id)).length}/${H.length}` : '—';
        }
      }
      return '—';
    }

    function doseLista() {
      return estado.ler('cadastro.medicamentos', []).flatMap(m => (m.horas && m.horas.length ? m.horas : ['']).map(h => ({
        tok: h ? `${m.id}@${h}` : m.id, rotulo: (m.nome || 'remédio') + (h ? ` ${h}` : ''),
      })));
    }

    function controle(id) {
      switch (id) {
        case 'humor': {
          const v = dia('humor', 0);
          return `<p>${esc(tema.porTema(PERGUNTA_HUMOR))}</p><div class="cs-linha">${[1, 2, 3, 4, 5].map(i =>
            `<button type="button" class="cs-num${v === i ? ' on' : ''}" data-humor="${i}">${i}</button>`).join('')}</div>`;
        }
        case 'agua':
          return `<p>Copos de água hoje · meta ${META_AGUA}</p><div class="cs-linha">
            <button type="button" class="cs-num" data-agua="-1" aria-label="menos um copo">−</button><b class="cs-grande">${dia('agua', 0)}</b>
            <button type="button" class="cs-num" data-agua="1" aria-label="mais um copo">+</button></div>`;
        case 'sono':
          return `<p>Horas dormidas na última noite</p><form class="cs-linha" data-form="sono">
            <input name="v" type="number" min="0" max="16" step="0.5" placeholder="horas" value="${dia('sono') ?? ''}"><button class="cs-bt">registrar</button></form>`;
        case 'movimento':
          return `<p>Minutos de movimento · hoje ${dia('movimento', 0)} min</p><form class="cs-linha" data-form="movimento">
            <input name="v" type="number" min="1" max="600" step="5" placeholder="min"><button class="cs-bt">somar</button></form>`;
        case 'refeicoes': {
          const r = dia('refeicoes', {});
          return `<p>Refeições feitas hoje</p><div class="cs-linha">${REFEICOES.map(([k, n]) =>
            `<button type="button" class="cs-bt${r[k] ? ' on' : ''}" data-refeicao="${k}">${n}</button>`).join('')}</div>`;
        }
        case 'gastos': {
          const G = dia('gastos', []);
          return `<p>Gastos de hoje · R$ ${moeda(G.reduce((s, g) => s + (Number(g.valor) || 0), 0))}</p>
            ${G.length ? `<ul class="cs-lista">${G.map((g, i) => `<li><span>${esc(g.desc || 'sem descrição')}</span><b>R$ ${moeda(g.valor)}</b><button type="button" data-tira-gasto="${i}" aria-label="tirar">×</button></li>`).join('')}</ul>` : ''}
            <form class="cs-linha" data-form="gasto"><input name="desc" placeholder="o quê" class="cs-larga"><input name="valor" inputmode="decimal" placeholder="R$" class="cs-curta"><button class="cs-bt">lançar</button></form>`;
        }
        case 'medicacao': {
          const L = dia('medicacao', []), D = doseLista();
          return `<p>Doses de hoje</p>
            ${D.length ? `<div class="cs-linha cs-quebra">${D.map(d => `<button type="button" class="cs-bt${L.includes(d.tok) ? ' on' : ''}" data-dose="${esc(d.tok)}">${esc(d.rotulo)}</button>`).join('')}</div>` : '<small>nenhum remédio cadastrado</small>'}
            <form class="cs-linha" data-form="remedio"><input name="nome" placeholder="remédio" class="cs-larga"><input name="horas" placeholder="08:00, 20:00" class="cs-curta"><button class="cs-bt">cadastrar</button></form>`;
        }
        case 'leitura':
          return `<p>Minutos de leitura · hoje ${dia('leitura', 0)} min</p><form class="cs-linha" data-form="leitura">
            <input name="v" type="number" min="1" max="600" step="5" placeholder="min"><button class="cs-bt">somar</button></form>`;
        case 'palavras': {
          const P = dia('palavras', []);
          return `<p>Palavras novas de hoje</p>
            ${P.length ? `<ul class="cs-lista">${P.map((p, i) => `<li><span><b>${esc(p.palavra)}</b>${p.sentido ? ` · ${esc(p.sentido)}` : ''}</span><button type="button" data-tira-palavra="${i}" aria-label="tirar">×</button></li>`).join('')}</ul>` : ''}
            <form class="cs-linha" data-form="palavra"><input name="palavra" placeholder="palavra" class="cs-curta"><input name="sentido" placeholder="sentido" class="cs-larga"><button class="cs-bt">guardar</button></form>`;
        }
        case 'habitos': {
          const H = estado.ler('cadastro.habitos', []), F = dia('habitos', []);
          return `<p>Hábitos de hoje</p>
            ${H.length ? `<div class="cs-linha cs-quebra">${H.map(h => `<button type="button" class="cs-bt${F.includes(h.id) ? ' on' : ''}" data-habito="${h.id}">${esc(h.nome)}</button>`).join('')}</div>` : '<small>nenhum hábito ainda</small>'}
            <form class="cs-linha" data-form="habito"><input name="nome" placeholder="novo hábito" class="cs-larga"><button class="cs-bt">criar</button></form>`;
        }
      }
      return '';
    }

    function desenhar() {
      const foco = document.activeElement && alvo.contains(document.activeElement) ? document.activeElement.name : null;
      alvo.innerHTML = `<div class="cs-faixa">${ITENS.map((it, i) => `
        <button type="button" class="cs-med cs-${it.id}${aberto === it.id ? ' on' : ''}" data-abre="${it.id}" style="--i:${i}" aria-expanded="${aberto === it.id}">
          <small>${esc(it.nome)}</small><b>${esc(valor(it.id))}</b>
        </button>`).join('')}</div>
        ${aberto ? `<div class="cs-balao" role="dialog" aria-label="${esc(ITENS.find(x => x.id === aberto).nome)}">
          <header><b>${esc(ITENS.find(x => x.id === aberto).nome)}</b><button type="button" class="cs-x" data-abre="${aberto}" aria-label="fechar">×</button></header>
          ${controle(aberto)}</div>` : ''}`;
      const balao = alvo.querySelector('.cs-balao');
      if (balao) {
        const bt = alvo.querySelector(`.cs-med[data-abre="${aberto}"]`);
        const x = bt.offsetLeft + bt.offsetWidth / 2 - balao.offsetWidth / 2;
        balao.style.left = `${Math.max(0, Math.min(alvo.clientWidth - balao.offsetWidth, x))}px`;
        const campo = (foco && balao.querySelector(`[name="${foco}"]`)) || balao.querySelector('input');
        if (campo) campo.focus();
      }
    }

    alvo.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || !alvo.contains(b)) return;
      const d = b.dataset;
      if (d.abre) { aberto = aberto === d.abre ? '' : d.abre; desenhar(); return; }
      if (d.humor) grava('humor', Number(d.humor) === dia('humor') ? undefined : Number(d.humor));
      else if (d.agua) grava('agua', Math.max(0, dia('agua', 0) + Number(d.agua)));
      else if (d.refeicao) muda('refeicoes', r => ({ ...r, [d.refeicao]: !r[d.refeicao] }), {});
      else if (d.dose) muda('medicacao', L => L.includes(d.dose) ? L.filter(t => t !== d.dose) : [...L, d.dose], []);
      else if (d.habito) muda('habitos', L => L.includes(d.habito) ? L.filter(t => t !== d.habito) : [...L, d.habito], []);
      else if (d.tiraGasto) muda('gastos', L => L.filter((_, i) => i !== Number(d.tiraGasto)), []);
      else if (d.tiraPalavra) muda('palavras', L => L.filter((_, i) => i !== Number(d.tiraPalavra)), []);
    });

    alvo.addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target, v = n => (f.elements[n] ? f.elements[n].value.trim() : '');
      const num = n => Number(v(n).replace(',', '.'));
      switch (f.dataset.form) {
        case 'sono': if (v('v')) grava('sono', num('v')); break;
        case 'movimento': if (num('v') > 0) grava('movimento', dia('movimento', 0) + num('v')); break;
        case 'leitura': if (num('v') > 0) grava('leitura', dia('leitura', 0) + num('v')); break;
        case 'gasto': if (num('valor') > 0) muda('gastos', L => [...L, { desc: v('desc'), valor: num('valor') }], []); break;
        case 'palavra': if (v('palavra')) muda('palavras', L => [...L, { palavra: v('palavra'), sentido: v('sentido') }], []); break;
        case 'habito': if (v('nome')) estado.mudar('cadastro.habitos', L => [...L, { id: estado.novoId('h'), nome: v('nome') }], []); break;
        case 'remedio': if (v('nome')) estado.mudar('cadastro.medicamentos', L => [...L, {
          id: estado.novoId('m'), nome: v('nome'), horas: v('horas').split(/[,;\s]+/).filter(h => /^\d{1,2}:\d{2}$/.test(h)),
        }], []); break;
      }
    });

    /* clique fora do casco fecha o balão */
    const fora = e => { if (aberto && e.target.isConnected && !alvo.contains(e.target)) { aberto = ''; desenhar(); } };
    document.addEventListener('click', fora);
    const sai = [estado.ouvir('dia', desenhar), estado.ouvir('cadastro', desenhar), tema.aoTrocar(desenhar)];
    desenhar();
    return { desmontar() { document.removeEventListener('click', fora); sai.forEach(f => f()); } };
  },
};
