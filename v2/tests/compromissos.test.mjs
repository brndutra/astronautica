import test from 'node:test';
import assert from 'node:assert/strict';
import {SESSOES, compromissos, agendaDoDia, prazosDaSessao, utilAntes, utilDepois, menos, grupos} from '../js/nucleo/compromissos.js';

const prazosEm = dia => compromissos(dia, {rotina: false}).filter(c => c.inteiro).map(c => c.t);
const sessao = s => SESSOES.find(x => x[0] === s);

test('dia útil: recua no fim de semana, avança para o seguinte', () => {
  assert.equal(utilAntes('2027-01-24'), '2027-01-22'); /* domingo → sexta */
  assert.equal(utilAntes('2027-01-23'), '2027-01-22');
  assert.equal(utilAntes('2027-01-20'), '2027-01-20');
  assert.equal(utilDepois('2027-01-29'), '2027-02-01'); /* sexta → segunda */
  assert.equal(menos('2027-01-29', 5), '2027-01-22');
});

test('sessão de 29/01/2027: prazos calculados pela regra', () => {
  const P = Object.fromEntries(prazosDaSessao(sessao('2027-01-29')).map(p => [p.id.split('-')[1], p.dia]));
  assert.deepEqual(P, {
    peco: '2026-12-09',       /* data de recebimento */
    designacao: '2026-12-10', /* dia útil seguinte ao peço dia */
    minutas: '2027-01-19',    /* −10 */
    correcoes: '2027-01-22',  /* −7 */
    liberacao: '2027-01-22',  /* −5 cai no domingo 24 → sexta 22 */
    votar: '2027-01-26',      /* −3 */
    imprimir: '2027-01-28',   /* dia útil anterior */
    pos: '2027-02-01',        /* dia útil seguinte à sexta */
  });
  assert.ok(prazosEm('2027-01-22').includes('Liberação dos votos · sessão de 29/01 (resumo ao Dr. Muta)'));
  assert.ok(prazosEm('2027-01-22').includes('Correções feitas · sessão de 29/01'));
  assert.ok(prazosEm('2026-12-09').includes('Peço dia · pauta de 29/01'));
  assert.ok(prazosEm('2026-12-10').includes('Designação · pauta de 29/01'));
});

test('sessão presencial às 10h; virtual ocupa os dias até a data final e o pós-sessão conta do fim', () => {
  const s = compromissos('2027-01-29', {rotina: false}).find(c => c.id === 'g-sessao-2027-01-29');
  assert.deepEqual([s.i, s.f, s.t, s.loc, s.tipo], ['10:00', '14:00', 'Sessão de julgamento TRgMS', 'Campo Grande/MS · presencial', 'gabinete']);
  for (const d of ['2027-03-22', '2027-03-23', '2027-03-24'])
    assert.ok(prazosEm(d).includes('Sessão virtual TRgMS (assíncrona, até 24/03)'), d);
  assert.ok(!prazosEm('2027-03-25').some(t => t.startsWith('Sessão virtual')));
  assert.ok(prazosEm('2027-03-25').includes('Pós-sessão de 22/03: inteiro teor, confirmação do diretor, chamados'));
  /* virtual de segunda: imprimir no dia útil anterior (sexta) */
  assert.ok(prazosEm('2027-03-19').includes('Imprimir votos com sustentação oral · sessão de 22/03'));
});

test('sessões avulsas: 30/11 às 14h e 15/12 sem horário [VALIDAR]', () => {
  const a = compromissos('2026-11-30', {rotina: false});
  assert.deepEqual(a.filter(c => c.id === 'g-sessao-2026-11-30').map(c => [c.i, c.f]), [['14:00', '17:30']]);
  assert.ok(a.some(c => c.inteiro && c.t === 'Monocráticas: entregar as minutas do mês'));
  assert.ok(prazosEm('2026-12-15').includes('Sessão de julgamento TRgMS [confirmar horário]'));
});

test('fixos: Vigília seg e qui, Inteligência ter, EGP no dia 5 recuando', () => {
  const seg = compromissos('2026-12-14', {rotina: false});
  assert.deepEqual(seg.map(c => [c.id, c.i, c.f]), [['g-imprimir-2026-12-15', null, null], ['g-vigilia-2026-12-14', '11:00', '11:15']]); /* véspera da sessão de 15/12 */
  assert.ok(compromissos('2026-12-17', {rotina: false}).some(c => c.id === 'g-vigilia-2026-12-17'));
  const ter = compromissos('2026-12-15', {rotina: false}).find(c => c.id === 'g-inteligencia-2026-12-15');
  assert.deepEqual([ter.i, ter.f], ['14:00', '16:00']);
  assert.ok(prazosEm('2027-01-05').includes('Presenças do mês anterior no EGP')); /* terça */
  assert.ok(prazosEm('2026-12-04').includes('Presenças do mês anterior no EGP')); /* 05/12/2026 é sábado */
  assert.ok(!prazosEm('2026-12-05').includes('Presenças do mês anterior no EGP'));
});

test('rotina: segunda com dois ciclos, terça com natação, sexta com Escala, domingo e início em 29/11', () => {
  const R = d => compromissos(d, {gabinete: false});
  const seg = R('2026-12-14');
  assert.deepEqual(seg.map(c => c.i), ['05:30', '06:00', '06:30', '08:15', '09:45', '10:20', '18:00', '18:45', '19:45', '20:30', '21:00', '21:45']);
  assert.equal(seg[2].t, 'Estudo · ciclo 1 · Tributário');
  assert.equal(seg[3].t, 'Estudo · ciclo 2 · Português');
  assert.equal(seg[6].t, 'Treino A · peito e tríceps (seguir a sequência)');
  assert.ok(seg.every(c => c.tipo === 'rotina' && c.id.endsWith('-2026-12-14')));
  const ter = R('2026-12-15');
  assert.equal(ter.find(c => c.i === '08:15').t, 'Natação');
  assert.ok(!ter.some(c => c.i === '09:45'));
  assert.equal(ter.find(c => c.i === '19:45').t, 'RLM (bônus, se a noite sobrar)');
  const sex = R('2026-12-18');
  assert.deepEqual(sex.at(-1), {id: 'r-escala-2026-12-18', i: '19:30', f: '22:30', t: 'Escala: sair e explorar (Sabores, Movimento, Cultura, Tribo)', loc: '', tipo: 'rotina'});
  assert.ok(!sex.some(c => c.t.startsWith('Treino')));
  assert.deepEqual(R('2026-12-19').map(c => c.i), ['14:00', '19:30']);
  assert.deepEqual(R('2026-12-13').map(c => c.i), ['07:00', '14:00', '16:00', '19:00', '21:45']);
  assert.deepEqual(R('2026-11-28'), []);
  assert.equal(R('2026-11-29').length, 5);
});

test('ids estáveis e únicos no dia', () => {
  for (const d of ['2026-12-14', '2027-01-22', '2027-03-22', '2026-11-30']) {
    const L = compromissos(d), ids = L.map(c => c.id);
    assert.equal(new Set(ids).size, ids.length, d);
    assert.deepEqual(compromissos(d), L);
  }
});

test('grupos: ausente liga; false desliga', () => {
  assert.deepEqual(grupos(undefined), {gabinete: true, rotina: true});
  assert.deepEqual(grupos({rotina: false}), {gabinete: true, rotina: false});
  assert.equal(compromissos('2026-12-14', {gabinete: false, rotina: false}).length, 0);
});

test('agendaDoDia: soma o programado com os gerados, sem duplicar, e separa os prazos', () => {
  const dados = {dia: {'2027-01-22': {agenda: [
    {id: 'a1', t: 'Reunião', i: '15:00', f: '16:00'},
    {id: 'a2', t: 'banho e jantar', i: '18:45', f: '19:30'},  /* mesmo título e início de um gerado */
    {id: 'r-treino-2027-01-22', t: 'Treino trocado', i: '17:00', f: '18:00'}, /* mesmo id de um gerado (sexta não tem treino; não quebra) */
  ]}}};
  const {blocos, prazos} = agendaDoDia(dados, '2027-01-22');
  assert.deepEqual(blocos.map(b => b.i), [...blocos.map(b => b.i)].sort());
  assert.ok(blocos.some(b => b.id === 'a1' && !b.gerado));
  assert.ok(blocos.every(b => b.i && b.f));
  assert.deepEqual(prazos.map(p => p.t), ['Correções feitas · sessão de 29/01', 'Liberação dos votos · sessão de 29/01 (resumo ao Dr. Muta)', 'Peço dia · pauta de 26/02']);
  assert.ok(prazos.every(p => p.gerado && p.inteiro));
  /* numa segunda, o "Banho e jantar" gerado some quando o usuário já tem o mesmo bloco */
  const seg = agendaDoDia({dia: {'2026-12-14': {agenda: [{id: 'x', t: 'Banho e jantar', i: '18:45', f: '19:45'}]}}}, '2026-12-14').blocos;
  assert.equal(seg.filter(b => b.i === '18:45').length, 1);
  assert.equal(seg.find(b => b.i === '18:45').id, 'x');
  /* mesmo id: fica o do usuário */
  const ter = agendaDoDia({dia: {'2026-12-15': {agenda: [{id: 'g-inteligencia-2026-12-15', t: 'Inteligência (curta)', i: '14:00', f: '15:00'}]}}}, '2026-12-15').blocos;
  assert.deepEqual(ter.filter(b => b.id === 'g-inteligencia-2026-12-15').map(b => b.f), ['15:00']);
});

test('agendaDoDia: preferencias.compromissos desliga cada grupo; aceita o estado com ler()', () => {
  const dados = {preferencias: {compromissos: {rotina: false}}};
  const r = agendaDoDia(dados, '2026-12-14');
  assert.deepEqual(r.blocos.map(b => b.id), ['g-vigilia-2026-12-14']);
  const estado = {ler: (c, p) => c === 'preferencias.compromissos' ? {gabinete: false} : p};
  const s = agendaDoDia(estado, '2027-01-22');
  assert.deepEqual(s.prazos, []);
  assert.ok(s.blocos.length > 0 && s.blocos.every(b => b.tipo === 'rotina'));
  assert.deepEqual(agendaDoDia({}, 'lixo'), {blocos: [], prazos: []});
});
