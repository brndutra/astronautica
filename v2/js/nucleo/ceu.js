/* Céu da página (visual "céu", em teste): regras sem DOM, testadas em tests/ceu.test.mjs.
   Turnos: madrugada 0h–5h · alvorada 5h–7h · dia 7h–17h · entardecer 17h–19h · noite 19h–24h.
   O sol anda de 6h a 18h e a lua de 18h a 6h, num arco de uma borda à outra da tela. */
export function turno(h) { return h < 5 ? 'madrugada' : h < 7 ? 'alvorada' : h < 17 ? 'dia' : h < 19 ? 'entardecer' : 'noite'; }
export function astro(d = new Date()) {
  const min = d.getHours() * 60 + d.getMinutes(), sol = min >= 360 && min < 1080;
  const t = sol ? (min - 360) / 720 : (((min - 1080) + 1440) % 1440) / 720;
  return { tipo: sol ? 'sol' : 'lua', x: +(3 + t * 94).toFixed(2), y: +(34 - 26 * Math.sin(Math.PI * t)).toFixed(2) };
}
export const VISUAIS = [['papel', 'Pergaminho'], ['ceu', 'Céu']];
