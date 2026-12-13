/* ======================= Agenda única: os blocos da Programação são itens da agenda =======================
   Uma fonte só para o dia: os blocos da Grade (21, editáveis e arrastáveis) e os compromissos do
   calendário (.ics, 20, só leitura) numa lista em ordem de início, cada item com a sua origem.
   Quem desenha o dia (Clepsidra 49, linha do mar 53, Instrumento de Bordo 60) lê daqui e mostra
   uma faixa só, AGENDA: bloco em dourado, compromisso em azul.
   Item: {i,f (minutos do dia, 0–1440), t, loc, dia (dia todo), origem:'bloco'|'compromisso', tip}.
   Fica espaço para outras origens (ex.: 'feito', sessões do cronômetro) sem mudar quem lê. */
function agendaDoDia(d){var hj=d||hoje(),L=[];
 try{tbkDoDia(hj).forEach(function(x){var i=Math.max(0,x.i),f=Math.min(1440,x.f);if(f<=i)return;
  L.push({i:i,f:f,t:x.t||'Bloco',loc:'',dia:false,origem:'bloco',tip:clHM(i)+'–'+clHM(f)+' · '+(x.t||'Bloco')+' · bloco'});});}catch(e){}
 try{var d0=new Date(hj+'T00:00:00');agDoDia(hj).forEach(function(x){
  var i=x.dia?0:Math.max(0,Math.round((x.ini-d0)/6e4)),f=x.dia?1440:Math.min(1440,Math.round((x.fim-d0)/6e4));if(f<=i)f=Math.min(1440,i+30);
  L.push({i:i,f:f,t:x.t||'Compromisso',loc:x.loc||'',dia:!!x.dia,origem:'compromisso',tip:(x.dia?'dia todo':agHora(x))+' · '+(x.t||'Compromisso')+(x.loc?' · '+x.loc:'')+' · compromisso'});});}catch(e){}
 L.sort(function(a,b){return a.i-b.i||a.f-b.f;});return L;}
