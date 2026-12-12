/* Pergaminhos · abre por cima da tela; carregado só quando é aberto. Em construção na versão nova. */
import { fecharSobreposto } from '../../nucleo/modulos.js';

export default {
  id: 'pergaminhos',
  css: 'pergaminhos.css',
  montar(alvo) {
    alvo.innerHTML = `<div class="janela-fundo" data-fechar></div>
      <section class="janela" role="dialog" aria-label="Pergaminhos">
        <header class="janela-cab"><h2>Pergaminhos</h2><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>
        <div class="obra"><span class="k">em construção</span><p>Índice dos pergaminhos, o pergaminho TDAH e os seus pergaminhos próprios.</p></div>
      </section>`;
    alvo.addEventListener('click', e => { if (e.target.closest('[data-fechar]')) fecharSobreposto(); });
  },
};
