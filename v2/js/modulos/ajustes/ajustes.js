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
          </div><h3 class="k">composição visual</h3><div class="aj-temas" role="group" aria-label="composição">${[["chale","Chalé / Refúgio"],["barco","Embarcação"]].map(([id,n])=>`<button type="button" class="aj-tema" data-composicao="${id}" aria-pressed="${tema.composicao()===id}"><b>${n}</b></button>`).join("")}</div>
        </section>`;
    }
    desenhar();
    const ac=new AbortController();
    alvo.addEventListener('click', e => {
      if (e.target.closest('[data-fechar]')) { fecharSobreposto(); return; }
      const b = e.target.closest('[data-tema-id]');
      if (b) tema.trocar(b.dataset.temaId);
      const c=e.target.closest('[data-composicao]');if(c) tema.trocarComposicao(c.dataset.composicao);
    },{signal:ac.signal});
    const s1=tema.aoTrocar(desenhar),s2=tema.aoCompor(desenhar);return { desmontar(){ac.abort();s1();s2();} };
  },
};
