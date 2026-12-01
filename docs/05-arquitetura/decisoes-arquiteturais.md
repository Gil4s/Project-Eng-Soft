# Registro de Decisões Arquiteturais (ADRs) — CosturaOS

> **Projeto:** CosturaOS  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)

---

### ADR-001: Adoção de Vite + React + TypeScript no Frontend
- **Status:** Aprovado.
- **Contexto:** Necessidade de scaffolding rápido, tipagem estrita de entidades complexas (peças, checklists, ordens) e tempo de compilação instantâneo para a equipe de 5 alunos.
- **Decisão:** Utilizar React com Vite e TypeScript strict mode.
- **Consequências:** Evita erros de runtime em transições de status e facilita compartilhamento de interfaces entre Web e Tauri.

---

### ADR-002: Supabase (PostgreSQL) como Backend as a Service
- **Status:** Aprovado.
- **Contexto:** O projeto acadêmico possui prazo curto (sprints semanais) e demanda banco relacional com suporte a chaves estrangeiras fortes e atualizações em tempo real (Realtime).
- **Decisão:** Utilizar Supabase com PostgreSQL em nuvem.
- **Consequências:** Elimina a necessidade de gerenciar servidor VPS próprio e provê painel web e APIs REST automáticas.

---

### ADR-003: Tauri v2 (Rust) para o Executável de Balcão
- **Status:** Aprovado.
- **Contexto:** O balcão da oficina possui computadores com hardware modesto. O Electron consumiria mais de 300MB de RAM.
- **Decisão:** Envelopar o frontend Vite com Tauri v2.
- **Consequências:** Binário final leve (< 15MB), consumo inferior a 50MB de RAM e acesso direto a portas seriais/USB para impressoras de etiquetas térmicas.

---

### ADR-004: Disparo de Mensagens via WhatsApp via URL Universal
- **Status:** Aprovado.
- **Contexto:** A API oficial do WhatsApp Business (Meta Cloud API) exige CNPJ verificado e custos por mensagem incompatíveis com o escopo acadêmico.
- **Decisão:** Formatar links universais (`https://wa.me/55...&text=...`) codificados em URL que abrem o WhatsApp Web ou Desktop com a mensagem preenchida.
- **Consequências:** Custo zero, compatibilidade imediata e autonomia total para o operador.

---

### ADR-005: Gateway de Pagamento em Modo Sandbox (Mercado Pago)
- **Status:** Aprovado.
- **Contexto:** A disciplina exige simulação de pagamentos sem movimentação financeira real.
- **Decisão:** Integrar o SDK do Mercado Pago exclusivamente utilizando chaves públicas e privadas de Sandbox.
- **Consequências:** Permite testar emissão de QR Code PIX e retorno de aprovação sem custos financeiros.

---

### ADR-006: Catálogo de Serviços e Agenda por Capacidade da Bancada
- **Status:** Aprovado e implementado (migração `20261121200000_catalogo_servicos_agenda.sql`).
- **Contexto:** A triagem gravava só a modalidade da OS (~40 min ou ~4 h), sem a duração real de cada serviço. Assim não dava para saber quantas horas de bancada cada dia já tinha, nem sugerir uma data de entrega. A pesquisa de mercado de 21/11/2026 mostrou dois públicos:
  - o cliente de balcão, com máquina doméstica;
  - as confecções e facções, cerca de 25,5 mil unidades produtivas no país segundo a ABIT, com máquinas industriais e manutenção programada.

  Os sistemas genéricos de ordem de serviço do mercado (Beevix, AssistênciaPro, Fácil Sistemas, de R$ 219 a R$ 389 por mês) cadastram a máquina com tipo, marca, número de série e histórico. Nenhum deles traz o checklist de acessórios nem a triagem por tempo, que são o diferencial do CosturaOS.
- **Decisão:**
  - Criar a tabela `servicos`, que a própria oficina configura. Cada serviço tem modalidade, duração estimada e preço base.
  - Toda OS passa a referenciar um serviço (`servico_id`) e guarda a duração prevista (`duracao_prevista_min`). Um gatilho no banco copia do serviço a modalidade e, se ela não vier informada, a duração.
  - A tabela `configuracao_oficina` guarda a capacidade diária em minutos, o limite de máquinas, os dias de funcionamento e o fuso horário.
  - As funções `ocupacao_bancada`, `sugerir_dia_bancada` e `lotacao_oficina` alimentam a agenda e os alertas.
  - A máquina continua cadastrada de forma estruturada (tipo, marca, modelo e número de série), e não como texto livre, porque o histórico por número de série (RF14) e o portal dependem disso.
- **Consequências:**
  - A triagem continua obrigatória e com as mesmas duas modalidades. Muda só a origem: agora ela vem do serviço escolhido.
  - O orçamento pode puxar o preço base do catálogo (`itens_servico_peca.servico_id`).
  - Os alertas de capacidade avisam, mas não bloqueiam a abertura: quem decide é o balcão.
  - O catálogo é a base para, no futuro, oferecer contratos de manutenção preventiva às facções, com visitas programadas.

---

### ADR-007: Uma Oficina por Banco no MVP, com Caminho para Várias Oficinas
- **Status:** Aprovado e implementado.
- **Contexto:** Vender o CosturaOS para outras oficinas exige separar os dados de cada uma no mesmo banco (multi-tenant). Fazer isso agora obrigaria a acrescentar `oficina_id` em todas as tabelas, criar regras de RLS por membro da oficina e mudar a URL e a regra RN07 do portal, porque o número da OS só seria único dentro de cada oficina. O projeto tem um cliente só e prazo de semestre.
- **Decisão:** Manter uma oficina por banco no MVP, mas sem amarrar o modelo a isso:
  - o catálogo e a capacidade ficam em tabelas, e não no código;
  - a configuração da oficina já é uma tabela própria, que vira uma linha por oficina;
  - o fuso horário e os dias de funcionamento são configuráveis.
- **Consequências:** Quando houver a segunda oficina, o caminho é:
  1. criar a tabela `oficinas` e a tabela de membros (usuário e oficina);
  2. acrescentar `oficina_id` com valor padrão vindo do usuário logado, sem mudar o código das telas;
  3. trocar as políticas `operadores_acesso_total` por políticas que filtram pela oficina do usuário;
  4. tornar o número da OS único por oficina e incluir o identificador da oficina na URL do portal.

  Com um único cliente, a migração dos dados existentes é trivial.

---

### ADR-008: Releases Públicas num Repositório Separado
- **Status:** Aprovado em 21/11/2026.
- **Contexto:** O app desktop se atualiza sozinho lendo o `latest.json` da release mais recente no GitHub. O repositório do código é privado, então o app instalado não consegue baixar esse arquivo nem o instalador.
- **Decisão:** Publicar as releases no repositório público [Gil4s/costuraos-releases](https://github.com/Gil4s/costuraos-releases), que guarda só os instaladores e as notas de cada versão.
  - O workflow `release.yml` continua rodando no repositório privado e envia a release para o público pela `tauri-action` (`owner`, `repo` e `releaseCommitish: main`).
  - O envio usa o Secret `RELEASES_TOKEN`, um token com permissão de escrita só no repositório de releases.
  - O endpoint do updater no `tauri.conf.json` aponta para `https://github.com/Gil4s/costuraos-releases/releases/latest/download/latest.json`.
- **Consequências:**
  - O código continua privado.
  - As atualizações chegam a qualquer computador sem login no GitHub, e o app só instala o que vier assinado com a chave da oficina.
  - O token expira e precisa ser renovado antes do vencimento, senão a próxima release falha.
  - As alternativas descartadas foram tornar o código público, que expõe os documentos e a equipe, e o Supabase Storage, que exigiria um script próprio para subir os arquivos e reescrever os links.

---

### ADR-009: Autorização de Operadores no Banco
- **Status:** Aprovado e implementado em 30/11/2026.
- **Contexto:** As políticas RLS liberavam todas as tabelas para qualquer conta autenticada, e o código de convite era conferido só pelos aplicativos. Com o cadastro público ligado e a chave anônima publicada no portal, quem chamasse a API de cadastro diretamente criava uma conta sem convite e acessava os dados de clientes, ordens e pagamentos.
- **Decisão:** Separar autenticação de autorização, com a regra no banco:
  - `perfis_operadores.autorizado` marca quem é operador, e `eh_operador()` é a condição de todas as políticas;
  - o gatilho de cadastro autoriza a conta somente quando o convite enviado em `raw_user_meta_data` confere, e o convite é removido dos metadados em seguida;
  - ninguém altera `perfis_operadores` pela API;
  - o convite inicial, que estava exposto nas telas, foi desativado.
- **Consequências:**
  - Contas que já existiam continuam autorizadas.
  - Aplicativos anteriores à `v1.0.1` não enviam o convite no cadastro: a conta é criada sem acesso. O login das contas antigas continua funcionando.
  - Um operador precisa definir um convite novo em **Ajustes → Acesso da equipe**. Num banco novo, a primeira conta é liberada pelo SQL Editor (veja `supabase/README.md`).
  - Voltar atrás exige recriar as políticas antigas, o que reabre o acesso. Correções devem vir em uma migração nova.
  - Para várias oficinas (ADR-007), `eh_operador()` passa a considerar a oficina da conta.

### ADR-010: Publicação com Hora Marcada
- **Status:** Aprovado e implementado em 30/11/2026.
- **Contexto:** Todo merge na `main` publica a versão na hora. Para uma demonstração, a atualização precisa chegar aos computadores em um horário combinado, já compilada e assinada.
- **Decisão:** Separar a geração da publicação:
  - o workflow **Release** pode ser rodado à mão com `rascunho`, gerando instalador, assinatura e `latest.json` sem distribuir;
  - o workflow **Publicar versão** espera o horário (hora de Mossoró) e publica o rascunho;
  - um merge na `main` com uma versão já gerada não refaz o instalador.
- **Consequências:**
  - A espera usa a própria execução, limitada a 6 horas pelo GitHub: a publicação é marcada no máximo 5h50 antes. O agendamento por cron foi descartado porque pode atrasar vários minutos.
  - O aplicativo confere atualizações ao abrir, a cada cinco minutos e quando a conexão volta. O botão mantém o ícone de download, fica verde quando a versão está em dia e azul quando há uma nova versão. O cartão permite baixar agora ou adiar. Um pacote já baixado fica pronto para instalação mesmo quando chega o horário da próxima checagem.

### ADR-011: Simulador que Monta o Cenário de Demonstração
- **Status:** Aprovado e implementado em 30/11/2026. Recurso temporário.
- **Contexto:** Demonstrar os requisitos ao vivo exige ordens em várias etapas. Criar cada cliente, máquina e ordem na hora toma o tempo da apresentação.
- **Decisão:** Um botão na barra da janela chama a função `montar_cenario_demonstracao()`, que numa única transação apaga o movimento da oficina (clientes, máquinas, ordens, orçamentos, pagamentos e histórico) e recria o cenário de demonstração. Catálogo, configurações, contas e convite ficam.
  - só operador autorizado consegue chamar (ADR-009);
  - a coluna `configuracao_oficina.permite_simulador` é a trava: nasce ligada apenas num banco sem clientes fora da demonstração;
  - o aplicativo mostra a contagem do que será apagado e pede confirmação.
- **Consequências:**
  - A ação apaga dados de todos os computadores e do portal e não tem volta. Antes de a oficina usar dados reais, a trava deve ser desligada: `UPDATE configuracao_oficina SET permite_simulador = false WHERE id = 1;`.
  - Para retirar o recurso, `SIMULADOR_DISPONIVEL = false` no aplicativo e uma migração que remove a função.


### Abertura de pedidos e ocupação de várias jornadas

- As migrações `20261201033032_abrir_pedido_aprovado.sql` e `20261201033641_ocupacao_servicos_multidia.sql` foram verificadas em PostgreSQL 18 local, com banco novo e com os nove pedidos de demonstração criados antes da atualização.
- A RPC de abertura exige operador autorizado, vínculo entre máquina e cliente e confirmação do orçamento. O identificador do formulário permite repetir um envio sem criar outro pedido. Os valores são recebidos em centavos e a transação inclui a ordem, os itens, os acessórios e o histórico.
- A duração é copiada do serviço ao abrir o pedido. Para serviços que passam de uma jornada, a ocupação é calculada a partir da previsão de entrega e pula os dias de fechamento. A função pública da agenda reaproveita o cálculo e retorna somente os indicadores agregados.
- As migrações são aditivas. A versão antiga do aplicativo ainda pode gravar pelo fluxo anterior. Aplicar as migrações do Supabase antes de distribuir a versão que chama a nova RPC.
