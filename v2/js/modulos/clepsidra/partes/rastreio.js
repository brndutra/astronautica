/* Clepsidra · Rastreio: os hábitos diários no mês inteiro (tocar na célula marca o dia)
   e os hábitos semanais, semana a semana do mês. */
import { esc } from '../../../nucleo/dom.js';
import { hoje, chaveDia } from '../../../nucleo/datas.js';
import { semana } from '../../../nucleo/programacao.js';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export function rastreio({ estado, mes }) {
  const [ano, m] = mes.split('-').map(Number), nDias = new Date(ano, m, 0).getDate(), hj = hoje();
  const dias = Array.from({ length: nDias }, (_, i) => chaveDia(new Date(ano, m - 1, i + 1)));
  const H = estado.ler('cadastro.habitos', []);
  const feitos = Object.fromEntries(dias.map(d => [d, estado.ler('dia.' + d + '.habitos', [])]));
  const corridos = dias.filter(d => d <= hj);
  const marcacoes = corridos.reduce((s, d) => s + H.filter(h => feitos[d].includes(h.id)).length, 0);
  const pctMes = H.length && corridos.length ? Math.round(marcacoes / (H.length * corridos.length) * 100) : 0;
  const cheios = corridos.filter(d => H.length && H.every(h => feitos[d].includes(h.id))).length;
  let melhor = 0, atual = 0; for (const d of corridos) { if (H.length && H.every(h => feitos[d].includes(h.id))) { atual++; melhor = Math.max(melhor, atual); } else atual = 0; }

  const linhas = H.map(h => {
    const n = corridos.filter(d => feitos[d].includes(h.id)).length;
    return `<tr><th scope="row"><i style="--c:${h.cor || '#c9a66b'}"></i>${esc(h.nome)}</th>${dias.map(d => {
      const ok = feitos[d].includes(h.id), fut = d > hj;
      return `<td class="${d === hj ? 'hoje' : ''}${fut ? ' fut' : ''}"><button type="button" data-mn-hab="${esc(h.id)}" data-mn-dia="${d}" aria-pressed="${ok}" aria-label="${esc(h.nome)} em ${d.slice(8)}/${d.slice(5, 7)}" ${fut ? 'disabled' : ''}>${ok ? '✓' : ''}</button></td>`;
    }).join('')}<td class="mn-pct">${n}/${corridos.length} · ${corridos.length ? Math.round(n / corridos.length * 100) : 0}%</td></tr>`;
  }).join('');
  const rodape = `<tr class="mn-dia"><th>dia</th>${dias.map(d => { const n = H.filter(h => feitos[d].includes(h.id)).length; return `<td>${d <= hj && H.length ? (n ? n : '·') : ''}</td>`; }).join('')}<td></td></tr>`;

  /* hábitos semanais: as semanas (segunda a domingo) que tocam o mês */
  const HS = estado.ler('cadastro.habitosSemanais', []);
  const segundas = [...new Set(dias.map(d => semana(d)[0]))];
  const semanais = HS.map(h => `<li><span>${esc(h.nome)}</span><div class="mn-aneis">${segundas.map((s, i) => {
    const ok = estado.ler('semana.' + s + '.habitos', []).includes(h.id);
    return `<button type="button" class="mn-anel${ok ? ' ok' : ''}" data-mn-sem="${esc(h.id)}" data-mn-seg="${s}" aria-pressed="${ok}" aria-label="${esc(h.nome)} na semana ${i + 1}"><small>sem ${i + 1}</small></button>`;
  }).join('')}</div></li>`).join('');

  return `<section class="mn-painel mn-rastreio" aria-label="Rastreio de hábitos">
    <header class="mn-cab mn-cab-linha"><h2>Rastreio</h2>
      <div class="mn-nav"><button type="button" class="mn-btn" data-mn-mes="-1" aria-label="Mês anterior">‹</button><button type="button" class="mn-btn" data-mn-mes="1" aria-label="Mês seguinte">›</button></div>
      <strong class="mn-mes">${MESES[m - 1]} ${ano}</strong>
      <dl class="mn-metricas"><div><dt>do mês</dt><dd>${pctMes}%</dd></div><div><dt>marcações</dt><dd>${marcacoes}</dd></div><div><dt>dias 100%</dt><dd>${cheios}</dd></div><div><dt>melhor sequência</dt><dd>${melhor}</dd></div></dl></header>
    <form class="mn-incluir" data-mn-form="habito"><input name="nome" placeholder="novo hábito diário (ex.: 20 min de leitura, academia, sem tela às 22h)" aria-label="Novo hábito diário" required maxlength="80"><button class="mn-btn ouro">incluir hábito</button></form>
    <div class="mn-tabela"><table><thead><tr><th>Hábito</th>${dias.map((d, i) => `<th class="${d === hj ? 'hoje' : ''}">${i + 1}</th>`).join('')}<th>%</th></tr></thead>
      <tbody>${linhas || `<tr><td class="mn-vazio" colspan="${nDias + 2}">Nenhum hábito diário ainda. Inclua o primeiro acima.</td></tr>`}${H.length ? rodape : ''}</tbody></table></div>
    <section class="mn-semanais"><h3 class="mn-k">hábitos semanais</h3>
      ${HS.length ? `<ul>${semanais}</ul>` : '<p class="mn-vazio">Nenhum hábito semanal cadastrado. Adicione um hábito para acompanhar sua realização.</p>'}
      <form class="mn-incluir" data-mn-form="semanal"><span class="mn-k">hábito semanal</span><input name="nome" placeholder="novo hábito semanal (ex.: faxina do quarto, ligar para a família)" aria-label="Novo hábito semanal" required maxlength="80"><button class="mn-btn ouro">incluir</button></form>
    </section>
  </section>`;
}
