# Changelog

Mudanças de cada versão do CosturaOS. A versão do app segue `apps/desktop/package.json`. A documentação de entrega ganha uma versão nova a cada merge na `main` (veja o `CONTRIBUTING.md`).

## [Não lançado]

Nada ainda.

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
