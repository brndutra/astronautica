import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS, ligar, desligar, tocar, somar, semana, normalizar, limpar, cheguei, inicioDoDia, hm, relogio, total, VALIDADE} from '../js/nucleo/areas.js';

const T0 = new Date(2026, 11, 14, 11, 0).getTime(), min = n => n * 6e4;

test('cinco áreas, com as cores combinadas', () => {
  assert.deepEqual(AREAS.map(a => [a.id, a.nome, a.cor]), [['gab', 'Gabinete', '#426b94'], ['tat', 'Tática', '#a64f3c'], ['ofi', 'Oficina', '#806d91'], ['fam', 'Família', '#4f7a35'], ['cor', 'Corpo e descanso', '#b5762a']]);
});

test('ligar, trocar e desligar: uma por vez', () => {
  let A = tocar(undefined, 'gab', T0);
  assert.deepEqual(A, {ativa: {a: 'gab', i: T0}, seg: []});
  A = tocar(A, 'tat', T0 + min(10));
  assert.deepEqual(A, {ativa: {a: 'tat', i: T0 + min(10)}, seg: [{a: 'gab', i: T0, f: T0 + min(10)}]});
  A = tocar(A, 'tat', T0 + min(25));
  assert.deepEqual(A, {seg: [{a: 'gab', i: T0, f: T0 + min(10)}, {a: 'tat', i: T0 + min(10), f: T0 + min(25)}]});
  assert.equal('ativa' in A, false);
});

test('ligar a que já está ligada não reinicia o tempo', () => {
  const A = ligar({ativa: {a: 'gab', i: T0}, seg: []}, 'gab', T0 + min(5));
  assert.deepEqual(A.ativa, {a: 'gab', i: T0});
});

test('área desconhecida é ignorada', () => assert.deepEqual(ligar({seg: []}, 'xyz', T0), {seg: []}));

test('trechos com menos de 30 s não contam', () => {
  let A = tocar({}, 'gab', T0);
  A = tocar(A, 'ofi', T0 + 29e3);
  assert.deepEqual(A.seg, []);
  A = desligar(A, T0 + 29e3 + 30e3);
  assert.deepEqual(A.seg, [{a: 'ofi', i: T0 + 29e3, f: T0 + 59e3}]);
});

test('trechos com mais de 70 dias saem na gravação', () => {
  const velho = {a: 'fam', i: T0 - VALIDADE - min(60), f: T0 - VALIDADE - min(1)}, novo = {a: 'fam', i: T0 - min(60), f: T0 - min(30)};
  assert.deepEqual(desligar({seg: [velho, novo]}, T0).seg, [novo]);
  assert.deepEqual(ligar({seg: [velho, novo]}, 'gab', T0).seg, [novo]);
  assert.deepEqual(limpar([velho, novo], T0), [novo]);
});

test('soma por intervalo corta nas bordas e conta a ligada até agora', () => {
  const A = {ativa: {a: 'tat', i: T0}, seg: [{a: 'gab', i: T0 - min(120), f: T0 - min(60)}, {a: 'gab', i: T0 - min(30), f: T0}]};
  const T = somar(A, T0 - min(90), T0 + min(60), T0 + min(15));
  assert.deepEqual(T, {gab: min(60), tat: min(15)});
  assert.equal(total(T), min(75));
});

test('semana de segunda a domingo, com trecho que atravessa a meia-noite', () => {
  const seg = inicioDoDia('2026-12-14'), ter = inicioDoDia('2026-12-15');
  const A = {seg: [{a: 'gab', i: seg + min(9 * 60), f: seg + min(12 * 60)}, {a: 'cor', i: ter - min(60), f: ter + min(120)}, {a: 'tat', i: seg - min(60), f: seg - min(30)}]};
  const S = semana(A, '2026-12-16', ter + min(600));
  assert.deepEqual(S.dias.map(d => d.dia), ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20']);
  assert.deepEqual(S.dias[0].T, {gab: min(180), cor: min(60)});
  assert.deepEqual(S.dias[1].T, {cor: min(120)});
  assert.deepEqual(S.T, {gab: min(180), cor: min(180)});
  assert.equal(S.total, min(360));
});

test('estado estragado vira objeto válido', () => {
  assert.deepEqual(normalizar(null), {seg: []});
  assert.deepEqual(normalizar({ativa: {a: 'gab'}, seg: [{a: 'gab', i: 2, f: 1}, null, {a: 'tat', i: 1, f: 5, x: 9}]}), {seg: [{a: 'tat', i: 1, f: 5}]});
});

test('Cheguei marca a chegada uma vez e liga o Gabinete, trocando a área ligada', () => {
  const d = {areas: {ativa: {a: 'fam', i: T0 - min(40)}, seg: []}};
  cheguei(d, '2026-12-14', '11:00', T0);
  assert.equal(d.dia['2026-12-14'].chegada, '11:00');
  assert.deepEqual(d.areas, {ativa: {a: 'gab', i: T0}, seg: [{a: 'fam', i: T0 - min(40), f: T0}]});
  cheguei(d, '2026-12-14', '11:30', T0 + min(30));
  assert.equal(d.dia['2026-12-14'].chegada, '11:00');
  assert.deepEqual(d.areas.ativa, {a: 'gab', i: T0});
});

test('formatos de tempo', () => {
  assert.equal(hm(min(125)), '2h05'); assert.equal(hm(min(120)), '2h'); assert.equal(hm(min(45)), '45min');
  assert.equal(relogio(65e3), '1:05'); assert.equal(relogio(3725e3), '1:02:05');
});
