# Arremate v2 — proposta de integração

Preserva as velas, as artes, os três temas e a versão original. Inclui composição de refúgio independente de tema, foco persistente, Ordem do Dia, captura Proa, Mural derivado das capturas, agenda compartilhada com o Mar, Pergaminhos locais e atalhos para o Sanctum original. O código da raiz permanece inalterado. Não migra dados da raiz automaticamente; a V2 continua usando astro2. Não inclui sincronização Supabase, extensão ou todas as funcionalidades especializadas: os links mantêm acesso à versão original. Validar seis composições, navegação, foco, virada do dia, integração e armazenamento antes de qualquer publicação.

## Segunda revisão
- Transações locais e aviso de falha; fechamento de foco e encaminhamento da Proa gravados conjuntamente. Não constitui sincronização concorrente transacional entre dispositivos.
- Foco com pausa, retomada e duração efetiva. Clepsidra com Plano, Programação e Rastreio, em painel ascendente sobre o Posto.
- Exportação/restauração explícita do backup V2; a chave original não é modificada.
- A coluna lateral vazia foi retirada da grade, sem criar novo conjunto de cards.
- Testes unitários do relógio e estado. Ainda falta validação no navegador, migração legada, autenticação, nuvem, extensão, temas noturnos e paridade completa do Sanctum.

## Terceira revisão — ambientes
- Pergaminhos: índice de coleções, busca, leitura em folha, edição e manual rápido; acervo original permanece acessível.
- Sanctum: sumário lateral, seis áreas, registros locais básicos e indicadores derivados do Casco; módulos completos continuam no original.
- Proa: captura separada do histórico diário/semanal/mensal e caixa de soltos; encaminhamento transacional.
- Perfil/Pessoal: ficha, direção, diário local não cifrado, Espelho e Reinos/Dons. Não substitui os PDFs, ficha completa e diário cifrado legados.
- Molduras temáticas reutilizam frontões, frisos e fustes reais do acervo. Não houve validação visual em navegador.

## Fase de recuperação funcional — Clepsidra
- Programação semanal de segunda a domingo, prioridades antecipadas no próprio painel, agenda do dia selecionado, checklist diário no Plano e hábitos semanais e matriz de acompanhamento no Rastreio. Prioridades, agenda e hábitos diários usam os mesmos caminhos de estado da Ordem do Dia. Hábitos semanais usam chaves novas, sem migrar ou sobrescrever o legado.
- Ainda falta paridade com a grade horária integral, marcos, tarefas recorrentes, foco vinculado por ID, migração e sincronização. Validar em navegador.

- Foco: vínculo com prioridades, tarefas e blocos, alvo personalizado e conclusão explícita após registrar o tempo; o vínculo usa ID (tarefas/blocos) ou posição e texto (prioridades). O workflow V2 também roda em pushes que alteram V2. A grade semanal mostra os blocos programados.

## Sanctum e Pergaminhos — integração de acervo
- Índice do acervo legado local em leitura, com abas e seções de nota, lista, tabela e tópicos de mapa; edição preservada no original por links específicos. Manual TDAH: índice de 19 páginas selecionadas da fonte original, com links para ferramentas originais. Sem escrita na chave legada.
- Sanctum: histórico mensal de saúde/leitura, vocabulário pesquisável, planilha de gastos V2 com filtro e total, edição e prazo de registros locais, consulta às disciplinas originais. Funções completas (AxisHub, fichas de treino, ciclo de estudos, biblioteca editável estruturada, etc.) permanecem no legado; não há migração ou sincronização automática.

## Diário como invólucro da ficha
- Diário de linho com folheto no bolso, registro, identidade, Espelho e reinos. Busca de entradas por texto e período. Links para seções integrais do original. Cofre V2 existente preservado; chave descartada ao fechar, proteção contra sobreposição de edição e nenhuma migração do cofre original.

- Acesso: senha digitada uma vez, botão Ver e fluxo Esqueci a senha com arquivamento atômico do cofre anterior; nenhum dado cifrado é eliminado. A senha original permanece necessária para abrir o arquivo. Arquivos podem ser reativados com a senha correspondente.
