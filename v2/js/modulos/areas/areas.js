/* Áreas: as cinco áreas da vida, cronometradas (regras em nucleo/areas.js). Mora no pé do Foco.
   Uma fileira de cinco botões coloridos: tocar liga, tocar em outra troca, tocar na ligada desliga.
   A ligada mostra o tempo correndo; as outras mostram o total de hoje.
   Embaixo, a faixa da semana (segunda a domingo), com a distribuição por área em cada dia;
   tocar nela abre o quadro com as horas por área e por dia. */
import {esc} from '../../nucleo/dom.js';
import {hoje, hora} from '../../nucleo/datas.js';
import {AREAS, area, tocar, normalizar, somar, semana, inicioDoDia, hm, relogio} from '../../nucleo/areas.js';
import {desloca} from '../../nucleo/programacao.js';

const LETRAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const NOMES_DIA = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const data = d => { const [, m, x] = d.split('-').map(Number); return x + ' ' + MESES[m - 1]; };

export default {
  id: 'areas',
  css: 'areas.css',
  montar(alvo, {estado}) {
    const ac = new AbortController();
    let dia = hoje();
    alvo.innerHTML = `<div class="ar-botoes" role="group" aria-label="Áreas da vida: tocar liga, troca ou desliga">${AREAS.map(a => `
        <button type="button" class="ar-bt" data-area="${a.id}" style="--ar:${a.cor}" aria-pressed="false"><span>${esc(a.curto)}</span><b></b></button>`).join('')}</div>
      <button type="button" class="ar-semana" popovertarget="ar-quadro" aria-label="Semana por área: abrir as horas por dia"></button>
      <div class="ar-quadro" id="ar-quadro" popover="auto" role="dialog" aria-label="Horas por área e por dia"></div>`;
    const faixa = alvo.querySelector('.ar-semana'), quadro = alvo.querySelector('.ar-quadro');

    const dados = () => normalizar(estado.ler('areas', {}));

    function botoes() {
      const A = dados(), agora = Date.now(), T = somar(A, inicioDoDia(hoje()), inicioDoDia(desloca(hoje(), 1)), agora);
      for (const b of alvo.querySelectorAll('.ar-bt')) {
        const a = area(b.dataset.area), on = A.ativa?.a === a.id, v = T[a.id] || 0;
        b.setAttribute('aria-pressed', String(on));
        b.querySelector('b').textContent = on ? relogio(agora - A.ativa.i) : v >= 6e4 ? hm(v) : '—';
        b.title = a.nome + (on ? ' · ligada desde ' + hora(new Date(A.ativa.i)) + ' (toque para desligar)' : ' (toque para ligar)') + (v >= 6e4 ? ' · hoje ' + hm(v) : '');
      }
    }

    function semanaHTML(S) {
      const max = Math.max(...S.dias.map(d => d.total), 1);
      return `<span class="ar-dias">${S.dias.map((d, i) => `
          <span class="ar-dia${d.dia === hoje() ? ' hoje' : ''}${d.dia > hoje() ? ' vem' : ''}"><span class="ar-col" aria-hidden="true">
            <span class="ar-pilha" style="height:${d.total ? Math.max(8, d.total / max * 100).toFixed(1) : 0}%">${AREAS.map(a => d.T[a.id] ? `<i style="flex:${d.T[a.id]};background:${a.cor}"></i>` : '').join('')}</span></span>
            <small aria-hidden="true">${LETRAS[i]}</small></span>`).join('')}</span>
        <span class="ar-rodape"><small>semana</small><b>${S.total >= 6e4 ? hm(S.total) : '—'}</b></span>`;
    }

    function quadroHTML(S) {
      const cel = v => v >= 6e4 ? hm(v) : '<span class="ar-zero">—</span>';
      return `<header><span><small>semana · ${esc(data(S.dias[0].dia))} a ${esc(data(S.dias[6].dia))}</small><b>Horas por área</b></span>
          <button type="button" popovertarget="ar-quadro" popovertargetaction="hide" aria-label="Fechar">×</button></header>
        <div class="ar-tabela"><table>
          <thead><tr><th scope="col"><span class="ar-sr">Área</span></th>${S.dias.map((d, i) => `<th scope="col"${d.dia === hoje() ? ' class="hoje"' : ''} title="${esc(data(d.dia))}">${NOMES_DIA[i]}</th>`).join('')}<th scope="col">total</th></tr></thead>
          <tbody>${AREAS.map(a => `<tr><th scope="row" style="--ar:${a.cor}"><i aria-hidden="true"></i>${esc(a.curto)}</th>${S.dias.map(d => `<td${d.dia === hoje() ? ' class="hoje"' : ''}>${cel(d.T[a.id] || 0)}</td>`).join('')}<td class="ar-t">${cel(S.T[a.id] || 0)}</td></tr>`).join('')}</tbody>
          <tfoot><tr><th scope="row">dia</th>${S.dias.map(d => `<td${d.dia === hoje() ? ' class="hoje"' : ''}>${cel(d.total)}</td>`).join('')}<td class="ar-t">${cel(S.total)}</td></tr></tfoot>
        </table></div>`;
    }

    function pinta() {
      const S = semana(dados(), hoje(), Date.now());
      botoes();
      faixa.innerHTML = semanaHTML(S);
      faixa.title = 'semana' + (S.total >= 6e4 ? ' · ' + hm(S.total) : '') + ' · toque para ver as horas por área e por dia';
      if (quadro.matches(':popover-open')) quadro.innerHTML = quadroHTML(S);
    }

    /* o quadro fica na camada de cima, junto da faixa: abaixo dela se couber, senão acima */
    function posiciona() {
      const r = faixa.getBoundingClientRect(), W = quadro.offsetWidth, H = quadro.offsetHeight;
      quadro.style.left = Math.max(10, Math.min(innerWidth - W - 10, r.left + r.width / 2 - W / 2)) + 'px';
      quadro.style.top = (r.bottom + 8 + H <= innerHeight - 10 ? r.bottom + 8 : Math.max(10, r.top - H - 8)) + 'px';
    }
    quadro.addEventListener('beforetoggle', e => { if (e.newState === 'open') quadro.innerHTML = quadroHTML(semana(dados(), hoje(), Date.now())); }, {signal: ac.signal});
    quadro.addEventListener('toggle', e => { if (e.newState === 'open') posiciona(); }, {signal: ac.signal});
    addEventListener('resize', () => { if (quadro.matches(':popover-open')) posiciona(); }, {signal: ac.signal});

    alvo.addEventListener('click', e => {
      const b = e.target.closest('.ar-bt');
      if (b) estado.transacao(d => { d.areas = tocar(d.areas, b.dataset.area, Date.now()); }, 'areas');
    }, {signal: ac.signal});

    const sai = estado.ouvir('areas', pinta);
    let n = 0;
    const t = setInterval(() => {
      if (dia !== hoje() || ++n >= 30) { dia = hoje(); n = 0; pinta(); return; }
      if (dados().ativa) botoes();
    }, 1000);
    pinta();
    return {desmontar() { ac.abort(); sai(); clearInterval(t); if (quadro.matches(':popover-open')) quadro.hidePopover(); }};
  },
};
