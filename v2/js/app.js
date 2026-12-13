/* Astronáutica 2 · ponto de partida: aplica o tema e monta os módulos da tela inicial (o Posto). */
import { aplicar, aoTrocar, aoCompor, visual, aoVisual } from './nucleo/tema.js';
import { montar, desmontar, abrirSobreposto } from './nucleo/modulos.js';
import { ler } from './nucleo/estado.js';
import { hoje } from './nucleo/datas.js';
import { pendente } from './nucleo/alvorada.js';
import { pendente as fogueiraPendente } from './nucleo/fogueira.js';
import { iniciar as iniciarNuvem } from './nucleo/nuvem.js';

aplicar();
import {status} from './nucleo/estado.js';
function armazenamento(){let el=document.getElementById('astro2-erro');const s=status();if(s.ok){el?.remove();return;}if(!el){el=document.createElement('div');el.id='astro2-erro';el.setAttribute('role','alert');document.body.appendChild(el);}el.textContent='Dados não gravados: '+s.mensagem;}
window.addEventListener('astro2:armazenamento',armazenamento);armazenamento();
aoTrocar(aplicar);
aoCompor(aplicar);
/* nuvem: só liga se há sessão do Supabase neste domínio; sem login, nada sai do navegador */
try { iniciarNuvem(); } catch (e) { console.error('astro2 nuvem:', e); }

const lugar = id => document.getElementById(id);

/* visual céu (Ajustes): a página inteira vira céu, atrás do app; no pergaminho, a camada sai */
function ceu(v) {
  let el = lugar('ceu');
  if (v !== 'ceu') { if (el) { desmontar('ceu'); el.remove(); } return; }
  if (!el) { el = document.createElement('div'); el.id = 'ceu'; document.body.prepend(el); }
  montar('ceu', el);
}
ceu(visual());
aoVisual(ceu);
/* visual cena (Ajustes): a pintura do tema em planos animados, atrás do app */
function cena(v) {
  let el = lugar('cena');
  if (v !== 'cena') { if (el) { desmontar('cena'); el.remove(); } return; }
  if (!el) { el = document.createElement('div'); el.id = 'cena'; document.body.prepend(el); }
  montar('cena', el);
}
cena(visual());
aoVisual(cena);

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
  /* a figura de proa que fala mora sobre a proa do barco */
  const figura = document.createElement('div'); document.getElementById('barco').appendChild(figura);
  montar('figura', figura);
}

/* de manhã, a primeira abertura do dia começa pela Alvorada; à noite, pela Fogueira */
iniciar().then(() => {
  const dia = ler('dia.' + hoje(), {}), livre = document.getElementById('sobreposto').hidden;
  if (livre && pendente(dia)) abrirSobreposto('alvorada');
  else if (livre && fogueiraPendente(dia)) abrirSobreposto('fogueira');
}).catch(e => console.error('astro2:', e));
