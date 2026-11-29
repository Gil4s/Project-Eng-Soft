# Diagrama Entidade-Relacionamento (DER Lógico) — CosturaOS

> **Diagrama:** Modelo Lógico Relacional (DER / ERD)  
> **Arquivo PlantUML:** [`05-der-logico.puml`](05-der-logico.puml)  
> **Script DDL SQL:** [`../04-banco-dados/schema.sql`](../04-banco-dados/schema.sql)  
> **Dicionário completo:** [`../04-banco-dados/dicionario-de-dados.md`](../04-banco-dados/dicionario-de-dados.md)

Os nomes de tabelas e colunas são os mesmos do `schema.sql`. Campos marcados com `*` são obrigatórios (`NOT NULL`).

---

## 1. Cardinalidades e Restrições de Integridade

- `clientes (1) ──── (0..N) equipamentos`: Um cliente pode cadastrar várias máquinas de costura e bordar de sua propriedade.
- `clientes (1) ──── (0..N) ordens_servico`: Um cliente pode ter múltiplas ordens de serviço históricas.
- `equipamentos (1) ──── (0..N) ordens_servico`: Uma máquina acumula histórico de manutenções ao longo dos anos.
- `ordens_servico (1) ──── (1) checklists_acessorios`: Relação `1:1` garantida pela FK única `ordem_servico_id`. Cada OS possui exatamente uma ficha de conferência de periféricos.
- `ordens_servico (1) ──── (0..N) itens_servico_peca`: Relação `1:N` para discriminação de serviços técnicos e peças repostas. A OS nasce sem itens; eles entram no diagnóstico.
- `ordens_servico (1) ──── (1..N) historico_status`: Relação `1:N` para log cronológico de cada mudança de status (o primeiro registro é gravado na abertura).
- `ordens_servico (1) ──── (0..N) pagamentos`: Relação `1:N` para controle financeiro (dinheiro no balcão ou PIX/cartão no Sandbox do Mercado Pago).
- `servicos (1) ──── (0..N) ordens_servico`: Toda OS referencia o serviço escolhido na triagem (RN02), do qual herda a modalidade e a duração prevista. Serviço usado em OS não pode ser apagado (`ON DELETE RESTRICT`), só desativado.
- `servicos (0..1) ──── (0..N) itens_servico_peca`: Item do orçamento puxado do catálogo, para sugerir o preço. Se o serviço for apagado, o item fica sem vínculo (`ON DELETE SET NULL`).
- `configuracao_oficina`: Linha única, sem relacionamento, com a capacidade diária, o limite de máquinas, os dias de funcionamento e o fuso horário usados pela agenda (RN05, ADR-006).
