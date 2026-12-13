/* Clepsidra · Navegação: o instrumento de bordo na vertical. O dia corre de 00h (alto) a 24h (base).
   Três faixas: Agenda (blocos do dia, com os compromissos fixos de nucleo/compromissos.js; os prazos de dia inteiro
   ficam numa lista acima), Diário (focos realizados e a chegada) e Marcos (as faixas do mar).
   A linha vermelha é o agora. */
import { esc } from '../../../nucleo/dom.js';
import { hoje } from '../../../nucleo/datas.js';
import { agendaDoDia } from '../../../nucleo/compromissos.js';
import { min, hhmm, horaDe, agoraMin, AREAS, corDaArea, MARCOS } from './comum.js';

const pct = m => Math.max(0, Math.min(100, m / 14.4)).toFixed(3);

export function navegacao({ estado, tema, dia }) {
  const D = estado.ler('dia.' + dia, {});
  const { blocos: A, prazos } = agendaDoDia(estado, dia);
  const F = (D.focos || []).filter(x => x.inicio && x.fim);
  const planejado = A.reduce((s, a) => s + Math.max(0, min(a.f) - min(a.i)), 0);
  const registrado = (D.focos || []).reduce((s, x) => s + (+x.min || 0), 0);
  const ehHoje = dia === hoje(), agora = agoraMin();

  /* blocos que se sobrepõem dividem a largura (raias) */
  const raias = []; const pos = A.map(a => {
    let r = raias.findIndex(fim => fim <= min(a.i)); if (r < 0) { r = raias.length; raias.push(0); } raias[r] = min(a.f); return r;
  });
  const nr = Math.max(1, raias.length);
  const agenda = A.map((a, k) => `<div class="mn-bloco${a.gerado ? ' gerado' : ''}" style="top:${pct(min(a.i))}%;height:max(16px,${(Math.max(15, min(a.f) - min(a.i)) / 14.4).toFixed(3)}%);left:calc(${(pos[k] / nr * 100).toFixed(2)}% + 3px);width:calc(${(100 / nr).toFixed(2)}% - 6px);--area:${corDaArea(a.area)}" title="${esc(a.i + '–' + a.f + ' · ' + a.t)}"><span>${esc(a.t)}</span></div>`).join('');
  const diario = F.map(x => { const i = horaDe(x.inicio), f = horaDe(x.fim) || 1440; return `<div class="mn-feito" style="top:${pct(i)}%;height:max(6px,${((f - i) / 14.4).toFixed(3)}%)" title="${esc(hhmm(i) + '–' + hhmm(f) + ' · ' + (x.titulo || 'foco'))}"></div>`; }).join('')
    + (D.chegada ? `<div class="mn-chegada" style="top:${pct(min(D.chegada))}%" title="Chegada ${esc(D.chegada)}"><b>⚑ ${esc(D.chegada)}</b></div>` : '');
  const marcos = MARCOS.map(m => `<div class="mn-marco" style="top:${pct(m.h * 60)}%"><b>${String(m.h).padStart(2, '0')}:00</b> ${esc(tema.porTema(m.nome))} · ${esc(m.nota)}</div>`).join('');
  const horas = [0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => `<span class="mn-h" style="top:${pct(h * 60)}%">${String(h).padStart(2, '0')}</span>`).join('');
  const prox = ehHoje ? A.find(a => min(a.f) > agora) : null;
  const usadas = new Set(A.map(a => a.area).filter(Boolean));

  return `<section class="mn-painel mn-clepsidra" aria-label="Navegação do dia">
    <header class="mn-cab"><i class="mn-relogio" aria-hidden="true"></i><div><small class="mn-k">instrumento de bordo</small><h2>Navegação</h2>
      <p class="mn-mono">${A.length} na agenda · ${(planejado / 60).toFixed(1).replace('.', ',')} h planejadas · ${(registrado / 60).toFixed(1).replace('.', ',')} h registradas</p></div></header>
    <div class="mn-areas">${AREAS.map(a => `<span class="mn-area${usadas.has(a.id) ? ' usada' : ''}" style="--area:${a.cor}">${esc(a.nome)}</span>`).join('')}</div>
    ${prazos.length ? `<ul class="mn-prazos" aria-label="Prazos do dia"><li class="mn-k">prazos do dia</li>${prazos.map(p => `<li>⚑ ${esc(p.t)}</li>`).join('')}</ul>` : ''}
    <div class="mn-vert">
      <div class="mn-cols"><b>agenda</b><b>diário</b><b>marcos</b></div>
      <div class="mn-corpo">${horas}
        <div class="mn-col mn-agenda">${agenda || '<em class="mn-vazio">nada na agenda</em>'}</div>
        <div class="mn-col mn-diario">${diario || '<em class="mn-vazio">nada no diário</em>'}</div>
        <div class="mn-col mn-marcos">${marcos}</div>
        ${ehHoje ? `<div class="mn-agora" style="top:${pct(agora)}%"><b>${hhmm(agora)}</b></div>` : ''}
      </div>
    </div>
    <footer class="mn-rodape"><span class="mn-mono">${prox ? 'Próximo · ' + esc(prox.i) + ' · ' + esc(prox.t) : ehHoje ? 'Nada mais na agenda de hoje' : 'Dia ' + esc(dia.slice(8) + '/' + dia.slice(5, 7))}</span>
      <button type="button" class="mn-btn" data-mn-aba="programacao">Programar</button></footer>
  </section>`;
}
