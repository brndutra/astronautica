import test from 'node:test';import assert from 'node:assert/strict';
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
globalThis.window=new EventTarget();globalThis.CustomEvent??=class extends Event{constructor(t,o){super(t);this.detail=o.detail;}};
const s=await import('../js/nucleo/estado.js');
test('transação atualiza duas áreas',()=>{assert.equal(s.transacao(d=>{d.a=1;d.b=2;}),true);assert.equal(s.ler('a'),1);assert.equal(s.ler('b'),2);});
test('falha de escrita não publica estado',()=>{const set=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota');};assert.equal(s.gravar('a',9),false);assert.equal(s.ler('a'),1);assert.equal(s.status().ok,false);localStorage.setItem=set;});
test('leitura não permite mutação silenciosa',()=>{s.gravar('lista',[1]);s.ler('lista').push(2);assert.deepEqual(s.ler('lista'),[1]);});
test('caminhos perigosos são recusados',()=>assert.throws(()=>s.gravar('__proto__.x',1)));

test('transação notifica apenas áreas alteradas uma vez',()=>{let a=0,b=0;const x=s.ouvir('a',()=>a++),y=s.ouvir('preferencias',()=>b++);s.transacao(d=>{d.a=2;},['a','a.sub']);assert.equal(a,1);assert.equal(b,0);x();y();});
test('restauração recupera armazenamento corrompido',()=>{storage.set('astro2','invalido');assert.equal(s.restaurar({a:5}),true);assert.equal(s.ler('a'),5);});
