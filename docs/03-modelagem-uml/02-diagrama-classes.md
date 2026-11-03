# Diagrama de Classes de Domínio (UML) — CosturaOS

> **Diagrama:** Diagrama de Classes de Domínio (DCD)  
> **Arquivo PlantUML:** [`02-diagrama-classes.puml`](02-diagrama-classes.puml)

---

## 1. Princípios de Modelagem Orientada a Objetos

O diagrama de classes reflete o núcleo do domínio (*Domain-Driven Design*) independente de banco de dados ou biblioteca de interface:

1. **Agregação Estrita (Composição `*--`):**
   - Uma `OrdemServico` possui composição forte com `ChecklistAcessorios` (o checklist não tem sentido de vida sem sua OS).
   - Uma `OrdemServico` compõe zero ou mais `ItemServicoPeca` (peças e serviços discriminados). A OS nasce sem itens: eles entram no diagnóstico, e uma OS recusada pode não ter nenhum.
2. **Rastreabilidade e Auditoria:**
   - A classe `HistoricoStatus` audita todas as transições com carimbo de tempo e identificação do técnico responsável.
3. **Desacoplamento de Pagamento:**
   - A classe `Pagamento` encapsula a interação com provedores de cobrança, permitindo gerar cobranças e registrar conciliações sem poluir a entidade central de OS.
