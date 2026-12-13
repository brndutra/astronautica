/* Compromissos fixos: o calendário da Turma Regional de MS com os prazos do gabinete e a rotina pessoal.
   Nada disto é gravado no estado: a lista de cada dia é gerada aqui, sempre igual para o mesmo dia.
   Dados e regras vêm da versão original (src/app/47-calendario-da-turma.js e 48-rotina-pessoal.js), reescritos.

   compromissos(dia, grupos)  lista do dia (AAAA-MM-DD): {id, i, f, t, tipo, loc, area?} com hora,
                              ou {id, i:null, f:null, inteiro:true, t, tipo, loc} para o dia inteiro (prazos).
                              tipo = 'gabinete' | 'rotina'; grupos = {gabinete, rotina} (ausente = ligado).
   agendaDoDia(estado, dia)   o ponto único da agenda exibida: {blocos, prazos}. blocos = o que o usuário programou
                              (dia.<d>.agenda) + os gerados com hora, sem duplicar (mesmo id, ou mesmo título e
                              mesmo início), em ordem de início; prazos = os gerados de dia inteiro. Os gerados
                              levam gerado:true. Liga e desliga cada grupo por preferencias.compromissos.

   Regras dos prazos de cada sessão (contados da data da sessão; dia não útil recua para o dia útil anterior):
     peço dia = data de recebimento do comunicado ("pautar até") · designação = dia útil seguinte ao peço dia
     minutas prontas = 10 dias antes · correções feitas = 7 antes · liberação dos votos = 5 antes (resumo ao Dr. Muta)
     votar nos processos dos outros gabinetes = 3 antes · imprimir votos com sustentação oral = dia útil anterior
     pós-sessão (inteiro teor, confirmação do diretor, chamados) = dia útil seguinte (na virtual, ao fim dela).
   Fixos do gabinete: Vigília (segunda e quinta, 11h, 15 min) · Inteligência (terça, 14h–16h)
     · presenças no EGP (dia 5; não útil → dia útil anterior). Feriados não entram na conta. */

/* Sessões oficiais (Comunicado da Presidência da TRgMS de 23/11/2026, SEI 0033702-60.2026.4.03.8000: calendário 2027).
   [data da sessão, recebimento (peço dia), tipo, extra]
   tipo 'p' = presencial, sexta 10h · 'v' = virtual assíncrona (extra = data final) · 'x' = avulsa (extra = hora, se houver) */
export const SESSOES = [
  ['2026-11-30', '', 'x', '14:00'],             /* sessão remarcada de 27/11 para 30/11, às 14h */
  ['2026-12-15', '', 'x', ''],                  /* [VALIDAR] horário e tipo */
  ['2027-01-29', '2026-12-09', 'p'], ['2027-02-12', '2027-01-08', 'p'], ['2027-02-26', '2027-01-22', 'p'],
  ['2027-03-12', '2027-02-04', 'p'], ['2027-03-22', '2027-02-16', 'v', '2027-03-24'], ['2027-04-02', '2027-02-26', 'p'],
  ['2027-04-16', '2027-03-10', 'p'], ['2027-04-30', '2027-03-29', 'p'], ['2027-05-14', '2027-04-09', 'p'],
  ['2027-05-24', '2027-04-19', 'v', '2027-05-26'], ['2027-06-04', '2027-04-30', 'p'], ['2027-06-18', '2027-05-13', 'p'],
  ['2027-07-02', '2027-05-31', 'p'], ['2027-07-16', '2027-06-14', 'p'], ['2027-07-30', '2027-06-28', 'p'],
  ['2027-08-13', '2027-07-09', 'p'], ['2027-08-23', '2027-07-20', 'v', '2027-08-25'], ['2027-09-03', '2027-07-29', 'p'],
  ['2027-09-17', '2027-08-13', 'p'], ['2027-10-01', '2027-08-25', 'p'], ['2027-10-15', '2027-09-10', 'p'],
  ['2027-10-27', '2027-09-20', 'v', '2027-10-29'], ['2027-11-12', '2027-10-07', 'p'], ['2027-11-26', '2027-10-20', 'p'],
  ['2027-12-01', '2027-10-26', 'v', '2027-12-01'], ['2027-12-10', '2027-11-04', 'p'],
];
/* prazos avulsos combinados: [dia, título] */
export const AVULSOS = [['2026-11-30', 'Monocráticas: entregar as minutas do mês']];

/* Rotina pessoal combinada, a partir de 29/11/2026. Matérias da semana e treinos em sequência A→B→C→D
   (nunca dois dias sem treinar). Ter e qui não têm o 2º ciclo: no lugar dele, natação. */
export const ROTINA_INICIO = '2026-11-29';
const ESTUDO = { 1: ['Tributário', 'Português'], 2: ['Previdenciário', null], 3: ['Constitucional', 'Francês'], 4: ['Administrativo', null], 5: ['Ambiental', 'Tributário'] };
const TREINO = { 1: 'A · peito e tríceps', 2: 'B · costas e bíceps', 3: 'C · pernas', 4: 'D · ombros' };
const ESCALA = 'Escala: sair e explorar (Sabores, Movimento, Cultura, Tribo)';
const DEITAR = 'Deitar · dormir às 22h';

/* ---------- datas (chaves AAAA-MM-DD, meio-dia local para não tropeçar no horário de verão) ---------- */
const dois = n => String(n).padStart(2, '0');
const data = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const chave = x => `${x.getFullYear()}-${dois(x.getMonth() + 1)}-${dois(x.getDate())}`;
const mais = (k, n) => { const x = data(k); x.setDate(x.getDate() + n); return chave(x); };
const semanaDe = k => data(k).getDay();
const util = k => { const w = semanaDe(k); return w !== 0 && w !== 6; };
export function utilAntes(k) { while (!util(k)) k = mais(k, -1); return k; }
export function utilDepois(k) { do k = mais(k, 1); while (!util(k)); return k; }
export const menos = (k, n) => utilAntes(mais(k, -n));
const dm = k => k.slice(8) + '/' + k.slice(5, 7);
const somaMin = (hm, n) => { const [h, m] = hm.split(':').map(Number), t = h * 60 + m + n; return dois(Math.floor(t / 60)) + ':' + dois(t % 60); };

/* ---------- gabinete ---------- */
/* prazos de uma sessão: [{dia, id, t}] (o id já leva a data da sessão) */
export function prazosDaSessao([s, peco, tipo, extra]) {
  const d = dm(s), r = [], p = (dia, nome, t) => r.push({ dia, id: `g-${nome}-${s}`, t });
  if (peco) { p(peco, 'peco', 'Peço dia · pauta de ' + d); p(utilDepois(peco), 'designacao', 'Designação · pauta de ' + d); }
  p(menos(s, 10), 'minutas', 'Minutas prontas · sessão de ' + d);
  p(menos(s, 7), 'correcoes', 'Correções feitas · sessão de ' + d);
  p(menos(s, 5), 'liberacao', 'Liberação dos votos · sessão de ' + d + ' (resumo ao Dr. Muta)');
  p(menos(s, 3), 'votar', 'Votar nos outros gabinetes · sessão de ' + d);
  p(menos(s, 1), 'imprimir', 'Imprimir votos com sustentação oral · sessão de ' + d);
  p(utilDepois(tipo === 'v' ? extra : s), 'pos', 'Pós-sessão de ' + d + ': inteiro teor, confirmação do diretor, chamados');
  return r;
}

const hora = (id, i, min, t, loc = '', area) => ({ id, i, f: somaMin(i, min), t, loc, ...(area ? { area } : {}) });
const inteiro = (id, t, loc = '') => ({ id, i: null, f: null, inteiro: true, t, loc });

/* índice dos itens datados do gabinete (sessões, prazos e avulsos), montado uma vez */
let INDICE = null;
function indice() {
  if (INDICE) return INDICE;
  INDICE = new Map();
  const poe = (dia, item) => { if (!INDICE.has(dia)) INDICE.set(dia, []); INDICE.get(dia).push(item); };
  for (const s of SESSOES) {
    const [dia, , tipo, extra] = s, id = 'g-sessao-' + dia;
    if (tipo === 'v') for (let k = dia; k <= extra; k = mais(k, 1)) poe(k, inteiro(id, 'Sessão virtual TRgMS (assíncrona, até ' + dm(extra) + ')', 'Ambiente virtual'));
    else if (tipo === 'p') poe(dia, hora(id, '10:00', 240, 'Sessão de julgamento TRgMS', 'Campo Grande/MS · presencial', 'gabinete'));
    else if (extra) poe(dia, hora(id, extra, 210, 'Sessão de julgamento TRgMS', '', 'gabinete'));
    else poe(dia, inteiro(id, 'Sessão de julgamento TRgMS [confirmar horário]'));
    for (const p of prazosDaSessao(s)) poe(p.dia, inteiro(p.id, p.t));
  }
  AVULSOS.forEach(([dia, t], n) => poe(dia, inteiro(`g-avulso-${dia}-${n}`, t)));
  return INDICE;
}

function gabinete(dia) {
  const w = semanaDe(dia), r = [...(indice().get(dia) || [])];
  if (w === 1 || w === 4) r.push(hora('g-vigilia-' + dia, '11:00', 15, 'Vigília: pauta, atrasos, retiradas e chamados', 'Gabinete', 'gabinete'));
  if (w === 2) r.push(hora('g-inteligencia-' + dia, '14:00', 120, 'Inteligência: acervo, temas repetidos e modelos', 'Gabinete', 'gabinete'));
  if (utilAntes(dia.slice(0, 8) + '05') === dia) r.push(inteiro('g-egp-' + dia, 'Presenças do mês anterior no EGP'));
  return r;
}

/* ---------- rotina pessoal ---------- */
function rotina(dia) {
  if (dia < ROTINA_INICIO) return [];
  const w = semanaDe(dia), r = [], H = (nome, i, min, t, area, loc) => r.push(hora(`r-${nome}-${dia}`, i, min, t, loc, area));
  if (w >= 1 && w <= 5) {
    const [c1, c2] = ESTUDO[w];
    H('alvorada', '05:30', 30, 'Alvorada: luz, água, sonho, vácuo, corda, orações e afirmações');
    H('cafe', '06:00', 30, 'Café da manhã e plano do dia (bateria, missão, caixas)');
    H('ciclo1', '06:30', 90, 'Estudo · ciclo 1 · ' + c1, 'tatica');
    if (c2) { H('ciclo2', '08:15', 90, 'Estudo · ciclo 2 · ' + c2, 'tatica'); H('revisao', '09:45', 35, 'Revisão e flashcards', 'tatica'); }
    else H('natacao', '08:15', 90, 'Natação', 'corpo');
    H('ida', '10:20', 40, 'Banho, lanche e ida ao gabinete');
    if (w <= 4) {
      H('treino', '18:00', 45, 'Treino ' + TREINO[w] + ' (seguir a sequência)', 'corpo', 'Pleno Vigor');
      H('jantar', '18:45', 60, 'Banho e jantar');
      if (w === 2) H('bonus', '19:45', 25, 'RLM (bônus, se a noite sobrar)', 'tatica');
      else if (w === 4) H('bonus', '19:45', 25, 'Português (bônus, se a noite sobrar)', 'tatica');
      else H('cuidados', '19:45', 30, 'Tarefa útil (10 min) e cuidados pessoais');
      H('fogueira', '20:30', 30, 'Fogueira: fechar o dia, gastos e roupa de amanhã');
      H('leitura', '21:00', 45, 'Desacelerar: leitura (Percy Jackson) e chá, telas apagadas');
      H('deitar', '21:45', 15, DEITAR);
    } else H('escala', '19:30', 180, ESCALA);
  }
  if (w === 6) { H('tarde', '14:00', 180, 'Tarde livre: jogos, HQs e escrita'); H('escala', '19:30', 180, ESCALA); }
  if (w === 0) {
    H('parque', '07:00', 90, 'Parque ao ar livre: corrida ou caminhada, sol e grama', 'corpo');
    H('espiritualidade', '14:00', 90, 'Espiritualidade: universo, runas e tarô');
    H('financas', '16:00', 90, 'Receita da semana e finanças');
    H('preparacao', '19:00', 90, 'Preparação da semana: roupa, marmitas e plano no app');
    H('deitar', '21:45', 15, DEITAR);
  }
  return r;
}

/* ---------- a lista do dia ---------- */
const ordem = (a, b) => (a.i || '').localeCompare(b.i || '') || (a.f || '').localeCompare(b.f || '');
export function grupos(pref) { const p = pref && typeof pref === 'object' ? pref : {}; return { gabinete: p.gabinete !== false, rotina: p.rotina !== false }; }
export function compromissos(dia, quais) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dia))) return [];
  const g = grupos(quais);
  return [
    ...(g.gabinete ? gabinete(dia).map(x => ({ ...x, tipo: 'gabinete' })) : []),
    ...(g.rotina ? rotina(dia).map(x => ({ ...x, tipo: 'rotina' })) : []),
  ].sort(ordem);
}

/* estado = o módulo de estado (com ler) ou um objeto de dados no formato de astro2 */
const leitor = e => typeof e?.ler === 'function' ? e.ler : (c, p) => { let n = e; for (const k of c.split('.')) { if (n == null || typeof n !== 'object' || !Object.hasOwn(n, k)) return p; n = n[k]; } return n === undefined ? p : n; };
const mesmo = a => String(a.t || '').trim().toLowerCase() + '|' + a.i;
export function agendaDoDia(estado, dia) {
  const ler = leitor(estado), L = ler('dia.' + dia + '.agenda', []);
  const proprios = (Array.isArray(L) ? L : []).filter(a => a && typeof a.i === 'string' && typeof a.f === 'string');
  const ids = new Set(proprios.map(a => a.id)), chaves = new Set(proprios.map(mesmo));
  const gerados = compromissos(dia, ler('preferencias.compromissos', {})).filter(g => !ids.has(g.id)).map(g => ({ ...g, gerado: true }));
  return {
    blocos: [...proprios, ...gerados.filter(g => !g.inteiro && !chaves.has(mesmo(g)))].sort(ordem),
    prazos: gerados.filter(g => g.inteiro),
  };
}
