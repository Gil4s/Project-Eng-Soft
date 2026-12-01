import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  clearPendingInstallMarker,
  createUpdateController,
  readPendingInstallMarker,
  resolvePostUpdateNotice,
  type UpdateProvider as UpdateProviderPort,
  type UpdateState,
} from "@/application/appUpdates";
import { createDefaultUpdaterProvider } from "@/infrastructure/tauriUpdaterProvider";
import { UpdateContext } from "./updateContext";

const AUTO_CHECK_INTERVAL_MS = 5 * 60 * 1_000;
const INITIAL_CHECK_DELAY_MS = 1_500;

export interface UpdateProviderProps {
  version: string;
  provider?: UpdateProviderPort;
  autoCheck?: boolean;
  children: ReactNode;
}

export function UpdateProvider({ version, provider, autoCheck = true, children }: UpdateProviderProps) {
  const controller = useMemo(
    () => createUpdateController(provider ?? createDefaultUpdaterProvider()),
    [provider],
  );
  const [state, setState] = useState<UpdateState>(() => controller.getState());
  const [panelOpen, setPanelOpen] = useState(false);
  const [whatsNewPreviewOpen, setWhatsNewPreviewOpen] = useState(false);
  const [promptDismissedVersion, setPromptDismissedVersion] = useState<string | null>(null);
  const postNoticeHandledRef = useRef(false);

  useEffect(() => {
    return controller.subscribe(setState);
  }, [controller]);

  // Verifica se houve atualização concluída ou interrompida na sessão anterior.
  useEffect(() => {
    if (postNoticeHandledRef.current) return;
    postNoticeHandledRef.current = true;

    const marker = readPendingInstallMarker();
    clearPendingInstallMarker();
    const notice = resolvePostUpdateNotice({
      marker,
      currentVersion: version,
      now: Date.now(),
    });

    if (notice.kind === "updated") {
      toast.success(`CosturaOS atualizado para a versão ${notice.version}`, {
        description: "Tudo pronto para continuar o atendimento no balcão.",
      });
    } else if (notice.kind === "interrupted") {
      toast.warning("A atualização anterior não foi concluída", {
        description: `O CosturaOS continua na versão ${notice.currentVersion}. Você pode tentar instalar a ${notice.targetVersion} novamente.`,
      });
    }
  }, [version]);

  // Verifica atualizações ao abrir (com pequeno atraso), a cada 5 minutos e ao recuperar conexão.
  useEffect(() => {
    if (!autoCheck) return;
    const runCheck = () => {
      void controller.check();
    };
    const startTimer = window.setTimeout(runCheck, INITIAL_CHECK_DELAY_MS);
    const interval = window.setInterval(runCheck, AUTO_CHECK_INTERVAL_MS);
    window.addEventListener("online", runCheck);

    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(interval);
      window.removeEventListener("online", runCheck);
    };
  }, [autoCheck, controller]);

  const openPanel = useCallback(() => setPanelOpen(true), []);
  const closePanel = useCallback(() => setPanelOpen(false), []);
  const openWhatsNewPreview = useCallback(() => {
    setPanelOpen(false);
    setWhatsNewPreviewOpen(true);
  }, []);
  const closeWhatsNewPreview = useCallback(() => setWhatsNewPreviewOpen(false), []);
  const dismissPrompt = useCallback((ver: string) => setPromptDismissedVersion(ver), []);
  const checkNow = useCallback(() => controller.check(), [controller]);
  const downloadNow = useCallback(() => controller.download(), [controller]);
  const installNow = useCallback(() => controller.install(version), [controller, version]);

  const value = useMemo(
    () => ({
      version,
      state,
      panelOpen,
      whatsNewPreviewOpen,
      promptDismissedVersion,
      openPanel,
      closePanel,
      openWhatsNewPreview,
      closeWhatsNewPreview,
      dismissPrompt,
      checkNow,
      downloadNow,
      installNow,
    }),
    [
      version,
      state,
      panelOpen,
      whatsNewPreviewOpen,
      promptDismissedVersion,
      openPanel,
      closePanel,
      openWhatsNewPreview,
      closeWhatsNewPreview,
      dismissPrompt,
      checkNow,
      downloadNow,
      installNow,
    ],
  );

  return <UpdateContext.Provider value={value}>{children}</UpdateContext.Provider>;
}
