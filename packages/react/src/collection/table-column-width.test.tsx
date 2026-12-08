import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { DataTable, Table, type TableColumn } from "./index";

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
});
afterEach(cleanup);

const inLocale = (ui: React.ReactElement, dir?: "rtl") =>
  render(
    <DesignSystemProvider locale={dir ? "ar" : "en"} navigate={vi.fn()}>
      {ui}
    </DesignSystemProvider>,
  );

type Ticket = { id: string; subject: string; team: string; owner: string };
const ROWS: Ticket[] = [
  { id: "TK-310", subject: "Invoice totals differ between the summary page and the export", team: "Billing", owner: "Ada Lovelace" },
  { id: "TK-311", subject: "Reset link expires early", team: "Identity", owner: "Grace Hopper" },
];
const COLUMNS: TableColumn<Ticket>[] = [
  { key: "id", header: "Ticket", isRowHeader: true },
  { key: "subject", header: "Subject", width: "16rem", description: (row) => `${row.team} queue` },
  { key: "owner", header: "Owner", width: "20%" },
  { key: "team", header: "Team" },
];

const cellOf = (text: string) => screen.getByText(text).closest('[data-slot="table-cell"]')!;

describe("Table column width caps the body cells", () => {
  it("a width column's cells add no minimum of their own, so the header's width decides (lengths and percents)", () => {
    inLocale(<Table aria-label="Tickets" columns={COLUMNS} rows={ROWS} />);
    const header = screen.getByRole("columnheader", { name: "Subject" });
    expect(header.style.width).toBe("16rem");
    expect(cellOf("Reset link expires early").className).toContain("max-w-0");
    expect(cellOf("Grace Hopper").className).toContain("max-w-0");
    expect(screen.getByRole("columnheader", { name: "Owner" }).style.width).toBe("20%");
  });

  it("with a description both lines truncate; plain text wraps, a long unbroken word too", () => {
    inLocale(<Table aria-label="Tickets" columns={COLUMNS} rows={ROWS} />);
    const stack = cellOf("Reset link expires early").querySelector('[data-slot="table-cell-stack"]')!;
    expect(stack.firstElementChild!.className).toContain("truncate");
    expect(stack.querySelector('[data-slot="table-cell-description"]')!.className).toContain("truncate");
    expect(cellOf("Reset link expires early").className).not.toContain("[overflow-wrap:anywhere]");
    const plain = cellOf("Grace Hopper");
    expect(plain.className).toContain("[overflow-wrap:anywhere]");
    expect(plain.className).not.toContain("whitespace-nowrap");
  });

  it("columns without a width are unchanged: one line, no cap", () => {
    inLocale(<Table aria-label="Tickets" columns={COLUMNS} rows={ROWS} />);
    const cell = cellOf("Identity");
    expect(cell.className).toContain("whitespace-nowrap");
    expect(cell.className).not.toContain("max-w-0");
    expect(cellOf("TK-311").className).not.toContain("max-w-0");
  });

  it("the actions column keeps its content's width even with a width", () => {
    const columns: TableColumn<Ticket>[] = [
      ...COLUMNS,
      { key: "actions", header: "Actions", isActions: true, width: "4rem", render: () => <button type="button">More</button> },
    ];
    inLocale(<Table aria-label="Tickets" columns={columns} rows={ROWS} />);
    const action = screen.getAllByRole("button", { name: "More" })[0]!.closest('[data-slot="table-cell"]')!;
    expect(action.className).not.toContain("max-w-0");
  });

  it("RTL in ar and through DataTable: the same cap", () => {
    inLocale(<DataTable aria-label="Tickets" columns={COLUMNS} rows={ROWS} />, "rtl");
    expect(cellOf("Reset link expires early").className).toContain("max-w-0");
    expect(cellOf("Identity").className).not.toContain("max-w-0");
  });
});
