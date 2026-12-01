# Changelog

Mudanças de cada versão do CosturaOS. A versão do app segue `apps/desktop/package.json`. A documentação de entrega ganha uma versão nova a cada merge na `main` (veja o `CONTRIBUTING.md`).

## [Não lançado]

## [1.4.0] — 01/12/2026

- Novidades com cabeçalho fixo, rolagem no conteúdo e botão Entendi.
- Agenda encaixada na barra da janela e sem selo duplicado da Bancada.
- Pedidos com detalhe compacto e rolagem no campo de descrição quando necessário.
- Formulários sobrepostos com mais contraste e Ajustes em janela compacta.
- Cadastro com 14 tipos de máquina e migração que preserva os cadastros existentes.

## [1.3.0] — 01/12/2026

- Pedidos e Histórico com janelas ampliadas, miniatura de data no cartão e calendário mensal no detalhe.
- Cópia do número da OS com aviso no topo. Histórico começa nos finalizados e pode mostrar todos os pedidos.
- Catálogo na aba Serviços, funcionamento e equipe em Ajustes, e Agenda central com botão redondo separado do cabeçalho.
- A listagem de Máquinas concentra os dados do equipamento. O vínculo com o cliente continua no cadastro e nos detalhes.
- Cartão de atualização mais alto, com novidades e histórico de versões em colunas distintas e botão de fechar vermelho.

## [1.2.0] — 01/12/2026

Operação da oficina em painéis sobre a Bancada. Documentação de entrega **v4.3**.

- Abertura de pedido com orçamento aprovado, acessórios em texto e cadastros no mesmo formulário. A ordem, os itens e o histórico são gravados juntos.
- Duração configurada no catálogo em minutos, horas ou dias de trabalho. A agenda distribui a carga pelos dias de funcionamento.
- Histórico por pedido com valor em destaque, separação entre orçamento e pagamento recebido e detalhe dos itens e pagamentos.
- Calendário central com sinal de novo pedido, painel de Pedidos com entrega e histórico e mensagem de retirada para copiar.
- Atualizador com ícone de download, indicador verde ou azul e checagem a cada cinco minutos. O pacote baixado é preservado entre checagens.
- Botão de criação de conta com convite em destaque no login.

## [1.1.0] — 30/11/2026

Bancada mais fácil de operar, aviso de atualização em formato largo e recursos para a demonstração. Documentação de entrega **v4.2**.

### Adicionado

- **Arraste na bancada:** o cartão pode ser levado até a coluna de destino; um rastro mostra a origem e o destino, e só as transições permitidas aceitam a soltura (RN01, RN03, RN04).
- **Simulador (temporário, ADR-011, migração `20261130230000_simulador_cenario_demonstracao.sql`):** botão que apaga o movimento da oficina e monta o cenário de demonstração, depois de confirmação. Protegido por trava no banco.
- **Publicação com hora marcada (ADR-010):** o workflow Release gera rascunhos e o workflow Publicar versão distribui no horário escolhido. Merge com versão já gerada não refaz o instalador.

### Alterado

- Cartões da bancada com o mesmo tamanho, pintados pela situação do serviço.
- Aviso de atualização, Atualizações e sobre e Novidades em formato horizontal, com o resumo à esquerda e as novidades à direita.
- `supabase/seed/demo.sql` passa a usar o mesmo cenário do Simulador.

### Corrigido

- **Etiqueta térmica:** a lista de acessórios deixou de imprimir o código de requisito ao lado do título (`etiqueta.rs` e a pré-visualização em `etiqueta.ts`).

## [1.0.1] — 30/11/2026

Correção urgente de segurança no acesso aos dados.

### Segurança

- **Só operadores autorizados acessam os dados (migração `20261130200000_acesso_por_operador_autorizado.sql`, ADR-009):** antes, qualquer conta autenticada lia e alterava todas as tabelas, e o convite era conferido apenas pelos aplicativos. Agora a conta precisa estar autorizada no banco, e o convite é conferido no cadastro.
- O convite inicial, que aparecia como exemplo nas telas, foi desativado. Um operador define o novo em **Serviços**.
- O limite de tentativas do convite passou a usar primeiro o IP informado pela borda da rede.

### Alterado

- Desktop e portal enviam o convite no cadastro para o banco autorizar a conta. Contas criadas por versões anteriores ficam sem acesso até serem liberadas.
- A tela de Serviços avisa quando não há convite ativo.

## [1.0.0] — 29/11/2026

Primeira versão oficial de produção promovida de `develop` para `main`, consolidando todas as entregas da Unidade III e a documentação de entrega **v4.0** (`CosturaOS_Documentacao_Engenharia_Software.pdf` e os 5 PDFs separados).

### Adicionado

- **Documentação consolidada v4.0 (`docs/entrega/documentacao-costuraos.md`, `CosturaOS_Documentacao_Engenharia_Software.docx/.pdf`, `docs/entrega/separados/*.pdf`):** atualização completa de visão, escopo, requisitos, `CSU12`, classes, DER, nova seção **Implementação e entrega da Unidade III** e Apêndice A sincronizado com todas as 6 migrações e 9 funções/gatilhos do Supabase.
- **Promoção oficial `develop → main` (`v1.0.0`):** gera automaticamente o instalador NSIS assinado com Ed25519 e o manifesto `latest.json` em `Gil4s/costuraos-releases`.

### Corrigido

- **Documentação de arquitetura, cronograma e prompts (`docs/05-arquitetura/`, `docs/06-metodologia-cronograma/`, `docs/07-prompts-ia/CLAUDE_LUCIDCHART_PROMPT.md`):** status de ADR-006/ADR-007 atualizado para aprovado e implementado, versão do React ajustada para React 19, marcos do Kanban marcados como concluídos e delimitador externo Markdown do prompt do Lucidchart corrigido para renderização limpa.

## [0.6.0] — 29/11/2026

Experiência nativa de balcão com janela fixa (`1080×680`), barra superior limpa, Bancada simplificada em 4 colunas sem scroll horizontal, modal sobreposto **Abrir Serviço**, Agenda em **Calendário Mapa de Calor grande + 3 Próximas Entregas** e remoção de jargão técnico das telas.

### Adicionado

- **Agenda Mapa de Calor e 3 Próximas Entregas (`AgendaPage`, `AgendaDiaDialog`, `agenda.gateway`, `agenda.model`, `useAgendaMensal`):** consulta mensal via `ocupacao_bancada(p_inicio, p_dias)`, grade mensal grande sem scroll externo com intensidade progressiva até vermelho, modal sobreposto com as demandas do dia + atalho "Abrir Serviço para este dia", painel lateral ao vivo com as 3 entregas mais próximas a partir de hoje (reordenadas automaticamente) e modal de entregas em atraso (`PR #18`, `PR #20`).
- **Modal sobreposto `Abrir Serviço` (`AbrirServicoDialog`, `AbrirServicoForm`):** substitui a opção redundante `Abrir OS` do header, abre por cima de Bancada, Agenda, Clientes e Máquinas com pré-preenchimento de cliente, máquina e data, mantendo triagem, checklist obrigatório, etiqueta térmica e WhatsApp.
- **Bancada simplificada em 4 colunas (`BancadaPage`, `BancadaColuna`, `OrdemCartao`, `AvisoCapacidade`, `bancada.model`):** agrupa os 8 status internos em 4 colunas espaçosas (`Entrada e Orçamento`, `Em Conserto`, `Aguardando Peça`, `Pronta`) com scroll vertical independente por coluna, avanço em 1 clique `Recebida → Em Diagnóstico` ao abrir orçamento, modal `Finalizadas` para `Entregue`/`Recusada` e botão grande `+ Abrir Serviço`.
- **Alinhamento da equipe e cronograma Kanban (`docs/09-execucao/alinhamento-v0.6.0.md`, `docs/06-metodologia-cronograma/cronograma-ufersa.md`):** plano por integrante da `v0.6.0` e cronograma atualizado para marcos contínuos do Kanban (`PR #17`, `PR #19`).

### Corrigido

- **Janela desktop fixa e barra superior limpa (`index.css`, `WindowFrame`, `DesktopTitlebar`, `AppLayout`, `tauri.conf.json`):** travamento do viewport com `overflow: hidden` e `overscroll-behavior: none` (preservando `@media print`), resolução mínima `1080×680`, versão clicável na barra da janela, remoção do selo duplicado de versão, remoção da faixa redundante de descrição no topo das telas e limpeza de siglas técnicas visíveis ao balconista (`PR #18`, `PR #20`).
- **Confirmação de cadastro por OTP (`email-confirmacao-cadastro.html`, `RegisterPage`, `apps/portal`):** template simplificado para exibir apenas o código OTP de 6 dígitos (`{{ .Token }}`) e tratamento de callbacks de confirmação no portal web (`PR #16`).

## [0.5.0] — 29/11/2026

Barra superior operacional no balcão (substituindo a barra lateral esquerda), card sintetizado de atualizações e novidades e evolução do portal web mobile-first com agenda online (visão cliente + visão operário em tempo real), cadastro com e-mail e publicação na Vercel.

### Adicionado

- **Card sintetizado de atualizações e novidades (`SynthesizedUpdateCard`, `UpdatesAndAboutDialog`, `UpdateAvailableDialog`, `WhatsNewDialog`):** cartão central flutuante sobre véu desfocado, ondas suaves animadas na paleta do CosturaOS, assinatura centralizada da marca, pílula de versão, barra com gradiente em 3 etapas, histórico offline e botão para rever as novidades da versão instalada.
- **Barra superior operacional (`AppLayout`, `OperationalTopbar.css`, `WorkshopSummaryPill`):** remove a sidebar esquerda de 256 px liberando largura total para a bancada, organiza o fluxo diário em 5 itens + dropdown `Cadastros` + resumo ao vivo no centro (`X/Y máq.` e `%` da bancada) + `Ajustes`, operador e `Sair` à direita.
- **Agenda online e cadastro mobile-first no Portal (`apps/portal`, migração `20261129170000_disponibilidade_publica_bancada.sql`):** 3 abas responsivas com barra inferior fixa no celular (`Acompanhar`, `Agenda` pública sem dados pessoais + fila ao vivo do operário autenticado, e `Conta` com cadastro por convite, OTP de 6 dígitos por e-mail e login) + `apps/portal/vercel.json`.

## [0.4.0] — 29/11/2026

Janela desktop própria sem piscar no Windows, fluxo proprietário de atualizações com progresso por etapas, modal de novidades pós-atualização, tela de cadastro com convite + confirmação por e-mail e instalador NSIS personalizado com a identidade visual do CosturaOS.

### Adicionado

- **Instalador NSIS sintetizado (`apps/desktop/src-tauri/windows/nsis/`, `scripts/gerar-imagens-instalador.ps1`):** imagens BMP 24 bits próprias do CosturaOS (`lateral.bmp` 164×314 e `cabecalho.bmp` 150×57), tradução revisada `PortugueseBR.nsh`, metadados do bundle, `installMode: "currentUser"`, `compression: "lzma"`, `allowDowngrades: false` e `embedBootstrapper` do WebView2.
- **Notas da versão integradas (`docs/release/NOVIDADES.md`, `scripts/extrair-novidades-release.mjs`):** arquivo único de novidades embutido offline no app e extraído automaticamente pelo workflow `.github/workflows/release.yml` para o `latest.json`.
- **Janela desktop própria sem piscar (`WindowFrame`, `DesktopTitlebar`, `lib.rs`, `capabilities/default.json`):** a janela nasce oculta (`visible: false`) com rede de segurança de 15 s no Rust e exibe no Windows a barra superior integrada (logo CosturaOS, versão, data/hora, contexto da tela, indicador de atualização e controles de janela).
- **Fluxo proprietário de atualizações e novidades (`appUpdates.ts`, `releaseNotes.ts`, `features/updates/`):** substitui o `window.confirm` por máquina de estados desacoplada, indicador com anel de progresso, modal "Nova versão disponível", painel "Atualizações e sobre" (etapas Download → Assinatura → Instalação + linha do tempo das últimas versões + detecção de atualização interrompida) e modal "Novidades da versão" exibido uma vez após atualizar.
- **Cadastro com convite e confirmação por e-mail (`RegisterPage`, `ConviteOperadoresCard`, migração `20261129150000_cadastro_operadores_convite.sql`):** rota `/cadastro` com validação de código de convite por hash SHA-256 + rate limit no banco (`validar_convite_cadastro`), envio de e-mail via Supabase Auth, confirmação por código OTP de 6 dígitos com reenvio, template HTML pronto em `docs/04-banco-dados/email-confirmacao-cadastro.html` e rotação do convite em **Serviços**.
- **Refinamento visual de cartões e shell (`AppLayout`, `OrdemCartao`, `BancadaColuna`):** marcador verde na rota ativa, versão clicável na sidebar abrindo "Atualizações e sobre", cartões da bancada com faixa lateral semântica por urgência/modalidade e melhor densidade visual.

## [0.3.1] — 29/11/2026

Lapidação de autenticação, layout responsivo, formatação de dados, visual unificado em `shadcn/ui` e fluxos diretos entre todas as telas do balcão.

### Corrigido

- **Autenticação e Login (`AuthProvider`, `LoginPage`):** eliminada a condição de corrida entre `signInWithPassword` e `onAuthStateChange`; erros de credenciais, rede e excesso de tentativas agora são diferenciados; tela de login redesenhada com identidade CosturaOS, botão mostrar/ocultar senha e opção lembrar e-mail.
- **Responsividade (`AppLayout`):** sidebar fixa sticky no desktop (`lg+`) e menu drawer deslizante em telas compactas/mobile com fechamento por backdrop e tecla `Escape`, sem duplicação de botões acessíveis.
- **Busca e formatação de Clientes (`ClientesPage`, `ClienteForm`, `clientesApi`, `format.ts`):** corrigida a busca numérica para encontrar telefones salvos com ou sem máscara; adicionadas máscaras progressivas de telefone e CPF/CNPJ, edição de cliente, invalidação cruzada de cache e atalhos diretos para Máquinas e Abrir OS.
- **Bancada e RN01 (`BancadaPage`, `OrdemCartao`, `bancada.gateway.supabase.ts`):** validação de checklist de entrada na transição `Recebida → Em Diagnóstico`; removidos títulos duplicados; adicionados filtros rápidos, busca, duração sem arredondamento distorcido e links diretos para `/orcamento?os=...` e `/entrega?os=...`.
- **Orçamento, Entrega, Máquinas, Abrir OS, Serviços e Agenda:** visual unificado em `shadcn/ui`, pré-seleção de OS por `?os=` na Entrega, filtro `?busca=` em Máquinas, auto-seleção de máquina única + debounce na sugestão de dia + impressão isolada da etiqueta térmica em Abrir OS, formatação de WhatsApp/CPF em todos os cartões e links diretos na Agenda.

## [0.3.0] — 29/11/2026

Operação completa de ponta a ponta conectada ao banco real do Supabase, com todas as telas funcionais do balcão e da oficina, impressão térmica de etiquetas e rate limit no portal público.

### Adicionado

- **Regras puras de domínio (`apps/desktop/src/application/`):** transições válidas de status (`RN03`, `RN04`), cálculo de orçamento com centavos exatos (`RF09`), mensagens e links `wa.me` para abertura de OS e orçamento (`RF10`) e geração sequencial única de número de OS (`RF05`).
- **Gateways reais no Supabase + sessão e tempo real (`RF01`, `RF07`, `RF08`):** Bancada Kanban, Laudo/Orçamento e Entrega/Pagamento/Garantia conectados ao Supabase real, com guarda de autenticação, exibição do operador autenticado com botão Sair e sincronização em tempo real via `supabase_realtime` em `ordens_servico`.
- **Catálogo de serviços e capacidade da bancada (`CSU12`, `RN02`, `RN05`):** cadastro, edição e ativação/desativação de serviços (sem exclusão para preservar histórico) e configuração da capacidade diária, limite físico, dias de funcionamento e fuso horário.
- **Agenda do técnico ao vivo (`RF08`):** tela `/agenda` somente leitura com ocupação diária (`ocupacao_bancada`), lotação física (`lotacao_oficina`) e lista de ordens agendadas atualizadas em tempo real.
- **Máquinas e histórico por número de série (`CSU02`, `RF03`, `RF14`):** busca, cadastro, edição, histórico completo de ordens/peças/laudos por máquina e atalho direto para abrir OS.
- **Abertura de OS com checklist e triagem (`CSU03`, `CSU04`, `RF04`–`RF06`, `RN01`, `RN02`, `RN05`):** seleção de cliente, máquina e serviço ativo do catálogo, sugestão automática do dia na bancada (`sugerir_dia_bancada`), aviso de lotação, checklist obrigatório de acessórios na entrada e comprovante no WhatsApp.
- **Etiqueta térmica de balcão (Rust/Tauri):** comandos nativos `gerar_etiqueta_termica` e `salvar_etiqueta_para_impressao` (`58 mm` / `80 mm`) com diálogo de pré-visualização, cópia, exportação `.txt` e impressão do sistema.
- **Rate limit do portal público (`RNF04`):** migração `20261129000000_rate_limit_portal_publico.sql` limitando `consultar_os_publica` a 5 tentativas inválidas por IP (hash MD5) a cada 15 minutos, com resposta genérica.

## [0.2.0] — 29/11/2026

Primeira integração completa dos módulos entregues pelos cinco integrantes na `develop`, publicada em `Gil4s/costuraos-releases` para atualização automática da equipe.

### Adicionado

- **Design system e layout do balcão (`apps/desktop`):** `shadcn/ui`, `AppLayout` com menu lateral por seção (Entrada, Oficina, Saída e Acesso), rodapé com a versão instalada, `StatusOSBadge` e notificações com `sonner` (PR #10).
- **Login e clientes (`RF01`, `CSU01`):** tela de autenticação com Supabase Auth e módulo de busca e cadastro de clientes ligado ao banco real, com utilitários de formatação e testes (PR #9).
- **Camada de dados (`service-data.ts`):** acesso ao Supabase para clientes, equipamentos e ordens de serviço com 17 testes unitários (PR #8).
- **Bancada Kanban (`CSU05`):** painel por status da OS, transições permitidas e aviso de lotação da bancada (PR #5).
- **Laudo, orçamento e WhatsApp (`CSU06`, `CSU07`):** formulário de laudo técnico e itens, cálculo de totais, registro da decisão do cliente e disparo pelo link `wa.me` (PR #6 e PR #7).
- **Entrega, pagamento Sandbox e garantia (`CSU09`, `CSU10`, `CSU11`):** conferência de devolução de acessórios, simulação PIX (QR Code SVG), cartão e dinheiro, e emissão de termo de garantia de 90 dias (PR #10).
- **Portal do cliente (`apps/portal`, `CSU08`):** consulta pública da OS via RPC `consultar_os_publica` do Supabase com linha do tempo de status (PR #10).

## [0.1.1] — 21/11/2026

### Adicionado

- O número da versão aparece no rodapé do menu do app. Esta versão serve para testar a atualização automática: quem tem a 0.1.0 instalada recebe a 0.1.1 ao abrir o app.

## [0.1.0] — 21/11/2026

Primeira versão publicada em `Gil4s/costuraos-releases`, gerada pelo workflow de release a partir da `dev/guilherme`, para a equipe testar a instalação.

### Adicionado

- Base do monorepo: app desktop (Tauri v2 + React + TypeScript), portal do cliente (React), pacote compartilhado com os tipos do domínio e a migração inicial do Supabase.
- Atualização automática do app instalado (plugin updater do Tauri).
- CI em todo PR (commits, tipos, lint, testes, formatação, build e Rust) e workflow de release com instalador do Windows.
- Guias da equipe: `SETUP.md`, `CONTRIBUTING.md` (Kanban, branches, commits, documentação) e `TEAM.md`.
- Registro de execução (`docs/09-execucao/`): linha do tempo, atas das reuniões, treinamento de Git Flow e tecnologias adotadas.
- Tempo real na tabela `ordens_servico` (migração `20261121193000_realtime_ordens_servico.sql`), para a agenda do técnico (RF08) se atualizar sozinha.
- Catálogo de serviços configurável e agenda por capacidade da bancada (migração `20261121200000_catalogo_servicos_agenda.sql`, ADR-006). A OS passa a referenciar um serviço, do qual herda a modalidade e a duração prevista. O banco sugere o primeiro dia com espaço e avisa quando o dia ou a oficina lotam.
- ADR-007: uma oficina por banco no MVP, com o caminho registrado para atender várias oficinas.

### Alterado (releases)

- As versões passam a ser publicadas no repositório público `Gil4s/costuraos-releases`, já que o código é privado (ADR-008). O endpoint do updater e o workflow `release.yml` apontam para ele, e a chave pública de assinatura entrou no `tauri.conf.json`.

### Alterado (regras)

- RF06, RF08, RN02 e RN05 reescritos para o catálogo de serviços e para a capacidade medida em horas por dia e em máquinas na oficina.

### Alterado

- Kanban num quadro único do Trello (CosturaOS), com Guia e cores à esquerda, miniquadros internos de Back end e Front end e cada card pintado inteiro com a cor do dono.
- Fluxo de branches com `fix/<descrição>` para correção urgente na `main`, testes na `develop` antes do release e atualização da branch pessoal sempre com merge.

## Documentação de entrega

| Versão | Data | Marco |
|---|---|---|
| 3.2 | 09/11/2026 | Entrega da Unidade II |
| 4.0 | 29/11/2026 | Consolidação da Unidade III (v1.0.0) |
| 4.1 | 30/11/2026 | Acesso restrito a operadores autorizados (v1.0.1) |
| 4.0 | 29/11/2026 | Consolidação final da Unidade III (primeiro merge na `main` · `v1.0.0`) |
