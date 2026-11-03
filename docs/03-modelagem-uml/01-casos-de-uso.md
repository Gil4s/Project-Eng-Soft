# Especificação de Casos de Uso (UML) — CosturaOS

> **Diagrama:** Diagrama de Casos de Uso (UCD)  
> **Arquivo PlantUML:** [`01-casos-de-uso.puml`](01-casos-de-uso.puml)

---

## 1. Atores do Sistema

1. **Atendente / Técnico:** Usuário operador primário da oficina. Realiza atendimentos, abertura de OS, conferência de checklist, manutenção na bancada e encerramento.
2. **Cliente Final:** Proprietário do equipamento. Recebe mensagens automáticas no WhatsApp e consulta a situação da sua máquina no portal público.
3. **Gateway Sandbox (Mercado Pago):** Sistema externo acionado para gerar cobranças PIX dinâmicas e simular confirmação de pagamento.

---

## 2. Relações Estruturais dos Casos de Uso

- **`CSU04 (Abrir OS e Triar Tempo)` «include» `CSU01 (Cadastrar/Buscar Cliente)`:** A abertura de OS requer obrigatoriamente a identificação ou cadastro prévio do titular.
- **`CSU04 (Abrir OS e Triar Tempo)` «include» `CSU02 (Cadastrar Máquina)`:** A OS sempre é vinculada a um chassi/número de série específico.
- **`CSU04 (Abrir OS e Triar Tempo)` «include» `CSU03 (Registrar Checklist Acessórios)`:** Abertura bloqueada sem conferência de pedal, cabos, calcadores e bobinas (RN01).
- **`CSU06 (Emitir Laudo e Orçamento)` «extend» `CSU07 (Disparar Orçamento via WhatsApp)`:** O disparo de mensagem é uma extensão acionada a critério do operador após a orçamentação.
- **`CSU10 (Emitir Termo de Garantia 90d)` «include» `CSU09 (Checkout Sandbox)`:** A garantia só é emitida mediante quitação da OS.
