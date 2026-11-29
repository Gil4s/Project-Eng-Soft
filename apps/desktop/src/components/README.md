# Componentes base — Design System (`@costuraos/desktop`)

Base visual do app do balcão, construída com **shadcn/ui** (`@base-ui/react` + Tailwind CSS v4) sobre a paleta UFERSA definida em [`src/index.css`](../index.css) (`navy`, `green`, `green-text`, `paper`, `ink`).

Antes de criar um componente visual novo, confira esta lista e o [guia de componentes](../../../../docs/08-frontend/guia-de-componentes.md).

## Componentes disponíveis

### Primitivos de UI (`@/components/ui/*`)

| Componente | Arquivo | Uso principal |
|---|---|---|
| `Button` | `@/components/ui/button` | Ações principais, secundárias, contorno, destrutivas e ícones |
| `Input` | `@/components/ui/input` | Campos de texto, busca, telefone, número de série e valores |
| `Label` | `@/components/ui/label` | Rótulos acessíveis associados a campos de formulário |
| `Textarea` | `@/components/ui/textarea` | Relato de defeito, laudo técnico e observações |
| `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, `SelectSeparator` | `@/components/ui/select` | Seleção de opções (tipo de máquina, triagem, forma de pagamento) |
| `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHead`, `TableRow`, `TableCell`, `TableCaption` | `@/components/ui/table` | Listagens de clientes, máquinas, OS e itens do orçamento |
| `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogClose` | `@/components/ui/dialog` | Modais de confirmação, cadastro rápido e visualização de termo |
| `Toaster` (+ `toast` de `sonner`) | `@/components/ui/sonner` | Notificações rápidas (sucesso, aviso e erro); `<Toaster />` já está montado em `App.tsx` |
| `Badge` | `@/components/ui/badge` | Etiquetas genéricas e contadores |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` | `@/components/ui/card` | Agrupamento de formulários, resumos e cartões da bancada |

### Domínio e layout

| Componente | Arquivo | Uso principal |
|---|---|---|
| `StatusOSBadge` | `@/components/StatusOSBadge` | Badge padronizado para os 8 status de `StatusOS` (`@costuraos/shared`) |
| `AppLayout` | `@/components/layout/AppLayout` | Estrutura fixa com menu lateral por fluxo (Entrada, Oficina, Saída, Acesso) e cabeçalho |
| `ModulePlaceholder` | `@/components/ModulePlaceholder` | Tela provisória dos módulos ainda não implementados |

## Exemplos rápidos

### Formulário e botão

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

<div className="flex flex-col gap-2">
  <Label htmlFor="telefone">Telefone</Label>
  <Input id="telefone" placeholder="(84) 99999-0000" />
  <Button type="submit">Buscar cliente</Button>
</div>;
```

### Toast (notificação)

O `<Toaster />` já está montado na raiz do app ([`src/App.tsx`](../App.tsx)). Para disparar avisos de qualquer tela:

```tsx
import { toast } from "sonner";

toast.success("Ordem de serviço aberta com sucesso.");
toast.error("Não foi possível salvar o cadastro.");
```

### Badge de status da OS

```tsx
import { StatusOSBadge } from "@/components/StatusOSBadge";

<StatusOSBadge status="em_bancada" />;
```

## Como adicionar novos componentes do shadcn/ui

1. Rode o CLI a partir de `apps/desktop`:

```bash
cd apps/desktop
npx shadcn@latest add <nome-do-componente>
```

2. Adapte o arquivo seguindo o [guia de componentes](../../../../docs/08-frontend/guia-de-componentes.md):
   - use `cn()` de `@/lib/utils`;
   - remova `"use client"` ou dependências de Next.js;
   - traduza textos e `aria-label`/`sr-only` para português;
   - registre a origem no topo do arquivo e na tabela do guia;
   - atualize esta lista no `README.md`.
