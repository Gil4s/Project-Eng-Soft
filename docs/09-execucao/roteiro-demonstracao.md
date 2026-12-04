# Roteiro de demonstração ao vivo (8 requisitos)

Base: CosturaOS 1.4.0 e portal web. Validado em 01/12/2026.

Todos os itens são requisitos funcionais demonstrados no próprio sistema. Os códigos RF vêm da análise inicial, mas a demonstração segue o que foi entregue, que em alguns pontos mudou em relação ao texto original.

## Divisão sugerida

| Apresentador | Requisitos | Observação |
| --- | --- | --- |
| 1 | RF02 e RF05 | Para na parte de acessórios, com a janela aberta |
| 2 | RF04 e RF07 | Continua na mesma janela |
| 3 | RF08 e RF09 | |
| 4 | RF11 e RF13 | RF11 usa o celular e vem antes do RF13 |

A ordem importa. O RF13 entrega a OS-2026-9001, que o RF11 consulta ainda como pronta.

## Antes de começar

1. Abra o CosturaOS instalado, confira a internet e entre com a conta da oficina.
2. Na barra do topo, clique em **Simulador** e depois em **Apagar e montar cenário**. Isso apaga clientes, máquinas e pedidos e recria os dados de demonstração.
3. Confira a Bancada: 9004, 9006 e 9007 em Entrada e Orçamento, 9003 em Em Conserto, 9005 em Aguardando Peça e 9001 em Pronta.
4. No celular, abra `https://costuraos-portal.vercel.app`.
5. Depois do ensaio, repita o passo 2. Sem isso, as OS aparecem já alteradas e a oficina pode chegar ao limite de máquinas.

## 1. RF02: Cadastro de clientes

1. Clique em **Clientes**.
2. No campo de busca, digite `Maria` e mostre o resultado. Apague a busca.
3. Clique em **Novo cliente**.
4. Preencha **Nome completo** (`Joana Pereira`) e **Celular com DDD (WhatsApp)** (`84999990000`). CPF/CNPJ e Endereço são opcionais.
5. Clique em **Salvar cliente** e mostre o nome na lista.
6. Feche o painel no **X** vermelho.

Fala: o cadastro é o ponto de partida de toda ordem de serviço, e a busca aceita nome, celular ou CPF/CNPJ.

## 2. RF05: Abertura da ordem de serviço

1. Na **Bancada**, clique em **Abrir Serviço**.
2. Em **Cliente**, escolha **Maria do Carmo Silva**. A **Máquina do cliente** é preenchida sozinha.
3. Em **Serviço do catálogo**, escolha **Regulagem de ponto e tensão**. Mostre o valor, a duração e a **Previsão de entrega** sugerida.
4. Em **Defeito relatado pelo cliente**, digite `Pulando ponto`.
5. **Não feche a janela.** Passe a vez.

Fala: o serviço do catálogo define se o reparo é rápido (40 min) ou complexo (4 h) e quanto tempo ele ocupa na bancada.

## 3. RF04: Checklist de acessórios

1. Na mesma janela, vá até **3. Acessórios**.
2. Marque **A máquina veio com acessórios**.
3. Em **Descreva os acessórios**, digite `Pedal e cabo de força`.
4. Marque **Cliente aprovou o orçamento**. Sem isso o pedido não é aberto.
5. Clique em **Abrir Serviço**.
6. Mostre o número da OS gerado e as opções **Imprimir etiqueta de balcão** e **Enviar comprovante no WhatsApp**. Não é preciso imprimir nem enviar.
7. Clique em **Concluir**. A nova OS aparece em **Em Conserto**.

Fala: o que entrou fica registrado e é conferido na devolução, o que aparece no último requisito.

## 4. RF07: Mudança de status na bancada

1. Arraste a **OS-2026-9004** para a coluna **Pronta**. O sistema recusa: `Falta o orçamento. Use o botão do cartão.`
2. Arraste a **OS-2026-9003** de **Em Conserto** para **Pronta**.
3. Na janela **Avisar cliente da retirada**, clique em **Copiar mensagem** e depois em **Fechar**.
4. Clique em **Pedidos**, selecione a **OS-2026-9003** e abra **Movimentações**.
5. Feche o painel no **X**.

Se o arraste falhar, use o botão **Marcar pronta** do cartão.

Fala: o sistema só permite mudanças de status válidas e guarda o histórico de cada uma.

## 5. RF08: Agenda e capacidade da bancada

1. Clique no botão redondo **Agenda**, no centro do topo.
2. Mostre as cores dos dias (quanto mais forte, mais ocupado) e o painel **Próximas entregas**.
3. Clique no dia de **hoje**. Mostre os pedidos, as horas ocupadas sobre a capacidade e o botão **Abrir Serviço para este dia**.
4. Clique em **Fechar** e feche o painel no **X**.

Fala: a agenda soma a duração dos serviços e mostra se ainda cabe trabalho no dia.

## 6. RF09: Laudo e orçamento

1. Clique em **Pedidos** e selecione a **OS-2026-9007** (aguardando aprovação).
2. Role até **Laudo técnico** e mostre o texto e os itens de serviço e peça.
3. Altere a quantidade ou o valor de um item e preencha **Desconto (R$)** com `10`. Mostre o total mudando.
4. Clique em **Salvar alterações**.
5. Clique em **Cliente aprovou**. O botão só é liberado depois de salvar. A OS passa para a bancada.
6. Feche o painel no **X**.

Não prometa envio do orçamento por WhatsApp: esse botão não aparece em Pedidos nesta versão.

## 7. RF11: Portal do cliente (no celular)

1. Em **Número da OS**, digite `OS-2026-9001`.
2. Em **4 últimos dígitos do celular**, digite `1234`.
3. Toque em **Consultar OS**.
4. Mostre a situação **Pronta** e destaque que nome e telefone não aparecem.

Para projetar, abra o mesmo endereço no navegador do computador com a janela estreita.

Fala: o cliente acompanha o serviço sem ligar para a oficina e sem criar conta.

## 8. RF13: Devolução, pagamento e garantia

1. Na **Bancada**, no cartão da **OS-2026-9001**, clique em **Registrar entrega**.
2. Role até **Acessórios registrados na entrada** e clique em **Marcar todos**.
3. Clique em **Confirmar devolução e seguir para pagamento**.
4. Role até **Forma de pagamento**. **Dinheiro** já vem selecionado.
5. Clique em **Confirmar recebimento em dinheiro e emitir garantia**.
6. Mostre o termo de garantia de 90 dias. **Imprimir termo** é opcional; se clicar, cancele a janela de impressão.
7. Clique em **Concluir e voltar à fila**.

Alternativa com PIX de teste: escolha **PIX (Sandbox)**, clique em **Gerar QR Code PIX (Sandbox)** e depois em **Simular confirmação do PIX (Webhook)**. Nenhum dinheiro é movimentado.

Fala: a máquina só sai depois da conferência dos acessórios, e a garantia é emitida junto com a quitação.

## Se algo der errado

- Botão sem resposta imediata: clique uma vez e espere o aviso. Cliques repetidos ou rede instável podem duplicar o pagamento ou deixar o histórico incompleto.
- Dados diferentes do roteiro: rode o **Simulador** de novo. Ele reinicia toda a demonstração, então faça isso apenas entre requisitos.
- Sem internet: o aplicativo e o portal dependem dela. Use as telas dos slides para explicar.
- Painel preso na tela: feche no **X** e abra novamente pelo menu.

## O que foi verificado

| Verificação | Resultado |
| --- | --- |
| Nomes de botões e campos | Conferidos no código; telas principais reproduzidas com dados de demonstração |
| Gravações de RF02, RF04, RF05, RF07, RF09 e RF13 | Executadas em um banco local com as migrações atuais |
| Portal (RF11) | Consulta da OS-2026-9001 testada no ambiente publicado |
| Roteiro completo no aplicativo instalado, com o banco real | **Não executado. Fazer um ensaio antes da apresentação** |
