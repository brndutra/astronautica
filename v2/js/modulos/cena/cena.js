/* Cena do tema: o fundo da página vira uma pintura em planos chapados, no tom de vaso grego,
   e cada plano se mexe devagar (sol girando, raios pulsando, nuvens e andorinhas passando, chama do braseiro).
   Por enquanto só o Acampamento (grego); nos outros temas a camada fica vazia e vale o pergaminho.
   Camadas, de trás para a frente: céu ocre com manchas, raios, sol, brilhos, nuvens, andorinhas,
   colunata ao longe (dos dois lados) e, à frente, o altar com o braseiro (esquerda) e o pórtico com ânforas (direita).
   Só desenho, atrás do app, sem toque. */
const C = { creme: '#f4e7c9', creme2: '#e8d3a6', azul: '#22304f', terra: '#b5552b', ocre: '#d9812f' };

function sol() {
  let raios = '';
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5;
    raios += i % 2
      ? `<path transform="rotate(${a})" d="M-5-30L0-62L5-30Z" fill="${C.creme}"/>`
      : `<path transform="rotate(${a})" d="M-8-30C-14-52 7-64 0-98C13-66-3-50 8-30Z" fill="${C.creme}"/>`;
  }
  return `<svg class="cn-sol" viewBox="-110 -110 220 220" aria-hidden="true">
    <g class="cn-gira">${raios}</g>
    <circle r="31" fill="${C.creme}"/><circle r="22" fill="${C.azul}"/><circle r="15" fill="${C.creme}"/>
    <circle r="9" fill="${C.azul}"/><circle r="3" fill="${C.creme}"/>
    <circle r="27" fill="none" stroke="${C.azul}" stroke-width="1.2" stroke-dasharray="2 3" opacity=".6"/></svg>`;
}

function raios() {
  /* feixes de luz saindo do sol para a direita e para baixo; dois grupos pulsando fora de fase */
  const linha = (ang, ini, fim, w) => {
    const r = Math.PI / 180 * ang, c = Math.cos(r), s = Math.sin(r);
    return `<path d="M${(ini * c).toFixed(1)} ${(ini * s).toFixed(1)}L${(fim * c).toFixed(1)} ${(fim * s).toFixed(1)}" stroke="${C.creme}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  let a = '', b = '';
  [[-14, 150, 520, 3], [-6, 170, 760, 2], [3, 140, 420, 4], [11, 190, 680, 2], [20, 160, 500, 3], [31, 150, 380, 2], [44, 170, 330, 2.5], [58, 150, 260, 2]]
    .forEach(([g, i, f, w], k) => { const l = linha(g, i, f, w) + linha(g + 1.6, f + 30, f + 110, w * .7); if (k % 2) a += l; else b += l; });
  return `<svg class="cn-raios" viewBox="-200 -200 1000 700" aria-hidden="true">
    <path d="M0 0L760 -170L760 -20Z" fill="${C.creme}" opacity=".10" class="cn-cunha"/>
    <path d="M0 0L700 120L560 250Z" fill="${C.creme}" opacity=".08" class="cn-cunha b"/>
    <circle r="150" fill="none" stroke="${C.creme}" stroke-width="1.5" opacity=".35"/>
    <circle r="205" fill="none" stroke="${C.creme}" stroke-width="1" opacity=".25" stroke-dasharray="6 9" class="cn-anel"/>
    <g class="cn-feixes" opacity=".55">${a}</g><g class="cn-feixes b" opacity=".55">${b}</g></svg>`;
}

const brilho = (x, y, s, d) => `<svg class="cn-brilho" style="left:${x};top:${y};--s:${s};--d:${d}s" viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z" fill="${C.creme}"/></svg>`;

function nuvem(cls, y, s, d, a) {
  return `<svg class="cn-nuvem ${cls}" style="--y:${y};--s:${s};--d:${d}s;--a:${a}s" viewBox="0 0 220 70" aria-hidden="true">
    <path d="M6 62Q8 44 30 44Q34 22 62 26Q74 4 104 12Q124 -2 148 16Q172 10 180 32Q206 30 214 62Z" fill="${C.creme}"/>
    <path d="M58 44a10 10 0 1 1 14 8a5 5 0 1 1-5-7M112 34a12 12 0 1 1 16 10a6 6 0 1 1-6-9M160 48a8 8 0 1 1 11 6" fill="none" stroke="${C.creme2}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M14 62H208" stroke="${C.creme2}" stroke-width="2"/></svg>`;
}

function andorinhas() {
  const ave = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="cn-asa" style="--f:${f}s"><path d="M0 0Q-11-8-26-4Q-13-3-7 3L-17 11L-3 6L1 14L4 4Q15 1 27-9Q12-7 0 0Z" fill="${C.azul}"/></g></g>`;
  return `<svg class="cn-aves" viewBox="0 0 220 90" aria-hidden="true">${ave(30, 30, 1, .55)}${ave(80, 14, .8, .62)}${ave(120, 46, .9, .5)}${ave(170, 22, .7, .66)}${ave(200, 60, .6, .58)}</svg>`;
}

/* colunata ao longe, creme sobre o ocre, sem contraste forte */
function colunata(lado) {
  let col = '';
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * 58;
    col += `<rect x="${x}" y="96" width="24" height="152" fill="${C.creme}"/><path d="M${x + 5} 100V244M${x + 12} 100V244M${x + 19} 100V244" stroke="${C.creme2}" stroke-width="1.3"/>
      <rect x="${x - 5}" y="86" width="34" height="10" rx="2" fill="${C.creme}"/>`;
  }
  const frontao = lado === 'dir'
    ? `<path d="M2 60L185 6L368 60Z" fill="${C.creme}"/><path d="M34 54L185 16L336 54Z" fill="none" stroke="${C.creme2}" stroke-width="2"/>`
    : `<path d="M2 60H368" stroke="${C.creme}" stroke-width="6"/><path d="M40 60a26 26 0 0 1 52 0M150 60a26 26 0 0 1 52 0M260 60a26 26 0 0 1 52 0" fill="none" stroke="${C.creme}" stroke-width="8"/>`;
  return `<svg class="cn-colunata ${lado}" viewBox="0 0 370 270" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    ${frontao}<rect x="2" y="60" width="366" height="26" fill="${C.creme}"/><path d="M2 70H368" stroke="${C.creme2}" stroke-width="2"/>
    ${col}<rect x="0" y="248" width="370" height="22" fill="${C.creme}"/><path d="M0 256H370" stroke="${C.creme2}" stroke-width="2"/></svg>`;
}

const anfora = (x, y, s, cor, faixa) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-6-60H6V-52Q14-50 16-38Q24-18 14 0Q8 8 4 12H-4Q-8 8-14 0Q-24-18-16-38Q-14-50-6-52Z" fill="${cor}"/>
  <path d="M-6-50Q-18-54-15-40M6-50Q18-54 15-40" fill="none" stroke="${cor}" stroke-width="3"/>
  <path d="M-18-24H18" stroke="${faixa}" stroke-width="3"/><path d="M-16-18H16" stroke="${faixa}" stroke-width="1.2"/></g>`;

function altar() {
  let tri = '';
  for (let i = 0; i < 9; i++) tri += `<path d="M${16 + i * 26} 170L${29 + i * 26} 192L${42 + i * 26} 170Z" fill="${C.creme}" opacity=".85"/>`;
  return `<svg class="cn-altar" viewBox="0 0 300 300" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
    <path d="M10 300V166H260V216H284V258H300V300Z" fill="${C.azul}"/>${tri}
    <path d="M10 200H260" stroke="${C.creme}" stroke-width="1.5" opacity=".5"/>
    ${anfora(40, 164, .8, C.azul, C.creme)}${anfora(236, 164, .7, C.azul, C.creme)}
    ${anfora(30, 296, .75, C.creme, C.terra)}${anfora(80, 296, .6, C.terra, C.creme)}${anfora(130, 296, .7, C.creme, C.azul)}${anfora(250, 300, .55, C.creme, C.terra)}
    <path d="M126 166V140H150V166Z" fill="${C.azul}"/>
    <g class="cn-chama">
      <path class="f1" d="M138 118C96 104 104 56 124 30C122 56 138 60 140 40C156 62 176 76 160 104C184 84 178 58 172 46C200 80 190 116 138 118Z" fill="#e8742a"/>
      <path class="f2" d="M138 118C112 108 116 78 130 60C130 78 142 82 144 70C158 84 166 104 138 118Z" fill="#f7b048"/>
      <path class="f3" d="M138 116C126 110 128 94 136 86C138 96 144 98 146 92C152 102 150 112 138 116Z" fill="#fde2a0"/></g>
    <path d="M78 116H198Q192 142 138 146Q84 142 78 116Z" fill="${C.azul}"/>
    <path d="M86 124Q92 118 98 124T110 124T122 124T134 124T146 124T158 124T170 124T182 124T194 124" fill="none" stroke="${C.creme}" stroke-width="2"/></svg>`;
}

function portico() {
  return `<svg class="cn-portico" viewBox="0 0 300 300" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    ${anfora(40, 296, .8, C.creme, C.azul)}${anfora(92, 296, .65, C.terra, C.creme)}${anfora(150, 296, .9, C.azul, C.creme)}
    ${anfora(206, 296, .7, C.creme, C.terra)}${anfora(256, 296, .82, C.terra, C.azul)}
    <g transform="translate(150 190)"><path d="M-30 0H30Q24 18 0 20Q-24 18-30 0Z" fill="${C.creme}"/><circle cx="-12" cy="-6" r="8" fill="${C.terra}"/><circle cx="6" cy="-8" r="9" fill="#e09a3a"/><circle cx="18" cy="-3" r="6" fill="${C.terra}"/><path d="M-4 20H4V40H-4Z" fill="${C.creme}"/><path d="M-14 40H14V46H-14Z" fill="${C.creme}"/></g></svg>`;
}

function lua() {
  return `<svg class="cn-lua" viewBox="-60 -60 120 120" aria-hidden="true">
    <circle r="52" fill="none" stroke="${C.creme}" stroke-width="1" opacity=".3"/><circle r="40" fill="none" stroke="${C.creme}" stroke-width="1" stroke-dasharray="3 5" opacity=".35"/>
    <path d="M12-27.5A30 30 0 1 0 12 27.5A32 32 0 0 1 12-27.5Z" fill="${C.creme}"/>
    <circle cx="-18" cy="-6" r="3" fill="${C.creme2}"/><circle cx="-14" cy="12" r="2" fill="${C.creme2}"/></svg>`;
}

function cena() {
  return `<i class="cn-ceu"></i><i class="cn-estrelas"></i>${raios()}${sol()}${lua()}
    ${brilho('22%', '9%', 1, 4)}${brilho('41%', '15%', .7, 5.5)}${brilho('63%', '8%', .9, 4.6)}${brilho('84%', '17%', .6, 6)}${brilho('93%', '30%', .8, 5)}${brilho('5%', '44%', .7, 4.2)}${brilho('96%', '55%', .6, 6.5)}
    ${nuvem('longe', '11%', .9, 210, -40)}${nuvem('perto', '4%', 1.3, 150, -95)}${nuvem('longe', '19%', .7, 260, -170)}${nuvem('perto', '24%', 1.05, 180, -20)}
    <div class="cn-voo">${andorinhas()}</div>
    ${colunata('esq')}${colunata('dir')}<i class="cn-clarao"></i>${altar()}${portico()}`;
}

export default {
  id: 'cena',
  css: 'cena.css',
  montar(alvo, { tema }) {
    alvo.setAttribute('aria-hidden', 'true');
    const pinta = () => { alvo.dataset.tema = tema.atual(); alvo.innerHTML = tema.atual() === 'acampamento' ? cena() : ''; };
    /* turno da hora, nos mesmos limites do Painel Firmamento; ?turno=noite (etc.) força um turno para conferir */
    const forcado = new URLSearchParams(location.search).get('turno');
    const turno = () => { const h = new Date().getHours(); alvo.dataset.turno = forcado || (h < 5 ? 'madrugada' : h < 7 ? 'alvorada' : h < 17 ? 'dia' : h < 19 ? 'entardecer' : 'noite'); };
    pinta(); turno();
    const t = setInterval(turno, 60000);
    const solta = tema.aoTrocar(pinta);
    return { desmontar() { clearInterval(t); solta && solta(); alvo.innerHTML = ''; delete alvo.dataset.turno; } };
  },
};
