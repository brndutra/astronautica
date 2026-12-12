import test from 'node:test';
import assert from 'node:assert/strict';
import {pausar,retomar,restante,registro,fechar} from '../js/nucleo/foco.js';
const a={id:'x',dia:'2026-12-12',titulo:'Teste',min:5,inicio:1000,fim:301000,pausa:false};
test('pausa e retomada excluem tempo ocioso',()=>{const p=pausar(a,61000);assert.equal(restante(p,900000),240000);const r=retomar(p,901000);assert.equal(registro(r,961000).min,2);});
test('fim tardio não infla a duração',()=>assert.equal(registro(a,9999999).min,5));
test('conclusão é idempotente',()=>{const d={foco:{ativo:a}};assert.equal(fechar(d,301000),true);assert.equal(fechar(d,301000),false);assert.equal(d.dia[a.dia].focos.length,1);});
