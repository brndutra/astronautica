# Astronáutica

Planner pessoal gamificado, inspirado na Argonáutica: convés do dia (rota, foco, prioridades, faixas de horário), expedição (projetos), biblioteca (concurso, idiomas, runas), porão (ficha antiga) e tesouro (finanças).

## Estrutura

- `index.html`: o app inteiro, num arquivo só. Funciona aberto direto no navegador.
- `supabase/migrations/`: a tabela `vertice_estado`, com RLS (cada usuário só vê a própria linha).

## Dados

- Sem login, o registro fica no navegador (localStorage, chave `arquivo-sigma-vertice-v2`).
- Com login, cada gravação também vai para o Supabase. Ao abrir em outro aparelho, o app compara as versões: baixa o que mudou na nuvem, envia o que mudou no aparelho e, se os dois mudaram, fica o mais recente e o outro vira cópia local (`arquivo-sigma-vertice-v2-conflito`).
- A URL do projeto e a chave publicável do Supabase ficam no `index.html` (variável `NUVEM`). A chave publicável é pública por natureza; quem protege os dados é a RLS.

## Publicação

Os projetos `astronautica` e `astronautica-i67c` da Vercel estão ligados a este repositório e publicam a branch `unificado`. O comando de build é `python3 build.py`: ele reúne `src/css/*.css` em `app.css`, `src/app/*.js` em `app.js` e atualiza os identificadores de cache no `index.html`. Para conferir localmente, use `python3 build.py --check`; para regenerar, `python3 build.py`.

## Tesouro (finanças)

- A aba **05 / Tesouro** traz o antigo AxisHub (agora **Cofre da Argo**) rodando dentro da própria página, sem iframe: Tesouro (finanças), Diário de Bordo (semana), Carga (guarda-roupa, itinerário e consumo), Enfermaria (saúde) e Rotas (projetos).
- A marcação, o CSS (escopado em `.ax-html`) e os scripts do cofre ficam no `index.html`, entre os marcadores `AXISHUB`, em blocos inertes (`#ax-tpl` e `#ax-js`). O app monta tudo quando a aba Tesouro abre; os scripts rodam num escopo próprio e usam as fontes e a paleta do app.
- `financas.html` ficou como cópia de referência do AxisHub original e não é mais carregado pelo app.
- A versão publicada começa vazia. Os dados entram pelo botão **Importar** (backup JSON) e sobem para o Supabase nas colunas `financas` e `fin_ts`, com relógio próprio.
- Nunca coloque backups de finanças neste repositório.

## Extensão do Chrome (`extensao/`)

- Baixar pronta: ícone no verso do cartão-postal do banner (`downloads/astronautica-extensao-<versão>.zip`, com o `manifest.json` na raiz).
- Templo no visual do app: frontão com placa (faces Hoje · Arena · Registro), pilares, frisos e base; faixa do Toque com a linha do dia, cartão-postal que vira, guardião com fala do dia, Em andamento, últimas capturas e Mensagens de bordo.
- Foco: ciclo com pausa curta e longa automáticas (durações nas preferências), primeiro passo de 2 min, passos da tarefa com tempo, sorteio de por onde começar, som ambiente (ruído marrom, chuva, tique-taque) e toque suave em intervalos; avisos com botões (Começar, Adiar 10 min, Pular a pausa) que insistem até a resposta; aviso 5 min antes de cada faixa e tempo restante da faixa no Toque.
- Três refúgios, escolhidos na engrenagem: Acampamento Meio-Sangue, Hotel Valhala e Casa do Brooklyn (textos, cores, moeda, guardião e avisos).
- Modos: popup, painel lateral do Chrome (largura ajustável na borda) ou janela solta (move e redimensiona; volta no mesmo lugar). A− e A+ mudam o tamanho. Na engrenagem dá para escolher o que o clique no ícone abre.

- Instalar: `chrome://extensions` → ativar **Modo do desenvolvedor** → **Carregar sem compactação** → escolher a pasta `extensao`.
- Atualizar sem baixar zip na mão (Windows): rode `downloads/atualizar-extensao.bat` (também em `oargonauta.pro/downloads/atualizar-extensao.bat`). Na primeira vez ele pergunta a pasta da extensão e lembra dela (em `%APPDATA%\Astronautica`); depois baixa a pasta `extensao/` do ramo `unificado`, copia por cima sem apagar nada que seja só seu, e pede para recarregar em `chrome://extensions`. Para escolher outra pasta: `atualizar-extensao.bat /trocar`.
- Atalho: **Alt+Shift+A** abre o registro rápido.
- Visual do Acampamento Meio-Sangue, em três abas:
  - **Arena**: faixa de agora na grade, timer de foco de 25 ou 50 min com pausa e retomada, pausa de 5 min, e o ciclo de estudos do app ("treinar a da vez" abre 50 min na disciplina da vez e, ao terminar, fecha o bloco; "pular" passa a vez).
  - **Chalé**: humor do dia (o mesmo 1 a 5 da leitura do ciclo) com nota opcional, e contadores com meta (água e os que você criar).
  - **Registro**: captura (vai para o Cérebro), três prioridades, hábitos e gasto (vai para o Tesouro).
- Colar de contas e dracmas no topo: uma conta por bloco de foco do dia; uma dracma por bloco e por meta de contador batida. São só leitura do dia, nada é gravado à parte.
- Aviso no começo de cada faixa da grade (06, 09, 12, 15, 18 e 21h).
- Como conversa com o app: entra na mesma conta do Supabase, lê só grade, hábitos, prioridades e água, e deposita eventos na tabela `vertice_inbox`. O app aplica os eventos e os apaga. A extensão nunca regrava o registro inteiro.
- Os contadores criados na extensão ficam no registro em `cont` (`def` com a lista e `dia` com o valor de cada dia) e aparecem no painel do corpo, no Convés.
- A migração `0004_vertice_inbox_tipos.sql` libera os eventos `humor`, `contador` e `ciclo` na fila. Sem ela, esses eventos ficam guardados na extensão até a migração ser aplicada.
- Sem rede, os eventos ficam guardados e saem sozinhos a cada 5 minutos.
- Em `extensao/api.js`, `CFG.app` recebe o endereço do site publicado para mostrar o botão "abrir o app".

## Caderno de papel (`planner/`)

- `planner/imprimir.html`: as folhas do caderno de discos G (200 × 275 mm, 11 furos), sem datas, sem horários e sem bolinhas. Manual e despejo, mês com hábitos e finanças no verso, e semanas (segunda a quarta na frente; quinta a domingo, hábitos e revisão no verso). Imprime em A4 com marcas de corte ou direto no tamanho G. A frente tem os furos à esquerda e o verso, à direita. Os parâmetros `?fmt=a4|g&man=1&mes=1&sem=5` montam a impressão.
- `planner/papel.js`: a consulta **Caderno de papel** no Manual de campo, com a rotina e o botão que abre as folhas para imprimir.
- `planner/caneta.js`: modo caneta na **Folha livre** do Diário. Traço com pressão, quatro tintas (uma é marca-texto), borracha (também a ponta-borracha da caneta), desfazer (Ctrl+Z) e apagar tudo. Com caneta de tablet, só a ponta escreve e o dedo rola a folha. A tinta fica em `S.cofre.tinta`, cifrada com a senha do diário, e some da tela quando o livro tranca.
- `planner/drive-mapa.js`: página **Mapa do Drive** no Manual de campo. Mostra a árvore de pastas do Drive com busca, abrir e fechar tudo e atalho para cada pasta. O mapa vem do arquivo `mapa-do-drive.json` (gerado pelo Claude a partir do Drive; fica em `_Organizacao`), importado pelo botão da página, e fica em `S.drive.mapa`, nunca no repositório, porque o repositório é público. Pastas de código exportado aparecem recolhidas, só com a contagem.
- Os scripts usam `window.ASTRO.MF_T`, `MF_C`, `cxPinta`, `esc` e `cofre` (`aberto`, `cifra`, `decifra`), expostos no `index.html`. Páginas novas do Manual de campo entram por `window.ASTRO_MF[id]`, que devolve o HTML da página.
- Temas: `?tema=grego|nordico|egipcio` troca fontes, cores e ornamentos (meandro grego; runas e valknut nórdicos, com uma runa sob cada dia; friso de hieróglifos e dias em cartucho egípcios). Sem o parâmetro, segue o tema do app (`astro_tema`).
- **Ficha do Personagem** é o nome canônico do folheto da ficha (no código: `#fo`, `src/app/50-ficha-do-personagem.js`). Cada tema mostra o seu rótulo: Ficha do Campista, Registro do Einherji, Papiro do Iniciado (linha no Panteão). A frente tem registro, atributos, dons e destino; o verso (botão **ver o verso**) é agrupado por assunto: o alter ego, com abas para ler a versão de cada tema (Hékatos, Sanngetall, Neb-Medu); a profecia do dia e a do ciclo; e as designações com a escolha de títulos.
- O folheto da ficha tem abas: **Ficha** (frente e verso, com seletor de versão Campista · Einherji · Iniciado, independente do tema), **Espelho** (céu natal, números e vocação), **Névoa** (o que sente, de onde vem, ikigai) e **Visão** (visão, áreas, metas e decisão). As três últimas substituem os Reinos do Diário do Semideus; os dados continuam no estado do AxisHub (`state.espelho`, `state.planners`, `state.asgard`), editados direto no folheto (`src/app/51-folheto-abas-e-reinos.js`).
- **Ficha do Personagem** e **Diário de Bordo** são dois diálogos separados no mesmo cofre (`src/app/54-ficha-e-diario-separados.js`). A ficha é sobre quem você é e ganhou a aba **Dossiê** (identidade, fogo interno, ponto fraco, oráculo e Bestiário). O Diário de Bordo é o livro só de registros cifrados (Hoje, Semana, Mês, Andamentos e Folha livre); cada tema mostra o seu rótulo: Diário do Semideus, Diário do Einherji, Diário do Iniciado. O retrato, o nome e o botão da ficha no caderno abrem a ficha; o botão do diário no topo abre o diário.
- `planner/pdf/caderno-g-{grego,nordico,egipcio}.pdf`: o caderno pronto (manual, um mês e cinco semanas, A4 com marcas de corte) em cada tema. A ficha de cada tema (Ficha do Campista, Registro do Einherji, Papiro do Iniciado) tem **baixar o caderno**, que baixa o PDF do tema, e **montar folhas**, que abre `imprimir.html` no tema. Para regenerar, imprima `imprimir.html?tema=…&fmt=a4&man=1&mes=1&sem=5` em PDF.
- Folhas da semana: cada dia tem "encerro às" e, no pé, "parei em → próximo passo"; o topo tem foco do mês, meta e foco da semana. Os hábitos ficam só na semana; o verso do mês é só de finanças.

## Caduceu de Hermes (`pontes.js`, `pontes.css`)

Integrações externas, num arquivo à parte. O script principal só expõe `window.ASTRO` e guarda `S.pz`.

- **Hefesto TV (RSS):** faixa discreta acima do rodapé, via rss2json, com cache de 30 min, várias fontes e filtro de assuntos. ✕ esconde até o dia seguinte.
- **Hermes Express (Raindrop.io):** fila de leitura no Laptop. "ler 15 min" abre o link e conta o tempo; "lido" vira bloco na Linha de Tiro e põe a etiqueta #lido no Raindrop.
- **Águas do Lete (Readwise):** cada livro ou artigo com destaques vira uma Tabuinha de Cadmo (nota com a etiqueta `readwise`); cinco destaques por dia formam a quest diária `pz-rw`, Fuga do Lete (revisão espaçada).
- **Relógio-escudo de Tyson (Toggl Track):** entradas encerradas viram sessões (`tg<id>`) e contam nas dracmas e na Copa dos Chalés. Opcional: mandar ao Toggl os blocos feitos no app, com a etiqueta `astronautica`, que o app ignora na volta.
- **Tênis alados · Maia! (Strava):** minutos por dia somam em `S.ativ` (medidor de Movimento); a parte do Strava fica em `S.pz.sv.ativ` para não somar em dobro.
- **Acampamento Júpiter (Habitica):** dailies com o mesmo nome dos hábitos se ligam sozinhas; marcou de um lado, marca do outro. Chamadas automáticas com 30 s entre elas e cabeçalho `x-client`.
- As chaves ficam só no aparelho (`localStorage`, chave `astro-pontes-v1`). Readwise, Raindrop, Toggl e Strava passam pela função `supabase/functions/pontes` (CORS), que só aceita esses destinos e não guarda nada.

## Código separado

O `index.html` guarda só a marcação. Os estilos ficam em `src/css/` e o código em `src/app/`, em partes numeradas; `python3 build.py` junta tudo em `app.css` e `app.js`. Detalhes em `CLAUDE.md`.
