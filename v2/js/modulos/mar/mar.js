/* Mar: a rota do dia em oito faixas de três horas, em ondas, com a corrente do dia e o barco no ponto de agora.
   Visual único em todos os temas (o mar do Hotel Valhala); só os nomes das faixas mudam com o tema.
   A programação do dia e o rodapé expansível entram na próxima etapa. */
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
      const d = new Date(), min = d.getHours() * 60 + d.getMinutes();
      const pct = (min / 1440) * 100, atual = Math.floor(d.getHours() / 3);
      alvo.innerHTML = `<i class="mar-espuma" aria-hidden="true"></i>
        <div class="mar-caixa"><i class="mar-ic mar-bussola" aria-hidden="true"></i>
          <span><b>Travessia</b><small>${Math.round(pct)}% do dia · resta ${100 - Math.round(pct)}%</small></span></div>
        <div class="mar-rota">
          <ol class="mar-faixas">${FAIXAS.map((f, i) => `
            <li class="${i < atual ? 'passou' : i === atual ? 'agora' : 'vem'}">
              <small>${String(f.h).padStart(2, '0')}h · ${esc(tema.porTema(f.nome))}</small>
              <span>livre</span>
            </li>`).join('')}</ol>
          <div class="mar-corrente" style="--agora:${pct.toFixed(2)}%">
            <i class="mar-barco" title="agora, ${hora(d)}"></i>
          </div>
        </div>
        <div class="mar-caixa"><i class="mar-ic mar-ancora" aria-hidden="true"></i>
          <span><small>${esc(tema.porTema(VIGIA))} · próximo</small><b>nada programado</b></span></div>`;
    }
    desenhar();
    const t = setInterval(desenhar, 60000);
    const sai = tema.aoTrocar(desenhar);
    return { desmontar() { clearInterval(t); sai(); } };
  },
};
