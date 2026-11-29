import type { ReactNode } from "react";
import {
  CalendarDays,
  ClipboardPlus,
  FileText,
  Kanban,
  LogIn,
  PackageCheck,
  SlidersHorizontal,
  Users,
  Wrench,
} from "lucide-react";
import type { AppRouteItem } from "@/components/layout/AppLayout";
import { AgendaPage } from "@/features/agenda/AgendaPage";
import { BancadaPage } from "@/features/bancada/BancadaPage";
import { ClientesPage } from "@/features/clientes/ClientesPage";
import { EntregaPage } from "@/features/entrega/EntregaPage";
import { LoginPage } from "@/features/login/LoginPage";
import { MaquinasPage } from "@/features/maquinas/MaquinasPage";
import { OrcamentoPage } from "@/features/orcamento/OrcamentoPage";
import { OrdensPage } from "@/features/ordens/OrdensPage";
import { ServicosPage } from "@/features/servicos/ServicosPage";

export interface AppRoute extends AppRouteItem {
  element: ReactNode;
}

// Uma rota por módulo. Ao criar uma tela nova, registre aqui.
export const routes: AppRoute[] = [
  {
    path: "/clientes",
    label: "Clientes",
    description: "Busca e cadastro rápido de clientes no balcão",
    section: "Entrada",
    icon: Users,
    element: <ClientesPage />,
  },
  {
    path: "/maquinas",
    label: "Máquinas",
    description: "Cadastro de equipamentos e histórico por número de série",
    section: "Entrada",
    icon: Wrench,
    element: <MaquinasPage />,
  },
  {
    path: "/ordens",
    label: "Abrir OS",
    description: "Abertura de ordem de serviço com checklist e triagem",
    section: "Entrada",
    icon: ClipboardPlus,
    element: <OrdensPage />,
  },
  {
    path: "/bancada",
    label: "Bancada",
    description: "Acompanhamento das ordens de serviço por status",
    section: "Oficina",
    icon: Kanban,
    element: <BancadaPage />,
  },
  {
    path: "/agenda",
    label: "Agenda da bancada",
    description: "Ocupação diária da bancada em tempo real para o técnico",
    section: "Oficina",
    icon: CalendarDays,
    element: <AgendaPage />,
  },
  {
    path: "/orcamento",
    label: "Laudo e orçamento",
    description: "Diagnóstico técnico, itens, aprovação e envio pelo WhatsApp",
    section: "Oficina",
    icon: FileText,
    element: <OrcamentoPage />,
  },
  {
    path: "/servicos",
    label: "Serviços",
    description: "Catálogo de serviços e capacidade diária da bancada",
    section: "Oficina",
    icon: SlidersHorizontal,
    element: <ServicosPage />,
  },
  {
    path: "/entrega",
    label: "Entrega",
    description: "Conferência de devolução, pagamento e termo de garantia",
    section: "Saída",
    icon: PackageCheck,
    element: <EntregaPage />,
  },
  {
    path: "/login",
    label: "Entrar",
    description: "Autenticação do atendente no balcão",
    section: "Acesso",
    icon: LogIn,
    element: <LoginPage />,
  },
];
