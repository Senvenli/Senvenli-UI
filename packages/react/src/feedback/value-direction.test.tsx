import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Meter, ProgressBar, ProgressCircle } from "./index";

afterEach(cleanup);

// "38 / 50" reads "50 / 38" in right-to-left text unless it is isolated.
it("Meter, ProgressBar and ProgressCircle isolate their value", () => {
  const { container } = render(
    <DesignSystemProvider locale="ar">
      <Meter label="Seats" value={38} maxValue={50} />
      <ProgressBar label="Upload" value={142} maxValue={220} valueLabel="142 / 220" />
      <ProgressCircle aria-label="Upload" value={38} maxValue={50} valueLabel="38 / 50" />
    </DesignSystemProvider>,
  );
  const words = ["meter-value", "progress-bar-value", "progress-circle-value"].map((slot) => container.querySelector(`[data-slot='${slot}'] > bdi`)?.textContent);
  expect(words).toEqual(["38 / 50", "142 / 220", "38 / 50"]);
});
