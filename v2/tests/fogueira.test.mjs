import test from 'node:test';
import assert from 'node:assert/strict';
import { pendente, amanha, primeiraFlecha, horariosDeDeitar, frase, linhaDoDia, valor, acordarValido, TITULO, GENERO } from '../js/nucleo/fogueira.js';

const as = (h, m = 0) => new Date(2026, 11, 14, h, m);

test('abre sozinha só à noite (20h–23h59) e uma vez por dia', () => {
  assert.equal(pendente({}, as(20)), true);
  assert.equal(pendente(undefined, as(23, 59)), true);
  assert.equal(pendente({}, as(19, 59)), false);
  assert.equal(pendente({}, as(0, 30)), false);
  assert.equal(pendente({ fogueira: { visto: true } }, as(21)), false);
  assert.equal(pendente({ fogueira: { fim: '21:40' } }, as(22)), false);
});

test('nomes por tema, com o artigo de cada um', () => { assert.deepEqual(TITULO, { acampamento: 'Fogueira', valhala: 'Fogueira', egito: 'Braseiro' }); assert.equal(GENERO.egito[0], 'o'); assert.equal(GENERO.acampamento[0], 'a'); });

test('amanhã vira o mês e o ano', () => {
  assert.equal(amanha('2026-12-14'), '2026-12-15');
  assert.equal(amanha('2026-12-31'), '2027-01-01');
  assert.equal(amanha('2026-02-28'), '2026-03-01');
});

test('primeira flecha vai na posição 0 sem apagar as outras', () => {
  const L = [{ t: 'velha', ok: true }, { t: 'segunda', ok: true }, { t: 'terceira', ok: false }];
  assert.deepEqual(primeiraFlecha(L, ' Minutar o voto '), [{ t: 'Minutar o voto', ok: false }, { t: 'segunda', ok: true }, { t: 'terceira', ok: false }]);
  assert.deepEqual(L[0], { t: 'velha', ok: true }, 'não mexe na lista recebida');
  assert.deepEqual(primeiraFlecha(undefined, 'Ler'), [{ t: 'Ler', ok: false }, { t: '', ok: false }, { t: '', ok: false }]);
  assert.deepEqual(primeiraFlecha([{ t: 'Ler', ok: true }], 'Ler')[0], { t: 'Ler', ok: true }, 'mesmo texto mantém o feito');
  assert.deepEqual(primeiraFlecha([, { t: 'b', ok: false }], 'a').slice(0, 2), [{ t: 'a', ok: false }, { t: 'b', ok: false }]);
});

test('frase: para acordar às 05:30, o sono começa às 22:00 ou às 20:30', () => {
  assert.deepEqual(frase('05:30'), { acordar: '05:30', cinco: '22:00', seis: '20:30' });
  assert.deepEqual(frase('lixo'), frase('05:30'));
});

test('horários de deitar: ciclos de 90 min + 15 min para adormecer', () => {
  const L = horariosDeDeitar('05:30', '19:00');
  assert.deepEqual(L.map(x => [x.ciclos, x.deita, x.dorme, x.sono]), [[6, '20:15', '20:30', '9h'], [5, '21:45', '22:00', '7h30'], [4, '23:15', '23:30', '6h'], [3, '00:45', '01:00', '4h30']]);
  assert.deepEqual(L.map(x => x.proximo), [true, false, false, false]);
});

test('o próximo horário possível depende de agora, inclusive depois da meia-noite', () => {
  const p = agora => horariosDeDeitar('05:30', agora).find(x => x.proximo)?.deita ?? null;
  assert.equal(p('21:10'), '21:45');
  assert.equal(p('21:45'), '21:45');
  assert.equal(p('21:46'), '23:15');
  assert.equal(p('00:10'), '00:45');
  assert.equal(p('00:50'), null);
  assert.equal(p('03:00'), null);
  assert.equal(horariosDeDeitar('05:30', '21:10').filter(x => x.cabe).length, 3);
});

test('acordar válido', () => {
  assert.equal(acordarValido('05:30'), true);
  assert.equal(acordarValido('24:00'), false);
  assert.equal(acordarValido(''), false);
});

test('a linha do dia entra como registro da Proa e não duplica', () => {
  const c0 = [{ id: 'x', dia: '2026-12-13', t: 'antes', tipo: 'registro' }];
  const c1 = linhaDoDia(c0, { id: 'c-fogueira-2026-12-14', dia: '2026-12-14', t: ' Dia bom ' });
  assert.deepEqual(c1[0], { id: 'c-fogueira-2026-12-14', dia: '2026-12-14', t: 'Dia bom', tipo: 'registro' });
  assert.equal(c1.length, 2);
  const c2 = linhaDoDia(c1, { id: 'c-fogueira-2026-12-14', dia: '2026-12-14', t: 'Dia muito bom' });
  assert.equal(c2.length, 2);
  assert.equal(c2[0].t, 'Dia muito bom');
  assert.deepEqual(linhaDoDia(c2, { id: 'c-fogueira-2026-12-14', dia: '2026-12-14', t: ' ' }), c0);
  assert.equal(c0.length, 1, 'não mexe na lista recebida');
});

test('valor do gasto', () => {
  assert.equal(valor('12,50'), 12.5);
  assert.equal(valor('R$ 8'), 8);
  assert.equal(valor('1.234,56'), 1234.56);
  assert.equal(valor('12.5'), 12.5);
  assert.equal(valor('abc'), 0);
  assert.equal(valor('-3'), 0);
});
