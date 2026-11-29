import { describe, expect, it } from "vitest";

import { createTheme, layoutTokens, toCSS } from "./index.js";

describe("height tokens", () => {
  it("give the minimum-height scale in rem, the same at every density", () => {
    for (const density of ["compact", "default", "comfortable"] as const) {
      const l = Object.fromEntries(layoutTokens(createTheme({ density }).layout));
      expect([l["ds-height-small"], l["ds-height-medium"], l["ds-height-large"]]).toEqual(["20rem", "30rem", "40rem"]);
    }
  });

  it("are CSS variables", () => {
    expect(toCSS(createTheme())).toContain("--ds-height-medium: 30rem;");
  });
});
