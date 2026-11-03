# Prompt Mestre para o Claude (Integração com Lucidchart)
## Geração e Estilização dos 5 Diagramas UML do CosturaOS

> **Como usar:** Copie todo o conteúdo abaixo e cole diretamente na conversa com o **Claude** (que já possui a ferramenta/integração do Lucidchart ativa).

```markdown
Olá, Claude! Você está atuando como Arquiteto de Software e Especialista em Modelagem UML para o projeto acadêmico **CosturaOS** na disciplina de **Engenharia de Software (UFERSA 2026.2)**.

O Tech Lead e Arquiteto do projeto é **Guilherme Silva Aguiar (Gil)**.

### Seu Objetivo:
Utilizando a sua integração com o **Lucidchart**, crie um documento completo de modelagem estruturado em **5 páginas/abas distintas**, contendo os diagramas oficiais do sistema.

Nome do Documento no Lucidchart: **CosturaOS — Modelagem UML e Banco de Dados (UFERSA 2026.2)**

---

### Diretrizes Visuais e Paleta de Cores:
- **Bordas e Nós Principais:** Azul Marinho (`#1E3A8A`) e Azul Primário (`#2563EB`).
- **Fundo de Fronteira do Sistema:** Cinza Neutro Suave (`#F8FAFC`) com borda arredondada.
- **Nós de Atendimento / Sucesso / Cliente:** Verde Claro (`#DCFCE7`) com borda verde (`#16A34A`).
- **Nós de Triagem / Alertas / Sandbox:** Âmbar / Laranja Suave (`#FEF3C7`) com borda (`#D97706`).
- **Conectores:** Linhas ortogonais limpas, sem sobreposições desnecessárias, com rótulos legíveis.

---

### Estrutura das 5 Páginas a Criar no Lucidchart:

#### 📄 PÁGINA 1: Diagrama de Casos de Uso (UCD)
- **Título da Página:** `1. Casos de Uso`
- **Atores:**
  - `Atendente / Técnico (Oficina)` [Humano]
  - `Cliente Final` [Humano]
  - `Gateway Sandbox (Mercado Pago)` [Sistema Externo]
- **Fronteira do Sistema:** `Sistema CosturaOS`
- **Casos de Uso e Relações:**
  - `CSU01: Cadastrar / Buscar Cliente`
  - `CSU02: Cadastrar Máquina`
  - `CSU03: Registrar Checklist Acessórios`
  - `CSU04: Abrir OS e Triar Tempo (40min vs 4h)` [Destaque Azul]
  - `CSU05: Gerenciar Fila de Bancada`
  - `CSU06: Emitir Laudo e Orçamento`
  - `CSU07: Disparar Orçamento via WhatsApp` [Destaque Verde]
  - `CSU08: Consultar Status de OS (Portal Público Web)` [Destaque Verde]
  - `CSU09: Registrar Pagamento (Dinheiro / PIX / Cartão)` [Destaque Âmbar]
  - `CSU10: Emitir Termo de Garantia 90d`
  - `CSU11: Registrar Entrega e Conferir Devolução`
  - **Relacionamentos:**
    - `CSU04` inclui (`<<include>>`) `CSU01`, `CSU02` e `CSU03`.
    - `CSU07` estende (`<<extend>>`) `CSU06` (seta tracejada saindo de CSU07 e apontando para CSU06).
    - `CSU09` estende (`<<extend>>`) `CSU11`, com a condição `[OS reparada]`.
    - `CSU10` estende (`<<extend>>`) `CSU11`, com a condição `[OS reparada e quitada]`.
    - Ator Técnico conecta a: CSU01, CSU02, CSU03, CSU04, CSU05, CSU06, CSU07, CSU09, CSU10, CSU11.
    - Ator Cliente conecta a: CSU08 e recebe CSU07.
    - CSU09 conecta a: Gateway Sandbox (só nos pagamentos por PIX e cartão).

*Código PlantUML de Referência:*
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

---

#### 📄 PÁGINA 2: Diagrama de Classes de Domínio (DCD)
- **Título da Página:** `2. Diagrama de Classes`
- **Classes a Inserir com Atributos, Métodos e Multiplicidades:**
  - `Cliente` (1) possui `Equipamento` (0..*)
  - `Cliente` (1) solicita `OrdemServico` (0..*)
  - `Equipamento` (1) é objeto de `OrdemServico` (0..*)
  - `OrdemServico` (1) compõe `ChecklistAcessorios` (1) [Composição forte]
  - `OrdemServico` (1) compõe `ItemServicoPeca` (0..*) [Composição forte]
  - `OrdemServico` (1) registra `HistoricoStatus` (1..*)
  - `OrdemServico` (1) liquida `Pagamento` (0..*)

*Código PlantUML de Referência:*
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

#### 📄 PÁGINA 3: Diagrama de Transição de Estados (State Machine)
- **Título da Página:** `3. Máquina de Estados da OS`
- **Fluxo:**
  - `[*] ➔ Recebida` [Gatilho: Checklist conferido no balcão]
  - `Recebida ➔ EmDiagnostico` [Técnico inicia averiguação]
  - `EmDiagnostico ➔ AguardandoAprovacao` [Laudo e orçamento gerados]
  - `AguardandoAprovacao ➔ EmBancada` [Cliente aprova via WhatsApp/balcão]
  - `AguardandoAprovacao ➔ Recusada` [Cliente não autoriza]
  - Sub-estado dentro de `EmBancada`:
    - `ExecutandoReparo ➔ AguardandoPeca`
    - `AguardandoPeca ➔ ExecutandoReparo`
    - `ExecutandoReparo ➔ Concluído`
  - `EmBancada ➔ Pronta` [Máquina regulada e testada; aviso WhatsApp disparado]
  - `Pronta ➔ Entregue` [Checklist de devolução conferido e OS quitada em dinheiro, PIX ou cartão] / emitir Termo de Garantia de 90 dias
  - `Recusada ➔ Entregue` [Checklist de devolução conferido] — retirada sem conserto e sem termo de garantia
  - `Entregue ➔ [*]`

*Código PlantUML de Referência:*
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

#### 📄 PÁGINA 4: Diagrama de Sequência (Abertura de OS e WhatsApp)
- **Título da Página:** `4. Diagrama de Sequência`
- **Linhas de Vida (Participants):**
  - `Atendente / Técnico` (Actor)
  - `Interface CosturaOS (Web / Desktop Tauri)`
  - `Backend Core (TypeScript API)`
  - `PostgreSQL (Supabase)` (Database)
  - `WhatsApp do Operador (link wa.me)` (Participant). Não há API de mensageria nem confirmação automática de envio (ADR-004).

*Código PlantUML de Referência:*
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

#### 📄 PÁGINA 5: Diagrama Entidade-Relacionamento (DER Lógico)
- **Título da Página:** `5. DER Lógico`
- **Entidades com PKs, FKs e Tipos:**
  - `CLIENTE`
  - `EQUIPAMENTO`
  - `ORDEM_SERVICO`
  - `CHECKLIST_ACESSORIOS` (1:1 com `ORDEM_SERVICO`)
  - `ITEM_SERVICO_PECA` (0..N com `ORDEM_SERVICO`)
  - `HISTORICO_STATUS` (1:N com `ORDEM_SERVICO`)
  - `PAGAMENTO` (1:N com `ORDEM_SERVICO`)

*Código PlantUML de Referência:*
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

### Ação Esperada:
Por favor, gere e organize os 5 diagramas nas abas correspondentes no documento do Lucidchart, formate as cores conforme a paleta e me envie o link de visualização e edição direta do Lucidchart!
```
