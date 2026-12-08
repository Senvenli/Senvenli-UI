import * as React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { toast } from "./index";
import { clearToastsForTests } from "./toast";

beforeEach(() => act(() => clearToastsForTests()));
afterEach(() => {
  act(() => clearToastsForTests());
  cleanup();
  vi.useRealTimers();
});

function page(locale = "en", dir?: "rtl") {
  return render(
    <div dir={dir}>
      <DesignSystemProvider locale={locale} navigate={vi.fn()}>
        <span>page</span>
      </DesignSystemProvider>
    </div>,
  );
}

const shown = () => document.querySelectorAll("[data-slot='toast']").length;
const buttonIn = (name: RegExp | string) =>
  Array.from(document.querySelectorAll<HTMLButtonElement>("[data-slot='toast'] button")).find((button) =>
    typeof name === "string" ? button.textContent === name : name.test(button.getAttribute("aria-label") ?? button.textContent ?? ""),
  )!;

describe("toast onClose", () => {
  it("runs once when the time runs out", () => {
    vi.useFakeTimers();
    page();
    const onClose = vi.fn();
    act(() => {
      toast({ title: "Vehicle saved", onClose });
    });
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(6000));
    expect(shown()).toBe(0);
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(10000));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("runs once when the close button dismisses it", () => {
    page();
    const onClose = vi.fn();
    act(() => {
      toast({ title: "Vehicle saved", timeout: 0, onClose });
    });
    fireEvent.click(buttonIn(/close|dismiss/i));
    expect(shown()).toBe(0);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("runs once after the action, which runs first", () => {
    page();
    const order: string[] = [];
    act(() => {
      toast({
        title: "Vehicle deleted",
        timeout: 0,
        action: { label: "Undo", onPress: () => order.push("undo") },
        onClose: () => order.push("close"),
      });
    });
    fireEvent.click(buttonIn("Undo"));
    expect(order).toEqual(["undo", "close"]);
  });

  it("runs once on toast.dismiss(key), and a second dismiss does not run it again", () => {
    page();
    const onClose = vi.fn();
    let key = "";
    act(() => {
      key = toast.success("Vehicle saved", { timeout: 0, onClose });
    });
    act(() => toast.dismiss(key));
    act(() => toast.dismiss(key));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("the shortcuts take it too, a danger toast that stays included", () => {
    page();
    const onClose = vi.fn();
    let key = "";
    act(() => {
      key = toast.danger("Upload failed", { onClose });
    });
    expect(shown()).toBe(1);
    act(() => toast.dismiss(key));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("left out, a toast closes as before; RTL in ar the same", () => {
    page("ar", "rtl");
    act(() => {
      toast({ title: "Vehicle saved", timeout: 0 });
    });
    expect(shown()).toBe(1);
    fireEvent.click(buttonIn(/.+/));
    expect(shown()).toBe(0);
  });
});
