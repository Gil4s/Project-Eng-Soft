## O que muda

<!-- Uma ou duas frases. Ex.: "Tela de busca de clientes (CSU01)". -->

## Card do Trello

<!-- Link do card. -->

## Como testar

1.

## Checklist

- [ ] A branch está atualizada com a `develop` (`git pull origin develop`).
- [ ] `npm run check` passa na minha máquina.
- [ ] Os commits seguem o Conventional Commits e **não têm marca de ferramenta de IA**.
- [ ] Mudou regra, tela, fluxo ou banco? **Atualizei a documentação em `docs/`** no mesmo PR (veja "Documentação" no CONTRIBUTING.md).
- [ ] Front end: pesquisei no `docs/08-frontend/guia-de-componentes.md` antes de criar componente do zero e registrei a origem do que adaptei.
- [ ] Mudou o banco? Criei uma migração nova em `supabase/migrations/` e atualizei os tipos em `packages/shared`.
- [ ] Não há `.env`, senha ou chave no código.
