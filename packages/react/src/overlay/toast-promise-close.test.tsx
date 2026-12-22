import * as React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { toast } from "./index";
import { clearToastsForTests } from "./toast";

beforeEach(() => {
  vi.useFakeTimers();
  act(() => clearToastsForTests());
});
afterEach(() => {
  act(() => clearToastsForTests());
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const page = () => render(<DesignSystemProvider locale="en" navigate={vi.fn()}><button>page</button></DesignSystemProvider>);
const shown = () => document.querySelector<HTMLElement>("[data-slot='toast']");
const region = () => document.querySelector<HTMLElement>("[data-slot='toast-region']")!;
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const WORDS = { loading: "Saving…", success: "Saved", error: "Not saved" };

describe("toast.promise: when it closes", () => {
  it("a success closes after 6s", async () => {
    page();
    act(() => void toast.promise(Promise.resolve(), WORDS));
    await wait(0);
    expect(shown()!.getAttribute("data-tone")).toBe("success");
    await wait(5900);
    expect(shown()).not.toBeNull();
    await wait(200);
    expect(shown()).toBeNull();
  });

  it("hovering the toasts pauses the time left", async () => {
    page();
    act(() => void toast.promise(Promise.resolve(), WORDS));
    await wait(4000);
    fireEvent.pointerEnter(region(), { pointerType: "mouse" });
    await wait(20_000);
    expect(shown()).not.toBeNull();
    fireEvent.pointerLeave(region(), { pointerType: "mouse" });
    await wait(1900);
    expect(shown()).not.toBeNull();
    await wait(200);
    expect(shown()).toBeNull();
  });

  it("focus inside the toasts pauses it, also when it was there before the result", async () => {
    const { getByText } = page();
    let resolve!: () => void;
    act(() => void toast.promise(new Promise<void>((done) => (resolve = done)), WORDS));
    act(() => shown()!.querySelector<HTMLElement>("button")!.focus());
    await act(async () => resolve());
    await wait(20_000);
    expect(shown()).not.toBeNull();
    act(() => getByText("page").focus());
    await wait(6100);
    expect(shown()).toBeNull();
  });
});

describe("toast.promise: never an endless spinner", () => {
  it("work that throws before it returns a promise is a failure, and the returned promise rejects", async () => {
    page();
    const error = new Error("no connection");
    let returned!: Promise<unknown>;
    act(() => {
      returned = toast.promise(() => {
        throw error;
      }, WORDS);
    });
    await expect(returned).rejects.toBe(error);
    await wait(0);
    expect(shown()!.getAttribute("data-tone")).toBe("danger");
    expect(shown()!.textContent).toContain("Not saved");
  });

  it("a success message that throws closes the toast; an error message that throws keeps it, red", async () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = () => {
      throw new Error("bad message");
    };
    page();
    act(() => void toast.promise(Promise.resolve(), { ...WORDS, success: broken }));
    await wait(0);
    expect(shown()).toBeNull();
    act(() => void toast.promise(Promise.reject(new Error("offline")), { ...WORDS, error: broken }).catch(() => {}));
    await wait(0);
    expect(shown()!.getAttribute("data-tone")).toBe("danger");
    expect(shown()!.hasAttribute("data-pending")).toBe(false);
    expect(report).toHaveBeenCalledTimes(2);
  });

  // Guards the clean-up of stored states; this was already so before it.
  it("one dismissed while it runs stays gone, and the promise still gives its result", async () => {
    page();
    let resolve!: (value: string) => void;
    let returned!: Promise<string>;
    act(() => {
      returned = toast.promise(new Promise<string>((done) => (resolve = done)), WORDS);
    });
    fireEvent.click(shown()!.querySelector("[data-slot='toast-close']")!);
    expect(shown()).toBeNull();
    await act(async () => resolve("order 12"));
    await expect(returned).resolves.toBe("order 12");
    expect(shown()).toBeNull();
  });
});
