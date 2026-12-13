import test from 'node:test';
import assert from 'node:assert/strict';
import {turno,astro} from '../js/nucleo/ceu.js';
test('turnos pela hora',()=>{assert.equal(turno(3),'madrugada');assert.equal(turno(6),'alvorada');assert.equal(turno(12),'dia');assert.equal(turno(18),'entardecer');assert.equal(turno(22),'noite');});
test('sol de dia no alto ao meio-dia, lua à noite',()=>{const m=astro(new Date(2026,11,14,12,0));assert.equal(m.tipo,'sol');assert.equal(m.x,50);assert.equal(m.y,8);assert.equal(astro(new Date(2026,11,14,23,0)).tipo,'lua');const n=astro(new Date(2026,11,14,6,0));assert.equal(n.tipo,'sol');assert.equal(n.x,3);});
