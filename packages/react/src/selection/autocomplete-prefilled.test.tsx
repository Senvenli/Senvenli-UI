import * as React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Autocomplete } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const PLACES = [{ id: "harbour", label: "12 Harbour Street" }];
const wait = (ms = 400) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const input = () => document.querySelector<HTMLInputElement>("[data-slot='autocomplete-input']")!;
const type = (text: string) => act(async () => {
  input().focus();
  fireEvent.change(input(), { target: { value: text } });
});

function Address({ start, getSuggestions, store = (text) => text }: { start: string; getSuggestions: () => Promise<typeof PLACES>; store?: (text: string) => string }) {
  const [value, setValue] = React.useState(start);
  return (
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <Autocomplete label="Address" value={value} onChange={(text) => setValue(store(text))} getSuggestions={getSuggestions} />
      <button onClick={() => setValue("9 Mill Lane")}>Use another</button>
    </DesignSystemProvider>
  );
}

describe("Autocomplete asks only for typed text", () => {
  it("a value it starts with is not searched, and shows no spinner", async () => {
    const getSuggestions = vi.fn(async () => PLACES);
    render(<Address start="12 Harbour Street" getSuggestions={getSuggestions} />);
    expect(document.querySelector("[data-slot='field-spinner']")).toBeNull();
    await wait();
    expect(getSuggestions).not.toHaveBeenCalled();
  });

  it("editing that value searches", async () => {
    const getSuggestions = vi.fn(async () => PLACES);
    render(<Address start="12 Harbour Street" getSuggestions={getSuggestions} />);
    await type("12 Harbour");
    await wait();
    expect(getSuggestions).toHaveBeenCalledWith("12 Harbour", expect.any(AbortSignal));
    expect(document.querySelectorAll("[data-slot='autocomplete-option']")).toHaveLength(1);
  });

  it("a value the app sets is not searched, and drops a search still waiting", async () => {
    const getSuggestions = vi.fn(async () => PLACES);
    const { getByText } = render(<Address start="" getSuggestions={getSuggestions} />);
    await type("12 H");
    fireEvent.click(getByText("Use another"));
    await wait();
    expect(getSuggestions).not.toHaveBeenCalled();
  });

  it("typed text the app stores in another form is still searched", async () => {
    const getSuggestions = vi.fn(async () => PLACES);
    render(<Address start="" getSuggestions={getSuggestions} store={(text) => text.toUpperCase()} />);
    await type("harbour");
    await wait();
    expect(getSuggestions).toHaveBeenCalledWith("HARBOUR", expect.any(AbortSignal));
  });
});
