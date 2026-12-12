/* Ajustes · Conta e nuvem: entrar e sair (o mesmo login da versão original) e o estado da sincronia.
   A lógica mora em nucleo/nuvem.js; aqui só a seção, montada dentro da janela de Ajustes. */
import { esc, carregarCss } from '../../nucleo/dom.js';
import { iniciar } from '../../nucleo/nuvem.js';

const hora = ts => ts ? new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
const ESTADOS = { off: 'Só neste navegador', carregando: 'Ligando a nuvem…', baixa: 'Conferindo a nuvem…', envia: 'Enviando…', ok: 'Sincronizado', erro: 'Sem conexão com a nuvem' };
const ORIGEM = { aparelho: 'deste aparelho', nuvem: 'da nuvem', trocada: 'que estava em uso antes da troca' };

export function montarConta(alvo) {
  carregarCss(new URL('conta.css', import.meta.url).href);
  const nuvem = iniciar();
  const ac = new AbortController();
  let msg = '';

  function desenhar() {
    const s = nuvem.status();
    const linha = s.est === 'ok' && s.quando ? `${ESTADOS.ok} em ${hora(s.quando)}` : ESTADOS[s.est] || s.est;
    const copia = s.copia ? `<div class="aj-conta-copia"><p>Cópia guardada no último conflito: a versão ${esc(ORIGEM[s.copia.origem] || s.copia.origem)}${s.copia.ts ? ', gravada em ' + esc(hora(s.copia.ts)) : ''}.</p>
      <div class="ac-form"><button type="button" class="ac-btn" data-copia-baixar>Baixar a cópia</button><button type="button" class="ac-btn" data-copia-trocar>Usar a cópia</button></div></div>` : '';
    alvo.innerHTML = `<h3 class="k">Conta e nuvem</h3>
      <p class="aj-conta-est aj-conta-${esc(s.est)}" role="status"><i aria-hidden="true"></i>${esc(linha)}${s.erro ? ' · ' + esc(s.erro) + '. Tento de novo sozinho.' : ''}</p>
      ${s.aviso ? `<p class="aj-conta-aviso">${esc(s.aviso)} <button type="button" class="ac-btn" data-aviso-ok>ok</button></p>` : ''}
      ${s.logado
        ? `<p>Conectado como <b>${esc(s.email)}</b>. Cada mudança sobe sozinha; ao abrir e ao voltar para a aba, a v2 confere a nuvem. Os dados da v2 ficam separados dos da versão original.</p>
           <div class="ac-form"><button type="button" class="ac-btn" data-nuvem-agora>Sincronizar agora</button><button type="button" class="ac-btn" data-nuvem-sair>Sair da conta</button></div>`
        : `<p>Entre com a mesma conta da versão original para ter a v2 igual em todos os aparelhos. Sem login, tudo continua só neste navegador.</p>
           <form class="ac-form aj-conta-form" data-nuvem-entrar>
             <input name="email" type="email" autocomplete="email" maxlength="200" placeholder="E-mail" aria-label="E-mail" required>
             <input name="senha" type="password" autocomplete="current-password" maxlength="200" placeholder="Senha" aria-label="Senha" required>
             <button class="ac-btn">Entrar</button></form>`}
      ${copia}<p class="aj-conta-msg" role="alert">${esc(msg)}</p>`;
  }

  alvo.addEventListener('submit', async e => {
    const f = e.target.closest('[data-nuvem-entrar]'); if (!f) return; e.preventDefault();
    const d = new FormData(f), email = String(d.get('email') || '').trim(), senha = String(d.get('senha') || '');
    if (!email || !senha) { msg = 'Informe e-mail e senha.'; desenhar(); return; }
    msg = 'Entrando…'; desenhar();
    try { await nuvem.entrar(email, senha); msg = ''; } catch (err) { msg = err.message || String(err); }
    desenhar();
  }, { signal: ac.signal });

  alvo.addEventListener('click', async e => {
    if (e.target.closest('[data-nuvem-agora]')) { msg = ''; nuvem.sincronizarAgora(); return; }
    if (e.target.closest('[data-aviso-ok]')) { nuvem.limparAviso(); return; }
    if (e.target.closest('[data-nuvem-sair]')) { try { await nuvem.sair(); msg = 'Saiu da conta. Os dados continuam neste navegador.'; } catch (err) { msg = err.message; } desenhar(); return; }
    if (e.target.closest('[data-copia-baixar]')) {
      const c = nuvem.copiaCompleta(); if (!c) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(c, null, 2)], { type: 'application/json' })), a = document.createElement('a');
      a.href = url; a.download = 'astronautica-v2-copia-do-conflito.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); return;
    }
    if (e.target.closest('[data-copia-trocar]')) {
      if (!confirm('Usar a cópia guardada? O que está em uso agora vira a cópia, e a troca sobe para a nuvem.')) return;
      msg = nuvem.trocarPelaCopia() ? 'Cópia em uso.' : 'Não consegui usar a cópia.'; desenhar();
    }
  }, { signal: ac.signal });

  const solta = nuvem.aoStatus(desenhar);
  desenhar();
  return () => { ac.abort(); solta(); };
}
