import { cleanup, render, screen } from "@testing-library/react";
import { useLocale } from "react-aria-components";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { DataTable } from "./collection/index";
import { formatDateTime, intlLocale, registerLocaleAliases } from "./intl-locale";
import { DesignSystemProvider } from "./provider";

/**
 * An alias target resolved again. With "me" and "sr" both registered, components read the target of "me"
 * ("sr-Latn-BA-x-me") from React Aria and resolved it once more: its language is "sr", so it became the target of "sr"
 * and a Montenegrin table sorted Č, Š and Ž as C, S and Z, and wrote its dates in Cyrillic.
 */
beforeAll(() => registerLocaleAliases({ me: "sr-Latn-BA-x-me", bs: "sr-Latn-BA-x-bs", sr: "sr-Cyrl-RS" }));
afterEach(cleanup);

describe("intlLocale with an alias target", () => {
  it("returns a target as it is, however often it is resolved", () => {
    for (const locale of ["me", "bs", "sr"]) {
      const once = intlLocale(locale);
      expect(intlLocale(once), locale).toBe(once);
      expect(intlLocale(intlLocale(once)), locale).toBe(once);
    }
    expect(intlLocale("SR-latn-ba-X-me").toLowerCase()).toBe("sr-latn-ba-x-me");
  });

  it("a tag that is no target still takes its language's alias", () => {
    expect(intlLocale("sr-ME")).toBe("sr-Cyrl-RS");
    expect(intlLocale("me-ME")).toBe("sr-Latn-BA-x-me");
    expect(intlLocale("de-AT")).toBe("de-AT");
  });

  it("dates stay in the app's script", () => {
    const march = formatDateTime(intlLocale("me"), { month: "long", timeZone: "UTC" }, Date.UTC(2026, 2, 1));
    expect(march).toBe("mart");
    expect(formatDateTime(intlLocale("sr"), { month: "long", timeZone: "UTC" }, Date.UTC(2026, 2, 1))).toBe("март");
  });
});

describe("DataTable in Montenegrin", () => {
  it("sorts Č, Š and Ž after C, S and Z", () => {
    const rows = ["Žabljak", "Zeta", "Šavnik", "Sutomore", "Čačak", "Cetinje"].map((name) => ({ id: name, name }));
    const Tag = () => <output>{useLocale().locale}</output>;
    render(
      <DesignSystemProvider locale="me">
        <Tag />
        <DataTable aria-label="Towns" rows={rows} columns={[{ key: "name", header: "Town", isRowHeader: true, isSortable: true, value: (row: { name: string }) => row.name }]} defaultSort={{ column: "name", direction: "ascending" }} />
      </DesignSystemProvider>,
    );
    expect(document.querySelector("output")!.textContent).toBe("sr-Latn-BA-x-me");
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Cetinje", "Čačak", "Sutomore", "Šavnik", "Zeta", "Žabljak"]);
  });
});
