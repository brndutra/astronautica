/* Clepsidra · Programação: a grade semanal (segunda a domingo). Cada bloco é um item da agenda do dia
   (dia.<d>.agenda: {id, t, i, f, area}). Tocar num horário vazio abre o formulário já com a hora;
   tocar num bloco abre o mesmo formulário para editar ou excluir. Os compromissos fixos (nucleo/compromissos.js)
   entram como blocos tracejados, só de leitura; os prazos de dia inteiro aparecem como "⚑ n prazos" no cabeçalho do dia. */
import { esc } from '../../../nucleo/dom.js';
import { hoje } from '../../../nucleo/datas.js';
import { semana } from '../../../nucleo/programacao.js';
import { agendaDoDia } from '../../../nucleo/compromissos.js';
import { min, hhmm, agoraMin, AREAS, corDaArea, MARCOS } from './comum.js';

export const INICIO = 5 * 60, FIM = 24 * 60, PX = 46; /* a grade vai das 05h às 24h, 46 px por hora */
const ROT = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const y = m => ((Math.max(INICIO, Math.min(FIM, m)) - INICIO) / 60 * PX).toFixed(1);

export function formulario(ed) {
  if (!ed) return '';
  return `<form class="mn-editor" data-mn-form="bloco" style="--y:${y(min(ed.i))}px;--x:${Math.min(ed.col, 5)}" aria-label="${ed.id ? 'Editar bloco' : 'Novo bloco'}">
    <input type="hidden" name="dia" value="${esc(ed.dia)}"><input type="hidden" name="id" value="${esc(ed.id || '')}">
    <input name="t" value="${esc(ed.t || '')}" placeholder="Bloco ou compromisso" aria-label="Título" required maxlength="120">
    <div><input type="time" name="i" value="${esc(ed.i)}" aria-label="Início" required><input type="time" name="f" value="${esc(ed.f)}" aria-label="Fim" required></div>
    <select name="area" aria-label="Área"><option value="">sem área</option>${AREAS.map(a => `<option value="${a.id}" ${ed.area === a.id ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select>
    <div class="mn-editor-botoes"><button class="mn-btn ouro">${ed.id ? 'Salvar' : 'Criar'}</button>${ed.id ? '<button type="button" class="mn-btn" data-mn-excluir>Excluir</button>' : ''}<button type="button" class="mn-btn" data-mn-cancelar>Cancelar</button></div>
  </form>`;
}

export function programacao({ estado, tema, dia, editor }) {
  const dias = semana(dia), hj = hoje(), agora = agoraMin();
  const missao = estado.ler('dia.' + hj + '.missao', '');
  const horas = []; for (let h = INICIO / 60; h <= 24; h++) horas.push(h);
  const eixo = horas.map(h => { const m = MARCOS.find(x => x.h === h);
    return `<span class="mn-eixo-h${m ? ' marco' : ''}" style="top:${y(h * 60)}px">${m ? `<b>◆ ${String(h).padStart(2, '0')}:00</b><small>${esc(tema.porTema(m.nome))}</small>` : String(h).padStart(2, '0')}</span>`; }).join('');
  const colunas = dias.map((d, c) => {
    const A = agendaDoDia(estado, d).blocos;
    const fim = d < hj;
    const pos = (a, h) => `top:${y(min(a.i))}px;height:${Math.max(18, (Math.min(FIM, min(a.f)) - Math.max(INICIO, min(a.i))) / 60 * PX - 2).toFixed(1)}px;--area:${corDaArea(a.area)}`;
    return `<div class="mn-dia-col${d === hj ? ' hoje' : ''}${fim ? ' passado' : ''}" data-mn-col="${c}" data-mn-dia-col="${d}">
      ${A.map(a => a.gerado
        ? `<div class="mn-gbloco gerado" style="${pos(a)}" title="${esc(a.i + '–' + a.f + ' · ' + a.t + (a.loc ? ' · ' + a.loc : '') + ' · fixo (' + (a.tipo === 'gabinete' ? 'gabinete' : 'rotina pessoal') + ')')}"><b>${esc(a.i)}</b> ${esc(a.t)}</div>`
        : `<button type="button" class="mn-gbloco" data-mn-bloco="${esc(a.id)}" data-mn-dia="${d}" style="${pos(a)}"><b>${esc(a.i)}</b> ${esc(a.t)}</button>`).join('')}
      ${d === hj && agora >= INICIO ? `<i class="mn-gagora" style="top:${y(agora)}px"></i>` : ''}
    </div>`;
  }).join('');
  const cabs = dias.map((d, c) => {
    const n = estado.ler('dia.' + d + '.agenda', []).length, P = agendaDoDia(estado, d).prazos;
    return `<div class="mn-dia-cab${d === hj ? ' hoje' : ''}"><small>${ROT[c]}${d === hj ? ' · hoje' : ''}</small><b>${Number(d.slice(8))}</b>
      <em>${n ? n + (n === 1 ? ' bloco' : ' blocos') : '&nbsp;'}</em>${P.length ? `<span class="mn-cab-prazos" title="${esc(P.map(p => p.t).join('\n'))}">⚑ ${P.length} ${P.length === 1 ? 'prazo' : 'prazos'}</span>` : ''}<button type="button" class="mn-btn mn-incluir-dia${d === hj ? ' ouro' : ''}" data-mn-novo="${d}" data-mn-col="${c}">+ incluir</button></div>`;
  }).join('');

  return `<section class="mn-painel mn-programacao" aria-label="Programação da semana">
    <header class="mn-cab mn-cab-linha"><h2>Grade semanal</h2><span class="mn-k mn-dica">clique num horário vazio para criar um bloco</span>
      <div class="mn-nav"><button type="button" class="mn-btn" data-mn-semana="-7" aria-label="Semana anterior">‹</button>
        <strong class="mn-mes">${esc(dias[0].slice(8) + '/' + dias[0].slice(5, 7) + ' – ' + dias[6].slice(8) + '/' + dias[6].slice(5, 7))}</strong>
        <button type="button" class="mn-btn" data-mn-semana="7" aria-label="Semana seguinte">›</button></div>
      <button type="button" class="mn-btn ouro" data-mn-missao title="${esc(missao || 'Escrever a missão do dia')}">missão do dia${missao ? ' ✓' : ''}</button>
      <button type="button" class="mn-btn escuro" data-mn-limpar>limpar semana</button></header>
    ${missao ? `<p class="mn-missao"><span class="mn-k">missão de hoje</span> ${esc(missao)}</p>` : ''}
    <div class="mn-grade" style="--altura:${((FIM - INICIO) / 60 * PX).toFixed(0)}px">
      <div class="mn-canto"></div>${cabs}
      <div class="mn-eixo">${eixo}</div>${colunas}
      ${formulario(editor)}
    </div>
  </section>`;
}
