/* Mar: a rota do dia em oito faixas de três horas, em ondas, com a corrente do dia e o barco no ponto de agora.
   Visual único em todos os temas (o mar do Hotel Valhala); só os nomes das faixas mudam com o tema.
   A faixa das 6h abre a Alvorada (o ritual da manhã).
   A programação do dia e o rodapé expansível entram na próxima etapa. */
import { esc } from '../../nucleo/dom.js';
import { hora, hoje } from '../../nucleo/datas.js';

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
const VIGIA = { acampamento: 'Vigia de Linceu', valhala: 'Vigia de Heimdall', egito: 'Vigia de Hórus' };

export default {
  id: 'mar',
  css: 'mar.css',
  montar(alvo, { tema, estado, abrir }) {
    function desenhar() {
      const d = new Date(), min = d.getHours() * 60 + d.getMinutes();
      const pct = (min / 1440) * 100, atual = Math.floor(d.getHours() / 3);const agenda=estado.ler('dia.'+hoje()+'.agenda',[]).sort((a,b)=>a.i.localeCompare(b.i)),prox=agenda.find(a=>a.i>hora(d));const minuto=t=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
      alvo.innerHTML = `<i class="mar-espuma" aria-hidden="true"></i>
        <button type="button" data-clepsidra class="mar-caixa"><i class="mar-ic mar-bussola" aria-hidden="true"></i>
          <span><b>Clepsidra · abrir</b><small>${Math.round(pct)}% do dia · resta ${100 - Math.round(pct)}%</small></span></button>
        <div class="mar-rota">
          <ol class="mar-faixas">${FAIXAS.map((f, i) => `
            <li class="${i < atual ? 'passou' : i === atual ? 'agora' : 'vem'}">
              ${f.h === 6 ? `<button type="button" class="mar-alv" data-alvorada title="ritual da manhã"><small>${String(f.h).padStart(2, '0')}h · ${esc(tema.porTema(f.nome))}${estado.ler('dia.' + hoje() + '.alvorada.fim', '') ? ' ✓' : ' ↗'}</small></button>` : `<small>${String(f.h).padStart(2, '0')}h · ${esc(tema.porTema(f.nome))}</small>`}
              <span>${esc(agenda.filter(a=>minuto(a.i)<(f.h+3)*60&&minuto(a.f)>f.h*60).map(a=>a.t).join(' · ')||'livre')}</span>
            </li>`).join('')}</ol>
          <div class="mar-corrente" style="--agora:${pct.toFixed(2)}%">
            <i class="mar-barco" title="agora, ${hora(d)}"></i>
          </div>
        </div><button type="button" class="mar-mobile" data-clepsidra>Abrir Clepsidra</button>
        <div class="mar-caixa"><i class="mar-ic mar-ancora" aria-hidden="true"></i>
          <span><small>${esc(tema.porTema(VIGIA))} · próximo</small><b>${esc(prox?prox.i+' · '+prox.t:'nada programado')}</b></span></div>`;
    }
    const ac=new AbortController();alvo.addEventListener('click',e=>{if(e.target.closest('[data-clepsidra]'))abrir('clepsidra');if(e.target.closest('[data-alvorada]'))abrir('alvorada');},{signal:ac.signal});
    desenhar();
    const t = setInterval(desenhar, 60000);
    const sai = tema.aoTrocar(desenhar),s2=estado.ouvir('dia',desenhar);
    return { desmontar() { ac.abort();clearInterval(t); sai();s2(); } };
  },
};
