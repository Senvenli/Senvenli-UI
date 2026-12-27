import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { BarList, type BarListProps } from "./index";

afterEach(cleanup);
const rows = (count: number) => Array.from({ length: count }, (_, index) => ({ name: `Page ${index + 1}`, value: 100 - index }));
const show = (props: Partial<BarListProps>) =>
  render(
    <DesignSystemProvider locale="en" navigate={vi.fn()}>
      <BarList title="Pages" data={[]} {...props} />
    </DesignSystemProvider>,
  );
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
// A row is 28px, the gap between two rows 6px.
const FIVE = "164px";

describe("BarList minRows", () => {
  it("keeps the same height while loading, with few rows, with all rows and when empty", () => {
    const loading = show({ minRows: 5, isLoading: true });
    expect(slot("chart-loading").style.height).toBe(FIVE);
    loading.unmount();
    const few = show({ minRows: 5, data: rows(2) });
    expect(slot("chart-plot").style.height).toBe(FIVE);
    few.unmount();
    const all = show({ minRows: 5, data: rows(5) });
    expect(slot("chart-plot").style.height).toBe(FIVE);
    all.unmount();
    show({ minRows: 5, emptyState: "No visits" });
    expect(slot("chart-empty").style.minHeight).toBe(FIVE);
  });

  it('more rows than that still make it taller, "Show all" being one of them', () => {
    show({ minRows: 5, data: rows(7) });
    expect(slot("chart-plot").style.height).toBe("198px");
    fireEvent.click(screen.getByRole("button", { name: "Show all (7)" }));
    expect(slot("chart-plot").style.height).toBe("266px");
  });

  it("without it the height is that of the rows, one at least, as before", () => {
    const loading = show({ isLoading: true });
    expect(slot("chart-loading").style.height).toBe("28px");
    loading.unmount();
    show({ data: rows(2) });
    expect(slot("chart-plot").style.height).toBe("62px");
  });

  it("a number that makes no sense counts as one row", () => {
    for (const minRows of [0, -3, Number.NaN]) {
      const { unmount } = show({ minRows, data: rows(1) });
      expect(slot("chart-plot").style.height).toBe("28px");
      unmount();
    }
  });
});
