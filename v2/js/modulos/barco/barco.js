/* Barco: o casco que atravessa a tela, com popa e proa do tema (Argo, drakkar ou barca de Rá).
   Só desenho: os registros do casco são do módulo "casco", montado em .barco-conves. */
export default {
  id: 'barco',
  css: 'barco.css',
  montar(alvo) {
    alvo.innerHTML = '<div class="barco-popa" aria-hidden="true"></div><div class="barco-conves"></div><div class="barco-proa" aria-hidden="true"></div><i class="barco-ondas" aria-hidden="true"></i>';
  },
};
