# Blueprints e Códigos Prontos para o Lucidchart — CosturaOS
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Responsável:** Guilherme Silva Aguiar (Tech Lead / Arquiteto)  
> **Objetivo:** Fornecer os códigos e roteiros exatos para gerar ou montar os diagramas UML diretamente no **Lucidchart**.

---

## 💡 Como importar código diretamente no Lucidchart (Geração Automática)

O Lucidchart possui um recurso nativo de importação rápida:
1. No menu superior do Lucidchart, vá em: **Inserir** ➔ **Marcação** (ou no painel esquerdo: **Mais formas** ➔ marque **UML** / **PlantUML** / **Mermaid**).
2. Cole o código do bloco correspondente abaixo.
3. Clique em **Inserir Diagrama** ou **Gerar**. O Lucidchart desenhará todos os nós, atores, conexões e textos editáveis no canvas!

---

## 1. Diagrama de Casos de Uso UML

### 1.1 Código PlantUML para o Lucidchart

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam roundcorner 10
skinparam shadowing false
skinparam handwritten false

actor "Atendente / Técnico\n(Oficina)" as Tecnico
actor "Cliente Final" as Cliente
actor "Gateway Sandbox\n(Mercado Pago)" as Gateway <<service>>

rectangle "Sistema CosturaOS" {
  usecase "CSU01: Cadastrar / Buscar Cliente" as UC01
  usecase "CSU02: Cadastrar Máquina" as UC02
  usecase "CSU03: Registrar Checklist Acessórios" as UC03
  usecase "CSU04: Abrir OS e Triar Tempo\n(40min vs 4h)" as UC04 #AliceBlue
  usecase "CSU05: Gerenciar Fila de Bancada" as UC05
  usecase "CSU06: Emitir Laudo e Orçamento" as UC06
  usecase "CSU07: Disparar Orçamento via WhatsApp" as UC07 #Honeydew
  usecase "CSU08: Consultar Status de OS\n(Portal Público Web)" as UC08 #Honeydew
  usecase "CSU09: Registrar Pagamento\n(Dinheiro / PIX / Cartão)" as UC09
  usecase "CSU10: Emitir Termo de Garantia 90d" as UC10
  usecase "CSU11: Registrar Entrega e\nConferir Devolução" as UC11
}

Tecnico --> UC01
Tecnico --> UC02
Tecnico --> UC03
Tecnico --> UC04
Tecnico --> UC05
Tecnico --> UC06
Tecnico --> UC07
Tecnico --> UC09
Tecnico --> UC10
Tecnico --> UC11

Cliente --> UC08
Cliente ..> UC07 : <<recebe>>

UC09 --> Gateway : PIX / Cartão

UC04 ..> UC01 : <<include>>
UC04 ..> UC02 : <<include>>
UC04 ..> UC03 : <<include>>
UC06 <.. UC07 : <<extend>>
UC11 <.. UC09 : <<extend>>\n[OS reparada]
UC11 <.. UC10 : <<extend>>\n[OS reparada e quitada]
@enduml
```

### 1.2 Dicas de Estilização no Lucidchart:
- **Cor do Retângulo do Sistema:** Borda azul marinho (`#1E3A8A`), fundo cinza claro (`#F8FAFC`).
- **Casos de Uso Críticos:** Pinte o `CSU04 (Abrir OS)` com preenchimento azul suave e os casos voltados ao cliente (`CSU07` e `CSU08`) com verde suave (`#DCFCE7`).

---

## 2. Diagrama de Classes de Domínio UML

### 2.1 Código PlantUML para o Lucidchart

```plantuml
@startuml
skinparam classAttributeIconSize 0
skinparam classFontStyle bold
skinparam roundcorner 5

class Cliente {
  + id: UUID
  + nome: String
  + telefone: String
  + whatsapp: String
  + cpfCnpj: String
  + endereco: String
  + criadoEm: DateTime
  --
  + cadastrar(): void
  + atualizar(): void
  + listarEquipamentos(): List<Equipamento>
  + buscarPorTelefone(tel: String): Cliente
}

class Equipamento {
  + id: UUID
  + clienteId: UUID
  + tipo: TipoMaquina
  + marca: String
  + modelo: String
  + numeroSerie: String
  + estadoConservacao: String
  --
  + vincularCliente(c: Cliente): void
  + obterHistoricoOS(): List<OrdemServico>
}

class ChecklistAcessorios {
  + id: UUID
  + ordemServicoId: UUID
  + pedalEletrico: Boolean
  + caboForca: Boolean
  + caixaBobina: Boolean
  + qtdBobinas: Integer
  + calcadorInstalado: Boolean
  + calcadoresAdicionais: String
  + bastidoresBordar: String
  + outrosItens: String
  --
  + conferirEntrada(): void
  + conferirDevolucao(): Boolean
  + gerarRelatorioPerifericos(): String
}

class OrdemServico {
  + id: UUID
  + numeroOS: String
  + clienteId: UUID
  + equipamentoId: UUID
  + status: StatusOS
  + classificacaoTempo: TipoTempo
  + defeitoRelatado: String
  + laudoTecnico: String
  + dataEntrada: DateTime
  + previsaoEntrega: DateTime
  + dataConclusao: DateTime
  + valorTotal: Decimal
  --
  + abrirOS(c, eq, check, tempo): OrdemServico
  + triarComplexidade(t: TipoTempo): void
  + adicionarItem(item: ItemServicoPeca): void
  + atualizarStatus(novoStatus: StatusOS): void
  + calcularTotal(): Decimal
  + emitirTermoGarantia(): Documento
}

class ItemServicoPeca {
  + id: UUID
  + ordemServicoId: UUID
  + tipo: TipoItem
  + descricao: String
  + quantidade: Integer
  + valorUnitario: Decimal
  + subtotal: Decimal
  --
  + calcularSubtotal(): Decimal
}

class HistoricoStatus {
  + id: UUID
  + ordemServicoId: UUID
  + statusAnterior: StatusOS
  + statusNovo: StatusOS
  + observacao: String
  + dataMudanca: DateTime
  + responsavel: String
  --
  + registrarTransicao(): void
}

class Pagamento {
  + id: UUID
  + ordemServicoId: UUID
  + metodo: MetodoPagamento
  + status: StatusPagamento
  + idGatewaySandbox: String
  + valor: Decimal
  + dataPagamento: DateTime
  --
  + gerarPixSandbox(): String
  + confirmarRecebimento(): void
}

Cliente "1" -- "0..*" Equipamento : possui >
Cliente "1" -- "0..*" OrdemServico : solicita >
Equipamento "1" -- "0..*" OrdemServico : objeto da >
OrdemServico "1" *-- "1" ChecklistAcessorios : contém
OrdemServico "1" *-- "0..*" ItemServicoPeca : discrimina
OrdemServico "1" -- "1..*" HistoricoStatus : registra >
OrdemServico "1" -- "0..*" Pagamento : liquida >

@enduml
```

---

## 3. Diagrama de Sequência UML: Abertura de OS e Disparo WhatsApp

### 3.1 Código PlantUML para o Lucidchart

```plantuml
@startuml
autonumber
actor "Atendente / Técnico\n(Oficina)" as User
participant "Interface CosturaOS\n(Web / Desktop Tauri)" as UI
participant "Backend Core\n(TypeScript API)" as API
database "PostgreSQL\n(Supabase)" as DB
participant "WhatsApp do Operador\n(link wa.me)" as WPP

User -> UI: Informa telefone do cliente e dados da máquina
activate UI
UI -> API: POST /clientes/busca-ou-cria
activate API
API -> DB: SELECT / INSERT cliente
DB --> API: Retorna Cliente (id, nome, whatsapp)
API --> UI: Dados do Cliente confirmados
deactivate API

User -> UI: Preenche Checklist de Acessórios (pedal, calcador, bastidor)
User -> UI: Seleciona Complexidade (Rápido ~40min vs Complexo ~4h)
User -> UI: Clica em "Abrir Ordem de Serviço"

UI -> API: POST /ordens-servico {clienteId, dadosEq, checklist, tempo}
activate API
group Transação única
  API -> DB: SELECT / INSERT INTO EQUIPAMENTO (por número de série)
  API -> DB: INSERT INTO ORDEM_SERVICO
  API -> DB: INSERT INTO CHECKLIST_ACESSORIOS
  API -> DB: INSERT INTO HISTORICO_STATUS ('Recebida')
  DB --> API: Retorna OS criada (ex: OS-2026-0042)
end
API --> UI: Confirmação com número de OS
deactivate API

UI -> UI: Monta link wa.me com o Comprovante Digital de Entrada
UI -> WPP: Abre o WhatsApp com a mensagem preenchida
activate WPP
User -> WPP: Confirma o envio ao cliente
deactivate WPP

UI --> User: Exibe card no Painel Kanban de Bancada
deactivate UI
@enduml
```

---

## 4. Diagrama de Transição de Estados da OS (Máquina de Estados UML)

### 4.1 Código PlantUML para o Lucidchart

```plantuml
@startuml
skinparam roundcorner 10
skinparam state {
  BackgroundColor LightYellow
  BorderColor DarkOrange
}

[*] --> Recebida : Equipamento recebido no balcão\n[Checklist de acessórios conferido]

Recebida --> EmDiagnostico : Técnico aloca na bancada
EmDiagnostico --> AguardandoAprovacao : Laudo e orçamento elaborados

AguardandoAprovacao --> EmBancada : Orçamento aprovado pelo cliente\n[Disparo via WhatsApp]
AguardandoAprovacao --> Recusada : Orçamento reprovado

state EmBancada {
  [*] --> ExecutandoReparo
  ExecutandoReparo --> AguardandoPeca : Peça indisponível no estoque
  AguardandoPeca --> ExecutandoReparo : Peça entregue à oficina
  ExecutandoReparo --> [*] : Testes e calibração OK
}

EmBancada --> Pronta : Equipamento pronto para retirada\n[Aviso WhatsApp disparado]
Recusada --> Entregue : Cliente retira sem reparo\n[checklist de devolução conferido]
Pronta --> Entregue : Cliente retira\n[checklist de devolução conferido e OS quitada]\n/ emitir Termo de Garantia (90 dias)

Entregue --> [*]
@enduml
```

---

## 5. Diagrama Entidade-Relacionamento (DER Lógico)

### 5.1 Código PlantUML para o Lucidchart (ERD)

```plantuml
@startuml
hide methods
hide stereotypes

entity "clientes" as c {
  * id : UUID <<PK>>
  --
  * nome : VARCHAR(150)
  * telefone : VARCHAR(20)
  * whatsapp : VARCHAR(20)
  cpf_cnpj : VARCHAR(20)
  endereco : TEXT
  * criado_em : TIMESTAMPTZ
  * atualizado_em : TIMESTAMPTZ
}

entity "equipamentos" as eq {
  * id : UUID <<PK>>
  --
  * cliente_id : UUID <<FK>>
  * tipo_maquina : VARCHAR(50)
  * marca : VARCHAR(80)
  * modelo : VARCHAR(80)
  numero_serie : VARCHAR(100)
  estado_conservacao : TEXT
  * criado_em : TIMESTAMPTZ
}

entity "ordens_servico" as os {
  * id : UUID <<PK>>
  --
  * numero_os : VARCHAR(30) <<UK>>
  * cliente_id : UUID <<FK>>
  * equipamento_id : UUID <<FK>>
  * status : VARCHAR(30)
  * classificacao_tempo : VARCHAR(30)
  * defeito_relatado : TEXT
  laudo_tecnico : TEXT
  * data_entrada : TIMESTAMPTZ
  previsao_entrega : TIMESTAMPTZ
  data_conclusao : TIMESTAMPTZ
  * valor_servicos : NUMERIC(10,2)
  * valor_pecas : NUMERIC(10,2)
  * valor_desconto : NUMERIC(10,2)
  * valor_total : NUMERIC(10,2)
  * atualizado_em : TIMESTAMPTZ
}

entity "checklists_acessorios" as ch {
  * id : UUID <<PK>>
  --
  * ordem_servico_id : UUID <<FK, UK>>
  * pedal_eletrico : BOOLEAN
  * cabo_forca : BOOLEAN
  * caixa_bobina : BOOLEAN
  * quantidade_bobinas : INT
  * calcador_instalado : BOOLEAN
  calcadores_adicionais : TEXT
  bastidores_bordar : TEXT
  outros_itens : TEXT
  * conferido_entrada_em : TIMESTAMPTZ
  conferido_devolucao_em : TIMESTAMPTZ
}

entity "itens_servico_peca" as it {
  * id : UUID <<PK>>
  --
  * ordem_servico_id : UUID <<FK>>
  * tipo : VARCHAR(20)
  * descricao : VARCHAR(150)
  * quantidade : INT
  * valor_unitario : NUMERIC(10,2)
  * subtotal : NUMERIC(10,2)
}

entity "historico_status" as hs {
  * id : UUID <<PK>>
  --
  * ordem_servico_id : UUID <<FK>>
  status_anterior : VARCHAR(30)
  * status_novo : VARCHAR(30)
  observacao : TEXT
  * responsavel : VARCHAR(100)
  * data_mudanca : TIMESTAMPTZ
}

entity "pagamentos" as pg {
  * id : UUID <<PK>>
  --
  * ordem_servico_id : UUID <<FK>>
  * metodo : VARCHAR(30)
  * status : VARCHAR(30)
  id_gateway_sandbox : VARCHAR(100)
  * valor : NUMERIC(10,2)
  * data_pagamento : TIMESTAMPTZ
}

c ||..o{ eq : "possui"
c ||..o{ os : "solicita"
eq ||..o{ os : "vincula"
os ||..|| ch : "registra"
os ||..o{ it : "discrimina"
os ||..|{ hs : "audita"
os ||..o{ pg : "gera"
@enduml
```

---

## 🎯 Roteiro Prático para Montar no Lucidchart:

1. **Abra o Lucidchart** e crie um novo documento em branco.
2. Ative as bibliotecas de formas na barra lateral esquerda clicando em **"+ Formas"**:
   - Marque: **UML de Casos de Uso**, **UML de Classes**, **UML de Sequência**, **Diagrama de Relação de Entidades (ERD)**.
3. Se quiser gerar automaticamente em 5 segundos:
   - Clique em **Inserir** ➔ **Marcação** ➔ Selecione **PlantUML**.
   - Cole o código do diagrama desejado e clique em **Inserir**.
4. Ajuste as cores para a paleta oficial do projeto:
   - **Títulos e bordas:** Azul Marinho (`#1E3A8A`) e Azul Primário (`#2563EB`).
   - **Destaques de sucesso/cliente:** Verde Esmeralda (`#16A34A` / `#DCFCE7`).
   - **Alertas e triagem:** Âmbar / Laranja (`#D97706` / `#FEF3C7`).
5. **Exportação:** No Lucidchart, clique em **Arquivo ➔ Exportar ➔ PDF** (ou PNG transparente) para anexar aos slides da apresentação e aos relatórios!
