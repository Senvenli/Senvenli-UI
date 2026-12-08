// @vitest-environment node
import { describe, expect, it } from "vitest";

import { contrast, mixOklab, type OKLCH } from "./color.js";
import { createTheme } from "./theme.js";

// The series tones a chart can pick by name (`colors`): the brand's light tint and two neutral steps. A tint is its
// full color 50% into the page and stays at least 1.5:1 from it (stacked parts also keep a surface edge, and the
// legend and the table carry the values: a light brand such as gold has no tint that reaches 3:1 on the page). The
// bold neutral is a non-text mark: 3:1 on the page.

const PRIMARIES = [undefined, "#b5820c", "#996a00", "#2f6fed", "#d4380d", "#0e9f6e", "#7c3aed", "#facc15"];
const MODES = ["light", "dark"] as const;

describe("chart tones", () => {
  it("ds-chart-1-subtle and ds-chart-neutral-subtle are their full color mixed 50% into the surface", () => {
    for (const mode of MODES) {
      const t = createTheme({ primary: "#b5820c" })[mode];
      expect(t["ds-chart-1-subtle"]).toEqual(mixOklab(t["ds-chart-1"] as OKLCH, t["ds-surface"] as OKLCH, 0.5));
      expect(t["ds-chart-neutral-subtle"]).toEqual(mixOklab(t["ds-chart-neutral"] as OKLCH, t["ds-surface"] as OKLCH, 0.5));
    }
  });

  it("each tint stays at least 1.5:1 from its full color, for any primary, light and dark", () => {
    for (const primary of PRIMARIES) {
      const theme = createTheme(primary ? { primary } : {});
      for (const mode of MODES) {
        const t = theme[mode];
        expect(contrast(t["ds-chart-1-subtle"] as OKLCH, t["ds-chart-1"] as OKLCH), `${primary} ${mode} chart-1-subtle`).toBeGreaterThanOrEqual(1.5);
        expect(contrast(t["ds-chart-neutral-subtle"] as OKLCH, t["ds-chart-neutral"] as OKLCH), `${primary} ${mode} chart-neutral-subtle`).toBeGreaterThanOrEqual(1.5);
      }
    }
  });

  it("ds-chart-neutral-bold reads at 3:1 on the page and stands apart from ds-chart-neutral, light and dark", () => {
    for (const mode of MODES) {
      const t = createTheme()[mode];
      expect(contrast(t["ds-chart-neutral-bold"] as OKLCH, t["ds-surface"] as OKLCH), `${mode} on surface`).toBeGreaterThanOrEqual(3);
      expect(contrast(t["ds-chart-neutral-bold"] as OKLCH, t["ds-chart-neutral"] as OKLCH), `${mode} vs neutral`).toBeGreaterThanOrEqual(1.5);
      // The default theme's chart-1 is black (white in dark): the bold neutral is not mistaken for it.
      expect(contrast(t["ds-chart-neutral-bold"] as OKLCH, t["ds-chart-1"] as OKLCH), `${mode} vs default chart-1`).toBeGreaterThanOrEqual(1.5);
    }
  });

  it("the three tones are part of every theme, light and dark", () => {
    for (const mode of MODES) {
      const t = createTheme()[mode];
      for (const name of ["ds-chart-1-subtle", "ds-chart-neutral-bold", "ds-chart-neutral-subtle"]) expect(t[name], `${mode} ${name}`).toBeDefined();
    }
  });
});
