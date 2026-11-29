import { describe, expect, it } from "vitest";

import { createTheme, layoutTokens, toCSS } from "./index.js";

describe("width tokens", () => {
  it("give the measure scale in rem, the same at every density", () => {
    for (const density of ["compact", "default", "comfortable"] as const) {
      const theme = createTheme({ density } as Parameters<typeof createTheme>[0]);
      const l = Object.fromEntries(layoutTokens(theme.layout));
      expect([l["ds-width-small"], l["ds-width-medium"], l["ds-width-large"], l["ds-width-xlarge"]]).toEqual(["24rem", "35rem", "55rem", "75rem"]);
    }
  });

  it("are CSS variables, mapped to Tailwind's container namespace (max-w-ds-*)", () => {
    const css = toCSS(createTheme(), { tailwind: true });
    expect(css).toContain("--ds-width-large: 55rem;");
    expect(css).toContain("--container-ds-large: var(--ds-width-large);");
  });
});
