import test from 'node:test';
import assert from 'node:assert/strict';
import {pausar,retomar,restante,registro,fechar} from '../js/nucleo/foco.js';
const a={id:'x',dia:'2026-12-12',titulo:'Teste',min:5,inicio:1000,fim:301000,pausa:false};
test('pausa e retomada excluem tempo ocioso',()=>{const p=pausar(a,61000);assert.equal(restante(p,900000),240000);const r=retomar(p,901000);assert.equal(registro(r,961000).min,2);});
test('fim tardio não infla a duração',()=>assert.equal(registro(a,9999999).min,5));
test('conclusão é idempotente',()=>{const d={foco:{ativo:a}};assert.equal(fechar(d,301000),true);assert.equal(fechar(d,301000),false);assert.equal(d.dia[a.dia].focos.length,1);});

import {alvosDoDia,concluirVinculo,itemVinculado} from '../js/nucleo/foco.js';
test('alvos preservam identidade mesmo com títulos iguais',()=>{const A=alvosDoDia({prioridades:[{t:'Ler'}],tarefas:[{id:'1',t:'Ler'},{id:'2',t:'Ler'}],agenda:[{id:'3',t:'Ler'}]});assert.deepEqual(A.map(x=>x.chave),['p:0','t:1','t:2','a:3']);});
test('encerrar registra vínculo e conclusão não afeta tarefa homônima',()=>{const d={foco:{ativo:{...a,vinculo:{tipo:'tarefa',id:'2'}}},dia:{[a.dia]:{tarefas:[{id:'1',t:'Teste'},{id:'2',t:'Teste'}]}}};fechar(d,301000);assert.equal(concluirVinculo(d,a.dia,a.id),true);assert.equal(d.dia[a.dia].tarefas[0].ok,undefined);assert.equal(d.dia[a.dia].tarefas[1].ok,true);assert.equal(concluirVinculo(d,a.dia,a.id),false);});
test('prioridade substituída não pode ser concluída por foco anterior',()=>assert.equal(itemVinculado({prioridades:[{t:'Nova'}]},{tipo:'prioridade',i:0,t:'Antiga'}),null));
