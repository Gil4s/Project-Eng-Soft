# Diagrama Entidade-Relacionamento (DER Lógico) — CosturaOS

> **Diagrama:** Modelo Lógico Relacional (DER / ERD)  
> **Arquivo PlantUML:** [`05-der-logico.puml`](05-der-logico.puml)  
> **Script DDL SQL:** [`../04-banco-dados/schema.sql`](../04-banco-dados/schema.sql)

---

## 1. Cardinalidades e Restrições de Integridade

- `CLIENTE (1) ──── (0..N) EQUIPAMENTO`: Um cliente pode cadastrar várias máquinas de costura e bordar de sua propriedade.
- `CLIENTE (1) ──── (0..N) ORDEM_SERVICO`: Um cliente pode ter múltiplas ordens de serviço históricas.
- `EQUIPAMENTO (1) ──── (0..N) ORDEM_SERVICO`: Uma máquina acumula histórico de manutenções ao longo dos anos.
- `ORDEM_SERVICO (1) ──── (1) CHECKLIST_ACESSORIOS`: Relação biunívoca estrita (`1:1`). Cada OS possui exatamente uma ficha de conferência de periféricos.
- `ORDEM_SERVICO (1) ──── (0..N) ITEM_SERVICO_PECA`: Relação `1:N` para discriminação de serviços técnicos e peças repostas. A OS nasce sem itens; eles entram no diagnóstico.
- `ORDEM_SERVICO (1) ──── (1..N) HISTORICO_STATUS`: Relação `1:N` para log cronológico de cada mudança de status.
- `ORDEM_SERVICO (1) ──── (0..N) PAGAMENTO`: Relação `1:N` para controle financeiro e simulação em Sandbox (Mercado Pago).
