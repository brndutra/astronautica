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
  js/nucleo/tema.js       tema atual, troca de tema, escolha de nomes por tema
  js/nucleo/datas.js      hoje, semana, formatos de data e hora
  js/nucleo/dom.js        criar elementos, escapar texto, carregar CSS de módulo
  js/nucleo/modulos.js    carregador: monta um módulo num lugar, com import sob demanda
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
| `dia.<AAAA-MM-DD>.chegada` | hora da chegada ao gabinete (Cheguei, na corrente do mar) |
| `dia.<AAAA-MM-DD>.missao` | missão do dia (uma frase) |
| `cadastro.afirmacoes` | `[{id, t, rep}]`; vazio = lista aprovada (`nucleo/alvorada.js`) |
| `cadastro.alvorada` | `{chegada:'11:00', trajeto:20}` para a hora de sair |
| `cadastro.medicamentos` | `[{id, nome, horas: ['08:00']}]` |
| `cadastro.habitos` | `[{id, nome}]` |
| `jogador.xp` | pontos |
| `preferencias.tema` | `acampamento`, `valhala` ou `egito` |
| `perfil.nome` | nome do personagem (aberto: aparece no cabeçalho e no envelope) |
| `cofre.perfil` | ficha, direção pessoal, diário, espelho e reinos, cifrados com a senha (`js/nucleo/cofre.js`: PBKDF2 250 mil voltas + AES-GCM) |

## Andamento

| Peça | Situação |
|---|---|
| Núcleo (estado, tema, datas, carregador) | pronto |
| Cabeçalho | pronto (nível, atalhos, ajustes), igual nos três temas |
| Palco das velas | pronto nos três temas (Argo, drakkar, barca de Rá) |
| Barco (casco, popa, proa) | pronto nos três temas |
| Casco (humor, água, sono, movimento, refeições, gastos, medicação, leitura, palavras, hábitos) | pronto, gravando |
| Mar (rota do dia) | ondas, faixas em onda, corrente do dia e barco de agora (igual nos três temas); falta a programação e o rodapé expansível |
| Ajustes | troca de tema |
| Alvorada | pronta: ritual da manhã em nove passos; abre sozinha na primeira abertura entre 4h e 12h e pela faixa das 6h do mar |
| Foco, Ordem do Dia, Mural | a fazer |
| Proa, Pergaminhos, Sanctum | a fazer (já abrem sob demanda) |
