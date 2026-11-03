# Regras de Negócio — CosturaOS

> **Sistema:** CosturaOS  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)

---

## Catálogo de Regras de Negócio (RN)

### RN01 — Conferência Obrigatória de Acessórios
- Nenhuma Ordem de Serviço pode avançar do status `Recebida` para `Em Diagnóstico` sem que o formulário de checklist de acessórios periféricos tenha sido preenchido e confirmado pelo operador.
- No ato da entrega final ao cliente, o sistema deve exibir novamente os itens marcados na entrada para conferência mútua antes da baixa definitiva.

### RN02 — Triagem Obrigatória de Tempo Operacional
- Toda OS deve ser tipificada em uma de duas categorias de tempo na abertura:
  1. **Serviço Rápido (~40 min):** Ajustes de ponto, troca de agulha/lançadeira, regulagem de tensão, lubrificação preventiva e limpeza superficial. Prazo padrão de entrega: até 24 horas.
  2. **Serviço Complexo (~4 horas):** Problemas eletrônicos em placas-mãe, sincronismo de cabeçote de bordadeiras computadorizadas, substituição de motores, peças sob encomenda. Prazo balizado pela chegada de insumos.

### RN03 — Aprovação Prévia de Orçamento
- A OS não pode assumir o status `Em Bancada` (execução do reparo) sem que o cliente tenha aprovado formalmente os valores orçados (serviço + peças).
- A aprovação pode ser confirmada via resposta no WhatsApp ou presencialmente no balcão.

### RN04 — Sub-estado Aguardando Peça Externa
- Caso o técnico identifique a necessidade de componente não disponível no estoque da oficina, a OS pode transicionar para o sub-estado `Aguardando Peça`. O relógio de SLA de execução é congelado para efeito de métricas de produtividade.

### RN05 — Limite de Capacidade Física de Bancada
- O painel Kanban deve monitorar o total de máquinas simultâneas em bancada de trabalho ativo. Ao atingir o limite configurado (ex: 8 máquinas simultâneas), um aviso âmbar/alerta deve orientar o operador a priorizar OSs em estágio final antes de aceitar novas entradas complexas.

### RN06 — Garantia Legal de 90 Dias
- Todo serviço concluído e liquidado goza de garantia legal obrigatória de 90 (noventa) dias a contar da data de retirada (artigo 26, II, da Lei nº 8.078/1990 — Código de Defesa do Consumidor).
- A garantia cobre exclusivamente a mão de obra realizada e as peças trocadas discriminadas no laudo técnico emitido.

### RN07 — Autenticação Conjunta no Portal Público
- Para proteger a privacidade dos clientes e evitar vazamento de dados por força bruta, a consulta pública de status de OS exige simultaneamente:
  - O código identificador da OS (ex: `OS-2026-0042`);
  - Os 4 últimos dígitos do telefone celular cadastrado do titular.

### RN08 — Pagamentos e Simulação Sandbox
- A liquidação financeira da OS pode ocorrer via dinheiro físico no balcão ou via API Sandbox do Mercado Pago (PIX dinâmico e cartão de crédito).
- Em ambiente acadêmico/demonstração, o sistema gera o QR Code com dados de teste e permite simular o webhook de liquidação instantânea.
