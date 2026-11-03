---
title: "CosturaOS"
subtitle: "Roteiro de falas da apresentação"
author:
  - "Guilherme Silva Aguiar · João Victor Ferreira da Silva · Lucas Assis da Costa Pereira"
  - "Anderson da Cruz Almeida · Roniere Freire de Oliveira Junior"
date: "Universidade Federal Rural do Semi-Árido (UFERSA) · Engenharia de Software 2026.2 · Apresentação dos documentos"
lang: pt-BR
---

# Como usar este roteiro {-}

A apresentação tem **7 slides** e dura cerca de **10 minutos**. Cada slide tem uma página neste roteiro com:

- **Quem apresenta e quanto tempo:** uma sugestão, de acordo com a função de cada um no projeto. A equipe pode trocar.
- **O que está na tela:** para quem fala saber o que a turma está vendo.
- **Fala:** um texto para guiar. Não precisa decorar palavra por palavra.
- **Não pode faltar:** os pontos que precisam ser ditos, mesmo que com outras palavras.

No fim há uma lista de **perguntas que podem surgir**, com uma resposta curta para cada uma.

## Divisão sugerida {-}

| Slide | Tema                        | Quem apresenta (sugestão) | Por quê                                   | Tempo (min)   |
|-------|-----------------------------|---------------------------|-------------------------------------------|---------------|
| 1     | Capa                        | Guilherme                 | Tech Lead: abre e apresenta a equipe      | 0:30          |
| 2     | Visão e escopo              | Roniere                   | Representa o cliente e conhece a oficina  | 1:30          |
| 3     | Levantamento de requisitos  | Lucas                     | Responsável pelas regras de negócio       | 1:30          |
| 4     | Casos de uso                | João Victor               | Responsável pelas telas e fluxos de uso   | 2:00          |
| 5     | Diagrama de classes         | Anderson                  | Responsável pelo fluxo da OS              | 1:30          |
| 6     | DER                         | Guilherme                 | Responsável pelo banco de dados           | 1:30          |
| 7     | Encerramento                | Guilherme                 | Fecha e abre para perguntas               | 0:30          |

**Total:** cerca de 9 min 30 s, mais as perguntas.

# Slide 1 — Capa {-}

**Quem apresenta:** Guilherme · **Tempo:** 30 s

**O que está na tela:** a logo da UFERSA, o nome CosturaOS, a frase "Sistema de ordens de serviço para uma oficina de máquinas de costura e de bordar" e o nome dos cinco integrantes.

**Fala:**

> Olá, professora e turma. Nós somos a equipe do CosturaOS: Guilherme, João Victor, Lucas, Anderson e Roniere.
>
> O CosturaOS é um sistema de ordens de serviço para uma oficina de conserto de máquinas de costura e de bordar. É uma oficina real: pertence ao pai do Roniere, que faz parte da equipe e representa o cliente.
>
> Hoje vamos mostrar os cinco documentos da entrega: visão e escopo, levantamento de requisitos, casos de uso, diagrama de classes e o DER.

**Não pode faltar:**

- A oficina é real, do pai do Roniere.
- Os cinco documentos que serão apresentados.

# Slide 2 — Visão e escopo {-}

**Quem apresenta:** Roniere · **Tempo:** 1 min 30 s

**O que está na tela:** o problema em uma linha; quatro objetivos com meta (100% das OS com checklist, −70% de interrupções no balcão, orçamento em 1 clique e garantia de 90 dias); e o que está dentro e fora do escopo.

**Fala:**

> O primeiro documento é a visão e escopo. Ele responde três perguntas: qual é o problema, o que queremos alcançar e até onde o sistema vai.
>
> O problema: a oficina conserta máquinas de costura e de bordar, e todo o controle é feito em papel. O cliente deixa pedal, cabo e bastidor, e na devolução falta coisa; a bancada lota sem controle; e os clientes ligam toda hora para saber se a máquina ficou pronta.
>
> Os objetivos têm meta medível. Abrir 100% das ordens de serviço com checklist de acessórios. Reduzir em pelo menos 70% as interrupções no balcão, com o portal de consulta. Mandar o orçamento pelo WhatsApp com um clique. E emitir o termo de garantia de 90 dias em toda entrega com reparo, como manda o Código de Defesa do Consumidor.
>
> Embaixo está o escopo. Dentro: clientes, máquinas, checklist, OS com triagem, bancada, orçamento, WhatsApp, portal, pagamento e garantia. Fora: nota fiscal, controle de estoque, pagamento real (usamos só o Sandbox do Mercado Pago) e app nas lojas. Deixar isso claro evita prometer o que não vamos entregar.

**Não pode faltar:**

- O problema: controle em papel, acessórios perdidos e interrupções no balcão.
- Os objetivos têm meta medível.
- O que fica fora do escopo, e por quê.

# Slide 3 — Levantamento de requisitos {-}

**Quem apresenta:** Lucas · **Tempo:** 1 min 30 s

**O que está na tela:** a origem dos requisitos (entrevista de 29/09/2026), os números 14 requisitos funcionais, 6 não funcionais e 8 regras de negócio, e as três regras principais (RN01, RN02 e RN06).

**Fala:**

> O segundo documento é o levantamento de requisitos. A fonte foi uma entrevista estruturada com o Roniere, que conhece a rotina da oficina, feita em 29 de setembro. Perguntamos como é o controle hoje, como a máquina é identificada, o que trava a bancada, como funcionam o orçamento, as peças, o pagamento e a garantia.
>
> Disso saíram 14 requisitos funcionais, que dizem o que o sistema faz, por exemplo abrir OS e triar o tempo. Saíram também 6 requisitos não funcionais, que dizem como ele deve se comportar: desempenho, segurança, usabilidade. E 8 regras de negócio, que são as regras da oficina.
>
> Três regras resumem o sistema: a OS não avança sem o checklist de acessórios; toda OS é classificada como rápida ou complexa; e a garantia de 90 dias vale só para serviço concluído e pago.
>
> No documento, uma tabela de rastreabilidade liga cada requisito ao caso de uso que o atende.

**Não pode faltar:**

- A técnica de levantamento: entrevista estruturada com o representante do cliente.
- A diferença entre requisito funcional, não funcional e regra de negócio.
- A rastreabilidade entre requisitos e casos de uso.

# Slide 4 — Casos de uso {-}

**Quem apresenta:** João Victor · **Tempo:** 2 min

**O que está na tela:** o diagrama de casos de uso (UML), os números 3 atores e 11 casos de uso, e a explicação de «include» e «extend».

**Fala:**

> O terceiro documento são os casos de uso, com o diagrama UML e a especificação de cada um.
>
> São três atores. O Atendente ou Técnico, que opera o sistema na oficina. O Cliente Final, que consulta a OS no portal e recebe as mensagens pelo WhatsApp. E o Mercado Pago, um sistema externo que entra só nos pagamentos por PIX e cartão.
>
> São 11 casos de uso. O centro é o CSU04, abrir OS e triar tempo, em destaque. As setas tracejadas mostram dois tipos de relação. O include é obrigatório: toda abertura de OS passa por cliente, máquina e checklist. O extend é opcional: o envio pelo WhatsApp estende o orçamento, e o pagamento e a garantia estendem a entrega só quando a máquina foi reparada.
>
> No documento, cada caso de uso tem a especificação completa: objetivo, fluxo principal, fluxos alternativos e pós-condição.

**Não pode faltar:**

- Os três atores e o papel de cada um.
- A diferença entre «include» (sempre) e «extend» (opcional).
- Que o documento traz a especificação textual dos 11 casos de uso.

# Slide 5 — Diagrama de classes {-}

**Quem apresenta:** Anderson · **Tempo:** 1 min 30 s

**O que está na tela:** o diagrama de classes (UML) com 7 classes, a OrdemServico no centro e a explicação da composição (◆).

**Fala:**

> O quarto documento é o diagrama de classes, também em UML. São 7 classes de domínio, e a principal é a OrdemServico, no centro. Ela guarda o status, a triagem de tempo, o defeito e os valores, e tem as operações de triar, atualizar o status, calcular o total e emitir a garantia.
>
> Em volta dela: o Cliente, que possui equipamentos e solicita ordens de serviço; o Equipamento, que é o objeto da OS; o HistoricoStatus, que registra cada mudança de status; e o Pagamento.
>
> Os losangos cheios indicam composição: o checklist de acessórios e os itens do orçamento não existem sem a OS. Se a OS for apagada, eles somem junto. Os números nas pontas são as multiplicidades, por exemplo: um cliente pode ter zero ou muitas ordens de serviço.

**Não pode faltar:**

- A OrdemServico é a classe central.
- O que significa a composição (◆).
- Como ler as multiplicidades (1, 0..*, 1..*).

# Slide 6 — Diagrama Entidade-Relacionamento {-}

**Quem apresenta:** Guilherme · **Tempo:** 1 min 30 s

**O que está na tela:** o DER com 7 tabelas, chaves primárias e estrangeiras, e a notação pé de galinha.

**Fala:**

> O quinto documento é o DER, que mostra como os dados ficam no banco PostgreSQL. São 7 tabelas, com os mesmos nomes do script do banco.
>
> Cada tabela tem uma chave primária, o id. As chaves estrangeiras fazem as ligações: um cliente tem várias máquinas e várias ordens de serviço, e cada OS tem seus itens, seu histórico e seus pagamentos.
>
> A notação é a de pé de galinha. Os dois traços querem dizer exatamente um; o círculo com o pé de galinha quer dizer zero ou muitos. O checklist é a única relação um para um: cada OS tem exatamente uma ficha de acessórios.
>
> No slide aparecem só as colunas principais, para ficar legível. O documento traz o dicionário de dados completo, com todas as colunas, tipos e o que é obrigatório.

**Não pode faltar:**

- A diferença entre chave primária (PK) e chave estrangeira (FK).
- Como ler o pé de galinha.
- Que o dicionário de dados completo está no documento.

# Slide 7 — Encerramento {-}

**Quem apresenta:** Guilherme · **Tempo:** 30 s

**O que está na tela:** "Obrigado! Perguntas?" e a lista dos cinco documentos.

**Fala:**

> Esses foram os cinco documentos do CosturaOS: visão e escopo, levantamento de requisitos, casos de uso, diagrama de classes e o DER. Eles são a base da implementação, que começa agora na Unidade III.
>
> Obrigado pela atenção. Ficamos à disposição para perguntas.

**Não pode faltar:**

- Retomar os cinco documentos em uma frase.
- Abrir para perguntas.

# Perguntas que podem surgir {-}

| Pergunta | Resposta curta |
|----------|----------------|
| Como vocês levantaram os requisitos? | Com uma entrevista estruturada, em 29/09/2026, com o Roniere, representante do cliente, e com a análise do controle atual em papel. |
| Qual a diferença entre requisito funcional e não funcional? | O funcional diz **o que** o sistema faz (abrir OS). O não funcional diz **como** ele deve funcionar (rápido, seguro, responsivo). |
| Qual a diferença entre «include» e «extend»? | O include sempre acontece junto com o caso base. O extend é opcional e só acontece numa condição. |
| Por que o diagrama de casos de uso e a especificação são separados? | O diagrama mostra quem usa e o que faz. A especificação mostra o passo a passo e as regras de cada caso. |
| Qual a diferença entre o diagrama de classes e o DER? | O de classes modela o domínio: objetos, operações e composição. O DER mostra como os dados ficam guardados nas tabelas do banco. |
| Por que o checklist é 1 para 1 com a OS? | Cada OS tem exatamente uma ficha de acessórios, conferida na entrada e de novo na devolução. |
| Por que não tem pagamento real? | É um projeto acadêmico. O Sandbox do Mercado Pago simula PIX e cartão sem movimentar dinheiro. O pagamento em dinheiro é registrado direto no balcão. |
| Por que o WhatsApp é por link e não pela API oficial? | A API oficial exige CNPJ verificado e cobra por mensagem. O link `wa.me` abre a conversa com a mensagem pronta, sem custo. |
| Como a consulta pública protege os dados do cliente? | Exige o número da OS e os 4 últimos dígitos do celular, limita as tentativas e responde com mensagem genérica. O banco só libera os dados para operadores autenticados. |
| Por que a garantia é de 90 dias? | É o prazo do Código de Defesa do Consumidor (art. 26, II) para serviços e produtos duráveis. |
