/* Painel Firmamento (o cabeçalho do Posto): onde você está, data e hora, nível e os atalhos (Pergaminhos, Proa, Sanctum, Ajustes).
   Em cima fica o céu (Firmamento); embaixo, o mar (Painel Maré). A hora vem com o instrumento antigo de ler o céu de cada tema:
   Astrolábio (grego), Eyktamörk, os marcos de horizonte (nórdico), e Merkhet, o instrumento do conhecimento (egípcio).
   Tocar no nome do instrumento abre um balão curto com o que ele é. */
import { esc } from '../../nucleo/dom.js';
import { dataPorExtenso, hora } from '../../nucleo/datas.js';

const TERMOS = {
  acampamento: { lugar: 'Posto de comando · Chalé 7', moeda: 'dracmas',
    instrumento: 'Astrolábio', sentido: 'O instrumento grego de ler o céu: mede a altura do sol e das estrelas e dá a hora.' },
  valhala: { lugar: 'Mesa do Thane · Andar 19', moeda: 'marcos de ouro',
    instrumento: 'Eyktamörk', sentido: 'Marcos de horizonte: o sol sobre cada morro ou pedra conhecida marcava a hora do dia.' },
  egito: { lugar: 'Mesa do Sacerdote-leitor · Nomo 21', moeda: 'debens',
    instrumento: 'Merkhet', sentido: 'Mrḫt, “instrumento do conhecimento”: régua com fio de prumo com que os observadores das horas (imy-wnwt) alinhavam o meridiano pelo trânsito das estrelas.' },
};

const IC = {
  pergaminhos: '<svg viewBox="0 0 24 24"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>',
  proa: '<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/></svg>',
  sanctum: '<svg viewBox="0 0 24 24"><path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/></svg>',
  perfil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
};

/* O céu do Firmamento: a cor muda com a hora do dia, e o sol (de dia) ou a lua (de noite) andam num arco,
   como o barco de agora anda no mar. Só desenho, atrás do conteúdo. */
function turnoDaHora(h) { return h < 5 ? 'madrugada' : h < 7 ? 'alvorada' : h < 17 ? 'dia' : h < 19 ? 'entardecer' : 'noite'; }
function ceu(alvo) {
  const d = new Date(), min = d.getHours() * 60 + d.getMinutes(), dia = min >= 360 && min < 1080;
  const x = dia ? (min - 360) / 720 : (((min - 1080) + 1440) % 1440) / 720;
  alvo.dataset.turno = turnoDaHora(d.getHours());
  alvo.dataset.astro = dia ? 'sol' : 'lua';
  alvo.style.setProperty('--astro-x', (4 + x * 92).toFixed(2) + '%');
  alvo.style.setProperty('--astro-y', (68 - 50 * Math.sin(Math.PI * x)).toFixed(1) + '%');
}

/* nível: 100 xp por nível */
function nivel(xp) { return { n: Math.floor(xp / 100) + 1, resto: xp % 100 }; }

export default {
  id: 'cabecalho',
  css: 'cabecalho.css',
  montar(alvo, { estado, tema, abrir }) {
    function desenhar() {
      const T = tema.porTema(TERMOS);
      const xp = estado.ler('jogador.xp', 0);
      const nv = nivel(xp);
      const moedas = estado.ler('jogador.moedas', 0);
      alvo.innerHTML = `
        <div class="cab-ceu" aria-hidden="true"><i class="cab-nuvens"></i><i class="cab-estrelas"></i><i class="cab-astro"></i></div>
        <div class="cab-onde">
          <span class="k">${esc(T.lugar)}</span>
          <h1 class="cab-data"><span data-data>${esc(dataPorExtenso())}</span> · <button type="button" class="cab-instr" data-instr aria-expanded="false" title="Painel Firmamento · ${esc(T.instrumento)}">${esc(T.instrumento)}</button> <span data-hora>${hora()}</span></h1>
          <p class="cab-instr-balao" data-instr-balao hidden><b>${esc(T.instrumento)}</b> ${esc(T.sentido)}</p>
        </div>
        <div class="cab-pilulas">
          <button type="button" data-abrir="perfil" class="cab-pilula cab-nivel" title="Diário de Bordo · ficha guardada · ${xp} XP no total"><span class="cab-avatar">${IC.perfil}</span><span class="cab-ident"><strong>${esc(estado.ler("perfil.nome","Perfil")||"Perfil")}</strong>
            <b>Nível ${nv.n}</b>
            <span class="cab-barra"><i style="width:${nv.resto}%"></i></span>
            <small>${nv.resto}/100 xp</small></span>
            <span class="cab-moedas" title="${esc(T.moeda)}"><i aria-hidden="true"></i>${moedas}</span>
          </button>
          <nav class="cab-pilula cab-atalhos" aria-label="atalhos">
            <button type="button" data-abrir="pergaminhos" aria-label="Pergaminhos" title="Pergaminhos">${IC.pergaminhos}<span>Pergaminhos</span></button>
            <button type="button" data-abrir="proa" aria-label="Proa" title="Proa">${IC.proa}<span>Proa</span></button>
            <button type="button" data-abrir="sanctum" aria-label="Sanctum" title="Sanctum">${IC.sanctum}<span>Sanctum</span></button>
          <button type="button" data-abrir="ajustes" aria-label="Ajustes" title="Ajustes">${IC.ajustes}<span>Ajustes</span></button>
          </nav>
        </div>
        <div class="cab-friso" aria-hidden="true"></div>`;
    }
    alvo.setAttribute('aria-label', 'Painel Firmamento');
    ceu(alvo);
    desenhar();
    alvo.addEventListener('click', e => {
      const b = e.target.closest('[data-abrir]');
      if (b) abrir(b.dataset.abrir);
      const i = e.target.closest('[data-instr]');
      if (i) { const p = alvo.querySelector('[data-instr-balao]'); p.hidden = !p.hidden; i.setAttribute('aria-expanded', String(!p.hidden)); }
    });
    const relogio = setInterval(() => {
      const h = alvo.querySelector('[data-hora]'); if (h) h.textContent = hora();
      const d = alvo.querySelector('[data-data]'); if (d) d.textContent = dataPorExtenso();
      ceu(alvo);
    }, 15000);
    const sai1 = estado.ouvir('jogador', desenhar);
    const sai2 = tema.aoTrocar(desenhar),sai3=estado.ouvir('perfil.nome',desenhar);
    return { desmontar() { clearInterval(relogio); sai1(); sai2();sai3(); } };
  },
};
