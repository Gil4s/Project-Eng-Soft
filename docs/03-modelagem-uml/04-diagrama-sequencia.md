# Diagrama de Sequência (UML) — CosturaOS

> **Diagrama:** Diagrama de Sequência de Abertura de OS e Disparo WhatsApp  
> **Arquivo PlantUML:** [`04-diagrama-sequencia.puml`](04-diagrama-sequencia.puml)

---

## 1. Roteiro do Cenário: Entrada de Máquina no Balcão

O diagrama modela as interações entre ator, interface, backend, banco e o WhatsApp do operador durante a recepção:

1. **Passos 1 a 5:** Busca rápida por telefone para recuperar o cliente ou cadastrá-lo.
2. **Passos 6 a 8:** Conferência dos acessórios (pedal, cabo, sapatas, bastidores) e seleção da complexidade (~40 min vs ~4h).
3. **Passos 9 a 15:** Transação atômica no banco: busca ou cadastro do equipamento, Ordem de Serviço, checklist associado e primeiro registro em `HISTORICO_STATUS`.
4. **Passos 16 a 18:** A interface monta o link `wa.me` com o comprovante de entrada e abre o WhatsApp; o operador confirma o envio. Não há API de mensageria nem confirmação automática de entrega (ADR-004).
5. **Passo 19:** Atualização do painel Kanban da oficina para que o técnico visualize o novo equipamento na fila.
