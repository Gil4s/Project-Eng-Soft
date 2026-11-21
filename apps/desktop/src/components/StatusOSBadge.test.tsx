// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { STATUS_OS, STATUS_OS_LABEL } from "@costuraos/shared";
import { afterEach, describe, expect, it } from "vitest";
import { StatusOSBadge } from "./StatusOSBadge";

afterEach(() => {
  cleanup();
});

describe("StatusOSBadge", () => {
  it("renderiza o rótulo correto para cada um dos 8 status da OS", () => {
    for (const status of STATUS_OS) {
      const { unmount } = render(<StatusOSBadge status={status} />);
      const badge = screen.getByText(STATUS_OS_LABEL[status]);
      expect(badge).toBeTruthy();
      expect(badge.getAttribute("data-status")).toBe(status);
      unmount();
    }
  });

  it("permite ocultar o ponto indicador quando showDot é false", () => {
    const { container } = render(<StatusOSBadge status="pronta" showDot={false} />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });
});
