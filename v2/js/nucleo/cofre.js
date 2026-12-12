/* Cofre: cifra um objeto com uma senha.
   A senha nunca é guardada. Dela sai uma chave (PBKDF2 com SHA-256, 250 mil voltas) que cifra o conteúdo com AES-GCM.
   No armazenamento ficam só o sal, um teste cifrado e o conteúdo cifrado. Sem a senha, o conteúdo fica ilegível. */
const enc = new TextEncoder(), dec = new TextDecoder();
const TESTE = 'astronautica-cofre';
export const VOLTAS = 250000;

function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
function u8(t) { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function sub() { const c = globalThis.crypto; if (!c || !c.subtle) throw new Error('Este navegador precisa do endereço https para cifrar.'); return c; }

export async function derivar(senha, sal, voltas = VOLTAS) {
  const c = sub();
  const base = await c.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveKey']);
  return c.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: voltas, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function cifrar(chave, valor) {
  const iv = sub().getRandomValues(new Uint8Array(12));
  const ct = await sub().subtle.encrypt({ name: 'AES-GCM', iv }, chave, enc.encode(JSON.stringify(valor)));
  return { iv: b64(iv), ct: b64(ct) };
}
export async function decifrar(chave, o) {
  const pt = await sub().subtle.decrypt({ name: 'AES-GCM', iv: u8(o.iv) }, chave, u8(o.ct));
  return JSON.parse(dec.decode(pt));
}
/* Cria um cofre novo com o conteúdo dado. Devolve o cofre (para gravar) e a chave (para manter aberto). */
export async function criar(senha, conteudo, voltas = VOLTAS) {
  const sal = sub().getRandomValues(new Uint8Array(16));
  const chave = await derivar(senha, sal, voltas);
  return { chave, cofre: { v: 1, voltas, sal: b64(sal), teste: await cifrar(chave, TESTE), dados: await cifrar(chave, conteudo) } };
}
/* Abre o cofre. Com a senha certa devolve {chave, conteudo}; com outra senha devolve null. */
export async function abrir(cofre, senha) {
  const chave = await derivar(senha, u8(cofre.sal), cofre.voltas || VOLTAS);
  try { if (await decifrar(chave, cofre.teste) !== TESTE) return null; } catch (e) { return null; }
  return { chave, conteudo: await decifrar(chave, cofre.dados) };
}
/* Grava conteúdo novo no mesmo cofre (mesma senha). */
export async function selar(cofre, chave, conteudo) { return { ...cofre, dados: await cifrar(chave, conteudo) }; }

/* Troca atômica de cofres, preservando o conteúdo cifrado e sem armazenar senhas. */
function igualCofre(a,b){return a==null&&b==null||!!(a&&b&&a.sal===b.sal&&a.dados?.iv===b.dados?.iv&&a.dados?.ct===b.dados?.ct);}
export function arquivarEsubstituir(d,esperado,novo,id,em){
 const C=d.cofre||{},atual=C.perfil;
 if(!atual||!igualCofre(atual,esperado)||!novo)return false;
 const A=Array.isArray(C.arquivados)?C.arquivados:[];
 if(A.some(x=>x.id===id))return false;
 d.cofre={...C,perfil:novo,arquivados:[...A,{id,em,cofre:atual}]};return true;
}
export function trocarArquivo(d,id,esperado,atualEsperado,novoId,em){
 const C=d.cofre||{},A=Array.isArray(C.arquivados)?C.arquivados:[],a=A.find(x=>x.id===id);
 if(!a||!igualCofre(a.cofre,esperado)||!igualCofre(C.perfil,atualEsperado)||A.some(x=>x.id===novoId))return false;
 d.cofre={...C,perfil:a.cofre,arquivados:[...A.filter(x=>x.id!==id),...(C.perfil?[{id:novoId,em,cofre:C.perfil}]:[])]};return true;
}
