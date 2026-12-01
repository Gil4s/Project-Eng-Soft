# Novidades do CosturaOS

<!--
Texto exibido ao operador no modal de novidades após atualizar (embutido no aplicativo, funciona
sem internet) e publicado nas notas do canal de atualização (latest.json).
Uma seção por versão, a mais nova no topo, com título exatamente `# X.Y.Z`.
Frases diretas e claras para quem opera o balcão da oficina.
-->

# 1.4.0

O detalhe dos pedidos ficou mais compacto e os cadastros ficaram mais fáceis de distinguir da tela ao fundo.

O que muda:
- Em Novidades, o cabeçalho e o botão Entendi ficam sempre visíveis enquanto você rola as notas.
- A Agenda começa na barra da janela do Windows e a Bancada fica acessível pelo menu.
- Em Pedidos, descrições longas rolam dentro do próprio campo.
- Os formulários ganharam mais contraste e Ajustes abre em uma janela que ocupa menos espaço.
- O cadastro oferece 14 tipos de máquina, incluindo caseadeira, botoneira, travete e quilting.

# 1.3.0

Pedidos e Histórico ganharam mais espaço para consultar o calendário e os dados do serviço.

O que muda:
- O detalhe mostra o mês e o ano da entrada do pedido, com dia da semana, serviço, valor, cliente e situação ao lado.
- Os cartões ganharam uma miniatura da data. Clique no número da OS para copiar. Selecione o restante do cartão para ver o detalhe.
- O Histórico começa pelos pedidos finalizados. Use o filtro para consultar todos os pedidos.
- Cadastre e edite o catálogo em Serviços. Funcionamento da oficina e acesso da equipe ficam em Ajustes.
- A Agenda fica no botão redondo ao centro da barra. Em Máquinas, o proprietário aparece no cadastro e nos detalhes.
- O cartão de atualização ficou mais alto, com as novidades à esquerda, as versões anteriores à direita e o botão de fechar em vermelho.

# 1.2.0

O balcão reúne os cadastros, os pedidos e a agenda sem sair da Bancada.

O que muda:
- Abra Clientes, Máquinas, Pedidos, Histórico e Ajustes em janelas sobre a Bancada. O calendário central abre a Agenda e sinaliza os novos pedidos.
- Em Abrir Serviço, cadastre cliente ou máquina sem perder o formulário, descreva os acessórios e confirme o orçamento. O prazo usa a duração do catálogo.
- Veja o valor de cada serviço na Bancada, em Pedidos e no Histórico. Ao selecionar um serviço, confira os itens, o desconto e os pagamentos.
- Ao marcar um pedido como Pronta, copie a mensagem de retirada. Registre a entrega no painel Pedidos.
- O botão de download fica verde quando o aplicativo está em dia e azul quando chega uma versão. O cartão permite baixar agora ou adiar.
- O login dá mais destaque ao botão Criar conta com convite.

# 1.1.0

Bancada mais fácil de usar e aviso de atualização em formato largo.

O que muda:
- Cartões da bancada: todos do mesmo tamanho e pintados pela situação do serviço.
- Arraste para mover: segure um cartão e leve até a coluna de destino. Um rastro mostra de onde ele saiu e onde vai ficar.
- Simulador: botão temporário na barra da janela que apaga os cadastros e monta um cenário pronto para demonstração, sempre pedindo confirmação.
- Aviso de atualização mais largo e baixo, com as novidades ao lado.
- Etiqueta térmica sem o código interno no título dos acessórios.

# 1.0.1

Correção de segurança no acesso aos dados da oficina.

O que muda:
- Só contas autorizadas veem clientes, ordens de serviço e pagamentos. Quem já usava o sistema continua com acesso.
- O convite antigo deixou de valer. Defina um novo em Serviços e passe somente à equipe.
- Para criar uma conta nova, use esta versão do aplicativo ou o portal atualizado.

# 1.0.0

Primeira versão oficial de produção do CosturaOS (Unidade III, UFERSA 2026.2), reunindo todas as entregas da equipe e a documentação consolidada v4.0.

O que muda:
- Lançamento oficial 1.0.0: consolida a operação completa do balcão (Clientes, Máquinas com histórico, Abrir Serviço em modal com checklist obrigatório e etiqueta térmica, Bancada simplificada em 4 colunas, Orçamento + WhatsApp, Entrega + Pagamento Sandbox + Garantia de 90 dias, Catálogo de Serviços e Agenda Mapa de Calor com as 3 próximas entregas).
- Aplicativo desktop estável e leve (Tauri v2): janela própria sem piscar, viewport travado em 1080×680 mínimo, instalador NSIS personalizado e atualizações automáticas assinadas com Ed25519.
- Portal web e agenda online integrados: acompanhamento da OS pelo cliente, disponibilidade pública sem dados pessoais, fila em tempo real para operários autenticados e cadastro protegido por convite com código OTP de 6 dígitos por e-mail.

# 0.6.0

Bancada simplificada em 4 colunas sem scroll horizontal, botão grande Abrir Serviço em modal, Agenda com Calendário Mapa de Calor + 3 Próximas Entregas e janela fixa de aplicativo.

O que muda:
- Janela fixa de aplicativo nativo: eliminada a puxada externa no topo da janela e definida a resolução mínima ideal (1080×680) para manter todas as telas legíveis e acessíveis.
- Barra superior mais limpa: removida a opção redundante Abrir OS, o selo duplicado de versão e a faixa de descrição no topo das telas; a versão clicável fica na própria barra da janela.
- Bancada em 4 colunas espaçosas: Entrada e Orçamento, Em Conserto, Aguardando Peça e Pronta ocupam 100% da largura sem scroll horizontal, com scroll vertical independente em cada coluna e botão discreto Finalizadas para consultar entregas e recusas.
- Abrir Serviço em modal sobreposto: botão grande na Bancada (e atalhos em Clientes, Máquinas e Agenda) abre o formulário direto por cima da tela atual, com linguagem simples e sem siglas técnicas.
- Agenda com Calendário Mapa de Calor e 3 Próximas Entregas: calendário mensal grande ficando progressivamente mais vermelho conforme a demanda do dia, modal sobreposto ao clicar em qualquer dia e painel lateral ao vivo com as 3 próximas entregas a partir de hoje.

# 0.5.0

Barra superior operacional no balcão, card sintetizado de atualizações e plataforma web mobile-first com agenda online.

O que muda:
- Barra superior operacional: o menu saiu da lateral esquerda e passou para o topo, liberando toda a largura da tela para a bancada, com resumo ao vivo de máquinas na oficina e ocupação do dia.
- Card sintetizado de atualizações e novidades: avisos flutuantes com assinatura da marca, ondas suaves no topo, progresso em etapas e botão para rever as novidades desta versão.
- Menu mais limpo: as 5 ações do dia ficam em destaque, Clientes e Máquinas ficam agrupados em Cadastros e Serviços/Convite em Ajustes.
- Portal web mobile-first com agenda online: clientes acompanham a OS e os dias livres na bancada sem login; operários autenticados acompanham a fila ao vivo no celular e podem criar conta com confirmação por e-mail.

# 0.4.0

Janela própria no Windows, tela de atualizações integrada, cadastro com convite e instalador personalizado.

O que muda:
- Janela própria sem piscar: no Windows o CosturaOS abre pronto, com barra superior integrada mostrando versão, data, hora, tela atual e controles de janela.
- Tela de atualizações integrada: acompanha o download com progresso por etapas, mostra as novidades antes de instalar e reúne o histórico recente em "Atualizações e sobre".
- Novidades após atualizar: ao abrir uma versão recém-instalada, um resumo destaca o que mudou na oficina.
- Cadastro de operadores com convite: tela de criação de conta com código de convite da oficina e confirmação por código enviado por e-mail.
- Instalador com a identidade do CosturaOS: telas em português revisado, imagens próprias da marca e ícones atualizados.
- Cartões e modais refinados: leitura mais rápida na bancada, no cadastro de clientes e nas confirmações do balcão.

# 0.3.1

Lapidação de login, responsividade, máscaras e navegação entre telas.

O que muda:
- Login mais estável e responsivo: nova tela de entrada com logo da oficina, opção de mostrar senha, lembrar e-mail e mensagens claras em caso de erro de rede ou credenciais.
- Menu adaptável: barra lateral fixa em telas largas e gaveta retrátil em janelas compactas.
- Máscaras e edição de clientes: formatação automática de telefone e CPF/CNPJ, busca tolerante a pontuação e edição direta do cadastro.
- Fluxo contínuo entre telas: atalhos diretos da bancada e da agenda para orçamento e entrega, com filtros rápidos e validação obrigatória do checklist na entrada.

# 0.3.0

Operação completa conectada ao banco em tempo real, etiqueta térmica e novas telas da oficina.

O que muda:
- Telas completas de operação: Máquinas com histórico de OS, Abrir OS com checklist de acessórios e triagem, Catálogo de serviços com capacidade e Agenda da bancada ao vivo.
- Sincronização em tempo real: mudanças de status atualizam automaticamente as telas abertas no balcão.
- Etiqueta térmica de balcão: geração e salvamento de etiqueta para 58 mm e 80 mm logo ao abrir a OS.
- Proteção reforçada no portal público: limite de tentativas inválidas na consulta por número de OS e últimos 4 dígitos do WhatsApp.

# 0.2.0

Primeira integração completa dos módulos de balcão, orçamento, entrega e portal do cliente.

O que muda:
- Bancada Kanban com contagem de ocupação diária e acompanhamento de status.
- Laudo técnico, composição de orçamento por serviços e peças e envio formatado para o WhatsApp.
- Entrega com conferência de devolução de acessórios, registro de pagamento e termo de garantia de 90 dias.
