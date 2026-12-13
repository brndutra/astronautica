/* Capas temáticas do Diário (só desenho; não recebem toque).
   Acampamento: o caderno de projetos de Dédalo, com o labirinto, as asas e as marcas de desenho técnico.
   Casa do Brooklyn: pedra escura de escriba, como a Pedra de Roseta, em três faixas de escrita (hieróglifos, demótico, grego).
   Hotel Valhala: couro gravado, com runas do futhark antigo correndo pela borda. */

/* gerador simples e fixo, para o desenho sair igual a cada abertura */
function sorteio(semente) { let s = semente; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- Dédalo ---------- */
function dedalo() {
  const cx = 200, cy = 262, linha = 'stroke="currentColor" fill="none" stroke-linecap="round"';
  let lab = '';
  /* labirinto de sete voltas: anéis com uma passagem cada, alternando em cima e embaixo, ligados por paredes radiais */
  for (let i = 0; i < 7; i++) {
    const r = 28 + i * 18, C = 2 * Math.PI * r, vao = 26, gira = i % 2 ? 90 : 270;
    lab += `<circle cx="${cx}" cy="${cy}" r="${r}" ${linha} stroke-width="2.4" stroke-dasharray="${(C - vao).toFixed(1)} ${vao}" transform="rotate(${gira - (vao / C) * 180} ${cx} ${cy})"/>`;
    if (i < 6) { const a = (i % 2 ? 0 : 180) * Math.PI / 180 + (i % 3) * 0.6; const r2 = r + 18;
      lab += `<path ${linha} stroke-width="2.4" d="M${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}L${(cx + r2 * Math.cos(a)).toFixed(1)} ${(cy + r2 * Math.sin(a)).toFixed(1)}"/>`; }
  }
  lab += `<circle cx="${cx}" cy="${cy}" r="9" ${linha} stroke-width="2"/><path ${linha} stroke-width="1.6" d="M${cx - 5} ${cy}h10M${cx} ${cy - 5}v10"/>`;
  /* asas de Dédalo, em traço de projeto */
  const asa = lado => { const s = lado; let p = `<path ${linha} stroke-width="1.8" d="M${200 + s * 38} 96 C${200 + s * 90} 58 ${200 + s * 140} 52 ${200 + s * 168} 70"/>`;
    for (let k = 0; k < 7; k++) { const x = 200 + s * (48 + k * 17), y = 88 - k * 3.4; p += `<path ${linha} stroke-width="1.3" d="M${x} ${y} q${s * 6} ${28 + k * 2} ${s * 18} ${44 - k * 3}"/>`; }
    return p; };
  /* compasso, cotas e esquadro */
  const tecnico = `<path ${linha} stroke-width="1" stroke-dasharray="4 4" d="M40 ${cy}H360M${cx} 120V404"/>` +
    `<path ${linha} stroke-width="1.2" d="M${cx - 144} 432H${cx + 144}M${cx - 144} 426v12M${cx + 144} 426v12M${cx - 136} 428l-8 4 8 4M${cx + 136} 428l8 4-8 4"/>` +
    `<text x="${cx}" y="452" text-anchor="middle" font-family="Georgia,serif" font-size="13" letter-spacing="4" fill="currentColor">ΔΑΙΔΑΛΟΣ · ΛΑΒΥΡΙΝΘΟΣ</text>` +
    `<path ${linha} stroke-width="1.2" d="M330 470l-26-58 26 58 22-58M304 412a40 40 0 0 1 48 0"/>` +
    `<path ${linha} stroke-width="1.2" d="M46 470h54l-54-40z"/>` +
    `<path ${linha} stroke-width=".8" d="M${cx + 70} ${cy - 120}a150 150 0 0 1 76 70"/><circle cx="${cx}" cy="${cy}" r="152" ${linha} stroke-width=".8" stroke-dasharray="2 6"/>`;
  return `<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet"><defs><pattern id="pfGrade" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-width=".5" opacity=".35"/></pattern></defs>` +
    `<rect width="400" height="520" fill="url(#pfGrade)"/><g opacity=".9">${lab}</g>${asa(-1)}${asa(1)}${tecnico}</svg>`;
}

/* ---------- Pedra de escriba ---------- */
const HIERO = [
  'M2 8a6 6 0 1 0 12 0a6 6 0 1 0-12 0M7 8h2',                                  /* sol */
  'M1 6l3-3 3 3 3-3 3 3 3-3M1 11l3-3 3 3 3-3 3 3 3-3',                         /* água */
  'M8 1c4 3 4 9 0 14M8 1c-2 5-2 9 0 14',                                       /* junco */
  'M1 8c4-5 10-5 14 0c-4 5-10 5-14 0M8 8m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 12l-2 4', /* olho */
  'M8 1c-3 0-4 2-4 4s2 4 4 4c2 0 4-2 4-4s-1-4-4-4M8 9v7M3 11h10',                /* ankh */
  'M3 13c1-6 4-9 9-9M12 4l2 3M5 13l-2 3M8 13l1 3M10 6c-2 2-3 4-4 7',             /* pássaro */
  'M2 4h12v9H2zM5 4V1M11 4V1',                                                 /* cesto */
  'M3 15V5a5 5 0 0 1 10 0v10'                                                  /* cartucho */
];
function pedra() {
  const r = sorteio(4242), linha = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  let hiero = '';
  for (let l = 0; l < 5; l++) for (let c = 0; c < 15; c++) {
    if (l === 0 && (c < 2 || c > 12)) continue; /* borda de cima quebrada */
    const g = HIERO[Math.floor(r() * HIERO.length)];
    hiero += `<path ${linha} stroke-width="1.4" transform="translate(${28 + c * 23} ${26 + l * 24})" d="${g}"/>`;
  }
  let demo = '';
  for (let l = 0; l < 6; l++) { let d = `M28 ${200 + l * 22}`; let x = 28;
    while (x < 370) { const w = 6 + r() * 14, h = 4 + r() * 8; d += ` q${(w / 2).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} 0`; if (r() < .25) d += ` m${(3 + r() * 5).toFixed(1)} 0`; x += w + 4; }
    demo += `<path ${linha} stroke-width="1.3" d="${d}"/>`; }
  const grego = ['ΒΑΣΙΛΕΥΟΝΤΟΣ ΤΟΥ ΝΕΟΥ ΚΑΙ ΠΑΡΑΛΑΒΟΝΤΟΣ', 'ΤΗΝ ΒΑΣΙΛΕΙΑΝ ΠΑΡΑ ΤΟΥ ΠΑΤΡΟΣ ΚΥΡΙΟΥ', 'ΒΑΣΙΛΕΙΩΝ ΜΕΓΑΛΟΔΟΞΟΥ ΤΟΥ ΤΗΝ ΑΙΓΥΠΤΟΝ', 'ΚΑΤΑΣΤΗΣΑΜΕΝΟΥ ΚΑΙ ΤΑ ΠΡΟΣ ΤΟΥΣ ΘΕΟΥΣ']
    .map((t, i) => `<text x="200" y="${370 + i * 19}" text-anchor="middle" textLength="340" lengthAdjust="spacingAndGlyphs" font-family="Georgia,serif" font-size="12" fill="currentColor">${t}</text>`).join('');
  const faixa = y => `<path stroke="currentColor" stroke-width="1" opacity=".6" d="M20 ${y}H380"/>`;
  return `<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet"><g class="pf-entalhe">${hiero}${faixa(176)}${demo}${faixa(344)}${grego}</g></svg>`;
}

/* ---------- Couro com runas ---------- */
const RUNA = {
  f: 'M2 0V16M2 3L8 0M2 8L8 5', u: 'M2 16V0L8 5V16', a: 'M2 0V16M2 2L8 6M2 7L8 11', r: 'M2 16V0L7 4L2 8L8 16',
  k: 'M8 0L2 8L8 16', g: 'M1 0L9 16M9 0L1 16', w: 'M2 16V0L7 4L2 8', h: 'M2 0V16M8 0V16M2 5L8 11', n: 'M5 0V16M2 5L8 11',
  i: 'M5 0V16', j: 'M3 2L6 5L3 8M7 8L4 11L7 14', t: 'M5 0V16M1 5L5 0L9 5', b: 'M2 0V16L7 12L2 8L7 4L2 0', e: 'M1 16V0L5 5L9 0V16',
  m: 'M1 0V16M9 0V16M1 0L9 9M9 0L1 9', l: 'M3 16V0L8 5', o: 'M5 0L9 6L1 14M5 0L1 6L9 14', d: 'M1 0V16L9 0V16L1 0', s: 'M7 0L2 6L8 10L3 16',
  p: 'M2 0V16M2 0L6 4M2 16L6 12', z: 'M5 0V16M5 6L1 1M5 6L9 1', ' ': ''
};
function couro() {
  const linha = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const escreve = (txt, x0, y0, passo, gira = 0) => txt.split('').map((c, i) => RUNA[c] ? `<path ${linha} stroke-width="1.7" transform="translate(${x0 + (gira ? 0 : i * passo)} ${y0 + (gira ? i * passo : 0)})" d="${RUNA[c]}"/>` : '').join('');
  const cima = escreve('diario do einheriar', 36, 30, 17), baixo = escreve('odin vel ok wotan', 56, 474, 17);
  const esq = escreve('fuarkgwhnijpzst', 30, 70, 25, 1), dir = escreve('tbemlnod', 362, 120, 34, 1);
  /* moldura gravada: linha dupla com cantos de nó */
  const canto = (x, y, sx, sy) => `<path ${linha} stroke-width="1.6" transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 26C0 10 10 0 26 0M8 26C8 15 15 8 26 8M0 0l14 14M14 0C6 4 4 6 0 14"/>`;
  const moldura = `<rect x="22" y="56" width="356" height="408" rx="6" ${linha} stroke-width="1.4"/><rect x="30" y="64" width="340" height="392" rx="4" ${linha} stroke-width=".8" stroke-dasharray="3 3"/>` +
    canto(30, 64, 1, 1) + canto(370, 64, -1, 1) + canto(30, 456, 1, -1) + canto(370, 456, -1, -1);
  /* no centro, um nó de três triângulos entrelaçados dentro de um anel de runas */
  let anel = ''; const roda = 'fuarkgwhnijpzstbeml';
  roda.split('').forEach((c, i) => { const a = i / roda.length * 360; anel += `<g transform="rotate(${a} 200 262) translate(195 128)"><path ${linha} stroke-width="1.5" d="${RUNA[c]}"/></g>`; });
  const no = `<g transform="translate(200 262)" ${linha} stroke-width="2.2"><path d="M0-54L47 27H-47Z" transform="rotate(0)"/><path d="M0-54L47 27H-47Z" transform="rotate(40)"/><path d="M0-54L47 27H-47Z" transform="rotate(80)"/><circle r="104"/><circle r="140"/></g>`;
  return `<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid meet">${moldura}${cima}${baixo}${esq}${dir}<g opacity=".85">${anel}${no}</g></svg>`;
}

export function capa(tema) { return tema === 'valhala' ? couro() : tema === 'egito' ? pedra() : dedalo(); }
