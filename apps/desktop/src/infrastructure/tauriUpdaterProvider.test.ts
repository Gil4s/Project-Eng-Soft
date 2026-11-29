import { describe, expect, it, vi } from "vitest";
import { UpdateNetworkError } from "@/application/appUpdates";
import {
  createTauriUpdaterProvider,
  type UpdatePackageAdapter,
  type UpdaterRuntimeAdapter,
} from "./tauriUpdaterProvider";

describe("createTauriUpdaterProvider", () => {
  it("encaminha eventos Started/Progress do download e executa install + relaunch", async () => {
    const pkg: UpdatePackageAdapter = {
      version: "0.4.0",
      body: "Nova janela própria",
      date: "2026-11-29",
      download: vi.fn(async (onEvent) => {
        onEvent?.({ event: "Started", data: { contentLength: 2_000 } });
        onEvent?.({ event: "Progress", data: { chunkLength: 800 } });
        onEvent?.({ event: "Progress", data: { chunkLength: 1_200 } });
        onEvent?.({ event: "Finished" });
      }),
      install: vi.fn(async () => undefined),
    };

    const runtime: UpdaterRuntimeAdapter = {
      isChannelConfigured: vi.fn(async () => true),
      check: vi.fn(async () => pkg),
      relaunch: vi.fn(async () => undefined),
    };

    const provider = createTauriUpdaterProvider(runtime);
    const available = await provider.check();
    expect(available).toEqual({
      version: "0.4.0",
      notes: "Nova janela própria",
      date: "2026-11-29",
    });

    const progressLog: Array<[number, number | null]> = [];
    await provider.download((d, t) => progressLog.push([d, t]));
    expect(progressLog).toEqual([
      [0, 2_000],
      [800, 2_000],
      [2_000, 2_000],
    ]);

    await provider.install();
    expect(pkg.install).toHaveBeenCalledOnce();
    expect(runtime.relaunch).toHaveBeenCalledOnce();
  });

  it("converte erros de rede do plugin em UpdateNetworkError", async () => {
    const runtime: UpdaterRuntimeAdapter = {
      isChannelConfigured: vi.fn(async () => true),
      check: vi.fn(async () => {
        throw new Error("error sending request for url");
      }),
      relaunch: vi.fn(async () => undefined),
    };

    const provider = createTauriUpdaterProvider(runtime);
    await expect(provider.check()).rejects.toBeInstanceOf(UpdateNetworkError);
  });
});
