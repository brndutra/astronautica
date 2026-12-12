/* Proa · abre por cima da tela; carregado só quando é aberto. Em construção na versão nova. */
import { fecharSobreposto } from '../../nucleo/modulos.js';

export default {
  id: 'proa',
  css: 'proa.css',
  montar(alvo) {
    alvo.innerHTML = `<div class="janela-fundo" data-fechar></div>
      <section class="janela" role="dialog" aria-label="Proa">
        <header class="janela-cab"><h2>Proa</h2><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>
        <div class="obra"><span class="k">em construção</span><p>Registros do dia, da semana e do mês, e os soltos.</p></div>
      </section>`;
    alvo.addEventListener('click', e => { if (e.target.closest('[data-fechar]')) fecharSobreposto(); });
  },
};
