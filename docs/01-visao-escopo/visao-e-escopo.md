# Documento de Visão e Escopo — CosturaOS

> **Sistema:** CosturaOS — Gestão Especializada de Manutenção de Máquinas de Costura e Bordar  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Versão:** 2.0 (Unidade II)

---

## 1. Declaração do Problema

A manutenção de máquinas de costura e bordar é um serviço altamente artesanal e técnico, onde oficinas de pequeno e médio porte enfrentam desafios operacionais decorrentes da ausência de sistemas especialistas:

| Problema Operacional | Impacto no Negócio | Solução no CosturaOS |
|---|---|---|
| **Perda e extravio de acessórios** | Clientes deixam pedal, cabos, calcadores e bastidores. Na devolução, ocorrem desconfianças e prejuízos. | **Checklist Digital Obrigatório** de conferência na entrada e na devolução. |
| **Invisibilidade da capacidade de bancada** | Aceite de máquinas sem controle de ocupação física, entulhando a oficina. | **Painel Kanban de Bancada** com limite de capacidade física e **agenda por horas de bancada**, calculada pela duração de cada serviço do catálogo. |
| **Mistura de complexidade mecânica** | Reparos simples de 40 min travam atrás de máquinas eletrônicas de 4 horas. | **Triagem de Tempo** explícita na abertura da OS (`~40min` vs `~4h`). |
| **Sobrecarga de interrupções no balcão** | Clientes ligam ou vão ao balcão perguntar se ficou pronta, tirando o técnico do conserto. | **Portal Público Web** para consulta no celular e aviso no WhatsApp. |
| **Falta de histórico por máquina** | Retornos repetidos sem rastreabilidade de peças trocadas anteriormente. | **Histórico por Número de Série** do chassi. |

---

## 2. Objetivos do Sistema

- **Digitalizar 100% da abertura de Ordens de Serviço** com checklist obrigatório de acessórios e registro fotográfico.
- **Reduzir em pelo menos 70% as interrupções de atendimento** no balcão através do Portal Público Web de Consulta.
- **Agilizar a aprovação de orçamentos** através do disparo de mensagens formatadas via WhatsApp com 1 clique.
- **Implementar rodízio eficiente de bancada** através da triagem de tempo de serviço.
- **Prover segurança jurídica** com emissão automática do Termo de Garantia Legal de 90 dias (art. 26 do Código de Defesa do Consumidor).

---

## 3. Limites do Sistema (Escopo do Projeto)

### 3.1 Dentro do Escopo (In Scope):
1. Módulo de Autenticação de Operadores e Técnicos da oficina.
2. Cadastro Rápido de Clientes com busca preditiva por telefone/WhatsApp e CPF.
3. Catálogo de Máquinas de Costura e Bordar (tipo, marca, modelo, número de série).
4. Checklist Digital Obrigatório de Acessórios na recepção e devolução.
5. Triagem de Tempo e Fila Visual de Bancada (~40 min vs ~4 horas).
6. Elaboração de Laudo Técnico Preliminar e Orçamento discriminado (Mão de Obra + Peças).
7. Disparo estruturado de Orçamento e Notificação de Conclusão via WhatsApp.
8. Portal Público Web Mobile para Consulta de Status de OS pelo cliente final.
9. Simulação de Pagamentos em ambiente Sandbox (Mercado Pago PIX e Cartão).
10. Emissão de Recibo Digital com Termo de Garantia Legal de 90 dias.
11. Executável Desktop Nativo leve para operação de balcão via Tauri v2 (< 50MB RAM).

### 3.2 Fora do Escopo (Out of Scope):
- Emissão fiscal eletrônica oficial com certificado A1 (NFC-e / NF-e).
- Controle de estoque multi-filial de revenda de tecidos e armarinhos.
- Gateway de pagamento em modo produção real (ambiente estritamente Sandbox).
- Aplicativo mobile nativo em lojas Google Play / App Store (uso de PWA / Web Responsivo).
