# Especificação de Casos de Uso (UML) — CosturaOS

> **Diagrama:** Diagrama de Casos de Uso (UCD)  
> **Arquivo PlantUML:** [`01-casos-de-uso.puml`](01-casos-de-uso.puml)

---

## 1. Atores do Sistema

1. **Atendente / Técnico:** Usuário operador primário da oficina. Realiza atendimentos, abertura de OS, conferência de checklist, manutenção na bancada e encerramento.
2. **Cliente Final:** Proprietário do equipamento. Recebe no WhatsApp as mensagens que o operador envia com 1 clique (link `wa.me`, ADR-004) e consulta a situação da sua máquina no portal público.
3. **Gateway Sandbox (Mercado Pago):** Sistema externo acionado nos pagamentos por PIX e cartão para gerar cobranças e simular a confirmação. Pagamentos em dinheiro são registrados direto pelo operador, sem o gateway.

---

## 2. Relações Estruturais dos Casos de Uso

- **`CSU04 (Abrir OS e Triar Tempo)` «include» `CSU01 (Cadastrar/Buscar Cliente)`:** A abertura de OS requer obrigatoriamente a identificação ou cadastro prévio do titular.
- **`CSU04 (Abrir OS e Triar Tempo)` «include» `CSU02 (Cadastrar Máquina)`:** A OS sempre é vinculada a uma máquina cadastrada para o cliente.
- **`CSU04 (Abrir OS e Triar Tempo)` «include» `CSU03 (Registrar Checklist Acessórios)`:** O operador indica se a máquina veio com acessórios e descreve os itens recebidos (RN01).
- **`CSU04 (Abrir OS e Triar Tempo)` usa `CSU12 (Configurar Serviços e Capacidade da Bancada)`:** A triagem escolhe um serviço do catálogo, e a sugestão de data respeita a capacidade configurada (RN02, RN05).
- **`CSU07 (Disparar Orçamento via WhatsApp)` «extend» `CSU06 (Emitir Laudo e Orçamento)`:** O disparo de mensagem é uma extensão opcional da orçamentação, acionada a critério do operador.
- **`CSU09 (Registrar Pagamento)` «extend» `CSU11 (Registrar Entrega e Conferir Devolução)`:** Condição `[OS reparada]`. Uma OS recusada é devolvida sem cobrança de reparo.
- **`CSU10 (Emitir Termo de Garantia 90d)` «extend» `CSU11 (Registrar Entrega e Conferir Devolução)`:** Condição `[OS reparada e quitada]`. A garantia cobre apenas serviço concluído e liquidado (RN06).

---

## 3. Especificação Textual dos Casos de Uso Principais

### [CSU04] Abrir OS e Triar Tempo
- **Ator Primário:** Atendente / Técnico.
- **Pré-condições:** Operador autenticado no sistema (RF01).
- **Fluxo Principal:**
  1. O operador pesquisa o cliente pelo telefone/WhatsApp ou cadastra um novo cliente (CSU01).
  2. O operador seleciona a máquina já cadastrada do cliente ou registra uma nova com tipo, marca, modelo e descrição opcional, que pode incluir o número de série (CSU02).
  3. O operador descreve o defeito relatado pelo cliente.
  4. O operador descreve os acessórios que ficam na oficina (CSU03).
  5. O operador escolhe o serviço no catálogo da oficina. A OS herda dele a modalidade, *Serviço Rápido (~40 min)* ou *Serviço Complexo (~4 horas)*, e a duração prevista (RN02).
  6. O sistema sugere a previsão de entrega no primeiro dia com espaço na bancada para essa duração e avisa se o dia ou a oficina estão lotados (RF08, RN05). O operador confirma ou muda a data.
  7. O operador confirma o orçamento com o cliente. O sistema gera o número único do pedido e o inclui em Em Conserto.
  8. O sistema oferece o envio do comprovante de entrada ao WhatsApp do cliente por link `wa.me`.
- **Pós-condições:** OS, orçamento, conferência de entrada e primeiro registro de histórico gravados numa única transação; OS visível na fila de bancada.

### [CSU05] Gerenciar Fila de Bancada
- **Ator Primário:** Atendente / Técnico.
- **Pré-condições:** OS existente em status anterior a `Entregue`.
- **Fluxo Principal:**
  1. O técnico abre o painel Kanban da oficina.
  2. O sistema exibe as OS por status e alerta quando a ocupação atinge o limite de horas do dia ou de máquinas na oficina (RN05).
  3. O técnico move a OS para o próximo status permitido pela máquina de estados.
  4. O sistema registra a transição em `HISTORICO_STATUS` com data, hora e responsável. Ao chegar em Pronta, o operador pode copiar o aviso de retirada.
- **Fluxo Alternativo (Aguardando Peça):** Se faltar componente no estoque, o técnico move a OS para `Aguardando Peça` (RN04).

### [CSU07] Disparar Orçamento via WhatsApp (estende CSU06)
- **Ator Primário:** Atendente / Técnico.
- **Pré-condições:** Laudo e itens do orçamento registrados (CSU06); OS em `Aguardando Aprovação`.
- **Fluxo Principal:**
  1. O técnico aciona "Enviar orçamento pelo WhatsApp".
  2. O sistema monta a mensagem com número da OS, máquina, serviços, peças, valor total e link do portal.
  3. O sistema abre o link `wa.me` com a mensagem preenchida.
  4. O técnico confirma o envio no WhatsApp.
- **Pós-condições:** Envio registrado no histórico da OS. A aprovação ou recusa do cliente é registrada depois pelo técnico (RN03).

### [CSU08] Consultar Status de OS (Portal Público Web)
- **Ator Primário:** Cliente Final.
- **Pré-condições:** Acesso à internet.
- **Fluxo Principal:**
  1. O cliente acessa a URL pública do portal.
  2. O cliente informa o número da OS e os 4 últimos dígitos do celular cadastrado (RN07).
  3. O sistema exibe máquina, status atual, laudo e previsão de entrega; se a OS estiver `Pronta`, exibe o aviso de retirada.
- **Fluxo de Exceção:** Combinação inválida ou excesso de tentativas → mensagem genérica, sem revelar se a OS existe (RNF04).
- **Pós-condições:** Nenhuma alteração no banco (consulta somente leitura).

### [CSU11] Registrar Entrega e Conferir Devolução
- **Ator Primário:** Atendente / Técnico.
- **Atores Secundários:** Gateway Sandbox (via CSU09, só em PIX e cartão).
- **Pré-condições:** OS em `Pronta` ou `Recusada`.
- **Fluxo Principal (OS reparada):**
  1. O cliente comparece ao balcão para retirar a máquina.
  2. O sistema reexibe os itens marcados na entrada e o técnico confere a devolução de cada um com o cliente (RF04, RN01).
  3. O técnico registra o pagamento em dinheiro, PIX ou cartão (CSU09); em PIX, o sistema gera o QR Code no Sandbox.
  4. Com a OS quitada, o sistema emite o Termo de Garantia de 90 dias (CSU10).
  5. A OS passa para `Entregue`.
- **Fluxo Alternativo (OS recusada):** Após a conferência do checklist, a OS passa para `Entregue` sem pagamento de reparo e sem termo de garantia.
- **Pós-condições:** `conferido_devolucao_em` preenchido e ciclo de vida da OS encerrado.

### [CSU12] Configurar Serviços e Capacidade da Bancada
- **Ator Primário:** Atendente / Técnico.
- **Pré-condições:** Operador autenticado no sistema (RF01).
- **Fluxo Principal:**
  1. O operador abre o catálogo de serviços da oficina.
  2. O operador cadastra ou ajusta um serviço com nome, modalidade (*Serviço Rápido (~40 min)* ou *Serviço Complexo (~4 horas)*), duração estimada e preço base (RF06).
  3. O operador ajusta a capacidade da bancada: minutos por dia, limite de máquinas na oficina e dias de funcionamento (RN05).
  4. O sistema passa a usar os novos valores nas próximas aberturas de OS (CSU04) e na agenda da bancada (RF08).
- **Fluxo Alternativo (serviço em uso):** Um serviço que já aparece em alguma OS não pode ser apagado. O operador o desativa, e ele deixa de aparecer na abertura de OS nova (RN02).
- **Pós-condições:** Catálogo e capacidade atualizados. As OS já abertas mantêm a duração prevista que receberam.
