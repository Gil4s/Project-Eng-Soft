import { LoginPage } from "@/features/login/LoginPage";
import { ClientesPage } from "@/features/clientes/ClientesPage";
import { MaquinasPage } from "@/features/maquinas/MaquinasPage";
import { OrdensPage } from "@/features/ordens/OrdensPage";
import { BancadaPage } from "@/features/bancada/BancadaPage";
import { OrcamentoPage } from "@/features/orcamento/OrcamentoPage";
import { EntregaPage } from "@/features/entrega/EntregaPage";
import { ServicosPage } from "@/features/servicos/ServicosPage";

// Uma rota por módulo. Ao criar uma tela nova, registre aqui.
export const routes = [
  { path: "/login", label: "Entrar", element: <LoginPage /> },
  { path: "/clientes", label: "Clientes", element: <ClientesPage /> },
  { path: "/maquinas", label: "Máquinas", element: <MaquinasPage /> },
  { path: "/ordens", label: "Abrir OS", element: <OrdensPage /> },
  { path: "/bancada", label: "Bancada", element: <BancadaPage /> },
  { path: "/orcamento", label: "Laudo e orçamento", element: <OrcamentoPage /> },
  { path: "/entrega", label: "Entrega", element: <EntregaPage /> },
  { path: "/servicos", label: "Serviços", element: <ServicosPage /> },
];
