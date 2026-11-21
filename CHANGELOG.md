# Changelog

Mudanças de cada versão do CosturaOS. A versão do app segue `apps/desktop/package.json`. A documentação de entrega ganha uma versão nova a cada merge na `main` (veja o `CONTRIBUTING.md`).

## [Não lançado]

### Adicionado

- Base do monorepo: app desktop (Tauri v2 + React + TypeScript), portal do cliente (React), pacote compartilhado com os tipos do domínio e a migração inicial do Supabase.
- Atualização automática do app instalado (plugin updater do Tauri).
- CI em todo PR (commits, tipos, lint, testes, formatação, build e Rust) e workflow de release com instalador do Windows.
- Guias da equipe: `SETUP.md`, `CONTRIBUTING.md` (Kanban, branches, commits, documentação) e `TEAM.md`.
- Registro de execução (`docs/09-execucao/`): linha do tempo, atas das reuniões, treinamento de Git Flow e tecnologias adotadas.
- Tempo real na tabela `ordens_servico` (migração `20261121193000_realtime_ordens_servico.sql`), para a agenda do técnico (RF08) se atualizar sozinha.

### Alterado

- Kanban num quadro único do Trello (CosturaOS), com Guia e cores à esquerda, miniquadros internos de Back end e Front end e cada card pintado inteiro com a cor do dono.
- Fluxo de branches com `fix/<descrição>` para correção urgente na `main`, testes na `develop` antes do release e atualização da branch pessoal sempre com merge.

## Documentação de entrega

| Versão | Data | Marco |
|---|---|---|
| 3.2 | 09/11/2026 | Entrega da Unidade II |
