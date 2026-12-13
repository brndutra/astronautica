/* Ajustes · Trazer dados da versão original.
   Lê as chaves da original (só leitura), mostra o resumo e só grava na v2 depois do "importar".
   A conversão e a mescla moram em nucleo/migracao.js. */
import { esc } from '../../nucleo/dom.js';
import { lerOriginal, converter, mesclar, previa, TIPOS } from '../../nucleo/migracao.js';

const ROTULO = Object.fromEntries(TIPOS);
const linhas = (tipos, so) => TIPOS.filter(([k]) => tipos[k].novo || (!so && tipos[k].ja))
  .map(([k]) => `<tr><th scope="row">${esc(ROTULO[k])}</th><td>${tipos[k].novo}</td>${so ? '' : `<td>${tipos[k].ja}</td>`}</tr>`).join('');

export function secaoOriginal(host, estado) {
  if (!host) return;
  let proposta = null;
  const inicio = () => {
    proposta = null;
    host.innerHTML = `<p>Copia para cá os registros que a Astronáutica original guardou neste navegador. A original não muda: nada lá é gravado nem apagado.</p>
      <div class="ac-form"><button type="button" class="ac-btn" data-orig-ver>Trazer dados da versão original</button></div><div data-orig-saida role="status" aria-live="polite"></div>`;
  };
  const saida = h => { host.querySelector('[data-orig-saida]').innerHTML = h; };

  function resumo() {
    const { S, argo, avisos } = lerOriginal(localStorage);
    if (!S && !argo) { saida(`<p>Não há dados da versão original neste navegador.</p>${avisos.map(a => `<p>${esc(a)}</p>`).join('')}`); return; }
    proposta = converter(S, argo);
    const r = previa(estado.snapshot(), proposta);
    const fica = proposta.soOriginal;
    saida(`<div class="aj-orig">
      <p><b>${r.diasOrigem}</b> dias com registro na original · <b>${r.diasNovos}</b> recebem algo novo · <b>${r.novos}</b> itens entram.</p>
      ${avisos.map(a => `<p>${esc(a)}</p>`).join('')}
      <table class="aj-orig-tab"><thead><tr><th scope="col">Registro</th><th scope="col">Entra</th><th scope="col">Já na v2</th></tr></thead><tbody>${linhas(r.tipos, false) || '<tr><td colspan="3">Nada para trazer.</td></tr>'}</tbody></table>
      <p class="aj-orig-nota">O que já está na v2 fica como está; o que falta entra. Rodar de novo não duplica.</p>
      ${fica.length ? `<h4>Fica só na original</h4><ul class="aj-orig-fica">${fica.map(x => `<li><b>${esc(x.rotulo)}</b> · ${x.n}${x.nota ? ` <small>${esc(x.nota)}</small>` : ''}</li>`).join('')}</ul>` : ''}
      <div class="ac-form"><button type="button" class="ac-btn ativo" data-orig-importar ${r.novos ? '' : 'disabled'}>Importar</button><button type="button" class="ac-btn" data-orig-cancelar>Cancelar</button></div></div>`);
  }

  function importar() {
    if (!proposta) return;
    let r = null;
    const ok = estado.transacao(d => { r = mesclar(d, proposta); if (!r.novos) return false; }, ['dia', 'capturas', 'cadastro', 'semana']);
    if (!ok && r && !r.novos) { saida('<p>Nada novo: tudo o que a original tem já está na v2.</p>'); proposta = null; return; }
    if (!ok) { saida(`<p>Não consegui gravar: ${esc(estado.status().mensagem || 'erro no armazenamento')}. Nada foi alterado.</p>`); return; }
    proposta = null;
    saida(`<div class="aj-orig"><p><b>Importado.</b> ${r.novos} itens em ${r.diasNovos} dias.</p>
      <table class="aj-orig-tab"><thead><tr><th scope="col">Registro</th><th scope="col">Entrou</th></tr></thead><tbody>${linhas(r.tipos, true)}</tbody></table>
      <p class="aj-orig-nota">A versão original continua igual.</p></div>`);
  }

  host.addEventListener('click', e => {
    if (e.target.closest('[data-orig-ver]')) resumo();
    else if (e.target.closest('[data-orig-importar]')) importar();
    else if (e.target.closest('[data-orig-cancelar]')) inicio();
  });
  inicio();
}
