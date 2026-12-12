/* Céu: o fundo da página inteira vira céu (visual "céu", escolhido em Ajustes; o padrão segue o pergaminho).
   Camadas, de trás para a frente: a cor do turno, as estrelas (à noite), o sol ou a lua num arco,
   nuvens macias em duas distâncias correndo devagar, e a claridade do horizonte, onde o céu encontra o mar.
   Só desenho, atrás do app, sem toque. */
import { turno, astro } from '../../nucleo/ceu.js';

/* cada nuvem: altura (% da tela), escala, duração da travessia (s), atraso (s), opacidade e distância */
const NUVENS = [
  [6, 1.25, 260, -40, .95, 'perto'], [15, .8, 340, -210, .8, 'longe'], [24, 1.05, 300, -120, .9, 'perto'],
  [9, .65, 420, -330, .7, 'longe'], [33, .9, 380, -60, .75, 'longe'], [19, 1.4, 280, -250, .85, 'perto'],
  [40, .7, 460, -400, .6, 'longe'], [12, 1.1, 300, -175, .9, 'perto'], [28, .75, 400, -20, .7, 'longe'],
  [4, .9, 350, -290, .85, 'longe'],
];

export default {
  id: 'ceu',
  css: 'ceu.css',
  montar(alvo) {
    alvo.setAttribute('aria-hidden', 'true');
    alvo.innerHTML = '<i class="ceu-cor"></i><i class="ceu-estrelas"></i><i class="ceu-astro"></i>' +
      NUVENS.map(([y, s, d, a, o, c]) => '<i class="ceu-nuvem ' + c + '" style="--y:' + y + '%;--s:' + s + ';--d:' + d + 's;--a:' + a + 's;--o:' + o + '"><b></b><b></b><b></b><b></b><b></b></i>').join('') +
      '<i class="ceu-horizonte"></i>';
    function pinta() {
      const d = new Date(), a = astro(d);
      alvo.dataset.turno = turno(d.getHours());
      alvo.dataset.astro = a.tipo;
      alvo.style.setProperty('--astro-x', a.x + '%');
      alvo.style.setProperty('--astro-y', a.y + '%');
    }
    pinta();
    const t = setInterval(pinta, 60000);
    return { desmontar() { clearInterval(t); delete alvo.dataset.turno; delete alvo.dataset.astro; } };
  },
};
