/* Palco: as três velas no convés (Foco, Ordem do Dia e Mural). Cada vela é só a moldura do tema;
   o conteúdo é de um módulo próprio, montado no corpo da vela. A coluna da direita fica para a tripulação. */
import { esc } from '../../nucleo/dom.js';
import { montar, desmontar } from '../../nucleo/modulos.js';
import { ligarEmblemas } from './emblemas.js';

const VELAS = [
  { modulo: 'foco', n: 1, titulo: { acampamento: 'Harpe', valhala: 'Gungnir', egito: 'Ureu' }, sub: 'foco' },
  { modulo: 'ordem', n: 2, titulo: { acampamento: 'Ordem do Dia', valhala: 'Ordem do Dia', egito: 'Ordem do Dia' }, sub: 'prioridades · tarefas · hábitos' },
  { modulo: 'mural', n: 3, titulo: { acampamento: 'Mural', valhala: 'Mural', egito: 'Mural' }, sub: 'notas · listas · fotos' },
];

export default {
  id: 'palco',
  css: 'palco.css',
  montar(alvo, ctx) {
    const { tema } = ctx;
    let soltaEmblemas = () => {};
    function desenhar() {
      soltaEmblemas();
      alvo.innerHTML = VELAS.map(v => `
        <section class="vela vela-${v.n}" aria-label="${esc(tema.porTema(v.titulo))}">
          <div class="vela-topo" aria-hidden="true"></div>
          <div class="vela-corpo">
            <header class="vela-titulo">
              <span class="vela-selo" aria-hidden="true"></span>
              <span><b>${esc(tema.porTema(v.titulo))}</b><small class="k">${esc(v.sub)}</small></span><a class="vela-completo" href="../index.html" title="Abrir Posto original com todas as funções">Integral ↗</a>
            </header>
            <div class="vela-miolo" data-miolo="${v.modulo}"></div>
          </div>
          <div class="vela-pe" aria-hidden="true"></div>
        </section>`).join('') + '<aside class="palco-lado" aria-label="tripulação"></aside>';
      VELAS.forEach(v => montar(v.modulo, alvo.querySelector(`[data-miolo="${v.modulo}"]`)));
      soltaEmblemas = ligarEmblemas(alvo, ctx);
    }
    desenhar();
    const sai = tema.aoTrocar(desenhar);
    return { desmontar(){sai();soltaEmblemas();VELAS.forEach(v=>desmontar(v.modulo));} };
  },
};
