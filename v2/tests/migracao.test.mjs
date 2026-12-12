import test from 'node:test';import assert from 'node:assert/strict';
import {CHAVES,lerOriginal,converter,mesclar,previa,diaDoId,textoPuro,resumoHash} from '../js/nucleo/migracao.js';

/* Amostra no formato da original, montada a partir de src/app (normaliza, grava, arD, plDia, tbkD, pzReg, pzSol, mmD, vxData, wsD, paReg)
   e do Cofre da Argo (sfp_bruno_v4: entries com diaGasto, habit.medications, habit.medsLog). */
const ts=(y,m,d,h=12)=>new Date(y,m-1,d,h).getTime();
export function amostra(){
 const S={carga:60,dominio:12,ciclo:'2026-12-10',
  estado:{'2026-12-09':4,'2026-12-10':2,'2026-12-11':9},
  agua:{'2026-12-09':6,'2026-12-10':8},sono:{'2026-12-09':7.5,'2026-12-10':6},sonoHM:{'2026-12-10':{d:'23:00',a:'06:30'}},
  ativ:{'2026-12-10':45},refs:{'2026-12-10':{m:true,t:true,n:false},'2026-12-09':{}},
  hab:[{id:'h1732000000000',nome:'Ler 20 min',hist:['2026-12-09','2026-12-10','2026-12-10']},{id:'h1732000000001',nome:'Treino',hist:['2026-12-10']}],
  ws:{sem:[{id:'w1',n:'Faxina'}],mk:{'2026-12':{w1:{0:true,1:false}}},mes:{'2026-12':{meta:'x'}}},
  lerReg:[{id:'r1',d:'2026-12-10',l:'b1',tit:'Percy Jackson',de:10,pg:30,min:25,nota:'bom'},{id:'r2',d:'2026-12-10',l:'b1',tit:'Percy Jackson',de:30,pg:40,min:15,nota:''}],
  ler:[{id:'b1',tit:'Percy Jackson',st:'lendo',pag:300,at:40}],
  voc:[{id:'v'+ts(2026,12,10),t:'alvíssaras',d:'boas notícias',ex:'',classe:'outro',lang:'geral',lvl:0,next:null,dt:'2026-12-10'},
   {id:'v'+ts(2026,12,9,9),t:'ubíquo',d:'que está em toda parte',lvl:2,lang:'l-en'},{id:'x',t:'sem-data',d:'?'}],
  area:{at:null,seg:[{a:'gab',i:1,f:2}],d:{'2026-12-10':{ch:'11:05',m:'Fechar a pauta',prioridades:[{t:'Pauta',min:60},{t:'Votos',min:60},{t:'',min:60}],top:[{t:'Pauta',ok:true},{t:'Votos',ok:false}]},'2026-12-09':{ch:'bad'}}},
  plan:{'2026-12-09':{top:[{t:'Estudar',ok:true},{t:'',ok:false},{t:'',ok:false}],fim:{}},'2026-12-10':{top:[{t:'antiga',ok:true}]}},
  blk:{'2026-12-10':[{id:'b1x',i:390,f:480,t:'Estudo · ciclo 1'},{id:'b2x',i:1380,f:1440,t:'Leitura'},{id:'bad',i:600,f:500,t:'inválido'}]},
  tb:{'2026-12-10|06':'Estudo · ciclo 1','2026-12-11|18':'Treino A'},
  quests:{chale:[{id:'q'+ts(2026,12,8).toString(36)+'abc',t:'Comprar ração',ok:false},{id:'qd',t:'Ligar banco',ok:false,d:'2026-12-11',h:'09:00'},{id:'qf',t:'feita',ok:true}],dia:[{id:'d1',t:'Inbox zero'}],feitas:{},prof:[{id:'pf1',t:'Prova',ok:false}]},
  vx:{tasks:[{id:'t1',title:'Minuta do voto',date:'2026-12-10',status:'done'},{id:'t2',title:'sem data',status:'ready'}],sessions:[{id:'s1',day:'2026-12-10',task:'t1',minutes:25.25,result:'Minuta do voto'},{id:'s2',day:'2026-12-10',minutes:0}]},
  pzReg:[{id:'z1',d:'2026-12-10',h:'14:20',t:'Sessão terminou cedo',tema:'valhala'}],
  soltos:[{id:'s'+ts(2026,12,7).toString(36),t:'Ideia do app',e:'ideia',cr:'2026-12-07'},{id:'s2',t:'riscado',e:'fazer',cr:'2026-12-07',ok:'2026-12-08'}],
  cap:[{t:'Despejo & coisa',d:'2026-12-06'},{t:'Despejo & coisa',d:'2026-12-06'}],
  log:[{t:'21:10',d:'Dia cheio &amp; bom &mdash; fim',v:0,bad:false,dia:'2026-12-10',man:true,tipo:'vitória'},{t:'06:00',d:'Ciclo novo. Entusiasmo decai',v:-12,bad:false,dia:'2026-12-10',man:false}],
  diario:{'2026-12-08':'Dia de chuva.'},
  cofre:{sal:'AAA',chk:{iv:'a',ct:'b'},folha:{iv:'c',ct:'d'}},dsd:[{iv:'e',ct:'f',tp:'dia'}],
  ign:{af:['[exemplo — troque] x','Eu termino o que começo'],vi:[]},cont:{def:[{id:'c1',n:'café'}],dia:{}}};
 const argo={entries:[{id:'g1',tipo:'variavel',mes:'2026-12',valor:12.5,prev:12.5,efet:12.5,descricao:'Café',grupo:'Gasto diário',diaGasto:'2026-12-10'},
   {id:'g2',tipo:'variavel',valor:30,descricao:'Almoço',dailyHeader:true,dReal:'2026-12-10'},{id:'f1',tipo:'fixo',valor:1500,descricao:'Aluguel'}],
  habit:{hydration:{'2026-12-10':3,'2026-12-08':5},sleep:{'2026-12-08':8},medications:[{id:'m1',name:'Vitamina D',dose:'1 cáps.',quantity:1,times:['8:00','20:00']}],
   medsLog:{'2026-12-10':['m1@08:00','m1@08:00','x9@10:00']},todos:[{id:'td',txt:'x'}]}};
 return {S,argo};
}

test('ids com carimbo de tempo dão o dia; texto com entidades vira texto puro',()=>{
 assert.equal(diaDoId('v'+ts(2026,12,10)),'2026-12-10');assert.equal(diaDoId('s'+ts(2026,12,7).toString(36)),'2026-12-07');assert.equal(diaDoId('x'),'');
 assert.equal(textoPuro('A &amp; B &mdash; <b>c</b> &#233;'),'A & B — c é');assert.equal(resumoHash('a'),resumoHash('a'));});

test('lerOriginal só lê: nunca chama setItem nem removeItem',()=>{
 const {S,argo}=amostra(),bruto={[CHAVES.registro]:JSON.stringify(S),[CHAVES.argo]:JSON.stringify(argo)},chamadas=[];
 const arm={getItem:k=>{chamadas.push('get:'+k);return bruto[k]??null;},setItem(){throw Error('escreveu');},removeItem(){throw Error('apagou');},clear(){throw Error('limpou');}};
 const r=lerOriginal(arm);assert.deepEqual(r.S,S);assert.deepEqual(r.argo,argo);assert.deepEqual(r.avisos,[]);assert.ok(chamadas.every(c=>c.startsWith('get:')));
 const ruim=lerOriginal({getItem:k=>k===CHAVES.registro?'{quebrado':null});assert.equal(ruim.S,null);assert.equal(ruim.avisos.length,1);});

test('converte para os caminhos da v2',()=>{
 const {S,argo}=amostra(),p=converter(S,argo,{hoje:'2026-12-12'}),d=p.dias['2026-12-10'];
 assert.equal(d.humor,2);assert.equal(p.dias['2026-12-11']?.humor,undefined);
 assert.equal(d.agua,8);assert.equal(p.dias['2026-12-08'].agua,5);assert.equal(p.dias['2026-12-08'].sono,8);assert.equal(d.sono,6);
 assert.equal(d.movimento,45);assert.deepEqual(d.refeicoes,{manha:true,tarde:true,noite:false});assert.equal(p.dias['2026-12-09'].refeicoes,undefined);
 assert.equal(d.leitura,40);
 assert.deepEqual(d.palavras,[{id:'o-v'+ts(2026,12,10),palavra:'alvíssaras',sentido:'boas notícias'}]);assert.equal(p.dias['2026-12-09'].palavras.length,1);
 assert.deepEqual(d.habitos,['h1732000000000','h1732000000001']);assert.deepEqual(p.habitos.map(h=>h.nome),['Ler 20 min','Treino']);
 assert.deepEqual(p.semanas,{'2026-11-30':['w1']});assert.deepEqual(p.habitosSemanais,[{id:'w1',nome:'Faxina'}]);
 assert.deepEqual(p.medicamentos,[{id:'m1',nome:'Vitamina D',horas:['08:00','20:00']}]);assert.deepEqual(d.medicacao,['m1@08:00','x9@10:00']);
 assert.deepEqual(d.gastos,[{id:'o-g1',desc:'Café',valor:12.5},{id:'o-g2',desc:'Almoço',valor:30}]);
 assert.equal(d.chegada,'11:05');assert.equal(d.missao,'Fechar a pauta');assert.equal(p.dias['2026-12-09'].chegada,undefined);
 assert.deepEqual(d.prioridades,[{t:'Pauta',ok:true},{t:'Votos',ok:false},{t:'',ok:false}]);
 assert.deepEqual(p.dias['2026-12-09'].prioridades,[{t:'Estudar',ok:true},{t:'',ok:false},{t:'',ok:false}]);
 assert.deepEqual(d.agenda,[{id:'o-b1x',t:'Estudo · ciclo 1',i:'06:30',f:'08:00'},{id:'o-b2x',t:'Leitura',i:'23:00',f:'23:59'}]);
 assert.deepEqual(p.dias['2026-12-11'].agenda,[{id:'o-tb-2026-12-11-18',t:'Treino A',i:'18:00',f:'21:00'}]);
 assert.deepEqual(p.dias['2026-12-11'].tarefas,[{id:'o-qd',t:'Ligar banco',ok:false}]);assert.deepEqual(d.tarefas,[{id:'o-t1',t:'Minuta do voto',ok:true}]);
 assert.deepEqual(d.focos,[{id:'o-s1',titulo:'Minuta do voto',min:25.3}]);
 const C=Object.fromEntries(p.capturas.map(c=>[c.t,c]));
 assert.deepEqual(C['Sessão terminou cedo'],{id:'o-z1',dia:'2026-12-10',t:'Sessão terminou cedo',tipo:'registro',h:'14:20'});
 assert.equal(C['Dia cheio & bom — fim'].tipo,'registro');assert.equal(C['Dia de chuva.'].dia,'2026-12-08');
 assert.equal(C['Ideia do app'].tipo,'solto');assert.equal(C['riscado'],undefined);assert.equal(C['Comprar ração'].dia,'2026-12-08');
 const despejos=p.capturas.filter(c=>c.t==='Despejo & coisa');assert.equal(despejos.length,2);assert.notEqual(despejos[0].id,despejos[1].id);
 assert.ok(!p.capturas.some(c=>/Ciclo novo/.test(c.t)));
 const so=Object.fromEntries(p.soOriginal.map(x=>[x.rotulo,x.n]));
 assert.equal(so['Diário de Bordo cifrado'],2);assert.equal(so['Linhas automáticas do diário da original'],1);assert.equal(so['Soltos já riscados'],1);
 assert.equal(so['Palavras sem data'],1);assert.equal(so['Tarefas diárias recorrentes'],1);assert.equal(so['Livros da estante'],1);
 assert.equal(so['Lançamentos de finanças que não são gasto do dia'],1);assert.equal(so['Afirmações e visões da ignição'],1);
 assert.ok(!JSON.stringify(p).includes('"ct"'),'nada cifrado entra na proposta');});

test('mescla não sobrescreve o que a v2 já tem e casa cadastros pelo nome',()=>{
 const {S,argo}=amostra(),p=converter(S,argo,{hoje:'2026-12-12'});
 const v2={dia:{'2026-12-10':{humor:5,agua:2,refeicoes:{noite:true,manha:false},gastos:[{desc:'Pão',valor:4}],prioridades:[{t:'Minha',ok:false},{t:'',ok:false},{t:'',ok:false}],habitos:['hv2'],medicacao:[]}},
  cadastro:{habitos:[{id:'hv2',nome:'ler 20 MIN'}],medicamentos:[]},capturas:[{id:'c1',dia:'2026-12-11',t:'nova na v2',tipo:'registro'}],preferencias:{tema:'valhala'}};
 const r=mesclar(v2,p),d=v2.dia['2026-12-10'];
 assert.equal(d.humor,5);assert.equal(d.agua,2);assert.equal(d.sono,6);assert.deepEqual(d.refeicoes,{noite:true,manha:false,tarde:true});
 assert.deepEqual(d.prioridades[0],{t:'Minha',ok:false});assert.equal(d.gastos.length,3);assert.deepEqual(d.gastos[0],{desc:'Pão',valor:4});
 assert.deepEqual(v2.cadastro.habitos.map(h=>h.id),['hv2','h1732000000001']);assert.deepEqual(d.habitos,['hv2','h1732000000001']);
 assert.deepEqual(d.medicacao,['m1@08:00'],'dose de remédio sem cadastro fica de fora');
 assert.equal(v2.preferencias.tema,'valhala');assert.deepEqual(v2.capturas[0],{id:'c1',dia:'2026-12-11',t:'nova na v2',tipo:'registro'});
 assert.ok(v2.capturas.every((c,i,L)=>!i||L[i-1].dia>=c.dia),'capturas do mais novo para o mais antigo');
 assert.equal(r.tipos.humor.ja,1);assert.equal(r.tipos.humor.novo,1);assert.equal(r.tipos['cad.habitos'].ja,1);assert.equal(r.tipos.gastos.novo,2);
 assert.ok(r.diasNovos>=5);assert.ok(r.novos>20);});

test('idempotente: a segunda mescla não muda nada e a prévia não toca o estado',()=>{
 const {S,argo}=amostra(),p=converter(S,argo,{hoje:'2026-12-12'}),v2={};
 const antes=JSON.stringify(v2),pv=previa(v2,p);assert.equal(JSON.stringify(v2),antes);
 const r1=mesclar(v2,p);assert.equal(r1.novos,pv.novos);const foto=JSON.stringify(v2);
 const r2=mesclar(v2,converter(S,argo,{hoje:'2027-01-05'}));assert.equal(r2.novos,0);assert.equal(JSON.stringify(v2),foto);
 assert.equal(v2.capturas.length,new Set(v2.capturas.map(c=>c.id)).size);});

test('original vazia ou ausente não quebra',()=>{const p=converter(null,null);assert.deepEqual(p.dias,{});assert.deepEqual(p.capturas,[]);const r=mesclar({},p);assert.equal(r.novos,0);});
