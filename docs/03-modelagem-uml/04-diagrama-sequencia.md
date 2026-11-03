# Diagrama de Sequência (UML) — CosturaOS

> **Diagrama:** Diagrama de Sequência de Abertura de OS e Disparo WhatsApp  
> **Arquivo PlantUML:** [`04-diagrama-sequencia.puml`](04-diagrama-sequencia.puml)

---

## 1. Roteiro do Cenário: Entrada de Máquina no Balcão

O diagrama modela as interações síncronas e assíncronas entre ator, interfaces, backend e mensageria externa durante a recepção:

1. **Passo 1 a 6:** Busca rápida por telefone para recuperar histórico do cliente ou cadastrá-lo de forma otimizada.
2. **Passo 7 a 9:** Conferência minuciosa dos acessórios (pedal, cabo, sapatas, bastidores) e seleção de complexidade de tempo (~40 min vs ~4h).
3. **Passo 10 a 14:** Transação atômica no banco persistindo Ordem de Serviço, Checklist associado e o primeiro registro na tabela de auditoria `HISTORICO_STATUS`.
4. **Passo 15 a 17:** Disparo assíncrono do comprovante digital via WhatsApp para o número cadastrado do cliente.
5. **Passo 18:** Atualização do painel Kanban da oficina para que o técnico visualize o novo equipamento na fila.
