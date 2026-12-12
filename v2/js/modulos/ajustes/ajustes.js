/* Ajustes: tema do app (os três). Abre por cima da tela. */
import { esc } from '../../nucleo/dom.js';
import { fecharSobreposto } from '../../nucleo/modulos.js';

export default {
  id: 'ajustes',
  css: 'ajustes.css',
  montar(alvo, { tema }) {
    function desenhar() {
      const at = tema.atual();
      alvo.innerHTML = `<div class="janela-fundo" data-fechar></div>
        <section class="janela" role="dialog" aria-label="Ajustes">
          <header class="janela-cab"><h2>Ajustes</h2><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>
          <h3 class="k">tema do app</h3>
          <div class="aj-temas" role="radiogroup" aria-label="tema">
            ${tema.TEMAS.map(t => `<button type="button" role="radio" aria-checked="${t.id === at}" data-tema-id="${t.id}" class="aj-tema aj-${t.id}">
              <i aria-hidden="true"></i><b>${esc(t.nome)}</b></button>`).join('')}
          </div>
        </section>`;
    }
    desenhar();
    alvo.addEventListener('click', e => {
      if (e.target.closest('[data-fechar]')) { fecharSobreposto(); return; }
      const b = e.target.closest('[data-tema-id]');
      if (b) tema.trocar(b.dataset.temaId);
    });
    return { desmontar: tema.aoTrocar(desenhar) };
  },
};
