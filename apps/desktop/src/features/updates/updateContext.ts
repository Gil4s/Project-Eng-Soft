import { createContext, useContext } from "react";
import type { UpdateState } from "@/application/appUpdates";

export interface UpdateContextValue {
  version: string;
  state: UpdateState;
  panelOpen: boolean;
  whatsNewPreviewOpen: boolean;
  promptDismissedVersion: string | null;
  openPanel: () => void;
  closePanel: () => void;
  openWhatsNewPreview: () => void;
  closeWhatsNewPreview: () => void;
  dismissPrompt: (version: string) => void;
  checkNow: () => Promise<void>;
  downloadNow: () => Promise<void>;
  installNow: () => Promise<void>;
}

export const UpdateContext = createContext<UpdateContextValue | null>(null);

export function useUpdates(): UpdateContextValue {
  const ctx = useContext(UpdateContext);
  if (!ctx) {
    throw new Error("useUpdates deve ser usado dentro de UpdateProvider.");
  }
  return ctx;
}
