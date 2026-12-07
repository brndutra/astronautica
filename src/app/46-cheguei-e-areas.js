/* ======================= "Cheguei no gabinete" e as cinco áreas da vida, cronometradas: os dados =======================
   Aqui ficam só os dados e as funções comuns. Quem desenha:
     Cheguei   marco na linha do mar (88): antes da chegada, um botão no agora; depois, a bandeira na hora da chegada.
     Áreas     no Instrumento de Bordo (60) e nos painéis da Clepsidra (55); Gabinete no painel 3 (76).
   Áreas: Gabinete, Tática, Oficina, Família, Corpo e descanso. Uma ligada por vez.
   Dados em S.area (vão para a nuvem pelo grava): {at:{a,i}|null, seg:[{a,i,f}], d:{'AAAA-MM-DD':{ch:'HH:MM',m:'missão'}}}.
   Segmentos de mais de 70 dias saem sozinhos. */
var AREAS_V=[['gab','Gabinete','#426b94'],['tat','Tática','#a64f3c'],['ofi','Oficina','#806d91'],['fam','Família','#4f7a35'],['cor','Corpo e descanso','#b5762a']];
function arD(){var A=S.area&&typeof S.area==='object'?S.area:(S.area={});if(!Array.isArray(A.seg))A.seg=[];if(!A.d||typeof A.d!=='object')A.d={};if(A.at&&!A.at.a)A.at=null;return A;}
function arArea(k){return AREAS_V.filter(function(x){return x[0]===k;})[0]||AREAS_V[0];}
function arHM(ms){var m=Math.max(0,Math.round(ms/60000)),h=Math.floor(m/60);return h?h+'h'+(m%60?String(m%60).padStart(2,'0'):''):m+'min';}
function arRel(ms){var s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h+':'+String(m).padStart(2,'0');}
function arAgoraHM(){var n=new Date();return String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');}
function arPara(){var A=arD();if(!A.at)return;var f=Date.now();if(f-A.at.i>=30000)A.seg.push({a:A.at.a,i:A.at.i,f:f});A.at=null;
 var lim=f-70*864e5;A.seg=A.seg.filter(function(s){return s.f>lim;});}
function arLiga(k){var A=arD();if(A.at&&A.at.a===k){arPara();}else{arPara();A.at={a:k,i:Date.now()};}try{grava();}catch(e){}}
/* início da semana (segunda, 00:00) */
function arSemIni(){var n=new Date();n.setHours(0,0,0,0);var w=(n.getDay()+6)%7;n.setDate(n.getDate()-w);return n.getTime();}
/* minutos por área num intervalo [a,b) — com a área ligada contando até agora */
function arSoma(a,b){var A=arD(),T={},L=A.seg.slice();if(A.at)L.push({a:A.at.a,i:A.at.i,f:Date.now()});
 L.forEach(function(s){var i=Math.max(s.i,a),f=Math.min(s.f,b);if(f>i)T[s.a]=(T[s.a]||0)+(f-i);});return T;}
/* o dia de hoje no registro de chegada */
function arHoje(){var A=arD(),hj=hoje();return A.d[hj]||(A.d[hj]={});}
/* Cheguei: marca a hora (uma vez por dia), liga o Gabinete e anota no diário. Devolve a hora marcada. */
function arChegou(){var A=arD(),D=arHoje();
 if(!D.ch){D.ch=arAgoraHM();try{cxDiario('Cheguei no gabinete às '+D.ch+'.');}catch(e){}}
 if(!A.at||A.at.a!=='gab'){arPara();A.at={a:'gab',i:Date.now()};try{if(typeof clTemaAtual==='function')A.at.tema=clTemaAtual();}catch(e){}}
 try{grava();}catch(e){}return D.ch;}
/* missão do dia: uma frase; a primeira vez (ou a troca) vai para o diário */
function arMissaoGrava(v){var D=arHoje(),era=D.m;v=String(v||'').trim();D.m=v;try{grava();}catch(e){}
 if(v&&v!==era){try{cxDiario('Missão do dia: '+v);}catch(e){}}}
