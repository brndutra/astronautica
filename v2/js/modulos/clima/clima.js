/* Clima: camada por cima da tela com o tempo real da cidade. Só movimento, sem tingir a tela:
   gotas (garoa, chuva, tempestade), flocos (neve) e véus de neblina nas bordas. Nuvens e noite não mostram nada.
   Fonte: Open-Meteo (sem chave). Local: a posição do navegador, se a pessoa permitir; senão, a cidade dos Ajustes.
   Só desenha; não recebe cliques. Com "reduzir movimento", mostra só o tom do tempo, sem animação.
   Para ver um tempo sem esperar por ele: ?clima=chuva | garoa | tempestade | neve | neblina | limpo (poeira na luz) | nuvens | noite */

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
  montar(alvo, { estado }) {
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
    alvo.setAttribute('aria-hidden', 'true');
    alvo.innerHTML = '<div class="cl-veu cl-veu-1"></div><div class="cl-veu cl-veu-2"></div><canvas class="cl-tela"></canvas><div class="cl-raio"></div>';
    const tela = alvo.querySelector('canvas'), cx = tela.getContext('2d'), raio = alvo.querySelector('.cl-raio');
    let estadoClima = { tipo: 'limpo', dia: true, intensidade: 0, vento: 0 }, gotas = [], quadro = 0, ultimo = 0, proximoRaio = 0;

    function medir() { tela.width = innerWidth; tela.height = innerHeight; semear(); }
    function semear() {
      const { tipo, intensidade } = estadoClima, W = tela.width, H = tela.height;
      const base = { chuva: 140, tempestade: 260, garoa: 110, neve: 120, poeira: 95 }[tipo] || 0;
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
      } else { cancelAnimationFrame(quadro); quadro = 0; }
    }
    function aplicar(c) {
      /* dia limpo vira poeira na luz; nuvens e noite não mostram nada */
      if (c.tipo === 'limpo' && c.dia) c = { ...c, tipo: 'poeira' };
      estadoClima = c;
      alvo.dataset.tempo = c.tipo; alvo.dataset.periodo = c.dia ? 'dia' : 'noite';
      cancelAnimationFrame(quadro); quadro = 0; medir();
      if (!reduzir.matches && !document.hidden && gotas.length) quadro = requestAnimationFrame(desenhar);
      else cx.clearRect(0, 0, tela.width, tela.height);
    }

    async function atualizar() {
      const pref = estado.ler('preferencias.clima', {});
      if (pref.ativo === false) { alvo.hidden = true; return; }
      alvo.hidden = false;
      const forcado = new URLSearchParams(location.search).get('clima');
      if (forcado) {
        const tipo = forcado === 'noite' ? 'limpo' : forcado;
        aplicar({ tipo, dia: forcado !== 'noite', intensidade: 0.7, vento: 12 }); return;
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

    const aoRedimensionar = () => aplicar(estadoClima);
    const aoVisibilidade = () => aplicar(estadoClima);
    addEventListener('resize', aoRedimensionar);
    document.addEventListener('visibilitychange', aoVisibilidade);
    reduzir.addEventListener('change', aoVisibilidade);
    const sai = estado.ouvir('preferencias.clima', () => { estado.gravar('clima.ultimo', null); atualizar(); });
    const relogio = setInterval(atualizar, VALIDADE);
    atualizar();
    return { desmontar() { cancelAnimationFrame(quadro); clearInterval(relogio); sai(); removeEventListener('resize', aoRedimensionar); document.removeEventListener('visibilitychange', aoVisibilidade); reduzir.removeEventListener('change', aoVisibilidade); } };
  },
};

export { tipoDoCodigo, RESERVA };
