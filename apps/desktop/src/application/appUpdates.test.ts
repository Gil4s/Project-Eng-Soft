import { describe, expect, it, vi } from "vitest";
import {
  calculateProgressPercent,
  createUpdateController,
  formatMegabytes,
  resolvePostUpdateNotice,
  resolveUpdateSteps,
  UpdateNetworkError,
  type UpdateProvider,
} from "./appUpdates";

function createFakeProvider(overrides: Partial<UpdateProvider> = {}): UpdateProvider {
  return {
    isChannelConfigured: vi.fn(async () => true),
    check: vi.fn(async () => null),
    download: vi.fn(async () => undefined),
    install: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe("appUpdates", () => {
  it("marca unconfigured quando o canal não está configurado", async () => {
    const controller = createUpdateController(
      createFakeProvider({ isChannelConfigured: vi.fn(async () => false) }),
    );
    await controller.check();
    expect(controller.getState().kind).toBe("unconfigured");
  });

  it("percorre o fluxo completo: check -> download com progresso -> ready_to_install -> installing", async () => {
    const update = { version: "0.4.0", notes: "Novidades", date: "2026-11-29T12:00:00Z" };
    const provider = createFakeProvider({
      check: vi.fn(async () => update),
      download: vi.fn(async (onProgress) => {
        onProgress(512_000, 1_024_000);
        onProgress(1_024_000, 1_024_000);
      }),
    });

    const controller = createUpdateController(provider);
    const seenKinds: string[] = [];
    controller.subscribe((s) => seenKinds.push(s.kind));

    await controller.check();
    expect(controller.getState()).toEqual({ kind: "available", update });

    await controller.download();
    expect(controller.getState()).toEqual({ kind: "ready_to_install", update });
    expect(resolveUpdateSteps(controller.getState())).toEqual(["done", "done", "idle"]);

    await controller.check();
    expect(provider.check).toHaveBeenCalledTimes(1);
    expect(controller.getState()).toEqual({ kind: "ready_to_install", update });
    await controller.install("0.3.1");
    expect(controller.getState()).toEqual({ kind: "installing", update });
    expect(resolveUpdateSteps(controller.getState())).toEqual(["done", "done", "active"]);
    expect(seenKinds).toContain("downloading");
  });

  it("trata falha de rede de forma amigável", async () => {
    const controller = createUpdateController(
      createFakeProvider({
        check: vi.fn(async () => {
          throw new UpdateNetworkError();
        }),
      }),
    );

    await controller.check();
    const current = controller.getState();
    expect(current.kind).toBe("error");
    if (current.kind === "error") {
      expect(current.isNetwork).toBe(true);
      expect(current.message).toContain("Sem conexão");
    }
  });

  it("calcula percentual e megabytes corretamente", () => {
    expect(calculateProgressPercent(500, 1_000)).toBe(50);
    expect(calculateProgressPercent(1_500, 1_000)).toBe(100);
    expect(calculateProgressPercent(100, null)).toBeNull();
    expect(formatMegabytes(2_621_440)).toBe("2,5 MB");
  });

  it("detecta atualização concluída e atualização interrompida", () => {
    const now = 1_700_000_000_000;
    expect(
      resolvePostUpdateNotice({
        marker: { previousVersion: "0.3.1", targetVersion: "0.4.0", startedAt: now - 30_000 },
        currentVersion: "0.4.0",
        now,
      }),
    ).toEqual({ kind: "updated", version: "0.4.0" });

    expect(
      resolvePostUpdateNotice({
        marker: { previousVersion: "0.3.1", targetVersion: "0.4.0", startedAt: now - 30_000 },
        currentVersion: "0.3.1",
        now,
      }),
    ).toEqual({ kind: "interrupted", currentVersion: "0.3.1", targetVersion: "0.4.0" });
  });
});
