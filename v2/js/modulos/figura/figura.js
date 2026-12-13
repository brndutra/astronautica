/* Figura de proa que fala: tocar na cabeça da proa (carneiro da Argo, dragão do drakkar, umbela da barca de Rá)
   abre um balão de conversa. O que você escreve vira registro da Proa (ou "solto", para tirar da cabeça);
   a figura responde no tom do tema, só com o que o app já sabe: dia, prioridades, foco e agenda.
   Nada sai do aparelho. A conversa do dia fica em estado "conversa.<dia>". */
import { esc } from '../../nucleo/dom.js';
import { hoje, hora } from '../../nucleo/datas.js';
import { agendaDoDia } from '../../nucleo/compromissos.js';

const FIGURA = {
  acampamento: { nome: 'Argo', sub: 'a proa que fala, do carvalho de Dodona', trata: 'capitão' },
  valhala: { nome: 'Dragão do drakkar', sub: 'a cabeça de proa que vigia o mar', trata: 'jarl' },
  egito: { nome: 'Proa de papiro', sub: 'a barca de Rá, que cruza o céu', trata: 'escriba' },
};
const VOZ = {
  acampamento: { ok: ['Anotado no diário de bordo, {t}.', 'Guardei nas tábuas do casco, {t}.', 'As Musas não esquecem, nem eu: anotado.'],
    solto: ['Lançado ao mar, {t}. Já não pesa na sua cabeça.', 'Deixei na caixa dos soltos. Navegue leve.'],
    oi: { manha: 'Bom dia, {t}. O vento está a favor.', tarde: 'Boa tarde, {t}. Mantemos o rumo?', noite: 'Boa noite, {t}. Hora de recolher as velas.' } },
  valhala: { ok: ['Entalhado na madeira, {t}.', 'Os corvos levaram a Odin: anotado.', 'Guardado no porão do drakkar.'],
    solto: ['Jogado por cima da amurada, {t}. Siga sem esse peso.', 'Está na caixa dos soltos. Remos firmes.'],
    oi: { manha: 'Bom dia, {t}. O mar está aberto.', tarde: 'Boa tarde, {t}. Ainda há luz para remar.', noite: 'Boa noite, {t}. Os escudos descansam na amurada.' } },
  egito: { ok: ['Registrado no papiro, {t}.', 'Thoth anotou: está guardado.', 'Gravado no rolo do dia.'],
    solto: ['Entreguei ao Nilo, {t}. Já não precisa carregar.', 'Está na caixa dos soltos. Siga em paz.'],
    oi: { manha: 'Bom dia, {t}. Rá já subiu no horizonte.', tarde: 'Boa tarde, {t}. A barca segue o sol.', noite: 'Boa noite, {t}. A barca entra no Duat; descanse.' } },
};
const sorteia = L => L[Math.floor(Math.random() * L.length)];
const periodo = () => { const h = new Date().getHours(); return h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite'; };

export default {
  id: 'figura',
  css: 'figura.css',
  montar(alvo, { estado, tema }) {
    const ac = new AbortController();
    let aberto = false;
    const t = () => tema.atual();
    const fala = s => s.replaceAll('{t}', (FIGURA[t()] || FIGURA.acampamento).trata);
    const chave = () => 'conversa.' + hoje();

    function dia() {
      const D = estado.ler('dia.' + hoje(), {});
      const P = (D.prioridades || []).filter(p => p?.t), feitas = P.filter(p => p.ok).length;
      const focoMin = Math.round((D.focos || []).reduce((s, x) => s + (+x.min || 0), 0));
      const reg = estado.ler('capturas', []).filter(x => x.dia === hoje() && x.tipo === 'registro').length;
      return { D, P, feitas, focoMin, reg };
    }
    function responder(txt, modo) {
      const v = VOZ[t()] || VOZ.acampamento, q = txt.toLowerCase();
      const { D, P, feitas, focoMin, reg } = dia();
      if (/^(como (está|esta|vai) o dia|resumo|como estou)/.test(q))
        return `Hoje: ${feitas}/3 prioridades, ${focoMin} min de foco, ${reg} registro${reg === 1 ? '' : 's'}, água ${D.agua || 0}.`
          + (P.length < 3 ? ' Ainda cabem prioridades na Ordem do Dia.' : '');
      if (/^prioridade/.test(q))
        return P.length ? P.map((p, i) => `${i + 1}. ${p.ok ? '✓' : '○'} ${p.t}`).join('\n') : 'Nenhuma prioridade traçada hoje. Toque na cornucópia, no javali ou no disco de Hathor para escrever a primeira.';
      if (/^(próximo|proximo|agenda)/.test(q)) {
        const agora = hora(), A = agendaDoDia(estado, hoje()).blocos.filter(a => a.f > agora);
        return A.length ? `Próximo: ${A[0].t}, das ${A[0].i} às ${A[0].f}.` : 'Nada mais na agenda de hoje.';
      }
      if (/^foco/.test(q)) {
        const a = estado.ler('foco.ativo', null);
        if (!a) return `Sem foco agora. Hoje foram ${focoMin} min. Toque no emblema do Foco para começar.`;
        const min = Math.max(0, Math.ceil(((a.pausa ? a.restante : a.fim - Date.now()) || 0) / 60000));
        return a.pausa ? `Foco em pausa: faltam ${min} min.` : `Em foco: faltam ${min} min${a.titulo ? ' em “' + a.titulo + '”' : ''}.`;
      }
      const tipo = modo === 'solto' ? 'solto' : 'registro';
      estado.mudar('capturas', L => [{ id: estado.novoId('c'), dia: hoje(), t: txt, tipo }, ...L], []);
      let r = fala(sorteia(tipo === 'solto' ? v.solto : v.ok));
      if (tipo === 'registro' && P.length === 0 && new Date().getHours() >= 10) r += ' E ainda não há prioridades hoje.';
      return r;
    }

    function desenhar() {
      const f = FIGURA[t()] || FIGURA.acampamento, C = estado.ler(chave(), []);
      alvo.innerHTML = `
        <button type="button" class="fig-toque" aria-expanded="${aberto}" aria-controls="fig-balao" title="Falar com ${esc(f.nome)}">
          <span class="fig-sinal" aria-hidden="true"></span><span class="sr">Falar com ${esc(f.nome)}</span></button>
        <section id="fig-balao" class="fig-balao" role="dialog" aria-label="Conversa com ${esc(f.nome)}" ${aberto ? '' : 'hidden'}>
          <header><b>${esc(f.nome)}</b><small>${esc(f.sub)}</small><button type="button" class="fig-x" data-fechar aria-label="fechar">×</button></header>
          <ol class="fig-fala" aria-live="polite">
            ${C.length ? '' : `<li class="de-proa">${esc(fala((VOZ[t()] || VOZ.acampamento).oi[periodo()]))} Escreva o que aconteceu, ou pergunte: “como está o dia”.</li>`}
            ${C.map(m => `<li class="de-${m.de}"><p>${esc(m.t).replaceAll('\n', '<br>')}</p><time>${esc(m.em)}</time></li>`).join('')}
          </ol>
          <div class="fig-atalhos">${['Como está o dia?', 'Prioridades', 'Próximo', 'Foco'].map(x => `<button type="button" class="ac-btn" data-pergunta="${esc(x)}">${esc(x)}</button>`).join('')}</div>
          <form class="fig-form"><textarea name="t" rows="2" placeholder="Anote, solte ou pergunte…" aria-label="Mensagem para ${esc(f.nome)}"></textarea>
            <div class="fig-botoes"><button class="ac-btn ativo" data-modo="registro">Anotar</button><button class="ac-btn" data-modo="solto">Soltar</button></div></form>
        </section>`;
      const lista = alvo.querySelector('.fig-fala'); if (lista) lista.scrollTop = lista.scrollHeight;
    }
    function enviar(txt, modo) {
      txt = txt.trim(); if (!txt) return;
      const r = responder(txt, modo), em = hora();
      estado.mudar(chave(), L => [...L, { de: 'eu', t: txt, em }, { de: 'proa', t: r, em }], []);
    }
    function abrir(v, devolverFoco = true) {
      const balao = alvo.querySelector('.fig-balao');
      if (!v && balao && !balao.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        /* recolhe encolhendo em direção à proa antes de sumir */
        balao.classList.add('fig-recolhe'); aberto = false;
        alvo.querySelector('.fig-toque')?.setAttribute('aria-expanded', 'false');
        setTimeout(() => { desenhar(); document.getElementById('barco')?.classList.remove('com-figura'); if (devolverFoco) alvo.querySelector('.fig-toque')?.focus(); }, 180);
        return;
      }
      aberto = v; desenhar();
      document.getElementById('barco')?.classList.toggle('com-figura', v);
      if (v) alvo.querySelector('.fig-form textarea')?.focus(); else if (devolverFoco) alvo.querySelector('.fig-toque')?.focus();
    }

    alvo.addEventListener('click', e => {
      if (e.target.closest('.fig-toque')) return abrir(!aberto);
      if (e.target.closest('[data-fechar]')) return abrir(false);
      const p = e.target.closest('[data-pergunta]'); if (p) { enviar(p.dataset.pergunta.replace('?', ''), 'pergunta'); }
    }, { signal: ac.signal });
    alvo.addEventListener('submit', e => {
      e.preventDefault();
      const modo = e.submitter?.dataset.modo || 'registro', campo = e.target.elements.t;
      enviar(campo.value, modo); campo.value = ''; alvo.querySelector('.fig-form textarea')?.focus();
    }, { signal: ac.signal });
    /* recolhe o balão de volta para a proa: clique fora dele, Esc em qualquer lugar, ou o × */
    document.addEventListener('pointerdown', e => { if (aberto && !alvo.contains(e.target)) abrir(false, false); }, { signal: ac.signal });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && aberto) { e.stopPropagation(); abrir(false); } }, { capture: true, signal: ac.signal });
    alvo.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && e.target.matches('.fig-form textarea')) { e.preventDefault(); e.target.form.requestSubmit(); }
    }, { signal: ac.signal });

    const s1 = estado.ouvir('conversa', () => { desenhar(); if (aberto) alvo.querySelector('.fig-form textarea')?.focus(); });
    const s2 = tema.aoTrocar(desenhar);
    desenhar();
    return { desmontar() { ac.abort(); s1(); s2(); } };
  },
};
