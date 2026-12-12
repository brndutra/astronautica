/* Alvorada: as regras do ritual da manhã, sem DOM (testadas em tests/alvorada.test.mjs).
   Dados:
     dia.<AAAA-MM-DD>.alvorada  { acordou:'05:42', sonho, feitos:{luz,agua,corda,vacuo,along,oracao,visual,cafe},
                                  ditas:{<id>:n}, fim:'06:20', xp:true } — {visto:true} quando fechada sem começar
     dia.<AAAA-MM-DD>.bateria   1 a 5
     dia.<AAAA-MM-DD>.missao    a frase da missão do dia
     cadastro.afirmacoes        [{id, t, rep}]
     cadastro.alvorada          {chegada:'11:00', trajeto:20} */

export const TITULO = { acampamento: 'Alvorada', valhala: 'Despertar', egito: 'Nascer de Rá' };
export const PLAYLIST = 'https://open.spotify.com/playlist/5WraeRPavspPb5s6BsJ4sx';
export const MURAL = 'https://br.pinterest.com/brndutrams/the-sovereign-me-mine/';
export const XP_ALVORADA = 10;
export const VISUAL_SEG = 180;

/* afirmações aprovadas; cada uma dita 3 vezes */
export const AFIRMACOES_PADRAO = [
  ['a1', 'Eu sou Bruno Dutra, prosperidade vem para mim, facilidade agora.'],
  ['a2', 'Eu sou Bruno Dutra, analista judiciário do TRF3.'],
  ['a3', 'Eu sou Bruno Dutra, aprovado, nomeado e empossado analista judiciário do TRF3, e sigo em exercício no gabinete do Desembargador Carlos Muta.'],
  ['a4', 'Eu sou Bruno Dutra, chefe de gabinete do Desembargador Carlos Muta, seguro e estável no meu lugar, e conduzo minha equipe com excelência e leveza.'],
  ['a5', 'Meus ombros são largos e fortes.'],
  ['a6', 'Meu peito é firme.'],
  ['a7', 'Meu abdômen é definido.'],
  ['a8', 'Minha pele é macia como a de um bebê.'],
  ['a9', 'Eu sou lindo, naturalmente, e cada vez mais.'],
].map(([id, t]) => ({ id, t, rep: 3 }));

/* afirmação nunca leva termo negativo, nem para negar algo ruim */
export const NEGATIVOS = ['não', 'nao', 'nunca', 'jamais', 'nem', 'medo', 'nada', 'ninguém', 'ninguem', 'nenhum', 'nenhuma', 'sem'];
export function termoNegativo(t) {
  const palavras = String(t || '').toLowerCase().match(/\p{L}+/gu) || [];
  return palavras.find(p => NEGATIVOS.includes(p)) || null;
}

export function afirmacoes(cadastro) {
  const L = Array.isArray(cadastro) ? cadastro.filter(a => a && a.id && String(a.t || '').trim()) : [];
  return (L.length ? L : AFIRMACOES_PADRAO).map(a => ({ id: a.id, t: String(a.t).trim(), rep: Math.min(21, Math.max(1, Math.round(+a.rep) || 3)) }));
}

/* valida a lista editada: devolve {ok, lista} ou {ok:false, erros:[{i, termo}]} */
export function validarAfirmacoes(linhas, novoId) {
  const lista = [], erros = [];
  linhas.forEach((l, i) => {
    const t = String(l.t || '').trim();
    if (!t) return;
    const termo = termoNegativo(t);
    if (termo) erros.push({ i, termo });
    lista.push({ id: l.id || novoId('a'), t, rep: Math.min(21, Math.max(1, Math.round(+l.rep) || 3)) });
  });
  if (erros.length) return { ok: false, erros };
  if (!lista.length) return { ok: false, erros: [], vazia: true };
  return { ok: true, lista };
}

/* a próxima afirmação a dizer: a primeira que ainda não completou as repetições */
export function proximaAfirmacao(lista, ditas = {}) {
  const i = lista.findIndex(a => (ditas[a.id] || 0) < a.rep);
  return i < 0 ? null : i;
}

const min = hm => { const [h, m] = String(hm || '').split(':').map(Number); return Number.isFinite(h) ? h * 60 + (m || 0) : null; };
const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

/* hora de sair: até "adiantado" chega com folga; até "limite" chega no horário; depois, atrasado */
export function saida(chegada = '11:00', trajeto = 20, folga = 15) {
  const c = min(chegada) ?? 660, t = Math.max(0, +trajeto || 0);
  return { adiantado: hm(c - t - folga), limite: hm(c - t) };
}
export function situacaoSaida(agora, s) {
  const a = min(agora);
  return a <= min(s.adiantado) ? 'adiantado' : a <= min(s.limite) ? 'no-horario' : 'atrasado';
}

/* abre sozinha de manhã (4h–12h) enquanto o dia não tem registro da Alvorada */
export function pendente(dia, agora = new Date()) {
  const h = agora.getHours();
  return h >= 4 && h < 12 && !(dia && dia.alvorada);
}
