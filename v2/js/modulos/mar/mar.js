/* Mar: a rota do dia em oito faixas de três horas, em ondas, com a corrente do dia e o barco no ponto de agora.
   Visual único em todos os temas (o mar do Hotel Valhala); só os nomes das faixas mudam com o tema.
   A faixa das 6h abre a Alvorada (o ritual da manhã); a das 21h, a Fogueira (o ritual da noite).
   Cheguei: de segunda a sexta, antes da chegada, um botão ao lado do barco de agora marca a hora (dia.<d>.chegada);
   depois, a bandeira fica na hora da chegada. Sem missão do dia (dia.<d>.missao, a mesma da Alvorada), abre um
   balão para escrevê-la; tocar na bandeira reabre o balão. O Cheguei também liga o Gabinete (nucleo/areas.js), na mesma gravação.
   A área da vida ligada aparece como a flâmula do barco de agora, na cor da área.
   A agenda do dia (faixas e o próximo do Vigia) vem de agendaDoDia (nucleo/compromissos.js): o programado mais os
   compromissos fixos; os prazos de dia inteiro ficam na linha "prazos de hoje", acima das faixas, sem ocupar hora.
   O rodapé expansível entra na próxima etapa. */
import { esc } from '../../nucleo/dom.js';
import { hora, hoje } from '../../nucleo/datas.js';
import { cheguei, normalizar, area, hm } from '../../nucleo/areas.js';
import { agendaDoDia } from '../../nucleo/compromissos.js';

const FAIXAS = [
  { h: 0, nome: { acampamento: 'Madrugada', valhala: 'Madrugada', egito: 'Madrugada' } },
  { h: 3, nome: { acampamento: 'Madrugada', valhala: 'Madrugada', egito: 'Madrugada' } },
  { h: 6, nome: { acampamento: 'Alvorada', valhala: 'Despertar', egito: 'Nascer de Rá' } },
  { h: 9, nome: { acampamento: 'Treinos', valhala: 'Treinos', egito: 'Treinos' } },
  { h: 12, nome: { acampamento: 'Refeitório', valhala: 'Salão do banquete', egito: 'Terraço' } },
  { h: 15, nome: { acampamento: 'Arena', valhala: 'Arena', egito: 'Arena' } },
  { h: 18, nome: { acampamento: 'Jantar', valhala: 'Jantar', egito: 'Jantar' } },
  { h: 21, nome: { acampamento: 'Fogueira', valhala: 'Fogueira', egito: 'Braseiro' } },
];
const BANDEIRA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 15V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M4.8 2.6h8l-2.2 2.9 2.2 2.9h-8z" fill="currentColor"/></svg>';
const VIGIA = { acampamento: 'Vigia de Linceu', valhala: 'Vigia de Heimdall', egito: 'Vigia de Hórus' };

export default {
  id: 'mar',
  css: 'mar.css',
  montar(alvo, { tema, estado, abrir }) {
    let balao = false;
    const pctDe = t => { const [h, m] = String(t).split(':').map(Number); return (h * 60 + (m || 0)) / 14.4; };
    function marco(pct) {
      const D = estado.ler('dia.' + hoje(), {}) || {}, w = new Date().getDay();
      if (D.chegada) { const t = 'chegada ' + D.chegada + (D.missao ? ' · missão: ' + D.missao : ' · toque para escrever a missão do dia');
        return `<button type="button" class="mar-ch ok${D.missao ? '' : ' sem-m'}" data-cheguei-ver style="--em:${pctDe(D.chegada).toFixed(2)}%" title="${esc(t)}" aria-label="${esc(t)}">${BANDEIRA}<b>${esc(D.chegada)}</b></button>`; }
      if (w < 1 || w > 5) return '';
      return `<button type="button" class="mar-ch vai" data-cheguei style="--em:${pct.toFixed(2)}%" title="marca a hora da chegada ao gabinete">${BANDEIRA}<b>cheguei</b></button>`;
    }
    function balaoHTML() {
      const D = estado.ler('dia.' + hoje(), {}) || {};
      return `<div class="mar-balao" popover="manual" role="dialog" aria-label="Missão do dia"><small>missão do dia · chegada ${esc(D.chegada || hora())}</small>
        <b>Qual é a única coisa que, feita hoje, faz o dia valer?</b><input data-missao maxlength="140" placeholder="uma frase, com um verbo no começo" value="${esc(D.missao || '')}">
        <span><button type="button" data-balao-sai>depois</button><button type="button" class="ok" data-balao-ok>guardar</button></span></div>`;
    }
    function abreBalao() {
      balao = true; desenhar();
      const b = alvo.querySelector('.mar-balao'), m = alvo.querySelector('.mar-ch');
      if (!b || !b.showPopover) return;
      b.showPopover();
      const r = m ? m.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: innerHeight - 100 }, W = b.offsetWidth;
      b.style.left = Math.max(10, Math.min(innerWidth - W - 10, r.left + r.width / 2 - W / 2)) + 'px';
      b.style.top = Math.max(10, r.top - b.offsetHeight - 12) + 'px';
      const i = b.querySelector('input'); i.focus(); i.select();
    }
    function fechaBalao(guarda) {
      const i = alvo.querySelector('.mar-balao [data-missao]');
      if (guarda && i) estado.gravar('dia.' + hoje() + '.missao', i.value.trim());
      balao = false; desenhar();
    }
    const redesenha = () => { if (!balao) desenhar(); };
    /* a flâmula da área ligada, no mastro do barco de agora */
    function flamula() {
      const at = normalizar(estado.ler('areas', {})).ativa, a = at && area(at.a);
      if (!a) return '';
      const t = a.nome + ' ligada desde ' + hora(new Date(at.i)) + ' · ' + hm(Date.now() - at.i);
      return `<i class="mar-area" role="img" style="--ar:${a.cor}" title="${esc(t)}" aria-label="${esc(t)}"><b>${esc(a.curto)}</b></i>`;
    }
    function desenhar() {
      const d = new Date(), min = d.getHours() * 60 + d.getMinutes();
      const pct = (min / 1440) * 100, atual = Math.floor(d.getHours() / 3);const {blocos:agenda,prazos}=agendaDoDia(estado,hoje()),prox=agenda.find(a=>a.i>hora(d));const minuto=t=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
      const naFaixa=f=>agenda.filter(a=>minuto(a.i)<(f.h+3)*60&&minuto(a.f)>f.h*60);
      alvo.innerHTML = `<i class="mar-espuma" aria-hidden="true"></i>
        <button type="button" data-clepsidra class="mar-caixa"><i class="mar-ic mar-bussola" aria-hidden="true"></i>
          <span><b>Clepsidra · abrir</b><small>${Math.round(pct)}% do dia · resta ${100 - Math.round(pct)}%</small></span></button>
        <div class="mar-rota">${prazos.length?`
          <p class="mar-prazos" title="${esc(prazos.map(p=>p.t).join('\n'))}">${BANDEIRA}<small>prazos de hoje</small><span>${esc(prazos.map(p=>p.t).join(' · '))}</span></p>`:''}
          <ol class="mar-faixas">${FAIXAS.map((f, i) => `
            <li class="${i < atual ? 'passou' : i === atual ? 'agora' : 'vem'}">
              ${f.h === 6 ? `<button type="button" class="mar-alv" data-alvorada title="ritual da manhã"><small>${String(f.h).padStart(2, '0')}h · ${esc(tema.porTema(f.nome))}${estado.ler('dia.' + hoje() + '.alvorada.fim', '') ? ' ✓' : ' ↗'}</small></button>` : f.h === 21 ? `<button type="button" class="mar-alv" data-fogueira title="ritual da noite"><small>21h · ${esc(tema.porTema(f.nome))}${estado.ler('dia.' + hoje() + '.fogueira.fim', '') ? ' ✓' : ' ↗'}</small></button>` : `<small>${String(f.h).padStart(2, '0')}h · ${esc(tema.porTema(f.nome))}</small>`}
              <span title="${esc(naFaixa(f).map(a=>a.i+'–'+a.f+' · '+a.t).join('\n'))}">${esc(naFaixa(f).map(a=>a.t).join(' · ')||'livre')}</span>
            </li>`).join('')}</ol>
          <div class="mar-corrente" style="--agora:${pct.toFixed(2)}%">
            <i class="mar-barco" title="agora, ${hora(d)}"></i>${flamula()}${marco(pct)}
          </div>
        </div><button type="button" class="mar-mobile" data-clepsidra>Abrir Clepsidra</button>
        <div class="mar-caixa"><i class="mar-ic mar-ancora" aria-hidden="true"></i>
          <span><small>${esc(tema.porTema(VIGIA))} · próximo</small><b>${esc(prox?prox.i+' · '+prox.t:'nada programado')}</b></span></div>${balao ? balaoHTML() : ''}`;
    }
    const ac=new AbortController();alvo.addEventListener('click',e=>{if(e.target.closest('[data-clepsidra]'))abrir('clepsidra');if(e.target.closest('[data-alvorada]'))abrir('alvorada');if(e.target.closest('[data-fogueira]'))abrir('fogueira');
      if (e.target.closest('[data-cheguei]')) { const D = estado.ler('dia.' + hoje(), {}) || {}; balao = true; estado.transacao(d => cheguei(d, hoje(), hora(), Date.now()), ['dia.' + hoje() + '.chegada', 'areas']); balao = false; if (D.missao) desenhar(); else abreBalao(); return; }
      if (e.target.closest('[data-cheguei-ver]')) { if (balao) fechaBalao(false); else abreBalao(); return; }
      if (e.target.closest('[data-balao-ok]')) return fechaBalao(true);
      if (e.target.closest('[data-balao-sai]')) return fechaBalao(false);},{signal:ac.signal});
    document.addEventListener('click', e => { if (balao && e.target.isConnected && !e.target.closest('.m-mar .mar-balao, .m-mar .mar-ch')) fechaBalao(false); }, { signal: ac.signal });
    alvo.addEventListener('keydown', e => { if (!e.target.matches('.mar-balao [data-missao]')) return; if (e.key === 'Enter') { e.preventDefault(); fechaBalao(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechaBalao(false); } }, { signal: ac.signal });
    desenhar();
    const t = setInterval(redesenha, 60000);
    const sai = tema.aoTrocar(redesenha),s2=estado.ouvir('dia',redesenha),s3=estado.ouvir('areas',redesenha),s4=estado.ouvir('preferencias.compromissos',redesenha);
    return { desmontar() { ac.abort();clearInterval(t); sai();s2();s3();s4(); } };
  },
};
