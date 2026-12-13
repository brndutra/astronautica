import assert from 'node:assert/strict';
import { ARCANOS, RUNAS, indiceArcano, indiceRuna, lido, tirar, html } from '../js/nucleo/oraculo.js';
assert.equal(ARCANOS.length, 22); assert.equal(RUNAS.length, 24);
/* o mesmo dia dá sempre a mesma carta; o índice cabe na lista */
assert.equal(indiceArcano('2026-12-12'), indiceArcano('2026-12-12'));
for (const d of ['2026-01-01', '2026-06-30', '2026-12-31']) { assert.ok(indiceArcano(d) < 22); assert.ok(indiceRuna(d) < 24); }
/* estado mínimo em memória */
const mem = {}; const estado = { ler: (k, p) => k in mem ? mem[k] : p, mudar: (k, fn, p) => { mem[k] = fn(k in mem ? mem[k] : p); } };
assert.deepEqual(lido(estado, '2026-12-12'), { arcano: null, runa: null });
tirar(estado, '2026-12-12', 'arcano');
assert.equal(lido(estado, '2026-12-12').arcano, ARCANOS[indiceArcano('2026-12-12')]);
assert.equal(lido(estado, '2026-12-12').runa, null);
/* tirar de novo não troca */
mem['dia.2026-12-12.oraculo'].arcano = 3; tirar(estado, '2026-12-12', 'arcano'); assert.equal(mem['dia.2026-12-12.oraculo'].arcano, 3);
tirar(estado, '2026-12-12', 'runa'); assert.ok(lido(estado, '2026-12-12').runa);
assert.match(html(estado, '2026-12-12'), /virada/);
console.log('oráculo ok');
