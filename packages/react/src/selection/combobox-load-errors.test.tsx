import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { loadingLabel, noMatchLabel, retryLabel, tableLoadFailedLabel } from "../i18n";
import { ComboBox, type ComboBoxItem } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
});
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const CITIES: ComboBoxItem[] = ["Cairo", "Calgary", "Catania"].map((name) => ({ id: name, label: name }));
const search = (text: string) => ({ items: CITIES.filter((item) => item.label.toLowerCase().includes(text.toLowerCase())) });

const show = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const input = () => document.querySelector<HTMLInputElement>("[data-slot='combobox-input']")!;
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot='combobox-${name}']`);
const labels = () => [...document.querySelectorAll("[data-slot='combobox-option-label']")].map((label) => label.textContent);
const settle = (ms = 300) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const type = (text: string) => act(async () => {
  input().focus();
  fireEvent.change(input(), { target: { value: text } });
});
function press(element: Element) {
  const pointer = { pointerType: "mouse", pointerId: 1, detail: 1, buttons: 1, width: 1, height: 1 };
  fireEvent.pointerDown(element, pointer);
  fireEvent.mouseDown(element, { detail: 1, buttons: 1 });
  fireEvent.pointerUp(element, { ...pointer, buttons: 0 });
  fireEvent.mouseUp(element, { detail: 1 });
  fireEvent.click(element, { detail: 1 });
}

describe("ComboBox loadItems failures", () => {
  it("a failed search shows neither the previous text's rows nor No results, and Try again asks once more", async () => {
    let offline = false;
    const loadItems = vi.fn(async (text: string) => {
      if (offline) throw new Error("offline");
      return search(text);
    });
    show(<ComboBox label="City" loadItems={loadItems} />);
    await type("ca");
    await settle();
    expect(labels()).toEqual(["Cairo", "Calgary", "Catania"]);
    offline = true;
    await type("cat");
    await settle();
    expect(labels()).toEqual([]);
    expect(slot("empty")!.textContent).toBe(tableLoadFailedLabel("en"));
    expect(slot("empty")!.textContent).not.toBe(noMatchLabel("en", "cat"));
    expect(slot("load-failed-status")!.getAttribute("role")).toBe("alert");
    offline = false;
    const retry = slot("retry")!;
    expect(retry.getAttribute("aria-label")).toBe(retryLabel("en"));
    press(retry);
    await settle();
    expect(loadItems).toHaveBeenLastCalledWith("cat", undefined, expect.any(AbortSignal));
    expect(input().value).toBe("cat");
    expect(document.activeElement).toBe(input());
    expect(labels()).toEqual(["Catania"]);
    expect(slot("retry")).toBeNull();
  });

  it("a first load that failed is tried again when the list opens, and is not announced before", async () => {
    const loadItems = vi.fn(async (text: string) => search(text)).mockRejectedValueOnce(new Error("offline"));
    show(<ComboBox label="City" loadItems={loadItems} />);
    await settle();
    expect(slot("retry")).not.toBeNull();
    expect(slot("load-failed-status")).toBeNull();
    press(slot("button")!);
    await settle();
    expect(loadItems).toHaveBeenCalledTimes(2);
    expect(labels()).toEqual(["Cairo", "Calgary", "Catania"]);
  });

  it("offers no create row while the search has failed", async () => {
    const loadItems = vi.fn(async (text: string) => {
      if (text) throw new Error("offline");
      return search(text);
    });
    show(<ComboBox label="City" loadItems={loadItems} onCreate={vi.fn()} />);
    await type("Cairo");
    await settle();
    expect(slot("create")).toBeNull();
  });

  it("the multiple field says it too", async () => {
    const loadItems = vi.fn(async (text: string) => {
      if (text) throw new Error("offline");
      return search(text);
    });
    show(<ComboBox selectionMode="multiple" label="Cities" loadItems={loadItems} />);
    await type("cat");
    await settle();
    expect(labels()).toEqual([]);
    expect(slot("empty")!.textContent).toBe(tableLoadFailedLabel("en"));
  });
});

describe("ComboBox loadItems and typing", () => {
  it("asks once typing pauses, with the last text, and shows loading meanwhile", async () => {
    const loadItems = vi.fn(async (text: string) => search(text));
    show(<ComboBox label="City" loadItems={loadItems} />);
    await settle();
    loadItems.mockClear();
    for (const text of ["c", "ca", "cat"]) {
      await type(text);
      await settle(100);
    }
    expect(loadItems).not.toHaveBeenCalled();
    expect(slot("empty")!.textContent).toBe(loadingLabel("en"));
    await settle();
    expect(loadItems.mock.calls.map((call) => call[0])).toEqual(["cat"]);
    expect(labels()).toEqual(["Catania"]);
  });

  it("asks nothing after it unmounts", async () => {
    const loadItems = vi.fn(async (text: string) => search(text));
    const { unmount } = show(<ComboBox label="City" loadItems={loadItems} />);
    await settle();
    loadItems.mockClear();
    await type("cat");
    unmount();
    await settle();
    expect(loadItems).not.toHaveBeenCalled();
    expect(screen.queryByRole("combobox")).toBeNull();
  });
});
