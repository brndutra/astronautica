import test from 'node:test';import assert from 'node:assert/strict';
const c=await import('../js/nucleo/cofre.js');
test('cria, abre e sela com a mesma senha',async()=>{const r=await c.criar('lua-de-prata',{bio:'texto',diario:[{t:'a'}]},1000);assert.ok(!JSON.stringify(r.cofre).includes('texto'));const a=await c.abrir(r.cofre,'lua-de-prata');assert.deepEqual(a.conteudo,{bio:'texto',diario:[{t:'a'}]});const s=await c.selar(r.cofre,a.chave,{bio:'novo'});assert.equal(s.sal,r.cofre.sal);assert.deepEqual((await c.abrir(s,'lua-de-prata')).conteudo,{bio:'novo'});});
test('outra senha não abre',async()=>{const r=await c.criar('certa',{x:1},1000);assert.equal(await c.abrir(r.cofre,'errada'),null);});
test('cada gravação usa um iv novo',async()=>{const r=await c.criar('s',{x:1},1000);const a=await c.selar(r.cofre,r.chave,{x:1});assert.notEqual(a.dados.iv,r.cofre.dados.iv);});
