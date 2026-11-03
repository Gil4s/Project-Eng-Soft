# Diagrama de Transição de Estados (UML) — CosturaOS

> **Diagrama:** Máquina de Estados da Ordem de Serviço (State Machine)  
> **Arquivo PlantUML:** [`03-maquina-estados.puml`](03-maquina-estados.puml)

---

## 1. Descrição dos Estados da Ordem de Serviço

| Estado | Significado Operacional na Oficina | Gatilho de Saída / Próximo Estado |
|---|---|---|
| **Recebida** | Equipamento ingressou no balcão com checklist de acessórios preenchido. | Alocação física na bancada ➔ `Em Diagnóstico`. |
| **Em Diagnóstico** | Técnico averigua defeitos mecânicos e elétricos e elabora laudo. | Elaboração de orçamento ➔ `Aguardando Aprovação`. |
| **Aguardando Aprovação** | Orçamento enviado ao cliente (WhatsApp ou presencial). | Aceite do cliente ➔ `Em Bancada`. Recusa ➔ `Recusada`. |
| **Em Bancada** | Reparo em execução ativa. Possui sub-estados (*Executando Reparo*, *Aguardando Peça*). | Calibração e testes concluídos ➔ `Pronta`. |
| **Pronta** | Máquina limpa, lubrificada e testada; aviso de retirada enviado ao WhatsApp. | Retirada pelo cliente e quitação ➔ `Entregue`. |
| **Recusada** | Orçamento reprovado; máquina aguarda devolução ao cliente. | Retirada no balcão ➔ `Entregue`. |
| **Entregue** | Equipamento devolvido com conferência de checklist e emissão de garantia 90d. | Estado terminal final da OS. |
