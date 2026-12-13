# Astronáutica 2 · arquitetura

Versão refeita do zero (dezembro de 2026). Nada de código da versão antiga entra aqui: dela só se copia o visual
(imagens em `img/` e as medidas e cores, reescritas em CSS novo). A versão antiga continua na raiz do repositório.

## Princípios

1. **Um módulo por peça.** Cada parte da tela mora na sua pasta em `js/modulos/<nome>/`, com o seu JS e o seu CSS.
   Um módulo não mexe no DOM de outro e não reescreve funções de outro. Conversa pelos eventos e pelo estado.
2. **O que é comum fica igual em todos os temas, no desenho do Hotel Valhala:** fundo da página, cabeçalho com a barra trançada,
   ferramentas, ajustes, janelas e o mar. Só as velas, o barco e o casco mudam de tema.
3. **Os três temas nascem juntos.** Cada módulo traz o visual de Acampamento, Hotel Valhala e Casa do Brooklyn no
   próprio CSS (`[data-tema="valhala"]`, `[data-tema="egito"]`) e os nomes de cada tema no próprio JS (`TERMOS`).
4. **Sem remendo.** Mudou o comportamento, muda-se o módulo. Não se cria arquivo novo para corrigir outro.
5. **Sem `!important`** (a única exceção é `[hidden]`, no base) e sem seletores que atravessam módulos. Cada módulo escopa o CSS na sua classe raiz (`.m-<nome>`).
6. **Carrega sob demanda.** Sanctum, Pergaminhos e Proa só são baixados quando abertos.
7. **Sem etapa de build.** Módulos ES nativos; a Vercel serve a pasta como está.

## Estrutura

```
v2/
  index.html              casca da página (só os lugares de cada módulo)
  css/base.css            fontes, cores-base dos três temas, reset
  js/app.js               liga o tema e monta os módulos da tela inicial
  js/nucleo/estado.js     dados (localStorage "astro2"), leitura, gravação e avisos de mudança
  js/nucleo/nuvem.js      sincronia com o Supabase (tabela astro2_estado), decisão de conflito pura e testada
  js/nucleo/tema.js       tema atual, troca de tema, escolha de nomes por tema
  js/nucleo/datas.js      hoje, semana, formatos de data e hora
  js/nucleo/dom.js        criar elementos, escapar texto, carregar CSS de módulo
  js/nucleo/modulos.js    carregador: monta um módulo num lugar, com import sob demanda
  js/nucleo/migracao.js   conversão da versão original para os caminhos da v2 (só leitura na original)
  js/nucleo/compromissos.js compromissos fixos gerados (Turma, prazos, fixos do gabinete, rotina) e agendaDoDia
  js/componentes/         peças de visual reutilizáveis (ex.: a vela que emoldura os painéis)
  js/modulos/<nome>/      um módulo: <nome>.js + <nome>.css
  img/<tema>/             imagens copiadas da versão antiga
```

## Contrato de um módulo

```js
export default {
  id: 'casco',
  css: 'casco.css',            // carregado uma vez, ao montar
  montar(alvo, ctx) { ... },   // desenha dentro de "alvo"; ctx = { estado, tema, eventos }
  desmontar() { ... }          // opcional
}
```

## Dados

Tudo fica em `localStorage["astro2"]`, um objeto só, separado da versão antiga (que usa outras chaves).
A versão nova começa vazia. Caminhos usados até agora:

| Caminho | O quê |
|---|---|
| `dia.<AAAA-MM-DD>.humor` | 1 a 5 |
| `dia.<AAAA-MM-DD>.agua` | copos |
| `dia.<AAAA-MM-DD>.sono` | horas |
| `dia.<AAAA-MM-DD>.movimento` | minutos |
| `dia.<AAAA-MM-DD>.refeicoes` | `{manha, tarde, noite}` |
| `dia.<AAAA-MM-DD>.gastos` | `[{desc, valor}]` |
| `dia.<AAAA-MM-DD>.medicacao` | doses tomadas (`id@hora`) |
| `dia.<AAAA-MM-DD>.leitura` | minutos lidos |
| `dia.<AAAA-MM-DD>.palavras` | `[{palavra, sentido}]` |
| `dia.<AAAA-MM-DD>.habitos` | ids dos hábitos feitos |
| `dia.<AAAA-MM-DD>.alvorada` | ritual da manhã: `{acordou, sonho, feitos, ditas, fim, xp}` (`{visto:true}` se fechada sem começar) |
| `dia.<AAAA-MM-DD>.bateria` | energia do dia, 1 a 5 |
| `dia.<AAAA-MM-DD>.chegada` | hora da chegada ao gabinete (Cheguei, na corrente do mar; o mesmo toque liga o Gabinete) |
| `dia.<AAAA-MM-DD>.missao` | missão do dia (uma frase) |
| `dia.<AAAA-MM-DD>.fogueira` | ritual da noite: `{missao, gastos, linha, fim, xp}` (`missao` = `sim`, `parte` ou `ainda`; `linha` = id da captura do dia; `{visto:true}` se fechada sem começar) |
| `dia.<AAAA-MM-DD>.prioridades` | três prioridades `[{t, ok}]`; a posição 0 é a primeira flecha (a Fogueira grava a de amanhã sem mexer nas outras) |
| `dia.<AAAA-MM-DD>.roupa` | roupa do dia, escolhida na Fogueira da véspera |
| `dia.<AAAA-MM-DD>.agenda` | blocos programados pelo usuário `[{id, t, i, f, area?}]` (Clepsidra › Programação e Ordem do Dia). A agenda **exibida** é esta lista somada aos compromissos fixos, por `agendaDoDia(estado, dia)` (`js/nucleo/compromissos.js`); os fixos são gerados e nunca gravados |
| `areas.ativa` | área da vida ligada agora: `{a, i}` (`a` = `gab`, `tat`, `ofi`, `fam` ou `cor`; `i` = início em ms); ausente quando nenhuma está ligada |
| `areas.seg` | trechos fechados `[{a, i, f}]` (ms); trechos com menos de 30 s não entram, com mais de 70 dias saem (`js/nucleo/areas.js`) |
| `cadastro.afirmacoes` | `[{id, t, rep}]`; vazio = lista aprovada (`nucleo/alvorada.js`) |
| `cadastro.alvorada` | `{chegada:'11:00', trajeto:20}` para a hora de sair |
| `cadastro.fogueira` | `{acordar:'05:30'}` para os horários de deitar (ciclos de 90 min + 15 min para adormecer) |
| `capturas` | `[{id, dia, t, tipo, h?}]` da Proa (`registro`, `solto`, `encaminhado`); a linha do dia da Fogueira entra como `registro` com id `c-fogueira-<dia>` |
| `cadastro.medicamentos` | `[{id, nome, horas: ['08:00']}]` |
| `cadastro.habitos` | `[{id, nome}]` |
| `jogador.xp` | pontos |
| `preferencias.visual` | `papel` (padrão) ou `ceu`: a página inteira vira céu (módulo `ceu`, em teste) |
| `preferencias.tema` | `acampamento`, `valhala` ou `egito` |
| `preferencias.compromissos` | `{gabinete, rotina}`: liga ou desliga cada grupo de compromissos fixos na agenda (Ajustes); ausente = ligado |
| `perfil.nome` | nome do personagem (aberto: aparece no cabeçalho e no envelope) |
| `cofre.perfil` | ficha, direção pessoal, diário, espelho e reinos, cifrados com a senha (`js/nucleo/cofre.js`: PBKDF2 250 mil voltas + AES-GCM) |

Fora de `astro2`, só para a nuvem (`js/nucleo/nuvem.js`):

| Onde | O quê |
|---|---|
| `localStorage["astro2-nuvem"]` | relógio da sincronia: `{u, base, local, sujo}` (conta, versão comum com a nuvem, última mudança aqui, se mudou desde a base) |
| `localStorage["astro2-conflito"]` | a versão que perdeu no último conflito, no formato do backup (`{formato:'astro2', versao:1, origem, ts, guardado, dados}`); Ajustes › Conta e nuvem baixa ou troca por ela |
| Supabase `public.astro2_estado` | uma linha por usuário: `dados` (o objeto `astro2` inteiro), `ts` (relógio da versão), `atualizado`; RLS por dono (`supabase/migrations/0005_astro2_estado.sql`) |

### Nuvem

- Mesmo projeto Supabase e mesmo login da versão original (mesma URL, chave publicável e biblioteca `supabase-js@2.45.4` do jsDelivr). No mesmo domínio a sessão é a mesma (`sb-gubpygurtxadsncthttg-auth-token`): quem entrou na original já está conectado na v2, e sair numa sai na outra.
- Tabela própria (`astro2_estado`), e não a linha `vertice_estado` da original: a original grava a linha inteira a cada envio, e os formatos são diferentes. Assim nenhuma das duas lê ou sobrescreve a outra.
- Sem sessão, a biblioteca nem é baixada e tudo fica no navegador. O relógio local continua marcando as mudanças, para o primeiro envio depois do login.
- `estado.js` só ganhou o gancho `aoMudar(fn)` (origem `transacao`, `restauracao` ou `nuvem`). Cada mudança daqui sobe 2,5 s depois da última; ao abrir, ao voltar a aba e ao voltar a rede, a v2 baixa e decide: só a nuvem mudou → `restaurar(dados, 'nuvem')`; só o aparelho → envia; os dois → fica o mais recente e o outro vai para `astro2-conflito`. Primeiro encontro de um aparelho com dados e uma nuvem com dados conta como "os dois mudaram".
- O envio é condicional (`update … where ts = base`; `insert` quando ainda não há linha): se outro aparelho gravou no meio, nada é sobrescrito; a v2 baixa e decide de novo.

## Andamento

| Peça | Situação |
|---|---|
| Núcleo (estado, tema, datas, carregador) | pronto |
| Cabeçalho | pronto (nível, atalhos, ajustes), igual nos três temas |
| Palco das velas | pronto nos três temas (Argo, drakkar, barca de Rá) |
| Barco (casco, popa, proa) | pronto nos três temas |
| Casco (humor, água, sono, movimento, refeições, gastos, medicação, leitura, palavras, hábitos) | pronto, gravando |
| Mar (rota do dia) | ondas, faixas em onda, corrente do dia e barco de agora (igual nos três temas); faixas e "próximo" do Vigia mostram a agenda do dia (programado + fixos) e a linha "prazos de hoje"; falta o rodapé expansível |
| Compromissos fixos | prontos: `js/nucleo/compromissos.js` (puro, testes em `tests/compromissos.test.mjs`) gera, para cada dia, as sessões da Turma Regional de MS (30/11/2026 a 10/12/2027; a de 15/12/2026 segue [VALIDAR]), os prazos de cada sessão (peço dia, designação, minutas −10, correções −7, liberação −5, votar −3, imprimir −1 útil, pós-sessão; dia não útil recua), os avulsos, Vigília, Inteligência e EGP, e a rotina pessoal desde 29/11/2026. Ids estáveis (`g-…`, `r-…`). `agendaDoDia` soma ao programado sem duplicar (mesmo id, ou mesmo título e início); prazos de dia inteiro não ocupam hora. Usado no mar, na Clepsidra (Navegação: blocos e lista de prazos; Programação: blocos tracejados só de leitura e "⚑ n prazos" no cabeçalho do dia), na Ordem do Dia (marcados "fixo", sem ×) e na figura de proa. Feriados não entram na conta |
| Ajustes | troca de tema; Conta e nuvem (entrar, sair, estado da sincronia, cópia do conflito) |
| Nuvem | pronta no código (`nucleo/nuvem.js`, testes em `tests/nuvem.test.mjs`); depende da migração `0005_astro2_estado.sql` aplicada no Supabase |
| Migração da original | pronta: Ajustes › Versão original lê `arquivo-sigma-vertice-v2` e `sfp_bruno_v4` só com `getItem`, mostra o resumo (o que entra, o que já está, o que fica só na original) e, no "importar", mescla numa transação sem sobrescrever; ids estáveis `o-…`, rodar de novo não duplica. Conversão pura em `js/nucleo/migracao.js` (testes em `tests/migracao.test.mjs`); o diário cifrado da original não é lido |
| Alvorada | pronta: ritual da manhã em nove passos; abre sozinha na primeira abertura entre 4h e 12h e pela faixa das 6h do mar |
| Fogueira | pronta: ritual da noite em cinco passos (o dia em uma olhada, gastos, amanhã, uma linha do dia, deitar); abre sozinha na primeira abertura entre 20h e 23h59 e pela faixa das 21h do mar; +10 xp uma vez por dia. Regras em `js/nucleo/fogueira.js` (testes em `tests/fogueira.test.mjs`) |
| Foco, Ordem do Dia, Mural | a fazer |
| Áreas da vida | prontas: cinco áreas cronometradas (Gabinete, Tática, Oficina, Família, Corpo e descanso), uma ligada por vez, no pé do Foco (módulo `areas`, montado pelo Foco) com a faixa da semana e o quadro de horas por área e por dia; a ligada é a flâmula do barco de agora no mar; o Cheguei liga o Gabinete. Regras em `js/nucleo/areas.js` |
| Proa, Pergaminhos, Sanctum | a fazer (já abrem sob demanda) |
