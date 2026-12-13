/* Ajustes: tema do app (os três), fundo, clima, compromissos fixos (preferencias.compromissos), dados e conta. Abre por cima da tela. */
import { esc } from '../../nucleo/dom.js';
import { fecharSobreposto } from '../../nucleo/modulos.js';
import { montarConta } from './conta.js';
import { secaoOriginal } from './trazer-original.js';

export default {
  id: 'ajustes',
  css: 'ajustes.css',
  montar(alvo, { tema, estado }) {
    let soltaConta = () => {};
    function desenhar() {
      soltaConta();
      const at = tema.atual();
      alvo.innerHTML = `<div class="janela-fundo" data-fechar></div>
        <section class="janela" role="dialog" aria-label="Ajustes">
          <header class="janela-cab"><h2>Ajustes</h2><button type="button" class="janela-x" data-fechar aria-label="fechar">×</button></header>
          <h3 class="k">tema do app</h3>
          <div class="aj-temas" role="radiogroup" aria-label="tema">
            ${tema.TEMAS.map(t => `<button type="button" role="radio" aria-checked="${t.id === at}" data-tema-id="${t.id}" class="aj-tema aj-${t.id}">
              <i aria-hidden="true"></i><b>${esc(t.nome)}</b></button>`).join('')}
          </div><h3 class="k">fundo</h3><div class="aj-temas" role="group" aria-label="fundo">${[["papel","Pergaminho"],["ceu","Céu (teste)"],["cena","Cena do tema (grego)"]].map(([id,n])=>`<button type="button" class="aj-tema" data-visual-id="${id}" aria-pressed="${tema.visual()===id}"><b>${n}</b></button>`).join("")}</div><h3 class="k">composição visual</h3><div class="aj-temas" role="group" aria-label="composição">${[["chale","Chalé / Refúgio"],["barco","Embarcação"]].map(([id,n])=>`<button type="button" class="aj-tema" data-composicao="${id}" aria-pressed="${tema.composicao()===id}"><b>${n}</b></button>`).join("")}</div>
          <h3 class="k">clima na tela</h3>${(()=>{const c=estado.ler('preferencias.clima',{}),u=estado.ler('clima.ultimo',null);return `<div class="ac-form"><label><input type="checkbox" data-clima-ativo ${c.ativo===false?'':'checked'}> Mostrar o tempo real sobre a tela (chuva, neblina, noite…)</label></div><form class="ac-form" data-clima-cidade><input name="cidade" placeholder="Cidade (vazio = minha localização)" value="${esc(c.cidade?.nome||'')}" aria-label="Cidade do clima"><button class="ac-btn">Usar</button></form><p class="k" data-clima-info>${u?.c?esc((u.c.lugar||'')+' · '+(u.c.tipo||'')+(u.c.temp!=null?' · '+Math.round(u.c.temp)+'°':'')):'Sem leitura ainda.'}</p>`;})()}<h3 class="k">compromissos fixos na agenda</h3>${(()=>{const g=estado.ler('preferencias.compromissos',{});return `<div class="ac-form aj-compromissos">${[["gabinete","Gabinete: sessões da Turma, prazos de cada sessão, Vigília, Inteligência e EGP"],["rotina","Rotina pessoal: alvorada, estudo, treinos, Fogueira, Escala e domingo"]].map(([id,n])=>`<label><input type="checkbox" data-compromissos="${id}" ${g[id]===false?'':'checked'}> ${n}</label>`).join('')}</div>`;})()}<h3 class="k">Ajustes integrais</h3><p><a class="amb-link" href="../index.html?ambiente=ajustes">Abrir ajustes originais: aparência, ficha, Panteão e extensão ↗</a></p><h3 class="k">Dados locais</h3><p>Backup independente da versão original. Guarde o arquivo em local privado.</p><div class="ac-form"><button class="ac-btn" data-backup>Exportar backup</button><label class="ac-btn">Restaurar backup <input type="file" accept="application/json,.json" data-restaurar hidden></label></div><p role="status" data-estado>${esc(estado.status().mensagem||'Armazenamento local disponível')}</p>
          <h3 class="k">Versão original</h3><div data-original></div>
        </section>`;
      const conta = document.createElement('div'); conta.className = 'aj-conta'; alvo.querySelector('.janela').append(conta);
      soltaConta = montarConta(conta);
      secaoOriginal(alvo.querySelector('[data-original]'), estado);
    }
    desenhar();
    const ac=new AbortController();
    alvo.addEventListener('change', e => {
      if (e.target.matches('[data-clima-ativo]')) estado.mudar('preferencias.clima', c => ({ ...c, ativo: e.target.checked }), {});
      if (e.target.matches('[data-compromissos]')) estado.mudar('preferencias.compromissos', c => ({ ...c, [e.target.dataset.compromissos]: e.target.checked }), {});
    }, { signal: ac.signal });
    alvo.addEventListener('submit', async e => {
      const f = e.target.closest('[data-clima-cidade]'); if (!f) return; e.preventDefault();
      const nome = String(new FormData(f).get('cidade') || '').trim(), info = alvo.querySelector('[data-clima-info]');
      if (!nome) { estado.mudar('preferencias.clima', c => { const n = { ...c }; delete n.cidade; return n; }, {}); info.textContent = 'Usando a localização do navegador.'; return; }
      try {
        const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name=' + encodeURIComponent(nome));
        const g = (await r.json()).results?.[0];
        if (!g) { info.textContent = 'Cidade não encontrada.'; return; }
        const cidade = { nome: g.name + (g.admin1 ? ', ' + g.admin1 : ''), lat: g.latitude, lon: g.longitude };
        estado.mudar('preferencias.clima', c => ({ ...c, cidade }), {});
        info.textContent = 'Clima de ' + cidade.nome + '.';
      } catch { info.textContent = 'Não consegui buscar a cidade agora.'; }
    }, { signal: ac.signal });
    alvo.addEventListener('click', e => {
      if (e.target.closest('[data-fechar]')) { fecharSobreposto(); return; }
      const b = e.target.closest('[data-tema-id]');
      if (b) tema.trocar(b.dataset.temaId);
      if(e.target.closest('[data-backup]')){const blob=new Blob([JSON.stringify({formato:'astro2',versao:1,dados:estado.snapshot()},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='astronautica-v2-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
      const c=e.target.closest('button[data-composicao]');if(c) tema.trocarComposicao(c.dataset.composicao);
      const v=e.target.closest('button[data-visual-id]');if(v) tema.trocarVisual(v.dataset.visualId);
    },{signal:ac.signal});
    alvo.addEventListener('change',async e=>{if(!e.target.hasAttribute('data-restaurar'))return;const file=e.target.files?.[0];if(!file)return;try{const b=JSON.parse(await file.text());if(b.formato!=='astro2'||b.versao!==1||!b.dados||typeof b.dados!=='object'||Array.isArray(b.dados))throw new Error('Arquivo de backup incompatível');if(confirm('Substituir os dados locais da V2 por este backup? Exporte os atuais primeiro.')){if(!estado.restaurar(b.dados))throw new Error(estado.status().mensagem||'Falha ao restaurar');desenhar();}}catch(e){const p=alvo.querySelector('[data-estado]');if(p)p.textContent=e.message;}},{signal:ac.signal});
    const s1=tema.aoTrocar(desenhar),s2=tema.aoCompor(desenhar),s3=tema.aoVisual(desenhar);return { desmontar(){ac.abort();s1();s2();s3();soltaConta();} };
  },
};
