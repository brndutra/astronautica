/* Oráculo do dia: um arcano maior (22) e uma runa (24), tirados uma vez por dia; mudam à meia-noite.
   O sorteio depende só da data, então reabrir o app não troca a carta. Listas e frases vindas do app original.
   Dados: dia.<AAAA-MM-DD>.oraculo { arcano: i, runa: i } (cada um só aparece depois de tirado). */
import { esc } from './dom.js';

/* [numeral, nome, símbolo, frase] */
export const ARCANOS = [
  ["0", "O Louco", "✦", "Pule primeiro. O mapa se desenha no caminho."],
  ["I", "O Mago", "Δ", "As ferramentas já estão na mesa. Escolha uma e comece."],
  ["II", "A Sacerdotisa", "☾", "Antes de agir, escute o que ficou em silêncio."],
  ["III", "A Imperatriz", "❦", "Cuide do que está crescendo. Regar também é trabalho."],
  ["IV", "O Imperador", "▣", "Hoje a estrutura vence a vontade. Monte a grade e siga."],
  ["V", "O Hierofante", "Ψ", "Volte ao método que já funcionou. Tradição também é atalho."],
  ["VI", "Os Enamorados", "∞", "Uma escolha de cada vez. Dizer sim a uma coisa é dizer não a outra."],
  ["VII", "O Carro", "Λ", "Segure as rédeas e vá. Movimento resolve mais que plano."],
  ["VIII", "A Força", "Ω", "Coragem é fazer com calma o que dá medo."],
  ["IX", "O Eremita", "◌", "Um bloco sozinho, em silêncio, rende mais que o dia inteiro com barulho."],
  ["X", "A Roda da Fortuna", "◎", "O ciclo gira. Aproveite a subida e não brigue com a descida."],
  ["XI", "A Justiça", "Σ", "Feche as contas: o que você prometeu, o que você entregou."],
  ["XII", "O Enforcado", "Θ", "Pausa não é derrota. Às vezes o ângulo certo vem de cabeça para baixo."],
  ["XIII", "A Morte", "Φ", "Encerre algo hoje. O que termina abre espaço."],
  ["XIV", "A Temperança", "≈", "Nem tudo nem nada: a dose certa é a que dá para repetir amanhã."],
  ["XV", "O Diabo", "Ξ", "Note a corrente que te prende a uma tela. Solte um elo."],
  ["XVI", "A Torre", "Π", "Se algo desabar, era frágil. Reconstrua com tijolo melhor."],
  ["XVII", "A Estrela", "✧", "Esperança com tarefa: um passo pequeno na direção certa."],
  ["XVIII", "A Lua", "◑", "Nem todo medo é aviso. Confira antes de fugir."],
  ["XIX", "O Sol", "☉", "Dia de brilhar sem pedir licença. Mostre o que fez."],
  ["XX", "O Julgamento", "Γ", "Olhe para trás com gentileza e chame a próxima versão de você."],
  ["XXI", "O Mundo", "◯", "Um ciclo se fecha. Comemore antes de abrir outro."]
];
/* [glifo, nome, frase] */
export const RUNAS = [
  ["ᚠ", "Fehu", "o que você já tem rende se for usado hoje"],
  ["ᚢ", "Uruz", "força bruta: comece pelo mais pesado"],
  ["ᚦ", "Thurisaz", "um espinho no caminho: contorne, não brigue"],
  ["ᚨ", "Ansuz", "a palavra certa abre a porta: escreva, pergunte"],
  ["ᚱ", "Raido", "a viagem é o método: siga a rota marcada"],
  ["ᚲ", "Kenaz", "a tocha acende: estude o que estava escuro"],
  ["ᚷ", "Gebo", "troca justa: peça ajuda e ofereça"],
  ["ᚹ", "Wunjo", "alegria de tarefa feita: feche uma pendência"],
  ["ᚺ", "Hagalaz", "granizo passa: aguente o dia ruim sem decidir nada grande"],
  ["ᚾ", "Naudiz", "a necessidade ensina: faça só o essencial"],
  ["ᛁ", "Isaz", "gelo: pare o que está girando à toa"],
  ["ᛃ", "Jera", "colheita: o esforço de antes paga hoje"],
  ["ᛇ", "Eihwaz", "o teixo resiste: persistência, não pressa"],
  ["ᛈ", "Perthro", "o copo dos dados: deixe espaço para o imprevisto"],
  ["ᛉ", "Algiz", "proteção: guarde os limites do seu tempo"],
  ["ᛊ", "Sowilo", "o sol guia: vá direto ao alvo"],
  ["ᛏ", "Tiwaz", "Tyr: cumpra o combinado, mesmo custando"],
  ["ᛒ", "Berkano", "crescimento lento: cuide do começo"],
  ["ᛖ", "Ehwaz", "cavalo e cavaleiro: confie na parceria"],
  ["ᛗ", "Mannaz", "você entre os outros: alinhe com a equipe"],
  ["ᛚ", "Laguz", "a água segue: vá com o fluxo, não contra"],
  ["ᛜ", "Ingwaz", "semente guardada: termine antes de começar outra"],
  ["ᛞ", "Dagaz", "amanhecer: a virada começa num passo"],
  ["ᛟ", "Othala", "a casa: arrume o que é seu"]
];

function semente(dia, sal) { let h = sal === 'runa' ? 7 : 0; const s = dia + '|' + sal; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
export const indiceArcano = dia => semente(dia, 'arcano') % ARCANOS.length;
export const indiceRuna = dia => semente(dia, 'runa') % RUNAS.length;

export function lido(estado, dia) {
  const o = estado.ler('dia.' + dia + '.oraculo', {}) || {};
  return { arcano: Number.isInteger(o.arcano) ? ARCANOS[o.arcano] : null, runa: Number.isInteger(o.runa) ? RUNAS[o.runa] : null };
}
export function tirar(estado, dia, tipo) {
  estado.mudar('dia.' + dia + '.oraculo', o => {
    o = o || {};
    if (tipo === 'arcano' && !Number.isInteger(o.arcano)) o.arcano = indiceArcano(dia);
    if (tipo === 'runa' && !Number.isInteger(o.runa)) o.runa = indiceRuna(dia);
    return o;
  }, {});
}

/* as duas cartas lado a lado; viram ao toque (data-oraculo="arcano|runa") */
export function html(estado, dia, compacto = false) {
  const o = lido(estado, dia);
  const carta = (tipo, x, glifo, rot, nome, frase) => '<button type="button" class="orc-carta' + (x ? ' virada' : '') + '" data-oraculo="' + tipo + '"' + (x ? ' disabled' : '') + (x && compacto ? ' title="' + esc(nome + ' · ' + frase) + '"' : '') +
    ' aria-label="' + esc(x ? rot + ' do dia: ' + nome + '. ' + frase : 'tirar o ' + rot + ' do dia') + '">' +
    '<i aria-hidden="true">' + esc(glifo) + '</i><span><small>' + esc(rot) + ' do dia</small><b>' + esc(x ? nome : 'tirar') + '</b>' +
    (x && !compacto ? '<em>' + esc(frase) + '</em>' : '') + '</span></button>';
  const a = o.arcano, r = o.runa;
  return '<div class="orc' + (compacto ? ' compacto' : '') + '">' +
    carta('arcano', a, a ? a[2] : '✦', 'arcano', a ? a[0] + ' · ' + a[1] : '', a ? a[3] : '') +
    carta('runa', r, r ? r[0] : 'ᚱ', 'runa', r ? r[1] : '', r ? r[2] : '') + '</div>';
}
