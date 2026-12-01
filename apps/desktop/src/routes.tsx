import type { ReactNode } from "react";
import {
  CalendarDays,
  ClipboardCheck,
  History,
  ClipboardList,
  Kanban,
  LogIn,
  SlidersHorizontal,
  Users,
  Wrench,
} from "lucide-react";
import type { AppRouteItem } from "@/components/layout/AppLayout";
import { AjustesPage } from "@/features/ajustes/AjustesPage";
import { AgendaPage } from "@/features/agenda/AgendaPage";
import { BancadaPage } from "@/features/bancada/BancadaPage";
import { ClientesPage } from "@/features/clientes/ClientesPage";
import { LoginPage } from "@/features/login/LoginPage";
import { MaquinasPage } from "@/features/maquinas/MaquinasPage";
import { PedidosPage } from "@/features/pedidos/PedidosPage";
import { HistoricoPage } from "@/features/pedidos/HistoricoPage";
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
    description: "Cadastro e consulta de máquinas da oficina",
    section: "Entrada",
    icon: Wrench,
    element: <MaquinasPage />,
  },
  {
    path: "/pedidos",
    label: "Pedidos",
    description: "Consultar pedidos e registrar entregas",
    section: "Oficina",
    icon: ClipboardList,
    element: <PedidosPage />,
  },
  {
    path: "/bancada",
    label: "Bancada",
    description: "Acompanhamento dos serviços por etapa",
    section: "Oficina",
    icon: Kanban,
    element: <BancadaPage />,
  },
  {
    path: "/agenda",
    label: "Agenda",
    description: "Calendário de entregas e ocupação da bancada",
    section: "Oficina",
    icon: CalendarDays,
    element: <AgendaPage />,
  },
  {
    path: "/historico",
    label: "Histórico",
    description: "Consultar o histórico dos pedidos",
    section: "Oficina",
    icon: History,
    element: <HistoricoPage />,
  },
  {
    path: "/servicos",
    label: "Serviços",
    description: "Catálogo de serviços, duração e preços",
    section: "Oficina",
    icon: ClipboardCheck,
    element: <ServicosPage />,
  },
  {
    path: "/ajustes",
    label: "Ajustes",
    description: "Funcionamento da oficina e acesso da equipe",
    section: "Oficina",
    icon: SlidersHorizontal,
    element: <AjustesPage />,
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
