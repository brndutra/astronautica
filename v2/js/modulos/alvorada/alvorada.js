/* Alvorada: o ritual da manhã, passo a passo, numa janela por cima do Posto.
   Abre sozinha de manhã (4h–12h) na primeira vez do dia (app.js) e pela faixa das 6h do mar.
   Passos: acordar (hora e sonho) · luz e água · corpo · orações · afirmações guiadas · visualização ·
   bateria · oráculo do dia (arcano e runa) · café e missão · hora de sair. Regras e caminhos dos dados em nucleo/alvorada.js. */
import { esc } from '../../nucleo/dom.js';
import { hoje, hora, dataPorExtenso } from '../../nucleo/datas.js';
import { fecharSobreposto } from '../../nucleo/modulos.js';
import * as A from '../../nucleo/alvorada.js';
import * as O from '../../nucleo/oraculo.js';

const PASSOS = [
  ['acordar', 'Acordar'], ['luz', 'Luz e água'], ['corpo', 'Corpo'], ['oracao', 'Orações'], ['afirmacoes', 'Afirmações'],
  ['visual', 'Visualização'], ['bateria', 'Bateria'], ['oraculo', 'Oráculo'], ['plano', 'Café e missão'], ['saida', 'Hora de sair'],
];
const BATERIA = ['vazia', 'baixa', 'média', 'boa', 'cheia'];

export default {
  id: 'alvorada',
  css: 'alvorada.css',
  montar(alvo, { estado, tema }) {
    const ac = new AbortController(), d = hoje(), K = x => 'dia.' + d + '.' + x;
    let i = 0, editando = false, erros = [], vis = { resta: A.VISUAL_SEG, corre: false }, relogio = null;
    const alv = () => estado.ler(K('alvorada'), {}) || {};
    const lista = () => A.afirmacoes(estado.ler('cadastro.afirmacoes', null));
    const cad = () => ({ chegada: '11:00', trajeto: 20, ...estado.ler('cadastro.alvorada', {}) });
    const muda = fn => estado.mudar(K('alvorada'), a => { a = a && !a.visto ? a : {}; a.feitos ??= {}; a.ditas ??= {}; fn(a); return a; }, {});
    const feito = id => !!(alv().feitos || {})[id];
    const marca = (id, v) => muda(a => { a.feitos[id] = v; });

    function passoFeito(p) {
      const a = alv(), f = a.feitos || {};
      if (p === 'acordar') return !!a.acordou;
      if (p === 'luz') return !!(f.luz && f.agua);
      if (p === 'corpo') return !!(f.corda || f.vacuo || f.along);
      if (p === 'oracao') return !!f.oracao;
      if (p === 'afirmacoes') return A.proximaAfirmacao(lista(), a.ditas) === null;
      if (p === 'visual') return !!f.visual;
      if (p === 'bateria') return !!estado.ler(K('bateria'), 0);
      if (p === 'oraculo') { const o = O.lido(estado, d); return !!(o.arcano && o.runa); }
      if (p === 'plano') return !!estado.ler(K('missao'), '');
      if (p === 'saida') return !!a.fim;
      return false;
    }
    const chk = (id, rot, sub = '') => '<button type="button" class="alv-chk" data-marca="' + id + '" aria-pressed="' + feito(id) + '"><i aria-hidden="true"></i><span><b>' + esc(rot) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>';

    function corpoDoPasso() {
      const p = PASSOS[i][0], a = alv();
      if (p === 'acordar') return '<h3>Bom dia.</h3><p>A que horas você acordou?</p>' +
        '<div class="alv-linha"><input type="time" data-acordou value="' + esc(a.acordou || hora()) + '" aria-label="Hora em que acordou"><button type="button" class="ac-btn" data-agora>agora</button></div>' +
        '<label class="alv-campo"><span class="k">sonhos da noite · se quiser anotar</span><textarea data-sonho rows="3" placeholder="o que ficou do sonho">' + esc(a.sonho || '') + '</textarea></label>';
      if (p === 'luz') { const copos = estado.ler(K('agua'), 0) || 0;
        return '<h3>Luz e água</h3><p>Abra a janela e deixe a luz entrar. Depois, um copo d\'água.</p><div class="alv-chks">' + chk('luz', 'Luz do sol', 'janela aberta, rosto na luz') +
          '<button type="button" class="alv-chk" data-copo aria-pressed="' + feito('agua') + '"><i aria-hidden="true"></i><span><b>Um copo d\'água</b><small>' + copos + (copos === 1 ? ' copo' : ' copos') + ' hoje · toque para somar</small></span></button></div>'; }
      if (p === 'corpo') return '<h3>Corpo</h3><p>Corda com música, pisando no chão. O vácuo é todo dia.</p><div class="alv-chks">' +
        chk('corda', 'Pular corda', 'com música') + chk('vacuo', 'Vácuo abdominal', 'do seu jeito') + chk('along', 'Alongamento rápido') + '</div>';
      if (p === 'oracao') return '<h3>Orações</h3><p>Um momento seu, em silêncio: orações e gratidão pelo dia que começa.</p><div class="alv-chks">' + chk('oracao', 'Orações feitas') + '</div>';
      if (p === 'afirmacoes') return editando ? editorAfirmacoes() : guiaAfirmacoes();
      if (p === 'visual') { const m = Math.floor(vis.resta / 60), s = String(vis.resta % 60).padStart(2, '0');
        return '<h3>Visualização</h3><p>Três minutos com a cena pronta, como se já fosse hoje. Olhe o mural, depois feche os olhos.</p>' +
          '<div class="alv-tempo"><b data-vis>' + m + ':' + s + '</b><button type="button" class="ac-btn ativo" data-vis-liga>' + (vis.corre ? 'pausar' : vis.resta < A.VISUAL_SEG ? 'continuar' : 'começar') + '</button>' +
          (vis.resta < A.VISUAL_SEG ? '<button type="button" class="ac-btn" data-vis-zera>recomeçar</button>' : '') + '</div>' +
          '<p><a class="alv-link" href="' + A.MURAL + '" target="_blank" rel="noopener">abrir o mural de visualização ↗</a></p><div class="alv-chks">' + chk('visual', 'Visualização feita') + '</div>'; }
      if (p === 'bateria') { const b = estado.ler(K('bateria'), 0);
        return '<h3>Como está a bateria hoje?</h3><p>O nível de energia fica no registro do dia.</p><div class="alv-bat" role="radiogroup" aria-label="bateria">' +
          BATERIA.map((n, k) => '<button type="button" role="radio" aria-checked="' + (b === k + 1) + '" data-bat="' + (k + 1) + '"><i style="--n:' + (k + 1) + '" aria-hidden="true"></i><span>' + n + '</span></button>').join('') + '</div>'; }
      if (p === 'oraculo') return '<h3>Oráculo do dia</h3><p>Tire o arcano e a runa de hoje. Ficam até a meia-noite e podem inspirar a missão do dia.</p>' + O.html(estado, d);
      if (p === 'plano') return '<h3>Café e missão</h3><div class="alv-chks">' + chk('cafe', 'Café da manhã') + '</div>' +
        '<label class="alv-campo"><span class="k">missão do dia</span><b class="alv-perg">Qual é a única coisa que, feita hoje, faz o dia valer?</b><input data-missao maxlength="140" placeholder="uma frase, com um verbo no começo" value="' + esc(estado.ler(K('missao'), '')) + '"></label>';
      if (p === 'saida') { const c = cad(), s = A.saida(c.chegada, c.trajeto), at = A.situacaoSaida(hora(), s);
        return '<h3>Hora de sair</h3><div class="alv-linha alv-cfg"><label><span class="k">chegar às</span><input type="time" data-chegada value="' + esc(c.chegada) + '"></label>' +
          '<label><span class="k">trajeto (min)</span><input type="number" min="0" max="240" data-trajeto value="' + esc(c.trajeto) + '"></label></div>' +
          '<ul class="alv-saida"><li class="' + (at === 'adiantado' ? 'agora' : '') + '"><b>até ' + s.adiantado + '</b><span>chega adiantado</span></li>' +
          '<li class="' + (at === 'no-horario' ? 'agora' : '') + '"><b>até ' + s.limite + '</b><span>chega no horário</span></li>' +
          '<li class="' + (at === 'atrasado' ? 'agora' : '') + '"><b>depois</b><span>chega atrasado</span></li></ul>' +
          (a.fim ? '<p class="alv-ok">Alvorada encerrada às ' + esc(a.fim) + '.</p>' : '<button type="button" class="ac-btn ativo alv-fim" data-encerrar>Encerrar a ' + esc(tema.porTema(A.TITULO)) + ' · +' + A.XP_ALVORADA + ' xp</button>'); }
      return '';
    }

    function guiaAfirmacoes() {
      const L = lista(), ditas = alv().ditas || {}, k = A.proximaAfirmacao(L, ditas);
      const topo = '<h3>Afirmações</h3><p class="alv-musica"><a class="alv-link" href="' + A.PLAYLIST + '" target="_blank" rel="noopener">♪ tocar a música (Spotify) ↗</a><button type="button" class="alv-mini" data-editar>editar afirmações</button></p>';
      if (k === null) return topo + '<p class="alv-ok">Todas ditas. Leve com você o tom da última.</p><button type="button" class="alv-mini" data-redizer>dizer de novo</button>';
      const a = L[k], n = ditas[a.id] || 0;
      return topo + '<blockquote class="alv-frase" aria-live="polite">' + esc(a.t) + '</blockquote>' +
        '<div class="alv-reps">' + Array.from({ length: a.rep }, (_, r) => '<i class="' + (r < n ? 'dita' : '') + '" aria-hidden="true"></i>').join('') + '<span class="k">' + n + ' de ' + a.rep + ' · frase ' + (k + 1) + ' de ' + L.length + '</span></div>' +
        '<button type="button" class="ac-btn ativo alv-disse" data-disse="' + esc(a.id) + '">disse em voz alta</button>';
    }
    function editorAfirmacoes() {
      const L = lista();
      return '<h3>Editar afirmações</h3><p>No presente, específicas, sem termos negativos.</p><div class="alv-ed">' +
        L.concat([{ id: '', t: '', rep: 3 }]).map((a, k) => '<div class="alv-ed-l' + (erros.some(e => e.i === k) ? ' erro' : '') + '" data-id="' + esc(a.id) + '"><textarea rows="2" data-ed-t aria-label="Afirmação ' + (k + 1) + '" placeholder="nova afirmação">' + esc(a.t) + '</textarea>' +
          '<label><span class="k">vezes</span><input type="number" min="1" max="21" data-ed-r value="' + a.rep + '"></label>' + (a.id ? '<button type="button" class="alv-mini" data-ed-x aria-label="remover">×</button>' : '') + '</div>').join('') + '</div>' +
        (erros.length ? '<p class="alv-erro" role="alert">' + erros.map(e => 'Frase ' + (e.i + 1) + ': troque "' + esc(e.termo) + '" por uma forma afirmativa.').join(' ') + '</p>' : '') +
        '<div class="alv-linha"><button type="button" class="ac-btn ativo" data-ed-ok>guardar</button><button type="button" class="ac-btn" data-ed-sai>cancelar</button><button type="button" class="alv-mini" data-ed-padrao>voltar à lista aprovada</button></div>';
    }

    function desenhar() {
      const T = tema.porTema(A.TITULO);
      alvo.innerHTML = '<div class="janela-fundo" data-fechar></div><section class="janela alv" role="dialog" aria-modal="true" aria-label="' + esc(T) + '">' +
        '<header class="janela-cab"><div><span class="k">ritual da manhã · ' + esc(dataPorExtenso()) + '</span><h2>' + esc(T) + '</h2></div><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>' +
        '<ol class="alv-trilha">' + PASSOS.map(([id, n], k) => '<li><button type="button" data-ir="' + k + '" class="' + (passoFeito(id) ? 'feito' : '') + '"' + (k === i ? ' aria-current="step"' : '') + ' title="' + esc(n) + '"><i aria-hidden="true"></i><span>' + esc(n) + '</span></button></li>').join('') + '</ol>' +
        '<div class="alv-passo">' + corpoDoPasso() + '</div>' +
        '<footer class="alv-nav"><button type="button" class="ac-btn" data-volta' + (i ? '' : ' disabled') + '>anterior</button><span class="k">' + (i + 1) + ' de ' + PASSOS.length + '</span>' +
        (i < PASSOS.length - 1 ? '<button type="button" class="ac-btn ativo" data-segue>próximo</button>' : '<span></span>') + '</footer></section>';
    }
    function foca(sel) { const x = alvo.querySelector(sel); if (x) x.focus(); }
    function ir(k) { guardaCampos(); paraVisual(); i = Math.max(0, Math.min(PASSOS.length - 1, k)); editando = false; erros = []; desenhar(); foca('.alv-passo button, .alv-passo input'); }

    /* campos de texto gravam ao sair do passo ou ao mudar */
    function guardaCampos() {
      const ac1 = alvo.querySelector('[data-acordou]'), so = alvo.querySelector('[data-sonho]'), mi = alvo.querySelector('[data-missao]');
      if (ac1 && ac1.value && ac1.value !== alv().acordou) muda(a => { a.acordou = ac1.value; });
      if (so && so.value.trim() !== (alv().sonho || '')) muda(a => { a.sonho = so.value.trim(); });
      if (mi && mi.value.trim() !== estado.ler(K('missao'), '')) estado.gravar(K('missao'), mi.value.trim());
    }
    function paraVisual() { if (relogio) clearInterval(relogio); relogio = null; vis.corre = false; }
    function ligaVisual() {
      if (vis.corre) { paraVisual(); desenhar(); return; }
      if (vis.resta <= 0) vis.resta = A.VISUAL_SEG;
      vis.corre = true; desenhar();
      relogio = setInterval(() => {
        vis.resta--;
        const b = alvo.querySelector('[data-vis]'); if (b) b.textContent = Math.floor(vis.resta / 60) + ':' + String(vis.resta % 60).padStart(2, '0');
        if (vis.resta <= 0) { paraVisual(); vis.resta = 0; marca('visual', true); desenhar(); }
      }, 1000);
    }

    alvo.addEventListener('click', e => {
      const b = e.target.closest('button,[data-fechar]'); if (!b) return;
      if (b.hasAttribute('data-fechar')) { guardaCampos(); return fecharSobreposto(); }
      if (b.dataset.ir) return ir(+b.dataset.ir);
      if (b.dataset.oraculo) { O.tirar(estado, d, b.dataset.oraculo); return desenhar(); }
      if (b.hasAttribute('data-segue')) return ir(i + 1);
      if (b.hasAttribute('data-volta')) return ir(i - 1);
      if (b.hasAttribute('data-agora')) { alvo.querySelector('[data-acordou]').value = hora(); guardaCampos(); return desenhar(); }
      if (b.dataset.marca) { marca(b.dataset.marca, !feito(b.dataset.marca)); desenhar(); return foca('[data-marca="' + b.dataset.marca + '"]'); }
      if (b.hasAttribute('data-copo')) { estado.transacao(s => { s.dia ??= {}; const D = s.dia[d] ??= {}; D.agua = (+D.agua || 0) + 1; const a = D.alvorada && !D.alvorada.visto ? D.alvorada : (D.alvorada = {}); (a.feitos ??= {}).agua = true; }, ['dia.' + d + '.agua', K('alvorada')]); desenhar(); return foca('[data-copo]'); }
      if (b.dataset.disse) { const L = lista(), x = L.find(a => a.id === b.dataset.disse); muda(a => { a.ditas[x.id] = Math.min(x.rep, (a.ditas[x.id] || 0) + 1); }); desenhar(); return foca('[data-disse], [data-redizer]'); }
      if (b.hasAttribute('data-redizer')) { muda(a => { a.ditas = {}; }); return desenhar(); }
      if (b.hasAttribute('data-editar')) { editando = true; erros = []; desenhar(); return foca('[data-ed-t]'); }
      if (b.hasAttribute('data-ed-sai')) { editando = false; erros = []; return desenhar(); }
      if (b.hasAttribute('data-ed-padrao')) { estado.gravar('cadastro.afirmacoes', undefined); editando = false; erros = []; return desenhar(); }
      if (b.hasAttribute('data-ed-x')) { b.closest('.alv-ed-l').remove(); return; }
      if (b.hasAttribute('data-ed-ok')) {
        const linhas = [...alvo.querySelectorAll('.alv-ed-l')].map(l => ({ id: l.dataset.id, t: l.querySelector('[data-ed-t]').value, rep: l.querySelector('[data-ed-r]').value }));
        const r = A.validarAfirmacoes(linhas, estado.novoId);
        if (!r.ok) { erros = r.erros; const v = linhas; desenhar(); [...alvo.querySelectorAll('.alv-ed-l')].forEach((l, k) => { if (v[k]) { l.querySelector('[data-ed-t]').value = v[k].t; l.querySelector('[data-ed-r]').value = v[k].rep; } }); const x = alvo.querySelector('.alv-ed-l.erro [data-ed-t]'); if (x) { x.scrollIntoView({ block: 'nearest' }); x.focus(); } return; }
        estado.gravar('cadastro.afirmacoes', r.lista); editando = false; erros = []; return desenhar();
      }
      if (b.hasAttribute('data-vis-liga')) return ligaVisual();
      if (b.hasAttribute('data-vis-zera')) { paraVisual(); vis.resta = A.VISUAL_SEG; return desenhar(); }
      if (b.dataset.bat) { estado.gravar(K('bateria'), +b.dataset.bat); desenhar(); return foca('[data-bat="' + b.dataset.bat + '"]'); }
      if (b.hasAttribute('data-encerrar')) {
        guardaCampos();
        estado.transacao(s => { s.dia ??= {}; const D = s.dia[d] ??= {}; const a = D.alvorada && !D.alvorada.visto ? D.alvorada : (D.alvorada = {}); if (a.fim) return false; a.fim = hora(); if (!a.xp) { a.xp = true; s.jogador ??= {}; s.jogador.xp = (+s.jogador.xp || 0) + A.XP_ALVORADA; } }, [K('alvorada'), 'jogador']);
        return desenhar();
      }
    }, { signal: ac.signal });
    alvo.addEventListener('change', e => {
      const x = e.target;
      if (x.matches('[data-acordou],[data-sonho],[data-missao]')) { guardaCampos(); return; }
      if (x.matches('[data-chegada],[data-trajeto]')) {
        const c = cad(); if (x.matches('[data-chegada]') && x.value) c.chegada = x.value; if (x.matches('[data-trajeto]')) c.trajeto = Math.max(0, Math.min(240, Math.round(+x.value) || 0));
        estado.gravar('cadastro.alvorada', c); desenhar();
      }
    }, { signal: ac.signal });
    alvo.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-missao]')) { e.preventDefault(); guardaCampos(); ir(i + 1); } }, { signal: ac.signal });

    /* começa no primeiro passo ainda aberto */
    const k0 = PASSOS.findIndex(([id]) => !passoFeito(id)); i = k0 < 0 ? PASSOS.length - 1 : k0;
    desenhar();
    return { desmontar() { guardaCampos(); paraVisual(); ac.abort(); if (!estado.ler(K('alvorada'), null)) estado.gravar(K('alvorada'), { visto: true }); } };
  },
};
