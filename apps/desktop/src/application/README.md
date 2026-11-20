# application — regras de negócio (backend)

Casos de uso puros, sem React: recebem dados, aplicam as regras (RN01–RN08) e chamam a `infrastructure` para gravar.
As telas em `features/` só chamam funções daqui. Toda regra nova vem com teste (`*.test.ts` ao lado).

Exemplos do que mora aqui: abrir OS com número único e triagem (RN01, RN02), transições de status permitidas
(RN03, RN04), cálculo do orçamento, montagem da mensagem do WhatsApp, pagamento no Sandbox (RN08) e garantia (RN06).
