/* Emblemas das velas: o símbolo de cima é o botão principal do painel, o de baixo mostra um contador,
   e a vela brilha quando pede atenção. A arte continua sendo a imagem da faixa; aqui só entram
   áreas de toque, o contador e o significado de cada símbolo. */
import { esc } from '../../nucleo/dom.js';
import { hoje } from '../../nucleo/datas.js';

const SIGNIFICADO = {
  acampamento: {
    1: ['Harpe e raios de Zeus', 'vitória'],
    2: ['Cornucópia', 'fartura e prosperidade'],
    3: ['Caduceu entre corujas, sob o sol', 'sabedoria e bem-aventurança'],
  },
  valhala: {
    1: ['Odin sobre Sleipnir', 'vitória'],
    2: ['Gullinbursti, o javali de Freyr', 'prosperidade'],
    3: ['Odin, com corvos e runas', 'conhecimento e bem-aventurança'],
  },
  egito: {
    1: ['Ureu entre os olhos de Hórus', 'proteção e vitória'],
    2: ['Disco solar de Hathor', 'fartura'],
    3: ['Benu, a ave da renovação', 'bem-aventurança'],
  },
};

const ACAO = { 1: 'foco', 2: 'ordem', 3: 'mural' };

function contar(estado) {
  const D = estado.ler('dia.' + hoje(), {});
  const focos = D.focos || [];
  const P = (D.prioridades || []).filter(p => p?.t);
  const registros = estado.ler('capturas', []).filter(x => x.dia === hoje() && x.tipo === 'registro');
  return {
    1: { n: String(focos.length), dica: focos.length === 1 ? '1 bloco de foco hoje' : focos.length + ' blocos de foco hoje' },
    2: { n: P.filter(p => p.ok).length + '/3', dica: 'prioridades concluídas hoje' },
    3: { n: String(registros.length), dica: registros.length === 1 ? '1 registro hoje' : registros.length + ' registros hoje' },
    semPrioridade: P.length === 0,
  };
}

function rotuloAcao(n, focoAtivo) {
  if (n === 1) return focoAtivo ? (focoAtivo.pausa ? 'Retomar o foco' : 'Pausar o foco') : 'Iniciar foco';
  if (n === 2) return 'Ir para a primeira prioridade em aberto';
  return 'Anotar na Proa';
}

export function ligarEmblemas(alvo, { estado, tema, abrir }) {
  const t = tema.atual();
  const ac = new AbortController();

  alvo.querySelectorAll('.vela').forEach(vela => {
    const n = Number([...vela.classList].find(c => /^vela-\d$/.test(c))?.slice(5));
    if (!n) return;
    const [simbolo, sentido] = SIGNIFICADO[t]?.[n] || ['', ''];
    const topo = vela.querySelector('.vela-topo');
    const pe = vela.querySelector('.vela-pe');
    topo.removeAttribute('aria-hidden');
    pe.removeAttribute('aria-hidden');
    topo.insertAdjacentHTML('beforeend',
      `<div class="emb-area"><button type="button" class="emb-acao" data-emb="${n}" title="${esc(simbolo + ': ' + sentido)}"></button></div>`);
    pe.insertAdjacentHTML('beforeend',
      `<div class="emb-area"><span class="emb-contador" data-cont="${n}" role="status"></span></div>`);
    /* pé do mastro: o mastro aparece entrando no convés em todos os painéis, mesmo onde a faixa de baixo o cobriria */
    if (!vela.querySelector('.vela-mastro-pe')) vela.insertAdjacentHTML('beforeend', '<div class="vela-mastro-pe" aria-hidden="true"><i></i></div>');
  });

  function atualizar() {
    const c = contar(estado);
    const ativo = estado.ler('foco.ativo', null);
    alvo.querySelectorAll('.emb-acao').forEach(b => {
      const n = Number(b.dataset.emb);
      const [simbolo, sentido] = SIGNIFICADO[t]?.[n] || ['', ''];
      b.setAttribute('aria-label', rotuloAcao(n, ativo) + ' (' + simbolo + ': ' + sentido + ')');
    });
    alvo.querySelectorAll('.emb-contador').forEach(s => {
      const k = c[s.dataset.cont];
      s.textContent = k.n;
      s.title = k.dica;
      s.setAttribute('aria-label', k.dica);
    });
    const hora = new Date().getHours();
    alvo.querySelector('.vela-1')?.classList.toggle('emb-ativo', !!ativo && !ativo.pausa);
    alvo.querySelector('.vela-2')?.classList.toggle('emb-pede', c.semPrioridade && hora >= 10);
  }

  alvo.addEventListener('click', e => {
    const b = e.target.closest('.emb-acao');
    if (!b) return;
    const n = Number(b.dataset.emb);
    const miolo = alvo.querySelector(`[data-miolo="${ACAO[n]}"]`);
    if (!miolo) return;
    if (n === 1) {
      const botao = miolo.querySelector('[data-acao="pausar"],[data-acao="retomar"]');
      if (botao) botao.click();
      else miolo.querySelector('form.fo-inicio')?.requestSubmit();
    } else if (n === 2) {
      const campos = [...miolo.querySelectorAll('label.ord-pr')];
      const alvoCampo = campos.find(l => !l.querySelector('input[type=checkbox]')?.checked)?.querySelector('input[name]')
        || miolo.querySelector('input[name="p0"]');
      if (alvoCampo) { alvoCampo.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); alvoCampo.focus(); }
    } else {
      abrir('proa');
    }
  }, { signal: ac.signal });

  const saidas = [estado.ouvir('dia', atualizar), estado.ouvir('foco', atualizar), estado.ouvir('capturas', atualizar)];
  const relogio = setInterval(atualizar, 60000);
  atualizar();
  return () => { ac.abort(); saidas.forEach(s => s()); clearInterval(relogio); };
}
