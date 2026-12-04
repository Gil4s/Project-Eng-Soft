# Preparar a máquina

Siga na ordem. No fim, `npm run doctor` confere tudo e diz o que falta. O guia é para **Windows 10/11**, que é o que a equipe usa. Para macOS e Linux, veja o fim da página.

## 1. Instalar as ferramentas

| # | Ferramenta | Versão | Onde baixar | Para quê |
|---|---|---|---|---|
| 1 | Git | qualquer recente | https://git-scm.com/downloads | Versionar o código |
| 2 | Node.js | **24 LTS** | https://nodejs.org | Rodar o front e as ferramentas (o npm vem junto) |
| 3 | Visual Studio Build Tools | 2022 ou mais nova | https://visualstudio.microsoft.com/visual-cpp-build-tools/ | Compilador C++ que o Rust usa no Windows |
| 4 | Rust (rustup) | stable | https://rustup.rs | Compilar o app desktop (Tauri) |
| 5 | VS Code | qualquer recente | https://code.visualstudio.com | Editor da equipe |

Detalhes que costumam dar problema:

- **Build Tools (passo 3):** no instalador, marque **"Desenvolvimento para desktop com C++"**. Sem isso o Rust não compila. Instale **antes** do Rust.
- **Rust (passo 4):** aceite a opção padrão (`stable-x86_64-pc-windows-msvc`). Depois, feche e abra o terminal.
- **WebView2:** já vem no Windows 10/11. Se o app abrir em branco, instale o "Evergreen Bootstrapper" em https://developer.microsoft.com/microsoft-edge/webview2/.
- **VS Code:** ao abrir o projeto, aceite instalar as **extensões recomendadas** (Rust, Tauri, Prettier, Oxc, Tailwind, EditorConfig).

## 2. Configurar o Git

Use o mesmo e-mail da sua conta do GitHub:

```bash
git config --global user.name "Seu Nome Completo"
git config --global user.email "seu-email-do-github@exemplo.com"
git config --global pull.rebase false
```

A última linha faz o `git pull origin develop` atualizar a sua branch com merge, e não com rebase (veja o `CONTRIBUTING.md`, seção 2).

## 3. Baixar o projeto

1. Aceite o convite do repositório (chega por e-mail ou em https://github.com/notifications).
2. Clone e entre na pasta:

```bash
git clone https://github.com/Gil4s/Project-Eng-Soft.git
cd Project-Eng-Soft
```

3. Vá para a **sua** branch (veja o nome no `TEAM.md`):

```bash
git switch dev/seu-nome
```

## 4. Instalar as dependências

Na raiz do projeto:

```bash
npm install
```

Isso instala as dependências dos três pacotes e ativa o **hook de commit**, que confere as mensagens de commit (veja o `CONTRIBUTING.md`).

## 5. Configurar o banco (Supabase)

O banco é um só, o projeto `costuraos` no Supabase, já com as tabelas, o catálogo de serviços e os dados de demonstração. Copie os exemplos e preencha com as duas linhas que o Guilherme manda por e-mail (**nunca** commite o `.env`):

```bash
cp apps/desktop/.env.example apps/desktop/.env
cp apps/portal/.env.example apps/portal/.env
```

- **Acesso da equipe:** operadores autenticam-se com e-mail e senha; novos operadores criam conta em `/cadastro` usando o código de convite da oficina (definido em **Ajustes → Acesso da equipe**) e confirmação por código OTP de 6 dígitos enviado por e-mail (`ADR-009`).
- **Dados de demonstração:** clientes, máquinas e OS fictícios (OS de 9001 a 9009). No portal, teste com `OS-2026-9001` e os dígitos `1234`. Para recriar com datas atualizadas, use o botão **Simulador** na barra do aplicativo ou rode `supabase/seed/demo.sql`.

## 6. Conferir o ambiente

```bash
npm run doctor
```

Tudo precisa aparecer como `OK`. Se algo aparecer como `FALTA`, a própria saída diz como resolver.

## 7. Rodar

| Comando | O que abre |
|---|---|
| `npm run dev:desktop` | O app do balcão numa janela nativa (Tauri). **A primeira vez demora uns 5 minutos**, porque compila o Rust. |
| `npm run dev:desktop:web` | O mesmo app no navegador (http://localhost:1420), sem o Rust. Bom para mexer só em tela. |
| `npm run dev:portal` | O portal do cliente no navegador (http://localhost:5173). |
| `npm run check` | Tipos, lint, testes e formatação: o mesmo que o CI roda no PR. |

## 8. Testar o app instalado

Quem só quer usar o app, sem programar, instala a última versão publicada em https://github.com/Gil4s/costuraos-releases/releases/latest (arquivo `CosturaOS_<versão>_x64-setup.exe`).

- Se o Windows mostrar "O Windows protegeu o computador", clique em "Mais informações" e depois em "Executar assim mesmo". O aviso aparece porque o instalador ainda não tem certificado de editor pago.
- Ao abrir, o app procura uma versão nova. Se houver, exibe o aviso próprio com as novidades e barra de progresso de download, assinatura e instalação.

### Cadastro de operadores e e-mail de confirmação

O app possui tela de cadastro (`/cadastro`) protegida pelo **código de convite da oficina**. Não existe código padrão: um operador define o convite em **Ajustes → Acesso da equipe** e passa somente à equipe. O banco confere o convite no cadastro, e conta sem convite válido não acessa os dados (ADR-009). Nunca escreva o código no repositório, no Trello ou em mensagem aberta.

Para ativar o envio real de e-mail no Supabase:

1. No painel do Supabase (`Authentication → Sign In / Providers`), habilite **Allow new users to sign up** mantendo **Confirm email** ativo.
2. Em `Authentication → Email Templates → Confirm signup`, cole o template pronto em `docs/04-banco-dados/email-confirmacao-cadastro.html` (que exibe o código de 6 dígitos `{{ .Token }}` para confirmar direto no app desktop).
3. Para uso com toda a equipe sem esbarrar no limite do SMTP padrão do Supabase (2 e-mails/hora), configure um SMTP gratuito (ex.: Resend ou Brevo) em `Authentication → SMTP Settings`.

## Problemas comuns

| Sintoma | Solução |
|---|---|
| `link.exe not found` ou erro de linker | Faltou o "Desenvolvimento para desktop com C++" no Build Tools (passo 3). |
| `cargo` não é reconhecido | Feche e abra o terminal depois de instalar o Rust. |
| `Port 1420 is already in use` | Outro `npm run dev` está aberto. Feche-o. |
| Commit recusado | A mensagem não segue o padrão. A saída diz o que corrigir. |
| `Supabase não configurado` | Falta o `.env` (passo 5). |

## macOS e Linux

Siga os pré-requisitos oficiais do Tauri para o seu sistema: https://tauri.app/start/prerequisites/. O resto do guia é igual.
