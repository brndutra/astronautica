/* ===== Folheto com abas: Ficha (com versão escolhível) e os três reinos =====
   O folheto da Ficha do Personagem (#fo) ganha abas de papel no topo:
     Ficha   · frente e verso; a versão (Campista, Einherji, Iniciado) é escolhível, não depende do tema.
     Espelho · céu natal, números e vocação            (antes: reino Urðarbrunnr do Diário)
     Névoa   · desembaraçar o que sente e o ikigai     (antes: reino Niflheim do Diário)
     Visão   · visão, áreas da vida, metas e decisão   (antes: reino Asgard do Diário)
   Os três reinos saem do Diário do Semideus. Os dados continuam os mesmos do AxisHub
   (state.espelho, state.planners.therapy/ikigai/decision e state.asgard), lidos por AX.st()
   e gravados por AX.save(); nada se perde na troca. Cada aba é um folheto de três dobras. */

/* nomes por versão: o nome canônico é a chave; cada versão mostra o seu */
var FI_VERSOES=[
 {k:'acampamento',tab:'Campista',fc:function(){return FC_GR;},kk:'folheto do acampamento · chalé 7',t:'Ficha do Campista',reg:'Registro do campista'},
 {k:'valhala',tab:'Einherji',fc:function(){return FC_TV;},kk:'folheto do hotel · andar 19',t:'Registro do Einherji',reg:'Registro do einherji'},
 {k:'egito',tab:'Iniciado',fc:function(){return FC_EG;},kk:'folheto da casa · nomo 21',t:'Papiro do Iniciado',reg:'Registro do iniciado'}];
var FI_ABAS=[
 {k:'ficha',t:'Ficha',n:{acampamento:'Ficha do Campista',valhala:'Registro do Einherji',egito:'Papiro do Iniciado'}},
 {k:'espelho',t:'Espelho',n:{acampamento:'Fonte Castália',valhala:'Poço de Urðr',egito:'Espelho de Hathor'},d:'mapa natal: posições, casas, eixos e aspectos'},
 {k:'numerologia',t:'Numerologia',n:{acampamento:'Números de Hermes',valhala:'Runas do Destino',egito:'Números de Thoth'},d:'mapa numerológico Personare: números iniciais, lições e desafios'},
 {k:'vocaçao',t:'Vocação',n:{acampamento:'Caminho de Apolo',valhala:'Caminho de Odin',egito:'Ofício de Thoth'},d:'mapa profissional Personare: carreira, aptidões e finanças'},
 {k:'nevoa',t:'Névoa',n:{acampamento:'A Névoa',valhala:'Niflheim',egito:'Duat'},d:'desembaraçar o que sente e achar o seu ikigai'},
 {k:'visao',t:'Visão',n:{acampamento:'Olimpo',valhala:'Asgard',egito:'Campo de Juncos'},d:'para onde vai: visão, áreas, metas e decisões'}];
var FI_TEMA=TV_ON?'valhala':EG_ON?'egito':'acampamento';
var FI_VER=FI_TEMA,FI_ABA='ficha';
try{var _v=localStorage.getItem('astro_fi_versao');if(_v&&FI_VERSOES.some(function(x){return x.k===_v;}))FI_VER=_v;var _a=localStorage.getItem('astro_fi_aba');if(_a&&FI_ABAS.some(function(x){return x.k===_a;}))FI_ABA=_a;}catch(e){}
FI_AE_SEL=FI_VER;
var FI_VER_FC=FI_TEMA; /* versão que está montada agora nas dobras da frente */

/* o Panteão ganha os três reinos, pelo nome canônico */
(function(){if(typeof PANTEAO==='undefined'||!PANTEAO[0])return;var g=PANTEAO[0][1];
 FI_ABAS.slice(1).forEach(function(a){if(g.some(function(r){return r[0]===a.t;}))return;
  g.push([a.t,a.n.acampamento,a.n.valhala,a.n.egito,'aba do folheto da ficha · '+a.d]);});})();

/* ---------- dados do AxisHub ---------- */
function fiSt(){try{return (typeof AX!=='undefined'&&AX.st)?AX.st():null;}catch(e){return null;}}
var FI_SALVA_T=0;
function fiSalva(){clearTimeout(FI_SALVA_T);FI_SALVA_T=setTimeout(function(){try{AX.save();}catch(e){}var m=document.getElementById('fo-salvo');if(m){m.textContent='guardado';setTimeout(function(){if(m.textContent==='guardado')m.textContent='';},1600);}},500);}
function fiPl(id){var st=fiSt();if(!st)return null;st.planners=st.planners||{};return (st.planners[id]=st.planners[id]||{});}

/* pedaços de folheto */
function fiE(t){return esc(t==null?'':t);}
function fiCampo(rot,attr,v,ph){return '<label class="fr-c"><span>'+rot+'</span><input type="text" '+attr+' value="'+fiE(v)+'" placeholder="'+fiE(ph||'…')+'"></label>';}
function fiTexto(rot,attr,v,ph,lin){return '<label class="fr-t"><span>'+rot+'</span><textarea '+attr+' rows="'+(lin||3)+'" placeholder="'+fiE(ph||'…')+'">'+fiE(v)+'</textarea></label>';}
function fiSec(t,html){return '<section class="fr-sec"><h4>'+t+'</h4>'+html+'</section>';}
function fiDobra(t,html){return '<div class="fo-p"><div class="lv-folha fr-folha"><header class="lv-cab"><span class="lv-t">'+t+'</span></header><div class="lv-corpo">'+html+'</div></div></div>';}
/* escolhas: guardam a lista do que foi marcado; o que já estava guardado e saiu das opções continua aparecendo */
function fiChips(rot,pl,key,ops){var D=fiPl(pl)||{},sel=Array.isArray(D[key])?D[key]:[],extra=sel.filter(function(x){return ops.indexOf(x)<0;});
 return '<div class="fr-ch"><span>'+rot+'</span><div>'+ops.concat(extra).map(function(o){return '<button type="button" data-frchip="'+pl+'|'+key+'|'+fiE(o)+'" aria-pressed="'+(sel.indexOf(o)>=0)+'">'+fiE(o)+'</button>';}).join('')+'</div></div>';}
/* listas numeradas (colunas antigas): mostra as linhas preenchidas e uma vazia, no mínimo n */
function fiLista(rot,pl,key,n,max){var D=fiPl(pl)||{},arr=Array.isArray(D[key])?D[key]:[],ult=-1;arr.forEach(function(v,i){if(v)ult=i;});var q=Math.min(max||8,Math.max(n,ult+2)),h='';
 for(var i=0;i<q;i++)h+='<input type="text" data-frcol="'+pl+'|'+key+'|'+i+'" value="'+fiE(arr[i]||'')+'" placeholder="'+(i+1)+'.">';
 return '<div class="fr-l"><span>'+rot+'</span>'+h+'</div>';}
function fiPlTx(rot,pl,key,ph,lin){var D=fiPl(pl)||{};return fiTexto(rot,'data-frpl="'+pl+'|'+key+'"',D[key],ph,lin);}
function fiPlCampo(rot,pl,key,ph){var D=fiPl(pl)||{};return fiCampo(rot,'data-frpl="'+pl+'|'+key+'"',D[key],ph);}

/* ---------- Espelho: exclusivamente o mapa natal ---------- */
function fiFontePar(t){return '<p class="fr-copy">'+fiE(t)+'</p>';}
var FI_MAPA_NATAL_DATA='data:image/webp;base64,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';
function fiFonteNota(t){return '<p class="fr-source-note">'+fiE(t)+'</p>';}
function fiFonteCard(t,sub,txt){return '<article class="fr-fonte-card"><span>'+fiE(sub||'')+'</span><h5>'+fiE(t)+'</h5>'+fiFontePar(txt)+'</article>';}
function fiEspelhoHTML(){var st=fiSt();if(!st)return null;var E=(st.espelho=st.espelho||{});
 var v=function(k,d){return E[k]!=null&&E[k]!==''?E[k]:d;};
 var c=function(rot,k,d){return fiCampo(rot,'data-fresp="'+k+'"',v(k,d));};
 var t=function(rot,k,d,lin){return fiTexto(rot,'data-fresp="'+k+'"',v(k,d),'…',lin);};
 var d1=fiSec('Identificação natal','<figure class="fr-mapa-natal"><img src="'+FI_MAPA_NATAL_DATA+'" alt="Mapa natal circular de Bruno"><figcaption>Mapa natal · carta circular original</figcaption></figure><div class="fr-linhas">'+
  c('Nascimento','birth','20/12/2000')+c('Horário','birthTime','14h10')+c('Local','birthPlace','Colíder · Brasil')+
  c('Sistema de referência','chartSource','Mapa natal circular enviado')+'</div>'+
  fiFonteNota('Dados biográficos conforme o Mapa Profissional Personare; o desenho circular do mapa natal permanece como referência visual desta aba.'))+
  fiSec('Eixos e luminares','<div class="fr-linhas">'+
  c('☉ Sol','sun','Sagitário · Casa 9')+c('↑ Ascendente','asc','Áries')+c('☾ Lua','moon','Escorpião · Casa 7')+
  c('☿ Mercúrio','merc','Sagitário · Casa 9')+c('♀ Vênus','venus','Aquário · Casa 10')+
  c('♂ Marte','mars','Libra · Casa 7')+c('MC Meio do Céu','mc','Capricórnio')+'</div>')+
  fiSec('Distribuição do mapa','<div class="fr-linhas">'+
  c('Casas com concentração','houses','2 · 7 · 9 · 11')+
  c('Signos com concentração','signClusters','Sagitário · Aquário')+
  c('Posição do regente da Casa 2','house2Ruler','Casa 11 · Aquário')+
  c('Ativam a Casa 2','house2Activators','Júpiter · Saturno')+
  c('Ativa a Casa 10','house10Activator','Netuno')+'</div>')+
  fiSec('Leitura do céu',t('Síntese astrológica','astralRead','O mapa reúne uma distribuição planetária ampla, com ênfase nas casas 2, 7, 9 e 11 e nos signos de Sagitário e Aquário. Os eixos de Áries e Capricórnio combinam iniciativa com construção gradual de responsabilidade. A leitura deve considerar os posicionamentos e aspectos do desenho natal em conjunto, sem reduzir o mapa a um único signo.',5))+
  fiSec('Aspectos e observações',t('Notas do mapa','chartNotes','Registrar aqui os aspectos, conjunções, trígonos, quadraturas e demais relações identificadas no mapa circular.',4));
 return fiDobra('Dados natais',d1)+fiDobra('Posicionamentos',d2)+fiDobra('Leitura do mapa',d3);
}

/* ---------- Numerologia: conteúdo do Mapa Numerológico Personare ---------- */
function fiNumerologiaHTML(){if(!fiSt())return null;
 var d1=fiSec('Números iniciais','<div class="fr-fonte-grid">'+
  fiFonteCard('Motivação · 2','Número-mestre de origem 11','A Motivação 2 descreve o desejo de paz, tranquilidade, harmonia, união e companheirismo. O relatório associa esse número à diplomacia, à cordialidade, à escuta e à capacidade de aproximar pessoas e conciliar pontos de vista. A origem no número-mestre 11 acrescenta uma aspiração de justiça e união nas parcerias, com criatividade e dinamismo.')+
  fiFonteCard('Impressão · 4','Como os outros percebem você','A Impressão 4 indica uma imagem de confiabilidade, dedicação, prudência, senso de justiça e compromisso com estabilidade familiar, material e profissional. O relatório também alerta para o risco de padrões excessivamente rígidos, perfeccionismo, autocobrança e controle; no polo oposto, a reação a essas exigências pode aparecer como desordem ou inércia.')+
  '</div>')+
  fiSec('Combinação 4 + 2',fiFontePar('O relatório descreve a necessidade de conciliar o lado diplomático e sensível da Motivação 2 com a imagem séria, discreta e detalhista da Impressão 4. O ponto de integração é exercer uma harmonia firme: acolher e conciliar sem abrir mão de limites, critérios e posicionamento.')+
  fiFonteNota('A Motivação representa o que impulsiona e satisfaz; a Impressão, a imagem percebida e as expectativas que os outros projetam.'));
 var d2=fiSec('Lições existenciais','<div class="fr-fonte-grid">'+
  fiFonteCard('Expressão · 6','Habilidades e aptidões','A Expressão 6 aponta para habilidades de cuidado, responsabilidade, harmonia, senso estético e serviço. O relatório associa esse número à capacidade de construir ambientes acolhedores, assumir compromissos e contribuir para o bem-estar coletivo.')+
  fiFonteCard('Potencial · 7','O que pode realizar','O Potencial 7 representa um percurso de aprofundamento interior, investigação, estudo e desenvolvimento de sabedoria. A lição central é confiar na própria capacidade de olhar para dentro e construir compreensão, evitando que a busca por respostas se converta em isolamento ou excesso de análise.')+
  fiFonteCard('Aprendizado · 2','O que precisa aprender','O Aprendizado 2 enfatiza sensibilidade, percepção, escuta, cooperação e capacidade de lidar com relações. O desafio é desenvolver essas qualidades sem depender da aprovação alheia, sem se apagar e sem evitar conversas necessárias.')+
  fiFonteCard('Compromisso · 4','O compromisso consigo','O Compromisso 4 propõe desenvolver estrutura interna e bases externas: organização, planejamento, constância e capacidade de transformar objetivos em realizações concretas. O relatório recomenda construir estabilidade sem converter prudência em rigidez.')+
  '</div>')+
  fiSec('Síntese das lições',fiFontePar('O conjunto combina cuidado e responsabilidade (6), profundidade e investigação (7), cooperação com limites (2) e estrutura prática (4). A aplicação equilibrada consiste em transformar sensibilidade e conhecimento em entregas consistentes.'));
 var d3=fiSec('Desafios','<div class="fr-fonte-grid">'+
  fiFonteCard('Autoafirmação · 1','Independência e iniciativa','Trabalhar a capacidade de assumir a própria individualidade, afirmar desejos, iniciar caminhos e sustentar decisões. O relatório apresenta esse campo como um talento que pode coexistir com medo de se expor e de assumir a própria força.')+
  fiFonteCard('Abertura emocional · 2','Vulnerabilidade e vínculo','Desenvolver abertura afetiva, confiança e expressão dos sentimentos. O aprendizado não é apenas perceber o outro, mas permitir que o outro também conheça suas necessidades e limites.')+
  fiFonteCard('Poder pessoal · 8','Autoridade e realização','Reconhecer e ocupar a própria capacidade de realização, liderança e gestão do poder material. O trabalho é exercer autoridade com consciência, sem receio de assumir responsabilidade nem necessidade de controlar tudo.')+
  fiFonteCard('Sabedoria doadora · 9','Generosidade com discernimento','Transformar conhecimento e experiência em contribuição para outras pessoas, preservando o próprio centro. A generosidade deve ser consciente: apoiar sem assumir a vida alheia ou converter serviço em autossacrifício.')+
  '</div>')+
  fiSec('Aplicação prática',fiFontePar('A ferramenta de apoio do relatório propõe três movimentos: refletir sobre o Número de Motivação; definir um objetivo que possa trazer mais satisfação; e listar cinco atitudes concretas que aproximem desse objetivo.')+
  fiFonteNota('Fonte: Personare · Mapa Numerológico · Bruno Dutra Maciel Silva · 20/12/2000. As interpretações foram organizadas em síntese, preservando os eixos e os números do documento.'));
 return fiDobra('Números iniciais',d1)+fiDobra('Lições existenciais',d2)+fiDobra('Desafios e prática',d3);
}

/* ---------- Vocação: conteúdo do Mapa Profissional Personare ---------- */
/* O relatório especifica o regente da Casa 2 na Casa 11 e em Aquário; não atribui aqui um planeta regente nominal. */
function fiVocacaoHTML(){var st=fiSt();if(!st)return null;var V=(st.vocacao=st.vocacao||{});var vc=function(rot,k,d){return fiCampo(rot,'data-frvoc="'+k+'"',V[k]||d);};
 var d1=fiSec('Dados do mapa profissional','<div class="fr-linhas">'+
  vc('Nascimento','birth','20/12/2000')+
  vc('Horário','time','14h10')+
  vc('Local','place','Colíder · Brasil')+
  vc('Sol / Ascendente','sunAsc','Sagitário / Áries')+
  vc('Meio do Céu','mc','Capricórnio')+
  vc('Posição do regente da Casa 2','r2','Casa 11 · Aquário')+
  vc('Casas concentradas','houses','2 · 7 · 9 · 11')+
  vc('Signos concentrados','signs','Sagitário · Aquário')+
  vc('Ativadores da Casa 2','act2','Júpiter · Saturno')+
  vc('Ativador da Casa 10','act10','Netuno')+'</div>')+
  fiSec('Vocação e carreira',fiFonteCard('Diversidade de talentos','Configuração locomotiva','O relatório identifica uma configuração astrológica chamada “locomotiva”: os planetas se distribuem pelo mapa em vez de se concentrarem em um único setor. A leitura associa isso a diversidade de talentos, liberdade para explorar áreas diferentes e potencial pioneiro. O contraponto é a indecisão diante de muitas possibilidades; com o tempo, a experiência pode organizar essa variedade em uma direção própria.')+
  fiFonteCard('Casa 7','Relações e orientação','A ênfase da Casa 7 é associada a inteligência social, capacidade de compreender o outro e aptidão para atividades relacionais, aconselhamento e mediação. O cuidado indicado é não resolver a vida alheia enquanto as próprias necessidades ficam sem atenção.')+
  fiFonteCard('Casa 9','Conhecimento e transmissão','A concentração na Casa 9 é relacionada a ensino, orientação, filosofia, pesquisa acadêmica, idiomas, viagens e aplicação social do conhecimento. O relatório também menciona a aptidão para julgar com discernimento e atuar como guia, professor, consultor ou pesquisador.')+
  fiFonteCard('Casa 11','Grupos e transformação','A Casa 11 é vinculada a causas coletivas, atividades em grupo, inovação e visão de futuro. O documento destaca potencial criativo e capacidade de antecipar tendências, inventar e participar de projetos que conectem pessoas em torno de objetivos comuns.'));
 var d2=fiSec('Signos e direção profissional',fiFonteCard('Sagitário','Um aventureiro filosófico','O acúmulo em Sagitário favorece, segundo o relatório, atividades ligadas a linguística, idiomas, culturas estrangeiras, ensino, filosofia, religião, exploração e pesquisa. A busca por verdade e conhecimento pode se expressar em liderança intelectual, orientação e transmissão de saber.')+
  fiFonteCard('Aquário','O gosto pelo que é inovador','Aquário é associado a tecnologia, informática, pesquisa científica, comunicação, mídia, telecomunicações, relações humanas e atividades voltadas ao futuro. O relatório ressalta originalidade e renovação de métodos, com atenção ao risco de rejeitar tarefas práticas ou rotineiras indispensáveis à execução.')+
  fiFonteCard('Meio do Céu em Capricórnio','O chamado à responsabilidade','A carreira é associada à responsabilidade, respeitabilidade, consistência e aplicação prática do conhecimento. O relatório aponta que a maturidade tende a favorecer o reconhecimento e alerta para não assumir também as responsabilidades que cabem aos outros.')+
  fiFonteCard('Netuno na Casa 10','Serviço e causas maiores','A posição é interpretada como inclinação a servir, trabalhar por causas humanas, ecológicas ou espirituais e usar intuição e sensibilidade psicológica ou artística na profissão. O cuidado é não se tornar bode expiatório nem assumir conflitos e erros alheios: dedicação não deve significar autodestruição.'));
 var d3=fiSec('Finanças e realização material',fiFonteCard('Regente da Casa 2 na Casa 11','Investimentos em grupo','O relatório sugere que a prosperidade tende a ser favorecida por associações, redes, amizades e trabalho em equipe, em torno de objetivos comuns.')+
  fiFonteCard('Regente da Casa 9 na Casa 2','Moeda estrangeira','Estudos superiores, atividades internacionais, idiomas e experiências no exterior são apontados como possíveis fontes de ganhos materiais.')+
  fiFonteCard('Regente da Casa 10 na Casa 2','Sucesso profissional','O trabalho e o esforço profissional aparecem como caminho direto para a geração de renda, com resultados construídos de modo gradual e consistente.')+
  fiFonteCard('Regente da Casa 11 na Casa 2','Bons parceiros','Amigos, redes e atividades coletivas podem abrir oportunidades de recursos e ganhos.')+
  fiFonteCard('Regente da Casa 2 em Aquário','Criar, inovar e lucrar','A originalidade, a invenção e a criação de soluções novas são indicadas como caminhos para a realização material.')+
  fiFonteCard('Júpiter na Casa 2','Expansão com prudência','O relatório associa Júpiter a oportunidades de ganho e expansão financeira, mas alerta para o risco de gastar com a mesma rapidez com que o dinheiro chega.')+
  fiFonteCard('Saturno na Casa 2','Desenvolver senso de valor','Saturno pede construção gradual de autoestima profissional e maturidade material. A orientação é planejar, perseverar e agir com paciência, evitando tanto o medo do dinheiro quanto a avareza e a autossabotagem.')+
  fiSec('Aptidões especiais',fiFonteCard('Aptidão publicitária','Comunicação e persuasão','O documento destaca uma aptidão publicitária: imaginação, rapidez, dinamismo e comunicação eficiente, com capacidade de envolver, fascinar e convencer pessoas por meio de ideias e narrativas.')+
  fiFonteNota('Fonte: Personare · Mapa Profissional · texto elaborado por Alexey Dodsworth · dados natais de 20/12/2000, 14h10, Colíder · Brasil.')));
 return fiDobra('Vocação e carreira',d1)+fiDobra('Signos e direção',d2)+fiDobra('Finanças e aptidões',d3);
}

/* ---------- Névoa: o que sente, de onde vem e o ikigai ---------- */
function fiNevoaHTML(){if(!fiSt())return null;
 var d1=fiSec('O que está acontecendo',fiPlTx('O drama do momento','therapy','drama','o que aconteceu, sem enfeite',4)+fiPlTx('Como eu me sinto sobre isso','therapy','feelingAbout','…',3))+
  fiSec('O que eu sinto',fiChips('O que aparece por fora','therapy','feel1',['Raiva','Medo','Alegria','Tristeza','Cinismo','Impotência','Perseguição','Dormência'])+
   fiChips('O que tem por baixo','therapy','feel2',['Alívio','Desânimo','Estresse','Solidão','Empolgação','Inveja','Vergonha','Cansaço']));
 var d2=fiSec('De onde vem',fiChips('Isso provavelmente vem de','therapy','source',['Mãe','Pai','Parceria','Trabalho','Outras pessoas','Eu','Criança interior','Corpo e sono','Limites','Má sorte'])+
   fiLista('Influências de agora','therapy','present',3,6)+fiLista('Questões antigas','therapy','past',3,6))+
  fiSec('O que fazer com isso',fiPlTx('O que isso significa','therapy','meaning','…',3)+
   fiChips('Saída','therapy','breakthrough',['Conversar com alguém','Levar para a terapia','Cuidar do corpo primeiro','Escrever e soltar','Já entendi, sigo em frente']));
 var d3=fiSec('Os quatro círculos',fiPlTx('O que eu amo','ikigai','love','',2)+fiPlTx('No que sou bom','ikigai','goodAt','',2)+fiPlTx('O que o mundo precisa','ikigai','worldNeeds','',2)+fiPlTx('Pelo que posso ser pago','ikigai','paidFor','',2))+
  fiSec('Onde eles se cruzam','<div class="fr-linhas">'+fiPlCampo('Paixão','ikigai','passion','amo + sou bom')+fiPlCampo('Missão','ikigai','mission','amo + o mundo precisa')+fiPlCampo('Profissão','ikigai','profession','sou bom + sou pago')+fiPlCampo('Vocação','ikigai','vocation','o mundo precisa + sou pago')+'</div>')+
  fiSec('Caminhos possíveis',fiLista('Caminho 1','ikigai','alt1',2,4)+fiLista('Caminho 2','ikigai','alt2',2,4)+fiLista('Caminho 3','ikigai','alt3',2,4));
 return fiDobra('Desembaraçar',d1)+fiDobra('A raiz',d2)+fiDobra('Ikigai',d3);}

/* ---------- Visão: visão, áreas, metas e decisão ---------- */
function fiVisaoHTML(){var st=fiSt();if(!st||!st.asgard)return null;var A=st.asgard,areas=A.areas||[],goals=A.goals||[];
 var med=function(id){var gs=goals.filter(function(g){return g.area===id;});if(!gs.length)return null;return Math.round(gs.reduce(function(s,g){return s+(+g.progress||0);},0)/gs.length);};
 var d1=fiSec('Minha visão',fiTexto('','data-frvisao',A.vision,'Quem eu quero ser, a vida que estou construindo, os princípios que me guiam…',6))+
  fiSec('Áreas da vida','<ul class="fr-areas">'+areas.map(function(a){var m=med(a.id),n=goals.filter(function(g){return g.area===a.id;}).length;
   return '<li style="--cc:'+fiE(a.color||'#8a5a1e')+'"><i>'+fiE(a.ic||'•')+'</i><input type="text" data-frarea="'+fiE(a.id)+'" value="'+fiE(a.name)+'" aria-label="Nome da área"><small>'+(n?n+(n===1?' meta':' metas')+' · '+m+'%':'sem meta')+'</small><b style="width:'+(m||0)+'%"></b></li>';}).join('')+'</ul>');
 var op=function(sel){return areas.map(function(a){return '<option value="'+fiE(a.id)+'"'+(a.id===sel?' selected':'')+'>'+fiE((a.ic?a.ic+' ':'')+a.name)+'</option>';}).join('');};
 var d2=fiSec('Onde quero chegar',goals.map(function(g){var ar=areas.filter(function(a){return a.id===g.area;})[0];
   return '<div class="fr-meta" style="--cc:'+fiE(ar&&ar.color||'#8a5a1e')+'" data-frmeta="'+fiE(g.id)+'">'+
    '<div class="fr-meta-top"><select data-frg="area" aria-label="Área">'+op(g.area)+'</select><button type="button" data-frgdel title="Excluir esta meta" aria-label="Excluir esta meta">×</button></div>'+
    '<input type="text" class="fr-meta-t" data-frg="title" value="'+fiE(g.title)+'" placeholder="meta">'+
    '<div class="fr-linhas">'+fiCampo('Alvo','data-frg="target"',g.target)+fiCampo('Horizonte','data-frg="horizon"',g.horizon,'ano')+'</div>'+
    '<div class="fr-prog"><input type="range" min="0" max="100" step="5" data-frg="progress" value="'+(+g.progress||0)+'" aria-label="Progresso"><b>'+(+g.progress||0)+'%</b></div>'+
    fiTexto('Por quê','data-frg="why"',g.why,'…',2)+'</div>';}).join('')+'<button type="button" class="fr-add" data-frgadd>+ nova meta</button>');
 var d3=fiSec('O dilema','<div class="fr-linhas">'+(function(){var D=fiPl('decision')||{};var c=function(rot,k){var a=Array.isArray(D[k])?D[k]:[];return fiCampo(rot,'data-frcol="decision|'+k+'|0"',a[0]);};return c('Dilema','dilemma')+c('Data','date')+c('Decidir até','neededBy');})()+'</div>'+
   fiChips('Peso','decision','importance',['Pequeno','Não é grave','Vale a pena','Pesado','Muda a vida'])+fiChips('Onde estou','decision','indecision',['Em dúvida','Dividido','Neutro','Inclinado','Decidido']))+
  fiSec('Cenários',fiPlTx('Melhor cenário','decision','best','',2)+fiPlTx('Pior cenário','decision','worst','',2))+
  fiSec('Pesar',fiLista('O que o corpo diz','decision','gut',2,7)+fiLista('Prós','decision','pros',3,7)+fiLista('Contras','decision','cons',3,7))+
  fiSec('Decidir',fiPlTx('Conclusão intuitiva','decision','intuitive','',2)+fiPlTx('Conclusão racional','decision','rational','',2)+fiPlTx('Decisão','decision','decision','',2)+fiPlTx('Próximos passos','decision','next','',2));
 return fiDobra('Visão e áreas',d1)+fiDobra('Metas',d2)+fiDobra('Decisão',d3);}

/* ---------- montagem das abas e do seletor de versão ---------- */
/* texto por innerHTML: o tradutor de termos do tema reescreve o que passa por textContent */
function fiTx(el,t){if(el&&el._fiTx!==t){el._fiTx=t;el.innerHTML=esc(t);}}
function fiVerNome(k){return (FI_VERSOES.filter(function(x){return x.k===k;})[0]||FI_VERSOES[0]);}
function fiAbasMonta(fo){var cab=fo.querySelector('.fo-cab');if(!cab)return;
 /* seletor de versão ao lado do título */
 var vs=cab.querySelector('.fo-ver');
 if(!vs){vs=document.createElement('div');vs.className='fo-ver';vs.setAttribute('role','radiogroup');vs.setAttribute('aria-label','Versão da ficha');
  vs.innerHTML='<span>versão</span>'+FI_VERSOES.map(function(x){return '<button type="button" role="radio" data-fover="'+x.k+'">'+x.tab+'</button>';}).join('');
  var tt=cab.firstElementChild;if(tt)tt.appendChild(vs);
  vs.addEventListener('click',function(e){var b=e.target.closest('[data-fover]');if(b)fiVersao(b.getAttribute('data-fover'));});}
 /* abas de papel entre o cabeçalho e as dobras */
 var ab=fo.querySelector('.fo-abas');
 if(!ab){ab=document.createElement('nav');ab.className='fo-abas';ab.setAttribute('role','tablist');ab.setAttribute('aria-label','Abas do folheto');
  ab.innerHTML=FI_ABAS.map(function(a){return '<button type="button" role="tab" data-foaba="'+a.k+'"><b>'+a.t+'</b><small></small></button>';}).join('')+'<span class="fo-salvo" id="fo-salvo" aria-live="polite"></span>';
  cab.parentNode.insertBefore(ab,cab.nextSibling);
  ab.addEventListener('click',function(e){var b=e.target.closest('[data-foaba]');if(b)fiAba(b.getAttribute('data-foaba'));});}
 var rp=fo.querySelector('.fo-reino');
 if(!rp){rp=document.createElement('div');rp.className='fo-dobras fo-reino';rp.hidden=true;fo.appendChild(rp);fiReinoEventos(rp);}}

function fiAbasPinta(){var fo=document.getElementById('fo');if(!fo)return;var V=fiVerNome(FI_VER);
 Array.prototype.forEach.call(fo.querySelectorAll('[data-fover]'),function(b){var on=b.getAttribute('data-fover')===FI_VER;if(b.getAttribute('aria-checked')!==String(on))b.setAttribute('aria-checked',String(on));
  b.title=(b.getAttribute('data-fover')===FI_TEMA?'a versão do seu tema · ':'')+fiVerNome(b.getAttribute('data-fover')).t;});
 Array.prototype.forEach.call(fo.querySelectorAll('[data-foaba]'),function(b){var k=b.getAttribute('data-foaba'),a=FI_ABAS.filter(function(x){return x.k===k;})[0],on=k===FI_ABA;
  if(b.getAttribute('aria-selected')!==String(on))b.setAttribute('aria-selected',String(on));fiTx(b.querySelector('small'),a.n[FI_VER]);if(a.d)b.title=a.d;});
 var seletor=fo.querySelector('.fo-ver');if(seletor)seletor.hidden=FI_ABA!=='ficha';
 var k=fo.querySelector('.fo-k'),t=fo.querySelector('.fo-cab b');fiTx(k,V.kk);fiTx(t,V.t);fiTx(fo.querySelector('.lv-folha[data-folha="registro"] .lv-t'),V.reg);
 fo.setAttribute('data-ver',FI_VER);fo.setAttribute('data-aba',FI_ABA);
 /* na aba Ficha valem frente e verso; nas outras, as dobras do reino */
 var fr=fo.querySelector('.fo-frente'),ve=fo.querySelector('.fo-verso'),rp=fo.querySelector('.fo-reino'),fi=FI_ABA==='ficha';
 if(!fi){if(fr&&!fr.hidden)fr.hidden=true;if(ve&&!ve.hidden)ve.hidden=true;}
 if(rp&&rp.hidden!==fi)rp.hidden=fi;
 var vb=fo.querySelector('[data-fovira]');if(vb&&vb.hidden!==!fi)vb.hidden=!fi;}

function fiAba(k){FI_ABA=k;try{localStorage.setItem('astro_fi_aba',k);}catch(e){}
 if(k==='ficha'){fiAbasPinta();try{fiFace();}catch(e){}return;}
 fiReinoPinta(true);fiAbasPinta();}
function fiReinoPinta(topo){var rp=document.querySelector('#fo .fo-reino');if(!rp||FI_ABA==='ficha')return;
 var h=FI_ABA==='espelho'?fiEspelhoHTML():FI_ABA==='numerologia'?fiNumerologiaHTML():FI_ABA==='vocaçao'?fiVocacaoHTML():FI_ABA==='nevoa'?fiNevoaHTML():fiVisaoHTML();
 if(h==null)h=fiDobra('Carregando','<p class="fr-vz">Os dados ainda estão chegando. Abra a aba de novo em alguns segundos.</p>')+'<div class="fo-p"></div><div class="fo-p"></div>';
 rp.setAttribute('data-reino',FI_ABA);rp.innerHTML=h;if(topo)Array.prototype.forEach.call(rp.querySelectorAll('.fo-p'),function(p){p.scrollTop=0;});}

/* edição dentro das abas dos reinos: grava no estado do AxisHub sem redesenhar (não perde o foco) */
function fiReinoEventos(rp){
 rp.addEventListener('input',function(e){var el=e.target,st=fiSt();if(!st)return;var a;
  if((a=el.getAttribute('data-fresp'))!=null){(st.espelho=st.espelho||{})[a]=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frvoc'))!=null){(st.vocacao=st.vocacao||{})[a]=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frpl'))!=null){var p=a.split('|');fiPl(p[0])[p[1]]=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frcol'))!=null){var q=a.split('|'),D=fiPl(q[0]);if(!Array.isArray(D[q[1]]))D[q[1]]=[];D[q[1]][+q[2]]=el.value;fiSalva();return;}
  if(el.hasAttribute('data-frvisao')){st.asgard.vision=el.value;fiSalva();return;}
  if((a=el.getAttribute('data-frarea'))!=null){var ar=st.asgard.areas.filter(function(x){return x.id===a;})[0];if(ar){ar.name=el.value;fiSalva();}return;}
  if((a=el.getAttribute('data-frg'))!=null){var c=el.closest('[data-frmeta]'),g=c&&st.asgard.goals.filter(function(x){return x.id===c.getAttribute('data-frmeta');})[0];if(!g)return;
   if(a==='progress'){g.progress=+el.value;var b=el.parentNode.querySelector('b');if(b)b.textContent=el.value+'%';}else g[a]=el.value;fiSalva();}});
 rp.addEventListener('change',function(e){var el=e.target;if(el.getAttribute('data-frg')==='area'||el.getAttribute('data-frg')==='progress'){fiReinoPintaMantendo();}});
 rp.addEventListener('click',function(e){var st=fiSt();if(!st)return;var b;
  if((b=e.target.closest('[data-frchip]'))){var p=b.getAttribute('data-frchip').split('|'),D=fiPl(p[0]),k=p[1],o=p.slice(2).join('|');var arr=Array.isArray(D[k])?D[k]:(D[k]=[]);var i=arr.indexOf(o);
   if(i>=0)arr.splice(i,1);else arr.push(o);b.setAttribute('aria-pressed',String(i<0));fiSalva();return;}
  if(e.target.closest('[data-frgadd]')){var A=st.asgard;A.goals.push({id:(AX.uid?AX.uid():String(Date.now())),area:A.areas[0]&&A.areas[0].id,title:'',why:'',target:'',horizon:'',progress:0});fiSalva();fiReinoPintaMantendo(true);return;}
  if((b=e.target.closest('[data-frgdel]'))){var c=b.closest('[data-frmeta]'),id=c&&c.getAttribute('data-frmeta'),g=st.asgard.goals.filter(function(x){return x.id===id;})[0];
   if(!g)return;if((g.title||g.why||g.target)&&!window.confirm('Excluir a meta "'+(g.title||'sem título')+'"?'))return;
   st.asgard.goals=st.asgard.goals.filter(function(x){return x.id!==id;});fiSalva();fiReinoPintaMantendo();}});}
/* redesenha a aba guardando a rolagem de cada dobra; com "foco", vai para a meta nova */
function fiReinoPintaMantendo(foco){var rp=document.querySelector('#fo .fo-reino');if(!rp)return;var sc=Array.prototype.map.call(rp.querySelectorAll('.fo-p'),function(p){return p.scrollTop;});
 fiReinoPinta(false);Array.prototype.forEach.call(rp.querySelectorAll('.fo-p'),function(p,i){p.scrollTop=sc[i]||0;});
 if(foco){var m=rp.querySelectorAll('[data-frmeta]'),u=m[m.length-1];if(u){var t=u.querySelector('.fr-meta-t');try{u.scrollIntoView({block:'nearest'});t.focus();}catch(e){}}}}

/* troca a versão do folheto: título, frente da ficha, alter ego e nomes das abas */
function fiVersao(k){if(!FI_VERSOES.some(function(x){return x.k===k;}))return;FI_VER=k;try{localStorage.setItem('astro_fi_versao',k);}catch(e){}
 FI_AE_SEL=k;try{var ae=document.querySelector('#fo .fi-ae');if(ae)fiAePinta(ae.parentNode);}catch(e){}
 fiFrente();fiAbasPinta();}
function fiFrente(){if(FI_VER_FC===FI_VER)return;var f=document.getElementById('fc-ficha');if(!f||typeof lvCorpo!=='function')return;
 var html=fiVerNome(FI_VER).fc();if(!html)return;FI_VER_FC=FI_VER;
 ['atrib','dons','destino'].forEach(function(id){var c=lvCorpo(id);if(c)while(c.firstChild)c.removeChild(c.firstChild);});
 f.innerHTML=html;delete f.dataset.lv;try{lvMonta();}catch(e){}try{acColar();}catch(e){}}

/* o folheto é montado/atualizado junto com o resto da ficha */
fiMonta=(function(m0){return function(){var r=m0.apply(this,arguments);var fo=document.getElementById('fo');if(!fo)return r;
 fiAbasMonta(fo);if(FI_VER!==FI_VER_FC)fiFrente();
 var rp=fo.querySelector('.fo-reino');if(rp&&FI_ABA!=='ficha'&&!rp.firstChild)fiReinoPinta(true);
 fiAbasPinta();return r;};})(fiMonta);
/* ver o verso só vale na aba Ficha */
fiFace=(function(f0){return function(f){if(FI_ABA!=='ficha'){if(f){FI_ABA='ficha';try{localStorage.setItem('astro_fi_aba','ficha');}catch(e){}}else{fiAbasPinta();return;}}var r=f0.apply(this,arguments);fiAbasPinta();return r;};})(fiFace);

/* os reinos saem do Diário do Semideus */
lvFolhas=(function(f0){return function(){return f0.apply(this,arguments).filter(function(f){return f.id!=='reinos';});};})(lvFolhas);
/* quem pedia a página dos reinos agora abre a aba Espelho do folheto */
lvIrNo=(function(f0){return function(id){if(id==='reinos'){LV_MODO='ficha';fiAba('espelho');try{lvEstado();}catch(e){}return true;}return f0.apply(this,arguments);};})(lvIrNo);
