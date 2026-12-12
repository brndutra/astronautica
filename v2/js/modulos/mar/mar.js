/* Mar: a rota do dia em oito faixas de três horas, com a faixa de agora em destaque.
   Por ora só mostra as faixas; a programação do dia e o rodapé expansível entram na próxima etapa. */
import { esc } from '../../nucleo/dom.js';
import { hora } from '../../nucleo/datas.js';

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
  montar(alvo, { tema }) {
    function desenhar() {
      const d = new Date(), min = d.getHours() * 60 + d.getMinutes(), pct = Math.round(min / 14.4);
      const atual = Math.floor(d.getHours() / 3);
      alvo.innerHTML = `
        <div class="mar-caixa mar-rota"><span class="mar-med" aria-hidden="true"></span>
          <span><b>Rota da travessia</b><small>${pct}% do dia · resta ${100 - pct}%</small></span></div>
        <ol class="mar-faixas">${FAIXAS.map((f, i) => `
          <li class="${i < atual ? 'passou' : i === atual ? 'agora' : ''}">
            <small>${String(f.h).padStart(2, '0')}h · ${esc(tema.porTema(f.nome))}</small>
            <span>livre</span>
            ${i === atual ? `<i class="mar-agora" style="left:${((min - f.h * 60) / 180) * 100}%" title="agora, ${hora(d)}"></i>` : ''}
          </li>`).join('')}</ol>
        <div class="mar-caixa mar-vigia"><span><small>${esc(tema.porTema(VIGIA))} · próximo</small><b>nada programado</b></span></div>`;
    }
    desenhar();
    const t = setInterval(desenhar, 60000);
    const sai = tema.aoTrocar(desenhar);
    return { desmontar() { clearInterval(t); sai(); } };
  },
};
