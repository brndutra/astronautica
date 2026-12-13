/* Clepsidra (apelido: o mar, Mare Nostrum). Abre pelo mar do rodapé: a maré sobe, leva o barco para o alto
   e o conteúdo aparece dentro da água, como no app original. Três partes, cada uma no seu arquivo:
   · partes/navegacao.js   o dia na vertical (agenda, diário, marcos e o agora)
   · partes/rastreio.js    hábitos diários no mês e hábitos semanais
   · partes/programacao.js a grade semanal de blocos
   Abas, como no original: "Rastreio" mostra Navegação + Rastreio lado a lado; "Programação" mostra a grade.
   Dados: dia.<d>.agenda (somada aos compromissos fixos por agendaDoDia, nucleo/compromissos.js), dia.<d>.focos, dia.<d>.habitos, dia.<d>.chegada, dia.<d>.missao,
   cadastro.habitos, cadastro.habitosSemanais, semana.<segunda>.habitos. */
import { esc } from '../../nucleo/dom.js';
import { hoje } from '../../nucleo/datas.js';
import { fecharSobreposto } from '../../nucleo/modulos.js';
import { desloca, semana, alternar } from '../../nucleo/programacao.js';
import { navegacao } from './partes/navegacao.js';
import { rastreio } from './partes/rastreio.js';
import { programacao, INICIO, PX } from './partes/programacao.js';
import { min, hhmm, agoraMin } from './partes/comum.js';

const ABAS = [['rastreio', 'Rastreio'], ['programacao', 'Programação']];

export default {
  id: 'clepsidra',
  css: 'clepsidra.css',
  montar(alvo, { estado, tema }) {
    const ac = new AbortController();
    let aba = 'rastreio', dia = hoje(), mes = hoje().slice(0, 7), editor = null;

    function pinta() {
      const rolagem = alvo.querySelector('.mn-conteudo')?.scrollTop || 0;
      const conteudo = aba === 'rastreio'
        ? `<div class="mn-dupla">${navegacao({ estado, tema, dia })}${rastreio({ estado, mes })}</div>`
        : programacao({ estado, tema, dia, editor });
      alvo.innerHTML = `<div class="janela-fundo" data-fechar></div>
        <section class="janela mn" role="dialog" aria-modal="true" aria-label="Clepsidra"><div class="mn-ondas" aria-hidden="true"></div>
          <header class="mn-topo">
            <div class="mn-nome"><b>Clepsidra</b><small>mare nostrum</small></div>
            <div class="mn-abas" role="tablist">${ABAS.map(([id, nome]) => `<button type="button" role="tab" aria-selected="${aba === id}" data-mn-aba="${id}">${esc(nome)}</button>`).join('')}</div>
            <div class="mn-dia-nav"><button type="button" class="mn-btn" data-mn-passo="-1" aria-label="Dia anterior">‹</button>
              <input type="date" data-mn-data value="${esc(dia)}" aria-label="Dia"><button type="button" class="mn-btn" data-mn-passo="1" aria-label="Dia seguinte">›</button>
              ${dia !== hoje() ? '<button type="button" class="mn-btn" data-mn-hoje>hoje</button>' : ''}</div>
            <button type="button" class="janela-x" data-fechar aria-label="Fechar">×</button>
          </header>
          <div class="mn-conteudo">${conteudo}</div>
        </section>`;
      const c = alvo.querySelector('.mn-conteudo'); if (c) c.scrollTop = rolagem;
      alvo.querySelector('.mn-editor input[name=t]')?.focus();
    }
    const ocupado = () => alvo.contains(document.activeElement) && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

    function abrirEditor(d, col, inicio, bloco) {
      if (bloco) editor = { ...bloco, dia: d, col };
      else { const i = Math.max(INICIO, Math.min(23 * 60, inicio)); editor = { dia: d, col, i: hhmm(i), f: hhmm(Math.min(24 * 60 - 1, i + 60)), t: '', area: '' }; }
      pinta();
    }

    alvo.addEventListener('click', e => {
      const b = e.target.closest('button,[data-mn-dia-col],[data-fechar]');
      if (!b) return;
      if (b.hasAttribute('data-fechar')) { fecharSobreposto(); return; }
      const ds = b.dataset;
      if (ds.mnAba) { aba = ds.mnAba; editor = null; pinta(); return; }
      if (ds.mnPasso) { dia = desloca(dia, +ds.mnPasso); mes = dia.slice(0, 7); pinta(); return; }
      if (b.hasAttribute('data-mn-hoje')) { dia = hoje(); mes = dia.slice(0, 7); pinta(); return; }
      if (ds.mnMes) { const [a, m] = mes.split('-').map(Number), x = new Date(a, m - 1 + +ds.mnMes, 1); mes = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); pinta(); return; }
      if (ds.mnSemana) { dia = desloca(dia, +ds.mnSemana); editor = null; pinta(); return; }
      if (ds.mnHab) { estado.mudar('dia.' + ds.mnDia + '.habitos', L => alternar(L, ds.mnHab, b.getAttribute('aria-pressed') !== 'true'), []); return; }
      if (ds.mnSem) { estado.mudar('semana.' + ds.mnSeg + '.habitos', L => alternar(L, ds.mnSem, b.getAttribute('aria-pressed') !== 'true'), []); return; }
      if (ds.mnNovo) { const d = ds.mnNovo; abrirEditor(d, +ds.mnCol, d === hoje() ? Math.ceil(agoraMin() / 30) * 30 : 9 * 60); return; }
      if (ds.mnBloco) {
        const A = estado.ler('dia.' + ds.mnDia + '.agenda', []), x = A.find(a => a.id === ds.mnBloco);
        const col = semana(dia).indexOf(ds.mnDia); if (x) abrirEditor(ds.mnDia, col, 0, x); return;
      }
      if (b.hasAttribute('data-mn-cancelar')) { editor = null; pinta(); return; }
      if (b.hasAttribute('data-mn-excluir') && editor?.id) {
        if (confirm('Excluir este bloco?')) { const { dia: d, id } = editor; editor = null; estado.mudar('dia.' + d + '.agenda', L => L.filter(a => a.id !== id), []); pinta(); }
        return;
      }
      if (b.hasAttribute('data-mn-limpar')) {
        const dias = semana(dia), n = dias.reduce((s, d) => s + estado.ler('dia.' + d + '.agenda', []).length, 0);
        if (n && confirm('Limpar os ' + n + ' blocos desta semana? Não dá para desfazer.')) estado.transacao(s => { for (const d of dias) if (s.dia?.[d]) s.dia[d].agenda = []; }, 'dia');
        return;
      }
      if (b.hasAttribute('data-mn-missao')) {
        const atual = estado.ler('dia.' + hoje() + '.missao', ''), v = prompt('Missão do dia', atual);
        if (v !== null) estado.gravar('dia.' + hoje() + '.missao', v.trim());
        return;
      }
      if (ds.mnDiaCol && e.target === b) {
        /* toque num horário vazio da grade: cria um bloco começando ali (arredondado a 15 min) */
        const r = b.getBoundingClientRect(), m = INICIO + (e.clientY - r.top) / PX * 60;
        abrirEditor(ds.mnDiaCol, +ds.mnCol, Math.floor(m / 15) * 15);
      }
    }, { signal: ac.signal });

    alvo.addEventListener('change', e => {
      if (e.target.matches('[data-mn-data]') && e.target.value) { dia = e.target.value; mes = dia.slice(0, 7); editor = null; pinta(); }
    }, { signal: ac.signal });

    alvo.addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target, z = new FormData(f), tipo = f.dataset.mnForm;
      if (tipo === 'habito' || tipo === 'semanal') {
        const nome = String(z.get('nome') || '').trim(); if (!nome) return;
        const chave = tipo === 'habito' ? 'cadastro.habitos' : 'cadastro.habitosSemanais';
        estado.mudar(chave, L => L.some(h => h.nome.toLowerCase() === nome.toLowerCase()) ? L : [...L, { id: estado.novoId('h'), nome }], []);
        return;
      }
      if (tipo === 'bloco') {
        const t = String(z.get('t') || '').trim(), i = String(z.get('i')), fim = String(z.get('f')), d = String(z.get('dia')), id = String(z.get('id') || ''), area = String(z.get('area') || '');
        if (!t) return;
        if (min(i) >= min(fim)) { f.elements.f.setCustomValidity('O fim deve ser depois do início.'); f.elements.f.reportValidity(); return; }
        const item = { id: id || estado.novoId('a'), t, i, f: fim, ...(area ? { area } : {}) };
        estado.mudar('dia.' + d + '.agenda', L => id ? L.map(a => a.id === id ? { ...a, ...item, ...(area ? {} : { area: undefined }) } : a) : [...L, item], []);
        editor = null; pinta();
      }
    }, { signal: ac.signal });
    alvo.addEventListener('input', e => { if (e.target.name === 'f') e.target.setCustomValidity(''); }, { signal: ac.signal });
    alvo.addEventListener('keydown', e => { if (e.key === 'Escape' && editor) { e.stopPropagation(); e.preventDefault(); editor = null; pinta(); } }, { capture: true, signal: ac.signal });

    const repinta = () => { if (!ocupado()) pinta(); };
    const saidas = [estado.ouvir('dia', repinta), estado.ouvir('cadastro', repinta), estado.ouvir('semana', repinta), estado.ouvir('preferencias.compromissos', repinta)];
    const relogio = setInterval(repinta, 60000);
    pinta();
    return { desmontar() { ac.abort(); saidas.forEach(s => s()); clearInterval(relogio); } };
  },
};
