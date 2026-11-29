import { describe, expect, it, vi } from "vitest";
import { prepareAndShowWindow, type WindowHandle } from "./prepareWindow";

describe("prepareAndShowWindow", () => {
  it("remove moldura, maximiza, aguarda fontes e exibe no Windows", async () => {
    const ordem: string[] = [];
    const win: WindowHandle = {
      setDecorations: vi.fn(async () => {
        ordem.push("decorations");
      }),
      maximize: vi.fn(async () => {
        ordem.push("maximize");
      }),
      show: vi.fn(async () => {
        ordem.push("show");
      }),
    };

    const custom = await prepareAndShowWindow(win, {
      customTitlebar: true,
      onEnableCustomTitlebar: () => ordem.push("enableBar"),
      waitForFonts: async () => {
        ordem.push("fonts");
      },
    });

    expect(custom).toBe(true);
    expect(ordem).toEqual(["decorations", "enableBar", "maximize", "fonts", "show"]);
  });

  it("mantém moldura nativa quando customTitlebar é falso", async () => {
    const win: WindowHandle = {
      setDecorations: vi.fn(async () => undefined),
      maximize: vi.fn(async () => undefined),
      show: vi.fn(async () => undefined),
    };
    const enableBar = vi.fn();

    const custom = await prepareAndShowWindow(win, {
      customTitlebar: false,
      onEnableCustomTitlebar: enableBar,
      waitForFonts: async () => undefined,
    });

    expect(custom).toBe(false);
    expect(win.setDecorations).not.toHaveBeenCalled();
    expect(enableBar).not.toHaveBeenCalled();
    expect(win.show).toHaveBeenCalledOnce();
  });

  it("não trava nem perde show() se setDecorations falhar", async () => {
    const win: WindowHandle = {
      setDecorations: vi.fn(async () => {
        throw new Error("sem permissão");
      }),
      maximize: vi.fn(async () => undefined),
      show: vi.fn(async () => undefined),
    };

    const custom = await prepareAndShowWindow(win, {
      customTitlebar: true,
      onEnableCustomTitlebar: vi.fn(),
      waitForFonts: async () => undefined,
    });

    expect(custom).toBe(false);
    expect(win.show).toHaveBeenCalledOnce();
  });
});
