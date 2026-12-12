/* Sanctum · abre por cima da tela; carregado só quando é aberto. Em construção na versão nova. */
import { fecharSobreposto } from '../../nucleo/modulos.js';

export default {
  id: 'sanctum',
  css: 'sanctum.css',
  montar(alvo) {
    alvo.innerHTML = `<div class="janela-fundo" data-fechar></div>
      <section class="janela" role="dialog" aria-label="Sanctum">
        <header class="janela-cab"><h2>Sanctum</h2><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>
        <div class="obra"><span class="k">em construção</span><p>O templo completo: Concurso, Instruções, Leitura, Saúde, Finanças e Projetos.</p></div>
      </section>`;
    alvo.addEventListener('click', e => { if (e.target.closest('[data-fechar]')) fecharSobreposto(); });
  },
};
