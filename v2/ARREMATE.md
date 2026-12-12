# Arremate v2 — proposta de integração

Preserva as velas, as artes, os três temas e a versão original. Inclui composição de refúgio independente de tema, foco persistente, Ordem do Dia, captura Proa, Mural derivado das capturas, agenda compartilhada com o Mar, Pergaminhos locais e atalhos para o Sanctum original. O código da raiz permanece inalterado. Não migra dados da raiz automaticamente; a V2 continua usando astro2. Não inclui sincronização Supabase, extensão ou todas as funcionalidades especializadas: os links mantêm acesso à versão original. Validar seis composições, navegação, foco, virada do dia, integração e armazenamento antes de qualquer publicação.

## Segunda revisão
- Transações locais e aviso de falha; fechamento de foco e encaminhamento da Proa gravados conjuntamente. Não constitui sincronização concorrente transacional entre dispositivos.
- Foco com pausa, retomada e duração efetiva. Clepsidra com Plano, Programação e Rastreio, em painel ascendente sobre o Posto.
- Exportação/restauração explícita do backup V2; a chave original não é modificada.
- A coluna lateral vazia foi retirada da grade, sem criar novo conjunto de cards.
- Testes unitários do relógio e estado. Ainda falta validação no navegador, migração legada, autenticação, nuvem, extensão, temas noturnos e paridade completa do Sanctum.
