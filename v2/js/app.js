/* Astronáutica 2 · ponto de partida: aplica o tema e monta os módulos da tela inicial (o Posto). */
import { aplicar, aoTrocar, aoCompor } from './nucleo/tema.js';
import { montar } from './nucleo/modulos.js';

aplicar();
import {status} from './nucleo/estado.js';
function armazenamento(){let el=document.getElementById('astro2-erro');const s=status();if(s.ok){el?.remove();return;}if(!el){el=document.createElement('div');el.id='astro2-erro';el.setAttribute('role','alert');document.body.appendChild(el);}el.textContent='Dados não gravados: '+s.mensagem;}
window.addEventListener('astro2:armazenamento',armazenamento);armazenamento();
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
  /* camada de clima por cima de tudo, sem receber cliques */
  let clima = lugar('clima');
  if (!clima) { clima = document.createElement('div'); clima.id = 'clima'; document.body.appendChild(clima); }
  montar('clima', clima);
  /* o casco mora no convés do barco */
  await montar('casco', document.querySelector('#barco .barco-conves'));
}

iniciar().catch(e => console.error('astro2:', e));
