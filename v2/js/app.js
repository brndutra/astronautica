/* Astronáutica 2 · ponto de partida: aplica o tema e monta os módulos da tela inicial (o Posto). */
import { aplicar, aoTrocar, aoCompor } from './nucleo/tema.js';
import { montar } from './nucleo/modulos.js';

aplicar();
aoTrocar(aplicar);
aoCompor(aplicar);

const lugar = id => document.getElementById(id);

async function iniciar() {
  await Promise.all([
    montar('cabecalho', lugar('cabecalho')),
    montar('palco', lugar('palco')),
    montar('barco', lugar('barco')),
    montar('mar', lugar('mar')),
  ]);
  /* o casco mora no convés do barco */
  await montar('casco', document.querySelector('#barco .barco-conves'));
}

iniciar().catch(e => console.error('astro2:', e));
