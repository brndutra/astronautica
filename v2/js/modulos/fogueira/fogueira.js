/* Fogueira: o ritual da noite, par da Alvorada, numa janela por cima do Posto.
   Abre sozinha à noite (20h–23h59) na primeira vez do dia (app.js) e pela faixa das 21h do mar.
   Passos: o dia em uma olhada · gastos do dia · amanhã (primeira flecha e roupa) · uma linha do dia · deitar.
   Regras e caminhos dos dados em nucleo/fogueira.js. */
import { esc, moeda } from '../../nucleo/dom.js';
import { hoje, hora, dataPorExtenso } from '../../nucleo/datas.js';
import { fecharSobreposto } from '../../nucleo/modulos.js';
import { AREAS, somar, inicioDoDia, hm as horasMin } from '../../nucleo/areas.js';
import * as F from '../../nucleo/fogueira.js';

const PASSOS = [['olhada', 'O dia'], ['gastos', 'Gastos'], ['amanha', 'Amanhã'], ['linha', 'Uma linha'], ['deitar', 'Deitar']];
const BATERIA = ['vazia', 'baixa', 'média', 'boa', 'cheia'];
const CHAMA = '<svg class="fg-chama" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.8 5.6 4.8 10.4a4.8 4.8 0 0 1-9.6 0c0-2.2 1.1-3.6 2.3-4.8.2 1.6.9 2.6 1.9 3.1-.6-3.4.2-6.2.6-8.7z" fill="currentColor"/><path d="M5 21.2h14M7.5 19.4l9-2.4M16.5 19.4l-9-2.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>';

export default {
  id: 'fogueira',
  css: 'fogueira.css',
  montar(alvo, { estado, tema }) {
    const ac = new AbortController(), d = hoje(), am = F.amanha(d), K = x => 'dia.' + d + '.' + x, KA = x => 'dia.' + am + '.' + x;
    let i = 0;
    const fog = () => { const f = estado.ler(K('fogueira'), {}) || {}; return f.visto ? {} : f; };
    const muda = fn => estado.mudar(K('fogueira'), f => { f = f && !f.visto ? f : {}; fn(f); return f; }, {});
    const acordar = () => { const a = (estado.ler('cadastro.fogueira', {}) || {}).acordar; return F.acordarValido(a) ? a : F.ACORDAR; };
    const linhaAtual = () => { const id = fog().linha; return id ? (estado.ler('capturas', []).find(x => x && x.id === id) || null) : null; };

    function passoFeito(p) {
      const f = fog();
      if (p === 'olhada') return !!f.missao || (!estado.ler(K('missao'), '') && !!(f.gastos || f.linha || f.fim));
      if (p === 'gastos') return !!f.gastos;
      if (p === 'amanha') return !!String((estado.ler(KA('prioridades'), []) || [])[0]?.t || '').trim();
      if (p === 'linha') return !!linhaAtual();
      if (p === 'deitar') return !!f.fim;
      return false;
    }

    function olhada() {
      const D = estado.ler('dia.' + d, {}) || {}, f = fog(), missao = String(D.missao || '').trim();
      const P = (Array.isArray(D.prioridades) ? D.prioridades : []).filter(p => p && String(p.t || '').trim());
      const fim = inicioDoDia(d) + 864e5, T = somar(estado.ler('areas', {}), inicioDoDia(d), fim, Math.min(Date.now(), fim));
      const A = AREAS.filter(a => T[a.id] > 0), maior = Math.max(1, ...A.map(a => T[a.id]));
      let h = '<h3>O dia em uma olhada</h3>';
      h += missao
        ? '<div class="fg-bloco"><span class="k">missão do dia</span><blockquote class="fg-missao">' + esc(missao) + '</blockquote><b class="fg-perg">Cumprida?</b>' +
          '<div class="fg-opcoes" role="radiogroup" aria-label="Missão cumprida?">' + F.MISSAO.map(([v, n]) => '<button type="button" role="radio" data-missao="' + v + '" aria-checked="' + (f.missao === v) + '">' + esc(n) + '</button>').join('') + '</div></div>'
        : '<div class="fg-bloco"><span class="k">missão do dia</span><p class="fg-leve">O dia correu sem frase de missão. Ele conta do mesmo jeito.</p></div>';
      if (P.length) h += '<div class="fg-bloco"><span class="k">prioridades · ' + P.filter(p => p.ok).length + ' de ' + P.length + ' feitas</span><ul class="fg-prio">' +
        P.map(p => '<li class="' + (p.ok ? 'ok' : '') + '"><i aria-hidden="true"></i><span>' + esc(p.t) + '</span>' + (p.ok ? '<small class="fg-sr">feita</small>' : '') + '</li>').join('') + '</ul></div>';
      if (A.length) h += '<div class="fg-bloco"><span class="k">tempo por área</span><ul class="fg-areas">' +
        A.map(a => '<li style="--ar:' + a.cor + ';--w:' + (T[a.id] / maior * 100).toFixed(1) + '%"><span>' + esc(a.nome) + '</span><i aria-hidden="true"></i><b>' + horasMin(T[a.id]) + '</b></li>').join('') + '</ul></div>';
      const fatos = [];
      if (D.chegada) fatos.push(['chegada', D.chegada]);
      if (D.bateria) fatos.push(['bateria da manhã', BATERIA[D.bateria - 1] || D.bateria]);
      if (fatos.length) h += '<dl class="fg-fatos">' + fatos.map(([k, v]) => '<div><dt class="k">' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>';
      return h;
    }

    function gastos() {
      const G = estado.ler(K('gastos'), []) || [], tot = G.reduce((s, g) => s + (Number(g.valor) || 0), 0);
      return '<h3>Gastos do dia</h3><p>Confira o que saiu hoje e inclua o que faltou.</p>' +
        (G.length ? '<ul class="fg-gastos">' + G.map((g, k) => '<li><span>' + esc(g.desc || 'sem descrição') + '</span><b>R$ ' + moeda(g.valor) + '</b><button type="button" class="fg-x" data-tira="' + k + '" aria-label="tirar ' + esc(g.desc || 'gasto') + '">×</button></li>').join('') +
          '<li class="fg-total"><span>total</span><b>R$ ' + moeda(tot) + '</b><i></i></li></ul>' : '<p class="fg-leve">Nada lançado hoje até aqui.</p>') +
        '<form class="fg-linha fg-gasto" data-form="gasto"><input name="desc" maxlength="60" placeholder="o quê" aria-label="o quê"><input name="valor" inputmode="decimal" placeholder="R$" aria-label="valor" class="fg-curto"><button class="ac-btn">incluir</button></form>' +
        '<button type="button" class="fg-chk" data-conferi aria-pressed="' + !!fog().gastos + '"><i aria-hidden="true"></i><span><b>Gastos conferidos</b></span></button>';
    }

    function amanha() {
      const P = estado.ler(KA('prioridades'), []) || [], fl = String(P[0]?.t || ''), roupa = estado.ler(KA('roupa'), '') || '';
      const hojeP = (estado.ler(K('prioridades'), []) || []).filter(p => p && String(p.t || '').trim() && !p.ok).map(p => String(p.t).trim()).filter(t => t !== fl);
      return '<h3>Amanhã</h3>' +
        '<label class="fg-campo"><span class="k">primeira flecha de amanhã</span><b class="fg-perg">Qual é a primeira coisa que você vai fazer?</b><input data-flecha maxlength="80" placeholder="uma ação, com um verbo no começo" value="' + esc(fl) + '"></label>' +
        (hojeP.length ? '<div class="fg-sug"><span class="k">de hoje, se quiser levar</span>' + hojeP.slice(0, 3).map(t => '<button type="button" data-sug="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' : '') +
        (P.slice(1).some(p => p && String(p.t || '').trim()) ? '<p class="fg-leve">As outras prioridades de amanhã continuam como estão.</p>' : '') +
        '<label class="fg-campo"><span class="k">roupa de amanhã</span><input data-roupa maxlength="80" placeholder="o que vai vestir" value="' + esc(roupa) + '"></label>';
    }

    function linha() {
      const c = linhaAtual();
      return '<h3>Uma linha do dia</h3><p>O que fica de hoje? Uma frase basta.</p>' +
        '<label class="fg-campo"><span class="k">vai para a Proa, como registro de hoje</span><textarea data-linha rows="3" maxlength="280" placeholder="o que fica do dia">' + esc(c ? c.t : '') + '</textarea></label>' +
        (c ? '<p class="fg-ok">Guardada na Proa.</p>' : '');
    }

    function deitar() {
      const w = acordar(), fr = F.frase(w), L = F.horariosDeDeitar(w, hora()), f = fog();
      const T = tema.porTema(F.TITULO), g = tema.porTema(F.GENERO);
      return '<h3>Deitar</h3><div class="fg-linha fg-acordar"><label><span class="k">acordar às</span><input type="time" data-acordar value="' + esc(w) + '"></label></div>' +
        '<p>Para acordar às ' + esc(fr.acordar) + ', o sono começa às <b>' + esc(fr.cinco) + '</b> ou às <b>' + esc(fr.seis) + '</b>: ciclos de 90 minutos, com 15 minutos para adormecer.</p>' +
        '<ul class="fg-ciclos">' + L.map(x => '<li class="' + (x.proximo ? 'agora' : x.cabe ? '' : 'foi') + '"><b>' + x.deita + '</b><span>deitar · adormecer ' + x.dorme + ' · ' + x.ciclos + ' ciclos · ' + x.sono + ' de sono</span>' + (x.proximo ? '<em>o próximo</em>' : '') + '</li>').join('') + '</ul>' +
        (L.some(x => x.proximo) ? '' : '<p class="fg-leve">A noite já vai longe: o descanso que couber agora já faz bem.</p>') +
        (f.fim ? '<p class="fg-ok">' + esc(T) + ' encerrad' + g[1] + ' às ' + esc(f.fim) + '. Boa noite.</p>'
          : '<button type="button" class="ac-btn ativo fg-fim" data-encerrar>Encerrar ' + g[0] + ' ' + esc(T) + ' · +' + F.XP_FOGUEIRA + ' xp</button>');
    }

    const corpo = () => ({ olhada, gastos, amanha, linha, deitar })[PASSOS[i][0]]();

    function desenhar() {
      const T = tema.porTema(F.TITULO);
      alvo.innerHTML = '<div class="janela-fundo" data-fechar><i class="fg-brasa" aria-hidden="true"></i></div><section class="janela fg" role="dialog" aria-modal="true" aria-label="' + esc(T) + '">' +
        '<header class="janela-cab"><div class="fg-titulo">' + CHAMA + '<div><span class="k">ritual da noite · ' + esc(dataPorExtenso()) + '</span><h2>' + esc(T) + '</h2></div></div><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>' +
        '<ol class="fg-trilha">' + PASSOS.map(([id, n], k) => '<li><button type="button" data-ir="' + k + '" class="' + (passoFeito(id) ? 'feito' : '') + '"' + (k === i ? ' aria-current="step"' : '') + ' title="' + esc(n) + '"><i aria-hidden="true"></i><span>' + esc(n) + '</span></button></li>').join('') + '</ol>' +
        '<div class="fg-passo">' + corpo() + '</div>' +
        '<footer class="fg-nav"><button type="button" class="ac-btn" data-volta' + (i ? '' : ' disabled') + '>anterior</button><span class="k">' + (i + 1) + ' de ' + PASSOS.length + '</span>' +
        (i < PASSOS.length - 1 ? '<button type="button" class="ac-btn ativo" data-segue>próximo</button>' : '<span></span>') + '</footer></section>';
    }
    function foca(sel) { const x = alvo.querySelector(sel); if (x) x.focus(); }
    function ir(k) { guardaCampos(); i = Math.max(0, Math.min(PASSOS.length - 1, k)); desenhar(); foca('.fg-passo button, .fg-passo input, .fg-passo textarea'); }

    /* campos de texto gravam ao mudar e ao sair do passo */
    function guardaCampos() {
      const fl = alvo.querySelector('[data-flecha]'), ro = alvo.querySelector('[data-roupa]'), li = alvo.querySelector('[data-linha]');
      if (fl && fl.value.trim() !== String((estado.ler(KA('prioridades'), []) || [])[0]?.t || '')) estado.mudar(KA('prioridades'), L => F.primeiraFlecha(L, fl.value), []);
      if (ro && ro.value.trim() !== (estado.ler(KA('roupa'), '') || '')) estado.gravar(KA('roupa'), ro.value.trim() || undefined);
      if (li && li.value.trim() !== (linhaAtual()?.t || '')) {
        estado.transacao(s => {
          s.dia ??= {}; const D = s.dia[d] ??= {}; const f = D.fogueira && !D.fogueira.visto ? D.fogueira : (D.fogueira = {});
          const id = f.linha || 'c-fogueira-' + d;
          s.capturas = F.linhaDoDia(s.capturas, { id, dia: d, t: li.value });
          if (s.capturas.some(x => x.id === id)) f.linha = id; else delete f.linha;
        }, ['capturas', K('fogueira')]);
      }
    }

    alvo.addEventListener('click', e => {
      const b = e.target.closest('button,[data-fechar]'); if (!b) return;
      if (b.hasAttribute('data-fechar')) { guardaCampos(); return fecharSobreposto(); }
      if (b.dataset.ir) return ir(+b.dataset.ir);
      if (b.hasAttribute('data-segue')) return ir(i + 1);
      if (b.hasAttribute('data-volta')) return ir(i - 1);
      if (b.dataset.missao) { const v = b.dataset.missao; muda(f => { if (f.missao === v) delete f.missao; else f.missao = v; }); desenhar(); return foca('[data-missao="' + v + '"]'); }
      if (b.dataset.tira) { estado.mudar(K('gastos'), L => L.filter((_, k) => k !== +b.dataset.tira), []); desenhar(); return foca('[data-form="gasto"] input'); }
      if (b.hasAttribute('data-conferi')) { muda(f => { if (f.gastos) delete f.gastos; else f.gastos = true; }); desenhar(); return foca('[data-conferi]'); }
      if (b.dataset.sug) { const x = alvo.querySelector('[data-flecha]'); x.value = b.dataset.sug; guardaCampos(); desenhar(); return foca('[data-flecha]'); }
      if (b.hasAttribute('data-encerrar')) {
        guardaCampos();
        estado.transacao(s => {
          s.dia ??= {}; const D = s.dia[d] ??= {}; const f = D.fogueira && !D.fogueira.visto ? D.fogueira : (D.fogueira = {});
          if (f.fim) return false; f.fim = hora();
          if (!f.xp) { f.xp = true; s.jogador ??= {}; s.jogador.xp = (+s.jogador.xp || 0) + F.XP_FOGUEIRA; }
        }, [K('fogueira'), 'jogador']);
        desenhar(); return foca('.fg-nav [data-volta]');
      }
    }, { signal: ac.signal });
    alvo.addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target; if (f.dataset.form !== 'gasto') return;
      const v = F.valor(f.elements.valor.value);
      if (!v) { f.elements.valor.focus(); return; }
      estado.transacao(s => { s.dia ??= {}; const D = s.dia[d] ??= {}; (D.gastos = Array.isArray(D.gastos) ? D.gastos : []).push({ desc: f.elements.desc.value.trim(), valor: v });
        const g = D.fogueira && !D.fogueira.visto ? D.fogueira : (D.fogueira = {}); g.gastos = true; }, [K('gastos'), K('fogueira')]);
      desenhar(); foca('[data-form="gasto"] input');
    }, { signal: ac.signal });
    alvo.addEventListener('change', e => {
      const x = e.target;
      if (x.matches('[data-flecha],[data-roupa],[data-linha]')) { guardaCampos(); return; }
      if (x.matches('[data-acordar]') && F.acordarValido(x.value)) { estado.mudar('cadastro.fogueira', c => ({ ...(c || {}), acordar: x.value }), {}); desenhar(); foca('[data-acordar]'); }
    }, { signal: ac.signal });
    alvo.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-flecha],[data-roupa]')) { e.preventDefault(); guardaCampos(); if (e.target.matches('[data-roupa]')) ir(i + 1); else foca('[data-roupa]'); } }, { signal: ac.signal });

    /* começa no primeiro passo ainda aberto */
    const k0 = PASSOS.findIndex(([id]) => !passoFeito(id)); i = k0 < 0 ? PASSOS.length - 1 : k0;
    desenhar();
    return { desmontar() { guardaCampos(); ac.abort(); if (!estado.ler(K('fogueira'), null)) estado.gravar(K('fogueira'), { visto: true }); } };
  },
};
