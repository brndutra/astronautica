/* Clima: camada por cima da tela com o tempo real da cidade. Só movimento, sem tingir a tela:
   gotas (garoa, chuva, tempestade), flocos (neve) e véus de neblina nas bordas. Nuvens e noite não mostram nada.
   Fonte: Open-Meteo (sem chave). Local: a posição do navegador, se a pessoa permitir; senão, a cidade dos Ajustes.
   Só desenha; não recebe cliques. Com "reduzir movimento", mostra só o tom do tempo, sem animação.
   Para ver um tempo sem esperar por ele: ?clima=chuva | garoa | tempestade | neve | neblina | limpo (poeira na luz) | nuvens | noite
   Também marca html[data-ceu] e html[data-turno] para o filtro do tempo (--luz-tempo) nos ornamentos.
   Para ver uma hora sem esperar por ela: ?turno=madrugada | alvorada | dia | entardecer | noite */

const RESERVA = { nome: 'Campo Grande, MS', lat: -20.4697, lon: -54.6201 };
const VALIDADE = 30 * 60 * 1000;

function tipoDoCodigo(c) {
  if (c >= 95) return 'tempestade';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'neve';
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return 'chuva';
  if (c >= 51 && c <= 57) return 'garoa';
  if (c === 45 || c === 48) return 'neblina';
  if (c >= 2) return 'nuvens';
  return 'limpo';
}

/* hora do dia, para o filtro do tempo sobre os ornamentos */
function turnoDaHora(h = new Date().getHours()) {
  if (h < 5) return 'madrugada';
  if (h < 7) return 'alvorada';
  if (h < 17) return 'dia';
  if (h < 19) return 'entardecer';
  return 'noite';
}
/* Marca na raiz o céu e a hora (html[data-ceu], html[data-turno]). O filtro em si fica no clima.css,
   como a variável --luz-tempo, que cada módulo aplica só nos seus ornamentos, nunca em textos e campos. */
function marcarRaiz(ceu, turno) {
  const r = document.documentElement;
  if (ceu) r.dataset.ceu = ceu; else delete r.dataset.ceu;
  if (turno) r.dataset.turno = turno; else delete r.dataset.turno;
}

async function buscar(lat, lon) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,is_day,cloud_cover,precipitation,wind_speed_10m,temperature_2m&timezone=auto`;
  const r = await fetch(u);
  if (!r.ok) throw new Error('clima ' + r.status);
  return (await r.json()).current;
}

function posicao() {
  return new Promise(ok => {
    if (!navigator.geolocation) return ok(null);
    navigator.geolocation.getCurrentPosition(
      p => ok({ lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), nome: 'minha localização' }),
      () => ok(null), { maximumAge: 3600000, timeout: 8000 });
  });
}

export default {
  id: 'clima',
  css: 'clima.css',
  montar(alvo, { estado, tema }) {
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
    alvo.setAttribute('aria-hidden', 'true');
    alvo.innerHTML = '<div class="cl-luz"></div><div class="cl-luz cl-luz-2"></div><div class="cl-veu cl-veu-1"></div><div class="cl-veu cl-veu-2"></div><canvas class="cl-tela"></canvas><div class="cl-raio"></div>';
    const tela = alvo.querySelector('canvas'), cx = tela.getContext('2d'), raio = alvo.querySelector('.cl-raio');
    let estadoClima = { tipo: 'limpo', dia: true, intensidade: 0, vento: 0 }, gotas = [], quadro = 0, ultimo = 0, proximoRaio = 0;

    function medir() { tela.width = innerWidth; tela.height = innerHeight; semear(); }
    function semear() {
      const { tipo, intensidade } = estadoClima, W = tela.width, H = tela.height;
      const base = { chuva: 140, tempestade: 260, garoa: 110, neve: 120, poeira: 95, gelo: 80, areia: 110 }[tipo] || 0;
      const n = Math.round(base * (0.6 + Math.min(1, intensidade) * 0.8) * (W * H) / (1440 * 900));
      gotas = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, v: Math.random(), f: Math.random() }));
    }
    function desenhar(t) {
      quadro = requestAnimationFrame(desenhar);
      const dt = Math.min(50, t - (ultimo || t)); ultimo = t;
      const { tipo, vento } = estadoClima, W = tela.width, H = tela.height;
      cx.clearRect(0, 0, W, H);
      const inclina = Math.max(-0.5, Math.min(0.5, vento / 60));
      if (tipo === 'chuva' || tipo === 'tempestade' || tipo === 'garoa') {
        const garoa = tipo === 'garoa';
        cx.strokeStyle = garoa ? 'rgba(150,170,195,.35)' : 'rgba(140,165,200,.42)';
        cx.lineWidth = garoa ? 1 : 1.3; cx.beginPath();
        for (const g of gotas) {
          const vel = (garoa ? 0.35 : 0.9) + g.v * (garoa ? 0.25 : 0.6), comp = garoa ? 6 + g.f * 6 : 14 + g.f * 16;
          g.y += vel * dt; g.x += vel * dt * inclina;
          if (g.y > H) { g.y = -20; g.x = Math.random() * W; }
          if (g.x > W) g.x -= W; if (g.x < 0) g.x += W;
          cx.moveTo(g.x, g.y); cx.lineTo(g.x - comp * inclina, g.y - comp);
        }
        cx.stroke();
        if (tipo === 'tempestade' && t > proximoRaio) {
          raio.classList.remove('cl-flash'); void raio.offsetWidth; raio.classList.add('cl-flash');
          proximoRaio = t + 6000 + Math.random() * 12000;
        }
      } else if (tipo === 'neve') {
        cx.fillStyle = 'rgba(255,255,255,.8)';
        for (const g of gotas) {
          g.y += (0.04 + g.v * 0.06) * dt; g.x += Math.sin((t / 900) + g.f * 6) * 0.3 + inclina * 0.5;
          if (g.y > H) { g.y = -5; g.x = Math.random() * W; }
          cx.beginPath(); cx.arc(g.x, g.y, 1.2 + g.f * 2, 0, 7); cx.fill();
        }
      } else if (tipo === 'poeira') {
        /* dia limpo: grãos de poeira na luz, que sobem e derivam devagar e cintilam */
        for (const g of gotas) {
          g.y -= (0.004 + g.v * 0.010) * dt; g.x += Math.sin(t / 2400 + g.f * 9) * 0.06 * dt / 16;
          if (g.y < -6) { g.y = H + 6; g.x = Math.random() * W; }
          const brilho = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t / (700 + g.f * 900) + g.f * 20));
          const raio = 1.0 + g.f * 2.2;
          cx.beginPath(); cx.arc(g.x, g.y, raio + 0.8, 0, 7); cx.fillStyle = 'rgba(176,124,40,' + (brilho * 0.42).toFixed(3) + ')'; cx.fill();
          cx.beginPath(); cx.arc(g.x, g.y, raio, 0, 7); cx.fillStyle = 'rgba(255,240,200,' + Math.min(1, brilho * 1.15).toFixed(3) + ')'; cx.fill();
        }
      } else if (tipo === 'gelo') {
        /* nórdico: cristais de gelo caindo devagar, cintilando em azul-claro */
        for (const g of gotas) {
          g.y += (0.010 + g.v * 0.016) * dt; g.x += Math.sin(t / 1800 + g.f * 7) * 0.05 * dt / 16;
          if (g.y > H + 6) { g.y = -6; g.x = Math.random() * W; }
          const brilho = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t / (500 + g.f * 700) + g.f * 30)), raio = 0.9 + g.f * 1.9;
          cx.beginPath(); cx.arc(g.x, g.y, raio + 0.9, 0, 7); cx.fillStyle = 'rgba(70,100,140,' + (brilho * 0.35).toFixed(3) + ')'; cx.fill();
          cx.beginPath(); cx.arc(g.x, g.y, raio, 0, 7); cx.fillStyle = 'rgba(230,245,255,' + Math.min(1, brilho * 1.1).toFixed(3) + ')'; cx.fill();
        }
      } else if (tipo === 'areia') {
        /* egípcio: grãos de areia levados pelo vento, da direita para a esquerda */
        for (const g of gotas) {
          g.x -= (0.03 + g.v * 0.05) * dt; g.y += (Math.sin(t / 1500 + g.f * 11) * 0.02 + 0.004) * dt;
          if (g.x < -6) { g.x = W + 6; g.y = Math.random() * H; }
          if (g.y > H) g.y -= H;
          const a = 0.45 + 0.35 * g.f, raio = 0.7 + g.f * 1.4;
          cx.beginPath(); cx.arc(g.x, g.y, raio + 0.7, 0, 7); cx.fillStyle = 'rgba(140,80,20,' + (a * 0.35).toFixed(3) + ')'; cx.fill();
          cx.beginPath(); cx.arc(g.x, g.y, raio, 0, 7); cx.fillStyle = 'rgba(240,190,110,' + a.toFixed(3) + ')'; cx.fill();
        }
      } else { cancelAnimationFrame(quadro); quadro = 0; }
    }
    function aplicar(c) {
      /* chuva, garoa, tempestade e neve mostram o tempo; nos outros casos entram as partículas do tema
         (grego: poeira dourada; nórdico: gelo; egípcio: areia). Nuvens e noite não tingem nada. */
      const amb = estado.ler('preferencias.ambiente', {}).ativo !== false;
      alvo.dataset.ambiente = amb ? 'sim' : 'nao';
      const precip = ['chuva', 'garoa', 'tempestade', 'neve'].includes(c.tipo);
      const particula = { acampamento: 'poeira', valhala: 'gelo', egito: 'areia' }[tema.atual()] || 'poeira';
      c = { ...c, tempoReal: c.tempoReal || c.tipo, tipo: precip ? c.tipo : (amb ? particula : 'nada') };
      alvo.dataset.neblina = (c.tempoReal === 'neblina') ? 'sim' : 'nao';
      estadoClima = c;
      alvo.dataset.tempo = c.tipo; alvo.dataset.periodo = c.dia ? 'dia' : 'noite';
      const forcaTurno = new URLSearchParams(location.search).get('turno');
      const semClima = estado.ler('preferencias.clima', {}).ativo === false;
      marcarRaiz(semClima ? null : c.tempoReal, forcaTurno || (c.forcaNoite ? 'noite' : turnoDaHora()));
      cancelAnimationFrame(quadro); quadro = 0; medir();
      if (!reduzir.matches && !document.hidden && gotas.length) quadro = requestAnimationFrame(desenhar);
      else cx.clearRect(0, 0, tela.width, tela.height);
    }

    async function atualizar() {
      const pref = estado.ler('preferencias.clima', {});
      if (pref.ativo === false && estado.ler('preferencias.ambiente', {}).ativo === false) { alvo.hidden = true; marcarRaiz(null, null); return; }
      if (pref.ativo === false) { aplicar({ tipo: 'limpo', dia: true, intensidade: 0, vento: 0 }); alvo.hidden = false; return; }
      alvo.hidden = false;
      const forcado = new URLSearchParams(location.search).get('clima');
      if (forcado) {
        const tipo = forcado === 'noite' ? 'limpo' : forcado;
        aplicar({ tipo, dia: forcado !== 'noite', forcaNoite: forcado === 'noite', intensidade: 0.7, vento: 12 }); return;
      }
      const cache = estado.ler('clima.ultimo', null);
      if (cache && Date.now() - cache.em < VALIDADE) { aplicar(cache.c); return; }
      try {
        let lugar = pref.cidade || null;
        if (!lugar && pref.usarPosicao !== false) lugar = await posicao();
        lugar = lugar || RESERVA;
        const a = await buscar(lugar.lat, lugar.lon);
        const c = { tipo: tipoDoCodigo(a.weather_code), dia: a.is_day === 1, intensidade: Math.min(1, (a.precipitation || 0) / 4),
          vento: a.wind_speed_10m || 0, temp: a.temperature_2m, codigo: a.weather_code, lugar: lugar.nome };
        estado.gravar('clima.ultimo', { em: Date.now(), c });
        aplicar(c);
      } catch (e) { console.warn('astro2: clima indisponível', e); if (cache) aplicar(cache.c); }
    }

    const reaplica = () => aplicar({ ...estadoClima, tipo: estadoClima.tempoReal || estadoClima.tipo });
    const aoRedimensionar = reaplica;
    const aoVisibilidade = reaplica;
    addEventListener('resize', aoRedimensionar);
    document.addEventListener('visibilitychange', aoVisibilidade);
    reduzir.addEventListener('change', aoVisibilidade);
    const sai = estado.ouvir('preferencias.clima', () => { estado.gravar('clima.ultimo', null); atualizar(); });
    const saiAmb = estado.ouvir('preferencias.ambiente', () => aplicar({ ...estadoClima, tipo: estadoClima.tempoReal || estadoClima.tipo }));
    const saiTema = tema.aoTrocar(() => aplicar({ ...estadoClima, tipo: estadoClima.tempoReal || estadoClima.tipo }));
    const relogio = setInterval(atualizar, VALIDADE);
    /* a hora do dia muda sem esperar o próximo boletim do tempo */
    const relogioTurno = setInterval(() => { if (!alvo.hidden) reaplica(); }, 5 * 60 * 1000);
    atualizar();
    return { desmontar() { cancelAnimationFrame(quadro); clearInterval(relogio); clearInterval(relogioTurno); marcarRaiz(null, null); sai(); saiAmb(); saiTema(); removeEventListener('resize', aoRedimensionar); document.removeEventListener('visibilitychange', aoVisibilidade); reduzir.removeEventListener('change', aoVisibilidade); } };
  },
};

export { tipoDoCodigo, turnoDaHora, RESERVA };
